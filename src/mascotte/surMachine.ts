import { Box3, BufferAttribute, BufferGeometry, Euler, MathUtils, Matrix4, Vector3, type Bone, type Mesh, type Object3D } from 'three'
import type { Occupant } from '../scene3d/assemblage.ts'
import type { Etat } from '../scene3d/cycle.ts'
import type { Squelette } from '../scene3d/mannequin/squelette.ts'
import { article, type Look } from './garderobe.ts'
import { GABARIT, osDans, placer, TETE, type Gabarit, type Tete } from './machine.ts'
import { Mascotte, QUEUE } from './mascotte.ts'
import { AXE_BRAS, EPAULE, OS, PARENT, REPOS } from './os.ts'
import { entre, VISAGES, type NomVisage } from './poses.ts'
import { Sueur } from './sueur.ts'
import { DERRIERE_PRIS, TETES } from './tetes.ts'
import { pourMachine } from './vestiaire.ts'

/** Une mascotte habillée qui prend la place du mannequin. La même passe d'une machine à l'autre sans se rhabiller. */
export class MascotteSurMachine implements Occupant {
  private readonly masc = new Mascotte()
  private readonly sueur = new Sueur()
  private os: Bone[] = []
  private gabarit: Gabarit = GABARIT
  private tete: Tete = TETE
  /** Du repos vers la scène, pour la tête : les gouttes y coulent. */
  private readonly versTete = new Matrix4()
  /** Penchée de la tête et souffle du moment. */
  private vie = { nuque: 0, tremble: 0, souffle: 0 }
  /** Coins de la tête coiffée, au repos. */
  private coins: Vector3[] = []
  /** Queue de Rato : droite, ou rangée contre un siège. */
  private queue: Mesh | null = null
  get objet(): Object3D { return this.masc.groupe }

  constructor() {
    this.masc.prendre('garde', true)
    this.masc.groupe.add(this.sueur.objet)
    this.os = this.masc.articulations
  }

  static async creer(machine: string, look: Look, visage: NomVisage = 'effort'): Promise<MascotteSurMachine> {
    const o = new MascotteSurMachine()
    await o.installer(machine, look, visage)
    return o
  }

  /** Prête pour cette machine. Rend faux si une autre demande est arrivée entre-temps. */
  async installer(machine: string, look: Look, visage: NomVisage = 'effort'): Promise<boolean> {
    const avant = this.masc.tenue, l = pourMachine(look, machine).look
    if (!(await this.masc.vetir(l))) return false
    this.tete = TETES[machine] ?? TETE
    this.masc.humeur(visage)
    this.masc.uEffort.value = 0
    this.vie = { nuque: 0, tremble: 0, souffle: 0 }
    if (this.masc.tenue !== avant) {
      this.masc.maj(0, 0, true)
      for (const b of this.os) b.matrixAutoUpdate = false
      if (SANS_MANCHES.has(article('hauts', l.habits.hauts).l[0]?.f ?? '')) this.degagerAisselles()
      if (article('hauts', l.habits.hauts).l.some((m) => m.f === 'tunique')) this.amincirSousRobe()
      this.mesurer()
    }
    // Assise, la queue de Rato sortirait à travers le siège : elle part à plat, sur le côté.
    const q = this.queue
    if (q) { q.matrixAutoUpdate = false; q.updateMatrix(); if (DERRIERE_PRIS.has(machine)) q.matrix.multiply(QUEUE); q.matrixWorldNeedsUpdate = true }
    return true
  }

