import type { Carte } from '../domaine/ia.ts'
import type { ReglageMachine } from '../catalogue/charges.ts'
import type { Exercice, Machine } from '../catalogue/types.ts'
import type { Aliment } from '../catalogue/aliments.ts'
import type { Macros, Profil, TypeRepas } from '../domaine/nutrition.ts'
import type { Habits, Perso } from '../mascotte/garderobe.ts'
import type { Action, Bouton } from '../mascotte/discussion.ts'
import type { Humeur } from '../mascotte/poses.ts'
import type { Ton } from '../domaine/repliques.ts'
import type { Fiche } from '../compte/serveur.ts'
import type { Droits } from '../domaine/premium.ts'
import type { Fourchette, Seance, TypeSerie } from '../domaine/types.ts'

export type { Profil, ReglageMachine, Seance }

export interface Club {
  id: string
  nom: string
  /** Identifiants des machines cochées. */
  machines: string[]
  /** Disques disponibles, en kg. */
  disques: number[]
}

export type MachinePerso = Machine & { perso: true; photo?: Blob; creeLe: number }
export type ExercicePerso = Exercice & { perso: true; creeLe: number }

export interface ReglageExercice {
  exerciceId: string
  fourchette?: Fourchette
  reposS?: number
  parCote?: boolean
}

export interface Dossier {
  id: string
  nom: string
  ordre: number
}

export interface RoutineExercice {
  uid: string
  exerciceId: string
  series: TypeSerie[]
  supersetId: string | null
  note: string
}

export interface Routine {
  id: string
  nom: string
  dossierId: string | null
  ordre: number
  exercices: RoutineExercice[]
  creeLe: number
  modifieLe: number
  /** Prénom de la personne qui l'a envoyée depuis la page d'administration. */
  de?: string
}

export type Theme = 'sombre' | 'clair' | 'systeme'

export interface Prefs {
  id: 'prefs'
  clubActifId: string
  theme: Theme
  rirVisible: boolean
  son: boolean
  /** Sons des boutons, des séries et des messages. */
  clics: boolean
  derniereSauvegarde: number | null
  /** Faux seulement sur un carnet tout neuf : l'écran de bienvenue s'affiche une fois. */
  accueilVu: boolean
  /** Qui montre le mouvement sur les machines 3D. */
  corps3d: 'ecorche' | Perso
  /** Réponses de l'IA : nul tant que la question n'a pas été posée. */
  ia: boolean | null
}

export const MESURES = {
  poids: { nom: 'Poids', unite: 'kg', min: 30, max: 300 },
  graisse: { nom: 'Masse grasse', unite: '%', min: 3, max: 60 },
  cou: { nom: 'Cou', unite: 'cm', min: 20, max: 70 },
  epaules: { nom: 'Épaules', unite: 'cm', min: 70, max: 200 },
  poitrine: { nom: 'Poitrine', unite: 'cm', min: 50, max: 200 },
  bras: { nom: 'Bras', unite: 'cm', min: 15, max: 70 },
  avantbras: { nom: 'Avant-bras', unite: 'cm', min: 12, max: 60 },
  ventre: { nom: 'Ventre', unite: 'cm', min: 40, max: 200 },
  hanches: { nom: 'Hanches', unite: 'cm', min: 50, max: 200 },
  cuisse: { nom: 'Cuisse', unite: 'cm', min: 25, max: 110 },
  mollet: { nom: 'Mollet', unite: 'cm', min: 18, max: 70 },
} as const
export type TypeMesure = keyof typeof MESURES

/** Une valeur par type et par jour : se repeser le même jour remplace. */
export interface Mesure {
  id: string
  type: TypeMesure
  jour: string
  valeur: number
}

/** Un aliment mangé. Ses valeurs pour 100 g sont copiées : modifier l'aliment plus tard ne change pas le passé. */
export interface Prise extends Macros {
  id: string
  jour: string
  repas: TypeRepas
  alimentId: string
  nom: string
  grammes: number
  ajouteLe: number
}

/** Le compagnon : qui il est, comment il s'habille, comment il parle. Chaque personnage garde sa tenue. */
export interface ReglageMascotte {
  id: 'mascotte'
  perso: Perso
  habits: Record<Perso, Habits>
  fond: string
  ton: Ton
  /** Présent sur l'accueil, dans Manger et pendant la séance. */
  visible: boolean
  /** Enchaînement joué quand on la touche (Premium) ; absent : une réaction au hasard. */
  geste?: string
}
/** Une bulle de la discussion. Celles de la mascotte gardent de quoi reprendre le fil. */
export interface Message {
  id: string
  t: number
  de: 'moi' | 'mascotte'
  texte: string
  perso?: Perso
  humeur?: Humeur
  sujet?: string
  suggestions?: string[]
  boutons?: Bouton[]
  propose?: Action
  /** Ce que la réponse a écrit ailleurs, pour pouvoir l'annuler. */
  fait?: Ecrit
  /** Un repas à vérifier. Une fois noté, `fait` est rempli. */
  carte?: Carte
  /** Réponse écrite par l'IA. */
  ia?: true
  /** Photo envoyée, réduite et sans localisation. Ne quitte le téléphone que pour être lue. */
  photo?: string
}
export type Ecrit = { prises: string[] } | { mesure: string; avant: Mesure | null }
/** Ligne modifiée ici et pas encore envoyée. */
export interface Attente { table: string; id: string; t: number }
/** Le compte relié à ce téléphone. Ne part ni dans la sauvegarde ni en ligne. */
export interface Compte {
  id: 'compte'
  userId: string
  email: string
  /** Absente tant que le premier échange n'a pas répondu, ou sur un compte relié avant qu'elle existe. */
  fiche?: Fiche
  /** Premium, articles et réglages de la boutique, tels que le serveur les a donnés la dernière fois. */
  droits?: Droits
  /** Faux après une déconnexion : on garde seulement à qui sont les données. */
  connecte: boolean
  acces: string
  refresh: string
  expire: number
  appareil: string
  /** Dernière version reçue du serveur. */
  curseur: number
  /** Version de la base locale au dernier échange complet. */
  schema: number
  derniere: number | null
  souci: 'reseau' | 'session' | 'erreur' | null
}
/** Tenue composée et gardée par l'utilisateur. */
export interface TenuePerso { id: string; nom: string; habits: Habits; perso: Perso; image?: Blob; creeLe: number }
/** Image de la mascotte dans sa tenue du moment, refaite à chaque changement. `cle` dit de quelle tenue il s'agit. */
export interface Portrait { id: string; perso: Perso; cle: string; humeur: Humeur | 'tete' | 'pied'; image: Blob }

export type AlimentPerso = Aliment & { perso: true; creeLe: number }

/** `etat` : l'écran des amis. `profil:…`, `img:…`, `pied:…` : une personne. `v` : version de son image. */
export interface LigneAmis { id: string; valeur: unknown; v?: string; le: number }

/** Un repas enregistré, à remettre en un appui. */
export interface RepasPerso {
  id: string
  nom: string
  elements: { alimentId: string; g: number }[]
  creeLe: number
}
