import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import type { BufferGeometry } from 'three'
import { describe, expect, it } from 'vitest'
import { ajuster, ajusterEnDouceur, bras, Relief, type Morceau3 } from './ajuster.ts'
import { article, RAYONS } from './garderobe.ts'
import { decoder } from './lecture.ts'

const lues = new Map<string, BufferGeometry>()
const lire = (f: string) => {
  let g = lues.get(f)
  if (!g) { const b = gunzipSync(readFileSync(`public/mascottes/${f}.bin`)); g = decoder(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer).g; lues.set(f, g) }
  return g
}
const tronc = (x: number, y: number, z: number) => !bras(x, y, z)
/** Sans le dessus des épaules : la surface y est à plat, l'écart mesuré vers l'extérieur n'y veut rien dire. */
const face = (x: number, y: number, z: number) => y < 0.93 && tronc(x, y, z)
type Rayon = 'hauts' | 'bas' | 'accessoires'
const porter = (h: Partial<Record<Rayon, string>>) => {
  const p: Morceau3[] = Object.entries(h).flatMap(([r, id]) => article(r as Rayon, id).l.map((m) => ({ rayon: r, f: m.f, g: lire(m.f) })))
  const a = ajuster(lire('corps'), p)
  return { peau: a.peau, de: (r: string) => a.pieces.filter((_, i) => p[i]!.rayon === r) }
}
const relief = (l: BufferGeometry[], f = tronc) => new Relief('buste').mesurer(l, f)
/** Part des cases où `dessus` est présent mais passe derrière `dessous`. */
const cachees = (dessus: Relief, dessous: Relief) => {
  let n = 0, k = 0
  dessus.v.forEach((v, j) => { if (v && dessous.v[j]) { n++; if (v < dessous.v[j]!) k++ } })
  return n ? k / n : 0
}
const formes = (r: Rayon) => [...new Map(RAYONS[r].filter((a) => a.l.length).map((a) => [a.l.map((m) => m.f).join('+'), a.id])).values()]

describe('habits superposés', () => {
  it('un gilet, une ceinture ou une cravate passe devant tous les hauts', () => {
    const tous = ['banane', 'plaques', 'medaille', 'serviette', 'echarpe']
    for (const h of formes('hauts')) for (const a of ['gilet', 'ceinture', 'cravate', ...(['doudoune-orange', 'costume-bleu'].includes(h) ? tous : [])]) {
      const p = porter({ hauts: h, bas: 'jogging-gris', accessoires: a })
      const part = cachees(relief(p.de('accessoires'), face), relief(p.de('hauts'), face))
      expect(part, `${a} sur ${h}`).toBeLessThan(0.12)
    }
  })
  it('le pantalon ne ressort pas par le haut du vêtement', () => {
    for (const h of formes('hauts')) for (const b of ['jean-large', 'jogging-gris', 'kilt']) {
      const p = porter({ hauts: h, bas: b }), H = relief(p.de('hauts')), B = relief(p.de('bas'), (x, y, z) => y > 0.6 && y < 0.7 && tronc(x, y, z))
      expect(cachees(H, Relief.calculer('buste', (j) => (B.v[j] ? B.v[j]! : 0))), `${h} sur ${b}`).toBeLessThan(0.08)
    }
  })
  it('une tenue sans conflit garde ses pièces telles quelles', () => {
    const p = porter({ hauts: 'tshirt-blanc' })
    expect(p.peau).toBe(lire('corps'))
    expect(p.de('hauts')[0]).toBe(lire('tshirt'))
  })
  it('par tranches, le résultat est le même, et une tenue déjà vue ne se recalcule pas', async () => {
    const p: Morceau3[] = (['hauts:costume-bleu', 'bas:costume-bas', 'chaussures:rangers-noires']).flatMap((x) => { const [r, id] = x.split(':') as ['hauts', string]; return article(r, id).l.map((m) => ({ rayon: r, f: m.f, g: lire(m.f) })) })
    const d = ajuster(lire('corps'), p), t = await ajusterEnDouceur(lire('corps'), p)
    const points = (g: BufferGeometry) => Array.from(g.getAttribute('position').array)
    expect(points(t.peau)).toEqual(points(d.peau))
    expect(t.pieces.map(points)).toEqual(d.pieces.map(points))
    expect(await ajusterEnDouceur(lire('corps'), p.map((x) => ({ ...x })))).toBe(t)
  })
})
