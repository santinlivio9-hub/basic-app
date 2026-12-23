import { PerspectiveCamera, Scene, Vector3 } from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { effortsMachine } from '../catalogue/efforts.ts'
import type { Machine } from '../catalogue/types.ts'
import type { Look, Perso } from '../mascotte/garderobe.ts'
import type { MascotteSurMachine } from '../mascotte/surMachine.ts'
import { assembler, type Occupant, type Scene3D } from './assemblage.ts'
import { avancement, serie } from './cycle.ts'
import { cadrer, CHAMP, eclairer, versVisage, type Vue } from './decor.ts'
import { TEINTES } from './materiaux.ts'
import { prendreMoteur, rendreMoteur, type Moteur } from './moteur.ts'

/** Ce qui survit d'une fiche à l'autre : les dernières machines construites et les mascottes déjà habillées. */
interface Coulisses { machines: Map<string, Scene3D>; mascottes: Map<Perso, MascotteSurMachine> }
const coulisses = new WeakMap<Moteur, Coulisses>()
function coulissesDe(m: Moteur): Coulisses {
  let c = coulisses.get(m)
  if (!c) {
    const n: Coulisses = { machines: new Map(), mascottes: new Map() }
    coulisses.set(m, (c = n))
    m.fins.add(() => { for (const x of n.machines.values()) x.liberer(); for (const x of n.mascottes.values()) x.liberer() })
  }
  return c
}

export interface Rappels { onTourne: () => void; onPret: (qui: string) => void; onAttente: (qui: Perso | null) => void; onRate: () => void; onEchec: () => void }
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const pause = (ms: number) => new Promise((ok) => setTimeout(ok, ms))

/** La scène d'une fiche : une machine, celui qui l'utilise, la caméra et l'animation. */
export class Theatre {
  private readonly moteur = prendreMoteur()
  private readonly scene = new Scene()
  private readonly camera = new PerspectiveCamera(CHAMP, 1, 0.1, 30)
  private readonly ordres: OrbitControls
  private readonly eteindre: () => void
  private readonly obs: ResizeObserver
  private jeu: Scene3D | null = null
  private acteur: Occupant | null = null
  private vol: { p0: Vector3; c0: Vector3; p1: Vector3; c1: Vector3; x: number } | null = null
  private vue: Vue = 'trois-quarts'
  private temps = 0
  private image = 0
  private avant = 0
  private mesure = { n: 0, somme: 0 }
  private dpr = Math.min(2, devicePixelRatio)
  private jeton = 0
  private vivant = true
  private lecture = false
  private visible = true
  private reglages = false
  private readonly machine: Machine
  private readonly boite: HTMLElement
  private readonly dit: Rappels

  constructor(machine: Machine, boite: HTMLElement, dit: Rappels) {
    this.machine = machine
    this.boite = boite
    this.dit = dit
    const { r } = this.moteur, el = r.domElement
    el.className = 'block size-full'
    boite.append(el)
    const clair = document.documentElement.dataset.theme === 'clair'
    r.toneMappingExposure = 1
    r.setClearColor('#000000', 0)
    this.eteindre = eclairer(this.scene, r, !clair)
    const o = this.ordres = new OrbitControls(this.camera, el)
    o.enablePan = false
    o.enableDamping = false
    o.rotateSpeed = 0.8
    o.maxPolarAngle = Math.PI * 0.52
    o.addEventListener('change', this.demander)
    o.addEventListener('start', () => { this.vol = null; dit.onTourne() })
    el.addEventListener('webglcontextlost', this.perdu)
    this.obs = new ResizeObserver(this.tailler)
    this.obs.observe(boite)
    this.tailler()
  }

  private readonly perdu = () => this.dit.onEchec()
  private readonly demander = () => { if (!this.image && this.vivant && this.visible) { this.avant = performance.now(); this.image = requestAnimationFrame(this.boucle) } }
  private readonly tailler = () => {
    const { clientWidth: l, clientHeight: h } = this.boite
    if (!l || !h) return
    this.moteur.r.setPixelRatio(this.dpr)
    this.moteur.r.setSize(l, h, false)
    this.camera.aspect = l / h
    this.camera.updateProjectionMatrix()
    if (this.jeu) this.cadrer(this.vue, true)
  }

  private decor(): Scene3D {
    const { machines } = coulissesDe(this.moteur), theme = document.documentElement.dataset.theme === 'clair' ? 'clair' : 'sombre', cle = `${this.machine.id} ${theme}`
    let s = machines.get(cle)
    if (s) machines.delete(cle)
    else s = assembler(this.machine.modele3d!, effortsMachine(this.machine.id), TEINTES[theme], null)
    machines.set(cle, s)
    for (const [k, x] of machines) if (machines.size > 3 && x !== s) { machines.delete(k); x.liberer() }
    return s
  }
  private async mascotte(look: Look): Promise<MascotteSurMachine | null> {
    const { mascottes } = coulissesDe(this.moteur)
    const { MascotteSurMachine } = await import('../mascotte/surMachine.ts')
    let m = mascottes.get(look.perso)
    if (!m) mascottes.set(look.perso, (m = new MascotteSurMachine()))
    return (await m.installer(this.machine.modele3d!, look)) ? m : null
  }
  /** Prépare les programmes graphiques à côté : l'image à l'écran continue de bouger. */
  private async compiler(o: Occupant, s: Scene3D) {
    if (!o.objet.parent) await this.moteur.r.compileAsync(o.objet, this.camera, this.scene)
    if (!s.groupe.parent) await this.moteur.r.compileAsync(s.groupe, this.camera, this.scene)
  }

