import { describe, expect, it } from 'vitest'
import { tempo } from './rythme.ts'

const milieu = () => 0.5
describe('temps de réponse de la mascotte', () => {
  it('une phrase longue se fait plus attendre qu’un mot', () => {
    const court = tempo('ok', ['Bien.'], false, milieu), long = tempo('ok', ['Bien. '.repeat(12)], false, milieu)
    expect(court.ecrire[0]).toBeGreaterThan(600)
    expect(long.ecrire[0]).toBeGreaterThan(court.ecrire[0]! * 1.5)
  })
  it('jamais plus de 6 s en tout, même avec quatre longs messages', () => {
    for (const a of [0, 0.5, 1]) {
      const t = tempo('x'.repeat(300), Array.from({ length: 4 }, () => 'y'.repeat(300)), false, () => a)
      expect(t.lire + t.ecrire.reduce((x, y) => x + y, 0)).toBeLessThanOrEqual(6002)
    }
  })
  it('un numéro d’urgence arrive presque tout de suite', () => {
    const t = tempo('au secours', ['Appelle le 3114.', 'Je reste là.'], true)
    expect(t.lire + t.ecrire.reduce((x, y) => x + y, 0)).toBeLessThanOrEqual(300)
  })
})
