import type { Chrono } from './types.ts'

/** Le temps restant se déduit toujours de l'heure : il reste juste après une mise en veille. */
export const restantS = (c: Chrono, maintenant: number): number => Math.ceil((c.debut + c.dureeS * 1000 - maintenant) / 1000)

export const demarrerChrono = (exerciceUid: string, dureeS: number, maintenant: number): Chrono | null =>
  dureeS > 0 ? { debut: maintenant, dureeS, exerciceUid } : null

/** Ajoute ou retire du temps. Retirer plus que le restant termine le repos. */
export function ajusterChrono(c: Chrono, deltaS: number, maintenant: number): Chrono | null {
  const suivant = { ...c, dureeS: c.dureeS + deltaS }
  return restantS(suivant, maintenant) > 0 ? suivant : null
}

export function minutesSecondes(s: number): string {
  const a = Math.abs(Math.trunc(s))
  return `${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}`
}

/** « 1 h 04 » ou « 32 min ». */
export function dureeLisible(ms: number): string {
  const min = Math.max(0, Math.floor(ms / 60000))
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}`
}
