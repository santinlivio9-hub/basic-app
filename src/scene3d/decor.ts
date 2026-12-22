import { BackSide, BoxGeometry, Color, DirectionalLight, FrontSide, HemisphereLight, Mesh, MeshBasicMaterial, PCFShadowMap, PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, SRGBColorSpace, NeutralToneMapping, type Texture, Vector3, type WebGLRenderer } from 'three'

/** Petit studio : murs sombres et trois panneaux lumineux, pour les reflets des tubes. */
function studio(): Scene {
  const s = new Scene()
  const boite = (l: number, h: number, p: number, x: number, y: number, z: number, c: Color, dedans = false) => {
    const m = new Mesh(new BoxGeometry(l, h, p), new MeshBasicMaterial({ color: c, side: dedans ? BackSide : FrontSide }))
    m.position.set(x, y, z)
    s.add(m)
  }
  boite(20, 12, 20, 0, 4, 0, new Color(0.34, 0.33, 0.32), true)
  boite(9, 0.2, 9, 0, 9, 0, new Color(5, 4.9, 4.7))
  boite(0.2, 5, 7, -9, 4, 2, new Color(3.2, 3.2, 3.3))
  boite(7, 5, 0.2, 3, 4, 9, new Color(2.2, 2.1, 2))
  return s
}

export function reglerRendu(r: WebGLRenderer): void {
  r.shadowMap.enabled = true
  r.shadowMap.type = PCFShadowMap
  r.outputColorSpace = SRGBColorSpace
  r.toneMapping = NeutralToneMapping
  r.toneMappingExposure = 1
}

/** Lumières, reflets et ombre au sol. Rend de quoi tout libérer. */
export function eclairer(scene: Scene, r: WebGLRenderer, sombre: boolean): () => void {
  const g = new PMREMGenerator(r)
  const st = studio()
  const cible = g.fromScene(st, 0.03)
  g.dispose()
  st.traverse((o) => { if (o instanceof Mesh) { o.geometry.dispose(); (o.material as MeshBasicMaterial).dispose() } })
  const env: Texture = cible.texture
  scene.environment = env
  scene.environmentIntensity = 0.62
  const ciel = new HemisphereLight(0xfff8ee, 0x6b6259, 0.55)
  const soleil = new DirectionalLight(0xfff4e6, 2.1)
  soleil.position.set(-2.2, 4.2, 3)
  soleil.target.position.set(0.1, 0.6, 0.2)
  soleil.castShadow = true
  soleil.shadow.mapSize.set(1024, 1024)
  Object.assign(soleil.shadow.camera, { left: -1.7, right: 1.7, top: 1.7, bottom: -1.7, near: 1.5, far: 9 })
  soleil.shadow.bias = -0.0006
  soleil.shadow.normalBias = 0.012
  soleil.shadow.radius = 5
  const sol = new Mesh(new PlaneGeometry(9, 9), new ShadowMaterial({ opacity: sombre ? 0.42 : 0.2 }))
  sol.rotation.x = -Math.PI / 2
  sol.receiveShadow = true
  scene.add(ciel, soleil, soleil.target, sol)
  return () => {
    scene.remove(ciel, soleil, soleil.target, sol)
    sol.geometry.dispose()
    sol.material.dispose()
    soleil.dispose()
    cible.dispose()
    scene.environment = null
  }
}

export type Vue = 'trois-quarts' | 'face' | 'profil' | 'dessus'

/** Champ vertical de la caméra, en degrés. */
export const CHAMP = 26

export interface Cadrage {
  position: Vector3
  cible: Vector3
}

/** Place la caméra pour que tous les points tiennent dans l'image, au plus près. `azimut` est propre à chaque machine. */
export function cadrer(points: Vector3[], vue: Vue, azimut: number, champ: number, aspect: number, marge = 1.06): Cadrage {
  const [az, haut] = vue === 'face' ? [0, 6] : vue === 'profil' ? [-90, 6] : vue === 'dessus' ? [0, 88] : [azimut, 15]
  const a = (az * Math.PI) / 180, h = (haut * Math.PI) / 180
  const recul = new Vector3(Math.sin(a) * Math.cos(h), Math.sin(h), Math.cos(a) * Math.cos(h))
  const droite = new Vector3(Math.cos(a), 0, -Math.sin(a))
  const dessus = recul.clone().cross(droite)
  const th = Math.tan((champ * Math.PI) / 360) / marge, tl = th * aspect
  const p = points.map((q) => ({ x: q.dot(droite), y: q.dot(dessus), z: q.dot(recul) }))
  // Chaque bord de l'image est un plan : la caméra se place à l'intersection la plus proche dans chaque direction.
  const borne = (f: (q: { x: number; y: number; z: number }) => number) => p.reduce((m, q) => Math.max(m, f(q)), -Infinity)
  const xp = borne((q) => q.x + q.z * tl), xm = borne((q) => -q.x + q.z * tl), yp = borne((q) => q.y + q.z * th), ym = borne((q) => -q.y + q.z * th)
  const d = Math.max((xp + xm) / (2 * tl), (yp + ym) / (2 * th))
  const cx = (xp - xm) / 2, cy = (yp - ym) / 2
  const fond = (Math.max(...p.map((q) => q.z)) + Math.min(...p.map((q) => q.z))) / 2
  const en = (z: number) => droite.clone().multiplyScalar(cx).addScaledVector(dessus, cy).addScaledVector(recul, z)
  return { position: en(d), cible: en(fond) }
}
