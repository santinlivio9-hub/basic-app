/** Le serveur des comptes (Supabase, Paris). Seul fichier qui parle au réseau. */
const ADRESSE = 'https://wbltxyoujuxfgqfutgdp.supabase.co'
/** Clé publique, faite pour être dans l'appli : sans session, elle ne donne accès à rien. */
const CLE = 'sb_publishable_upMU2zjP6jqRVDqyy1VPgA_AuX8NMXx'

export interface Session { userId: string; email: string; acces: string; refresh: string; expire: number }
export interface Document { nom_table: string; id: string; data: Record<string, unknown> | null; modifie_le: number; appareil: string; version: number }
export type Envoi = Pick<Document, 'nom_table' | 'id' | 'data' | 'modifie_le'>

/** `reseau` : pas de réponse. `session` : la session n'est plus valable. Le reste vient du serveur. */
export class ErreurServeur extends Error {
  code: string
  /** Secondes à attendre avant de réessayer. */
  attente: number
  constructor(code: string, attente = 0) { super(code); this.code = code; this.attente = attente }
}

async function demander<T>(chemin: string, corps?: unknown, acces?: string): Promise<T> {
  let r: Response
  try {
    r = await fetch(ADRESSE + chemin, {
      method: corps === undefined ? 'GET' : 'POST',
      headers: { apikey: CLE, 'Content-Type': 'application/json', ...(acces && { Authorization: `Bearer ${acces}` }) },
      ...(corps !== undefined && { body: JSON.stringify(corps) }),
      signal: AbortSignal.timeout(20_000),
    })
  } catch { throw new ErreurServeur('reseau') }
  const texte = await r.text()
  let x: unknown = null
  try { x = texte ? JSON.parse(texte) : null } catch { /* une page d'erreur, pas une réponse */ }
  if (r.ok) return x as T
  const e = x as { erreur?: string; attente?: number; error_code?: string } | null
  if (e?.erreur && e.erreur !== 'interdit') throw new ErreurServeur(e.erreur, e.attente)
  if (e?.error_code) throw new ErreurServeur(e.error_code)
  throw new ErreurServeur(r.status === 401 || r.status === 403 ? 'session' : r.status === 429 ? 'over_request_rate_limit' : 'serveur')
}

interface Jetons { access_token: string; refresh_token: string; expires_in: number; user: { id: string; email?: string } }
const session = (j: Jetons): Session => ({ userId: j.user.id, email: j.user.email ?? '', acces: j.access_token, refresh: j.refresh_token, expire: Date.now() + j.expires_in * 1000 })

/** Par la fonction, jamais directement : c'est elle qui compte les essais. */
export const ouvrirSession = async (email: string, motdepasse: string) => session(await demander<Jetons>('/functions/v1/compte', { action: 'connexion', email, motdepasse }))
export const prolonger = async (refresh_token: string) => session(await demander<Jetons>('/auth/v1/token?grant_type=refresh_token', { refresh_token }))
export const fermerSession = (acces: string) => demander<unknown>('/auth/v1/logout?scope=local', {}, acces)

export const creerCompte = (email: string, motdepasse: string, code: string) => demander<{ recuperation: string }>('/functions/v1/compte', { action: 'creer', email, motdepasse, code })
export const changerMotDePasse = (email: string, motdepasse: string, code: string) => demander<{ recuperation: string }>('/functions/v1/compte', { action: 'recuperer', email, motdepasse, code })
export const refaireSecours = (acces: string) => demander<{ recuperation: string }>('/functions/v1/compte', { action: 'secours' }, acces)
export const inviter = (acces: string) => demander<{ code: string }>('/functions/v1/compte', { action: 'inviter' }, acces)
export const supprimerCompte = (acces: string) => demander<unknown>('/functions/v1/compte', { action: 'supprimer' }, acces)
/** Une session reste valable jusqu'à une heure après la suppression du compte : sans fiche, le compte n'existe plus. */
export async function estHote(acces: string): Promise<boolean> {
  const [fiche] = await demander<{ hote: boolean }[]>('/rest/v1/membres?select=hote', undefined, acces)
  if (!fiche) throw new ErreurServeur('session')
  return fiche.hote
}

export const lireDocuments = (acces: string, apres: number, limite: number) => demander<Document[]>(`/rest/v1/documents?select=nom_table,id,data,modifie_le,appareil,version&version=gt.${apres}&order=version&limit=${limite}`, undefined, acces)
export const envoyerDocuments = (acces: string, docs: Envoi[], appareil: string) => demander<number>('/rest/v1/rpc/pousser', { docs, appareil }, acces)

const MESSAGES: Record<string, string> = {
  reseau: 'Pas de réponse du serveur. Vérifie ta connexion et réessaie.',
  session: 'Ta session a expiré. Reconnecte-toi.',
  invitation: 'Ce code d’invitation n’existe pas, a déjà servi ou a expiré.',
  recuperation: 'E-mail ou code de secours incorrect.',
  email: 'Cette adresse e-mail n’est pas valable.',
  motdepasse: 'Mot de passe refusé : 8 à 72 caractères, et pas trop facile à deviner.',
  existe: 'Un compte existe déjà avec cet e-mail. Connecte-toi.',
  identifiants: 'E-mail ou mot de passe incorrect.',
  over_request_rate_limit: 'Trop d’essais. Attends quelques minutes.',
  trop: 'Tu as déjà 20 invitations en attente.',
}
export function messageErreur(e: unknown): string {
  if (e instanceof ErreurServeur && e.code === 'patience') { const min = Math.max(1, Math.ceil(e.attente / 60)); return `Trop d’essais. Réessaie dans ${min} ${min > 1 ? 'minutes' : 'minute'}.` }
  return (e instanceof ErreurServeur && MESSAGES[e.code]) || 'Le serveur a eu un problème. Réessaie dans un moment.'
}
