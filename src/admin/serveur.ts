import { demander, ErreurServeur, messageErreur, ouvrirSession, prolonger, type Session, type Vendeur } from '../compte/serveur.ts'
import type { ConfigBoutique } from '../domaine/premium.ts'
import { nomLocal } from '../essai.ts'
import type { LigneMascotte } from './mascottes.ts'
import type { Doc } from './routines.ts'

/** Une personne inscrite, telle que le serveur la montre à l'administrateur : ni poids, ni repas, ni mensurations. */
export interface Membre {
  id: string; email: string; prenom: string; nom: string; naissance: string | null; nouvelles: boolean; hote: boolean
  cree_le: string; provisoire_le: string | null; demande_mdp: string | null; objectif: 'seche' | 'maintien' | 'masse' | null
  seances: number; derniere: number | null; vu: string | null; premium: boolean
}
export interface Demande { id: number; qui: string; nom: string; objet: string; le: string }
export interface DroitsAdmin {
  offert_jusqua: string | null; abo_jusqua: string | null; a_vie: boolean; a_vie_source: 'offert' | 'achat' | null
  objets: { objet: string; source: 'offert' | 'achat' | 'mois' | 'essai'; le: string }[]
}
export interface Chiffres {
  inscrits: number; actifs7: number; actifs30: number; premium: number; ia_mois: number; ia_entree: number; ia_sortie: number; encaisse_mois: number
  semaines: { lundi: string; seances: number; personnes: number; inscrits: number }[]
  articles: { objet: string; nombre: number }[]
}
export interface AnnonceEnvoyee { id: number; titre: string; texte: string; pour: 'tous' | 'premium' | 'gratuit'; le: string; fin: string }
export interface LigneJournal { id: number; action: string; cible: string; detail: string; le: string }
/** Signalé par quelqu'un dans les amis. `present` : le commentaire est encore là. */
export interface Signalement { id: number; cible: string; nom: string; pseudo: string | null; par: string; genre: 'profil' | 'commentaire'; texte: string; present: boolean; photo: string | null; le: string }
export interface SeanceFaite { nom: string; debut: number; fin: number | null; exercices: number }

// Gardée le temps de l'onglet : fermer la page déconnecte.
const CLE = nomLocal('fonte-admin')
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

export const lireDroits = (id: string) => agir<DroitsAdmin>('droits', { id })
/** `jours` ne compte que pour le Premium ; 0 = à vie. */
export const offrir = (cibles: string[], objet: string, jours: number) => agir<{ personnes: number }>('offrir', { cibles, objet, jours })
export const retirer = (id: string, objet: string) => agir<unknown>('retirer', { id, objet })
export const lireDemandes = () => agir<Demande[]>('demandes')
export const repondre = (numero: number, accord: boolean) => agir<unknown>('repondre', { numero, accord })
/** `stripe` : tout est prêt pour vendre. `cle` : `essai` n'encaisse rien. `testeur` : j'achète comme les autres, avec une fausse carte. */
export interface EtatVente { config: Partial<ConfigBoutique>; stripe: boolean; cle: 'absente' | 'essai' | 'reelle'; webhook: boolean; vendeur: Partial<Vendeur>; testeur: boolean }
export const lireBoutique = () => agir<EtatVente>('boutique')
export const regler = (config: ConfigBoutique) => agir<EtatVente>('regler', { config })
export const enregistrerVendeur = (fiche: Vendeur) => agir<EtatVente>('vendeur', { fiche })
export const reglerEssai = (oui: boolean) => agir<EtatVente>('testeur', { oui })
export const lireChiffres = () => agir<Chiffres>('chiffres')
export const lireAnnonces = () => agir<AnnonceEnvoyee[]>('annonces')
export const annoncerATous = (a: { titre: string; texte: string; pour: AnnonceEnvoyee['pour']; jours: number }) => agir<unknown>('annoncer', a)
export const retirerAnnonce = (numero: number) => agir<unknown>('retirer_annonce', { numero })
export const lireSignalements = () => agir<Signalement[]>('signalements')
export const moderer = (numero: number, retirer: boolean) => agir<unknown>('moderer', { numero, retirer })
export const lireJournal = () => agir<LigneJournal[]>('journal')

/** Faut-il redemander le mot de passe ? */
export const finie = (e: unknown) => e instanceof ErreurServeur && ['session', 'reconnexion', 'refresh_token_not_found', 'refresh_token_already_used', 'session_not_found'].includes(e.code)
export const dire = (e: unknown) => {
  const c = e instanceof ErreurServeur ? e.code : ''
  return c === 'existe' ? 'Un autre compte a déjà cet e-mail.' : c === 'inconnu' ? 'Ce compte n’existe plus.' : c === 'age' ? 'Date refusée : il faut avoir 15 ans.'
    : c === 'stripe' ? 'Ajoute d’abord tes deux clés Stripe dans Supabase.' : c === 'vendeur' ? 'Une information du vendeur manque ou n’est pas valable (e-mail, téléphone ou SIRET).' : c === 'reglages' ? 'Un prix ou un réglage n’est pas valable.' : c === 'traitee' ? 'Cette demande a déjà une réponse. Actualise la page.' : messageErreur(e)
}
