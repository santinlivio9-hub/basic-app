import { DynamicDrawUsage, InstancedMesh, LatheGeometry, Matrix4, MeshStandardMaterial, Quaternion, Vector2, Vector3, type BufferAttribute, type InterleavedBufferAttribute, type Mesh } from 'three'

/*
 * Gouttes de sueur : elles perlent sur le visage, coulent vers le bas quelle que soit la position du corps,
 * se détachent, tombent et s'écrasent au sol. Le visage est relevé une fois sur une grille autour de la tête.
 */
const NOMBRE = 20, TOURS = 40, RANGS = 22, BAS = 1.13, HAUT = 1.56, PESANTEUR = 6.5
const RAYON = 0.0135

/** Goutte pointue vers le haut, posée sur son ventre. */
const profil = Array.from({ length: 10 }, (_, k) => { const a = (k / 9) * Math.PI; return new Vector2(Math.max(0.0001, Math.sin(a) * (k > 5 ? Math.sin(a) ** 0.6 : 1)), -Math.cos(a) * (k > 4 ? 1.75 : 1)) })

interface Goutte { etat: 'libre' | 'perle' | 'coule' | 'tombe' | 'eclate'; a: number; b: number; x: number; p: Vector3; v: Vector3; taille: number }
type Points = BufferAttribute | InterleavedBufferAttribute

export class Sueur {
  readonly objet: InstancedMesh
  private readonly gouttes: Goutte[] = Array.from({ length: NOMBRE }, () => ({ etat: 'libre', a: 0, b: 0, x: 0, p: new Vector3(), v: new Vector3(), taille: 1 }))
  /** Surface de la tête, case par case, au repos ; `null` là où ce n'est pas de la peau. */
  private grille: (Vector3 | null)[] = []
  private attente = 0

  constructor() {
    const m = new MeshStandardMaterial({ color: '#bfe6ff', roughness: 0.06, metalness: 0, transparent: true, opacity: 0.82, depthWrite: false, emissive: '#5fb4e6', emissiveIntensity: 0.18 })
    this.objet = new InstancedMesh(new LatheGeometry(profil, 10), m, NOMBRE)
    this.objet.instanceMatrix.setUsage(DynamicDrawUsage)
    this.objet.frustumCulled = false
    this.objet.name = 'sueur'
    this.vider()
  }

