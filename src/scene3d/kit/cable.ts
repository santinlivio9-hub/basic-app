import { BufferAttribute, BufferGeometry, Color, Vector3 } from 'three'
import { CABLE, CAPOT, CHROME } from './matieres.ts'
import { arrondir, type Piece, v } from './piece.ts'

export interface Poulie {
  centre: Vector3
  rayon: number
  axe: Vector3
}

/** Points d'un arc autour de `c`, de `a` vers `b`, dans le sens direct autour de `n`. */
function arc(c: Vector3, n: Vector3, a: Vector3, b: Vector3, pas: number): { points: Vector3[]; longueur: number } {
  const u = a.clone().sub(c)
  const w = n.clone().cross(u)
  const d = b.clone().sub(c)
  let angle = Math.atan2(d.dot(w), d.dot(u))
  if (angle < -1e-6) angle += Math.PI * 2
  const points = Array.from({ length: pas + 1 }, (_, i) => { const f = (angle * i) / pas; return c.clone().addScaledVector(u, Math.cos(f)).addScaledVector(w, Math.sin(f)) })
  return { points, longueur: u.length() * angle }
}

/** Point où un brin venu de `a` touche la poulie, s'il l'enroule ensuite dans le sens direct autour de l'axe. */
export function tangence(a: Vector3, p: Poulie): Vector3 {
  const n = p.axe.clone().normalize()
  // Un brin légèrement de biais touche quand même la gorge, dans le plan de la poulie.
  const d = a.clone().sub(p.centre).addScaledVector(n, -a.clone().sub(p.centre).dot(n))
  const L = d.length()
  const e = d.divideScalar(L)
  const f = n.clone().cross(e)
  const cos = p.rayon / L
  return p.centre.clone().addScaledVector(e, p.rayon * cos).addScaledVector(f, p.rayon * Math.sqrt(1 - cos * cos))
}

/** Point de la poulie où le câble la quitte dans la direction `d`. */
export const sortie = (p: Poulie, d: Vector3): Vector3 => d.clone().normalize().cross(p.axe.clone().normalize()).multiplyScalar(p.rayon).add(p.centre)

/**
 * Câble inextensible : un bout suit le levier, passe sur une première poulie, puis sur les poulies de renvoi fixes,
 * et finit à la verticale sur la tête de pile. La hauteur de la pile se déduit de la longueur, jamais l'inverse.
 */
export class Cable {
  private readonly fixe: { p: Vector3; t: Vector3 }[]
  private readonly longueurFixe: number
  private readonly longueur: number
  private readonly premiere: Poulie
  /** Hauteur du dernier angle de la ligne brisée, au-dessus de la pile. */
  private readonly sommet: number
  readonly renvois: Poulie[] = []

  /**
   * @param premiere poulie qui reçoit le brin mobile
   * @param suite sommets de la ligne brisée après la première poulie : le premier est sur sa sortie, le dernier au-dessus de la pile
   * @param basRepos hauteur de la tête de pile au repos
   */
  constructor(premiere: Poulie, suite: Vector3[], basRepos: number, attacheRepos: Vector3, rayon = 0.045) {
    this.premiere = premiere
    const fin = suite.at(-1)!
    this.sommet = fin.y
    // Le brin descendant est ajouté pour arrondir le dernier renvoi.
    const ligne = arrondir([...suite, v(fin.x, basRepos, fin.z)], rayon, 7)
    this.fixe = ligne.slice(0, -1)
    this.longueurFixe = 0
    for (let i = 1; i < suite.length; i++) {
      const u = suite[i]!.clone().sub(suite[i - 1]!).normalize()
      const w = (suite[i + 1] ?? v(fin.x, basRepos, fin.z)).clone().sub(suite[i]!).normalize()
      const angle = Math.acos(Math.min(1, Math.max(-1, u.dot(w))))
      this.longueurFixe += suite[i]!.distanceTo(suite[i - 1]!) - 2 * rayon * Math.tan(angle / 2) + rayon * angle
      const vers = w.clone().addScaledVector(u, -w.dot(u)).normalize()
      this.renvois.push({ centre: suite[i]!.clone().addScaledVector(u, -rayon * Math.tan(angle / 2)).addScaledVector(vers, rayon), rayon, axe: u.clone().cross(w).normalize() })
    }
    this.longueur = this.mobile(attacheRepos).longueur + this.longueurFixe + (fin.y - basRepos)
  }

