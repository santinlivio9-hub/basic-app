// Compte sur invitation : créer, se connecter, retrouver l'accès, refaire le code de secours, inviter, supprimer.
// `verify_jwt` est coupé car on crée un compte sans être connecté : chaque action vérifie elle-même un code ou une session.
import { createClient } from 'jsr:@supabase/supabase-js@2'

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } })

const ENTETES = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
}
const rendre = (corps: unknown, statut = 200) => new Response(JSON.stringify(corps), { status: statut, headers: ENTETES })
const non = (erreur: string, statut = 400) => rendre({ erreur }, statut)

// Sans 0, O, 1, I ni L : un code se recopie à la main.
const LETTRES = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
function tirer(groupes: number): string {
  const sortie: string[] = []
  while (sortie.length < groupes * 4) for (const o of crypto.getRandomValues(new Uint8Array(32))) if (o < 248 && sortie.length < groupes * 4) sortie.push(LETTRES[o % 31])
  return sortie.join('').replace(/(.{4})(?=.)/g, '$1-')
}
const nettoyer = (c: unknown) => String(c ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')
async function empreinte(code: string): Promise<string> {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nettoyer(code)))
  return [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, '0')).join('')
}

async function membre(req: Request): Promise<{ id: string; hote: boolean } | null> {
  const jeton = req.headers.get('Authorization')?.replace(/^Bearer /, '')
  if (!jeton) return null
  const { data } = await admin.auth.getUser(jeton)
  if (!data.user) return null
  const { data: m } = await admin.from('membres').select('hote').eq('user_id', data.user.id).maybeSingle()
  return m && { id: data.user.id, hote: m.hote }
}

