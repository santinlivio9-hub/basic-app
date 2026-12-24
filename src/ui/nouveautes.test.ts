import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { TENUES_EXCLUSIVES } from '../mascotte/exclusifs.ts'
import { aLire, NOUVEAUTES, type Nouveaute } from './nouveautes.ts'

const n = (id: string): Nouveaute => ({ id, pages: [], petits: [], fin: { gentil: '', muscle: '', mechant: '' } })
const ids = (l: Nouveaute[]) => l.map((x) => x.id)

test('ce qui reste à lire', () => {
  const l = ['e', 'd', 'c', 'b', 'a'].map(n)
  expect(ids(aLire('e', l))).toEqual([])
  expect(ids(aLire('c', l))).toEqual(['e', 'd'])
  expect(ids(aLire('a', l)), 'trois versions au plus').toEqual(['e', 'd', 'c'])
  expect(ids(aLire(null, l)), 'première fois : la dernière seulement').toEqual(['e'])
  expect(ids(aLire('inconnue', l))).toEqual(['e'])
})

test('chaque nouveauté tient à l’écran et a tout ce qu’il lui faut', () => {
  expect(new Set(ids(NOUVEAUTES)).size).toBe(NOUVEAUTES.length)
  for (const x of NOUVEAUTES) {
    expect(x.pages.length + x.petits.length, x.id).toBeGreaterThan(0)
    expect(x.petits.length, 'une page de petites nouveautés').toBeLessThanOrEqual(5)
    for (const p of x.pages) {
      expect(existsSync(`public/mascottes/images/rato-${p.pose}.webp`), p.pose).toBe(true)
      expect(p.titre.length, p.titre).toBeLessThanOrEqual(32)
      expect(p.texte.length, p.titre).toBeLessThanOrEqual(150)
    }
    for (const { image: i } of x.petits) expect('tenue' in i ? TENUES_EXCLUSIVES.some((t) => t.id === i.tenue) : existsSync('machine' in i ? `public/vignettes/${i.machine}.webp` : `public/mascottes/images/${i.perso}-${i.pose}.webp`), JSON.stringify(i)).toBe(true)
    for (const t of [...x.pages.map((p) => p.rato), x.fin].flatMap((r) => Object.values(r))) expect(t.length, t).toBeLessThanOrEqual(80)
  }
})
