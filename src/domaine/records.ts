import { e1rm, REPS_MAX_1RM_AFFICHE } from './force.ts'
import type { Charge, SensCharge, Serie } from './types.ts'
import { estTravail } from './types.ts'

export type TypeRecord = 'charge' | 'e1rm' | 'repetitions'

export interface RecordBattu {
  type: TypeRecord
  charge: Charge
  reps: number
  valeur: number
  avant: number
}

const utiles = (series: Serie[]) => series.filter((s) => estTravail(s) && s.charge && s.reps && s.reps > 0)

/** Records battus par `nouvelles` face à toutes les séries `passees`. Aucun record sur une première séance. */
export function recordsBattus(nouvelles: Serie[], passees: Serie[], sens: SensCharge = 'charge'): RecordBattu[] {
  const avant = utiles(passees)
  const apres = utiles(nouvelles)
  if (!avant.length || !apres.length) return []
  const res: RecordBattu[] = []
  if (sens === 'charge') {
    const maxAvant = Math.max(...avant.map((s) => s.charge!.exact))
    const top = apres.reduce((a, s) => (s.charge!.exact > a.charge!.exact ? s : a))
    if (top.charge!.exact > maxAvant + 0.05) res.push({ type: 'charge', charge: top.charge!, reps: top.reps!, valeur: top.charge!.exact, avant: maxAvant })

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
