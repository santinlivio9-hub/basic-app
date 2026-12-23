// Trace la carte du corps, face et dos, depuis le mannequin 3D : mêmes muscles, mêmes contours, en SVG.
// Usage : npm run carte. À relancer après une modification de src/scene3d/mannequin/formes.ts.
import { writeFileSync } from 'node:fs'
import { empreinte } from './atelier/empreinte.mjs'
import { Vector3 } from 'three'
import { AFFLEURE } from '../src/scene3d/mannequin/ecorche.ts'
import { distance, distanceCorps, volumesCorps, volumesMain, volumesPied } from '../src/scene3d/mannequin/formes.ts'
import { resoudre } from '../src/scene3d/mannequin/squelette.ts'

const v = (x, y, z) => new Vector3(x, y, z)
// Debout, bras un peu écartés, paumes vers l'avant : la position anatomique.
const { os } = resoudre({
  bassin: v(0, 0.945, 0), penche: 0, lombaires: 0, thorax: 0, cou: 0, tete: 0,
  main: { prise: v(0.375, 0.83, 0.05), pouce: v(1, 0.35, 0.1), dir: v(0.35, -1, 0.05) }, coude: v(0.3, 0, -1),
  pied: { appui: v(0.125, 0, 0.09), dir: v(0.2, 0, 1), dessus: v(0, 1, 0) }, genou: v(0.12, 0, 1),
})
const corps = volumesCorps(os), muscles = corps.filter((w) => w.chef && w.cote === 1)
const tout = [...corps, ...volumesMain(os), ...volumesPied(os)]
const PAS = 0.002, HAUT = 1.8, NX = 240, NY = Math.round(HAUT / PAS), ECHELLE = 200 / HAUT

/** Image des chefs vus de face (sens 1) ou de dos (sens -1). 0 : vide, 1 : corps sans muscle, puis les chefs. */
function voir(sens, noms) {
  const image = new Int16Array(NX * NY)
  for (let j = 0; j < NY; j++) {
    const y = HAUT - (j + 0.5) * PAS
    const ligne = tout.filter((w) => y > w.min.y - 0.1 && y < w.max.y + 0.1)
    if (!ligne.length) continue
    for (let i = 0; i < NX; i++) {
      const x = (i + 0.5) * PAS
      let z = 0.4
      for (let n = 0; n < 60 && z > -0.4; n++) {
        const d = distanceCorps(ligne, x, y, z * sens)
        if (d < 0.0007) {
          let d1 = AFFLEURE, c = 1
          for (const w of muscles) { const e = distance(w, x, y, z * sens); if (e < d1) { d1 = e; const cle = `${w.chef}:${w.bloc}`; let k = noms.indexOf(cle); if (k < 0) k = noms.push(cle) - 1; c = k + 2 } }
          image[i + j * NX] = c
          break
        }
        z -= Math.min(0.08, Math.max(d * 0.9, 0.0006))
      }
    }
  }
  return image
}

const flou = (m, r) => {
  let a = m
  for (let t = 0; t < 2; t++) for (const [dx, dy] of [[1, 0], [0, 1]]) {
    const b = new Float32Array(a.length)
    for (let j = 0; j < NY + 2; j++) for (let i = 0; i < NX + 2; i++) { let s = 0; for (let k = -r; k <= r; k++) { const x = Math.min(NX + 1, Math.max(0, i + k * dx)), y = Math.min(NY + 1, Math.max(0, j + k * dy)); s += a[x + y * (NX + 2)] } b[i + j * (NX + 2)] = s / (2 * r + 1) }
    a = b
  }
  return a
}

