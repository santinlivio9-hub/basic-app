import type { Droits } from '../domaine/premium.ts'
import { ESSAI, lectureSeule } from '../essai.ts'

/** Le serveur des comptes (Supabase, Paris). Seul fichier qui parle au réseau. */
const ADRESSE = 'https://wbltxyoujuxfgqfutgdp.supabase.co'
/** Clé publique, faite pour être dans l'appli : sans session, elle ne donne accès à rien. */
const CLE = 'sb_publishable_upMU2zjP6jqRVDqyy1VPgA_AuX8NMXx'

export interface Session { userId: string; email: string; acces: string; refresh: string; expire: number }
export interface Document { nom_table: string; id: string; data: Record<string, unknown> | null; modifie_le: number; appareil: string; version: number }
/** Ce que le serveur sait de la personne. `provisoire` : le mot de passe vient de l'administrateur, il faut le changer. */
export interface Fiche { prenom: string; nom: string; naissance: string | null; nouvelles: boolean; provisoire: boolean }
export type Envoi = Pick<Document, 'nom_table' | 'id' | 'data' | 'modifie_le'>

/** `reseau` : pas de réponse. `session` : la session n'est plus valable. Le reste vient du serveur. */
export class ErreurServeur extends Error {
  code: string
  /** Secondes à attendre avant de réessayer. */
  attente: number
  constructor(code: string, attente = 0) { super(code); this.code = code; this.attente = attente }
}

export async function demander<T>(chemin: string, corps?: unknown, acces?: string, delai = 20_000): Promise<T> {
  if (ESSAI && !lectureSeule(chemin, corps)) throw new ErreurServeur('essai')
  let r: Response
  try {
    r = await fetch(ADRESSE + chemin, {
      method: corps === undefined ? 'GET' : 'POST',
      headers: { apikey: CLE, 'Content-Type': 'application/json', ...(acces && { Authorization: `Bearer ${acces}` }) },
      ...(corps !== undefined && { body: JSON.stringify(corps) }),
      signal: AbortSignal.timeout(delai),
    })
  } catch { throw new ErreurServeur('reseau') }
  const texte = await r.text()
  let x: unknown = null
  try { x = texte ? JSON.parse(texte) : null } catch { /* une page d'erreur, pas une réponse */ }
  if (r.ok) return x as T
  const e = x as { erreur?: string; attente?: number; error_code?: string; code?: string; message?: string } | null
  if (e?.erreur && e.erreur !== 'interdit') throw new ErreurServeur(e.erreur, e.attente)
  if (e?.error_code) throw new ErreurServeur(e.error_code)
  // Un refus écrit dans la base (`raise exception '…'`) : son texte est un code connu d'ici.
  if (e?.code === 'P0001' && e.message && e.message in MESSAGES) throw new ErreurServeur(e.message)
  throw new ErreurServeur(r.status === 401 || r.status === 403 ? 'session' : r.status === 429 ? 'over_request_rate_limit' : 'serveur')
}

interface Jetons { access_token: string; refresh_token: string; expires_in: number; user: { id: string; email?: string } }
const session = (j: Jetons): Session => ({ userId: j.user.id, email: j.user.email ?? '', acces: j.access_token, refresh: j.refresh_token, expire: Date.now() + j.expires_in * 1000 })

/** Par la fonction, jamais directement : c'est elle qui compte les essais. */
export const ouvrirSession = async (email: string, motdepasse: string) => session(await demander<Jetons>('/functions/v1/compte', { action: 'connexion', email, motdepasse }))
export const prolonger = async (refresh_token: string) => session(await demander<Jetons>('/auth/v1/token?grant_type=refresh_token', { refresh_token }))
export const fermerSession = (acces: string) => demander<unknown>('/auth/v1/logout?scope=local', {}, acces)

