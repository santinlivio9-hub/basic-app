import { describe, expect, it } from 'vitest'
import { avancement, CYCLE, DUREE_CYCLE } from './cycle.ts'

describe('rythme du mouvement', () => {
  it('part de 0, arrive à 1, revient à 0 et boucle', () => {
    expect(avancement(0)).toBe(0)
    expect(avancement(CYCLE.monte)).toBeCloseTo(1)
    expect(avancement(CYCLE.monte + CYCLE.haut)).toBeCloseTo(1)
    expect(avancement(DUREE_CYCLE - CYCLE.bas)).toBeCloseTo(0)
    expect(avancement(DUREE_CYCLE + 1)).toBeCloseTo(avancement(1))
  })
  it('monte en 2 s environ et redescend en 2 à 3 s', () => {
    expect(CYCLE.monte).toBe(2)
    expect(CYCLE.descend).toBeGreaterThanOrEqual(2)
    expect(CYCLE.descend).toBeLessThanOrEqual(3)
  })
  it('n’a aucun à-coup : moins de 3 % de la course entre deux images', () => {
    for (let i = 0; i < DUREE_CYCLE * 60; i++) expect(Math.abs(avancement((i + 1) / 60) - avancement(i / 60))).toBeLessThan(0.03)
  })
})
