import { volumeExercice, type OptionsVolume } from './force.ts'
import { recordsBattus, type RecordBattu } from './records.ts'
import type { Seance, Serie } from './types.ts'
import { estTravail } from './types.ts'

export interface Bilan {
  dureeMs: number
  volume: number
  series: number
  records: { exerciceId: string; record: RecordBattu }[]
}

export type InfoExercice = (exerciceId: string, machineId: string) => OptionsVolume

export function volumeSeance(s: Seance, info: InfoExercice): number {
  return s.exercices.reduce((t, e) => t + volumeExercice(e, info(e.exerciceId, e.machineId)), 0)
}

/** Bilan d'une séance, comparée à tout ce qui la précède. */
export function bilan(s: Seance, anterieures: Seance[], info: InfoExercice): Bilan {
  const avant = anterieures.filter((x) => x.id !== s.id && x.debut < s.debut)
  const series = (x: Seance, id: string): Serie[] => x.exercices.filter((e) => e.exerciceId === id).flatMap((e) => e.series)
  return {
    dureeMs: (s.fin ?? s.debut) - s.debut,
    volume: volumeSeance(s, info),
    series: s.exercices.flatMap((e) => e.series).filter(estTravail).length,
    records: s.exerciceIds.flatMap((id) => {
      const machineId = s.exercices.find((e) => e.exerciceId === id)!.machineId
      return recordsBattus(series(s, id), avant.flatMap((x) => series(x, id)), info(id, machineId).sens).map((record) => ({ exerciceId: id, record }))
    }),
  }
}

/** Dernière séance comparable : même routine, ou à défaut même nom. */
export function precedenteIdentique(s: Seance, toutes: Seance[]): Seance | null {
  return (
    toutes
      .filter((x) => x.id !== s.id && x.etat === 'terminee' && x.debut < s.debut && (s.routineId ? x.routineId === s.routineId : x.nom === s.nom && s.nom !== 'Séance libre'))
      .sort((a, b) => b.debut - a.debut)[0] ?? null
  )
}
