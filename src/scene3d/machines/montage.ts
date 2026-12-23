import { Matrix4, Vector3 } from 'three'
import { Cable, type Poulie, sortie } from '../kit/cable.ts'
import { CAOUTCHOUC, CAPOT, CHASSIS, CHROME, MOUSSE, REGLAGE } from '../kit/matieres.ts'
import { Piece, repere, v } from '../kit/piece.ts'
import { dessinerPile, type Pile, teteRepos } from '../kit/pile.ts'
import { distanceCorps, type Volume, volumesCorps, volumesPieds } from '../mannequin/formes.ts'
import { type Cote, type Os, type Pose, resoudre } from '../mannequin/squelette.ts'
import { enMiroir, melange, type Modele } from './type.ts'

/** Mouvement d'une pièce par rapport à sa place au départ : l'identité à t = 0. */
export type Mouvement = (t: number) => Matrix4

export const fixe: Mouvement = () => new Matrix4()
/** Rotation autour d'un axe passant par `p`, de 0 à `angle`. */
export const tourne = (p: Vector3, axe: Vector3, angle: number | ((t: number) => number)): Mouvement => {
  const a = axe.clone().normalize()
  return (t) => new Matrix4().makeTranslation(p).multiply(new Matrix4().makeRotationAxis(a, typeof angle === 'number' ? angle * t : angle(t))).multiply(new Matrix4().makeTranslation(-p.x, -p.y, -p.z))
}
export const glisse = (d: Vector3 | ((t: number) => Vector3)): Mouvement => (t) => new Matrix4().makeTranslation(typeof d === 'function' ? d(t) : d.clone().multiplyScalar(t))

export const point = (m: Matrix4, p: Vector3) => p.clone().applyMatrix4(m)
export const direction = (m: Matrix4, d: Vector3) => d.clone().transformDirection(m)
/** Repère d'une plaque : milieu, normale, sens de la hauteur. */
export const plan = (c: Vector3, normale: Vector3, haut: Vector3): Matrix4 => {
  const n = normale.clone().normalize(), x = haut.clone().cross(n).normalize()
  return new Matrix4().makeBasis(x, n.clone().cross(x), n).setPosition(c)
}
export const autre = (p: Vector3) => v(-p.x, p.y, p.z)
export const X = v(1, 0, 0), Y = v(0, 1, 0), Z = v(0, 0, 1)

/** Main sur une poignée qui suit un mouvement. */
export const tenir = (m: Matrix4, prise: Vector3, pouce: Vector3, dir: Vector3): Cote['main'] => ({ prise: point(m, prise), pouce: direction(m, pouce), dir: direction(m, dir) })
/** Pied à plat au sol. */
export const auSol = (x: number, z: number, ouverture = 0.14, y = 0): Cote['pied'] => ({ appui: v(x, y, z), dir: v(ouverture, 0, 1), dessus: v(0, 1, 0) })

/** Corps assis, jambes à l'équerre. Chaque machine précise les bras. */
export const assis = (y: number, penche = -0.1): Omit<Pose, 'main' | 'coude' | 'pied' | 'genou'> => ({ bassin: v(0, y, 0), penche, lombaires: 0, thorax: 0.02, cou: Math.min(0.12, -penche * 0.5 + 0.03), tete: 0.02 })

/** Corps debout, bassin à la hauteur `y`. */
export const debout = (y: number, z = 0, penche = 0.04): Omit<Pose, 'main' | 'coude' | 'pied' | 'genou'> => ({ bassin: v(0, y, z), penche, lombaires: 0, thorax: 0, cou: 0, tete: 0 })
/** Position d'un os du corps. */
export const os = (p: Pose, o: Os): Vector3 => new Vector3().setFromMatrixPosition(resoudre(p).os[o])
const repereSuivi = (g: Vector3, axe: Vector3, vers: Vector3) => plan(g, vers.clone().sub(g).projectOnPlane(axe.clone().normalize()), axe)

