import { Data3DTexture, DataTexture, FloatType, NearestFilter, RGBAFormat, UnsignedByteType, Vector3 } from 'three'
import { LISTE_CHEFS, type Chef, type Efforts } from '../../catalogue/chefs.ts'
import { distance, type Volume, volumesCorps } from './formes.ts'
import type { Squelette } from './squelette.ts'

/*
 * L'écorché se dessine au pixel, pas au sommet : le shader refait la distance à chaque muscle dans la pose d'origine
 * de la peau. Les bords, les sillons et les fibres restent donc nets sur un maillage léger.
 * Pour ne pas tester tous les muscles, une grille donne les huit plus proches de chaque endroit.
 */
export const TEXELS = 5
const CASE = 0.024
const PORTEE = 0.05
/** Un muscle se voit tant que la peau ne s'en écarte pas de plus que ça. */
export const AFFLEURE = 0.017

const groupes = new Map<string, number>()
/** Deux volumes du même groupe n'ont pas de sillon entre eux. */
const groupeDe = (w: Volume) => { const c = `${w.chef}${w.bloc}${w.cote}`; let n = groupes.get(c); if (!n) groupes.set(c, (n = groupes.size + 1)); return n }

export const musclesDe = (liaison: Squelette) => volumesCorps(liaison.os).filter((w) => w.chef)

export interface Ecorche {
  donnees: DataTexture
  proches: Data3DTexture
  origine: Vector3
  taille: Vector3
  liberer(): void
}

export function ecorcher(liaison: Squelette, efforts: Efforts): Ecorche {
  const l = musclesDe(liaison)
  const t = new Float32Array(l.length * TEXELS * 4)
  l.forEach((w, i) => {
    const ellipsoide = w.type === 'ellipsoide'
    const axe = ellipsoide ? new Vector3(w.axes[3], w.axes[4], w.axes[5]) : w.b.clone().sub(w.a)
    // Repère autour de l'axe : l'ellipsoïde a le sien, la capsule part de sa face avant.
    const u = axe.clone().normalize()
    const avant = ellipsoide ? new Vector3(w.axes[6], w.axes[7], w.axes[8]) : w.repere.clone().addScaledVector(u, -w.repere.dot(u))
    if (avant.lengthSq() < 0.01) avant.set(u.y, u.z, u.x).addScaledVector(u, -avant.set(u.y, u.z, u.x).dot(u))
    avant.normalize()
    const rayon = ellipsoide ? (w.r[0]! + w.r[2]!) / 2 : Math.max(w.r[0]!, w.r[1]!)
    t.set([
      ...w.a, ellipsoide ? 1 : 0,
      ...axe, w.r[0]!,
      ...avant, w.r[1]!,
      w.r[2] ?? 0, groupeDe(w), efforts[w.chef as Chef] ?? 0, Math.max(6, Math.round((2 * Math.PI * rayon) / 0.0042)),
      w.penne, LISTE_CHEFS.indexOf(w.chef as Chef), 0, 0,
    ], i * TEXELS * 4)
  })
  const donnees = new DataTexture(t, TEXELS, l.length, RGBAFormat, FloatType)
  donnees.minFilter = donnees.magFilter = NearestFilter
  donnees.needsUpdate = true

  const origine = l.reduce((m, w) => m.min(w.min), new Vector3(9, 9, 9)).subScalar(PORTEE)
  const taille = l.reduce((m, w) => m.max(w.max), new Vector3(-9, -9, -9)).addScalar(PORTEE).sub(origine).divideScalar(CASE).ceil()
  const { x: nx, y: ny, z: nz } = taille
  // Les huit plus proches, tenus triés par insertion. Deux tranches de quatre, l'une derrière l'autre en profondeur.
  const ids = new Uint8Array(nx * ny * nz * 8).fill(255), ds = new Float32Array(nx * ny * nz * 8).fill(PORTEE)
  l.forEach((w, i) => {
    const de = w.min.clone().subScalar(PORTEE).sub(origine).divideScalar(CASE).floor(), a = w.max.clone().addScalar(PORTEE).sub(origine).divideScalar(CASE).ceil()
    for (let z = Math.max(0, de.z); z < Math.min(nz, a.z); z++) for (let y = Math.max(0, de.y); y < Math.min(ny, a.y); y++) for (let x = Math.max(0, de.x); x < Math.min(nx, a.x); x++) {
      const d = distance(w, origine.x + (x + 0.5) * CASE, origine.y + (y + 0.5) * CASE, origine.z + (z + 0.5) * CASE)
      const o = (x + nx * (y + ny * z)) * 8
      let j = 7
      if (d >= ds[o + j]!) continue
      while (j > 0 && ds[o + j - 1]! > d) { ds[o + j] = ds[o + j - 1]!; ids[o + j] = ids[o + j - 1]!; j-- }
      ds[o + j] = d
      ids[o + j] = i
    }
  })
  const n = nx * ny * nz
  const grille = new Uint8Array(n * 8)
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { grille[i * 4 + j] = ids[i * 8 + j]!; grille[(n + i) * 4 + j] = ids[i * 8 + 4 + j]! }
  const proches = new Data3DTexture(grille, nx, ny, nz * 2)
  proches.format = RGBAFormat
  proches.type = UnsignedByteType
  proches.minFilter = proches.magFilter = NearestFilter
  proches.unpackAlignment = 1
  proches.needsUpdate = true
  return { donnees, proches, origine, taille, liberer: () => { donnees.dispose(); proches.dispose() } }
}

