import { BufferAttribute, BufferGeometry, Color, Matrix4, Vector3 } from 'three'
import { CAOUTCHOUC, CAPOT, CHASSIS, CHROME, FONTE, type Matiere, REGLAGE } from './matieres.ts'

export const v = (x: number, y: number, z: number) => new Vector3(x, y, z)

/** Repère dont Y suit `y` et dont Z est au plus près de `z`. */
export function repere(origine: Vector3, y: Vector3, z: Vector3): Matrix4 {
  const Y = y.clone().normalize()
  const X = Y.clone().cross(z)
  if (X.lengthSq() < 1e-10) X.copy(Y).cross(Math.abs(Y.x) < 0.9 ? v(1, 0, 0) : v(0, 0, 1))
  X.normalize()
  return new Matrix4().makeBasis(X, Y, X.clone().cross(Y)).setPosition(origine)
}

/** Section d'un tube : points et normales dans le plan (x, z), dans le sens direct. */
type Section = { x: number; z: number; nx: number; nz: number }[]

function rectangleArrondi(l: number, h: number, r: number): Section {
  const s: Section = []
  const n = 4
  for (let c = 0; c < 4; c++) {
    const cx = (c === 0 || c === 3 ? 1 : -1) * (l / 2 - r)
    const cz = (c < 2 ? 1 : -1) * (h / 2 - r)
    for (let i = 0; i <= n; i++) {
      const a = ((c + i / n) * Math.PI) / 2
      s.push({ x: cx + r * Math.cos(a), z: cz + r * Math.sin(a), nx: Math.cos(a), nz: Math.sin(a) })
    }
  }
  return s
}
const rond = (r: number, n = 12): Section => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return { x: r * Math.cos(a), z: r * Math.sin(a), nx: Math.cos(a), nz: Math.sin(a) } })

/** Remplace chaque angle d'une ligne brisée par un arc tangent. Rend les points et la tangente en chacun. */
export function arrondir(points: Vector3[], rayon: number, pas = 8): { p: Vector3; t: Vector3 }[] {
  const s: { p: Vector3; t: Vector3 }[] = []
  points.forEach((p, i) => {
    const a = points[i - 1]
    const b = points[i + 1]
    if (!a || !b) return void s.push({ p: p.clone(), t: (a ? p.clone().sub(a) : b!.clone().sub(p)).normalize() })
    const u = p.clone().sub(a).normalize()
    const w = b.clone().sub(p).normalize()
    const angle = Math.acos(Math.min(1, Math.max(-1, u.dot(w))))
    if (angle < 0.01 || rayon <= 0) return void s.push({ p: p.clone(), t: u.clone().add(w).normalize() })
    const recul = Math.min(rayon * Math.tan(angle / 2), p.distanceTo(a) * 0.49, p.distanceTo(b) * 0.49)
    const r = recul / Math.tan(angle / 2)
    const depart = p.clone().addScaledVector(u, -recul)
    const versCentre = w.clone().addScaledVector(u, -w.dot(u)).normalize()
    const centre = depart.clone().addScaledVector(versCentre, r)
    for (let k = 0; k <= pas; k++) {
      const f = (angle * k) / pas
      s.push({ p: centre.clone().addScaledVector(versCentre, -r * Math.cos(f)).addScaledVector(u, r * Math.sin(f)), t: u.clone().multiplyScalar(Math.cos(f)).addScaledVector(versCentre, Math.sin(f)) })
    }
  })
  return s
}

/** Une pièce rigide : on y accumule des formes, elle sort en une seule géométrie. */
export class Piece {
  private pos: number[] = []
  private nor: number[] = []
  private coul: number[] = []
  private mat: number[] = []
  private reg: number[] = []
  private idx: number[] = []
  /** Vrai pendant l'ajout des pièces à régler : elles sont surlignées par le bouton « Réglages ». */
  private aRegler = 0

  get triangles(): number { return this.idx.length / 3 }

  reglage(f: () => void): this {
    this.aRegler = 1
    f()
    this.aRegler = 0
    return this
  }