export interface Identite { prenom: string; nom: string; naissance: string; /** Accepte les nouvelles de l'appli par e-mail. */ nouvelles: boolean }
export const creerCompte = async (email: string, motdepasse: string, i: Identite) => session(await demander<Jetons>('/functions/v1/compte', { action: 'creer', email, motdepasse, ...i }))
/** Prévient l'administrateur, qui donne un mot de passe provisoire. */
export const demanderMotDePasse = (email: string) => demander<unknown>('/functions/v1/compte', { action: 'oubli', email })
export const remplacerMotDePasse = (acces: string, motdepasse: string, ancien: string) => demander<unknown>('/functions/v1/compte', { action: 'changer', motdepasse, ancien }, acces)
export const majFiche = (acces: string, i: Identite) => demander<unknown>('/functions/v1/compte', { action: 'fiche', ...i }, acces)
export const changerMotDePasse = (email: string, motdepasse: string, code: string) => demander<{ recuperation: string }>('/functions/v1/compte', { action: 'recuperer', email, motdepasse, code })
export const refaireSecours = (acces: string) => demander<{ recuperation: string }>('/functions/v1/compte', { action: 'secours' }, acces)
export const supprimerCompte = (acces: string) => demander<unknown>('/functions/v1/compte', { action: 'supprimer' }, acces)
/** Une session reste valable jusqu'à une heure après la suppression du compte : sans fiche, le compte n'existe plus. */
export async function lireFiche(acces: string): Promise<Fiche> {
  const [f] = await demander<{ prenom: string; nom: string; naissance: string | null; nouvelles: boolean; provisoire_le: string | null }[]>('/rest/v1/membres?select=prenom,nom,naissance,nouvelles,provisoire_le', undefined, acces)
  if (!f) throw new ErreurServeur('session')
  return { prenom: f.prenom, nom: f.nom, naissance: f.naissance, nouvelles: f.nouvelles, provisoire: !!f.provisoire_le }
}

/** Premium, articles reçus, réglages de la boutique et annonces. */
export const lireDroits = (acces: string) => demander<Droits>('/rest/v1/rpc/mes_droits', {}, acces)
/** Demande un objet à l'administrateur. */
export const demanderObjet = (acces: string, objet: string) => demander<unknown>('/rest/v1/rpc/demander', { objet }, acces)
/** Ouvre la page de paiement. Elle est chez Stripe : aucune carte ne passe par l'appli. L'appli de test ne demande que des achats d'essai. */
export const ouvrirPaiement = (acces: string, objet: string, parents: boolean) => demander<{ url: string; page: string }>('/functions/v1/paiement', { action: 'payer', objet, accord: true, parents, essai: ESSAI }, acces)
/** `ouvert` : la page de paiement attend encore. `attente` : la banque n'a pas confirmé. */
export type EtatAchat = 'paye' | 'attente' | 'ouvert' | 'annule'
export const verifierPaiement = (acces: string, page: string) => demander<{ etat: EtatAchat; objet?: string }>('/functions/v1/paiement', { action: 'verifier', page, essai: ESSAI }, acces)
/** Rend un achat : remboursé en entier, tout de suite. Donne l'heure du serveur. */
export const renoncer = async (acces: string, achat: string) => (await demander<{ le: number }>('/functions/v1/paiement', { action: 'renoncer', achat, essai: ESSAI }, acces, 40_000)).le
export interface Vendeur { nom: string; adresse: string; email: string; telephone: string; siret: string; mediateur: string }
/** Mentions du vendeur, publiques une fois la vente ouverte. Vide avant. */
export const lireVendeur = async () => (await demander<{ fiche: Vendeur }[]>('/rest/v1/vendeur?select=fiche'))[0]?.fiche ?? null
/** Page où l'on gère son abonnement. */
export const ouvrirAbonnement = async (acces: string) => (await demander<{ url: string }>('/functions/v1/paiement', { action: 'gerer' }, acces)).url

/** Amis : une seule porte. Ce que chacun a le droit de voir se décide dans la base, jamais ici. */
export async function demanderAmis<T>(acces: string, quoi: string, donnees: Record<string, unknown> = {}): Promise<T> {
  const r = await demander<T & { erreur?: string }>('/rest/v1/rpc/amis', { quoi, donnees }, acces)
  if (r?.erreur) throw new ErreurServeur(r.erreur)
  return r
}