export interface OptionsCoussin {
  /** Endroit visé, à l'intérieur du corps : le coussin vient s'y poser depuis l'arrière de `vers`. */
  centre: Vector3
  /** Du coussin vers le corps. */
  vers: Vector3
  /** Sens de la longueur `h`. */
  haut: Vector3
  l: number
  h: number
  e?: number
  bombe?: number
  affine?: number
  /** De combien le corps s'enfonce, en mètres. */
  mou?: number
  reglage?: boolean
  /** Distance de départ de l'approche, si autre chose que la cible se trouve derrière. */
  recul?: number
}

/** Assemble une machine autour d'un corps en mouvement. Toutes les pièces se dessinent dans la position de départ. */
export class Montage {
  readonly fixe = new Piece()
  private readonly mobiles: { p: Piece; m: Mouvement; paire: boolean }[] = []
  private readonly cables: { c: Cable; attache: (t: number) => Vector3 }[] = []
  private laPile: Pile | null = null
  private readonly pieceP = new Piece()
  private readonly depart: Volume[]

  readonly pose: (t: number) => Pose

  constructor(pose: (t: number) => Pose) {
    this.pose = pose
    const s = resoudre(pose(0))
    this.depart = [...volumesCorps(s.os), ...volumesPieds(s.os)]
  }

  /** Nouvelle pièce mobile. */
  mobile(m: Mouvement): Piece { const p = new Piece(); this.mobiles.push({ p, m, paire: false }); return p }
  /** Pièce mobile et sa jumelle de l'autre côté. */
  paire(m: Mouvement): Piece { const p = new Piece(); this.mobiles.push({ p, m, paire: true }); return p }

  /** Avance depuis l'arrière jusqu'à toucher le corps. */
  private approcher(centre: Vector3, vers: Vector3, points: Vector3[], enfonce: number, recul = 0.45): number {
    const n = vers.clone().normalize()
    let s = -recul
    for (let i = 0; i < 60; i++) {
      let d = 0.2
      for (const p of points) d = Math.min(d, distanceCorps(this.depart, centre.x + p.x + n.x * s, centre.y + p.y + n.y * s, centre.z + p.z + n.z * s))
      if (d + enfonce < 0.0008) break
      s += Math.min(0.06, (d + enfonce) * 0.9)
      if (s > 0.45) break
    }
    return s
  }

  /** Pose un coussin contre le corps. Rend son repère (Z vers le corps) et le milieu de son dos. */
  coussin(p: Piece, o: OptionsCoussin): { M: Matrix4; dos: Vector3 } {
    const e = o.e ?? 0.07, bombe = o.bombe ?? 0.008, affine = o.affine ?? 1
    const N = o.vers.clone().normalize()
    const R = new Matrix4().makeBasis(o.haut.clone().cross(N).normalize(), N.clone().cross(o.haut.clone().cross(N)).normalize(), N)
    const pts: Vector3[] = []
    const r = e * 0.42
    for (let i = 0; i <= 8; i++) for (let j = 0; j <= 10; j++) {
      const x = (i / 4 - 1) * (o.l / 2), y = (j / 5 - 1) * (o.h / 2)
      const bord = Math.max(0, Math.abs(x) - (o.l / 2 - r), Math.abs(y) - (o.h / 2 - r))
      const z = e / 2 - r + Math.sqrt(Math.max(0, r * r - bord * bord)) + bombe * (1 - (2 * x / o.l) ** 2) * (1 - (2 * y / o.h) ** 4)
      pts.push(v(x * (1 + (affine - 1) * (y / o.h + 0.5)), y, z).applyMatrix4(R))
    }
    const c = o.centre.clone().addScaledVector(N, this.approcher(o.centre, N, pts, o.mou ?? 0.012, o.recul))
    const M = R.setPosition(c)
    const dessin = () => p.coussin(M, o.l, o.h, e, MOUSSE, { bombe, haut: affine })
    if (o.reglage) p.reglage(() => { dessin() }); else dessin()
    return { M, dos: v(0, 0, -e / 2 - 0.006).applyMatrix4(M) }
  }

