// Paiement par Stripe : ouvre la page de paiement, et écoute ce que Stripe confirme.
// Éteint sans STRIPE_SECRET_KEY dans les secrets de Supabase.
// Clé de test : seul un compte d'essai (`membres.testeur`) peut payer, avec une fausse carte. Clé réelle : il faut aussi
// STRIPE_WEBHOOK_SECRET et que l'administrateur ait ouvert la vente, ce que `compte` refuse sans les mentions du vendeur.
// Aucun numéro de carte ne passe par ici ni par l'appli : on paie sur la page de Stripe.
import { createClient } from 'jsr:@supabase/supabase-js@2'
import { article, cleEssai, lireAchat, lireEvenement, lireRendu, pagePaiement, renoncable, signe, VERSION, type Encaissement } from './noyau.ts'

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

type Reponse = Record<string, unknown> & { error?: { type?: string; code?: string } }
/** Appel à Stripe : lecture sans `corps`. `unique` : le même envoi répété ne compte qu'une fois. */
async function stripe(chemin: string, corps?: URLSearchParams, unique?: string): Promise<Reponse> {
  const r = await fetch(`https://api.stripe.com/v1/${chemin}`, {
    method: corps ? 'POST' : 'GET', body: corps,
    headers: { Authorization: `Bearer ${cles().cle}`, 'Stripe-Version': VERSION, ...(corps && { 'Content-Type': 'application/x-www-form-urlencoded' }), ...(unique && { 'Idempotency-Key': unique }) },
  })
  const x = await r.json() as Reponse
  // Le motif reste dans le journal du serveur ; l'appli reçoit une phrase générale.
  if (!r.ok) { console.error('stripe', r.status, x?.error?.type, x?.error?.code); throw new Error(x?.error?.code ?? 'stripe') }
  return x
}
const page = (x: Reponse) => { if (typeof x.url !== 'string') throw new Error('stripe'); return x.url }
async function encaisser(x: Encaissement) {
  const { error } = await admin.rpc('encaisser', x)
  if (error) throw error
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
  await encaisser(x)
  return rendre({ recu: true })
}

const mineur = (naissance: string | null) => { if (!naissance) return false; const d = new Date(naissance); d.setUTCFullYear(d.getUTCFullYear() + 18); return d.getTime() > Date.now() }

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: ENTETES })
  if (req.method !== 'POST') return non('methode', 405)
  try {
    const { cle, secret } = cles(), essai = cleEssai(cle)
    if (!cle) return non('ferme', 503)
    const signature = req.headers.get('stripe-signature')
    if (signature) return secret ? await ecouter(req, signature) : non('ferme', 503)

    const jeton = req.headers.get('Authorization')?.replace(/^Bearer /, '')
    const { data: u } = jeton ? await admin.auth.getUser(jeton) : { data: { user: null } }
    if (!u.user) return non('interdit', 401)
    const qui = u.user.id
    const { data: m } = await admin.from('membres').select('provisoire_le, testeur, naissance').eq('user_id', qui).maybeSingle()
    if (!m || m.provisoire_le) return non('interdit', 403)
    const b = JSON.parse((await req.text()).slice(0, 2000)) as { action?: string; objet?: unknown; accord?: unknown; parents?: unknown; essai?: unknown; page?: unknown; achat?: unknown }
    // L'appli de test ne touche jamais à de l'argent réel.
    if (b.essai && !essai) return non('ferme', 503)
    const lire = b.action === 'verifier'
    const { data: attente, error: e1 } = await admin.rpc('tenter', { p_cle: `${lire ? 'achat' : 'paiement'}:${qui}`, p_maxi: lire ? 60 : 15, p_fenetre: '1 hour', p_blocage: '1 hour' })
    if (e1) throw e1
    if (attente) return rendre({ erreur: 'patience', attente }, 429)

    switch (b.action) {
      // Au retour de la page de paiement : on demande à Stripe si c'est payé, sans attendre son message.
      case 'verifier': {
        if (typeof b.page !== 'string' || !/^cs_(test|live)_[A-Za-z0-9]{1,200}$/.test(b.page)) return non('action')
        if (b.page.startsWith('cs_test_') !== essai) return rendre({ etat: 'annule' })
        const x = await stripe(`checkout/sessions/${b.page}`), a = lireAchat(x)
        if ((x.metadata as { qui?: string } | null)?.qui !== qui) return non('interdit', 403)
        if (!a) return rendre({ etat: x.status === 'complete' ? 'attente' : x.status === 'open' ? 'ouvert' : 'annule' })
        await encaisser(a)
        return rendre({ etat: 'paye', objet: a.p_objet })
      }
      // Quatorze jours pour changer d'avis : remboursé en entier, tout de suite, sans raison à donner.
      case 'renoncer': {
        const { data: p, error } = await admin.from('paiements').select('id, objet, centimes, reference, essai, le').eq('id', String(b.achat ?? '')).eq('user_id', qui).eq('genre', 'achat').is('rembourse_le', null).maybeSingle()
        if (error) throw error
        if (!p?.reference) return non('achat')
        if (!renoncable(Date.parse(p.le), Date.now())) return non('delai')
        if (p.essai !== essai) return non('ferme', 503)
        try { await stripe('refunds', new URLSearchParams({ payment_intent: p.reference, reason: 'requested_by_customer' }), `renoncer-${p.id}`) }
        // Déjà rendu depuis la page de Stripe : il reste seulement à l'écrire ici.
        catch (e) { if (!(e instanceof Error && e.message === 'charge_already_refunded')) throw e }
        await encaisser({ ...lireRendu(p.reference, p.centimes, p.essai), p_qui: qui, p_objet: p.objet })
        return rendre({ le: Date.now() })
      }
    }

    const { data: d, error: e2 } = await admin.from('droits').select('client, abonnement, abo_jusqua, a_vie').eq('user_id', qui).maybeSingle()
    if (e2) throw e2
    if (b.action === 'gerer') return d?.client ? rendre({ url: page(await stripe('billing_portal/sessions', new URLSearchParams({ customer: d.client, return_url: `${SITE}#/premium`, locale: 'fr' }))) }) : non('abonnement')
    if (b.action !== 'payer') return non('action')

    const { data: c, error: e3 } = await admin.from('boutique').select('config').single()
    if (e3) throw e3
    if (essai ? !m.testeur : !secret || !c.config.paiement) return non('ferme', 503)
    const a = article(String(b.objet ?? ''), c.config)
    if (!a) return non('objet')
    if (b.accord !== true) return non('accord')
    if (mineur(m.naissance) && b.parents !== true) return non('parents')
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
    // Le client gardé vient d'un vrai paiement : une clé de test ne le connaît pas.
    const x = await stripe('checkout/sessions', pagePaiement(a, qui, essai ? null : d?.client ?? null, b.essai ? `${SITE}admin/test/` : SITE))
    return rendre({ url: page(x), page: x.id })
  } catch (e) {
    console.error(e instanceof Error ? e.message : 'erreur')
    return non('serveur', 500)
  }
})