  /** Épaisseur du buste habillé et place de la tête coiffée. */
  private mesurer() {
    const tetes = [...this.masc.portees()].filter((x) => x.os === 'tete').map((x) => x.m), visage = tetes.find((m) => m.name === 'visage')
    if (visage) this.sueur.relever(visage, tetes.filter((m) => m !== visage && m.castShadow))
    this.queue = [...this.masc.portees()].find((x) => x.m.name === 'queue')?.m ?? null
    const g = { ...GABARIT }, q = new Vector3(), boites = [new Box3(), new Box3()]
    for (const { os, m } of this.masc.portees()) {
      const p = m.geometry.getAttribute('position')
      if (os === 'tete') for (let i = 0; i < p.count; i += 7) { q.fromBufferAttribute(p, i); boites[q.y > 1.45 ? 1 : 0]!.expandByPoint(q) }
      if (os !== null && os !== 'torse') continue
      if (m.name === 'queue') continue
      for (let i = 0; i < p.count; i += 3) if (Math.abs(p.getX(i)) < 0.12 && p.getY(i) > 0.7 && p.getY(i) < 0.95) { const z = p.getZ(i); if (z > -0.2) g.dos = Math.max(g.dos, -z); g.ventre = Math.max(g.ventre, z) }
    }
    this.gabarit = { dos: Math.min(0.18, g.dos), ventre: Math.min(0.2, g.ventre) }
    this.coins = boites.flatMap((b) => (b.isEmpty() ? [] : [b.min.x, b.max.x].flatMap((x) => [b.min.y, b.max.y].flatMap((y) => [b.min.z, b.max.z].map((z) => new Vector3(x * 0.85, y, z * 0.85))))))
  }

  /** Sans manches, le tissu et la peau du buste ne suivent plus le bras : levé, il tirerait le débardeur vers le haut. */
  private degagerAisselles() {
    const bras = [OS.indexOf('brasG'), OS.indexOf('brasD')], torse = OS.indexOf('torse')
    for (const { os, m } of this.masc.portees()) {
      if (os !== null) continue
      const g = m.geometry, p = g.getAttribute('position'), si = g.getAttribute('skinIndex').clone() as BufferAttribute, sw = g.getAttribute('skinWeight').clone() as BufferAttribute
      for (let i = 0; i < p.count; i++) {
        if (p.getY(i) < 0.6) continue
        const garde = MathUtils.smoothstep((Math.abs(p.getX(i)) - EPAULE[0]) * AXE_BRAS[0] + (p.getY(i) - EPAULE[1]) * AXE_BRAS[1], -0.015, 0.055)
        let perdu = 0, ou = -1
        for (let k = 0; k < 4; k++) {
          const o = si.getComponent(i, k), w = sw.getComponent(i, k)
          if (w && bras.includes(o)) { perdu += w * (1 - garde); sw.setComponent(i, k, w * garde) }
          if (o === torse && w) ou = k
        }
        if (!perdu) continue
        if (ou < 0) { ou = [0, 1, 2, 3].reduce((a, k) => (sw.getComponent(i, k) < sw.getComponent(i, a) ? k : a), 0); perdu += sw.getComponent(i, ou); si.setComponent(i, ou, torse); sw.setComponent(i, ou, 0) }
        sw.setComponent(i, ou, sw.getComponent(i, ou) + perdu)
      }
      const n = new BufferGeometry()
      for (const a of Object.keys(g.attributes)) n.setAttribute(a, a === 'skinIndex' ? si : a === 'skinWeight' ? sw : g.getAttribute(a))
      n.setIndex(g.getIndex())
      n.userData.propre = true
      if (g.userData.propre) g.dispose()
      m.geometry = n
    }
  }