  /** Pose un boudin de mousse contre le corps et rend son centre. */
  boudin(p: Piece, o: { centre: Vector3; vers: Vector3; axe: Vector3; rayon?: number; longueur?: number; reglage?: boolean; mou?: number; recul?: number }): Vector3 {
    const r = o.rayon ?? 0.055, L = o.longueur ?? 0.3, a = o.axe.clone().normalize()
    const pts = [-0.45, -0.3, -0.15, 0, 0.15, 0.3, 0.45].map((k) => a.clone().multiplyScalar(k * L))
    const c = o.centre.clone().addScaledVector(o.vers.clone().normalize(), this.approcher(o.centre, o.vers, pts, (o.mou ?? 0.012) - r, o.recul))
    const dessin = () => { p.boudin(c, a, r, L, MOUSSE, 28) }
    if (o.reglage) p.reglage(dessin); else dessin()
    for (const s of [1, -1]) p.cylindre(c.clone().addScaledVector(a, s * (L / 2 + 0.004)), a, r * 0.62, 0.008, CAPOT, 0.002, 20)
    p.barre([c.clone().addScaledVector(a, -L / 2 - 0.02), c.clone().addScaledVector(a, L / 2 + 0.02)], 0.0125, CHROME)
    return c
  }

  /** Tour à plaques. À appeler avant `tirer`. */
  tour(o: { x: number; z: number; plaques?: number; broche?: number; hauteur?: number }): Pile {
    this.laPile = { x: o.x, z: o.z, hauteur: o.hauteur ?? 1.67, plaques: o.plaques ?? 16, broche: o.broche ?? 6 }
    dessinerPile(this.fixe, this.pieceP, this.laPile)
    return this.laPile
  }

  /**
   * Câble d'un point mobile jusqu'à la pile. Il arrive sur une première poulie dans la direction `arrive`, repart dans la direction `sens`,
   * longe la machine à la hauteur de cette poulie, puis rejoint la tour par le bas, ou directement par le haut.
   */
  tirer(attache0: Vector3, m: Mouvement, o: { x: number; z: number; y?: number; sens?: Vector3; arrive?: Vector3; zc?: number; dx?: number; parLeHaut?: boolean; chape?: boolean; pile?: Pile }): void {
    const P = o.pile ?? this.laPile!, zc = o.zc ?? P.z - 0.09, px = P.x + (o.dx ?? 0)
    const centre = v(o.x, o.y ?? 0.13, o.z)
    const d = o.sens ?? v(0, 0, Math.sign(zc - o.z) || 1)
    const poulie: Poulie = { centre, rayon: 0.045, axe: (o.arrive ?? v(0, -1, 0)).clone().cross(d) }
    const attache = (t: number) => point(m(t), attache0)
    const s = sortie(poulie, d)
    const haut = o.parLeHaut ? s.y : P.hauteur - 0.1
    const suite = [s]
    // Vers le bas : le câble rejoint d'abord le ras du sol.
    const y = Math.abs(d.y) > 0.5 ? 0.1 : s.y
    if (y !== s.y) suite.push(v(s.x, y, s.z))
    const fond = Math.abs(d.x) > 0.5 ? s.z : zc
    if (Math.abs(fond - s.z) > 0.09) suite.push(v(s.x, y, fond))
    suite.push(v(px, y, fond))
    if (!o.parLeHaut) suite.push(v(px, haut, fond))
    if (Math.abs(fond - P.z) > 0.01) suite.push(v(px, haut, P.z))
    // Un sommet confondu avec le précédent, ou aligné, ne porte pas de poulie.
    const bas = v(px, teteRepos(P), P.z)
    for (let i = suite.length - 1; i > 0; i--) if (suite[i]!.distanceTo(suite[i - 1]!) < 0.02) suite.splice(i === suite.length - 1 ? i - 1 : i, 1)
    for (let i = suite.length - 2; i > 0; i--) if (suite[i]!.clone().sub(suite[i - 1]!).angleTo((suite[i + 1] ?? bas).clone().sub(suite[i]!)) < 0.02) suite.splice(i, 1)
    const c = new Cable(poulie, suite, teteRepos(P), attache(0), 0.038)
    c.dessinerPoulies(this.fixe)
    if (o.chape !== false && centre.y < 0.3) for (const k of [-1, 1]) {
      const cote = poulie.axe.clone().normalize().multiplyScalar(k * 0.021)
      if (Math.abs(cote.y) > 0.01) { if (k < 0) this.fixe.barre([centre.clone(), centre.clone().setY(0.04)], 0.009, CHROME); continue }
      this.fixe.tube([centre.clone().add(cote).add(v(0, 0.02, 0)), centre.clone().add(cote).setY(0.03)], CHASSIS, { l: 0.008, h: 0.05, haut: d })
    }
    this.cables.push({ c, attache })
  }
  /** Les deux câbles d'une paire de bras. Le second court juste à côté du premier. */
  tirerPaire(attache0: Vector3, m: Mouvement, o: Parameters<Montage['tirer']>[2]): void {
    this.tirer(attache0, m, { ...o, dx: -0.022 })
    this.tirer(autre(attache0), (t) => enMiroir(m(t)), { ...o, x: -o.x, dx: 0.022, zc: (o.zc ?? this.laPile!.z - 0.09) - 0.026 })
  }

