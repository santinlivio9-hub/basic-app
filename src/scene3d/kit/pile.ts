import { Matrix4 } from 'three'
import { CABLE, CAOUTCHOUC, CAPOT, CHASSIS, CHROME, FONTE, REGLAGE } from './matieres.ts'
import { type Piece, v } from './piece.ts'

export interface Pile {
  x: number
  z: number
  /** Hauteur hors tout de la tour. */
  hauteur: number
  plaques: number
  /** Plaque où la broche est enfoncée, à partir du haut. */
  broche: number
}

const L = 0.3
const P = 0.11
const E = 0.026
const PAS = E + 0.0015
const BAS = 0.13

/** Dessus de la pile au repos, là où le câble s'accroche. */
export const teteRepos = (p: Pile): number => BAS + p.plaques * PAS + 0.03

/**
 * Tour et pile de plaques. `fixe` reçoit la tour et les plaques qui restent en bas,
 * `mobile` la tête, les plaques prises et leur broche : elle monte avec le câble.
 */
export function dessinerPile(fixe: Piece, mobile: Piece, p: Pile): void {
  const { x, z, hauteur: H } = p
  const at = (dx: number, y: number, dz: number) => v(x + dx, y, z + dz)
  const M = (dx: number, y: number, dz: number) => new Matrix4().setPosition(at(dx, y, dz))

  // Tour : deux montants, un pied, un capot.
  for (const s of [-1, 1]) {
    fixe.tube([at(s * 0.205, 0.02, 0), at(s * 0.205, H - 0.03, 0)], CHASSIS, { l: 0.05, h: 0.13, haut: v(0, 0, 1) })
    fixe.cylindre(at(s * 0.105, H / 2, 0), v(0, 1, 0), 0.0095, H - 0.1, CHROME, 0.002, 14)
    fixe.bloc(M(s * 0.205, 0.012, 0), 0.075, 0.024, 0.34, 0.01, CAOUTCHOUC)
    // Rainure noire en façade, bagues des guides et vis d'embase.
    fixe.bloc(M(s * 0.205, H / 2, 0.0655), 0.016, H - 0.28, 0.004, 0.0018, CAPOT, undefined, 1, 1)
    for (const y of [0.125, H - 0.085]) fixe.cylindre(at(s * 0.105, y, 0), v(0, 1, 0), 0.018, 0.03, CAPOT, 0.004, 18)
    for (const dz of [-0.13, 0.13]) fixe.boulon(at(s * 0.205, 0.024, dz), v(0, 1, 0), 0.009)
    // Butées de caoutchouc sous la pile.
    fixe.boudin(at(s * 0.06, 0.112, 0), v(0, 1, 0), 0.02, 0.034, CAOUTCHOUC, 16)
  }
  fixe.tube([at(-0.2, 0.05, 0), at(0.2, 0.05, 0)], CHASSIS, { l: 0.12, h: 0.06 })
  fixe.bloc(M(0, H - 0.03, 0), 0.47, 0.075, 0.17, 0.028, CAPOT, undefined, 4, 2)
  fixe.bloc(M(0, H - 0.03, 0.086), 0.3, 0.008, 0.004, 0.0018, CHASSIS, undefined, 1, 1)
  fixe.bloc(M(0, 0.105, 0), 0.24, 0.03, 0.08, 0.012, CAOUTCHOUC)

  for (let i = 0; i < p.plaques; i++) {
    const y = BAS + (p.plaques - 1 - i + 0.5) * PAS
    const prise = i < p.broche
    const q = prise ? mobile : fixe
    q.plaque(M(0, y, 0), L, E, P, 0.003, FONTE)
    // Trou de broche, au centre de la face avant.
    if (i !== p.broche - 1) q.cylindre(at(0, y, P / 2), v(0, 0, 1), 0.006, 0.0014, CAOUTCHOUC, 0, 10)
    // Étiquette de charge, et passages des guides sur la plaque du dessus.
    q.plaque(M(-0.085, y, P / 2 + 0.0004), 0.042, 0.013, 0.0016, 0.0004, CABLE)
  }
  const top = BAS + p.plaques * PAS
  mobile.bloc(M(0, top + 0.014, 0), L * 0.8, 0.028, P * 0.8, 0.01, CAPOT, undefined, 3, 1)
  for (const s of [-1, 1]) mobile.cylindre(at(s * 0.105, top + 0.03, 0), v(0, 1, 0), 0.017, 0.022, CAOUTCHOUC, 0.003, 18)
  mobile.cylindre(at(0, top + 0.04, 0), v(0, 1, 0), 0.012, 0.03, CHROME, 0.003, 12)
  // Broche : le seul point blanc de la tour.
  const yb = BAS + (p.plaques - p.broche + 0.5) * PAS
  mobile.reglage(() => {
    mobile.cylindre(at(0, yb, P / 2 + 0.02), v(0, 0, 1), 0.0055, 0.045, CHROME, 0.001, 10)
    mobile.boudin(at(0, yb, P / 2 + 0.052), v(0, 0, 1), 0.015, 0.03, REGLAGE, 16)
  })
}