  private sommet(p: Vector3, n: Vector3, m: Matiere, c: Color): number {
    this.pos.push(p.x, p.y, p.z)
    this.nor.push(n.x, n.y, n.z)
    this.coul.push(c.r, c.g, c.b)
    this.mat.push(m.rugosite, m.metal)
    this.reg.push(this.aRegler)
    return this.pos.length / 3 - 1
  }

  /** Balaye une section le long d'une ligne brisée aux angles arrondis. `haut` oriente la hauteur de la section. */
  private balayer(points: Vector3[], section: Section, conge: number, haut: Vector3, m: Matiere): this {
    const c = new Color(m.couleur)
    const chemin = arrondir(points, conge)
    const n = section.length
    let Z = haut.clone()
    const anneaux: number[] = []
    const reperes: { X: Vector3; Z: Vector3 }[] = []
    chemin.forEach(({ p, t }) => {
      // Transport du repère : la section ne vrille pas dans les cintrages.
      Z = Z.clone().addScaledVector(t, -Z.dot(t))
      if (Z.lengthSq() < 1e-8) Z = Math.abs(t.y) < 0.9 ? v(0, 1, 0) : v(0, 0, 1)
      Z.addScaledVector(t, -Z.dot(t)).normalize()
      const X = t.clone().cross(Z).normalize()
      reperes.push({ X, Z })
      anneaux.push(this.pos.length / 3)
      for (const s of section) this.sommet(p.clone().addScaledVector(X, s.x).addScaledVector(Z, s.z), v(0, 0, 0).addScaledVector(X, s.nx).addScaledVector(Z, s.nz), m, c)
    })
    for (let k = 0; k + 1 < anneaux.length; k++) for (let i = 0; i < n; i++) {
      const a = anneaux[k]! + i, b = anneaux[k]! + ((i + 1) % n), d = anneaux[k + 1]! + i, e = anneaux[k + 1]! + ((i + 1) % n)
      this.idx.push(a, b, e, a, e, d)
    }
    for (const bout of [0, chemin.length - 1]) {
      const { p, t } = chemin[bout]!
      const { X, Z: z } = reperes[bout]!
      const N = t.clone().multiplyScalar(bout ? 1 : -1)
      const base = this.pos.length / 3
      for (const s of section) this.sommet(p.clone().addScaledVector(X, s.x).addScaledVector(z, s.z), N, m, c)
      for (let i = 1; i + 1 < n; i++) this.idx.push(base, ...(bout ? [base + i, base + i + 1] : [base + i + 1, base + i]))
    }
    return this
  }

  /** Tube à section rectangulaire arrondie, `l` de large et `h` de haut. */
  tube(points: Vector3[], m: Matiere, o: { l?: number; h?: number; r?: number; conge?: number; haut?: Vector3; /** Bouchons noirs aux deux bouts. */ bouts?: boolean } = {}): this {
    const l = o.l ?? 0.05, h = o.h ?? 0.08
    if (o.bouts) for (const [a, b] of [[points[0]!, points[1]!], [points.at(-1)!, points.at(-2)!]] as const) {
      const d = a.clone().sub(b).normalize()
      this.balayer([a.clone().addScaledVector(d, -0.004), a.clone().addScaledVector(d, 0.007)], rectangleArrondi(l + 0.004, h + 0.004, Math.min(l, h) * 0.38), 0, o.haut ?? v(0, 1, 0), CAPOT)
    }
    return this.balayer(points, rectangleArrondi(l, h, o.r ?? Math.min(l, h) * 0.38), o.conge ?? 0.12, o.haut ?? v(0, 1, 0), m)
  }

  barre(points: Vector3[], rayon: number, m: Matiere, conge = 0.05, faces = 12): this {
    return this.balayer(points, rond(rayon, faces), conge, v(0, 0.02, 1), m)
  }

