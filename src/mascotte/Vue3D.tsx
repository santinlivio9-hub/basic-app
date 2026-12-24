import { useEffect, useRef, useState } from 'react'
import { PerspectiveCamera, Vector3 } from 'three'
import { rendreMoteur } from '../scene3d/moteur.ts'
import { sommet, type Look } from './garderobe.ts'
import { plateauCommun, type Plateau, type Prevu } from './plateau.ts'
import type { NomPose, NomVisage } from './poses.ts'
import { cadrerPlan, CHAMP, type Plan } from './studio.ts'

const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches

interface Props {
  look: Look
  pose: NomPose
  visage: NomVisage
  plan: Plan
  zoom?: number
  /** Change à chaque message : la mascotte parle pendant `duree` secondes. */
  parole?: { id: string; duree: number }
  /** Change à chaque nouvelle tenue : petit saut. */
  saut?: number
  /** Change à chaque tour complet demandé. */
  tour?: number
  onToucher?: () => void
  onPret?: () => void
  onEchec: () => void
  capture?: (f: () => Promise<Blob | null>) => void
  /** Articles qu'on risque d'essayer : leurs tissus se préparent en attendant. */
  prevoir?: Prevu[]
}

/** La mascotte en 3D. Un doigt la fait tourner, un appui la fait réagir. S'arrête quand la page est cachée. */
export default function Vue3D(p: Props) {
  const boite = useRef<HTMLDivElement>(null)
  const props = useRef(p)
  const scene3d = useRef<{ plateau: Plateau; camera: PerspectiveCamera } | null>(null)
  const redessiner = useRef(() => {})
  const tourner = useRef(() => {})
  const [pret, setPret] = useState(false)
  useEffect(() => { props.current = p })

  useEffect(() => {
    const b = boite.current!
    let commun: ReturnType<typeof plateauCommun>
    try { commun = plateauCommun() } catch { props.current.onEchec(); return }
    const { e: { r }, plateau } = commun, { scene } = plateau
    r.domElement.className = 'block size-full touch-pan-y'
    r.setClearColor('#000000', 0)
    const fixe = calme()
    const c = new PerspectiveCamera(CHAMP, 1, 0.1, 20)
    let vivant = true, image = 0, avant = performance.now(), t = 0, az = 0, elan = 0, reste = 0, vise = cadrerPlan(c, props.current.plan, 0, 1, sommet(props.current.look.habits)), habille = false, lent = 0, dpr = Math.min(2, devicePixelRatio)
    const but = new PerspectiveCamera(CHAMP, 1, 0.1, 20), regardCam = vise.clone()
    scene3d.current = { plateau, camera: c }
    b.append(r.domElement)

    const tailler = () => {
      const { clientWidth: l, clientHeight: h } = b
      if (!l || !h) return
      r.setPixelRatio(dpr)
      r.setSize(l, h, false)
      c.aspect = but.aspect = l / h
      if (fixe) redessiner.current()
    }
    const dessiner = (direct: boolean) => {
      const q = props.current
      vise = cadrerPlan(but, q.plan, 0, q.zoom, sommet(q.look.habits))
      const f = direct ? 1 : 0.14
      c.position.lerp(but.position as Vector3, f)
      regardCam.lerp(vise, f)
      c.lookAt(regardCam)
      c.updateProjectionMatrix()
      plateau.masc.groupe.rotation.y = az
      r.render(scene, c)
    }
    const boucle = (n: number) => {
      image = requestAnimationFrame(boucle)
      const dt = Math.min(0.05, (n - avant) / 1000)
      // Téléphone à la peine : on baisse la définition plutôt que la fluidité.
      lent = n - avant > 34 ? lent + 1 : Math.max(0, lent - 0.5)
      if (lent > 40 && dpr > 1) { dpr = Math.max(1, dpr - 0.5); lent = 0; tailler() }
      avant = n
      t += dt
      if (!habille) return
      if (!appui && reste <= 0) { az += elan * dt; elan *= Math.exp(-dt * 3); if (Math.abs(elan) < 0.2) az *= Math.exp(-dt * 1.4) }
      // Un tour complet : vite au milieu, doux aux deux bouts.
      if (reste > 0) { const a = Math.min(reste, dt * (1.6 + 9 * Math.sin((1 - reste / (Math.PI * 2)) * Math.PI))); az += a; reste -= a; if (reste <= 0) az -= Math.PI * 2 }
      plateau.masc.maj(t, dt)
      dessiner(false)
    }
    tourner.current = () => { if (reste <= 0) { reste = Math.PI * 2; elan = 0 } }
    redessiner.current = () => { if (vivant && habille) { plateau.masc.maj(0, 0, true); dessiner(true) } }

    let appui: { x: number; y: number; bouge: boolean } | null = null
    const bas = (e: PointerEvent) => { appui = { x: e.clientX, y: e.clientY, bouge: false }; elan = 0; viser(e) }
    const viser = (e: PointerEvent) => { const q = b.getBoundingClientRect(); plateau.masc.regarder(((e.clientX - q.left) / q.width) * 2 - 1, 1 - ((e.clientY - q.top) / q.height) * 2) }
    const bouger = (e: PointerEvent) => {
      if (!appui) return
      const dx = e.clientX - appui.x
      if (!appui.bouge && Math.abs(dx) < 7) return
      if (!appui.bouge) { appui.bouge = true; appui.x = e.clientX; r.domElement.setPointerCapture(e.pointerId); return }
      appui.x = e.clientX
      az += dx * 0.011
      elan = dx * 0.35
      if (fixe) redessiner.current()
    }
    const haut = () => {
      if (appui && !appui.bouge) { if (!fixe) plateau.masc.sauter(); props.current.onToucher?.() }
      appui = null
      setTimeout(() => plateau.masc.regarder(0, 0), 900)
    }
    const quitter = () => { appui = null; plateau.masc.regarder(0, 0) }
    const el = r.domElement
    el.addEventListener('pointerdown', bas); el.addEventListener('pointermove', bouger); el.addEventListener('pointerup', haut); el.addEventListener('pointercancel', quitter)
    const voir = () => { cancelAnimationFrame(image); if (!document.hidden && !fixe) { avant = performance.now(); image = requestAnimationFrame(boucle) } }
    document.addEventListener('visibilitychange', voir)
    const perdu = () => props.current.onEchec()
    el.addEventListener('webglcontextlost', perdu)
    const obs = new ResizeObserver(tailler)
    obs.observe(b)
    tailler()
    void plateau.habiller(props.current.look, c).then((ok) => {
      if (!vivant || !ok) return
      habille = true
      dessiner(true)
      setPret(true)
      props.current.onPret?.()
      if (fixe) redessiner.current(); else voir()
    }, () => vivant && props.current.onEchec())
    props.current.capture?.(() => { plateau.masc.groupe.rotation.y = 0; r.render(scene, c); return new Promise((ok) => el.toBlob(ok, 'image/webp', 0.85)) })
    return () => {
      vivant = false
      cancelAnimationFrame(image)
      obs.disconnect()
      document.removeEventListener('visibilitychange', voir)
      el.removeEventListener('webglcontextlost', perdu)
      el.removeEventListener('pointerdown', bas); el.removeEventListener('pointermove', bouger); el.removeEventListener('pointerup', haut); el.removeEventListener('pointercancel', quitter)
      if (el.parentElement === b) el.remove()
      plateau.quitter()
      rendreMoteur()
      scene3d.current = null
    }
  }, [])

  useEffect(() => {
    if (!pret) return
    let actuel = true
    const q = scene3d.current
    // L'échange se voit à l'image suivante. Animations réduites : rien ne tourne, on redessine.
    void q?.plateau.habiller(p.look, q.camera, !calme()).then((ok) => { if (ok && actuel) { boite.current!.dataset.tenue = q.plateau.masc.tenue; if (calme()) redessiner.current() } }, () => actuel && props.current.onEchec())
    return () => { actuel = false }
  }, [p.look, pret])
  useEffect(() => {
    const q = scene3d.current
    // Sans animation, rien ne se dessine en continu : pas de coulisse.
    if (pret && q && p.prevoir && !calme()) return q.plateau.chauffer(p.prevoir, q.camera)
  }, [p.prevoir, pret])
  const posee = useRef(false)
  useEffect(() => {
    const m = scene3d.current?.plateau.masc
    m?.prendre(p.pose)
    m?.humeur(p.visage)
    // Elle arrive déjà en pose ; ensuite, l'animation l'amène en douceur d'une pose et d'un cadrage à l'autre.
    if (!posee.current || calme()) redessiner.current()
    posee.current = pret
  }, [p.pose, p.visage, p.plan, p.zoom, pret])
  useEffect(() => { if (p.parole) scene3d.current?.plateau.masc.parler(p.parole.duree) }, [p.parole])
  useEffect(() => { if (p.tour) tourner.current() }, [p.tour])
  useEffect(() => { if (p.saut && !calme()) scene3d.current?.plateau.masc.sauter() }, [p.saut])

  return <div ref={boite} data-pret={pret} className={`size-full transition-opacity duration-250 ${pret ? 'opacity-100' : 'opacity-0'}`} />
}
