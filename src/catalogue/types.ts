import type { ReglesPile } from '../domaine/crans.ts'
import type { Fourchette, SensCharge } from '../domaine/types.ts'
import type { Muscle } from './muscles.ts'

export type Statut = 'confirme' | 'a_verifier'
export type TypeMachine = 'pile' | 'disques' | 'poulie' | 'libre' | 'corps' | 'cardio'
export type Zone = 'guidees' | 'poulies' | 'disques' | 'bancs' | 'libres' | 'corps' | 'cardio'

export interface Muscles {
  principaux: Muscle[]
  secondaires: Muscle[]
}

export type ReglesCharge =
  | { mode: 'pile'; regles: ReglesPile }
  | { mode: 'disques'; vide: number | null; pas: number; max: number }
  | { mode: 'liste'; valeurs: number[] }
  /** Poids du corps, avec lest facultatif. */
  | { mode: 'corps'; pas: number; max: number }
  | { mode: 'aucune' }

export interface Machine {
  id: string
  nomFr: string
  nomEn: string
  alias: string[]
  zone: Zone
  type: TypeMachine
  marque?: string
  reference?: string
  /** Autres modèles Matrix du même type : la référence se lit sur la plaque de la machine. */
  autresReferences?: string[]
  statut: Statut
  muscles: Muscles
  /** Noms des réglages, dans l'ordre où on les fait. */
  reglages: string[]
  charges: ReglesCharge
  sens?: SensCharge
  consignes: string[]
  erreurs: string[]
  modele3d: string | null
  perso?: boolean
}

export type Mesure = 'charge' | 'duree' | 'cardio'

export interface Exercice {
  id: string
  nomFr: string
  nomEn: string
  alias: string[]
  machineId: string
  /** Autre matériel indispensable (un banc avec des haltères, par exemple). */
  avec: string[]
  muscles: Muscles
  mesure: Mesure
  /** 2 pour une paire d'haltères : la charge notée est celle d'un seul. */
  facteurVolume: number
  parCote: boolean
  reposS: number
  fourchette: Fourchette
  /** Propres à l'exercice, quand son matériel sert à plusieurs mouvements. */
  consignes?: string[]
  erreurs?: string[]
  perso?: boolean
}

export const NOMS_ZONES: Record<Zone, string> = {
  guidees: 'Machines guidées',
  poulies: 'Poulies',
  disques: 'Charges à disques',
  bancs: 'Barres et bancs',
  libres: 'Poids libres',
  corps: 'Poids du corps',
  cardio: 'Cardio',
}

export const NOMS_TYPES: Record<TypeMachine, string> = {
  pile: 'Pile de plaques',
  disques: 'À disques',
  poulie: 'Poulie',
  libre: 'Poids libre',
  corps: 'Poids du corps',
  cardio: 'Cardio',
}

/** La référence retenue d'abord, puis ses équivalents. */
export const referencesDe = (m: Machine): string[] => [...(m.reference ? [m.reference] : []), ...(m.autresReferences ?? [])]
