import { existsSync, readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { empreinteForge, empreinteMascottes } from '../../scripts/atelier/empreinte.mjs'
import { completer, LOOK_DEFAUT, PERSOS, RAYONS, TENUES, type Rayon } from './garderobe.ts'
import { decoder } from './lecture.ts'
import { HUMEURS } from './poses.ts'

const lire = (f: string) => readFileSync(`public/mascottes/${f}`, 'utf8')

describe('mascottes', () => {
  it('les pièces 3D suivent leurs sources : sinon, npm run mascottes puis npm run mascottes:images', () => {
    expect(lire('empreinte.txt')).toBe(empreinteForge())
    expect(lire('images/empreinte.txt')).toBe(empreinteMascottes())
  })
  it('chaque article a ses pièces', () => {
    const manquants = Object.values(RAYONS).flat().flatMap((a) => a.l).flatMap((m) => (m.visage ? PERSOS.map((p) => `${m.f}-${p.v}`) : [m.f])).filter((f) => !existsSync(`public/mascottes/${f}.bin`))
    expect(manquants).toEqual([])
  })
  it('les tenues et les tenues de départ ne citent que des articles existants', () => {
    for (const h of [...TENUES.map((t) => t.habits), ...PERSOS.map((p) => LOOK_DEFAUT[p.v].habits)])
      for (const [r, id] of Object.entries(h)) expect(RAYONS[r as Rayon].some((a) => a.id === id), `${r} ${id}`).toBe(true)
  })
  it('une tenue d’avant les nouveaux rayons est complétée, et ce qui se tient passe en main', () => {
    const vieux = { hauts: 'stringer-rouge', bas: 'jogging-gris', chaussures: 'baskets-noires', chapeaux: 'rien', lunettes: 'rien', cheveux: 'raie', accessoires: 'haltere' }
    expect(completer(vieux)).toEqual({ ...vieux, accessoires: 'rien', mains: 'haltere', couleurs: 'naturel', barbe: 'rien' })
    expect(completer({ ...vieux, accessoires: 'gilet' })).toMatchObject({ accessoires: 'gilet', mains: 'rien' })
    expect(completer({ hauts: 'inconnu' }).hauts).toBe(RAYONS.hauts[0]!.id)
  })
  it('les identifiants d’un rayon sont uniques', () => {
    for (const l of [...Object.values(RAYONS), TENUES]) expect(new Set(l.map((a) => a.id)).size).toBe(l.length)
  })
  it('chaque humeur et chaque rayon a son image, pour les deux personnages', () => {
    for (const { v } of PERSOS) {
      for (const h of [...Object.keys(HUMEURS), 'tete', 'pied']) expect(existsSync(`public/mascottes/images/${v}-${h}.webp`), `${v}-${h}`).toBe(true)
      for (const r of [...Object.keys(RAYONS), 'tenues']) expect(existsSync(`public/mascottes/images/garde-${v}-${r}.webp`), `${v}-${r}`).toBe(true)
    }
  })
  it('une pièce se relit : positions bornées, faces valides, poids qui font 1', () => {
    const { g, os } = decoder(new Uint8Array(gunzipSync(readFileSync('public/mascottes/corps.bin'))).buffer)
    expect(os).toBeNull()
    g.computeBoundingBox()
    expect(g.boundingBox!.max.y).toBeLessThan(2)
    expect(g.boundingBox!.min.y).toBeGreaterThan(-0.05)
    const n = g.getAttribute('position').count
    expect(Math.max(...Array.from(g.getIndex()!.array).slice(0, 60_000))).toBeLessThan(n)
    const p = g.getAttribute('skinWeight')
    for (let i = 0; i < n; i += 97) expect(p.getX(i) + p.getY(i) + p.getZ(i) + p.getW(i)).toBeCloseTo(1, 3)
  })
})