  /** Installe l'écorché (`null`) ou une mascotte. L'ancien reste à l'écran jusqu'à ce que le nouveau soit prêt. */
  async installer(look: Look | null): Promise<void> {
    const n = ++this.jeton, actuel = () => this.vivant && n === this.jeton
    try {
      if (look) this.dit.onAttente(look.perso)
      const s = this.jeu ?? this.decor(), o = look ? await this.mascotte(look) : s.ecorche()
      if (!actuel() || !o) return
      await Promise.race([this.compiler(o, s), pause(6000)])
      if (!actuel()) return
      this.montrer(s, o)
      this.dit.onAttente(null)
      this.dit.onPret(look?.perso ?? 'ecorche')
    } catch {
      if (!actuel()) return
      this.dit.onAttente(null)
      if (!look) { this.dit.onEchec(); return }
      const s = this.jeu ?? this.decor()
      this.montrer(s, s.ecorche())
      this.dit.onPret('ecorche')
      this.dit.onRate()
    }
  }
  private montrer(s: Scene3D, o: Occupant) {
    s.uniformes.uReglage.value = this.jeu ? s.uniformes.uReglage.value : this.reglages ? 1 : 0
    s.installer(o)
    this.acteur = o
    this.temps = 0
    s.poser(0)
    this.scene.add(s.groupe)
    this.jeu = s
    this.cadrer(this.vue, true)
    this.dessiner()
    this.demander()
  }

  /** Habille d'avance ceux qu'on n'a pas encore choisis, une fois la première image affichée : passer de l'un à l'autre est immédiat. */
  async devancer(looks: (Look | null)[]): Promise<void> {
    for (const look of looks) {
      await pause(900)
      const s = this.jeu
      if (!this.vivant || !s) return
      const o = look ? await this.mascotte(look).catch(() => null) : s.ecorche()
      if (!this.vivant || !o || o === this.acteur) continue
      await this.moteur.r.compileAsync(o.objet, this.camera, this.scene)
    }
  }

  cadrer(vue: Vue, direct = false) {
    this.vue = vue
    const s = this.jeu, o = this.ordres
    if (!s) return
    const k = cadrer(s.points, vue, this.acteur?.vivre ? versVisage(s.modele) : s.modele.azimut, CHAMP, this.camera.aspect), d = k.position.distanceTo(k.cible)
    o.minDistance = d * 0.3
    o.maxDistance = d * 1.4
    if (direct || calme()) { this.vol = null; this.camera.position.copy(k.position); o.target.copy(k.cible); o.update() }
    else this.vol = { p0: this.camera.position.clone(), c0: o.target.clone(), p1: k.position, c1: k.cible, x: 0 }
    this.demander()
  }
  lire(oui: boolean) { this.lecture = oui; this.demander() }
  regler(oui: boolean) { this.reglages = oui; this.demander() }
  voir(oui: boolean) { this.visible = oui; if (oui) this.demander() }

  private readonly boucle = (n: number) => {
    this.image = 0
    if (!this.vivant || !this.visible) return
    const dt = (n - this.avant) / 1000
    this.avant = n
    if (this.avancer(Math.min(0.1, Math.max(0, dt)), dt)) this.image = requestAnimationFrame(this.boucle)
    this.dessiner()
  }
  private dessiner() { if (this.jeu) this.moteur.r.render(this.scene, this.camera) }

  /** Une image. Rend vrai s'il en faut une autre. */
  private avancer(pas: number, dt: number): boolean {
    const s = this.jeu
    if (!s) return false
    let encore = this.lecture
    const w = this.vol
    if (w) {
      w.x = Math.min(1, w.x + pas / 0.25)
      const e = w.x * w.x * (3 - 2 * w.x)
      // On tourne autour de la machine au lieu de la traverser.
      const r0 = w.p0.clone().sub(w.c0), r1 = w.p1.clone().sub(w.c1)
      this.ordres.target.lerpVectors(w.c0, w.c1, e)
      this.camera.position.copy(r0).lerp(r1, e).setLength(r0.length() + (r1.length() - r0.length()) * e).add(this.ordres.target)
      this.ordres.update()
      if (w.x === 1) this.vol = null; else encore = true
    }
    const u = s.uniformes.uReglage, but = this.reglages ? 1 : 0
    if (u.value !== but) {
      u.value = calme() ? but : but > u.value ? Math.min(but, u.value + pas * 5) : Math.max(but, u.value - pas * 5)
      encore ||= u.value !== but
    }
    if (this.lecture) {
      this.temps += pas
      const a = this.acteur
      if (a?.vivre) { const e = serie(this.temps, s.modele.cycle); a.vivre(this.temps, pas, e); s.poser(e.t) } else s.poser(avancement(this.temps, s.modele.cycle))
      // Téléphone à la peine : on baisse la définition plutôt que la fluidité.
      const m = this.mesure
      m.somme += dt
      if (++m.n === 45) {
        if (m.somme / 45 > 0.021 && this.dpr > 1) { this.dpr = Math.max(1, this.dpr - 0.5); const v = this.camera.position.clone(); this.tailler(); this.camera.position.copy(v); this.ordres.update() }
        m.n = 0
        m.somme = 0
      }
    }
    return encore
  }

  fermer() {
    this.vivant = false
    cancelAnimationFrame(this.image)
    this.obs.disconnect()
    this.ordres.dispose()
    this.jeu?.groupe.removeFromParent()
    this.eteindre()
    const el = this.moteur.r.domElement
    // Les commandes laissent leur réglage tactile : la garde-robe a besoin du sien.
    el.style.touchAction = ''
    el.removeEventListener('webglcontextlost', this.perdu)
    if (el.parentElement === this.boite) el.remove()
    rendreMoteur()
  }
}
