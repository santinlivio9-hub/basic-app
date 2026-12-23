import { BackSide, BoxGeometry, Color, DirectionalLight, HemisphereLight, Mesh, MeshBasicMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, SRGBColorSpace, Vector3, WebGLRenderer } from 'three'

/** Lumière de la mascotte : grand panneau chaud devant, contre-jour froid derrière. */
export function allumer(scene: Scene, r: WebGLRenderer): () => void {
  r.shadowMap.enabled = true
  r.shadowMap.type = PCFShadowMap
  r.outputColorSpace = SRGBColorSpace
  r.toneMapping = NeutralToneMapping
  r.toneMappingExposure = 1.02
  const st = new Scene()
  const pan = (l: number, h: number, p: number, x: number, y: number, z: number, c: [number, number, number], dedans = false) => { const m = new Mesh(new BoxGeometry(l, h, p), new MeshBasicMaterial({ color: new Color(...c), side: dedans ? BackSide : 0 })); m.position.set(x, y, z); st.add(m) }
  pan(20, 14, 20, 0, 4, 0, [0.42, 0.4, 0.42], true)
  pan(7, 5, 0.2, -4, 6, 8, [5, 4.8, 4.5])
  pan(0.2, 6, 6, 9, 4, 2, [2.2, 2.3, 2.6])
  pan(10, 0.2, 10, 0, 10.5, 0, [2.6, 2.6, 2.7])
  const g = new PMREMGenerator(r), env = g.fromScene(st, 0.04)
  g.dispose()
  st.traverse((o) => { if (o instanceof Mesh) { o.geometry.dispose(); (o.material as MeshBasicMaterial).dispose() } })
  scene.environment = env.texture
  scene.environmentIntensity = 0.62
  const ciel = new HemisphereLight(0xffffff, 0x8a7468, 0.7)
  const cle = new DirectionalLight(0xfff2e4, 2.1)
  cle.position.set(-1.6, 3.6, 3.2)
  cle.target.position.set(0, 0.9, 0)
  cle.castShadow = true
  cle.shadow.mapSize.set(1024, 1024)
  Object.assign(cle.shadow.camera, { left: -0.95, right: 0.95, top: 1.15, bottom: -1.15, near: 1, far: 8 })
  cle.shadow.bias = -0.0008
  cle.shadow.normalBias = 0.012
  cle.shadow.radius = 5
  const contre = new DirectionalLight(0xdfe9ff, 1.1)
  contre.position.set(2.4, 2.6, -2.6)
  const sol = new Mesh(new PlaneGeometry(6, 6), new ShadowMaterial({ opacity: 0.3 }))
  sol.rotation.x = -Math.PI / 2
  sol.receiveShadow = true
  sol.name = 'sol'
  scene.add(ciel, cle, cle.target, contre, sol)
  return () => { scene.remove(ciel, cle, cle.target, contre, sol); sol.geometry.dispose(); sol.material.dispose(); cle.dispose(); env.dispose(); scene.environment = null }
}

export type Plan = 'pied' | 'buste' | 'tete' | 'jambes' | 'chaussures' | 'haut'
/** Centre visé et hauteur cadrée, en mètres. */
const PLANS: Record<Plan, [number, number]> = { pied: [0.86, 1.95], buste: [1.13, 1.32], tete: [1.36, 0.86], jambes: [0.36, 0.86], chaussures: [0.12, 0.42], haut: [0.8, 0.72] }
export const CHAMP = 24
export function cadrerPlan(c: PerspectiveCamera, plan: Plan, azimut = 0, zoom = 1, sommet = 0): Vector3 {
  let [y, h] = PLANS[plan]
  const trop = (plan === 'tete' || plan === 'buste' || plan === 'pied') ? sommet + 0.03 - y - h / 2 : 0
  if (trop > 0) { y += trop / 2; h += trop }
  // En hauteur étroite, la largeur commande.
  const d = (Math.max(h, (h * 0.62) / c.aspect) * zoom) / 2 / Math.tan((c.fov * Math.PI) / 360)
  const cible = new Vector3(0, y, 0)
  c.position.set(Math.sin(azimut) * d, y + d * 0.07, Math.cos(azimut) * d)
  c.lookAt(cible)
  c.updateProjectionMatrix()
  return cible
}
