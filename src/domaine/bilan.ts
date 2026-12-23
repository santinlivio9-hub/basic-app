import { joursEntre } from './dates.ts'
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

/** Groupes musculaires sans série de travail depuis `seuil` jours, du plus ancien au plus récent. `jours` : nul si jamais travaillé. */
export function groupesNegliges(seances: readonly Seance[], groupes: readonly { nom: string; muscles: readonly string[] }[], musclesDe: (exerciceId: string) => readonly string[], maintenant: number, seuil = 10): { nom: string; jours: number | null }[] {
  const vus = new Map<string, number>()
  for (const s of seances) for (const e of s.exercices) if (e.series.some(estTravail)) for (const m of musclesDe(e.exerciceId)) vus.set(m, Math.max(vus.get(m) ?? 0, s.debut))
  return groupes
    .map((g) => { const d = Math.max(0, ...g.muscles.map((m) => vus.get(m) ?? 0)); return { nom: g.nom, jours: d ? joursEntre(d, maintenant) : null } })
    .filter((g) => g.jours === null || g.jours >= seuil)
    .sort((a, b) => (b.jours ?? Infinity) - (a.jours ?? Infinity) || 0)
}
