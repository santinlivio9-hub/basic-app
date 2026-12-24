import { Group, Matrix4, Mesh, Scene, SkinnedMesh, type Camera, type Material, type WebGLRenderer } from 'three'
import { prendreMoteur, type Moteur } from '../scene3d/moteur.ts'
import { COUTURES, type Look, type Morceau, type Rayon } from './garderobe.ts'
import { Mascotte } from './mascotte.ts'
import { matiere } from './matieres.ts'
import { allumer } from './studio.ts'

/** Un article à préparer, avec son rayon. */
export interface Prevu { rayon: Rayon; l: Morceau[] }
/** Rayons dont les pièces suivent la peau ; les autres sont fixées à un os. */
const SUR_LA_PEAU: ReadonlySet<Rayon> = new Set(['hauts', 'bas', 'chaussures'])
const LOT = 4
/** Images accordées à la répétition d'une tenue : au-delà, l'attente se sentirait. */
const IMAGES = 3

const pause = (ms: number) => new Promise((ok) => setTimeout(ok, ms))
/** L'image suivante, ou un délai si la page est cachée. */
const imageSuivante = () => new Promise<void>((ok) => { const t = setTimeout(ok, 120); requestAnimationFrame(() => { clearTimeout(t); ok() }) })
const cleDe = (m: Mesh) => `${m instanceof SkinnedMesh} ${(m.material as Material).type} ${(m.material as Material).side} ${(m.material as Material).customProgramCacheKey()}`

/**
 * La mascotte, ses lumières, et sa doublure en coulisse. Une nouvelle tenue s'enfile hors de vue et ses tissus neufs s'y
 * dessinent une première fois, puis les deux s'échangent d'un coup : celle qu'on voit bouge jusqu'au bout, sans gel.
 */
export class Plateau {
  readonly scene = new Scene()
  /** Celle qu'on voit. Elle change à chaque échange : ne pas la garder de côté. */
  masc = new Mascotte()
  private doublure: Mascotte | null = null
  private jeton = 0
  private occupe = 0
  /** Loin sous le sol : on y dessine sans que rien ne se voie. */
  private readonly coulisse = new Group()
  /** Tissus dont le programme graphique est prêt. */
  private readonly chauds = new Set<string>()
  private readonly eteindre: () => void
  private readonly r: WebGLRenderer

  constructor(r: WebGLRenderer) {
    this.r = r
    this.eteindre = allumer(this.scene, r)
    this.coulisse.position.y = -1000
    this.scene.add(this.masc.groupe, this.coulisse)
  }

  /** Rend faux si une autre tenue a été demandée entre-temps. `enVue` : l'écran dessine en continu, l'échange doit être fluide. */
  async habiller(look: Look, camera: Camera, enVue = false): Promise<boolean> {
    const n = ++this.jeton
    if (this.masc.porteDeja(look)) return true
    this.occupe++
    try { return await this.changer(look, camera, n, enVue) } finally { this.occupe-- }
  }

  private async changer(look: Look, camera: Camera, n: number, enVue: boolean): Promise<boolean> {
    const premiere = !this.masc.tenue, m = premiere ? this.masc : (this.doublure ??= new Mascotte()), actuel = () => n === this.jeton
    if (!(await m.vetir(look)) || !actuel()) return false
    const pieces: Mesh[] = []
    m.groupe.traverse((o) => { if (o instanceof Mesh) pieces.push(o) })
    await this.r.compileAsync(m.groupe, camera, this.scene).catch(() => undefined)
    if (enVue && !premiere) await this.repeter(pieces, actuel, IMAGES)
    if (!actuel()) return false
    for (const p of pieces) this.chauds.add(cleDe(p))
    if (!premiere) {
      m.remplacer(this.masc)
      this.scene.remove(this.masc.groupe)
      this.scene.add(m.groupe)
      this.doublure = this.masc
      this.masc = m
    }
    return true
  }

  /**
   * Dessine chaque tissu neuf une fois en coulisse, en quelques images au plus : c'est au premier dessin que le téléphone finit
   * de le préparer. L'écran dessine déjà en continu, il n'y a pas d'image en plus à calculer.
   */
  private async repeter(pieces: Mesh[], vivant: () => boolean, images: number, repos = 0): Promise<void> {
    const neufs = [...new Map(pieces.map((p) => [cleDe(p), p])).entries()].filter(([cle]) => !this.chauds.has(cle)), pas = Math.ceil(neufs.length / images)
    for (let i = 0; i < neufs.length && vivant(); i += pas) {
      const lot = neufs.slice(i, i + pas), doubles = lot.map(([, p]) => {
        const d = p instanceof SkinnedMesh ? new SkinnedMesh(p.geometry, p.material) : new Mesh(p.geometry, p.material)
        if (d instanceof SkinnedMesh) { d.bindMode = 'detached'; d.bind((p as SkinnedMesh).skeleton, new Matrix4()) }
        d.frustumCulled = false
        d.receiveShadow = p.receiveShadow
        return d
      })
      this.coulisse.add(...doubles)
      await imageSuivante()
      this.coulisse.remove(...doubles)
      for (const [cle] of lot) this.chauds.add(cle)
      if (repos) await pause(repos)
    }
  }

  /** Prépare les tissus d'un rayon pendant qu'on le regarde : le premier essayage est alors aussi rapide que les suivants. Rend de quoi arrêter. */
  chauffer(l: Prevu[], camera: Camera): () => void {
    let vivant = true
    void (async () => {
      const portees = [...this.masc.portees()].map((x) => x.m), peau = portees.find((m) => m instanceof SkinnedMesh), fixe = portees.find((m) => !(m instanceof SkinnedMesh))
      const neufs = new Map<string, Mesh>()
      for (const { rayon, l: morceaux } of l) for (const m of morceaux) {
        if (m.verre !== undefined || m.visage) continue
        const mat = matiere(m.t, { coutures: COUTURES[m.f] })
        ;(mat.userData.liberer as () => void)()
        // N'importe quelle forme convient : seul le tissu compte.
        const p = SUR_LA_PEAU.has(rayon) ? peau && new SkinnedMesh(peau.geometry, mat) : fixe && new Mesh(fixe.geometry, mat)
        if (!p) continue
        if (p instanceof SkinnedMesh) p.bind((peau as SkinnedMesh).skeleton, new Matrix4())
        const cle = cleDe(p)
        if (!this.chauds.has(cle) && !neufs.has(cle)) neufs.set(cle, p)
      }
      const file = [...neufs.values()]
      while (file.length) {
        // La personne d'abord : une tenue demandée passe avant.
        while (vivant && this.occupe) await pause(120)
        if (!vivant) return
        const lot = file.splice(0, LOT)
        await this.r.compileAsync(new Group().add(...lot), camera, this.scene)
        if (!vivant) return
        await this.repeter(lot, () => vivant, LOT, 40)
      }
    })().catch(() => undefined)
    return () => { vivant = false }
  }

  /** L'écran se ferme : plus rien ne se dessine pour lui. */
  quitter() { this.jeton++ }
  liberer() { this.jeton++; this.masc.liberer(); this.doublure?.liberer(); this.eteindre() }
}

const plateaux = new WeakMap<Moteur, Plateau>()
/** Le plateau du moteur commun : de la discussion à la garde-robe, rien n'est à refaire. */
export function plateauCommun(): { e: Moteur; plateau: Plateau } {
  const e = prendreMoteur()
  let p = plateaux.get(e)
  if (!p) {
    const neuf = p = new Plateau(e.r)
    plateaux.set(e, neuf)
    e.fins.add(() => neuf.liberer())
  }
  return { e, plateau: p }
}