  /** Poignée souple tenue en `g(t)`, dont la sangle se tourne vers la poulie. Rend son mouvement et le point d'attache du câble au départ. */
  etrier(g: (t: number) => Vector3, axe: (t: number) => Vector3, poulie: Vector3, longueur = 0.12): { p: Piece; m: Mouvement; attache: Vector3 } {
    const M0 = repereSuivi(g(0), axe(0), poulie), inverse = M0.clone().invert()
    const m: Mouvement = (t) => repereSuivi(g(t), axe(t), poulie).multiply(inverse)
    const p = this.mobile(m), en = (y: number, z: number) => v(0, y, z).applyMatrix4(M0), k = longueur / 2 + 0.012
    p.poignee(en(0, 0), axe(0), longueur)
    p.barre([en(-k, 0), en(-k, 0.03), en(-0.012, 0.13), en(0.012, 0.13), en(k, 0.03), en(k, 0)], 0.007, CAPOT, 0.02, 8)
    p.barre([en(-k, 0), en(k, 0)], 0.009, CHROME)
    p.cylindre(en(0, 0.135), axe(0), 0.013, 0.03, CHROME, 0.003, 14)
    p.barre([en(0, 0.14), en(0, 0.175)], 0.007, CHROME)
    return { p, m, attache: en(0, 0.17) }
  }

  /** Râtelier de disques sur un montant du châssis. */
  reserve(base: Vector3, axe: Vector3, rayons: number[] = [0.225]): void {
    this.fixe.porteDisques(base, axe, rayons, 0.16)
  }

  /** Longeron ou traverse au sol, avec ses bouchons et ses patins. */
  longeron(a: [number, number], b: [number, number], patins = true, l = 0.07): void {
    const A = v(a[0], 0.034, a[1]), B = v(b[0], 0.034, b[1])
    this.fixe.tube([A, B], CHASSIS, { l, h: 0.05, bouts: true })
    if (!patins) return
    const u = B.clone().sub(A).normalize().multiplyScalar(0.06)
    this.fixe.patin(A.x + u.x, A.z + u.z)
    this.fixe.patin(B.x - u.x, B.z - u.z)
  }

