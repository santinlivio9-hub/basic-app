import { MeshStandardMaterial } from 'three'

export interface Uniformes {
  uReglage: { value: number }
}

/** Matériau unique de la machine : couleur, rugosité et métal viennent des sommets. */
export function materiauMachine(u: Uniformes): MeshStandardMaterial {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 })
  m.onBeforeCompile = (s) => {
    s.uniforms.uReglage = u.uReglage
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 matiere;\nattribute float regle;\nvarying vec2 vMatiere;\nvarying float vRegle;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMatiere = matiere;\nvRegle = regle;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uReglage;\nvarying vec2 vMatiere;\nvarying float vRegle;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vMatiere.x;')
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
diffuseColor.rgb *= vMuscles.z < -0.5 ? 0.42 : 1.0;
vec3 teinte = mix(mix(diffuseColor.rgb, uSecondaire, ms), uPrincipal, mp);
diffuseColor.rgb = mix(teinte * (1.0 - 0.16 * sillon), diffuseColor.rgb * 0.7, uReglage * 0.85);`)
  }
  return m
}
