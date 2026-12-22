import { MeshStandardMaterial } from 'three'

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
  return normalize(abs(det) * n - sign(det) * force * (dFdx(h) * r1 + dFdy(h) * r2));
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
  corps: string
  principal: string
  secondaire: string
}

/** Couleurs du mannequin, un peu plus sombres que dans l'interface : l'éclairage les remonte. */
export const TEINTES: Record<'sombre' | 'clair' | 'vignette', Teintes> = {
  sombre: { corps: '#8d8d93', principal: '#ff2763', secondaire: '#a3445c' },
  clair: { corps: '#a9a9b0', principal: '#ff2763', secondaire: '#e58fa2' },
  vignette: { corps: '#97979d', principal: '#ff2763', secondaire: '#b85a70' },
}

/** Peau : les muscles sont des distances interpolées, seuillées au pixel. Le bord reste net même sur un maillage léger. */
export function materiauCorps(t: Teintes, u: Uniformes): MeshStandardMaterial {
  const m = new MeshStandardMaterial({ color: t.corps, roughness: 0.62, metalness: 0 })
  const c1 = { value: new MeshStandardMaterial({ color: t.principal }).color }
  const c2 = { value: new MeshStandardMaterial({ color: t.secondaire }).color }
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uPrincipal: c1, uSecondaire: c2, uReglage: u.uReglage })
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 muscles;\nvarying vec3 vMuscles;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMuscles = muscles;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uPrincipal;\nuniform vec3 uSecondaire;\nuniform float uReglage;\nvarying vec3 vMuscles;\nfloat aire(float d) { float w = max(fwidth(d), 0.0006); return 1.0 - smoothstep(-w, w, d); }')
      .replace('#include <color_fragment>', `#include <color_fragment>
float mp = aire(vMuscles.x), ms = aire(vMuscles.y);
// Sillon entre deux muscles, et chaussures un ton plus sombre.
float sillon = vMuscles.z < -0.5 ? 0.0 : 1.0 - smoothstep(0.0, 0.0035, vMuscles.z);
if (vMuscles.z < -0.5) { float hs = (-1.0 - vMuscles.z) / 5.0; float semelle = 1.0 - smoothstep(0.019, 0.0205, hs); diffuseColor.rgb *= mix(0.3, 1.15, semelle) * (1.0 - 0.45 * semelle * smoothstep(0.35, 0.5, abs(fract(hs * 160.0) - 0.5))); }
vec3 teinte = mix(mix(diffuseColor.rgb, uSecondaire, ms), uPrincipal, mp);
diffuseColor.rgb = mix(teinte * (1.0 - 0.16 * sillon), diffuseColor.rgb * 0.7, uReglage * 0.85);`)
  }
  return m
}
