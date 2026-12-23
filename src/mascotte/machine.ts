import { Matrix4, Quaternion, Vector3 } from 'three'
import { APPUI, LONGUEURS, PRISE, type Squelette } from '../scene3d/mannequin/squelette.ts'
import { AXE_BRAS, COUDE, EPAULE, OS, POIGNET, REPOS, type Os, type V3 } from './os.ts'

/*
 * La mascotte prend la place du mannequin : mêmes hanches, mêmes épaules, mêmes prises et mêmes appuis.
 * Ses membres courts s'allongent jusqu'aux longueurs du mannequin, la grosse tête rapetisse un peu.
 * Chaque os reçoit une transformation « repos vers machine », d'où se déduit sa place dans la scène.
 */

/** Encombrement de la tenue autour du buste, mesuré sur les habits, en mètres depuis l'axe. */
export interface Gabarit { dos: number; ventre: number }
export const GABARIT: Gabarit = { dos: 0.135, ventre: 0.14 }

/** Réglage de la grosse tête sur une machine : elle évite dossiers, barres et sol. Table `tetes.ts`, calculée par `npm run tetes`. */
export interface Tete { /** Échelle. */ e: number; /** Inclinaison vers l'avant, en degrés. */ i: number; /** Avancée et montée, en mètres. */ a: number; h: number }
export const TETE: Tete = { e: 0.8, i: 0, a: 0, h: 0 }

const MAIN = 1.12, PIED = 1.08, LARGEUR = 1.04, JAMBE = 0.98, BRAS = 1.02, COU = 0.05
/** Demi-épaisseur du buste du mannequin : ce que les coussins attendent. */
const FOND = 0.118

const v = (p: V3) => new Vector3(...p)
const T = (p: Vector3, s = 1) => new Matrix4().makeTranslation(p.x * s, p.y * s, p.z * s)
const place = (m: Matrix4) => new Vector3().setFromMatrixPosition(m)
const tourne = (m: Matrix4) => new Quaternion().setFromRotationMatrix(m)
const base = (y: Vector3, z: Vector3) => {
  const Y = y.clone().normalize(), Z = z.clone().addScaledVector(Y, -z.dot(Y)).normalize()
  return new Matrix4().makeBasis(Y.clone().cross(Z), Y, Z)
}

const AXE = v(AXE_BRAS)
/** Creux du poing et plante du pied au repos, côté gauche. */
export const POING = v(POIGNET).addScaledVector(AXE, 0.052)
export const PLANTE = new Vector3(0.112, 0, 0.07)
const PAUME = new Vector3(AXE_BRAS[1], -AXE_BRAS[0], 0)
const S = new Matrix4().makeScale(-1, 1, 1)
const miroir = (m: Matrix4) => new Matrix4().multiplyMatrices(S, m).multiply(S)

/** Os étiré entre deux points : `q` l'oriente, `k` l'épaissit. */
function etirer(repos: [Vector3, Vector3], a: Vector3, b: Vector3, q: Quaternion, k: number): Matrix4 {
  const u = repos[1].clone().sub(repos[0]), L = u.length(), A = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), u.divideScalar(L))
  const R = new Matrix4().makeRotationFromQuaternion(A)
  return T(a).multiply(new Matrix4().makeRotationFromQuaternion(q)).multiply(R).multiply(new Matrix4().makeScale(k, a.distanceTo(b) / L, k)).multiply(R.clone().transpose()).multiply(T(repos[0], -1))
}

/** Deux os entre deux points. S'ils sont trop courts, ils s'allongent : la main ne lâche jamais. */
function membre(rep: [Vector3, Vector3, Vector3], a: Vector3, c: Vector3, l1: number, l2: number, pole: Vector3, tronc: Quaternion, k: number): [Matrix4, Matrix4] {
  const u = c.clone().sub(a), D = u.length()
  u.divideScalar(D)
  const f = Math.max(1, D / ((l1 + l2) * 0.998)), m = l1 * f, n = l2 * f
  const p = pole.clone().sub(a)
  p.addScaledVector(u, -p.dot(u)).normalize()
  const cos = Math.min(1, Math.max(-1, (m * m + D * D - n * n) / (2 * m * D)))
  const b = a.clone().addScaledVector(u, m * cos).addScaledVector(p, m * Math.sqrt(1 - cos * cos))
  const d1 = b.clone().sub(a).normalize(), d2 = c.clone().sub(b).normalize()
  const r1 = rep[1].clone().sub(rep[0]).normalize(), r2 = rep[2].clone().sub(rep[1]).normalize()
  // Sans torsion : l'os part de sa position de repos par le plus court chemin.
  const q1 = tronc.clone().multiply(new Quaternion().setFromUnitVectors(r1, d1.clone().applyQuaternion(tronc.clone().invert())))
  const q2 = new Quaternion().setFromUnitVectors(r2.clone().applyQuaternion(q1), d2).multiply(q1)
  return [etirer([rep[0], rep[1]], a, b, q1, k), etirer([rep[1], rep[2]], b, c, q2, k)]
}

