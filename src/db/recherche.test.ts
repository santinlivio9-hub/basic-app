import 'fake-indexeddb/auto'
import { beforeAll, describe, expect, it } from 'vitest'
import { lireDonnees, type Donnees } from './donnees.tsx'
import { chercherExercices, chercherMachines } from './recherche.ts'

let d: Donnees
beforeAll(async () => { d = await lireDonnees() })
const machines = (q: string) => chercherMachines(d, q, { groupe: null, zone: null, clubSeul: false }).map((m) => m.id)

describe('recherche', () => {
  it('trouve une machine par la référence de sa plaque, avec ou sans tiret', () => {
    for (const q of ['VS-S13', 'vss13', 'vs s13', 'G3-S13']) expect(machines(q)[0], q).toBe('developpe-assis')
    expect(machines('MG-PL80')).toEqual(['pendulum-squat'])
  })
  it('ne propose pas une autre référence proche', () => expect(machines('vss99')).toEqual([]))
  it('garde la tolérance aux fautes sur les mots', () => {
    expect(machines('prese a cuise')[0]).toBe('presse-cuisses')
    expect(chercherExercices(d, 'develope couche', null)[0]?.id).toBe('developpe-couche')
  })
  it('répond en moins de 30 ms', () => {
    machines('tirage')
    const t = performance.now()
    for (let i = 0; i < 10; i++) machines('tirage vertical')
    expect((performance.now() - t) / 10).toBeLessThan(30)
  })
})