  private mobile(attache: Vector3) {
    const t = tangence(attache, this.premiere)
    const a = arc(this.premiere.centre, this.premiere.axe.clone().normalize(), t, this.fixe[0]!.p, 14)
    return { points: [attache.clone(), ...a.points], longueur: attache.distanceTo(t) + a.longueur }
  }

  /** Hauteur de la tête de pile pour cette position du levier. */
  hauteur(attache: Vector3): number {
    return this.sommet - (this.longueur - this.longueurFixe - this.mobile(attache).longueur)
  }

  points(attache: Vector3): Vector3[] {
    const fin = this.fixe.at(-1)!.p
    return [...this.mobile(attache).points, ...this.fixe.slice(1).map((x) => x.p), v(fin.x, this.hauteur(attache), fin.z)]
  }

  /** Poulies dessinées là où le câble s'enroule. */
  dessinerPoulies(p: Piece): void {
    for (const q of [this.premiere, ...this.renvois]) dessinerPoulie(p, q)
  }
}

export function dessinerPoulie(p: Piece, { centre, rayon, axe }: Poulie): void {
  const g = rayon - 0.004
  p.revolution(centre, axe, [[0.014, -0.007], [g * 0.62, -0.007], [g * 0.7, -0.011], [g + 0.01, -0.011], [g + 0.012, -0.009], [g + 0.001, -0.003], [g, 0], [g + 0.001, 0.003], [g + 0.012, 0.009], [g + 0.01, 0.011], [g * 0.7, 0.011], [g * 0.62, 0.007], [0.014, 0.007]], CAPOT, 28)
  p.cylindre(centre, axe, 0.015, 0.028, CHROME, 0.002, 14)
  for (const s of [1, -1]) p.boulon(centre.clone().addScaledVector(axe.clone().normalize(), s * 0.014), axe.clone().multiplyScalar(s), 0.0075)
}

const COTES = 6
const RAYON = 0.0042

/** Tous les câbles d'une machine dans une seule géométrie, réécrite à chaque image. */
export class MaillageCables {
  readonly geometrie = new BufferGeometry()
  private readonly pos: Float32Array
  private readonly nor: Float32Array

  constructor(chemins: Vector3[][]) {
    const n = chemins.reduce((s, c) => s + c.length, 0) * COTES
    this.pos = new Float32Array(n * 3)
    this.nor = new Float32Array(n * 3)
    const coul = new Float32Array(n * 3), mat = new Float32Array(n * 2), idx: number[] = []
    const c = new Color(CABLE.couleur)
    for (let i = 0; i < n; i++) { coul.set([c.r, c.g, c.b], i * 3); mat.set([CABLE.rugosite, CABLE.metal], i * 2) }
    let base = 0
    for (const ch of chemins) {
      for (let k = 0; k + 1 < ch.length; k++) for (let i = 0; i < COTES; i++) {
        const a = base + k * COTES + i, b = base + k * COTES + ((i + 1) % COTES)
        idx.push(a, b, b + COTES, a, b + COTES, a + COTES)
      }
      base += ch.length * COTES
    }
    this.geometrie.setAttribute('position', new BufferAttribute(this.pos, 3))
    this.geometrie.setAttribute('normal', new BufferAttribute(this.nor, 3))
    this.geometrie.setAttribute('color', new BufferAttribute(coul, 3))
    this.geometrie.setAttribute('matiere', new BufferAttribute(mat, 2))
    this.geometrie.setAttribute('regle', new BufferAttribute(new Float32Array(n), 1))
    this.geometrie.setIndex(idx)
    this.poser(chemins)
  }

  poser(chemins: Vector3[][]): void {
    let o = 0
    const T = v(0, 0, 0), X = v(0, 0, 0), Z = v(0, 0, 0)
    for (const ch of chemins) {
      Z.set(0.31, 0.17, 0.93)
      ch.forEach((p, k) => {
        T.copy(ch[Math.min(k + 1, ch.length - 1)]!).sub(ch[Math.max(k - 1, 0)]!).normalize()
        Z.addScaledVector(T, -Z.dot(T)).normalize()
        X.copy(T).cross(Z)
        for (let i = 0; i < COTES; i++, o += 3) {
          const a = (i / COTES) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a)
          for (let j = 0; j < 3; j++) {
            const n = X.getComponent(j) * c + Z.getComponent(j) * s
            this.nor[o + j] = n
            this.pos[o + j] = p.getComponent(j) + n * RAYON
          }
        }
      })
    }
    this.geometrie.attributes.position!.needsUpdate = true
    this.geometrie.attributes.normal!.needsUpdate = true
  }
}