/** Transformations « repos vers scène » de tous les os de la mascotte, pour une pose du mannequin. */
export function placer(s: Squelette, g: Gabarit = GABARIT, t: Tete = TETE, teteSeule = false): Record<Os, Matrix4> {
  const x = {} as Record<Os, Matrix4>
  const ep = Math.min(1, Math.max(0.8, (2 * FOND) / (g.dos + g.ventre))), centre = ((g.dos - g.ventre) / 2) * ep
  x.bassin = s.os.bassin.clone().multiply(T(new Vector3(0, 0, centre))).multiply(new Matrix4().makeScale(LARGEUR, 0.92, ep)).multiply(T(new Vector3(0, 0.55, 0), -1))
  const bas = new Vector3(0, REPOS.torse[1], 0).applyMatrix4(x.bassin)
  const thorax = new Matrix4().extractRotation(s.os.thorax), avant = new Vector3(0, 0, 1).applyMatrix4(thorax)
  const cou = place(s.os.cou).addScaledVector(avant, centre)
  const Rt = base(cou.clone().sub(bas), avant)
  x.torse = T(bas).multiply(Rt).multiply(new Matrix4().makeScale(LARGEUR, cou.distanceTo(bas) / (REPOS.cou[1] - REPOS.torse[1]), ep)).multiply(T(v(REPOS.torse), -1))
  // Le cou suit la tête : il s'étire vers elle, quelle que soit son avancée.
  const Rc = new Matrix4().extractRotation(s.os.cou), haut = new Vector3(0, COU + t.h, t.a).applyMatrix4(Rc).add(cou)
  x.cou = T(cou).multiply(base(haut.clone().sub(cou), new Vector3(0, 0, 1).applyMatrix4(Rc))).multiply(new Matrix4().makeScale(0.95, haut.distanceTo(cou) / (REPOS.tete[1] - REPOS.cou[1]), 0.95)).multiply(T(v(REPOS.cou), -1))
  x.tete = T(haut).multiply(new Matrix4().extractRotation(s.os.tete)).multiply(new Matrix4().makeRotationX((t.i * Math.PI) / 180)).multiply(new Matrix4().makeScale(t.e, t.e, t.e)).multiply(T(v(REPOS.tete), -1))

  if (!teteSeule) for (const c of ['G', 'D'] as const) {
    // Le côté droit se calcule dans le miroir.
    const m = (M: Matrix4) => (c === 'G' ? M : miroir(M))
    const os = (n: 'bras' | 'avantBras' | 'main' | 'cuisse' | 'tibia' | 'pied') => m(s.os[`${n}${c}`])
    const buste = tourne(m(Rt)), hanches = tourne(m(new Matrix4().extractRotation(s.os.bassin)))

    const main = os('main'), Rm = new Matrix4().extractRotation(main), R0 = base(AXE, PAUME)
    const xm = T(PRISE.clone().applyMatrix4(main)).multiply(Rm).multiply(new Matrix4().makeScale(MAIN, MAIN, MAIN)).multiply(R0.transpose()).multiply(T(POING, -1))
    const epaule = place(os('bras')).add(new Vector3(0.012, -0.004, centre).applyQuaternion(buste))
    const [b, a] = membre([v(EPAULE), v(COUDE), v(POIGNET)], epaule, v(POIGNET).applyMatrix4(xm), LONGUEURS.bras, LONGUEURS.avantBras, place(os('avantBras')), buste, BRAS)

    const pied = os('pied'), Rp = new Matrix4().extractRotation(pied), P0 = base(new Vector3(0, 0, 1), new Vector3(0, 1, 0))
    const xp = T(APPUI.clone().applyMatrix4(pied)).multiply(Rp).multiply(new Matrix4().makeScale(PIED, PIED, PIED)).multiply(P0.transpose()).multiply(T(PLANTE, -1))
    const rh = v(REPOS.cuisseG), rg = v(REPOS.tibiaG), rc = v(REPOS.piedG)
    const hanche = place(os('cuisse')).add(new Vector3(0.004, 0, centre).applyQuaternion(hanches))
    const [h, t] = membre([rh, rg, rc], hanche, rc.clone().applyMatrix4(xp), LONGUEURS.cuisse, LONGUEURS.tibia, place(os('tibia')), hanches, JAMBE)
    for (const [n, M] of [['bras', b], ['avant', a], ['main', xm], ['cuisse', h], ['tibia', t], ['pied', xp]] as const) x[`${n}${c}`] = m(M)
  }
  return x
}

/** Place d'un os dans la scène, d'après sa transformation. */
export const osDans = (x: Record<Os, Matrix4>): Matrix4[] => OS.map((o) => x[o].clone().multiply(T(v(REPOS[o]))))
