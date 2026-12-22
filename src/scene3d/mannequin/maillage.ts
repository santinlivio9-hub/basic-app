import { BufferAttribute, BufferGeometry, Vector3, Matrix4 } from 'three'
import type { Muscles } from '../../catalogue/types.ts'
import { couper, distance, distanceCorps, fondre, volumesCorps, volumesMain, volumesPied, type Volume } from './formes.ts'
import { OS, VOISINS, type Os, type Squelette } from './squelette.ts'

const LOIN = 0.06

interface Surface {
  pos: number[]
  nor: number[]
  idx: number[]
}

/** Peau d'une somme de volumes, par « surface nets » : un sommet par cellule traversée, posé au milieu des croisements. */
function peau(volumes: Volume[], pas: number): Surface {
  const min = volumes.reduce((m, w) => m.min(w.min), new Vector3(9, 9, 9)).subScalar(pas * 3)
  const max = volumes.reduce((m, w) => m.max(w.max), new Vector3(-9, -9, -9)).addScalar(pas * 3)
  const nx = Math.ceil((max.x - min.x) / pas) + 1, ny = Math.ceil((max.y - min.y) / pas) + 1, nz = Math.ceil((max.z - min.z) / pas) + 1
  const champ = new Float32Array(nx * ny * nz).fill(LOIN)
  const dx = 1, dy = nx, dz = nx * ny
  for (const w of volumes) {
    // Chaque volume n'écrit que dans son voisinage : le coût suit la taille du corps, pas celle de la grille.
    const marge = Math.max(w.k, pas * 2.5)
    const i0 = Math.max(0, Math.floor((w.min.x - marge - min.x) / pas)), i1 = Math.min(nx - 1, Math.ceil((w.max.x + marge - min.x) / pas))
    const j0 = Math.max(0, Math.floor((w.min.y - marge - min.y) / pas)), j1 = Math.min(ny - 1, Math.ceil((w.max.y + marge - min.y) / pas))
    const k0 = Math.max(0, Math.floor((w.min.z - marge - min.z) / pas)), k1 = Math.min(nz - 1, Math.ceil((w.max.z + marge - min.z) / pas))
    for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const d = distance(w, min.x + i * pas, min.y + j * pas, min.z + k * pas)
      const o = i + j * dy + k * dz
      if (d < champ[o]! + w.k) champ[o] = fondre(champ[o]!, d, w.k)
    }
  }
  const coupe = volumes[0]!.coupe
  if (coupe) for (let k = 0, o = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++, o++) champ[o] = couper(coupe, champ[o]!, min.x + i * pas, min.y + j * pas, min.z + k * pas)
  const s: Surface = { pos: [], nor: [], idx: [] }
  const numero = new Int32Array(nx * ny * nz).fill(-1)
  const coins = [0, dx, dy, dx + dy, dz, dx + dz, dy + dz, dx + dy + dz]
  const aretes = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]] as const
  for (let k = 1; k < nz - 2; k++) for (let j = 1; j < ny - 2; j++) for (let i = 1; i < nx - 2; i++) {
    const o = i + j * dy + k * dz
    let masque = 0
    for (let c = 0; c < 8; c++) if (champ[o + coins[c]!]! < 0) masque |= 1 << c
    if (masque === 0 || masque === 255) continue
    let x = 0, y = 0, z = 0, n = 0
    for (const [a, b] of aretes) {
      if (((masque >> a) & 1) === ((masque >> b) & 1)) continue
      const da = champ[o + coins[a]!]!, db = champ[o + coins[b]!]!
      const f = da / (da - db)
      x += (a & 1) + ((b & 1) - (a & 1)) * f
      y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * f
      z += (a >> 2) + ((b >> 2) - (a >> 2)) * f
      n++
    }
    x /= n; y /= n; z /= n
    numero[o] = s.pos.length / 3
    s.pos.push(min.x + (i + x) * pas, min.y + (j + y) * pas, min.z + (k + z) * pas)
    // Normale : gradient du champ aux coins de la cellule.
    let gx = 0, gy = 0, gz = 0
    for (let c = 0; c < 8; c++) {
      const p = (c & 1 ? x : 1 - x) * (c & 2 ? y : 1 - y) * (c & 4 ? z : 1 - z)
      const q = o + coins[c]!
      gx += p * (champ[q + dx]! - champ[q - dx]!)
      gy += p * (champ[q + dy]! - champ[q - dy]!)
      gz += p * (champ[q + dz]! - champ[q - dz]!)
    }
    const L = Math.hypot(gx, gy, gz) || 1
    s.nor.push(gx / L, gy / L, gz / L)
  }
  // Une face par arête de grille traversée.
  for (let k = 1; k < nz - 2; k++) for (let j = 1; j < ny - 2; j++) for (let i = 1; i < nx - 2; i++) {
    const o = i + j * dy + k * dz
    const dedans = champ[o]! < 0
    for (const [pas1, u, w] of [[dx, dy, dz], [dy, dz, dx], [dz, dx, dy]] as const) {
      if (dedans === champ[o + pas1]! < 0) continue
      const a = numero[o - u - w]!, b = numero[o - w]!, c = numero[o]!, d = numero[o - u]!
      if (a < 0 || b < 0 || c < 0 || d < 0) continue
      if (dedans) s.idx.push(a, b, c, a, c, d)
      else s.idx.push(a, c, b, a, d, c)
    }
  }
  return s
}

