/*
 * Sculpture par volumes : chaque forme est une fonction « distance à la surface », négative à l'intérieur.
 * Sert seulement à fabriquer les fichiers de public/mascottes (npm run mascottes), jamais dans l'appli.
 */
export type F = (x: number, y: number, z: number) => number
export type P3 = [number, number, number]

const borne = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

export const boule = (c: P3, r: number): F => (x, y, z) => Math.hypot(x - c[0], y - c[1], z - c[2]) - r
export const oeuf = (c: P3, r: P3): F => (x, y, z) => {
  const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2]
  const k0 = Math.hypot(a, b, d), k1 = Math.hypot(a / r[0], b / r[1], d / r[2])
  return k1 < 1e-6 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1
}
/** Bâton arrondi dont le rayon va de `ra` à `rb`. */
export const baton = (a: P3, b: P3, ra: number, rb = ra): F => {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], l = ux * ux + uy * uy + uz * uz || 1e-9
  return (x, y, z) => {
    const px = x - a[0], py = y - a[1], pz = z - a[2]
    const h = borne((px * ux + py * uy + pz * uz) / l)
    return Math.hypot(px - ux * h, py - uy * h, pz - uz * h) - (ra + (rb - ra) * h)
  }
}
export const boite = (c: P3, d: P3, r = 0.01): F => (x, y, z) => {
  const a = Math.abs(x - c[0]) - d[0] + r, b = Math.abs(y - c[1]) - d[1] + r, e = Math.abs(z - c[2]) - d[2] + r
  return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(e, 0)) + Math.min(Math.max(a, b, e), 0) - r
}
/** Anneau à plat (axe vertical), rayons différents en x et en z. */
export const anneau = (c: P3, rx: number, rz: number, e: number, h = e): F => (x, y, z) => {
  const a = (x - c[0]) / rx, b = (z - c[2]) / rz, k = Math.hypot(a, b) || 1e-6
  const d = ((k - 1) * k) / Math.max(1e-6, Math.hypot(a / rx, b / rz))
  return (Math.hypot(d / e, (y - c[1]) / h) - 1) * Math.min(e, h)
}
/** Garde le côté où n·p < d. */
export const plan = (n: P3, d: number): F => { const l = Math.hypot(...n); return (x, y, z) => (x * n[0] + y * n[1] + z * n[2]) / l - d }

export const fondre = (a: number, b: number, k: number) => { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - (h * h * k) / 4 }
export const union = (k: number, ...l: F[]): F => (x, y, z) => { let d = 9; for (const f of l) d = fondre(d, f(x, y, z), k); return d }
export const inter = (k: number, ...l: F[]): F => (x, y, z) => { let d = -9; for (const f of l) d = -fondre(-d, -f(x, y, z), k); return d }
export const moins = (k: number, a: F, ...l: F[]): F => (x, y, z) => { let d = a(x, y, z); for (const f of l) d = -fondre(-d, f(x, y, z), k); return d }
export const gonfler = (f: F, e: number): F => (x, y, z) => f(x, y, z) - e
/** Coque d'épaisseur `e` autour de la surface. */
export const coque = (f: F, e: number): F => (x, y, z) => Math.abs(f(x, y, z)) - e
export const miroir = (f: F): F => (x, y, z) => f(Math.abs(x), y, z)
export const deplacer = (f: F, t: P3): F => (x, y, z) => f(x - t[0], y - t[1], z - t[2])
/** Tourne autour de `c`, angles en degrés, ordre X puis Y puis Z. */
export const tourner = (f: F, r: P3, c: P3 = [0, 0, 0]): F => {
  const [ax, ay, az] = r.map((v) => (-v * Math.PI) / 180) as P3
  const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay), cz = Math.cos(az), sz = Math.sin(az)
  return (x, y, z) => {
    let a = x - c[0], b = y - c[1], d = z - c[2], t = a
    a = t * cz - b * sz; b = t * sz + b * cz
    t = a; a = t * cy + d * sy; d = -t * sy + d * cy
    t = b; b = t * cx - d * sx; d = t * sx + d * cx
    return f(a + c[0], b + c[1], d + c[2])
  }
}

