import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import { NoToneMapping, PerspectiveCamera, Vector3 } from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { Machine } from '../catalogue/types.ts'
import { Segments } from '../ui/base.tsx'
import { Icone } from '../ui/icones.tsx'
import { assembler, type Scene3D } from './assemblage.ts'
import { avancement } from './cycle.ts'
import { cadrer, CHAMP, eclairer, reglerRendu, type Vue } from './decor.ts'
import { MODELES_3D } from './machines/index.ts'
import { TEINTES } from './materiaux.ts'

const VUES: { v: Vue; nom: string }[] = [{ v: 'trois-quarts', nom: '3/4' }, { v: 'face', nom: 'Face' }, { v: 'profil', nom: 'Profil' }, { v: 'dessus', nom: 'Dessus' }]
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches

interface Props {
  machine: Machine
  vue: { v: Vue; n: number }
  lecture: boolean
  reglages: boolean
  onTourne: () => void
  onPret: () => void
  onEchec: () => void
}

function Scene({ machine, vue, lecture, reglages, onTourne, onPret, onEchec }: Props) {
  const { gl, scene, camera, size, invalidate, setDpr } = useThree()
  const s = useRef<Scene3D | null>(null)
  const c = useRef<OrbitControls | null>(null)
  const temps = useRef(0)
  const vol = useRef<{ p0: Vector3; c0: Vector3; p1: Vector3; c1: Vector3; x: number } | null>(null)
  const mesure = useRef({ n: 0, somme: 0, dpr: gl.getPixelRatio() })
  const azimut = useRef(0)
  const tour = useRef<number | undefined>(undefined)

  // Construction, et destruction complète en quittant la fiche.
  useEffect(() => {
    const clair = document.documentElement.dataset.theme === 'clair'
    const modele = MODELES_3D[machine.modele3d!]!()
    azimut.current = modele.azimut
    tour.current = modele.cycle
    reglerRendu(gl)
    const eteindre = eclairer(scene, gl, !clair)
    const a = assembler(modele, machine.muscles, TEINTES[clair ? 'clair' : 'sombre'])
    scene.add(a.groupe)
    s.current = a
    const o = new OrbitControls(camera, gl.domElement)
    o.enablePan = false
    o.enableDamping = false
    o.rotateSpeed = 0.8
    o.maxPolarAngle = Math.PI * 0.52
    const bouge = () => invalidate()
    const prend = () => { vol.current = null; onTourne() }
    o.addEventListener('change', bouge)
    o.addEventListener('start', prend)
    c.current = o
    const perdu = (e: Event) => { e.preventDefault(); onEchec() }
    gl.domElement.addEventListener('webglcontextlost', perdu)
    onPret()
    return () => {
      gl.domElement.removeEventListener('webglcontextlost', perdu)
      o.dispose()
      scene.remove(a.groupe)
      a.liberer()
      eteindre()
      gl.toneMapping = NoToneMapping
      s.current = null
      c.current = null
    }
    // La scène dépend seulement de la machine : les rappels du parent ne la reconstruisent pas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [machine, gl, scene, camera])

  // Changement de vue : la caméra glisse en 250 ms, ou saute si les animations sont réduites.
  useEffect(() => {
    const a = s.current, o = c.current
    if (!a || !o || !(camera instanceof PerspectiveCamera)) return
    const k = cadrer(a.points, vue.v, azimut.current, CHAMP, size.width / size.height)
    const d = k.position.distanceTo(k.cible)
    o.minDistance = d * 0.3
    o.maxDistance = d * 1.4
    if (vue.n === 0 || calme()) { camera.position.copy(k.position); o.target.copy(k.cible); o.update() }
    else vol.current = { p0: camera.position.clone(), c0: o.target.clone(), p1: k.position, c1: k.cible, x: 0 }
    invalidate()
  }, [vue, machine, camera, size.width, size.height, invalidate])

  useEffect(() => { invalidate() }, [reglages, lecture, invalidate])

  useFrame((_, dt) => {
    const a = s.current, o = c.current
    if (!a || !o) return
    const pas = Math.min(dt, 0.1)
    const w = vol.current
    if (w) {
      w.x = Math.min(1, w.x + pas / 0.25)
      const e = w.x * w.x * (3 - 2 * w.x)
      // On tourne autour de la machine au lieu de la traverser.
      const r0 = w.p0.clone().sub(w.c0), r1 = w.p1.clone().sub(w.c1)
      o.target.lerpVectors(w.c0, w.c1, e)
      camera.position.copy(r0).lerp(r1, e).setLength(r0.length() + (r1.length() - r0.length()) * e).add(o.target)
      o.update()
      if (w.x === 1) vol.current = null
      invalidate()
    }
    const u = a.uniformes.uReglage, but = reglages ? 1 : 0
    if (u.value !== but) {
      u.value = calme() ? but : but > u.value ? Math.min(but, u.value + pas * 5) : Math.max(but, u.value - pas * 5)
      invalidate()
    }
    if (lecture) {
      temps.current += pas
      a.poser(avancement(temps.current, tour.current))
      // Téléphone à la peine : on baisse la définition plutôt que la fluidité.
      const m = mesure.current
      m.somme += dt
      if (++m.n === 45) {
        if (m.somme / 45 > 0.021 && m.dpr > 1) { m.dpr = Math.max(1, m.dpr - 0.5); setDpr(m.dpr) }
        m.n = 0
        m.somme = 0
      }
    }
  })
  return null
}

const classe = (actif: boolean) => `flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-3 font-semibold transition-colors duration-150 ${actif ? 'bg-encre text-fond' : 'bg-surface active:bg-surface-2'}`

/** La machine animée. Un seul canvas, monté à la demande par la fiche et détruit avec elle. */
export default function Visionneuse({ machine, onEchec }: { machine: Machine; onEchec: () => void }) {
  const [vue, changerVue] = useState<{ v: Vue; n: number }>({ v: 'trois-quarts', n: 0 })
  const [libre, liberer] = useState(false)
  const [lecture, lire] = useState(() => !calme())
  const [reglages, montrer] = useState(false)
  const [visible, voir] = useState(true)
  const [pret, estPret] = useState(false)
  const [{ reglages: aRegler, charge }] = useState(() => MODELES_3D[machine.modele3d!]!())
  const cadre = useRef<HTMLDivElement>(null)

  // Hors de l'écran, plus rien n'est dessiné.
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => voir(e!.isIntersecting))
    o.observe(cadre.current!)
    return () => o.disconnect()
  }, [])

  return (
    <div data-pret={pret}>
      <div ref={cadre} role="img" aria-label={`${machine.nomFr} en 3D, mouvement en boucle`} className="relative aspect-[1/1.02] w-full overflow-hidden rounded-l bg-surface">
        <Canvas
          dpr={[1, 2]}
          shadows
          frameloop={!visible ? 'never' : lecture ? 'always' : 'demand'}
          camera={{ fov: CHAMP, near: 0.1, far: 30 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <Scene machine={machine} vue={vue} lecture={lecture} reglages={reglages} onTourne={() => liberer(true)} onPret={() => estPret(true)} onEchec={onEchec} />
        </Canvas>
      </div>
      <div className="mt-2 grid gap-2">
        <Segments nom="Vue" valeur={libre ? ('' as Vue) : vue.v} options={VUES} onChange={(v) => { liberer(false); changerVue((x) => ({ v, n: x.n + 1 })) }} />
        <div className="flex gap-2">
          <button type="button" className={classe(false)} onClick={() => lire(!lecture)}><Icone nom={lecture ? 'pause' : 'lecture'} taille={20} />{lecture ? 'Pause' : 'Lecture'}</button>
          {aRegler.length > 0 && <button type="button" aria-pressed={reglages} className={classe(reglages)} onClick={() => montrer(!reglages)}><Icone nom="reglage" taille={20} />Réglages</button>}
        </div>
        {reglages && <p className="px-1 text-[15px] text-encre-2">En orange, à régler avant de commencer : {aRegler.join(', ').toLowerCase()}.{charge !== 'autre' && ' La broche de la pile règle la charge.'}</p>}
      </div>
    </div>
  )
}
