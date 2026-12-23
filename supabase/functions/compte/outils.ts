// Ce que les actions du compte et de l'administration ont en commun.
import { createClient } from 'jsr:@supabase/supabase-js@2'

export const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } })

export const ENTETES = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
}
export const rendre = (corps: unknown, statut = 200) => new Response(JSON.stringify(corps), { status: statut, headers: ENTETES })
export const non = (erreur: string, statut = 400) => rendre({ erreur }, statut)

// Sans 0, O, 1, I ni L : un code se recopie à la main.
const LETTRES = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export function tirer(groupes: number): string {
  const sortie: string[] = []
  while (sortie.length < groupes * 4) for (const o of crypto.getRandomValues(new Uint8Array(32))) if (o < 248 && sortie.length < groupes * 4) sortie.push(LETTRES[o % 31])
  return sortie.join('').replace(/(.{4})(?=.)/g, '$1-')
}
export const nettoyer = (c: unknown) => String(c ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')
export async function empreinte(code: string): Promise<string> {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nettoyer(code)))
  return [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, '0')).join('')
}

export interface Membre { id: string; hote: boolean; provisoire_le: string | null; /** Heure de la connexion, en secondes. */ depuis: number }
export async function membre(req: Request): Promise<Membre | null> {
  const jeton = req.headers.get('Authorization')?.replace(/^Bearer /, '')
  if (!jeton) return null
  const { data } = await admin.auth.getUser(jeton)
  if (!data.user) return null
  const { data: m } = await admin.from('membres').select('hote, provisoire_le').eq('user_id', data.user.id).maybeSingle()
  if (!m) return null
  // Le jeton vient d'être vérifié ci-dessus : son contenu est sûr.
  const { amr } = JSON.parse(atob(jeton.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))) as { amr?: { timestamp: number }[] }
  return { id: data.user.id, hote: m.hote, provisoire_le: m.provisoire_le, depuis: Math.max(0, ...(amr ?? []).map((x) => x.timestamp)) }
}

export async function hmac(texte: string): Promise<string> {
  const { data, error } = await admin.from('coffre').select('valeur').eq('nom', 'poivre').single()
  if (error) throw error
  const cle = await crypto.subtle.importKey('raw', new TextEncoder().encode(data.valeur), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', cle, new TextEncoder().encode(texte)))].map((x) => x.toString(16).padStart(2, '0')).join('')
}
/** Ce que l'authentification connaît : jamais le mot de passe tapé. Le deviner oblige à passer par ici, où les essais sont comptés. */
export const melanger = (motdepasse: string) => hmac(`mdp:${motdepasse}`)

/** Secondes à attendre, ou 0. L'adresse et l'e-mail ne sont gardés que sous forme d'empreinte, un jour au plus. */
export async function attendre(quoi: string, maxi: number, fenetre: string, blocage: string): Promise<number> {
  const { data, error } = await admin.rpc('tenter', { p_cle: await hmac(`essai:${quoi}`), p_maxi: maxi, p_fenetre: fenetre, p_blocage: blocage })
  if (error) throw error
  return data as number
}
/** Posée par Cloudflare, devant Supabase : elle remplace celle que l'appelant aurait écrite. */
export const adresse = (req: Request) => req.headers.get('cf-connecting-ip') ?? 'inconnue'
export const patience = (secondes: number) => new Response(JSON.stringify({ erreur: 'patience', attente: secondes }), { status: 429, headers: { ...ENTETES, 'Retry-After': String(secondes) } })

const COURANTS = new Set(['12345678', '123456789', '1234567890', '11111111', '00000000', 'password', 'password1', 'motdepasse', 'azertyuiop', 'azerty123', 'qwertyuiop', 'qwerty123', 'iloveyou', 'jetaime1', 'soleil123', 'football', 'basicfit', 'musculation'])
export const mdpValable = (m: string) => m.length >= 8 && m.length <= 72 && !COURANTS.has(m.toLowerCase()) && new Set(m).size > 2

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Texte court venu d'un formulaire. */
export const court = (x: unknown, max: number) => String(x ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
/** Date AAAA-MM-JJ d'une personne d'au moins 15 ans : l'âge où l'on peut créer un compte seul en France. Sinon null. */
export function naissanceValable(x: unknown): string | null {
  const j = String(x ?? '')
  if (!/^(19[2-9]\d|20\d\d)-\d\d-\d\d$/.test(j) || Number.isNaN(Date.parse(j)) || new Date(j).toISOString().slice(0, 10) !== j) return null
  const limite = new Date()
  limite.setUTCFullYear(limite.getUTCFullYear() - 15)
  return j <= limite.toISOString().slice(0, 10) ? j : null
}
/** Pose un mot de passe et coupe les sessions ouvertes ailleurs. */
export async function poserMdp(id: string, motdepasse: string): Promise<string | null> {
  const { error } = await admin.auth.admin.updateUserById(id, { password: await melanger(motdepasse) })
  if (error) return error.code === 'weak_password' ? 'motdepasse' : 'creation'
  const { error: e } = await admin.rpc('fermer_sessions', { qui: id })
  if (e) throw e
  return null
}
/** Avant de supprimer un compte : son abonnement payé continuerait d'être prélevé. Faux si Stripe n'a pas pu l'arrêter. */
export async function arreterAbonnement(id: string): Promise<boolean> {
  const { data, error } = await admin.from('droits').select('abonnement').eq('user_id', id).maybeSingle()
  if (error) throw error
  if (!data?.abonnement) return true
  const r = await fetch(`https://api.stripe.com/v1/subscriptions/${encodeURIComponent(data.abonnement)}`, { method: 'DELETE', headers: { Authorization: `Bearer ${Deno.env.get('STRIPE_SECRET_KEY') ?? ''}` } })
  // 404 : il n'existe déjà plus.
  return r.ok || r.status === 404
}
