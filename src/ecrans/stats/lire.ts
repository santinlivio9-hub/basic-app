import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo } from 'react'
import { db } from '../../db/base.ts'
import { useDonnees } from '../../db/donnees.tsx'
import type { InfoExercice } from '../../domaine/bilan.ts'
import { nombreFr } from '../../domaine/crans.ts'
import { palmares } from '../../domaine/records.ts'
import type { LireMuscles } from '../../domaine/stats.ts'

/** Tout ce qu'il faut aux statistiques. Nul tant que la base n'a pas répondu. */
export function useHistorique() {
  const d = useDonnees()
  const seances = useLiveQuery(async () => (await db.seances.where('etat').equals('terminee').toArray()).sort((a, b) => a.debut - b.debut))
  return useMemo(() => {
    if (!seances) return null
    const info: InfoExercice = (e, m) => ({ facteur: d.exercice(e)?.facteurVolume ?? 1, sens: d.machine(m)?.sens ?? 'charge' })
    const musclesDe: LireMuscles = (id) => d.exercice(id)?.muscles ?? null
    const { records, meilleurs } = palmares(seances, (_, m) => d.machine(m)?.sens ?? 'charge')
    return { seances, info, musclesDe, records, meilleurs }
  }, [seances, d])
}

/** « 850 kg », « 12,4 t ». */
export const poidsLisible = (kg: number): string => (kg < 1000 ? `${nombreFr(kg, 0)} kg` : `${nombreFr(kg / 1000, 1)} t`)
export const nomMois = (a: number, m: number, annee = true): string => new Date(a, m, 1).toLocaleDateString('fr-FR', { month: 'long', ...(annee && { year: 'numeric' }) })
