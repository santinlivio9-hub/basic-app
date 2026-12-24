import { PerspectiveCamera, WebGLRenderer } from 'three'
import { moteurSeul, reglerRendu, rendreMoteur } from '../scene3d/moteur.ts'
import { sommet, type Look } from './garderobe.ts'
import { Plateau, plateauCommun } from './plateau.ts'
import type { NomPose, NomVisage } from './poses.ts'
import { cadrerPlan, CHAMP, type Plan } from './studio.ts'

export interface Prise { look: Look; pose?: NomPose; visage?: NomVisage; plan?: Plan; azimut?: number; l: number; h: number; zoom?: number; fond?: string }

/** Studio photo : rend la mascotte dans un canvas hors de la page, fond transparent. */
export class Studio {
  private readonly r: WebGLRenderer
  private readonly plateau: Plateau
  private readonly commun: boolean

  /** `commun` : avec le moteur de l'appli, déjà chaud en sortant de la garde-robe. La photo est refusée si un écran s'en sert. */
  constructor(commun = false) {
    this.commun = commun
    if (commun) {
      const { e, plateau } = plateauCommun()
      this.r = e.r
      this.plateau = plateau
    } else {
      this.r = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
      reglerRendu(this.r)
      this.plateau = new Plateau(this.r)
    }
  }

  async prendre(q: Prise): Promise<HTMLCanvasElement> {
    const { r, plateau } = this
    await document.fonts.load('900 100px Figtree').catch(() => null)
    const c = new PerspectiveCamera(CHAMP, q.l / q.h, 0.1, 20)
    if (!(await plateau.habiller(q.look, c)) || (this.commun && !moteurSeul())) throw new Error('Moteur 3D pris par un écran')
    // D'ici à la fin, aucune attente : personne ne peut prendre le moteur au milieu d'une photo.
    const m = plateau.masc, sol = plateau.scene.getObjectByName('sol')!
    r.setPixelRatio(2)
    r.setSize(q.l, q.h, false)
    r.setClearColor(q.fond ?? '#000000', q.fond ? 1 : 0)
    m.calmer()
    m.humeur(q.visage ?? 'neutre')
    m.prendre(q.pose ?? 'repos', true)
    m.maj(0, 0, true)
    // Cadré au buste, l'ombre au sol ne serait qu'une tache dans un coin.
    sol.visible = !['buste', 'tete', 'haut'].includes(q.plan ?? 'pied')
    cadrerPlan(c, q.plan ?? 'pied', ((q.azimut ?? 0) * Math.PI) / 180, q.zoom, sommet(q.look.habits))
    r.render(plateau.scene, c)
    sol.visible = true
    const k = document.createElement('canvas')
    k.width = q.l; k.height = q.h
    const x = k.getContext('2d')!
    x.imageSmoothingQuality = 'high'
    x.drawImage(r.domElement, 0, 0, q.l, q.h)
    return k
  }
  get mesures() { return this.r.info.render }
  fermer() {
    if (this.commun) return rendreMoteur()
    this.plateau.liberer()
    this.r.dispose()
    this.r.forceContextLoss()
  }
}