export const lireDocuments = (acces: string, apres: number, limite: number) => demander<Document[]>(`/rest/v1/documents?select=nom_table,id,data,modifie_le,appareil,version&version=gt.${apres}&order=version&limit=${limite}`, undefined, acces)
export const envoyerDocuments = (acces: string, docs: Envoi[], appareil: string) => demander<number>('/rest/v1/rpc/pousser', { docs, appareil }, acces)

/** `sans-cle` : l'administrateur n'a pas encore branché l'IA. `age` : moins de 18 ans. */
export type EtatIA = 'pret' | 'sans-cle' | 'age'
export interface DemandeIA { texte: string; image?: string; ton: string; perso: string; contexte: string; aliments: string; avant: { moi: boolean; texte: string }[] }
export const etatIA = async (acces: string) => (await demander<{ etat: EtatIA }>('/functions/v1/ia', { action: 'etat' }, acces)).etat
/** Une réponse avec photo prend plusieurs secondes : on attend plus longtemps que d'habitude. */
export const demanderIA = async (acces: string, d: DemandeIA) => (await demander<{ reponse: unknown }>('/functions/v1/ia', { action: 'repondre', ...d }, acces, 45_000)).reponse

const MESSAGES: Record<string, string> = {
  essai: 'Appli de test : elle ne change rien en ligne. Fais-le dans la vraie appli.',
  reseau: 'Pas de réponse du serveur. Vérifie ta connexion et réessaie.',
  session: 'Ta session a expiré. Reconnecte-toi.',
  identite: 'Il manque ton prénom ou ton nom.',
  age: 'Il faut avoir 15 ans pour créer un compte. L’appli marche aussi sans compte.',
  provisoire: 'Ce mot de passe provisoire a plus de 7 jours. Demande-en un nouveau avec « Mot de passe oublié ».',
  ancien: 'Ton mot de passe actuel n’est pas le bon.',
  recuperation: 'E-mail ou code de secours incorrect.',
  email: 'Cette adresse e-mail n’est pas valable.',
  motdepasse: 'Mot de passe refusé : 8 à 72 caractères, et pas trop facile à deviner.',
  existe: 'Un compte existe déjà avec cet e-mail. Connecte-toi.',
  identifiants: 'E-mail ou mot de passe incorrect.',
  arret: 'L’abonnement payé n’a pas pu être arrêté, donc le compte n’est pas supprimé. Réessaie dans un moment.',
  ferme: 'Le paiement n’est pas ouvert.',
  objet: 'Cet article n’est pas en vente.',
  deja: 'Tu l’as déjà. Appuie sur « Retrouver mes achats ».',
  accord: 'Coche les conditions de vente pour continuer.',
  parents: 'Avant 18 ans, il faut l’accord de tes parents.',
  achat: 'Cet achat est introuvable, ou déjà remboursé.',
  delai: 'Les 14 jours sont passés.',
  abonne: 'Arrête d’abord ton abonnement, puis prends le Premium à vie.',
  abonnement: 'Aucun abonnement payant à gérer.',
  absent: 'Active d’abord les amis.',
  inconnu: 'Cette personne n’est plus disponible.',
  soi: 'C’est ton propre code. Envoie-le à un ami.',
  code: 'Aucun ami avec ce code. Vérifie les 8 lettres et chiffres.',
  seance: 'Cette séance n’est plus partagée.',
  texte: 'Écris quelque chose avant d’envoyer.',
  image: 'Cette image n’a pas pu être envoyée. Essaie une autre photo.',
  trop: 'Tu vas un peu vite. Réessaie dans un moment.',
  over_request_rate_limit: 'Trop d’essais. Attends quelques minutes.',
}
export function messageErreur(e: unknown): string {
  if (e instanceof ErreurServeur && e.code === 'patience') { const min = Math.max(1, Math.ceil(e.attente / 60)); return `Trop d’essais. Réessaie dans ${min} ${min > 1 ? 'minutes' : 'minute'}.` }
  return (e instanceof ErreurServeur && MESSAGES[e.code]) || 'Le serveur a eu un problème. Réessaie dans un moment.'
}