  /** Jambes pliées, un pantalon large percerait la robe longue : il est resserré partout où elle le recouvre. */
  private amincirSousRobe() {
    for (const { m } of this.masc.portees()) {
      if (m.name !== 'bas') continue
      const g = m.geometry.clone(), p = g.getAttribute('position')
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i), e = 0.42 * MathUtils.smoothstep(y, 0.13, 0.2)
        if (!e) continue
        const cote = p.getX(i) < 0 ? -1 : 1, cx = cote * 0.085 * (1 - MathUtils.smoothstep(y, 0.42, 0.56))
        p.setX(i, cx + (p.getX(i) - cx) * (1 - e))
        p.setZ(i, p.getZ(i) * (1 - e))
      }
      g.userData.propre = true
      if (m.geometry.userData.propre) m.geometry.dispose()
      m.geometry = g
    }
  }

  suivre = (s: Squelette): void => {
    const x = placer(s, this.gabarit, this.tete)
    // Fatiguée, la tête tombe un peu et tremble ; la poitrine se gonfle. Mains et pieds ne bougent pas.
    const { nuque, tremble, souffle } = this.vie
    if (nuque || tremble) x.tete.multiply(VERS_NUQUE).multiply(new Matrix4().makeRotationFromEuler(new Euler(nuque, tremble, tremble * 0.6))).multiply(DE_NUQUE)
    if (souffle) x.torse.multiply(VERS_TORSE).multiply(new Matrix4().makeScale(1 + souffle * 0.5, 1, 1 + souffle)).multiply(DE_TORSE)
    this.versTete.copy(x.tete)
    const M = osDans(x)
    OS.forEach((o, i) => {
      const p = PARENT[o], b = this.os[i]!
      if (p) b.matrix.copy(M[OS.indexOf(p)]!).invert().multiply(M[i]!)
      else b.matrix.copy(M[i]!)
      b.matrixWorldNeedsUpdate = true
    })
  }

  points = (s: Squelette): Vector3[] => {
    const x = placer(s, this.gabarit, this.tete)
    return [...this.coins.map((c) => c.clone().applyMatrix4(x.tete)), ...osDans(x).flatMap((m, i) => (OS[i] === 'tete' ? [] : [new Vector3(0.06, 0, 0.06).applyMatrix4(m), new Vector3(-0.06, 0, -0.06).applyMatrix4(m)])), ...(['piedG', 'piedD'] as const).flatMap((o) => [0.19, -0.08].map((z) => new Vector3(o === 'piedG' ? 0.12 : -0.12, -0.02, z).applyMatrix4(x[o])))]
  }

  /** Visage, souffle et sueur, entre deux images. */
  vivre(t: number, dt: number, { fatigue, force }: Etat) {
    const m = this.masc, repos = force === 0
    // Haletant : le souffle accélère avec la fatigue, et la bouche le suit.
    const air = Math.sin(t * (2.2 + 4.4 * fatigue)), pousse = Math.min(1, fatigue * 1.5) * Math.max(0, (force - 0.4) / 0.6)
    const v = entre(entre(repos ? VISAGES.souffle : VISAGES.effort, VISAGES.epuise, repos ? fatigue : fatigue * 0.9), VISAGES.dur, pousse)
    v.ouvre = Math.max(0, v.ouvre + 0.2 * fatigue * air * (1 - pousse))
    m.exprimer(v)
    m.regarder(0, -0.5 * fatigue)
    m.uEffort.value += (Math.min(1, fatigue * 1.15) - m.uEffort.value) * (1 - Math.exp(-dt * 1.5))
    m.maj(t, dt)
    this.vie = {
      nuque: fatigue * (repos ? 0.13 : 0.05) * (1 - pousse) + 0.012 * fatigue * air,
      tremble: 0.016 * pousse * Math.sin(t * 47) * fatigue,
      souffle: (0.012 + 0.03 * fatigue) * air,
    }
    this.sueur.maj(dt, fatigue, force, this.versTete)
  }
  liberer(): void { this.sueur.liberer(); this.masc.liberer() }
}

const translation = (p: readonly number[], s = 1) => new Matrix4().makeTranslation(p[0]! * s, p[1]! * s, p[2]! * s)
const VERS_NUQUE = translation(REPOS.tete), DE_NUQUE = translation(REPOS.tete, -1), VERS_TORSE = translation([0, 0.8, 0]), DE_TORSE = translation([0, 0.8, 0], -1)
const SANS_MANCHES = new Set(['debardeur', 'stringer', 'sans-manches', 'rien'])
