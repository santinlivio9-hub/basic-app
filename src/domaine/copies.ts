import { debutJour, lundiDe } from './dates.ts'

export interface CopieDatee { id: string; t: number; cause: 'auto' | 'avant' }

export const JOURS_GARDES = 7
export const SEMAINES_GARDEES = 4
export const AVANT_GARDEES = 3

/**
 * Copies à effacer. On garde la dernière de chacun des 7 derniers jours où il y en a eu une, puis une par semaine sur 4 semaines,
 * et les 3 dernières prises juste avant une restauration. On compte des copies, pas des jours passés : une longue pause n'efface rien.
 */
export function aEffacer(copies: readonly CopieDatee[]): string[] {
  const recentes = [...copies].sort((a, b) => b.t - a.t)
  const jours = new Set<number>(), semaines = new Set<number>()
  let avant = 0
  return recentes.filter((c) => {
    if (c.cause === 'avant') return ++avant > AVANT_GARDEES
    const jour = debutJour(c.t), semaine = lundiDe(c.t)
    if (jours.has(jour)) return true
    if (jours.size < JOURS_GARDES) { jours.add(jour); return false }
    if (semaines.has(semaine) || semaines.size >= SEMAINES_GARDEES) return true
    semaines.add(semaine)
    return false
  }).map((c) => c.id)
}
