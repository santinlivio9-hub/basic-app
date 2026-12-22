import type { ReglageMachine } from '../catalogue/charges.ts'
import type { Exercice, Machine } from '../catalogue/types.ts'
import type { Fourchette, Seance, TypeSerie } from '../domaine/types.ts'

export type { ReglageMachine, Seance }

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
}

export type Theme = 'sombre' | 'clair' | 'systeme'

export interface Prefs {
  id: 'prefs'
  clubActifId: string
  theme: Theme
  rirVisible: boolean
  son: boolean
  derniereSauvegarde: number | null
}
