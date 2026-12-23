/*
 * Page de travail, jamais chargée par l'appli : elle rend une machine en image pour les vignettes et les contrôles.
 * Pilotée par scripts/vignettes.mjs et scripts/captures3d.mjs.
 */
import { PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three'
import { effortsMachine } from '../catalogue/efforts.ts'
import { LOOK_DEFAUT, type Habits, type Perso } from '../mascotte/garderobe.ts'
import { MascotteSurMachine } from '../mascotte/surMachine.ts'
import { assembler } from './assemblage.ts'
import { serie } from './cycle.ts'
import { cadrer, CHAMP, eclairer, versVisage, type Vue } from './decor.ts'
import { MODELES_3D } from './machines/index.ts'
import { TEINTES } from './materiaux.ts'
import { reglerRendu } from './moteur.ts'

interface Demande { id: string; vue: Vue; t: number; l: number; h: number; sombre?: boolean; teintes?: keyof typeof TEINTES; fond?: string; reglages?: boolean; zoom?: number; echelle?: number; qualite?: number; azimut?: number; marge?: number; cible?: [number, number, number]; /** Une mascotte à la place du mannequin. */ perso?: Perso; habits?: Partial<Habits>; /** Secondes de série déjà faites : fatigue, visage et sueur de ce moment. */ effort?: number }

let rendu: WebGLRenderer | null = null
const cache = new Map<string, { scene: Scene; poser: (t: number) => void; points: Vector3[]; regler: (v: number) => void; passager?: MascotteSurMachine }>()

async function rendre(q: Demande): Promise<string> {
  if (!rendu) {
    rendu = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
    reglerRendu(rendu)
    document.body.append(rendu.domElement)
  }
  rendu.setPixelRatio(q.echelle ?? 1)
  rendu.setSize(q.l, q.h)
  const m = MODELES_3D[q.id]!()
  const cle = `${q.id}-${q.sombre}-${q.teintes}-${q.perso}-${JSON.stringify(q.habits)}`
  let s = cache.get(cle)
  if (!s) {
    const scene = new Scene()
    eclairer(scene, rendu, !!q.sombre)
    const passager = q.perso && await MascotteSurMachine.creer(q.id, { perso: q.perso, fond: '', habits: { ...LOOK_DEFAUT[q.perso].habits, ...q.habits } })
    const a = assembler(q.id, effortsMachine(q.id), TEINTES[q.teintes ?? (q.sombre ? 'sombre' : 'clair')], passager || undefined)
    scene.add(a.groupe)
    s = { scene, poser: a.poser, points: a.points, regler: (v) => { a.uniformes.uReglage.value = v }, ...(passager && { passager }) }
    cache.set(cle, s)
  }
  if (q.effort && s.passager) for (let i = Math.max(0, q.effort * 30 - 240); i <= q.effort * 30; i++) { const e = serie(i / 30, m.cycle); s.passager.vivre(i / 30, 1 / 30, e); s.poser(e.t) }
  else s.poser(q.t)
  s.regler(q.reglages ? 1 : 0)
  rendu.setClearColor(q.fond ?? '#000000', q.fond ? 1 : 0)
  const c = new PerspectiveCamera(CHAMP, q.l / q.h, 0.1, 30)
  const k = cadrer(s.points, q.vue, q.azimut ?? (q.perso ? versVisage(m) : m.azimut), CHAMP, q.l / q.h, q.marge)
  if (q.cible) { k.position.sub(k.cible).divideScalar(q.zoom ?? 1).add(new Vector3(...q.cible)); k.cible.set(...q.cible) }
  c.position.copy(k.position)
  c.lookAt(k.cible)
  rendu.render(s.scene, c)
  document.title = JSON.stringify({ ...rendu.info.render })
  if (!q.echelle) return rendu.domElement.toDataURL('image/webp', q.qualite ?? 0.86)
  // Rendu au double puis réduit : bords propres sur les petites images.
  const petit = document.createElement('canvas')
  petit.width = q.l
  petit.height = q.h
  const x = petit.getContext('2d')!
  x.imageSmoothingQuality = 'high'
  x.drawImage(rendu.domElement, 0, 0, q.l, q.h)
  return petit.toDataURL('image/webp', q.qualite ?? 0.86)
}

Object.assign(window, { rendre, modeles: Object.keys(MODELES_3D), pret: true })