/** Écarte vite les volumes sans effet sur un point. */
const loin = (w: Volume, x: number, y: number, z: number) => x < w.min.x - 0.07 || x > w.max.x + 0.07 || y < w.min.y - 0.07 || y > w.max.y + 0.07 || z < w.min.z - 0.07 || z > w.max.z + 0.07

const nomBase = (o: Os) => o.replace(/[GD]$/, '')
const coteDe = (o: Os) => (/[GD]$/.test(o) ? o.slice(-1) : '')
const voisins = (a: Os, b: Os) => a === b || (VOISINS.some(([x, y]) => (x === nomBase(a) && y === nomBase(b)) || (y === nomBase(a) && x === nomBase(b))) && (!coteDe(a) || !coteDe(b) || coteDe(a) === coteDe(b)))
const TRONCS = new Set<string>(['bassin', 'lombaires', 'thorax', 'cou', 'tete'])

/**
 * Peau du mannequin pour un exercice. Elle est fabriquée dans la pose `liaison`, choisie au milieu du mouvement :
 * chaque articulation ne tourne donc que de la moitié de sa course par rapport à la peau d'origine.
 */
export function maillerCorps(liaison: Squelette, muscles: Muscles, pas = 0.0138): BufferGeometry {
  const corps = volumesCorps(liaison.os)
  const s = peau(corps, pas)
  const n = s.pos.length / 3
  // Chaque sommet est ramené sur la surface exacte. Sinon l'écart de la grille, moins d'un millimètre,
  // suffit à décaler d'un centimètre le bord d'un muscle qui affleure.
  for (let tour = 0; tour < 2; tour++) for (let i = 0; i < n; i++) {
    const o = i * 3
    const e = distanceCorps(corps, s.pos[o]!, s.pos[o + 1]!, s.pos[o + 2]!)
    for (let c = 0; c < 3; c++) s.pos[o + c]! -= e * s.nor[o + c]!
  }
  const osIdx: number[] = [], poids: number[] = [], champs: number[] = []

  const parOs = OS.map((o) => corps.filter((w) => w.osA === o || w.osB === o))
  const lien = OS.map((a) => OS.map((b) => voisins(a, b)))
  const teinte = (w: Volume) => (w.muscle && muscles.principaux.includes(w.muscle) ? 1 : w.muscle && muscles.secondaires.includes(w.muscle) ? 2 : 0)
  const mus = corps.filter((w) => w.muscle)

  for (let i = 0; i < n; i++) {
    const x = s.pos[i * 3]!, y = s.pos[i * 3 + 1]!, z = s.pos[i * 3 + 2]!
    // Poids : l'os le plus proche et ses voisins, avec une transition de quelques centimètres.
    const d = parOs.map((l, o) => {
      let m = 1
      for (const w of l) {
        if (loin(w, x, y, z)) continue
        let e = distance(w, x, y, z)
        if (w.osB !== w.osA) {
          // Volume à cheval sur deux os : chaque bout suit le sien.
          const bx = w.b.x - w.a.x, by = w.b.y - w.a.y, bz = w.b.z - w.a.z
          const h = Math.min(1, Math.max(0, ((x - w.a.x) * bx + (y - w.a.y) * by + (z - w.a.z) * bz) / (bx * bx + by * by + bz * bz)))
          e += 0.05 * (w.osA === OS[o] ? h : 1 - h)
        }
        m = Math.min(m, e)
      }
      return m
    })
    let proche = 0
    for (let o = 1; o < d.length; o++) if (d[o]! < d[proche]!) proche = o
    const w = d.map((e, o) => (lien[proche]![o] ? Math.exp(-(e - d[proche]!) / (TRONCS.has(OS[o]!) && TRONCS.has(OS[proche]!) ? 0.028 : 0.013)) : 0))
    const quatre = w.map((p, o) => ({ p, o })).sort((a, b) => b.p - a.p).slice(0, 4)
    const somme = quatre.reduce((t, q) => t + q.p, 0)
    for (const q of quatre) { osIdx.push(q.o); poids.push(q.p / somme) }

    // Champs des muscles : distance au muscle visé, bornée par la frontière avec le muscle voisin.
    let d1 = 0.08, d2 = 0.08, dn = 0.08, premier = 0.08, second = 0.08
    let nomPremier: string | null = null
    for (const m of mus) {
      if (loin(m, x, y, z)) continue
      const e = distance(m, x, y, z)
      const t = teinte(m)
      if (t === 1) d1 = fondre(d1, e, 0.03)
      else if (t === 2) d2 = fondre(d2, e, 0.012)
      else dn = Math.min(dn, e)
      if (e < premier) { if (m.muscle !== nomPremier) second = premier; premier = e; nomPremier = m.muscle }
      else if (m.muscle !== nomPremier) second = Math.min(second, e)
    }
    const bord = 0.009
    champs.push(Math.max(d1 - bord, (d1 - Math.min(d2, dn)) / 2), Math.max(d2 - bord, (d2 - Math.min(d1, dn)) / 2), Math.max(second - premier, premier - bord))
  }

  // Mains et pieds : rigides, maillés plus fin, puis recopiés en miroir.
  for (const [volumes, os, p] of [[volumesMain(liaison.os), 'main', 0.0058], [volumesPied(liaison.os), 'pied', 0.0095]] as const) {
    const m = peau(volumes, p)
    const coupe = volumes[0]!.coupe
    const hauteurs = coupe ? Array.from({ length: m.pos.length / 3 }, (_, i) => coupe.d - (coupe.n.x * m.pos[i * 3]! + coupe.n.y * m.pos[i * 3 + 1]! + coupe.n.z * m.pos[i * 3 + 2]!)) : []
    for (const c of [1, -1]) {
      const base = s.pos.length / 3
      const o = OS.indexOf(`${os}${c > 0 ? 'G' : 'D'}`)
      // Le côté droit peut avoir sa propre pose : on passe par le repère de l'os.
      const M = c > 0 ? new Matrix4() : liaison.os[`${os}D`].clone().multiply(new Matrix4().makeScale(-1, 1, 1)).multiply(liaison.os[`${os}G`].clone().invert())
      for (let i = 0; i < m.pos.length; i += 3) {
        const q = new Vector3(m.pos[i]!, m.pos[i + 1]!, m.pos[i + 2]!).applyMatrix4(M), n = new Vector3(m.nor[i]!, m.nor[i + 1]!, m.nor[i + 2]!).transformDirection(M)
        s.pos.push(q.x, q.y, q.z)
        s.nor.push(n.x, n.y, n.z)
        osIdx.push(o, 0, 0, 0)
        poids.push(1, 0, 0, 0)
        // Chaussures : entre -1 et -2, la hauteur au-dessus de la semelle, pour peindre la semelle et la tige.
        champs.push(1, 1, os === 'pied' ? -1 - Math.min(0.99, Math.max(0, hauteurs[i / 3]!) * 5) : 1)
      }
      for (let i = 0; i < m.idx.length; i += 3) s.idx.push(...(c > 0 ? [m.idx[i]! + base, m.idx[i + 1]! + base, m.idx[i + 2]! + base] : [m.idx[i]! + base, m.idx[i + 2]! + base, m.idx[i + 1]! + base]))
    }
  }

  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(s.pos), 3))
  g.setAttribute('normal', new BufferAttribute(new Float32Array(s.nor), 3))
  g.setAttribute('skinIndex', new BufferAttribute(new Uint16Array(osIdx), 4))
  g.setAttribute('skinWeight', new BufferAttribute(new Float32Array(poids), 4))
  g.setAttribute('muscles', new BufferAttribute(new Float32Array(champs), 3))
  g.setIndex(s.idx)
  return g
}
