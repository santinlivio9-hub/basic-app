import { PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import { reglerRendu } from '../scene3d/moteur.ts'
import { sommet, type Look } from './garderobe.ts'
import { Mascotte } from './mascotte.ts'
import type { NomPose, NomVisage } from './poses.ts'
import { allumer, cadrerPlan, CHAMP, type Plan } from './studio.ts'

export interface Prise { look: Look; pose?: NomPose; visage?: NomVisage; plan?: Plan; azimut?: number; l: number; h: number; zoom?: number; fond?: string }

/** Studio photo : rend la mascotte dans un canvas hors de la page, fond transparent. */
export class Studio {
  private r = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  private scene = new Scene()
  private m = new Mascotte()
  private eteindre: () => void
  constructor() { reglerRendu(this.r); this.eteindre = allumer(this.scene, this.r); this.scene.add(this.m.groupe) }

  async prendre(q: Prise): Promise<HTMLCanvasElement> {
    const { r, m } = this
    await document.fonts.load('900 100px Figtree').catch(() => null)
    r.setPixelRatio(2)
    r.setSize(q.l, q.h)
    r.setClearColor(q.fond ?? '#000000', q.fond ? 1 : 0)
    await m.vetir(q.look)
    m.humeur(q.visage ?? 'neutre')
    m.prendre(q.pose ?? 'repos', true)
    m.maj(0, 0, true)
    // Cadré au buste, l'ombre au sol ne serait qu'une tache dans un coin.
    this.scene.getObjectByName('sol')!.visible = !['buste', 'tete', 'haut'].includes(q.plan ?? 'pied')
    const c = new PerspectiveCamera(CHAMP, q.l / q.h, 0.1, 20)
    cadrerPlan(c, q.plan ?? 'pied', ((q.azimut ?? 0) * Math.PI) / 180, q.zoom, sommet(q.look.habits))
    r.render(this.scene, c)
    const k = document.createElement('canvas')
    k.width = q.l; k.height = q.h
    const x = k.getContext('2d')!
    x.imageSmoothingQuality = 'high'
    x.drawImage(r.domElement, 0, 0, q.l, q.h)
    return k
  }
  get mesures() { return this.r.info.render }
  fermer() { this.m.liberer(); this.eteindre(); this.r.dispose(); this.r.forceContextLoss() }
}
