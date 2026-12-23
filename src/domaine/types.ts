/** Une charge telle qu'on la calcule (`exact`, en kg) et telle qu'on la lit sur la machine (`etiquette`). */
export interface Charge {
  exact: number
  etiquette: string
}

/** `charge` : plus c'est lourd, plus c'est dur. `assistance` : la pile aide, donc l'inverse. */
export type SensCharge = 'charge' | 'assistance'

export type TypeSerie = 'echauffement' | 'normale' | 'degressive' | 'echec'
export type Cote = 'gauche' | 'droite'

export interface Serie {
  uid: string
  type: TypeSerie
  charge: Charge | null
  reps: number | null
  /** Cardio et gainage. */
  dureeS?: number | null
  distanceKm?: number | null
  /** Renseigné seulement si la série ne travaille qu'un côté. */
  cote?: Cote | null
  rir?: number | null
  valideeLe: number | null
}

export interface Fourchette {
  min: number
  max: number
  /** Au-delà, on propose de monter même si la charge suivante fait passer sous `min`. */
  plafond: number
}

export interface ExerciceSeance {
  uid: string
  exerciceId: string
  machineId: string
  note: string
  reposS: number
  fourchette: Fourchette
  parCote: boolean
  supersetId: string | null
  /** Consigne du Coach pour cette séance : remplace le conseil calculé. */
  coach?: string
  series: Serie[]
}

export interface Chrono {
  debut: number
  dureeS: number
  exerciceUid: string
}

export interface Seance {
  id: string
  nom: string
  routineId: string | null
  clubId: string
  debut: number
  fin: number | null
  etat: 'en_cours' | 'terminee'
  exercices: ExerciceSeance[]
  /** Copie des identifiants d'exercices, pour l'index de la base. */
  exerciceIds: string[]
  chrono: Chrono | null
  /** Exercice affiché, pour reprendre exactement au même endroit. */
  exerciceActif: string | null
  note: string
  source: 'app' | 'hevy'
  /** Séance d'un programme du Coach : lequel, et son numéro. */
  coach?: { programme: string; n: number }
  cleImport?: string
}

export const FOURCHETTE_DEFAUT: Fourchette = { min: 8, max: 12, plafond: 15 }

/** Séries qui comptent dans les calculs : validées et hors échauffement. */
export const estTravail = (s: Serie): boolean => s.valideeLe !== null && s.type !== 'echauffement'