export const DECLARATIONS = `
uniform highp sampler2D uDonnees;
uniform highp sampler3D uProches;
uniform vec3 uOrigine;
uniform vec3 uTaille;
uniform vec3 uEfforts[4];
uniform vec3 uTendon;
struct Muscle { float d; float groupe; float effort; float tendon; vec2 fibre; float nombre; };
Muscle muscle(int i, vec3 p) {
  vec4 a = texelFetch(uDonnees, ivec2(0, i), 0), b = texelFetch(uDonnees, ivec2(1, i), 0), c = texelFetch(uDonnees, ivec2(2, i), 0), e = texelFetch(uDonnees, ivec2(3, i), 0);
  float penne = texelFetch(uDonnees, ivec2(4, i), 0).x;
  vec3 q = p - a.xyz;
  Muscle m;
  float s, rayon; vec2 tour;
  if (a.w > 0.5) {
    vec3 r = vec3(b.w, c.w, e.x);
    vec3 k = vec3(dot(q, cross(b.xyz, c.xyz)), dot(q, b.xyz), dot(q, c.xyz)) / r;
    float k0 = length(k);
    m.d = k0 * (k0 - 1.0) / max(length(k / r), 1e-4);
    s = k.y; tour = k.xz; rayon = (r.x + r.z) * 0.5;
    m.tendon = smoothstep(0.80, 0.97, abs(s));
    m.fibre.y = s * r.y;
  } else {
    float L = length(b.xyz), h0 = dot(q, b.xyz) / (L * L), h = clamp(h0, 0.0, 1.0);
    vec3 u = b.xyz / L, v = q - b.xyz * h;
    rayon = mix(b.w, c.w, h);
    m.d = length(v) - rayon;
    tour = vec2(dot(q, cross(u, c.xyz)), dot(q, c.xyz));
    m.tendon = smoothstep(0.86, 1.05, h0) * 0.8;
    m.fibre.y = h0 * L;
  }
  float angle = atan(tour.x, tour.y);
  m.groupe = e.y; m.effort = e.z; m.nombre = e.w;
  m.fibre.x = angle / 6.2831853 * e.w + penne * m.fibre.y / 0.0042 * sign(angle) * smoothstep(0.0, 0.25, abs(angle));
  return m;
}
// Bruit étiré le long des fibres. \`tour\` referme le motif derrière le muscle.
float fil(vec2 p, float tour) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  float x0 = mod(i.x, tour), x1 = mod(i.x + 1.0, tour);
  return mix(mix(hasard(vec3(x0, i.y, 1.7)), hasard(vec3(x1, i.y, 1.7)), f.x), mix(hasard(vec3(x0, i.y + 1.0, 1.7)), hasard(vec3(x1, i.y + 1.0, 1.7)), f.x), f.y);
}`

