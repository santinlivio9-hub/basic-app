import { describe, expect, it } from 'vitest'
import { ajusterChrono, demarrerChrono, dureeLisible, minutesSecondes, restantS } from './chrono.ts'
import { calculerDisques } from './disques.ts'
import { normaliser, pertinence } from './recherche.ts'
import { palmares, recordsBattus, recordsSerie } from './records.ts'
import { charge } from './crans.ts'
import type { Seance, Serie } from './types.ts'

describe('chrono de repos', () => {
  const t0 = 1_000_000
  it('reste juste après 70 s d’écran verrouillé', () => {
    const c = demarrerChrono('e', 90, t0)!
    expect(restantS(c, t0)).toBe(90)
    expect(restantS(c, t0 + 70_000)).toBe(20)
    expect(restantS(c, t0 + 125_000)).toBe(-35)
  })
  it('−15 s et +15 s, et fin si on retire plus que le restant', () => {
    const c = demarrerChrono('e', 90, t0)!
    expect(restantS(ajusterChrono(c, 15, t0 + 10_000)!, t0 + 10_000)).toBe(95)
    expect(ajusterChrono(c, -15, t0 + 80_000)).toBeNull()
  })
  it('pas de chrono sans repos', () => expect(demarrerChrono('e', 0, t0)).toBeNull())
  it('formats', () => {
    expect(minutesSecondes(84)).toBe('1:24')
    expect(minutesSecondes(-35)).toBe('0:35')
    expect(dureeLisible(64 * 60_000)).toBe('1 h 04')
  })
})

describe('disques', () => {
  it('82,5 kg avec une barre de 20', () => expect(calculerDisques(82.5, 20)).toEqual({ parCote: [25, 5, 1.25], total: 82.5, exact: true }))
  it('charge impossible : donne la plus proche en dessous', () => expect(calculerDisques(83, 20)).toMatchObject({ total: 82.5, exact: false }))
  it('sous la charge à vide', () => expect(calculerDisques(10, 20)).toEqual({ parCote: [], total: 20, exact: false }))
  it('avec les disques du club seulement', () => expect(calculerDisques(60, 20, [10, 5]).parCote).toEqual([10, 10]))
})

describe('recherche', () => {
  const champs = [{ texte: 'Développé assis convergent', poids: 1 }, { texte: 'chest press', poids: 0.8 }]
  const p = (q: string) => pertinence(q, champs)
  it('ignore accents, majuscules et ligatures', () => expect(normaliser('Épaules : Œil')).toBe('epaules oeil'))
  it('trouve malgré les fautes', () => {
    for (const q of ['devloppe', 'DÉVELOPPÉ', 'convregent', 'ches pres', 'deve', 'chest presse']) expect(p(q), q).toBeGreaterThan(0)
  })
  it('rejette ce qui n’a rien à voir', () => {
    for (const q of ['mollets', 'squat', 'développé mollets']) expect(p(q), q).toBe(0)
  })
  it('classe le mot exact devant la faute', () => expect(p('assis')).toBeGreaterThan(p('asiss')))
})

describe('records', () => {
  const s = (kg: number, reps: number, p: Partial<Serie> = {}): Serie => ({ uid: 'x', type: 'normale', charge: charge(kg), reps, valideeLe: 1, ...p })
  const types = (n: Serie[], a: Serie[]) => recordsBattus(n, a).map((r) => r.type)
  it('charge, 1RM et répétitions', () => {
    expect(types([s(80, 9)], [s(73, 12)])).toEqual(['charge', 'e1rm'])
    // 80 × 8 = 101,3 kg estimés, moins que 73 × 12 = 102,2.
    expect(types([s(80, 8)], [s(73, 12)])).toEqual(['charge'])
    expect(types([s(73, 13)], [s(73, 12)])).toEqual(['repetitions'])
    expect(types([s(73, 10)], [s(73, 9)])).toEqual(['e1rm', 'repetitions'])
  })
  it('rien sur une première séance, une égalité ou un échauffement', () => {
    expect(types([s(80, 8)], [])).toEqual([])
    expect(types([s(73, 12)], [s(73, 12)])).toEqual([])
    expect(types([s(100, 12, { type: 'echauffement' })], [s(73, 12)])).toEqual([])
  })
  it('en direct : 2 × 100 après 1 × 100, ou 1 × 102,5, battent un record', () => {
    const passe = [s(100, 1)]
    const direct = (n: Serie, jour: Serie[] = []) => recordsSerie({ ...n, uid: 'n', valideeLe: 10 }, jour, passe).map((r) => r.type)
    expect(direct(s(100, 2))).toEqual(['e1rm', 'repetitions'])
    expect(direct(s(102.5, 1))).toEqual(['charge', 'e1rm'])
    expect(direct(s(100, 1))).toEqual([])
    // Une série du jour déjà faite compte : la refaire à l'identique n'est plus un record.
    expect(direct(s(102.5, 1), [s(102.5, 1, { uid: 'j', valideeLe: 5 })])).toEqual([])
    // Première séance de l'exercice : tout serait un record, on n'en annonce aucun.
    expect(recordsSerie(s(100, 5), [], [])).toEqual([])
  })
  it('palmarès : le meilleur de chaque exercice et la liste datée', () => {
    const seance = (id: string, debut: number, series: Serie[]) => ({ id, debut, etat: 'terminee', exercices: [{ exerciceId: 'a', machineId: 'm', series }] }) as unknown as Seance
    const p = palmares([seance('3', 30, [s(80, 12)]), seance('1', 10, [s(100, 1)]), seance('2', 20, [s(100, 2), s(60, 15)])], () => 'charge')
    expect(p.records.map((r) => [r.seanceId, r.record.type])).toEqual([['3', 'e1rm'], ['3', 'repetitions'], ['2', 'e1rm'], ['2', 'repetitions']])
    expect(p.meilleurs).toHaveLength(1)
    expect(p.meilleurs[0]).toMatchObject({ lourde: { reps: 2, charge: { exact: 100 } }, lourdeLe: 20, rmLe: 30 })
    expect(p.meilleurs[0]!.rm).toBeCloseTo(112)
    const a = palmares([seance('1', 10, [s(30, 8)]), seance('2', 20, [s(20, 8)])], () => 'assistance').meilleurs[0]!
    expect(a.lourde.charge!.exact).toBe(20)
    expect(a.rm).toBeNull()
  })
  it('assistance : moins d’aide pour autant de répétitions n’est pas une charge record', () => {
    expect(recordsBattus([s(30, 10)], [s(30, 8)], 'assistance').map((r) => r.type)).toEqual(['repetitions'])
  })
})