  /** Solide de révolution : `profil` donne (rayon, position le long de l'axe). */
  revolution(centre: Vector3, axe: Vector3, profil: [r: number, y: number][], m: Matiere, faces = 24): this {
    const c = new Color(m.couleur)
    const M = repere(centre, axe, Math.abs(axe.z) < 0.9 * axe.length() ? v(0, 0, 1) : v(1, 0, 0))
    const X = v(0, 0, 0), Y = v(0, 0, 0), Z = v(0, 0, 0)
    M.extractBasis(X, Y, Z)
    for (let k = 0; k + 1 < profil.length; k++) {
      const [r0, y0] = profil[k]!, [r1, y1] = profil[k + 1]!
      const L = Math.hypot(r1 - r0, y1 - y0)
      if (L < 1e-9) continue
      const nr = (y1 - y0) / L, ny = -(r1 - r0) / L
      const base = this.pos.length / 3
      for (let i = 0; i <= faces; i++) {
        const a = (i / faces) * Math.PI * 2
        const R = X.clone().multiplyScalar(Math.cos(a)).addScaledVector(Z, Math.sin(a))
        const N = R.clone().multiplyScalar(nr).addScaledVector(Y, ny)
        this.sommet(centre.clone().addScaledVector(R, r0).addScaledVector(Y, y0), N, m, c)
        this.sommet(centre.clone().addScaledVector(R, r1).addScaledVector(Y, y1), N, m, c)
      }
      for (let i = 0; i < faces; i++) {
        const a = base + i * 2
        if (r0 > 1e-6) this.idx.push(a, a + 1, a + 2)
        if (r1 > 1e-6) this.idx.push(a + 1, a + 3, a + 2)
      }
    }
    return this
  }

  /** Cylindre aux arêtes adoucies, centré. */
  cylindre(centre: Vector3, axe: Vector3, rayon: number, longueur: number, m: Matiere, chanfrein = 0.003, faces = 20): this {
    const h = longueur / 2, c = Math.min(chanfrein, h, rayon)
    return this.revolution(centre, axe, [[0, -h], [rayon - c, -h], [rayon, -h + c], [rayon, h - c], [rayon - c, h], [0, h]], m, faces)
  }

  /** Boudin de mousse ou poignée : cylindre aux bouts bombés. */
  boudin(centre: Vector3, axe: Vector3, rayon: number, longueur: number, m: Matiere, faces = 24): this {
    const h = longueur / 2, e = Math.min(rayon * 0.45, h)
    const p: [number, number][] = [[0, -h]]
    for (let i = 0; i <= 3; i++) { const a = (i / 3) * (Math.PI / 2); p.push([rayon - e + e * Math.sin(a), -h + e - e * Math.cos(a)]) }
    for (let i = 0; i <= 3; i++) { const a = (i / 3) * (Math.PI / 2); p.push([rayon - e + e * Math.cos(a), h - e + e * Math.sin(a)]) }
    p.push([0, h])
    return this.revolution(centre, axe, p, m, faces)
  }

  /** Bloc aux arêtes arrondies, `M` place son centre. `forme` peut bomber ou affiner le volume. */
  bloc(M: Matrix4, l: number, h: number, e: number, r: number, m: Matiere, forme?: (p: Vector3) => void, coins = 2, milieu = 1): this {
    const c = new Color(m.couleur)
    const D = [l / 2, h / 2, e / 2] as const
    const R = Math.min(r, ...D)
    const noeuds = (d: number) => {
      const s: number[] = []
      for (let i = 0; i <= coins; i++) s.push(-d + R - R * Math.cos(((i / coins) * Math.PI) / 2))
      if (d - R > 1e-4) for (let i = 1; i <= milieu; i++) s.push(-(d - R) + (2 * (d - R) * i) / milieu)
      for (let i = 1; i <= coins; i++) s.push(d - R + R * Math.sin(((i / coins) * Math.PI) / 2))
      return s
    }
    const N3 = M.clone().setPosition(0, 0, 0)
    for (const axe of [0, 1, 2] as const) for (const sens of [1, -1]) {
      const a = ((axe + 1) % 3) as 0 | 1 | 2, b = ((axe + 2) % 3) as 0 | 1 | 2
      const na = noeuds(D[a]), nb = noeuds(D[b])
      const base = this.pos.length / 3
      for (const pa of na) for (const pb of nb) {
        const p = v(0, 0, 0)
        p.setComponent(axe, sens * D[axe]).setComponent(a, pa).setComponent(b, pb)
        const dedans = v(Math.max(-D[0] + R, Math.min(D[0] - R, p.x)), Math.max(-D[1] + R, Math.min(D[1] - R, p.y)), Math.max(-D[2] + R, Math.min(D[2] - R, p.z)))
        const n = p.clone().sub(dedans).normalize()
        const q = dedans.addScaledVector(n, R)
        forme?.(q)
        this.sommet(q.applyMatrix4(M), n.applyMatrix4(N3).normalize(), m, c)
      }
      for (let i = 0; i + 1 < na.length; i++) for (let j = 0; j + 1 < nb.length; j++) {
        const s = base + i * nb.length + j, t = s + nb.length
        if (sens > 0) this.idx.push(s, t, t + 1, s, t + 1, s + 1)
        else this.idx.push(s, t + 1, t, s, s + 1, t + 1)
      }
    }
    return this
  }