  /** Relève le visage : la peau visible, pas ce que cachent la barbe, les cheveux ou un chapeau. */
  relever(peau: Mesh, reste: Mesh[]): void {
    const loin = new Float32Array(TOURS * RANGS), points: (Vector3 | null)[] = Array.from({ length: TOURS * RANGS }, () => null)
    const passer = (p: Points, cest: boolean) => {
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
        if (y < BAS || y >= HAUT) continue
        const k = Math.floor(((y - BAS) / (HAUT - BAS)) * RANGS) * TOURS + (Math.floor((Math.atan2(x, z) / (2 * Math.PI) + 1) * TOURS) % TOURS), r = Math.hypot(x, z)
        if (r > loin[k]! + (cest ? 0 : 0.002)) { loin[k] = r; points[k] = cest ? new Vector3(x, y, z) : null }
      }
    }
    passer(peau.geometry.getAttribute('position'), true)
    for (const m of reste) passer(m.geometry.getAttribute('position'), false)
    this.grille = points
    this.vider()
  }

  private vider() {
    for (const g of this.gouttes) g.etat = 'libre'
    this.objet.count = 0
  }

  private readonly t1 = new Vector3()
  private readonly t2 = new Vector3()
  private hauteur(k: number, tete: Matrix4): number { return this.t2.copy(this.grille[k]!).applyMatrix4(tete).y }

  /** Case voisine la plus basse dans la scène, ou -1 si la goutte est au bord. */
  private suivante(k: number, tete: Matrix4): number {
    const t = k % TOURS, r = Math.floor(k / TOURS)
    let mieux = -1, y = this.hauteur(k, tete) - 0.004
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const R = r + j
      if ((!i && !j) || R < 0 || R >= RANGS) continue
      const n = R * TOURS + ((t + i + TOURS) % TOURS)
      if (!this.grille[n]) continue
      const h = this.hauteur(n, tete)
      if (h < y) { y = h; mieux = n }
    }
    return mieux
  }

  private naitre(tete: Matrix4) {
    const g = this.gouttes.find((q) => q.etat === 'libre')
    if (!g) return
    // Tempes, joues et front ; jamais l'arrière de la tête ni le milieu du visage, où passent les yeux.
    for (let essai = 0; essai < 12; essai++) {
      const t = (Math.random() < 0.5 ? 1 : -1) * (4 + Math.floor(Math.random() * 6)), r = Math.floor(RANGS * (0.3 + 0.65 * Math.random()))
      const k = r * TOURS + ((t + TOURS) % TOURS)
      if (!this.grille[k]) continue
      Object.assign(g, { etat: 'perle', a: k, b: k, x: 0, taille: 0.75 + 0.5 * Math.random() })
      g.p.copy(this.grille[k]!).applyMatrix4(tete)
      return
    }
  }
  /** Gros effort : une goutte gicle du front. */
  private gicler(tete: Matrix4) {
    const g = this.gouttes.find((q) => q.etat === 'libre')
    if (!g) return
    const s = Math.random() < 0.5 ? 1 : -1
    g.etat = 'tombe'
    g.taille = 0.8 + 0.4 * Math.random()
    g.p.set(s * 0.25, 1.46, 0.1).applyMatrix4(tete)
    g.v.set(s * (0.5 + 0.5 * Math.random()), 0.7 + 0.6 * Math.random(), 0.25 * Math.random()).transformDirection(tete).multiplyScalar(1.05)
    g.v.y = Math.abs(g.v.y) + 0.35
  }

  /** `tete` : du repos vers la scène. */
  maj(dt: number, fatigue: number, force: number, tete: Matrix4): void {
    const pas = Math.min(dt, 0.05), envie = Math.max(0, (fatigue - 0.22) / 0.78)
    this.attente -= pas
    if (envie > 0 && this.attente <= 0 && this.grille.length) {
      this.naitre(tete)
      if (envie > 0.45 && force > 0.75) this.gicler(tete)
      this.attente = (0.95 - 0.7 * envie) * (0.7 + 0.6 * Math.random())
    }
    let n = 0
    const M = new Matrix4(), q = new Quaternion(), e = new Vector3(), Y = new Vector3(0, 1, 0)
    for (const g of this.gouttes) {
      if (g.etat === 'libre') continue
      let taille = RAYON * g.taille
      q.identity()
      e.set(1, 1, 1)
      if (g.etat === 'perle') {
        g.x += pas / 0.45
        g.p.copy(this.grille[g.a]!).applyMatrix4(tete)
        taille *= Math.min(1, g.x)
        if (g.x >= 1) { g.x = 0; g.b = this.suivante(g.a, tete); g.etat = 'coule'; if (g.b < 0) this.lacher(g, tete) }
      } else if (g.etat === 'coule') {
        g.x += (pas * (0.16 + 0.1 * g.taille)) / Math.max(0.006, this.grille[g.a]!.distanceTo(this.grille[g.b]!))
        this.t1.lerpVectors(this.grille[g.a]!, this.grille[g.b]!, Math.min(1, g.x))
        g.p.copy(this.t1).applyMatrix4(tete)
        if (g.x >= 1) { g.a = g.b; g.x = 0; g.b = this.suivante(g.a, tete); if (g.b < 0) this.lacher(g, tete) }
      } else if (g.etat === 'tombe') {
        g.v.y -= PESANTEUR * pas
        g.p.addScaledVector(g.v, pas)
        const v = g.v.length()
        if (v > 0.2) q.setFromUnitVectors(Y, this.t1.copy(g.v).multiplyScalar(-1 / v))
        e.set(1 - Math.min(0.25, v * 0.07), 1 + Math.min(0.5, v * 0.14), 1 - Math.min(0.25, v * 0.07))
        if (g.p.y < 0.006) { g.p.y = 0.004; g.etat = 'eclate'; g.x = 0 }
      } else {
        g.x += pas / 0.7
        const a = Math.min(1, g.x * 5), fin = Math.max(0, 1 - Math.max(0, g.x - 0.4) / 0.6)
        e.set((1 + 1.3 * a) * fin, 0.12, (1 + 1.3 * a) * fin)
        if (g.x >= 1) { g.etat = 'libre'; continue }
      }
      this.objet.setMatrixAt(n++, M.compose(g.p, q, e.multiplyScalar(taille)))
    }
    this.objet.count = n
    this.objet.instanceMatrix.needsUpdate = true
  }

  /** Elle quitte la peau, un peu vers l'avant pour ne pas retomber dans le corps. */
  private lacher(g: Goutte, tete: Matrix4) {
    const p = this.grille[g.a]!
    g.v.set(p.x, 0, p.z).normalize().transformDirection(tete).multiplyScalar(0.28)
    g.v.y = Math.min(0, g.v.y)
    g.etat = 'tombe'
  }

  liberer() { this.objet.geometry.dispose(); this.objet.dispose() }
}