/** Contours d'un masque : carrés de marche, puis simplification et courbes par les milieux. */
function tracer(masque, r, tolerance) {
  const L = NX + 2, m = new Float32Array(L * (NY + 2))
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) m[i + 1 + (j + 1) * L] = masque(i + j * NX) ? 1 : 0
  // Miroir sur l'axe du corps, pour que le flou n'y creuse pas la forme.
  for (let j = 0; j < NY + 2; j++) m[j * L] = m[1 + j * L]
  const f = flou(m, r)
  for (let j = 0; j < NY + 2; j++) f[j * L] = 0
  const suite = new Map(), nom = (a, b) => `${Math.min(a, b)}_${Math.max(a, b)}`, points = new Map()
  const couper = (a, b) => { const k = nom(a, b); if (!points.has(k)) { const t = a % L === 0 || b % L === 0 ? (a % L === 0 ? 1 : 0) : (0.5 - f[a]) / (f[b] - f[a]); points.set(k, [(a % L) + t * ((b % L) - (a % L)) - 0.5, Math.floor(a / L) + t * (Math.floor(b / L) - Math.floor(a / L)) - 0.5]) } return k }
  for (let j = 0; j < NY + 1; j++) for (let i = 0; i < NX + 1; i++) {
    const c = [i + j * L, i + 1 + j * L, i + 1 + (j + 1) * L, i + (j + 1) * L], b = c.map((o) => f[o] >= 0.5)
    const e = [0, 1, 2, 3].filter((k) => b[k] !== b[(k + 1) % 4])
    // Sens constant : l'intérieur à droite.
    for (const k of e.filter((k) => b[k])) { let q = k; do q = (q + 3) % 4; while (b[q] === b[(q + 1) % 4]); suite.set(couper(c[k], c[(k + 1) % 4]), couper(c[q], c[(q + 1) % 4])) }
  }
  const chemins = []
  while (suite.size) {
    const p = []
    for (let k = suite.keys().next().value; k !== undefined && suite.has(k);) { p.push(points.get(k)); const n = suite.get(k); suite.delete(k); k = n }
    let aire = 0
    p.forEach(([x, y], i) => { const [a, b] = p[(i + 1) % p.length]; aire += x * b - a * y })
    if (Math.abs(aire) / 2 < 110) continue
    const garder = (a, b) => {
      let pire = 0, o = -1
      const [x0, y0] = p[a], [x1, y1] = p[b % p.length], n = Math.hypot(x1 - x0, y1 - y0) || 1
      for (let i = a + 1; i < b; i++) { const d = n === 1 && x0 === x1 && y0 === y1 ? Math.hypot(p[i][0] - x0, p[i][1] - y0) : Math.abs((x1 - x0) * (y0 - p[i][1]) - (x0 - p[i][0]) * (y1 - y0)) / n; if (d > pire) { pire = d; o = i } }
      return pire > tolerance ? [...garder(a, o), ...garder(o, b)] : [p[a]]
    }
    const loin = p.reduce((m, q, i) => (Math.hypot(q[0] - p[0][0], q[1] - p[0][1]) > Math.hypot(p[m][0] - p[0][0], p[m][1] - p[0][1]) ? i : m), 0)
    const s = [...garder(0, loin), ...garder(loin, p.length)].map(([x, y]) => [50 - Math.max(0, x) * PAS * ECHELLE, y * PAS * ECHELLE])
    const n = (x) => String(+x.toFixed(1)), milieu = (a, b) => `${n((a[0] + b[0]) / 2)} ${n((a[1] + b[1]) / 2)}`
    chemins.push(`M${milieu(s.at(-1), s[0])}${s.map((q, i) => `Q${n(q[0])} ${n(q[1])} ${milieu(q, s[(i + 1) % s.length])}`).join('')}Z`)
  }
  return chemins
}

const sortie = {}
for (const [nomVue, sens] of [['face', 1], ['dos', -1]]) {
  const noms = [], image = voir(sens, noms), traces = {}
  noms.forEach((cle, k) => { const d = tracer((o) => image[o] === k + 2, 1, 0.8); if (d.length) (traces[cle.split(':')[0]] ??= []).push(...d) })
  sortie[nomVue] = { silhouette: tracer((o) => image[o] > 0, 1, 0.7).join(''), traces }
}
writeFileSync('src/ui/carteCorps.data.ts', `// Fichier produit par \`npm run carte\` depuis le mannequin 3D. Ne pas modifier à la main.
import type { Chef } from '../catalogue/chefs.ts'

export const EMPREINTE = '${empreinte('src/scene3d/mannequin')}'
export type Vue = { silhouette: string; traces: Partial<Record<Chef, string[]>> }
export const VUES: Record<'face' | 'dos', Vue> = ${JSON.stringify(sortie, null, 1).replace(/"(\w+)":/g, '$1:').replace(/"/g, "'")}
`)
console.log(Object.entries(sortie).map(([k, s]) => `${k} : ${Object.keys(s.traces).join(', ')}`).join('\n'))
