// Paiement par Stripe : ouvre la page de paiement, et écoute ce que Stripe confirme.
// Éteint tant que STRIPE_SECRET_KEY et STRIPE_WEBHOOK_SECRET ne sont pas dans les secrets de Supabase et que l'administrateur n'a pas ouvert le paiement.
// Aucun numéro de carte ne passe par ici ni par l'appli : on paie sur la page de Stripe.
import { createClient } from 'jsr:@supabase/supabase-js@2'
import { article, lireEvenement, pagePaiement, signe, VERSION } from './noyau.ts'

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } })
const SITE = Deno.env.get('SITE_RATO') ?? 'https://santinlivio9-hub.github.io/basic-app/'
const ENTETES = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
}
const rendre = (corps: unknown, statut = 200) => new Response(JSON.stringify(corps), { status: statut, headers: ENTETES })
const non = (erreur: string, statut = 400) => rendre({ erreur }, statut)
const cles = () => ({ cle: Deno.env.get('STRIPE_SECRET_KEY') ?? '', secret: Deno.env.get('STRIPE_WEBHOOK_SECRET') ?? '' })

async function stripe(chemin: string, corps: URLSearchParams): Promise<{ url: string }> {
  const r = await fetch(`https://api.stripe.com/v1/${chemin}`, { method: 'POST', headers: { Authorization: `Bearer ${cles().cle}`, 'Stripe-Version': VERSION, 'Content-Type': 'application/x-www-form-urlencoded' }, body: corps })
  const x = await r.json()
  // Le motif reste dans le journal du serveur ; l'appli reçoit une phrase générale.
  if (!r.ok || typeof x.url !== 'string') { console.error('stripe', r.status, x?.error?.type, x?.error?.code); throw new Error('stripe') }
  return { url: x.url }
}

/** Message de Stripe. Répondre par une erreur le fait renvoyer plus tard : rien ne se perd. */
async function ecouter(req: Request, signature: string): Promise<Response> {
  const corps = await req.text()
  if (corps.length > 500_000 || !(await signe(corps, signature, cles().secret, Date.now()))) return non('signature')
  const x = lireEvenement(JSON.parse(corps))
  if (!x) return rendre({ recu: true })
  if (x.p_genre === 'rembourse') {
    const { data: p, error } = x.p_reference ? await admin.from('paiements').select('user_id, objet').eq('reference', x.p_reference).eq('genre', 'achat').maybeSingle() : { data: null, error: null }
    if (error) throw error
    if (p) { x.p_qui = p.user_id; x.p_objet = p.objet }
    // Une échéance d'abonnement n'a pas laissé cette référence : on retrouve la personne par son numéro de client.
    else if (x.p_client) {
      const { data: d, error: e } = await admin.from('droits').select('user_id').eq('client', x.p_client).maybeSingle()
      if (e) throw e
      if (d) { x.p_qui = d.user_id; x.p_objet = 'premium/mois' }
    }
  }
  const { error } = await admin.rpc('encaisser', x)
  if (error) throw error
  return rendre({ recu: true })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: ENTETES })
  if (req.method !== 'POST') return non('methode', 405)
  try {
    if (!cles().cle || !cles().secret) return non('ferme', 503)
    const signature = req.headers.get('stripe-signature')
    if (signature) return await ecouter(req, signature)

    const jeton = req.headers.get('Authorization')?.replace(/^Bearer /, '')
    const { data: u } = jeton ? await admin.auth.getUser(jeton) : { data: { user: null } }
    if (!u.user) return non('interdit', 401)
    const qui = u.user.id
    const { data: m } = await admin.from('membres').select('provisoire_le').eq('user_id', qui).maybeSingle()
    if (!m || m.provisoire_le) return non('interdit', 403)
    const { data: attente, error: e1 } = await admin.rpc('tenter', { p_cle: `paiement:${qui}`, p_maxi: 15, p_fenetre: '1 hour', p_blocage: '1 hour' })
    if (e1) throw e1
    if (attente) return rendre({ erreur: 'patience', attente }, 429)

    const b = JSON.parse((await req.text()).slice(0, 2000)) as { action?: string; objet?: unknown }
    const { data: d, error: e2 } = await admin.from('droits').select('client, abonnement, abo_jusqua, a_vie').eq('user_id', qui).maybeSingle()
    if (e2) throw e2
    if (b.action === 'gerer') return d?.client ? rendre(await stripe('billing_portal/sessions', new URLSearchParams({ customer: d.client, return_url: `${SITE}#/premium`, locale: 'fr' }))) : non('abonnement')
    if (b.action !== 'payer') return non('action')

    const { data: c, error: e3 } = await admin.from('boutique').select('config').single()
    if (e3) throw e3
    if (!c.config.paiement) return non('ferme', 503)
    const a = article(String(b.objet ?? ''), c.config)
    if (!a) return non('objet')
    // Rien ne se paie deux fois.
    if (a.objet.startsWith('premium/')) {
      if (d?.a_vie) return non('deja')
      // Payer « à vie » n'arrête pas un abonnement en cours : il faut l'arrêter avant.
      if (d?.abonnement && Date.parse(d.abo_jusqua) > Date.now()) return non(a.rythme ? 'deja' : 'abonne')
    } else {
      const { data: p, error } = await admin.from('possessions').select('objet').eq('user_id', qui).eq('objet', a.objet)
      if (error) throw error
      if (p.length) return non('deja')
    }
    return rendre(await stripe('checkout/sessions', pagePaiement(a, qui, d?.client ?? null, SITE)))
  } catch (e) {
    console.error(e instanceof Error ? e.message : 'erreur')
    return non('serveur', 500)
  }
})