async function hmac(texte: string): Promise<string> {
  const { data, error } = await admin.from('coffre').select('valeur').eq('nom', 'poivre').single()
  if (error) throw error
  const cle = await crypto.subtle.importKey('raw', new TextEncoder().encode(data.valeur), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', cle, new TextEncoder().encode(texte)))].map((x) => x.toString(16).padStart(2, '0')).join('')
}
/** Ce que l'authentification connaît : jamais le mot de passe tapé. Le deviner oblige à passer par ici, où les essais sont comptés. */
const melanger = (motdepasse: string) => hmac(`mdp:${motdepasse}`)

/** Secondes à attendre, ou 0. L'adresse et l'e-mail ne sont gardés que sous forme d'empreinte, un jour au plus. */
async function attendre(quoi: string, maxi: number, fenetre: string, blocage: string): Promise<number> {
  const { data, error } = await admin.rpc('tenter', { p_cle: await hmac(`essai:${quoi}`), p_maxi: maxi, p_fenetre: fenetre, p_blocage: blocage })
  if (error) throw error
  return data as number
}
/** Posée par Cloudflare, devant Supabase : elle remplace celle que l'appelant aurait écrite. */
const adresse = (req: Request) => req.headers.get('cf-connecting-ip') ?? 'inconnue'
const patience = (secondes: number) => new Response(JSON.stringify({ erreur: 'patience', attente: secondes }), { status: 429, headers: { ...ENTETES, 'Retry-After': String(secondes) } })

const COURANTS = new Set(['12345678', '123456789', '1234567890', '11111111', '00000000', 'password', 'password1', 'motdepasse', 'azertyuiop', 'azerty123', 'qwertyuiop', 'qwerty123', 'iloveyou', 'jetaime1', 'soleil123', 'football', 'basicfit', 'musculation'])
const mdpValable = (m: string) => m.length >= 8 && m.length <= 72 && !COURANTS.has(m.toLowerCase()) && new Set(m).size > 2

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function creer(b: Record<string, unknown>) {
  const email = String(b.email ?? '').trim().toLowerCase(), motdepasse = String(b.motdepasse ?? '')
  if (!EMAIL.test(email) || email.length > 200) return non('email')
  if (!mdpValable(motdepasse)) return non('motdepasse')
  const code = await empreinte(String(b.code ?? ''))
  // Prise du code en une seule requête : deux personnes ne peuvent pas s'en servir à la fois.
  const { data: inv, error: e1 } = await admin.from('invitations').update({ utilise_le: new Date().toISOString() }).eq('code', code).is('utilise_le', null).gt('expire_le', new Date().toISOString()).select('hote').maybeSingle()
  if (e1) throw e1
  if (!inv) return non('invitation', 403)
  const rendreCode = () => admin.from('invitations').update({ utilise_le: null }).eq('code', code)
  // La base refuse tout compte qui n'est pas annoncé ici.
  const { error: e0 } = await admin.from('attendus').upsert({ email, annonce_le: new Date().toISOString() })
  if (e0) { await rendreCode(); throw e0 }
  const { data, error } = await admin.auth.admin.createUser({ email, password: await melanger(motdepasse), email_confirm: true })
  await admin.from('attendus').delete().eq('email', email)
  if (error || !data.user) {
    await rendreCode()
    return non(error?.code === 'email_exists' ? 'existe' : error?.code === 'weak_password' ? 'motdepasse' : 'creation')
  }
  const recuperation = tirer(5)
  const { error: e2 } = await admin.from('membres').insert({ user_id: data.user.id, hote: inv.hote, recuperation: await empreinte(recuperation) })
  if (e2) {
    await admin.auth.admin.deleteUser(data.user.id)
    await rendreCode()
    throw e2
  }
  return rendre({ recuperation })
}

async function connexion(b: Record<string, unknown>) {
  const email = String(b.email ?? '').trim().toLowerCase(), motdepasse = String(b.motdepasse ?? '')
  if (!EMAIL.test(email) || !motdepasse || motdepasse.length > 72) return non('identifiants')
  // Par compte aussi : changer d'adresse à chaque essai n'aide pas.
  const attente = await attendre(`email:${email}`, 10, '15 minutes', '15 minutes')
  if (attente) return patience(attente)
  const r = await fetch(`${Deno.env.get('SUPABASE_URL')}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: Deno.env.get('SUPABASE_ANON_KEY')!, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: await melanger(motdepasse) }),
  })
  const x = await r.json()
  if (r.status === 429) return patience(60)
  if (r.status >= 500) return non('serveur', 502)
  if (!r.ok) return non('identifiants')
  await admin.from('essais').delete().eq('cle', await hmac(`essai:email:${email}`))
  return rendre({ access_token: x.access_token, refresh_token: x.refresh_token, expires_in: x.expires_in, user: { id: x.user.id, email: x.user.email } })
}

async function recuperer(b: Record<string, unknown>) {
  const motdepasse = String(b.motdepasse ?? ''), email = String(b.email ?? '').trim().toLowerCase()
  if (!mdpValable(motdepasse)) return non('motdepasse')
  const { data: m } = await admin.from('membres').select('user_id').eq('recuperation', await empreinte(String(b.code ?? ''))).maybeSingle()
  if (!m) return non('recuperation', 403)
  const { data } = await admin.auth.admin.getUserById(m.user_id)
  if (data.user?.email !== email) return non('recuperation', 403)
  const { error } = await admin.auth.admin.updateUserById(m.user_id, { password: await melanger(motdepasse) })
  if (error) return non(error.code === 'weak_password' ? 'motdepasse' : 'creation')
  const recuperation = tirer(5)
  const { error: e } = await admin.from('membres').update({ recuperation: await empreinte(recuperation) }).eq('user_id', m.user_id)
  if (e) throw e
  return rendre({ recuperation })
}

async function inviter(req: Request) {
  const m = await membre(req)
  if (!m?.hote) return non('interdit', 403)
  const { count } = await admin.from('invitations').select('code', { count: 'exact', head: true }).eq('cree_par', m.id).is('utilise_le', null).gt('expire_le', new Date().toISOString())
  if ((count ?? 0) >= 20) return non('trop')
  const code = tirer(3)
  const { error } = await admin.from('invitations').insert({ code: await empreinte(code), cree_par: m.id })
  if (error) throw error
  return rendre({ code })
}

async function secours(req: Request) {
  const m = await membre(req)
  if (!m) return non('interdit', 403)
  const recuperation = tirer(5)
  const { error } = await admin.from('membres').update({ recuperation: await empreinte(recuperation) }).eq('user_id', m.id)
  if (error) throw error
  return rendre({ recuperation })
}

async function supprimer(req: Request) {
  const m = await membre(req)
  if (!m) return non('interdit', 403)
  const { error } = await admin.auth.admin.deleteUser(m.id)
  if (error) throw error
  return rendre({ fait: true })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: ENTETES })
  if (req.method !== 'POST') return non('methode', 405)
  try {
    const texte = await req.text()
    if (texte.length > 5000) return non('action', 413)
    let b: Record<string, unknown> = {}
    try { b = JSON.parse(texte) ?? {} } catch { /* corps illisible : aucune action */ }
    // Tout ce qui se devine : mot de passe, invitation, code de secours. 5 essais par minute et par adresse, puis 5 minutes d'attente.
    if (['connexion', 'creer', 'recuperer'].includes(String(b.action))) {
      const attente = await attendre(`ip:${adresse(req)}`, 5, '1 minute', '5 minutes')
      if (attente) return patience(attente)
    }
    switch (b.action) {
      case 'connexion': return await connexion(b)
      case 'creer': return await creer(b)
      case 'recuperer': return await recuperer(b)
      case 'inviter': return await inviter(req)
      case 'secours': return await secours(req)
      case 'supprimer': return await supprimer(req)
      default: return non('action')
    }
  } catch (e) {
    console.error(e instanceof Error ? e.message : e)
    return non('serveur', 500)
  }
})