/** Couleur, puis relief. \`chair\` vaut 1 sur un muscle, 0 sur l'os et les tendons ; \`bosse\` est une hauteur en mètres. */
export const PEINTURE = `
float bosse = 0.0, chair = 0.0, force = 0.0;
if (vChaussure < 0.25) {
  ivec3 o = ivec3(clamp((vLieu - uOrigine) / ${CASE}, vec3(0.0), uTaille - 1.0));
  Muscle m1; m1.d = 1.0; m1.groupe = 0.0; m1.effort = 0.0; m1.tendon = 0.0; m1.fibre = vec2(0.0); m1.nombre = 6.0;
  float second = 1.0, jumeau = 1.0;
  for (int k = 0; k < 2; k++) {
    vec4 l = texelFetch(uProches, o + ivec3(0, 0, k * int(uTaille.z)), 0) * 255.0 + 0.5;
    for (int j = 0; j < 4; j++) {
      int i = int(l[j]);
      if (i == 255) break;
      Muscle m = muscle(i, vLieu);
      if (m.d < m1.d) { if (m.groupe != m1.groupe) { second = m1.d; jumeau = 1.0; } else jumeau = m1.d; m1 = m; }
      else if (m.groupe != m1.groupe) second = min(second, m.d);
      else jumeau = min(jumeau, m.d);
    }
  }
  float bord = m1.d - ${AFFLEURE};
  float w = max(fwidth(vLieu.x) + fwidth(vLieu.y) + fwidth(vLieu.z), 0.0004) * 0.5;
  chair = 1.0 - smoothstep(-w, w, bord);
  // Le muscle s'arrondit vers son bord et vers son voisin : c'est ce qui creuse le sillon.
  float ecart = min(second - m1.d, -bord * 0.9);
  float creux = 1.0 - smoothstep(0.0, 0.0085, ecart);
  // Deux tailles de fibres : les faisceaux se voient de loin, les fibres de près.
  float pasFibre = 0.0042, loin = w * 2.0;
  float gros = fil(vec2(m1.fibre.x * 0.5, m1.fibre.y * 14.0), max(3.0, floor(m1.nombre * 0.5)));
  float fin = fil(vec2(m1.fibre.x * 2.0, m1.fibre.y * 26.0), m1.nombre * 2.0);
  float vuGros = 1.0 - smoothstep(0.35, 1.0, loin / (pasFibre * 2.0)), vuFin = 1.0 - smoothstep(0.35, 1.0, loin / (pasFibre * 0.5));
  // Entre deux volumes du même muscle, les fibres changent de repère : elles s'effacent sur la couture.
  float strie = ((gros - 0.5) * vuGros + (fin - 0.5) * 0.7 * vuFin) * smoothstep(0.0, 0.007, jumeau - m1.d);
  float nacre = m1.tendon * (1.0 - creux * 0.5);
  force = m1.effort;
  vec3 teinte = uEfforts[int(force + 0.5)];
  teinte *= 1.0 + strie * 0.85;
  teinte = mix(teinte, mix(uTendon, teinte, force > 0.5 ? 0.45 : 0.0), nacre * 0.75);
  teinte *= 1.0 - 0.5 * creux * creux;
  vec3 os = uTendon * (0.92 + 0.16 * bruit(vLieu * vec3(90.0, 30.0, 90.0)));
  diffuseColor.rgb = mix(os, teinte, chair);
  bosse = chair * (0.0016 * sqrt(clamp(ecart / 0.009, 0.0, 1.0)) + strie * 0.0009 * (1.0 - nacre));
} else if (vChaussure > 0.75) {
  float hs = vChaussure - 1.0, semelle = 1.0 - smoothstep(0.019, 0.0205, hs);
  diffuseColor.rgb *= mix(0.3, 1.15, semelle) * (1.0 - 0.45 * semelle * smoothstep(0.35, 0.5, abs(fract(hs * 160.0) - 0.5)));
} else diffuseColor.rgb = uTendon * (0.92 + 0.16 * bruit(vLieu * 90.0));`
