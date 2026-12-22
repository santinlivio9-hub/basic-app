/*
 * Page de travail, jamais chargée par l'appli : elle rend une machine en image pour les vignettes et les contrôles.
 * Pilotée par scripts/vignettes.mjs et scripts/captures3d.mjs.
 */
import { PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three'
import { MACHINES } from '../catalogue/machines.ts'
import { assembler } from './assemblage.ts'
import { cadrer, CHAMP, eclairer, reglerRendu, type Vue } from './decor.ts'
import { MODELES_3D } from './machines/index.ts'
import { TEINTES } from './materiaux.ts'

interface Demande { id: string; vue: Vue; t: number; l: number; h: number; sombre?: boolean; teintes?: keyof typeof TEINTES; fond?: string; reglages?: boolean; zoom?: number; echelle?: number; qualite?: number; azimut?: number; marge?: number; cible?: [number, number, number] }

let rendu: WebGLRenderer | null = null
const cache = new Map<string, { scene: Scene; poser: (t: number) => void; points: Vector3[]; regler: (v: number) => void }>()

function rendre(q: Demande): string {
  if (!rendu) {
    rendu = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
    reglerRendu(rendu)
    document.body.append(rendu.domElement)
  }
  rendu.setPixelRatio(q.echelle ?? 1)
  rendu.setSize(q.l, q.h)
  const m = MODELES_3D[q.id]!()
  const cle = `${q.id}-${q.sombre}-${q.teintes}`
  let s = cache.get(cle)
  if (!s) {
    const scene = new Scene()
    eclairer(scene, rendu, !!q.sombre)
    const a = assembler(m, MACHINES.find((x) => x.modele3d === q.id)!.muscles, TEINTES[q.teintes ?? (q.sombre ? 'sombre' : 'clair')])
    scene.add(a.groupe)
    s = { scene, poser: a.poser, points: a.points, regler: (v) => { a.uniformes.uReglage.value = v } }
    cache.set(cle, s)
  }
  s.poser(q.t)
  s.regler(q.reglages ? 1 : 0)
  rendu.setClearColor(q.fond ?? '#000000', q.fond ? 1 : 0)
  const c = new PerspectiveCamera(CHAMP, q.l / q.h, 0.1, 30)
  const k = cadrer(s.points, q.vue, q.azimut ?? m.azimut, CHAMP, q.l / q.h, q.marge)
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
