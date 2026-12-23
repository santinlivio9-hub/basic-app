import { Box3, BufferAttribute, BufferGeometry, MathUtils, Matrix4, Vector3, type Bone, type Object3D } from 'three'
import type { Occupant } from '../scene3d/assemblage.ts'
import type { Squelette } from '../scene3d/mannequin/squelette.ts'
import { article, type Look } from './garderobe.ts'
import { GABARIT, osDans, placer, TETE, type Gabarit, type Tete } from './machine.ts'
import { Mascotte } from './mascotte.ts'
import { AXE_BRAS, EPAULE, OS, PARENT } from './os.ts'
import type { NomVisage } from './poses.ts'
import { DERRIERE_PRIS, TETES } from './tetes.ts'
import { pourMachine } from './vestiaire.ts'

/** Une mascotte habillée qui prend la place du mannequin. */
export class MascotteSurMachine implements Occupant {
  private readonly masc = new Mascotte()
  private os: Bone[] = []
  private gabarit: Gabarit = GABARIT
  private tete: Tete = TETE
  /** Coins de la tête coiffée, au repos. */
  private coins: Vector3[] = []
  get objet(): Object3D { return this.masc.groupe }

  static async creer(machine: string, look: Look, visage: NomVisage = 'effort'): Promise<MascotteSurMachine> {
    const o = new MascotteSurMachine()
    o.tete = TETES[machine] ?? TETE
    o.masc.prendre('garde', true)
    await o.masc.vetir(pourMachine(look, machine).look)
    o.masc.humeur(visage)
    o.masc.maj(0, 0, true)
    o.os = o.masc.articulations
    for (const b of o.os) b.matrixAutoUpdate = false
    if (SANS_MANCHES.has(article('hauts', look.habits.hauts).l[0]?.f ?? '')) o.degagerAisselles()
    if (article('hauts', look.habits.hauts).l.some((m) => m.f === 'tunique')) o.amincirSousRobe()
    o.mesurer(DERRIERE_PRIS.has(machine))
    return o
  }

  /** Épaisseur du buste habillé et place de la tête coiffée. */
  private mesurer(assise: boolean) {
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
    // Assise, la queue de Rato sortirait à travers le siège : elle part à plat, sur le côté.
    if (assise) for (const { m } of this.masc.portees()) if (m.name === 'queue') { m.updateMatrix(); m.matrix.multiply(QUEUE); m.matrixAutoUpdate = false }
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
    const M = osDans(placer(s, this.gabarit, this.tete))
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

  /** Clignements et regard, entre deux images. */
  vivre(t: number, dt: number) { this.masc.maj(t, dt) }
  liberer(): void { this.masc.liberer() }
}

const SANS_MANCHES = new Set(['debardeur', 'stringer', 'sans-manches', 'rien'])
/** Autour de l'attache de la queue : aplatie contre le bas du dos, puis tournée vers l'extérieur. */
const RACINE = new Vector3(0.0, 0.565, -0.1)
const QUEUE = new Matrix4().makeTranslation(RACINE.x, RACINE.y, RACINE.z).multiply(new Matrix4().makeRotationZ(0.42)).multiply(new Matrix4().makeScale(0.8, 0.8, 0.16)).multiply(new Matrix4().makeTranslation(-RACINE.x, -RACINE.y, -RACINE.z))
