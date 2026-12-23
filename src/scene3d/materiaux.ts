import { Color, MeshStandardMaterial } from 'three'
import { DECLARATIONS, type Ecorche, PEINTURE } from './mannequin/ecorche.ts'

/** Bruit doux et sa pente, pour un relief sans image à télécharger. */
const BRUIT = `
float hasard(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float bruit(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hasard(i), hasard(i + vec3(1,0,0)), f.x), mix(hasard(i + vec3(0,1,0)), hasard(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hasard(i + vec3(0,0,1)), hasard(i + vec3(1,0,1)), f.x), mix(hasard(i + vec3(0,1,1)), hasard(i + vec3(1,1,1)), f.x), f.y), f.z);
}
// Relief à partir d'une hauteur, avec les dérivées de l'écran. Il s'efface de loin, avant de scintiller.
vec3 relief(vec3 n, vec3 vue, float h, float force) {
  vec3 dx = dFdx(vue), dy = dFdy(vue), r1 = cross(dy, n), r2 = cross(n, dx);
  float det = dot(dx, r1);
  // Pente bornée : sans ça, un sillon franchi dans un même pixel laisse des points noirs.
  vec2 dh = vec2(dFdx(h), dFdy(h)) * force, pas = vec2(length(dx), length(dy));
  dh = clamp(dh, -0.9 * pas, 0.9 * pas);
  return normalize(abs(det) * n - sign(det) * (dh.x * r1 + dh.y * r2));
}`

export interface Uniformes {
  uReglage: { value: number }
}

/** Grain du simili sur les coussins (rugosité 0,72), pointillé du caoutchouc (0,8), peau d'orange de la peinture. */
const GRAIN = `#include <normal_fragment_maps>
float echelle = length(fwidth(vLieu));
float souple = step(0.7, vMatiere.x), gomme = step(0.78, vMatiere.x);
float finesse = mix(210.0, mix(330.0, 520.0, gomme), souple);
float visible = 1.0 - smoothstep(0.25, 0.8, echelle * finesse);
if (visible > 0.0 && vMatiere.y < 0.8) {
  float h = bruit(vLieu * finesse);
  if (souple > 0.5) h = abs(h - 0.5) * 2.0;
  normal = relief(normal, -vViewPosition, h, visible * mix(0.00012, 0.0006, souple));
}`

/** Matériau unique de la machine : couleur, rugosité et métal viennent des sommets. */
export function materiauMachine(u: Uniformes): MeshStandardMaterial {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 })
  m.onBeforeCompile = (s) => {
    s.uniforms.uReglage = u.uReglage
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 matiere;\nattribute float regle;\nvarying vec2 vMatiere;\nvarying float vRegle;\nvarying vec3 vLieu;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMatiere = matiere;\nvRegle = regle;\nvLieu = position;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uReglage;\nvarying vec2 vMatiere;\nvarying float vRegle;\nvarying vec3 vLieu;' + BRUIT)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vMatiere.x;')
      .replace('#include <normal_fragment_maps>', GRAIN)
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMatiere.y * (1.0 - 0.8 * uReglage * vRegle);')
      // Réglages : la machine passe en gris, seules les pièces à régler sont orange.
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 repere = vec3(1.0, 0.17, 0.0);\ndiffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.025 + 0.6 * dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722))), repere, vRegle), uReglage);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += repere * 0.35 * uReglage * vRegle;')
  }
  return m
}

export interface Teintes {
  /** Muscle au repos, puis les trois niveaux d'effort. */
  efforts: [repos: string, leger: string, moyen: string, fort: string]
  /** Os affleurants, tendons, mains et visage. */
  tendon: string
  chaussure: string
}

/** Couleurs de l'écorché, un peu plus sombres que dans l'interface : l'éclairage les remonte. */
export const TEINTES: Record<'sombre' | 'clair' | 'vignette', Teintes> = {
  sombre: { efforts: ['#77767c', '#9a5e6c', '#d0476a', '#ff1f5c'], tendon: '#aeaaa8', chaussure: '#8d8d93' },
  clair: { efforts: ['#98979d', '#cf96a2', '#e85a7f', '#f5164f'], tendon: '#c6c1bd', chaussure: '#a9a9b0' },
  vignette: { efforts: ['#807f85', '#ac6b79', '#dc4f73', '#ff1f5c'], tendon: '#b5b0ae', chaussure: '#97979d' },
}

/** Corps écorché : chaque muscle, ses fibres et ses sillons sont calculés au pixel (voir `mannequin/ecorche.ts`). */
export function materiauCorps(t: Teintes, u: Uniformes, e: Ecorche): MeshStandardMaterial {
  const m = new MeshStandardMaterial({ color: t.chaussure, roughness: 0.6, metalness: 0 })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      uReglage: u.uReglage, uDonnees: { value: e.donnees }, uProches: { value: e.proches }, uOrigine: { value: e.origine }, uTaille: { value: e.taille },
      uEfforts: { value: t.efforts.map((c) => new Color(c)) }, uTendon: { value: new Color(t.tendon) },
    })
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float chaussure;\nvarying float vChaussure;\nvarying vec3 vLieu;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvChaussure = chaussure;\nvLieu = position;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uReglage;\nvarying float vChaussure;\nvarying vec3 vLieu;' + BRUIT + DECLARATIONS)
      .replace('#include <color_fragment>', `#include <color_fragment>${PEINTURE}
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.7 * dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2))), uReglage * 0.85);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, 0.44, chair);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = relief(normal, -vViewPosition, bosse, 1.0);')
  }
  return m
}
