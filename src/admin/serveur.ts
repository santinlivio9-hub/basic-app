import { demander, ErreurServeur, messageErreur, ouvrirSession, prolonger, type Session } from '../compte/serveur.ts'
import type { LigneMascotte } from './mascottes.ts'
import type { Doc } from './routines.ts'

/** Une personne inscrite, telle que le serveur la montre à l'administrateur : ni poids, ni repas, ni mensurations. */
export interface Membre {
  id: string; email: string; prenom: string; nom: string; naissance: string | null; nouvelles: boolean; hote: boolean
  cree_le: string; provisoire_le: string | null; demande_mdp: string | null; objectif: 'seche' | 'maintien' | 'masse' | null
  seances: number; derniere: number | null; vu: string | null
}
export interface SeanceFaite { nom: string; debut: number; fin: number | null; exercices: number }

// Gardée le temps de l'onglet : fermer la page déconnecte.
const CLE = 'fonte-admin'
let session: Session | null = (() => { try { return JSON.parse(sessionStorage.getItem(CLE) ?? 'null') as Session | null } catch { return null } })()
const garder = (s: Session | null) => { session = s; try { if (s) sessionStorage.setItem(CLE, JSON.stringify(s)); else sessionStorage.removeItem(CLE) } catch { /* navigation privée stricte : la session tient en mémoire */ } }

export const moi = () => session
export const entrer = async (email: string, mdp: string) => garder(await ouvrirSession(email, mdp))
export const sortir = () => garder(null)

async function agir<T>(action: string, corps: Record<string, unknown> = {}): Promise<T> {
  if (!session) throw new ErreurServeur('session')
  if (session.expire - Date.now() < 60_000) garder(await prolonger(session.refresh))
  return demander<T>('/functions/v1/compte', { action: `admin:${action}`, ...corps }, session.acces)
}
export const listerMembres = () => agir<Membre[]>('liste')
export const lireSeances = (id: string) => agir<SeanceFaite[]>('seances', { id })
/** Sans `id` : tout le monde. */
export const lireMascottes = (id?: string) => agir<LigneMascotte[]>('mascottes', id ? { id } : {})
export const modifierMembre = (id: string, m: Pick<Membre, 'email' | 'prenom' | 'nom' | 'naissance'>) => agir<unknown>('modifier', { id, ...m })
export const donnerMotDePasse = (id: string) => agir<{ motdepasse: string }>('provisoire', { id })
export const supprimerMembre = (id: string) => agir<unknown>('supprimer', { id })
export const lireMesRoutines = () => agir<Doc[]>('routines')
export const envoyer = (cibles: string[], docs: Doc[]) => agir<{ personnes: number }>('envoyer', { cibles, docs })

/** Faut-il redemander le mot de passe ? */
export const finie = (e: unknown) => e instanceof ErreurServeur && ['session', 'reconnexion', 'refresh_token_not_found', 'refresh_token_already_used', 'session_not_found'].includes(e.code)
export const dire = (e: unknown) => {
  const c = e instanceof ErreurServeur ? e.code : ''
  return c === 'existe' ? 'Un autre compte a déjà cet e-mail.' : c === 'inconnu' ? 'Ce compte n’existe plus.' : c === 'age' ? 'Date refusée : il faut avoir 15 ans.' : messageErreur(e)
}
