import { useLiveQuery } from 'dexie-react-hooks'
import { GROUPES } from '../catalogue/muscles.ts'
import { consigne, estDuProgramme, fourchetteCoach, position, prescrire, reposCoach, type ExerciceCoach, type Passe, type Position, type Prescription, type Programme, type SeanceCoach, type Consigne } from '../domaine/coach.ts'
import { uid } from '../domaine/seance.ts'
import type { ExerciceSeance } from '../domaine/types.ts'
import { ouvrirSeance, passages, preparerExercice } from './actions.ts'
import { db } from './base.ts'
import { lireDonnees, type Donnees } from './donnees.tsx'

/** Le programme en cours et où il en est. */
export interface Suivi { p: Programme; ou: Position; seance: SeanceCoach }
export async function lireSuivi(): Promise<Suivi | null> {
  const p = (await db.programmes.toArray()).filter((x) => !x.fin).sort((a, b) => b.creeLe - a.creeLe)[0]
  if (!p?.seances.length) return null
  const ou = position(p, await db.seances.filter((s) => estDuProgramme(s, p.id)).toArray())
  return { p, ou, seance: p.seances[ou.jour]! }
}
/** `undefined` : lecture en cours. Nul : aucun programme. */
export const useSuivi = (): Suivi | null | undefined => useLiveQuery(lireSuivi)

/** Un seul programme à la fois : l'ancien est arrêté, ses séances restent dans l'historique. */
export async function creerProgramme(x: Pick<Programme, 'objectif' | 'niveau' | 'semaines' | 'seances'>): Promise<void> {
  await db.transaction('rw', db.programmes, async () => {
    const t = Date.now()
    for (const p of await db.programmes.toArray()) if (!p.fin) await db.programmes.put({ ...p, fin: t })
    await db.programmes.add({ id: uid(), ...x, creeLe: t, sautees: [], fin: null })
  })
}
export const arreterProgramme = (p: Programme) => db.programmes.update(p.id, { fin: Date.now() })
export const reprendreProgramme = (p: Programme) => db.programmes.update(p.id, { fin: null })
export const sauterSeance = (p: Programme, n: number) => db.programmes.update(p.id, { sautees: [...new Set([...p.sautees, n])] })
export const annulerSaut = (p: Programme) => db.programmes.update(p.id, { sautees: p.sautees })
/** Change un exercice dans cette séance, pour toutes les semaines à venir. */
export const changerExercice = (p: Programme, jour: number, ancien: string, nouveau: string) =>
  db.programmes.update(p.id, { seances: p.seances.map((s, i) => (i === jour ? { ...s, exercices: s.exercices.map((e) => (e.exerciceId === ancien ? { ...e, exerciceId: nouveau } : e)) } : s)) })

const GROS = new Set<string>(GROUPES.filter((g) => ['pectoraux', 'dos', 'cuisses', 'fessiers'].includes(g.id)).flatMap((g) => g.muscles))

export interface Prevu { x: ExerciceCoach; c: Consigne; presc: Prescription | null }
/** Charge et répétitions du jour, calculées sur les dernières séances. */
export async function prevoir(d: Donnees, p: Programme, n: number, x: ExerciceCoach): Promise<Prevu> {
  const c = consigne(p, n, x), e = d.exercice(x.exerciceId)
  if (!e || e.mesure !== 'charge') return { x, c, presc: null }
  const passes: Passe[] = (await passages(e.id)).slice(0, 6).map(({ seance, series }) => {
    const y = estDuProgramme(seance, p.id) ? p.seances[seance.coach!.n % p.seances.length]?.exercices.find((z) => z.exerciceId === e.id) : undefined
    return { series, prevu: y ? consigne(p, seance.coach!.n, y) : null }
  })
  const m = d.machine(e.machineId)
  return { x, c, presc: prescrire({ consigne: c, passes, crans: d.crans(e.machineId), sens: m?.sens ?? 'charge', predictible: m?.charges.mode !== 'corps', gros: e.muscles.principaux.some((y) => GROS.has(y)) }) }
}

export async function demarrerCoach({ p, ou, seance }: Suivi): Promise<string> {
  const d = await lireDonnees()
  const l = await Promise.all(seance.exercices.map(async (x): Promise<ExerciceSeance | null> => {
    const { c, presc } = await prevoir(d, p, ou.n, x)
    const types = [...(x.echauffement ? ['echauffement' as const] : []), ...Array.from({ length: c.series }, () => 'normale' as const)]
    const e = await preparerExercice(d, { exerciceId: x.exerciceId, series: types, supersetId: null, note: '' })
    if (!e || !presc) return e
    return {
      ...e, fourchette: fourchetteCoach(c), reposS: d.reglageExercice(x.exerciceId)?.reposS ?? reposCoach(p.objectif, x.base), coach: presc.raison,
      series: e.series.map((s) => (s.type === 'normale' ? { ...s, charge: presc.charge ?? s.charge, reps: presc.reps } : s)),
    }
  }))
  return ouvrirSeance(d, seance.nom, l.filter((e) => e !== null), { routineId: null, coach: { programme: p.id, n: ou.n } })
}

/** « Semaine 2 sur 8, séance 1 sur 3 ». */
export const texteOu = ({ p, ou }: Pick<Suivi, 'p' | 'ou'>): string => `Semaine ${ou.semaine + 1} sur ${p.semaines}, séance ${ou.jour + 1} sur ${p.seances.length}`