  /** Montant de siège télescopique : fourreau, tube chromé, molette et levier de réglage. */
  colonne(x: number, z: number, haut: number, reglage = true): void {
    const y = Math.max(0.12, haut - 0.12)
    this.fixe.tube([v(x, 0.05, z), v(x, y, z)], CHASSIS, { l: 0.075, h: 0.075, haut: Z })
    this.fixe.cylindre(v(x, y + 0.004, z), Y, 0.045, 0.016, CAPOT, 0.004, 24)
    this.fixe.barre([v(x, y - 0.02, z), v(x, haut, z)], 0.024, CHROME, 0, 18)
    this.fixe.bloc(new Matrix4().setPosition(x, 0.064, z), 0.13, 0.01, 0.13, 0.004, CHASSIS)
    for (const i of [-1, 1]) for (const j of [-1, 1]) this.fixe.boulon(v(x + i * 0.05, 0.069, z + j * 0.05), Y, 0.007)
    if (reglage) this.fixe.molette(v(x + 0.0375, y - 0.05, z), X)
  }

  /** Bras coudé avec poignée : `points` vont du pivot à la poignée. */
  levier(p: Piece, points: Vector3[], o: { l?: number; h?: number; conge?: number; haut?: Vector3 } = {}): void {
    p.tube(points, CHASSIS, { l: o.l ?? 0.036, h: o.h ?? 0.062, conge: o.conge ?? 0.12, haut: o.haut ?? Z, bouts: true })
  }

  /** Poignée tenue par la main au point `c`, avec son axe chromé jusqu'à `jusqua`. */
  prise(p: Piece, c: Vector3, axe: Vector3, jusqua?: Vector3[], longueur = 0.14): void {
    const a = axe.clone().normalize()
    p.poignee(c, a, longueur)
    if (jusqua) p.barre([c.clone().addScaledVector(a, -longueur * 0.45), c.clone().addScaledVector(a, longueur * 0.45), ...jusqua], 0.0125, CHROME, 0.035, 14)
  }

  /** Plateau antidérapant : `M` place le milieu de sa face, Z sort vers le pied. */
  plateau(p: Piece, M: Matrix4, l: number, h: number, stries = 9): void {
    const en = (x: number, y: number, z: number) => new Matrix4().makeTranslation(x, y, z).premultiply(M)
    p.bloc(en(0, 0, -0.009), l, h, 0.018, 0.008, CAOUTCHOUC, undefined, 3, 2)
    for (let i = 0; i < stries; i++) p.plaque(en(0, (i / (stries - 1) - 0.5) * (h - 0.05), 0.0004), l - 0.05, 0.007, 0.0016, 0.0005, CAPOT)
    p.bloc(en(0, 0, -0.026), l - 0.04, h - 0.04, 0.018, 0.006, CHASSIS, undefined, 2, 1)
  }

  /** Assise sous le bassin, posée au contact, sur sa colonne. */
  siege(o: { l?: number; h?: number; z?: number; reglage?: boolean; colonne?: boolean; affine?: number; incline?: number } = {}): { M: Matrix4; dos: Vector3 } {
    const b = this.pose(0).bassin
    const i = o.incline ?? 0.03
    const r = this.coussin(this.fixe, { centre: v(0, b.y - 0.02, b.z + (o.z ?? 0.1)), vers: v(0, Math.cos(i), -Math.sin(i)), haut: v(0, Math.sin(i), Math.cos(i)), l: o.l ?? 0.4, h: o.h ?? 0.42, affine: o.affine ?? 0.86, reglage: o.reglage ?? true, bombe: 0.006, recul: 0.16 })
    if (o.colonne !== false) this.colonne(0, r.dos.z, r.dos.y, o.reglage ?? true)
    this.fixe.bloc(new Matrix4().setPosition(0, r.dos.y - 0.004, r.dos.z), 0.2, 0.012, 0.22, 0.004, CAPOT)
    return r
  }

