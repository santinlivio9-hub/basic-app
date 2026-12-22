import type { Os } from '../mannequin/squelette.ts'
import { resoudre } from '../mannequin/squelette.ts'
import { CAOUTCHOUC, CAPOT, CHASSIS, CHROME, direction, type Montage, type Piece, plan, point, type Pose, v, Vector3, X, Y, Z } from './montage.ts'

/** Tout ce que partagent les bancs, les barres et les haltères. */

type SansBras = Omit<Pose, 'main' | 'coude'>
const complet = (p: SansBras): Pose => ({ ...p, main: { prise: v(0.4, 1, 0.2), pouce: Y, dir: Z }, coude: Y })
export const reperes = (p: SansBras) => resoudre(complet(p)).os

/** Main posée sur une partie du corps qui bouge : poitrine, tempe, cuisse. */
export function sur(p: SansBras, os: Os, prise: Vector3, pouce: Vector3, dir: Vector3): Pose['main'] {
  const M = reperes(p)[os]
  return { prise: point(M, prise), pouce: direction(M, pouce), dir: direction(M, dir) }
}
export const epaule = (p: SansBras) => new Vector3().setFromMatrixPosition(reperes(p).brasG)

/** Barre de 2,20 m : fût moleté, manchons et disques. */
export function barre(p: Piece, c: Vector3, rayons = [0.225, 0.225]) {
  p.cylindre(c, X, 0.014, 1.31, CHROME, 0.002, 18)
  p.cylindre(c, X, 0.0148, 0.12, CAPOT, 0, 18)
  for (const s of [1, -1]) {
    p.cylindre(v(c.x + s * 0.38, c.y, c.z), X, 0.0148, 0.34, CAPOT, 0, 18)
    p.porteDisques(v(c.x + s * 0.655, c.y, c.z), v(s, 0, 0), rayons, 0.415)
  }
}

export function haltere(p: Piece, c: Vector3, axe: Vector3, r = 0.062) {
  const a = axe.clone().normalize(), en = (d: number) => c.clone().addScaledVector(a, d)
  p.cylindre(c, a, 0.0155, 0.16, CHROME, 0, 16)
  p.cylindre(c, a, 0.0172, 0.1, CHROME, 0.004, 16)
  for (const s of [1, -1]) {
    p.cylindre(en(s * 0.077), a, r * 0.6, 0.012, CHROME, 0.003, 20)
    p.cylindre(en(s * 0.122), a, r, 0.078, CAOUTCHOUC, 0.012, 24)
    p.cylindre(en(s * 0.1615), a, r * 0.72, 0.003, CHASSIS, 0.001, 24)
    p.cylindre(en(s * 0.163), a, r * 0.52, 0.003, CAPOT, 0.001, 24)
  }
}

/** Montant percé, sur sa platine. */
export function montant(p: Piece, x: number, z: number, haut: number, l = 0.07) {
  p.tube([v(x, 0.02, z), v(x, haut, z)], CHASSIS, { l, h: l, haut: Z, bouts: true })
  for (let y = 0.35; y < haut - 0.08; y += 0.1) for (const s of [1, -1]) p.cylindre(v(x, y, z + s * (l / 2 + 0.0002)), Z, 0.011, 0.0012, CAPOT, 0, 12)
  p.platine(plan(v(x, 0.066, z), Y, Z), 0.13, 0.13)
}

/** Cylindre de disques posé debout, ou haltères rangés : décor du râtelier. */
export function ratelier(k: Montage, z: number) {
  for (const s of [-1, 1]) {
    k.fixe.tube([v(s * 0.62, 0.03, z + 0.2), v(s * 0.62, 0.03, z - 0.24)], CHASSIS, { l: 0.05, h: 0.05, bouts: true })
    k.fixe.tube([v(s * 0.62, 0.04, z - 0.14), v(s * 0.62, 0.86, z - 0.2)], CHASSIS, { l: 0.05, h: 0.07, haut: Z, bouts: true })
    k.fixe.patin(s * 0.62, z + 0.15); k.fixe.patin(s * 0.62, z - 0.19)
  }
  for (const [y, dz, r] of [[0.4, 0.05, 0.072], [0.78, -0.06, 0.058]] as const) {
    for (const d of [-0.07, 0.07]) k.fixe.tube([v(-0.62, y - d * 0.35, z + dz + d), v(0.62, y - d * 0.35, z + dz + d)], CHASSIS, { l: 0.03, h: 0.045 })
    for (const s of [-1, 1]) k.fixe.tube([v(s * 0.62, y, z + dz + 0.08), v(s * 0.62, y + 0.02, z - 0.18)], CHASSIS, { l: 0.03, h: 0.05 })
    for (let i = 0; i < 6; i++) haltere(k.fixe, v(-0.475 + i * 0.19, y + r + 0.012, z + dz), v(0, -0.35, 1), r)
  }
}

/** Pieds et poutre d'un banc dont l'assise est à la hauteur `y`, de `za` (tête) à `zb` (pieds). */
export function pietement(k: Montage, y: number, za: number, zb: number) {
  k.fixe.tube([v(0, y - 0.045, za), v(0, y - 0.045, zb)], CHASSIS, { l: 0.07, h: 0.07, bouts: true })
  for (const [z, L] of [[za + 0.08, 0.27], [zb - 0.08, 0.27]] as const) {
    k.fixe.tube([v(0, 0.05, z), v(0, y - 0.05, z)], CHASSIS, { l: 0.07, h: 0.07, haut: Z })
    k.longeron([-L, z], [L, z])
  }
}
