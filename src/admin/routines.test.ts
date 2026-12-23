import { describe, expect, it } from 'vitest'
import { EXERCICES } from '../catalogue/exercices.ts'
import { MODELES } from '../catalogue/modeles.ts'
import type { Routine } from '../db/types.ts'
import { copierRoutines, deposerProgramme, lireRoutines, type Doc } from './routines.ts'

const compteur = () => { let n = 0; return () => `n${++n}` }
const ex = (exerciceId: string, supersetId: string | null = null) => ({ uid: 'x', exerciceId, series: ['normale' as const], supersetId, note: '' })
const routine: Routine = { id: 'r', nom: 'Haut', dossierId: 'd', ordre: 1, creeLe: 1, modifieLe: 1, exercices: [ex('perso-1', 'g'), ex('developpe-couche', 'g')] }
const docs = [
  { nom_table: 'routines', id: 'r', data: routine }, { nom_table: 'exercicesPerso', id: 'perso-1', data: { id: 'perso-1', nomFr: 'Tirage maison', machineId: 'm1' } },
  { nom_table: 'exercicesPerso', id: 'perso-2', data: { id: 'perso-2', nomFr: 'Inutile', machineId: 'm2' } }, { nom_table: 'machinesPerso', id: 'm1', data: { id: 'm1', nom: 'Maison' } },
] as unknown as Doc[]

describe('routines envoyées', () => {
  it('copie avec de nouveaux identifiants et seulement les exercices personnels utiles', () => {
    const m = lireRoutines(docs)
    const l = copierRoutines(m.routines, m, 'Alex', compteur(), 50)
    expect(l.map((d) => `${d.nom_table}/${d.id}`).slice(0, 2)).toEqual(['machinesPerso/m1', 'exercicesPerso/perso-1'])
    const r = l[2]!.data as unknown as Routine
    expect(l).toHaveLength(3)
    expect(r).toMatchObject({ nom: 'Haut', dossierId: null, de: 'Alex', ordre: 50 })
    expect(r.id).not.toBe('r')
    expect(l[2]!.id).toBe(r.id)
    // Le superset reste un superset, sous un autre nom.
    expect(r.exercices[0]!.supersetId).toBe(r.exercices[1]!.supersetId)
    expect(r.exercices[0]!.supersetId).not.toBe('g')
  })
  it('un programme arrive dans son dossier, avec des exercices du catalogue', () => {
    for (const p of MODELES) {
      const [d, ...l] = deposerProgramme(p, 'Alex', compteur(), 1)
      expect(d!.nom_table).toBe('dossiers')
      expect(l).toHaveLength(p.seances.length)
      for (const x of l) { const r = x.data as unknown as Routine; expect(r.dossierId).toBe(d!.id); for (const e of r.exercices) expect(EXERCICES.some((c) => c.id === e.exerciceId)).toBe(true) }
    }
  })
})
