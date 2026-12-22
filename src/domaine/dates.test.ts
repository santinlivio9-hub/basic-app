import { describe, expect, it } from 'vitest'
import { dateCourte, dateLongue, grilleMois, ilYA } from './dates.ts'

const j = (a: number, m: number, d: number, h = 12) => new Date(a, m - 1, d, h).getTime()

describe('dates', () => {
  it('« il y a » compte des jours de calendrier, pas des tranches de 24 h', () => {
    expect(ilYA(j(2026, 5, 4, 23), j(2026, 5, 5, 1))).toBe('hier')
    expect(ilYA(j(2026, 5, 5, 1), j(2026, 5, 5, 23))).toBe('aujourd’hui')
    expect(ilYA(j(2026, 5, 1), j(2026, 5, 6))).toBe('il y a 5 jours')
    expect(ilYA(j(2026, 5, 1), j(2026, 5, 22))).toBe('il y a 3 semaines')
    expect(ilYA(j(2026, 1, 1), j(2026, 7, 1))).toBe('il y a 5 mois')
  })
  it('ne perd pas un jour au changement d’heure', () => {
    expect(ilYA(j(2026, 3, 28, 0), j(2026, 3, 30, 0))).toBe('il y a 2 jours')
    expect(ilYA(j(2026, 10, 24, 0), j(2026, 10, 26, 0))).toBe('il y a 2 jours')
  })
  it('l’année n’apparaît que si ce n’est pas l’année en cours', () => {
    const an = new Date().getFullYear()
    expect(dateLongue(j(an, 5, 4))).not.toContain(String(an))
    expect(dateLongue(j(2020, 5, 4))).toBe('lundi 4 mai 2020')
    expect(dateCourte(j(2020, 5, 4))).toContain('20')
  })
  it('la grille du mois commence le lundi, en semaines de 7 cases', () => {
    const mai = grilleMois(2026, 4)
    expect(mai[0]).toEqual([null, null, null, null, 1, 2, 3])
    expect(mai.every((s) => s.length === 7)).toBe(true)
    expect(mai.flat().filter(Boolean)).toHaveLength(31)
    expect(grilleMois(2027, 1)).toHaveLength(4)
  })
})