/** Courbe lisse passant par les points. */
export function courbe(p: P3[], n: number): P3[] {
  const r: P3[] = []
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * (p.length - 1), k = Math.min(p.length - 2, Math.floor(t)), u = t - k
    const q = [p[Math.max(0, k - 1)]!, p[k]!, p[k + 1]!, p[Math.min(p.length - 1, k + 2)]!]
    r.push([0, 1, 2].map((c) => 0.5 * (2 * q[1]![c]! + (q[2]![c]! - q[0]![c]!) * u + (2 * q[0]![c]! - 5 * q[1]![c]! + 4 * q[2]![c]! - q[3]![c]!) * u * u + (3 * q[1]![c]! - q[0]![c]! - 3 * q[2]![c]! + q[3]![c]!) * u ** 3)) as P3)
  }
  return r
}
/** Boudin le long d'une courbe ; `r` donne le rayon de 0 à 1. */
export const boudin = (p: P3[], r: (t: number) => number, n = 8, k = 0): F => {
  const c = courbe(p, n)
  const m = c.reduce((s, q) => [s[0] + q[0] / c.length, s[1] + q[1] / c.length, s[2] + q[2] / c.length] as P3, [0, 0, 0] as P3)
  const R = Math.max(...c.map((q, i) => Math.hypot(q[0] - m[0], q[1] - m[1], q[2] - m[2]) + r(i / n)))
  const l = c.slice(1).map((q, i) => baton(c[i]!, q, r(i / n), r((i + 1) / n)))
  return (x, y, z) => {
    const loin = Math.hypot(x - m[0], y - m[1], z - m[2]) - R
    if (loin > 0.06) return loin
    let d = 9
    for (const f of l) d = fondre(d, f(x, y, z), k)
    return d
  }
}

const hache = (x: number, y: number, z: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s) }
/** Bruit doux entre -1 et 1. */
export function bruit(x: number, y: number, z: number): number {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z)
  const l = (t: number) => t * t * (3 - 2 * t)
  const u = l(x - i), v = l(y - j), w = l(z - k)
  let s = 0
  for (let c = 0; c < 8; c++) s += hache(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2)) * (c & 1 ? u : 1 - u) * (c & 2 ? v : 1 - v) * (c & 4 ? w : 1 - w)
  return s * 2 - 1
}

export interface Peau { pos: number[]; nor: number[]; idx: number[] }

