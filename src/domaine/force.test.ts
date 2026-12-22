import { describe, expect, it } from 'vitest'
import { e1rm, e1rmAffichable, repsPrevues, volumeSerie } from './force.ts'
import type { Serie } from './types.ts'

const serie = (p: Partial<Serie> = {}): Serie => ({ uid: 'a', type: 'normale', charge: { exact: 73, etiquette: '73' }, reps: 10, valideeLe: 1, ...p })

describe('1RM estimé (Epley)', () => {
  it('73 kg × 8 donne 92,5 kg, soit 4 à 5 répétitions à 80 kg', () => {
    expect(e1rm(73, 8)).toBeCloseTo(92.5, 1)
    expect(repsPrevues(e1rm(73, 8), 80)).toBeCloseTo(4.7, 1)
  })
  it('73 kg × 12 donne 102,2 kg, soit environ 8 répétitions à 80 kg', () => {
    expect(e1rm(73, 12)).toBeCloseTo(102.2, 1)
    expect(repsPrevues(e1rm(73, 12), 80)).toBeCloseTo(8.3, 1)
  })
  it('une répétition vaut la charge elle-même', () => expect(e1rm(100, 1)).toBe(100))
  it('ne s’affiche pas au-delà de 12 répétitions, mais reste calculable', () => {
    expect(e1rmAffichable(50, 12)).toBeCloseTo(70)
    expect(e1rmAffichable(50, 13)).toBeNull()
    expect(e1rm(50, 15)).toBeCloseTo(75)
  })
})

describe('volume', () => {
  const o = { facteur: 1, sens: 'charge' as const }
  it('charge × répétitions', () => expect(volumeSerie(serie(), false, o)).toBe(730))
  it('ignore l’échauffement et les séries non validées', () => {
    expect(volumeSerie(serie({ type: 'echauffement' }), false, o)).toBe(0)
    expect(volumeSerie(serie({ valideeLe: null }), false, o)).toBe(0)
  })
  it('compte les deux côtés, sauf si la série n’en travaille qu’un', () => {
    expect(volumeSerie(serie(), true, o)).toBe(1460)
    expect(volumeSerie(serie({ cote: 'gauche' }), true, o)).toBe(730)
  })
  it('compte les deux haltères et ignore l’assistance', () => {
    expect(volumeSerie(serie(), false, { ...o, facteur: 2 })).toBe(1460)
    expect(volumeSerie(serie(), false, { ...o, sens: 'assistance' })).toBe(0)
  })
})
