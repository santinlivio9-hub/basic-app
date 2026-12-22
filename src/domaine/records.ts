import { nombreFr } from './crans.ts'
import { e1rm, e1rmAffichable, REPS_MAX_1RM_AFFICHE } from './force.ts'
import type { Charge, Seance, SensCharge, Serie } from './types.ts'
import { estTravail } from './types.ts'

export type TypeRecord = 'charge' | 'e1rm' | 'repetitions'

export interface RecordBattu {
  type: TypeRecord
  charge: Charge
  reps: number
  valeur: number
  avant: number
  /** Ancienne charge telle qu'écrite sur la machine. */
  avantEtiquette?: string
}

const utiles = (series: Serie[]) => series.filter((s) => estTravail(s) && s.charge && s.reps && s.reps > 0)

/** Records battus par `nouvelles` face à toutes les séries `passees`. Aucun record sur une première séance. */
export function recordsBattus(nouvelles: Serie[], passees: Serie[], sens: SensCharge = 'charge'): RecordBattu[] {
  const avant = utiles(passees)
  const apres = utiles(nouvelles)
  if (!avant.length || !apres.length) return []
  const res: RecordBattu[] = []
  if (sens === 'charge') {
    const lourde = avant.reduce((a, s) => (s.charge!.exact > a.charge!.exact ? s : a)).charge!
    const maxAvant = lourde.exact
    const top = apres.reduce((a, s) => (s.charge!.exact > a.charge!.exact ? s : a))
    if (top.charge!.exact > maxAvant + 0.05) res.push({ type: 'charge', charge: top.charge!, reps: top.reps!, valeur: top.charge!.exact, avant: maxAvant, avantEtiquette: lourde.etiquette })

    const val = (s: Serie) => (s.reps! <= REPS_MAX_1RM_AFFICHE ? e1rm(s.charge!.exact, s.reps!) : 0)
    const rmAvant = Math.max(...avant.map(val))
    const best = apres.reduce((a, s) => (val(s) > val(a) ? s : a))
    if (rmAvant > 0 && val(best) > rmAvant + 0.05) res.push({ type: 'e1rm', charge: best.charge!, reps: best.reps!, valeur: val(best), avant: rmAvant })
  }
  // Plus de répétitions qu'avant à une charge au moins aussi dure.
  const aussiDur = (a: Serie, b: Serie) => (sens === 'charge' ? a.charge!.exact >= b.charge!.exact - 0.05 : a.charge!.exact <= b.charge!.exact + 0.05)
  let reps: RecordBattu | null = null
  for (const s of apres) {
    const memes = avant.filter((p) => aussiDur(p, s))
    if (!memes.length) continue
    const max = Math.max(...memes.map((p) => p.reps!))
    if (s.reps! > max && (!reps || s.reps! - max > reps.valeur - reps.avant)) reps = { type: 'repetitions', charge: s.charge!, reps: s.reps!, valeur: s.reps!, avant: max }
  }
  if (reps) res.push(reps)
  return res
}

/** Records d'une série qu'on vient de valider : face aux séances passées et aux séries déjà faites aujourd'hui. */
export function recordsSerie(serie: Serie, duJour: Serie[], passees: Serie[], sens: SensCharge = 'charge'): RecordBattu[] {
  if (!utiles(passees).length || serie.valideeLe === null) return []
  const deja = duJour.filter((s) => s.uid !== serie.uid && s.valideeLe !== null && s.valideeLe < serie.valideeLe!)
  return recordsBattus([serie], [...passees, ...deja], sens)
}

export interface RecordDate {
  exerciceId: string
  seanceId: string
  date: number
  record: RecordBattu
}

export interface Palmares {
  exerciceId: string
  /** Meilleure série : la charge la plus dure, puis le plus de répétitions. */
  lourde: Serie
  lourdeLe: number
  /** Meilleur 1RM estimé, sur 12 répétitions au plus. Nul pour une machine à assistance. */
  rm: number | null
  rmLe: number
}

/** Tout ce qui a été battu depuis la première séance, du plus récent au plus ancien, et le meilleur de chaque exercice. */
export function palmares(seances: Seance[], sensDe: (exerciceId: string, machineId: string) => SensCharge): { records: RecordDate[]; meilleurs: Palmares[] } {
  const passees = new Map<string, Map<string, Serie>>()
  const meilleurs = new Map<string, Palmares>()
  const records: RecordDate[] = []
  for (const s of seances.filter((x) => x.etat === 'terminee').sort((a, b) => a.debut - b.debut)) {
    const neufs: RecordDate[] = []
    for (const id of new Set(s.exercices.map((e) => e.exerciceId))) {
      const blocs = s.exercices.filter((e) => e.exerciceId === id)
      const sens = sensDe(id, blocs[0]!.machineId)
      const series = utiles(blocs.flatMap((e) => e.series))
      // Une même charge avec les mêmes répétitions ne compte qu'une fois : l'historique reste court à relire.
      const avant = passees.get(id) ?? new Map<string, Serie>()
      for (const record of recordsBattus(series, [...avant.values()], sens)) neufs.push({ exerciceId: id, seanceId: s.id, date: s.debut, record })
      for (const x of series) {
        avant.set(`${x.charge!.exact}/${x.reps}`, x)
        const m = meilleurs.get(id)
        const rm = sens === 'charge' ? e1rmAffichable(x.charge!.exact, x.reps!) : null
        const ecart = m ? (x.charge!.exact - m.lourde.charge!.exact) * (sens === 'charge' ? 1 : -1) : 1
        const devant = ecart > 0.05 || (ecart > -0.05 && x.reps! > m!.lourde.reps!)
        meilleurs.set(id, {
          exerciceId: id,
          ...(devant ? { lourde: x, lourdeLe: s.debut } : { lourde: m!.lourde, lourdeLe: m!.lourdeLe }),
          ...(rm !== null && rm > (m?.rm ?? 0) ? { rm, rmLe: s.debut } : { rm: m?.rm ?? null, rmLe: m?.rmLe ?? s.debut }),
        })
      }
      passees.set(id, avant)
    }
    records.unshift(...neufs)
  }
  return { records, meilleurs: [...meilleurs.values()] }
}

export function texteRecord(r: RecordBattu): string {
  if (r.type === 'charge') return `Charge record : ${r.charge.etiquette} kg, avant ${r.avantEtiquette ?? nombreFr(r.avant)}`
  if (r.type === 'e1rm') return `1RM estimé : ${nombreFr(r.valeur, 0)} kg, avant ${nombreFr(r.avant, 0)}`
  return `${r.reps} répétitions à ${r.charge.etiquette} kg, avant ${r.avant}`
}
