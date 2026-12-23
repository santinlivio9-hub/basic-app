/** Statistiques : séries par muscle, équilibre, comparaison des mois, bilan du mois. */
import type { InfoExercice } from './bilan.ts'
import { volumeSeance } from './bilan.ts'
import { debutJour, lundiDe } from './dates.ts'
import { e1rmAffichable } from './force.ts'
import type { RecordDate } from './records.ts'
import type { Seance } from './types.ts'
import { estTravail } from './types.ts'

export interface MusclesDe { principaux: readonly string[]; secondaires: readonly string[] }
export type LireMuscles = (exerciceId: string) => MusclesDe | null
export interface Groupe { id: string; nom: string; muscles: readonly string[] }

/** Séries de travail par groupe. Muscle principal : 1. Muscle qui aide : une demie. Une série ne compte qu'une fois par groupe. */
export function seriesParGroupe(seances: readonly Seance[], groupes: readonly Groupe[], musclesDe: LireMuscles): Record<string, number> {
  const r: Record<string, number> = Object.fromEntries(groupes.map((g) => [g.id, 0]))
  for (const s of seances) for (const e of s.exercices) {
    const n = e.series.filter(estTravail).length, m = musclesDe(e.exerciceId)
    if (!n || !m) continue
    for (const g of groupes) {
      const poids = g.muscles.some((x) => m.principaux.includes(x)) ? 1 : g.muscles.some((x) => m.secondaires.includes(x)) ? 0.5 : 0
      r[g.id]! += n * poids
    }
  }
  return r
}

export interface Semaine { lundi: number; seances: number; volume: number; groupes: Record<string, number> }
/** Les `nombre` dernières semaines, la plus ancienne d'abord, semaines vides comprises. */
export function parSemaine(seances: readonly Seance[], nombre: number, maintenant: number, groupes: readonly Groupe[], musclesDe: LireMuscles, info: InfoExercice): Semaine[] {
  const d = new Date(lundiDe(maintenant))
  return Array.from({ length: nombre }, (_, i) => {
    const debut = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 7 * (nombre - 1 - i)).getTime()
    const fin = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 7 * (nombre - 2 - i)).getTime()
    const l = seances.filter((s) => s.debut >= debut && s.debut < fin)
    return { lundi: debut, seances: l.length, volume: l.reduce((t, s) => t + volumeSeance(s, info), 0), groupes: seriesParGroupe(l, groupes, musclesDe) }
  })
}

export interface Balance { id: string; a: string; b: string; na: number; nb: number }
const PAIRES: { id: string; a: string; b: string; ma: string[]; mb: string[] }[] = [
  { id: 'pousser-tirer', a: 'Pousser', b: 'Tirer', ma: ['pectoraux', 'epaules_avant', 'triceps'], mb: ['dorsaux', 'milieu_dos', 'trapezes', 'epaules_arriere', 'biceps'] },
  { id: 'cuisse', a: 'Avant de cuisse', b: 'Arrière de cuisse', ma: ['quadriceps'], mb: ['ischios', 'fessiers'] },
  { id: 'haut-bas', a: 'Haut du corps', b: 'Bas du corps', ma: ['pectoraux', 'epaules_avant', 'epaules_cote', 'epaules_arriere', 'trapezes', 'dorsaux', 'milieu_dos', 'biceps', 'triceps', 'avant_bras'], mb: ['quadriceps', 'ischios', 'fessiers', 'adducteurs', 'abducteurs', 'mollets'] },
]
/** Séries de chaque côté. Seul le muscle principal compte : un développé n'est pas du dos. */
export function equilibre(seances: readonly Seance[], musclesDe: LireMuscles): Balance[] {
  return PAIRES.map(({ id, a, b, ma, mb }) => {
    let na = 0, nb = 0
    for (const s of seances) for (const e of s.exercices) {
      const n = e.series.filter(estTravail).length, p = musclesDe(e.exerciceId)?.principaux ?? []
      if (p.some((x) => ma.includes(x))) na += n
      if (p.some((x) => mb.includes(x))) nb += n
    }
    return { id, a, b, na, nb }
  })
}

export interface Mois { a: number; m: number }
export const moisDe = (t: number): Mois => { const d = new Date(t); return { a: d.getFullYear(), m: d.getMonth() } }
export const moisAvant = ({ a, m }: Mois): Mois => (m ? { a, m: m - 1 } : { a: a - 1, m: 11 })
export const moisApres = ({ a, m }: Mois): Mois => (m < 11 ? { a, m: m + 1 } : { a: a + 1, m: 0 })

export interface BilanMois {
  seances: number
  /** Jours du mois avec une séance. */
  jours: number[]
  dureeMs: number
  volume: number
  series: number
  records: RecordDate[]
  /** Exercice fait le plus de fois. */
  favori: { exerciceId: string; fois: number } | null
}
/** `jusquAu` : dernier jour compté, pour comparer un mois en cours au même moment du mois d'avant. */
export function bilanMois(seances: readonly Seance[], { a, m }: Mois, info: InfoExercice, records: readonly RecordDate[], jusquAu = 31): BilanMois {
  const dedans = (t: number) => { const d = new Date(t); return d.getFullYear() === a && d.getMonth() === m && d.getDate() <= jusquAu }
  const l = seances.filter((s) => s.etat === 'terminee' && dedans(s.debut))
  const fois = new Map<string, number>()
  for (const s of l) for (const id of new Set(s.exercices.filter((e) => e.series.some(estTravail)).map((e) => e.exerciceId))) fois.set(id, (fois.get(id) ?? 0) + 1)
  const favori = [...fois].sort((x, y) => y[1] - x[1])[0]
  return {
    seances: l.length, jours: [...new Set(l.map((s) => new Date(s.debut).getDate()))].sort((x, y) => x - y),
    dureeMs: l.reduce((t, s) => t + (s.fin ?? s.debut) - s.debut, 0), volume: l.reduce((t, s) => t + volumeSeance(s, info), 0),
    series: l.reduce((t, s) => t + s.exercices.reduce((n, e) => n + e.series.filter(estTravail).length, 0), 0),
    records: records.filter((r) => dedans(r.date)), favori: favori ? { exerciceId: favori[0], fois: favori[1] } : null,
  }
}

/** Meilleur 1RM estimé de chaque séance, du plus ancien au plus récent. Un point par jour au plus. */
export function courbeRM(passages: readonly { seance: Pick<Seance, 'debut'>; series: Seance['exercices'][number]['series'] }[]): { t: number; valeur: number }[] {
  const parJour = new Map<number, number>()
  for (const { seance, series } of passages) {
    const rm = Math.max(0, ...series.filter((s) => estTravail(s) && s.charge && s.reps).map((s) => e1rmAffichable(s.charge!.exact, s.reps!) ?? 0))
    const j = debutJour(seance.debut)
    if (rm) parJour.set(j, Math.max(parJour.get(j) ?? 0, rm))
  }
  return [...parJour].map(([t, valeur]) => ({ t, valeur })).sort((x, y) => x.t - y.t)
}
