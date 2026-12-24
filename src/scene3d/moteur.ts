import { MeshBasicMaterial, Mesh, PCFShadowMap, PMREMGenerator, SRGBColorSpace, NeutralToneMapping, WebGLRenderer, type Scene, type Texture, type WebGLRenderTarget } from 'three'

/*
 * Un seul moteur 3D pour toute l'appli : machines, garde-robe et discussion.
 * Presque tout le temps d'ouverture part à préparer les programmes graphiques. Ils appartiennent au moteur : tant qu'il vit,
 * changer de personnage, de machine ou d'écran ne les refait pas.
 */
export interface Moteur { r: WebGLRenderer; perdu: boolean; reflets: Map<string, WebGLRenderTarget>; fins: Set<() => void> }

/** Après la dernière vue fermée, le moteur attend ce temps avant d'être libéré. */
const VEILLE = 90_000
let moteur: Moteur | null = null
let minuterie: ReturnType<typeof setTimeout> | undefined
let usages = 0

export function reglerRendu(r: WebGLRenderer): void {
  r.shadowMap.enabled = true
  r.shadowMap.type = PCFShadowMap
  r.outputColorSpace = SRGBColorSpace
  r.toneMapping = NeutralToneMapping
  r.toneMappingExposure = 1
  // Relire le journal de chaque programme bloque la page pendant toute sa préparation.
  r.debug.checkShaderErrors = import.meta.env.DEV
}

function fermer() {
  clearTimeout(minuterie)
  const m = moteur
  moteur = null
  if (!m) return
  for (const f of m.fins) f()
  for (const c of m.reflets.values()) c.dispose()
  m.r.dispose()
  m.r.forceContextLoss()
}

/** Le moteur commun, créé au premier besoin. Lève une erreur si l'appareil n'a pas de 3D. */
export function prendreMoteur(): Moteur {
  clearTimeout(minuterie)
  if (moteur?.perdu) fermer()
  if (!moteur) {
    const r = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    reglerRendu(r)
    const m: Moteur = { r, perdu: false, reflets: new Map(), fins: new Set() }
    r.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); m.perdu = true })
    moteur = m
  }
  usages++
  return moteur
}

/** Vrai si personne d'autre ne s'en sert : une photo ne vole pas l'image d'un écran ouvert. */
export const moteurSeul = (): boolean => usages <= 1

export function rendreMoteur(): void {
  usages = Math.max(0, usages - 1)
  clearTimeout(minuterie)
  if (!usages) minuterie = setTimeout(fermer, VEILLE)
}

/** Reflets d'un studio lumineux, calculés une fois par moteur. */
export function reflets(r: WebGLRenderer, nom: string, studio: () => Scene, flou: number): { image: Texture; liberer: () => void } {
  const commun = moteur?.r === r ? moteur.reflets : null
  let cible = commun?.get(nom)
  if (!cible) {
    const g = new PMREMGenerator(r), st = studio()
    cible = g.fromScene(st, flou)
    g.dispose()
    st.traverse((o) => { if (o instanceof Mesh) { o.geometry.dispose(); (o.material as MeshBasicMaterial).dispose() } })
    commun?.set(nom, cible)
  }
  const c = cible
  return { image: c.texture, liberer: () => { if (!commun) c.dispose() } }
}
