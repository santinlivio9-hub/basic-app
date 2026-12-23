import { realiser, type ModeleProgramme } from '../catalogue/modeles.ts'
import type { Dossier, ExercicePerso, MachinePerso, Routine } from '../db/types.ts'

/** Une ligne de carnet à déposer chez quelqu'un. */
export interface Doc { nom_table: 'routines' | 'dossiers' | 'exercicesPerso' | 'machinesPerso'; id: string; data: Record<string, unknown> }
type Uid = () => string

/** Mes routines, telles que je les ai faites dans l'appli. */
export function lireRoutines(docs: Doc[]): { routines: Routine[]; exercices: Map<string, ExercicePerso>; machines: Map<string, MachinePerso> } {
  const de = <T,>(nom: Doc['nom_table']) => docs.filter((d) => d.nom_table === nom).map((d) => d.data as unknown as T)
  return {
    routines: de<Routine>('routines').sort((a, b) => a.ordre - b.ordre),
    exercices: new Map(de<ExercicePerso>('exercicesPerso').map((e) => [e.id, e])),
    machines: new Map(de<MachinePerso>('machinesPerso').map((m) => [m.id, m])),
  }
}

const doc = <T extends { id: string }>(nom_table: Doc['nom_table'], x: T): Doc => ({ nom_table, id: x.id, data: x as unknown as Record<string, unknown> })

/** Copie des routines, avec de nouveaux identifiants, et les exercices personnels dont elles ont besoin. */
export function copierRoutines(l: Routine[], persos: Pick<ReturnType<typeof lireRoutines>, 'exercices' | 'machines'>, de: string, uid: Uid, t: number): Doc[] {
  const exercices = [...new Set(l.flatMap((r) => r.exercices.map((e) => e.exerciceId)))].flatMap((id) => persos.exercices.get(id) ?? [])
  const machines = [...new Set(exercices.map((e) => e.machineId))].flatMap((id) => (id ? persos.machines.get(id) ?? [] : []))
  const groupes = new Map<string, string>()
  const groupe = (r: Routine, g: string | null) => { if (!g) return null; const k = `${r.id}/${g}`; if (!groupes.has(k)) groupes.set(k, uid()); return groupes.get(k)! }
  return [
    ...machines.map((m) => doc('machinesPerso', m)),
    ...exercices.map((e) => doc('exercicesPerso', e)),
    ...l.map((r, i) => doc('routines', { id: uid(), nom: r.nom, dossierId: null, ordre: t + i, creeLe: t, modifieLe: t, de, exercices: r.exercices.map((e) => ({ ...e, uid: uid(), supersetId: groupe(r, e.supersetId) })) } satisfies Routine)),
  ]
}

/** Un programme tout prêt, rangé dans son dossier. */
export function deposerProgramme(p: ModeleProgramme, de: string, uid: Uid, t: number): Doc[] {
  const dossier: Dossier = { id: uid(), nom: p.nom, ordre: t }
  return [
    doc('dossiers', dossier),
    ...realiser(p, () => true).map((s, i) => doc('routines', { id: uid(), nom: s.nom, dossierId: dossier.id, ordre: t + i, creeLe: t, modifieLe: t, de, exercices: s.exercices.map((e) => ({ uid: uid(), ...e, supersetId: null, note: '' })) } satisfies Routine)),
  ]
}