  /** Bloc économe pour les pièces répétées : arêtes horizontales chanfreinées, 28 triangles. */
  plaque(M: Matrix4, l: number, h: number, e: number, c: number, m: Matiere): this {
    const X = v(0, 0, 0), Y = v(0, 0, 0), Z = v(0, 0, 0), O = new Vector3().setFromMatrixPosition(M)
    M.extractBasis(X, Y, Z)
    const coul = new Color(m.couleur)
    const at = (x: number, y: number, z: number) => O.clone().addScaledVector(X, x).addScaledVector(Y, y).addScaledVector(Z, z)
    const face = (p: Vector3[]) => {
      const n = p[1]!.clone().sub(p[0]!).cross(p[2]!.clone().sub(p[0]!)).normalize()
      const b = p.map((q) => this.sommet(q, n, m, coul))
      this.idx.push(b[0]!, b[1]!, b[2]!, b[0]!, b[2]!, b[3]!)
    }
    const a = l / 2, d = e / 2, k = h / 2
    const tour = (r: number, y: number) => [at(-a + r, y, d - r), at(a - r, y, d - r), at(a - r, y, -d + r), at(-a + r, y, -d + r)]
    const etages = [tour(c, -k), tour(0, -k + c), tour(0, k - c), tour(c, k)]
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) face([etages[i]![j]!, etages[i]![(j + 1) % 4]!, etages[i + 1]![(j + 1) % 4]!, etages[i + 1]![j]!])
    face(etages[3]!)
    face([...etages[0]!].reverse())
    return this
  }

  /** Coussin rembourré : bombé au milieu de la face +Z, un peu affiné vers le haut si `haut` < 1. */
  coussin(M: Matrix4, l: number, h: number, e: number, m: Matiere, o: { bombe?: number; haut?: number } = {}): this {
    const bombe = o.bombe ?? 0.012, haut = o.haut ?? 1
    const forme = (p: Vector3) => {
      const f = (1 - Math.min(1, (2 * p.x / l) ** 2)) * (1 - Math.min(1, (2 * p.y / h) ** 4))
      p.z += p.z > 0 ? bombe * f : 0
      p.x *= 1 + (haut - 1) * (p.y / h + 0.5)
      return p
    }
    // Coque arrière et passepoil orange, au joint entre la housse et la coque.
    const place = new Matrix4().makeTranslation(0, 0, -e * 0.5 + 0.001).premultiply(M)
    this.bloc(place, l * 0.93, h * 0.95, 0.018, 0.008, CAPOT, forme, 2, 2)
    const r = e * 0.5, tour: Vector3[] = []
    for (let c = 0; c < 4; c++) for (let i = 0; i <= 4; i++) {
      const a = ((c + i / 4) * Math.PI) / 2
      tour.push(v((c === 0 || c === 3 ? 1 : -1) * (l / 2 - r) + r * Math.cos(a), (c < 2 ? 1 : -1) * (h / 2 - r) + r * Math.sin(a), -e * 0.16))
    }
    tour.push(tour[0]!.clone())
    this.balayer(tour.map((p) => { const z = p.z; forme(p); p.z = z; return p.applyMatrix4(M) }), rond(0.0034, 6), 0, v(0, 0, 1).transformDirection(M), CHASSIS)
    return this.bloc(M, l, h, e, e * 0.42, m, forme, 4, 7)
  }

  /** Vis à tête hexagonale sur sa rondelle. `axe` sort de la pièce. */
  boulon(centre: Vector3, axe: Vector3, r = 0.009): this {
    const a = axe.clone().normalize()
    this.revolution(centre, a, [[r * 1.5, -0.001], [r * 1.5, 0.0015], [r, 0.0015]], CHROME, 12)
    return this.revolution(centre, a, [[r, 0.0015], [r, r * 0.8], [r * 0.82, r], [0, r]], CHROME, 6)
  }

  /** Platine soudée ou boulonnée : `M` place son centre, Z sort vers l'extérieur. */
  platine(M: Matrix4, l: number, h: number, m: Matiere = CHASSIS, vis = 4): this {
    this.bloc(M, l, h, 0.01, 0.004, m, undefined, 2, 1)
    const z = v(0, 0, 1).transformDirection(M)
    const pts = vis === 4 ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [[0, 1], [0, -1]]
    for (const [x, y] of pts) this.boulon(v(x! * (l / 2 - 0.014), y! * (h / 2 - 0.014), 0.005).applyMatrix4(M), z, 0.0065)
    return this
  }

  /** Palier de pivot : carter, bague chromée, couvercle vissé de chaque côté. */
  palier(centre: Vector3, axe: Vector3, rayon: number, longueur: number, m: Matiere = CAPOT): this {
    const a = axe.clone().normalize(), h = longueur / 2
    this.revolution(centre, a, [[0, -h - 0.004], [rayon * 0.72, -h - 0.004], [rayon * 0.78, -h], [rayon - 0.004, -h], [rayon, -h + 0.004], [rayon, -0.004], [rayon * 0.95, -0.002], [rayon * 0.95, 0.002], [rayon, 0.004], [rayon, h - 0.004], [rayon - 0.004, h], [rayon * 0.78, h], [rayon * 0.72, h + 0.004], [0, h + 0.004]], m, 28)
    for (const s of [1, -1]) this.boulon(centre.clone().addScaledVector(a, s * (h + 0.004)), a.clone().multiplyScalar(s), Math.min(0.012, rayon * 0.32))
    return this
  }

  /** Poignée : tube chromé, manchon cannelé, bagues aux deux bouts. */
  poignee(centre: Vector3, axe: Vector3, longueur = 0.14, rayon = 0.0165): this {
    const a = axe.clone().normalize(), h = longueur / 2
    const profil: [number, number][] = [[0, -h], [rayon * 1.12, -h], [rayon * 1.18, -h + 0.004], [rayon * 1.12, -h + 0.009]]
    const n = Math.max(4, Math.round((longueur - 0.024) / 0.0095))
    for (let i = 0; i < n; i++) { const y = -h + 0.012 + ((longueur - 0.024) * i) / n, d = (longueur - 0.024) / n; profil.push([rayon, y], [rayon, y + d * 0.68], [rayon * 0.93, y + d * 0.76], [rayon * 0.93, y + d * 0.92]) }
    profil.push([rayon * 1.12, h - 0.009], [rayon * 1.18, h - 0.004], [rayon * 1.12, h], [0, h])
    return this.revolution(centre, a, profil, CAOUTCHOUC, 18)
  }

  /** Molette de réglage à ressort : fourreau chromé et bouton blanc cranté. */
  molette(centre: Vector3, axe: Vector3): this {
    const a = axe.clone().normalize()
    return this.reglage(() => {
      this.cylindre(centre.clone().addScaledVector(a, 0.014), a, 0.011, 0.028, CHROME, 0.002, 14)
      this.revolution(centre, a, [[0.012, 0.026], [0.019, 0.03], [0.021, 0.034], [0.021, 0.05], [0.017, 0.056], [0, 0.057]], REGLAGE, 18)
      for (let i = 0; i < 9; i++) { const M = repere(centre, a, v(0.3, 0.5, 0.8)), f = (i / 9) * Math.PI * 2; this.barre([v(0.0205 * Math.cos(f), 0.034, 0.0205 * Math.sin(f)).applyMatrix4(M), v(0.0205 * Math.cos(f), 0.05, 0.0205 * Math.sin(f)).applyMatrix4(M)], 0.0026, REGLAGE, 0, 5) }
    })
  }

  /** Disque de fonte : jante, voile creusé, moyeu et trois prises. */
  disque(centre: Vector3, axe: Vector3, rayon = 0.225, epaisseur = 0.034): this {
    const a = axe.clone().normalize(), h = epaisseur / 2, R = rayon, c = 0.004
    const face: [number, number][] = [[0.026, h], [0.052, h], [0.056, h - 0.004], [0.06, h * 0.45], [R * 0.76, h * 0.45], [R * 0.8, h - 0.003], [R * 0.82, h], [R - c, h], [R, h - c]]
    this.revolution(centre, a, [...face.map(([r, y]): [number, number] => [r, -y]), ...[...face].reverse()], CAOUTCHOUC, 40)
    for (const s of [1, -1]) {
      this.revolution(centre, a.clone().multiplyScalar(s), [[0.026, h - 0.01], [0.026, h + 0.0012], [0.04, h + 0.0012], [0.041, h]], CHROME, 24)
      if (R < 0.15) continue
      const M = repere(centre, a, v(0.2, 0.9, 0.4))
      for (let i = 0; i < 3; i++) {
        const f = (i / 3) * Math.PI * 2, r = R * 0.6
        const arc = [-0.32, -0.16, 0, 0.16, 0.32].map((d) => v(r * Math.cos(f + d), s * (h * 0.45 + 0.001), r * Math.sin(f + d)).applyMatrix4(M))
        this.barre(arc, 0.0075, FONTE, 0, 8)
      }
    }
    return this
  }

  /** Manchon porte-disques : butée, tube chromé, disques et pince. `axe` va vers l'extérieur. */
  porteDisques(base: Vector3, axe: Vector3, rayons: number[] = [0.225], longueur = 0.22): this {
    const a = axe.clone().normalize(), en = (d: number) => base.clone().addScaledVector(a, d)
    this.cylindre(en(0.006), a, 0.042, 0.012, CHROME, 0.003, 24)
    this.cylindre(en(longueur / 2), a, 0.0245, longueur, CHROME, 0.004, 20)
    let d = 0.014
    for (const r of rayons) { const e = r > 0.2 ? 0.036 : r > 0.15 ? 0.03 : 0.024; this.disque(en(d + e / 2), a, r, e); d += e + 0.001 }
    if (rayons.length) { this.cylindre(en(d + 0.011), a, 0.036, 0.02, CAPOT, 0.004, 20); this.barre([en(d + 0.011).add(v(0, 0.03, 0)), en(d + 0.02).add(v(0, 0.062, 0))], 0.005, CAPOT, 0, 8) }
    return this
  }

  /** Pied de châssis : patin de caoutchouc et sa vis. */
  patin(x: number, z: number, l = 0.11, p = 0.1): this {
    this.bloc(new Matrix4().setPosition(x, 0.008, z), l, 0.016, p, 0.006, CAOUTCHOUC, undefined, 2, 1)
    return this.boulon(v(x, 0.056, z), v(0, 1, 0), 0.008)
  }

  /** Copie en miroir, pour l'autre côté de la machine. */
  miroir(): Piece {
    const m = new Piece()
    m.pos = this.pos.map((x, i) => (i % 3 ? x : -x))
    m.nor = this.nor.map((x, i) => (i % 3 ? x : -x))
    m.coul = [...this.coul]
    m.mat = [...this.mat]
    m.reg = [...this.reg]
    for (let i = 0; i < this.idx.length; i += 3) m.idx.push(this.idx[i]!, this.idx[i + 2]!, this.idx[i + 1]!)
    return m
  }

  geometrie(): BufferGeometry {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.pos), 3))
    g.setAttribute('normal', new BufferAttribute(new Float32Array(this.nor), 3))
    g.setAttribute('color', new BufferAttribute(new Float32Array(this.coul), 3))
    g.setAttribute('matiere', new BufferAttribute(new Float32Array(this.mat), 2))
    g.setAttribute('regle', new BufferAttribute(new Float32Array(this.reg), 1))
    g.setIndex(this.idx)
    return g
  }
}
