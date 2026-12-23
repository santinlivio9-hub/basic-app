import { describe, expect, it } from 'vitest'
import { avancement, CYCLE, DUREE_CYCLE, DUREE_SERIE, RECUPERE, REPS, serie } from './cycle.ts'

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

describe('série qui fatigue', () => {
  const images = Array.from({ length: Math.round(DUREE_SERIE * 60) }, (_, i) => serie(i / 60))
  it('fait le bon nombre de répétitions, sans à-coup', () => {
    let tops = 0
    for (let i = 1; i < images.length; i++) {
      if (images[i]!.t === 1 && images[i - 1]!.t < 1) tops++
      expect(Math.abs(images[i]!.t - images[i - 1]!.t)).toBeLessThan(0.03)
    }
    expect(tops).toBe(REPS)
  })
  it('la fatigue monte pendant la série et redescend en récupérant', () => {
    const fin = Math.round((DUREE_SERIE - RECUPERE) * 60)
    for (let i = 1; i < fin; i++) expect(images[i]!.fatigue).toBeGreaterThanOrEqual(images[i - 1]!.fatigue)
    expect(images[fin - 2]!.fatigue).toBeGreaterThan(0.95)
    expect(images.at(-1)!.fatigue).toBeLessThan(0.35)
    expect(images.at(-1)!.force).toBe(0)
  })
  it('enchaîne les séries sans saut de fatigue', () => {
    expect(Math.abs(serie(DUREE_SERIE + 0.001).fatigue - serie(DUREE_SERIE - 0.001).fatigue)).toBeLessThan(0.02)
  })
  it('sur du cardio, le tour suit la machine', () => {
    expect(serie(1, 2).t).toBeCloseTo(0.5)
    expect(serie(30, 2).fatigue).toBeCloseTo(1)
  })
})
