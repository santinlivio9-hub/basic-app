import { describe, expect, it } from 'vitest'
import { charge, genererCrans } from './crans.ts'
import { objectifAvantMontee, suggerer, type EntreeProgression } from './progression.ts'
import type { Serie, TypeSerie } from './types.ts'

const crans = [32, 39, 45, 52, 59, 66, 73, 80].map((k) => charge(k))
const f = { min: 8, max: 12, plafond: 15 }
const s = (kg: number, reps: number, type: TypeSerie = 'normale'): Serie => ({ uid: `${kg}-${reps}`, type, charge: charge(kg), reps, valideeLe: 1 })
const conseil = (historique: Serie[][], p: Partial<EntreeProgression> = {}) => suggerer({ historique, crans, fourchette: f, sens: 'charge', predictible: true, ...p })

describe('double progression avec de gros crans', () => {
  it('73 × 8 : trop tôt pour 80 kg, on vise 9', () => {
    const c = conseil([[s(73, 8), s(73, 8), s(73, 7)]])
    expect(c.action).toBe('repeter')
    expect(c.series.map((x) => [x.charge?.exact, x.reps])).toEqual([[73, 9], [73, 9], [73, 8]])
  })
  it('73 × 12 partout : on passe à 80 kg, environ 8 répétitions', () => {
    const c = conseil([[s(73, 12), s(73, 12), s(73, 12)]])
    expect(c.action).toBe('monter')
    expect(c.series[0]).toEqual({ charge: charge(80), reps: 8 })
    expect(c.raison).toContain('environ 8')
  })
  it('une seule série sous l’objectif suffit à rester', () => expect(conseil([[s(73, 12), s(73, 11)]]).action).toBe('repeter'))

  it('à 52 kg, 12 répétitions ne suffisent pas : il en faut 14 pour en faire 8 à 59', () => {
    expect(objectifAvantMontee(52, 59, f)).toMatchObject({ reps: 14, suffisant: true })
    expect(conseil([[s(52, 12)]])).toMatchObject({ action: 'repeter', series: [{ reps: 13 }] })
    expect(conseil([[s(52, 14)]]).action).toBe('monter')
  })
  it('avec les masses exactes en livres (52,16 → 58,97), 13 suffisent', () => {
    const lb = genererCrans({ unite: 'lb', premier: 10, pas: 15, nombre: 15 })
    expect(objectifAvantMontee(lb[7]!.exact, lb[8]!.exact, f).reps).toBe(13)
    expect(objectifAvantMontee(lb[10]!.exact, lb[11]!.exact, f).reps).toBe(12)
  })
  it('au plafond de 15, propose quand même de monter en prévenant', () => {
    const c = conseil([[s(32, 15), s(32, 15)]])
    expect(c.action).toBe('monter_plafond')
    expect(c.series[0]?.charge?.exact).toBe(39)
    expect(c.series[0]?.reps).toBeLessThan(8)
    expect(c.raison).toContain('moins de 8')
  })
  it('respecte un plafond réglé par exercice', () => {
    expect(conseil([[s(32, 15)]], { fourchette: { ...f, plafond: 18 } }).action).toBe('repeter')
    expect(conseil([[s(32, 12)]], { fourchette: { ...f, plafond: 12 } }).action).toBe('monter_plafond')
  })
  it('ne fait jamais viser moins que la dernière fois', () => expect(conseil([[s(52, 18), s(52, 9)]]).series.map((x) => x.reps)).toEqual([18, 10]))

  it('deux baisses de suite : garder ou descendre d’un cran', () => {
    const c = conseil([[s(73, 8)], [s(73, 9)], [s(73, 10)]])
    expect(c.action).toBe('baisse')
    expect(c.series[0]?.charge?.exact).toBe(73)
    expect(c.alternative?.charge.exact).toBe(66)
  })
  it('une seule baisse, ou une charge augmentée, n’est pas une régression', () => {
    expect(conseil([[s(73, 9)], [s(73, 10)], [s(73, 9)]]).action).toBe('repeter')
    expect(conseil([[s(80, 5)], [s(73, 11)], [s(73, 12)]]).action).toBe('repeter')
  })
  it('exclut l’échauffement', () => {
    const c = conseil([[s(39, 15, 'echauffement'), s(73, 12)]])
    expect(c.action).toBe('monter')
    expect(c.series).toHaveLength(1)
  })
  it('première fois, dernier cran', () => {
    expect(conseil([]).action).toBe('decouverte')
    expect(conseil([[s(80, 12)]]).raison).toContain('Dernier cran')
  })
  it('assistance : progresser, c’est enlever de l’aide', () => {
    const c = conseil([[s(39, 12), s(39, 12)]], { sens: 'assistance', predictible: false })
    expect(c.series[0]?.charge?.exact).toBe(32)
  })
  it('poids du corps : du lest une fois le haut de la fourchette atteint', () => {
    const lest = [0, 2.5, 5].map((k) => charge(k))
    expect(conseil([[s(0, 12)]], { crans: lest, predictible: false }).series[0]?.charge?.exact).toBe(2.5)
    expect(conseil([[s(0, 9)]], { crans: lest, predictible: false }).series[0]?.reps).toBe(10)
  })
  it('chaque suggestion a une raison d’une ligne', () => {
    for (const h of [[], [[s(73, 8)]], [[s(73, 12)]], [[s(32, 15)]], [[s(80, 9)]]]) expect(conseil(h).raison.length).toBeGreaterThan(10)
  })
})