  /** Dossier contre le dos, de `bas` à `haut` mètres au-dessus des hanches. */
  dossier(o: { bas?: number; haut?: number; l?: number; reglage?: boolean; affine?: number } = {}): { M: Matrix4; dos: Vector3 } {
    const p = this.pose(0), R = new Matrix4().makeRotationX(p.penche)
    const bas = o.bas ?? 0.06, haut = o.haut ?? 0.72
    return this.coussin(this.fixe, { centre: v(0, (bas + haut) / 2, -0.03).applyMatrix4(R).add(p.bassin), vers: v(0, 0, 1).applyMatrix4(R), haut: v(0, 1, 0).applyMatrix4(R), l: o.l ?? 0.31, h: haut - bas, affine: o.affine ?? 0.74, reglage: o.reglage ?? false })
  }

  /** Mât cintré qui porte le dossier, avec ses deux platines. */
  mat(d: { M: Matrix4; dos: Vector3 }, zPied: number, o: { haut?: number; recul?: number } = {}): void {
    const n = v(0, 0, 1).transformDirection(d.M), u = v(0, 1, 0).transformDirection(d.M)
    const en = (k: number) => d.dos.clone().addScaledVector(u, k).addScaledVector(n, -(o.recul ?? 0.05))
    this.fixe.tube([v(0, 0.05, zPied), en(-0.26), en(o.haut ?? 0.24)], CHASSIS, { l: 0.065, h: 0.085, conge: 0.22, haut: Z, bouts: true })
    for (const k of [-0.16, 0.16]) this.fixe.bloc(d.M.clone().setPosition(d.dos.clone().addScaledVector(u, k).addScaledVector(n, -0.004)), 0.17, 0.06, 0.014, 0.004, CAPOT)
  }

  modele(o: { liaison?: number; reglages?: string[]; azimut: number; azimutVisage?: number; mainsLibres?: boolean; piedsLibres?: boolean; cycle?: number }): Modele {
    const mob = this.mobiles.flatMap(({ p, m, paire }) => (paire ? [{ p, m }, { p: p.miroir(), m: (t: number) => enMiroir(m(t)) }] : [{ p, m }]))
    const P = this.laPile
    const { pose, cables } = this
    return {
      fixe: this.fixe,
      mobiles: [...mob.map((x) => x.p), ...(P ? [this.pieceP] : [])],
      liaison: o.liaison ?? 0.5,
      reglages: o.reglages ?? [],
      azimut: o.azimut,
      ...(o.azimutVisage === undefined ? {} : { azimutVisage: o.azimutVisage }),
      charge: P ? 'pile' : 'autre',
      ...(o.cycle ? { cycle: o.cycle } : {}),
      mainsLibres: o.mainsLibres ?? false,
      piedsLibres: o.piedsLibres ?? false,
      contacts: (t) => {
        const p = pose(t)
        return { main: p.main.prise.clone(), pied: p.pied.appui.clone(), ...(p.droite?.main ? { mainD: p.droite.main.prise.clone() } : {}), ...(p.droite?.pied ? { piedD: p.droite.pied.appui.clone() } : {}) }
      },
      poser(t) {
        const levee = P ? cables[0]!.c.hauteur(cables[0]!.attache(t)) - teteRepos(P) : 0
        return {
          mobiles: [...mob.map((x) => x.m(t)), ...(P ? [new Matrix4().setPosition(0, levee, 0)] : [])],
          cables: cables.map((x) => x.c.points(x.attache(t))),
          levee,
          pose: pose(t),
        }
      },
    }
  }
}

export { enMiroir, CAOUTCHOUC, CAPOT, CHASSIS, CHROME, MOUSSE, REGLAGE, Matrix4, melange, repere, v, Vector3 }
export type { Modele, Piece, Pose }