/** Peau d'une forme (« surface nets »), en sautant les blocs loin de la surface. */
export function peau(f: F, min: P3, max: P3, pas: number, normalePas = pas * 0.6): Peau {
  const B = 6
  const n = [0, 1, 2].map((c) => Math.ceil((max[c]! - min[c]!) / pas / B) * B + 1) as P3
  const [nx, ny, nz] = n
  const champ = new Float32Array(nx * ny * nz).fill(9)
  const vu = new Uint8Array(nx * ny * nz)
  const dy = nx, dz = nx * ny
  const r = (B / 2) * pas * 1.75 + pas
  for (let k = 0; k < nz - 1; k += B) for (let j = 0; j < ny - 1; j += B) for (let i = 0; i < nx - 1; i += B) {
    const c = f(min[0] + (i + B / 2) * pas, min[1] + (j + B / 2) * pas, min[2] + (k + B / 2) * pas)
    const saute = Math.abs(c) > r * 1.6
    for (let kk = k; kk <= k + B; kk++) for (let jj = j; jj <= j + B; jj++) for (let ii = i; ii <= i + B; ii++) {
      const o = ii + jj * dy + kk * dz
      if (vu[o]) continue
      if (saute) { champ[o] = c; continue }
      champ[o] = f(min[0] + ii * pas, min[1] + jj * pas, min[2] + kk * pas)
      vu[o] = 1
    }
  }
  const s: Peau = { pos: [], nor: [], idx: [] }
  const numero = new Int32Array(nx * ny * nz).fill(-1)
  const coins = [0, 1, dy, 1 + dy, dz, 1 + dz, dy + dz, 1 + dy + dz]
  const aretes = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]] as const
  const h = normalePas
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = i + j * dy + k * dz
    let masque = 0
    for (let c = 0; c < 8; c++) if (champ[o + coins[c]!]! < 0) masque |= 1 << c
    if (masque === 0 || masque === 255) continue
    let x = 0, y = 0, z = 0, m = 0
    for (const [a, b] of aretes) {
      if (((masque >> a) & 1) === ((masque >> b) & 1)) continue
      const da = champ[o + coins[a]!]!, db = champ[o + coins[b]!]!, t = da / (da - db)
      x += (a & 1) + ((b & 1) - (a & 1)) * t
      y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t
      z += (a >> 2) + ((b >> 2) - (a >> 2)) * t
      m++
    }
    let X = min[0] + (i + x / m) * pas, Y = min[1] + (j + y / m) * pas, Z = min[2] + (k + z / m) * pas
    let gx = 0, gy = 0, gz = 0
    const pente = () => {
      gx = f(X + h, Y, Z) - f(X - h, Y, Z); gy = f(X, Y + h, Z) - f(X, Y - h, Z); gz = f(X, Y, Z + h) - f(X, Y, Z - h)
      const L = Math.hypot(gx, gy, gz) || 1
      gx /= L; gy /= L; gz /= L
    }
    pente()
    const e = borne(f(X, Y, Z), -pas * 0.4, pas * 0.4)
    X -= e * gx; Y -= e * gy; Z -= e * gz
    pente()
    numero[o] = s.pos.length / 3
    s.pos.push(X, Y, Z)
    s.nor.push(gx, gy, gz)
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = i + j * dy + k * dz
    const dedans = champ[o]! < 0
    for (const [p, u, w] of [[1, dy, dz], [dy, dz, 1], [dz, 1, dy]] as const) {
      if (dedans === champ[o + p]! < 0) continue
      const a = numero[o - u - w]!, b = numero[o - w]!, c = numero[o]!, d = numero[o - u]!
      if (a < 0 || b < 0 || c < 0 || d < 0) continue
      if (dedans) s.idx.push(a, b, c, a, c, d)
      else s.idx.push(a, c, b, a, d, c)
    }
  }
  return s
}

/** Feuille plaquée sur l'avant d'une forme : on y peint la bouche. */
export function calque(f: F, min: P3, max: P3, pas: number): Peau {
  const nx = Math.round((max[0] - min[0]) / pas), ny = Math.round((max[1] - min[1]) / pas)
  const s: Peau = { pos: [], nor: [], idx: [] }
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const x = min[0] + ((max[0] - min[0]) * i) / nx, y = min[1] + ((max[1] - min[1]) * j) / ny
    let z = max[2]
    for (let k = 0; k < 60; k++) { const d = f(x, y, z); if (d < 0.0004) break; z -= d * 0.7; if (z < min[2]) { z = min[2]; break } }
    const h = 0.004, g = [f(x + h, y, z) - f(x - h, y, z), f(x, y + h, z) - f(x, y - h, z), f(x, y, z + h) - f(x, y, z - h)], L = Math.hypot(...g) || 1
    s.pos.push(x, y, z)
    s.nor.push(g[0]! / L, g[1]! / L, g[2]! / L)
    const o = i + j * (nx + 1)
    if (i < nx && j < ny) s.idx.push(o, o + 1, o + nx + 2, o, o + nx + 2, o + nx + 1)
  }
  return s
}

/** Ourlet : cordon rond posé le long de la courbe où deux surfaces se croisent. */
export const ourlet = (a: F, b: F, r: number): F => (x, y, z) => Math.hypot(a(x, y, z), b(x, y, z)) - r

/** Creux d'une surface, de 0 (fond d'un pli) à 1 (dégagé) : la place libre devant elle, mesurée à cinq distances. */
export function ombre(f: F, x: number, y: number, z: number, n: P3): number {
  let o = 0
  for (const [d, p] of [[0.005, 0.9], [0.012, 0.8], [0.026, 0.62], [0.05, 0.42], [0.09, 0.26]] as const) o += p * Math.max(0, 1 - Math.max(0, f(x + n[0] * d, y + n[1] * d, z + n[2] * d)) / d)
  return Math.max(0, 1 - o * 0.52)
}
