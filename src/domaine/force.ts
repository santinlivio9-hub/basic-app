import type { ExerciceSeance, SensCharge, Serie } from './types.ts'
import { estTravail } from './types.ts'

export const REPS_MAX_1RM_AFFICHE = 12

/** 1RM estimé (Epley). Utilisable en interne quel que soit le nombre de répétitions. */
export function e1rm(charge: number, reps: number): number {
  if (reps <= 0 || charge <= 0) return 0
  return reps === 1 ? charge : charge * (1 + reps / 30)
}

/** 1RM montrable à l'écran : au-delà de 12 répétitions l'estimation n'est plus fiable. */
export function e1rmAffichable(charge: number, reps: number): number | null {
  if (reps < 1 || charge <= 0 || reps > REPS_MAX_1RM_AFFICHE) return null
  return e1rm(charge, reps)
}

/** Répétitions attendues à une charge donnée pour un 1RM estimé (Epley inversée). */
export function repsPrevues(max: number, charge: number): number {
  if (charge <= 0) return Infinity
  return Math.max(0, 30 * (max / charge - 1))
}

export interface OptionsVolume {
  /** 2 pour une paire d'haltères, sinon 1. */
  facteur: number
  sens: SensCharge
}

export function volumeSerie(s: Serie, parCote: boolean, o: OptionsVolume): number {
  if (!estTravail(s) || !s.charge || !s.reps || o.sens === 'assistance') return 0
  const cotes = parCote && !s.cote ? 2 : 1
  return s.charge.exact * s.reps * cotes * o.facteur
}

export function volumeExercice(e: ExerciceSeance, o: OptionsVolume): number {
  return e.series.reduce((t, s) => t + volumeSerie(s, e.parCote, o), 0)
}
