import { describe, expect, it } from 'vitest'
import { bilan, precedenteIdentique, volumeSeance } from './bilan.ts'
import { charge } from './crans.ts'
import { FOURCHETTE_DEFAUT, type Seance, type Serie } from './types.ts'

let n = 0
const serie = (kg: number, reps: number, p: Partial<Serie> = {}): Serie => ({ uid: String(++n), type: 'normale', charge: charge(kg), reps, valideeLe: 1, ...p })
const seance = (id: string, debut: number, series: Serie[], p: Partial<Seance> = {}): Seance => ({
  id, nom: 'Haut', routineId: 'r', clubId: 'c', debut, fin: debut + 3_600_000, etat: 'terminee', chrono: null, exerciceActif: null, note: '', source: 'app', exerciceIds: ['a'],
  exercices: [{ uid: 'e', exerciceId: 'a', machineId: 'm', note: '', reposS: 90, fourchette: FOURCHETTE_DEFAUT, parCote: false, supersetId: null, series }], ...p,
})
const info = () => ({ facteur: 1, sens: 'charge' as const })

describe('bilan de fin de séance', () => {
  it('ne compte ni l’échauffement ni les séries non validées', () => {
    const s = seance('1', 0, [serie(20, 10, { type: 'echauffement' }), serie(50, 10), serie(50, 8), serie(50, 8, { valideeLe: null })])
    expect(volumeSeance(s, info)).toBe(900)
    expect(bilan(s, [], info)).toEqual({ dureeMs: 3_600_000, volume: 900, series: 2, records: [] })
  })
  it('compare aux séances d’avant, jamais à celles d’après ni à elle-même', () => {
    const avant = seance('1', 0, [serie(50, 10)])
    const s = seance('2', 10, [serie(55, 10)])
    const apres = seance('3', 20, [serie(80, 10)])
    expect(bilan(s, [avant, s, apres], info).records.map((r) => r.record.type)).toContain('charge')
    expect(bilan(avant, [avant, s, apres], info).records).toEqual([])
  })
  it('la séance comparable est la dernière terminée de la même routine', () => {
    const a = seance('1', 0, []), b = seance('2', 10, []), autre = seance('3', 15, [], { routineId: 'x' }), encours = seance('4', 17, [], { etat: 'en_cours' })
    const s = seance('5', 20, [])
    expect(precedenteIdentique(s, [a, autre, b, encours, s])?.id).toBe('2')
    expect(precedenteIdentique(a, [a, b])).toBeNull()
  })
  it('sans routine, compare par nom, mais jamais deux séances libres', () => {
    const libre = (id: string, d: number, nom: string) => seance(id, d, [], { routineId: null, nom })
    expect(precedenteIdentique(libre('2', 5, 'Bras'), [libre('1', 0, 'Bras')])?.id).toBe('1')
    expect(precedenteIdentique(libre('2', 5, 'Séance libre'), [libre('1', 0, 'Séance libre')])).toBeNull()
  })
})
