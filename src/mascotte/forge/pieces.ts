import { CRANE_C, CRANE_R, L_AVANT, L_BRAS, POIGNET, type Os, type V3 } from '../os.ts'
import { auBras, auPoignet, devant, BUSTE, CORPS, CRANE, DENTS_RATO, JAMBE, lisse, MAINS, mele, MOUSTACHES, NEZ_RATO, OEIL, QUEUE, rgb, surBras, TETE_LIVIO, TETE_RATO, type Couleur } from './corps.ts'
import { anneau, baton, boite, boudin, boule, bruit, coque, deplacer, gonfler, inter, miroir, moins, oeuf, ourlet, plan, tourner, union, type F, type P3 } from './sdf.ts'
import { exclusifs } from './exclusifs.ts'

export interface Piece { f: F; min: P3; max: P3; pas: number; os?: Os; couleur?: Couleur; calque?: boolean; /** Écart toléré quand on allège, en mètres. */ erreur?: number }
const p = (f: F, min: P3, max: P3, pas: number, x: Partial<Piece> = {}): Piece => ({ f, min, max, pas, ...x })

/** Tête et corps, pour les ombres que les pièces reçoivent du reste. */
export const OMBRE_CORPS: F = union(0, CORPS, CRANE, oeuf([0, 1.235, 0.01], [0.24, 0.17, 0.22]))

const HAUT: [P3, P3] = [[-0.48, 0.5, -0.24], [0.48, 1.08, 0.24]]
const TETE: [P3, P3] = [[-0.36, 0.98, -0.36], [0.36, 1.76, 0.36]]
const GRAND: [P3, P3] = [[-0.5, 1.05, -0.5], [0.5, 2.1, 0.55]]
const POING = L_BRAS + L_AVANT

// --- Têtes ---
const joue = (x: number, y: number, z: number, c: P3, r: number) => 1 - lisse(r * 0.3, r, Math.hypot(Math.abs(x) - c[0], y - c[1], z - c[2]))
const PEAU = rgb('#eeb48c'), ROSE = rgb('#e8907a'), OMBRE = rgb('#c98a66')
const peauLivio: Couleur = (x, y, z) => {
  let c = mele(PEAU, ROSE, 0.34 * joue(x, y, z, [0.165, 1.245, 0.15], 0.085))
  c = mele(c, ROSE, 0.3 * joue(x, y, z, [0, 1.262, 0.255], 0.045))
  c = mele(c, ROSE, 0.32 * joue(x, y, z, [0.29, 1.3, -0.01], 0.05))
  return mele(c, OMBRE, 0.2 * (1 - lisse(1.09, 1.17, y)))
}
const BLANC = rgb('#efe9df'), ROSEP = rgb('#eba3a6')
const poilRato: Couleur = (x, y, z) => {
  const dansOreille = lisse(0.125, 0.105, Math.hypot(Math.abs(x) - 0.29, y - 1.603)) * lisse(-0.05, -0.02, z)
  const c = mele(BLANC, rgb('#e2808c'), 0.42 * joue(x, y, z, [0.19, 1.225, 0.14], 0.1))
  return mele(c, ROSEP, dansOreille * (0.85 + 0.15 * bruit(x * 30, y * 8, z * 30)))
}

// --- Cheveux ---
/** Point sur le crâne : `tour` 0 devant, 90 à sa gauche ; `haut` 0 à l'équateur, 90 au sommet. */
const crane = (tour: number, haut: number, e: number): P3 => {
  const a = (tour * Math.PI) / 180, h = (haut * Math.PI) / 180
  return [CRANE_C[0] + Math.sin(a) * Math.cos(h) * (CRANE_R[0] + e), CRANE_C[1] + Math.sin(h) * (CRANE_R[1] + e), CRANE_C[2] + Math.cos(a) * Math.cos(h) * (CRANE_R[2] + e)]
}
/** Zone chevelue : front dégagé, tempes, nuque. */
const chevelu = (front = 1.49, nuque = 1.21, tempe = 1.3): F => (x, y, z) => {
  const X = Math.abs(x)
  const cote = lisse(0.13, 0.225, X), arriere = lisse(0.1, -0.06, z)
  const bord = front + (tempe - front) * cote * lisse(0.17, 0.06, z) + (nuque - tempe) * arriere * lisse(0.27, 0.2, X)
  return (bord + (arriere > 0.5 && cote < 0.5 ? (nuque - bord) * (1 - cote) : 0) - y) * 0.8
}
const calotte = (e: number, front?: number, nuque?: number, tempe?: number): F => inter(0.02, gonfler(CRANE, e), chevelu(front, nuque, tempe))
const meche = (pts: P3[], r: number, bout = 0.3): F => boudin(pts, (t) => r * (0.72 + 0.28 * Math.sin(Math.PI * Math.min(1, t * 1.4))) * (1 - (1 - bout) * t ** 2.4), 17)

const raie: F = (() => {
  const l: F[] = [calotte(0.022)]
  // Grand volume : de la raie, à gauche du personnage, vers la droite.
  for (let i = 0; i < 9; i++) {
    const z = 0.205 - i * 0.048, t = i / 8
    const y = CRANE_C[1] + CRANE_R[1] * Math.sqrt(Math.max(0.02, 1 - (0.1 / CRANE_R[0]) ** 2 - (z / CRANE_R[2]) ** 2))
    const fin = 1.36 - 0.05 * t
    l.push(meche([[0.105, y + 0.012, z], [0.03, y + 0.075 - 0.012 * t, z + 0.028 * (1 - t)], [-0.1, y + 0.055, z + 0.03 * (1 - t)], [-0.215, y - 0.05 + 0.02 * t, z + 0.008], [-0.268, fin + 0.045, z * 0.78]], 0.05, 0.42))
  }
  // Mèche du front, qui retombe sur le côté.
  l.push(meche([[0.1, 1.55, 0.2], [0.02, 1.605, 0.255], [-0.1, 1.57, 0.262], [-0.2, 1.49, 0.2], [-0.255, 1.4, 0.115]], 0.04, 0.3))
  // Petit côté.
  for (let i = 0; i < 6; i++) {
    const z = 0.17 - i * 0.062, y = CRANE_C[1] + CRANE_R[1] * Math.sqrt(Math.max(0.02, 1 - (0.12 / CRANE_R[0]) ** 2 - (z / CRANE_R[2]) ** 2))
    l.push(meche([[0.108, y + 0.008, z], [0.17, y + 0.012, z + 0.012], [0.24, y - 0.08, z + 0.006], [0.272, 1.36, z * 0.82]], 0.036, 0.4))
  }
  // Nuque.
  for (let i = -3; i <= 3; i++) l.push(meche([crane(180 + i * 21, 62, 0.02), crane(180 + i * 22, 30, 0.032), crane(180 + i * 21, -4, 0.02), crane(180 + i * 19, -30, 0.002)], 0.042, 0.4))
  // Stries le long des mèches : couchées sur le dessus, verticales sur la nuque.
  const f = union(0.008, ...l)
  return (x, y, z) => { const n = lisse(-0.1, -0.19, z) * lisse(1.5, 1.4, y), k = (z + 0.01 * bruit(x * 5, y * 6, z * 5)) * (1 - n) + (x + 0.012 * bruit(x * 9, y * 7, z * 9)) * n; return f(x, y, z) - 0.0011 * Math.sin(k * 300) }
})()

/** Boucles en coquille, rangées en spirale sur le crâne. */
export const BOUCLES: { c: P3; r: number }[] = Array.from({ length: 74 }, (_, i) => {
  const h = (Math.asin(1 - (i + 0.4) * 0.0128) * 180) / Math.PI, a = ((i * 137.508 + 180) % 360) - 180
  return { a, h, i }
}).filter(({ a, h }) => h > (Math.abs(a) < 62 ? 30 : Math.abs(a) < 110 ? 20 : 6)).map(({ a, h, i }) => ({ c: crane(a, h, 0.026 + (i % 4) * 0.007), r: 0.053 + ((i * 7) % 5) * 0.003 }))
const coquille = ({ c, r }: { c: P3; r: number }): F => {
  // Axe de la spirale : vers l'extérieur du crâne.
  const n = [c[0] - CRANE_C[0], c[1] - CRANE_C[1] + 0.05, c[2] - CRANE_C[2]], L = Math.hypot(...n)
  const [nx, ny, nz] = n.map((v) => v / L) as P3
  const u: P3 = Math.abs(ny) > 0.9 ? [1, 0, 0] : [nz / Math.hypot(nx, nz), 0, -nx / Math.hypot(nx, nz)]
  const v: P3 = [ny * u[2] - nz * u[1], nz * u[0] - nx * u[2], nx * u[1] - ny * u[0]]
  return (x, y, z) => {
    const a = x - c[0], b = y - c[1], d = z - c[2], q = Math.hypot(a, b, d)
    if (q > r * 1.7) return q - r
    const e = a * nx + b * ny + d * nz, U = a * u[0] + b * u[1] + d * u[2], V = a * v[0] + b * v[1] + d * v[2], R = Math.hypot(U, V)
    const s = 0.5 + 0.5 * Math.cos(Math.atan2(V, U) + (R / r) * 11.5)
    return q - r + 0.0085 * (1 - s) ** 2 * lisse(-0.3 * r, 0.3 * r, e) + 0.004 * lisse(0.4 * r, 0, R)
  }
}
const boucles = union(0.004, calotte(0.016, 1.52, 1.35, 1.42), ...BOUCLES.map(coquille))
const court: F = union(0.01, (x, y, z) => calotte(0.013, 1.5, 1.2)(x, y, z) - 0.002 * bruit(x * 60, y * 60, z * 60))
const crete: F = union(0.01, calotte(0.008, 1.5, 1.2), ...Array.from({ length: 13 }, (_, i) => {
  const a = 24 + i * 11.5, h = 0.115 - Math.abs(i - 4) * 0.007, x = ((i % 3) - 1) * 0.022
  const b = [x, CRANE_C[1] + Math.sin((a * Math.PI) / 180) * CRANE_R[1], CRANE_C[2] + Math.cos((a * Math.PI) / 180) * CRANE_R[2]] as P3
  const n = [x * 1.4, Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180) + 0.35] as P3
  return meche([b, [b[0] + n[0] * h * 0.6, b[1] + n[1] * h * 0.6, b[2] + n[2] * h * 0.5], [b[0] + n[0] * h * 1.1, b[1] + n[1] * h * 1.15, b[2] + n[2] * h * 1.1]], 0.05, 0.16)
}))
const longs: F = union(0.01, calotte(0.024, 1.5, 1.2), ...Array.from({ length: 19 }, (_, i) => {
  const a = 62 + (i * 236) / 18
  const [x0, y0, z0] = crane(a, 74, 0.02), m = crane(a, 28, 0.045), b = crane(a, -10, 0.045)
  const s = Math.sin((a * Math.PI) / 180), c = Math.cos((a * Math.PI) / 180)
  return meche([[x0, y0, z0], m, b, [s * 0.262, 1.13, c * 0.235 - 0.02], [s * 0.235, 0.985 + 0.02 * (i % 3), c * 0.215 - 0.03]], 0.048, 0.35)
}), ...[-1, 1].flatMap((s) => [0, 1, 2].map((i) => meche([[s * 0.012, 1.6, 0.13 - i * 0.05], [s * 0.12, 1.6, 0.17 - i * 0.05], [s * 0.225, 1.5, 0.15 - i * 0.05], [s * 0.285, 1.36, 0.085 - i * 0.05]], 0.044, 0.6))))

const stries = (f: F, a = 0.0012): F => (x, y, z) => { const k = Math.atan2(x, z) * 0.24 + 0.012 * bruit(x * 8, y * 6, z * 8); return f(x, y, z) - a * Math.sin(k * 320) }
const long: F = stries(longs)
/** Dégradé : côtés ras, dessus texturé vers l'avant. */
const degrade: F = union(0.006, (x, y, z) => calotte(0.006, 1.5, 1.25)(x, y, z) - 0.0012 * bruit(x * 90, y * 90, z * 90), ...Array.from({ length: 46 }, (_, i) => {
  const a = (i * 137.508) % 360, h = 90 - Math.sqrt((i + 0.5) / 46) * 46, b = crane(a, h, 0.004), s = 0.03 + 0.012 * ((i * 7) % 5) / 4
  return meche([b, [b[0] * 1.04 + 0.006 * ((i % 3) - 1), b[1] + s * 0.75, b[2] + 0.014], [b[0] * 1.08 + 0.012 * ((i % 3) - 1), b[1] + s * 1.05, b[2] + 0.046]], 0.024, 0.25)
}))
const afro: F = (x, y, z) => { const f = union(0.03, oeuf([0, 1.45, -0.045], [0.355, 0.32, 0.315]), oeuf([0, 1.6, -0.03], [0.3, 0.2, 0.27])); const creux = oeuf([0, 1.25, 0.2], [0.232, 0.255, 0.2]); return moins(0.02, f, creux)(x, y, z) - 0.011 * bruit(x * 38, y * 38, z * 38) - 0.006 * bruit(x * 85, y * 85, z * 85) }
const chignon: F = union(0.012, stries((x, y, z) => calotte(0.013, 1.5, 1.2)(x, y, z), 0.0012), (x, y, z) => oeuf([0, 1.655, -0.12], [0.075, 0.066, 0.07])(x, y, z) - 0.0035 * Math.sin(Math.atan2(y - 1.655, x) * 7 + (z + 0.12) * 60), anneau([0, 1.612, -0.09], 0.05, 0.05, 0.011))
const mulet: F = union(0.012, degrade, stries(union(0.01, ...Array.from({ length: 13 }, (_, i) => { const a = 180 + (i - 6) * 13, s = Math.sin((a * Math.PI) / 180), c = Math.cos((a * Math.PI) / 180); return meche([crane(a, 55, 0.01), crane(a, 12, 0.026), crane(a, -22, 0.02), [s * 0.22, 1.09, c * 0.215 - 0.012], [s * 0.21, 0.985 + 0.012 * (i % 3), c * 0.225 - 0.045]], 0.04, 0.35) }))))
/** Tresses collées, puis pendantes. */
const tresse = (pts: P3[], r: number): F => { const c = boudin(pts, (t) => r * (1 - 0.35 * t), 34); return (x, y, z) => { const d = c(x, y, z); return d > 0.02 ? d : d + 0.0042 * Math.abs(Math.sin((y - z * 0.8) * 95 + (x > 0 ? 1 : -1) * x * 40)) } }
const tresses: F = union(0.003, calotte(0.004, 1.5, 1.25), ...Array.from({ length: 11 }, (_, i) => {
  const X = (i - 5) * 0.046, k = Math.sqrt(Math.max(0.02, 1 - (X / 0.275) ** 2)), p = (h: number, e = 0.012): P3 => { const a = (h * Math.PI) / 180; return [X * (1 + 0.1 * Math.sin(a)), CRANE_C[1] + Math.sin(a) * (CRANE_R[1] + e) * k, CRANE_C[2] + Math.cos(a) * (CRANE_R[2] + e) * k] }
  const bas = p(196)
  return tresse([p(40), p(70), p(100), p(135), p(168), [bas[0] * 1.02, bas[1] - 0.05, bas[2] - 0.012], [bas[0] * 1.02, 1.12, bas[2] - 0.03], [bas[0] * 1.0, 0.985 + 0.015 * (i % 2), bas[2] - 0.03]], 0.0235)
}))

// --- Barbes, posées sur le visage de chacun ---
const barbe = (visage: F, e: number, haut: number, trou = true): F => {
  // Des pattes au menton, bouche et joues dégagées.
  const zone: F = (x, y, z) => { const X = Math.abs(x), bord = haut - 0.075 * lisse(0.2, 0.09, X) + 0.09 * lisse(0.21, 0.255, X); return Math.max(y - bord, -(z - 0.02 + 0.03 * lisse(1.2, 1.3, y)) * 0.9) * 0.8 }
  const bouche: F = (x, y) => (Math.hypot(x / 0.06, (y - 1.171) / 0.028) - 1) * 0.026
  const f = inter(0.012, (x, y, z) => visage(x, y, z) - e - 0.0028 * bruit(x * 55, y * 26, z * 55) - 0.0012 * Math.sin(Math.atan2(x, z) * 90 + 3 * bruit(x * 12, y * 12, z * 12)), zone, (x, y, z) => -(visage(x, y, z) + 0.01))
  return trou ? moins(0.008, f, bouche) : f
}
const moustache = (visage: F, l: number, tombe: number): F => {
  const a = (x: number, y: number) => devant(visage, x, y, 0.003)
  const f = miroir(boudin([a(0.004, 1.222), a(l * 0.5, 1.22), a(l, 1.205 - tombe * 0.4), a(l * 1.22, 1.2 + (tombe < 0 ? -tombe : -tombe * 1.6))], (t) => 0.0145 - 0.0095 * t, 14))
  return (x, y, z) => f(x, y, z) - 0.0012 * Math.sin((y - Math.abs(x) * 0.4) * 620)
}
const bouc = (visage: F): F => inter(0.01, barbe(visage, 0.016, 1.24), (x) => Math.abs(x) - 0.078 + 0)

// --- Hauts ---
interface Haut { e?: number; bas: number; manche: number; r?: [number, number]; col?: [number, number, number]; plis?: number; poignets?: boolean; ceinture?: boolean; matelas?: number; plus?: (peau: F) => F[] }
const arete = (n: number, l: number) => Math.exp(-((n / (l * 0.62)) ** 2))
/** Plis de tissu : des arêtes fines qui tirent depuis l'aisselle, et suivent le bras sur les manches. */
const pliage = (a: number): F => (x, y, z) => {
  const X = Math.abs(x), m = lisse(0.16, 0.21, X), h = (y + 0.35 * X) * (1 - m) + (1.05 - auBras(x, y)) * m, w = 0.45 + 0.55 * lisse(0.9, 0.62, y) * (1 - m) + 0.35 * m
  // Sur les hanches, deux plis se croisent et feraient une bosse froissée contre la main : ils s'y effacent.
  const hanche = 1 - 0.75 * lisse(0.09, 0.14, X) * lisse(0.72, 0.66, y) * (1 - m)
  return a * hanche * (0.5 * bruit(x * 10 + 4, h * 12, z * 10) - w * (0.85 * arete(bruit(x * 6 + 3, h * 15, z * 6), 0.34) + 0.25 * arete(bruit(x * 11 + 8, h * 26, z * 11 + 5), 0.36)))
}
/** Vêtement du buste : volume gonflé, encolure creusée, manches et ourlet ouverts. */
function haut({ e = 0.017, bas, manche, r = [0.074, 0.068], col = [0.088, 1.035, 0.03], plis = 0.006, poignets, ceinture, matelas, plus }: Haut): F {
  const corps = union(0.035, gonfler(BUSTE, e), baton([0, 0.63, 0], [0, 0.68, 0], 0.13 + e * 0.6))
  const m = manche > 0 ? inter(0.006, miroir(baton(surBras(-0.02), surBras(manche), r[0], r[1])), (x, y) => auBras(x, y) - manche) : null
  const plat = pliage(plis)
  // Doudoune : boudins cousus tous les 5,5 cm, sur le buste comme sur les manches.
  const pl: F = matelas ? (x, y, z) => { const k = manche > 0 ? lisse(-0.012, 0.026, auBras(x, y)) * lisse(0.12, 0.165, Math.abs(x)) : 0, b = (h: number) => 0.9 - 1.7 * Math.abs(Math.sin((Math.PI * h) / 0.055)) ** 0.6; return plat(x, y, z) + matelas * (b(y) * lisse(0.45, 0, k) + b(auBras(x, y)) * lisse(0.55, 1, k)) } : plat
  const tout: F = (x, y, z) => (m ? union(0.03, corps, m) : corps)(x, y, z) + pl(x, y, z)
  const trou = [oeuf([0, col[1], col[2]], [col[0], 0.085, col[0]])]
  if (m) trou.push(miroir(baton(surBras(manche - 0.018), surBras(manche + 0.08), r[1] - 0.014)))
  const f = moins(0.006, inter(0.008, tout, plan([0, -1, 0], -bas)), ...trou, inter(0.002, gonfler(BUSTE, e - 0.012), plan([0, 1, 0], bas + 0.02)))
  const milieu: F = (x, y, z) => tout(x, y, z) + 0.0065
  const extra: F[] = [ourlet(milieu, trou[0]!, 0.0088), ourlet(milieu, plan([0, 1, 0], bas), 0.0085)]
  if (m) { const bras = miroir(baton(surBras(-0.02), surBras(manche + 0.1), r[0], r[1])); extra.push(ourlet((x, y, z) => bras(x, y, z) + pl(x, y, z) + 0.0065, (x, y) => auBras(x, y) - manche, 0.0085)) }
  if (poignets) extra.push(miroir(tourner(anneau(surBras(manche - 0.016), r[1] - 0.012, r[1] - 0.012, 0.0105, 0.02), [0, 0, 40], surBras(manche - 0.016))))
  if (ceinture) extra.push(inter(0.006, moins(0.003, gonfler(BUSTE, e + 0.003), gonfler(BUSTE, e - 0.016)), plan([0, 1, 0], bas + 0.034), plan([0, -1, 0], -bas)))
  return union(0.003, f, ...extra, ...(plus ? plus(tout) : []))
}
const miroir2 = (f: F): F => (x, y, z) => f(x, y, Math.abs(z))
const auDos = (x: number, z: number) => Math.atan2(Math.abs(x), z)
/** Pièce de tissu cousue sur le devant, qui suit le vêtement : `r` borne la zone vue de face. */
const cousu = (peau: F, e: number, r: (x: number, y: number) => number, dos = false): F => inter(0.003, gonfler(peau, e), (x, y) => r(x, y), plan([0, 0, dos ? 1 : -1], -0.02), (x, y, z) => -peau(x, y, z) - 0.012)
const rect = (cx: number, cy: number, l: number, h: number, r = 0.006) => (x: number, y: number) => { const a = Math.abs(x - cx) - l + r, b = Math.abs(y - cy) - h + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r }
const bouton = (peau: F, x: number, y: number, r = 0.0068): F => { const q = devant(peau, x, y, 0.0065); return oeuf(q, [r, r, 0.0045]) }
const pocheRabat = (peau: F, x: number, y: number, l = 0.034, h = 0.036): F[] => [cousu(peau, 0.0065, rect(x, y, l, h)), cousu(peau, 0.0115, (a, b) => Math.max(rect(x, y + h - 0.004, l + 0.0025, 0.0155)(a, b), -(b - (y + h - 0.019) - 0.12 * Math.abs(a - x)))), bouton((a, b, c) => peau(a, b, c) - 0.0075, x, y + h - 0.013)]
/** Col rabattu : une feuille posée sur le cou et sur la poitrine, pointes devant. `v` ouvre l'échancrure. */
const colRabattu = (peau: F, v = 1, long = 1): F => {
  const cone: F = (x, y, z) => (Math.hypot(x, z + 0.004) - (0.083 + Math.max(0, 1.022 - y) * 0.55)) * 0.86
  const b = union(0.012, gonfler(peau, 0.003), inter(0.002, cone, plan([0, 1, 0], 1.03)))
  return inter(0.0035, gonfler(b, 0.0072), (x, y, z) => -b(x, y, z) - 0.002, plan([0, 1, 0], 1.02), (x, y, z) => Math.hypot(x, z * 0.95, (y - 1.03) * 1.12) - 0.119 - 0.038 * long * Math.exp(-(((auDos(x, z) - 0.55) / 0.3) ** 2)), (x, y, z) => (0.1 + v * (1.022 - y) * 3.4 - auDos(x, z)) * 0.07)
}
const patte = (peau: F, bas: number, haut: number, n: number, x = 0.004): F[] => [cousu(peau, 0.0045, rect(x, (bas + haut) / 2, 0.0155, (haut - bas) / 2, 0.003)), ...Array.from({ length: n }, (_, i) => bouton((a, b, c) => peau(a, b, c) - 0.002, x, bas + 0.03 + ((haut - bas - 0.05) * i) / (n - 1)))]
const kangourou = (peau: F): F => cousu(peau, 0.0085, (x, y) => Math.max(Math.abs(y - 0.648) - 0.045, Math.abs(x) - 0.1 + 0.9 * Math.max(0, y - 0.645)))
const debardeur = (large: number): F => {
  const f = haut({ e: 0.019, bas: 0.575, manche: 0, col: [0.1, 1.0, 0.055], plis: 0.005 })
  // Emmanchures : on creuse autour des épaules.
  const trou = miroir(oeuf([0.205, 0.94, 0], [0.085 + large, 0.13 + large, 0.16]))
  return union(0.004, moins(0.006, f, trou), ourlet(gonfler(BUSTE, 0.0125), trou, 0.0088))
}
const capuche: F = union(0.02, moins(0.01, oeuf([0, 1.0, -0.075], [0.135, 0.07, 0.085]), oeuf([0, 1.045, -0.045], [0.1, 0.062, 0.075])), tourner(anneau([0, 1.0, 0.01], 0.104, 0.1, 0.024, 0.022), [16, 0, 0], [0, 1, 0]))
const col3 = (h: number): F => tourner(coque(moins(0, inter(0.01, baton([0, 0.9, -0.01], [0, 1.2, -0.005], 0.085, 0.082), plan([0, 1, 0], 1.0 + h), plan([0, -1, 0], -0.96)), () => 9), 0.007), [10, 0, 0], [0, 1, 0])
/** Revers de veste : deux feuilles qui longent le V, crantées en haut. */
const revers = (peau: F): F => cousu(peau, 0.0075, (x, y) => { const X = Math.abs(x), v = X - (y - 0.765) * 0.36, l = 0.05 * lisse(0.77, 0.9, y) + 0.004; return Math.max(-v, v - l + 0.03 * lisse(0.925, 0.935, y) * lisse(0.96, 0.95, y), 0.766 - y, y - 0.985) * 0.85 })
const jupe = (y0: number, y1: number, r0: number, r1: number, plat = 0.8): F => inter(0.006, (x, y, z) => {
  const t = lisse(y0, y1, y), r = r0 + (r1 - r0) * t
  const a = Math.atan2(z, x)
  return (Math.hypot(x, z / plat) - r - 0.006 * t * Math.sin(a * 9 + 2 * bruit(x * 5, 2, z * 5))) * 0.78
}, plan([0, 1, 0], y0 + 0.04), plan([0, -1, 0], -y1))
const tunique = (y1: number, r1: number, col: F | null): F => union(0.02, haut({ e: 0.022, bas: 0.56, manche: POING - 0.012, r: [0.08, 0.07], col: [0.076, 1.04, 0.02], plis: 0.007 }), moins(0.004, jupe(0.66, y1, 0.19, r1), jupe(0.4, y1 - 0.05, 0.15, r1 - 0.016)), ...(col ? [col] : []))

// --- Bas ---
interface Bas { cuisse: number; genou: number; ourlet: number; y: number; taille?: number; plis?: number; serre?: boolean; passants?: boolean; bavette?: boolean }
function bas({ cuisse, genou, ourlet: bout, y, taille = 0.655, plis = 0.005, serre, passants, bavette }: Bas): F {
  const rY = (h: number) => (h > 0.31 ? genou + (cuisse - genou) * lisse(0.31, 0.53, h) : genou + (bout - genou) * lisse(0.31, Math.min(y, 0.3), h))
  const jambes: F = miroir((x, h, z) => {
    const t = Math.min(1, Math.max(0, (0.55 - h) / 0.46))
    return (Math.hypot(x - (0.09 + 0.017 * t), (z + 0.002) / 1.02) - rY(h)) * 0.86
  })
  const pl = pliage(plis)
  // Le tissu se casse au genou et se tasse sur la chaussure.
  const tassement: F = (x, h, z) => (y < 0.2 ? -plis * (1.3 * lisse(0.2, y + 0.015, h) + 0.6 * Math.exp(-(((h - 0.31) / 0.045) ** 2))) * arete(bruit(x * 7 + (x > 0 ? 2 : 11), h * 27, z * 7), 0.42) : 0)
  const f: F = union(0.028, inter(0.02, jambes, plan([0, 1, 0], 0.575)), inter(0.01, gonfler(BUSTE, 0.011), plan([0, 1, 0], taille), plan([0, -1, 0], -0.5)))
  const fente = boite([0, 0.22, 0], [0.004, 0.262, 0.4], 0.002)
  const corps = moins(0.02, inter(0.006, (x, h, z) => f(x, h, z) + pl(x, h, z) + tassement(x, h, z), plan([0, -1, 0], -y)), fente)
  const trou = miroir(baton([0.107, y - 0.1, -0.002], [0.107, y + 0.012, -0.002], bout - 0.015))
  const ceint = inter(0.004, moins(0.003, gonfler(BUSTE, 0.0145), gonfler(BUSTE, 0.002)), plan([0, 1, 0], taille + 0.003), plan([0, -1, 0], -(taille - 0.033)))
  const bord = ourlet(miroir((x, h, z) => Math.hypot(x - (0.09 + 0.017 * Math.min(1, (0.55 - h) / 0.46)), z + 0.002) - rY(h) + 0.0065), plan([0, 1, 0], y), 0.0098)
  const plus: F[] = []
  if (passants) {
    plus.push(inter(0.002, gonfler(BUSTE, 0.0205), plan([0, 1, 0], taille + 0.006), plan([0, -1, 0], -(taille - 0.039)), (x, _h, z) => Math.min(...[0.5, 1.5, 2.45, Math.PI].map((a) => Math.abs(auDos(x, z) - a))) * 0.15 - 0.0052))
    plus.push(miroir(cousu((x, h, z) => corps(x, h, z), 0.004, (x, h) => Math.max(rect(0.072, 0.545, 0.033, 0.036, 0.004)(x, h), (0.505 + 0.42 * Math.abs(x - 0.072) - h) * 0.92), true)))
  }
  if (bavette) {
    const T = gonfler(BUSTE, 0.033)
    plus.push(cousu(T, 0.0075, (x, h) => Math.max(rect(0, 0.76, 0.092, 0.115, 0.012)(x, h), (Math.abs(x) - 0.092 + 0.22 * Math.max(0, h - 0.72)) * 0.95)), cousu(T, 0.0125, (x, h) => rect(0, 0.79, 0.045, 0.035)(x, h)))
    plus.push(miroir(boudin([devant(T, 0.066, 0.845, 0.004), devant(T, 0.075, 0.9, 0.004), [0.092, 1.01, 0.06], [0.096, 1.03, 0], [0.085, 1.0, -0.085], [0.05, 0.86, -0.155], [0.022, 0.7, -0.15]], () => 0.0125, 22)), inter(0.006, moins(0.002, union(0.03, gonfler(BUSTE, 0.041), corps), gonfler(BUSTE, 0.024)), plan([0, 1, 0], 0.69), plan([0, -1, 0], -0.5)))
    for (const x of [-0.068, 0.068]) plus.push(oeuf(devant(T, x, 0.852, 0.012), [0.012, 0.012, 0.007]))
  }
  return union(0.003, moins(0.005, corps, trou), ceint, bord, ...plus, ...(serre ? [miroir(anneau([0.107, y + 0.013, -0.002], bout - 0.008, bout - 0.008, 0.01, 0.017))] : []))
}
const pochesCargo: F = miroir(tourner(union(0.002, boite([0.196, 0.405, 0], [0.013, 0.05, 0.043], 0.009), boite([0.2, 0.444, 0], [0.0125, 0.0165, 0.0465], 0.005), boite([0.2095, 0.402, 0], [0.0025, 0.038, 0.005], 0.0015), miroir2(oeuf([0.2125, 0.437, 0.03], [0.0035, 0.006, 0.006]))), [0, 0, 3], [0.196, 0.41, 0]))
/** Collant : la jambe elle-même, un rien plus grosse. */
const collant = (y: number, e = 0.007): F => union(0.003, moins(0.003, inter(0.003, union(0.03, gonfler(JAMBE, e), inter(0.01, gonfler(BUSTE, e + 0.004), plan([0, -1, 0], -0.5), plan([0, 1, 0], 0.655))), plan([0, 1, 0], 0.655), plan([0, -1, 0], -y)), inter(0.001, gonfler(JAMBE, e - 0.008), plan([0, 1, 0], y + 0.012))), ourlet(gonfler(JAMBE, e - 0.003), plan([0, 1, 0], y), 0.0055), inter(0.003, moins(0.002, gonfler(BUSTE, 0.0145), gonfler(BUSTE, 0.002)), plan([0, 1, 0], 0.658), plan([0, -1, 0], -0.622)))
const kilt: F = union(0.003, moins(0.004, inter(0.004, (x, y, z) => { const a = Math.atan2(x, z), t = lisse(0.62, 0.33, y), ou = lisse(0.5, 0.8, Math.abs(a)); return (Math.hypot(x, z / 0.8) - (0.158 + 0.058 * t) - 0.0075 * ou * (((a * 5.6) % 1 + 1) % 1 - 0.5) * (0.4 + t)) * 0.8 }, plan([0, 1, 0], 0.655), plan([0, -1, 0], -0.33)), (x, y, z) => Math.max((Math.hypot(x, z / 0.8) - 0.146 - 0.056 * lisse(0.62, 0.33, y)) * 0.8, y - 0.6)), inter(0.003, moins(0.002, gonfler(BUSTE, 0.026), gonfler(BUSTE, 0.004)), plan([0, 1, 0], 0.66), plan([0, -1, 0], -0.622)))

// --- Chaussures ---
/** Semelle : talon large, avant arrondi, rainure à mi-hauteur. `crans` creuse le dessous. */
const semelle = (l: number, h: number, L = 1, crans = 0, talon = 0): F => {
  const f = inter(0.005, (x, y, z) => { const t = lisse(-0.06, 0.12, z); return (Math.hypot(x - (0.106 + 0.008 * t), Math.max(0, Math.abs(z - 0.04 * L) - 0.055 * L)) - (l + 0.007 * t) + 0.0022 * Math.exp(-(((y - h * 0.42) / 0.0025) ** 2)) + crans * lisse(0.014, 0.01, y) * (Math.sin(z * 260) > 0 ? 1 : 0)) * 0.9 }, (_x, y, z) => (y - h - 0.011 * lisse(0.1, 0.155, z) - talon * lisse(0.05, -0.02, z)) * 0.95, plan([0, -1, 0], 0))
  return crans ? moins(0.003, f, boite([0.107, 0, 0.028], [0.1, 0.008, 0.016], 0.003)) : f
}
/** Tige d'une basket : bout arrondi, talon galbé, col matelassé, languette. */
const chausson = (h: number, bout = 0.05): F => inter(0.006, union(0.026, oeuf([0.1155, 0.034, 0.08], [bout, 0.046, 0.068]), oeuf([0.1105, 0.05, -0.012], [0.0475, 0.062, 0.05]), baton([0.112, 0.05, 0.045], [0.107, h, -0.004], 0.0425, 0.0475)), plan([0, 1, 0], h), plan([0, -1, 0], -0.014))
const basket = (h: number, plus: F[] = []): F => { const t = chausson(h); return miroir(union(0.0035, moins(0.004, t, baton([0.107, h - 0.012, -0.004], [0.107, h + 0.05, -0.004], 0.038)), tourner(anneau([0.107, h - 0.003, -0.004], 0.0435, 0.0445, 0.0085, 0.0105), [6, 0, 0], [0.107, h, 0]), tourner(boite([0.1125, h + 0.004, 0.04], [0.021, 0.019, 0.0075], 0.007), [-24, 0, 0], [0.1125, h, 0.04]), ...plus)) }
/** Lacets croisés posés sur la tige. Chaque rang : hauteur du départ et angle au-dessus de l'horizontale. */
const lacets = (tige: F, rangs: [number, number][], noeud = true): F => {
  const pt = ([y, a]: [number, number], dx: number, e: number): P3 => { const u = [Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)] as const; let t = 0; const x = 0.1125 + dx; while (t < 0.16 && tige(x, y + u[0] * t, 0.02 + u[1] * t) < e) t += 0.0008; return [x, y + u[0] * t, 0.02 + u[1] * t] }
  const l: F[] = []
  rangs.forEach((r, i) => {
    const n = rangs[i + 1]
    if (!i || !n) l.push(boudin([pt(r, -0.0215, 0.001), pt(r, 0, 0.0045), pt(r, 0.0215, 0.001)], () => 0.0037, 8))
    if (n) for (const s of [1, -1]) { const m: [number, number] = [(r[0] + n[0]) / 2, (r[1] + n[1]) / 2]; l.push(boudin([pt(r, -0.021 * s, 0.0008), pt(m, 0, s > 0 ? 0.006 : 0.0035), pt(n, 0.021 * s, 0.0008)], () => 0.0036, 8)) }
    for (const s of [1, -1]) l.push(boule(pt(r, 0.0225 * s, 0), 0.0044))
  })
  if (noeud) { const [x, y, z] = pt(rangs.at(-1)!, 0, 0.007); for (const s of [1, -1]) l.push(boudin([[x, y, z], [x + s * 0.02, y + 0.011, z + 0.009], [x + s * 0.031, y - 0.003, z + 0.011], [x + s * 0.016, y - 0.007, z + 0.009], [x, y, z + 0.002]], () => 0.0031, 14), boudin([[x, y, z], [x + s * 0.012, y - 0.013, z + 0.01], [x + s * 0.02, y - 0.027, z + 0.013]], () => 0.0029, 7)); l.push(boule([x, y, z + 0.002], 0.0062)) }
  return miroir(union(0.0012, ...l))
}
const tige = (h: number, r: number, bosse = 0.05): F => inter(0.008, union(0.028, oeuf([0.116, 0.032, 0.074], [0.052, bosse, 0.074]), baton([0.107, 0.03, -0.012], [0.106, h, -0.006], 0.052, r)), plan([0, 1, 0], h), plan([0, -1, 0], -0.012))
const T_RANGERS = tige(0.205, 0.054, 0.054)
const rangers: F = miroir(union(0.003, moins(0.004, T_RANGERS, baton([0.106, 0.185, -0.006], [0.106, 0.26, -0.006], 0.043)), anneau([0.106, 0.199, -0.006], 0.0495, 0.0495, 0.0085, 0.011),
  inter(0.002, gonfler(T_RANGERS, 0.0035), (x, y, z) => (0.112 + 0.35 * (y - 0.03) + 9 * (x - 0.115) ** 2 - z) * 0.9), inter(0.002, gonfler(T_RANGERS, 0.0035), (_x, y, z) => (z + 0.03 - 0.25 * (y - 0.05)) * 0.95, plan([0, 1, 0], 0.09)), inter(0.002, gonfler(T_RANGERS, 0.0032), (_x, y) => Math.abs(y - 0.128) - 0.007, plan([0, 0, 1], 0.02))))
const T_BOTTES: F = inter(0.004, union(0.03, oeuf([0.118, 0.032, 0.09], [0.042, 0.038, 0.085]), baton([0.107, 0.05, -0.012], [0.106, 0.25, -0.006], 0.05, 0.062)), (x, y, z) => (y - 0.228 - 0.028 * Math.abs(Math.cos(Math.atan2(z + 0.006, x - 0.106)))) * 0.8, plan([0, -1, 0], -0.01))
const bottes: F = miroir(union(0.002, moins(0.004, T_BOTTES, baton([0.106, 0.2, -0.006], [0.106, 0.32, -0.006], 0.052)), inter(0.002, gonfler(T_BOTTES, 0.0032), (_x, y, z) => (0.085 + 0.5 * (y - 0.03) - z) * 0.85), inter(0.002, gonfler(T_BOTTES, 0.0032), (_x, y, z) => (z + 0.028 - 0.2 * (y - 0.05)) * 0.95, plan([0, 1, 0], 0.085)), ...[0, 1, 2].map((i) => inter(0.001, gonfler(T_BOTTES, 0.0022), (x, y) => (Math.abs(Math.abs(y - 0.155 - i * 0.016) - 0.6 * Math.abs(Math.abs(x - 0.106) - 0.02)) - 0.0024) * 0.8, plan([0, 0, -1], 0)))))
const T_HALTERO = chausson(0.112), T_BASKET = chausson(0.105), T_MONTANTE = chausson(0.168)
const PIED_LISSE = union(0.018, CORPS, miroir(oeuf([0.115, 0.027, 0.098], [0.05, 0.028, 0.058])))
const chaussettes: F = union(0.002, inter(0.003, (x, y, z) => gonfler(PIED_LISSE, 0.0062)(x, y, z) - 0.0011 * Math.sin(Math.atan2(z, Math.abs(x) - 0.106) * 22) * lisse(0.08, 0.1, y), plan([0, 1, 0], 0.212)), ourlet(gonfler(CORPS, 0.003), plan([0, 1, 0], 0.21), 0.0068))
const CHAUSSURES: [P3, P3] = [[-0.22, -0.02, -0.12], [0.22, 0.27, 0.2]]

// --- Chapeaux ---
/** Bord de chapeau : plus haut devant que derrière. */
export const BORD = (y = 1.425, pente = 0.2): F => (_x, h, z) => (h - y - pente * z) * 0.97
const sous = (f: F): F => (x, y, z) => -f(x, y, z)
/** Six panneaux cousus, creusés d'un millimètre et demi. */
const panneaux = (f: F): F => (x, y, z) => f(x, y, z) + 0.0016 * Math.exp(-(((Math.sin(3 * Math.atan2(x, z)) / 3) * Math.hypot(x, z) / 0.0032) ** 2)) * lisse(1.44, 1.5, y)
const coiffe = (e: number, bord: F, ep = 0.023, cousue = false): F => union(0.003, moins(0.003, inter(0.006, cousue ? panneaux(gonfler(CRANE, e)) : gonfler(CRANE, e), sous(bord)), gonfler(CRANE, e - ep)), ourlet(gonfler(CRANE, e - 0.008), bord, 0.0095))
const bande = (e: number, bord: F, h: number, ep = 0.012): F => union(0.002, inter(0.008, moins(0.002, gonfler(CRANE, e), gonfler(CRANE, e - ep)), sous(bord), (x, y, z) => bord(x, y, z) - h), ourlet(gonfler(CRANE, e - ep / 2), bord, Math.max(0.0075, ep / 2)), ourlet(gonfler(CRANE, e - ep / 2), (x, y, z) => bord(x, y, z) - h, Math.max(0.0075, ep / 2)))
const visiere = (s: 1 | -1): F => {
  const f: F = (x, y, z) => { const Z = z * s, creux = 0.6 * x * x; const d = Math.hypot(x / 0.215, (Z - 0.16) / 0.29) - 1; return Math.max(d * 0.19, Math.abs(y - (1.492 - 0.17 * (Z - 0.2) - creux * 1.8)) - 0.0115) * 0.8 }
  return inter(0.004, f, sous(gonfler(CRANE, 0.006)), plan([0, 0, -s], -0.05))
}
const cote2 = (x: number, _y: number, z: number) => Math.abs(Math.sin(Math.atan2(x, z) * 34))
const pic = (h: number, c: P3, bouge: P3[]): F => boudin([[c[0], c[1], c[2]], ...bouge], (t) => h * (1 - t) ** 0.85 + 0.008, 16, 0.01)

// --- Lunettes : contours à plat, extrudés devant les yeux ---
type D2 = (x: number, y: number) => number
const Zl = 0.258
const rond = (r: number): D2 => (x, y) => Math.hypot(x, y) - r
const carre = (l: number, h: number, r: number): D2 => (x, y) => { const a = Math.abs(x) - l + r, b = Math.abs(y) - h + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r }
const goutte: D2 = (x, y) => { const t = lisse(0.05, -0.07, y); return Math.hypot(x * (1 + 0.24 * t) - 0.008 * t, y * 1.12) - 0.077 }
const coeur: D2 = (x, y) => { const X = Math.abs(x) / 0.082, Y = (y + 0.012) / 0.082; const u = X, v = Y - 0.62 * Math.sqrt(X + 1e-4); return (Math.hypot(u, v) - 0.92) * 0.062 }
const verre = (f: D2, e: number): F => miroir((x, y, z) => Math.max(f(x - 0.1, y - 1.337), Math.abs(z - Zl + 0.55 * x * x) - e))
function lunettes(f: D2, ep: number): { cadre: F; verres: F } {
  const contour = miroir((x, y, z) => Math.hypot(f(x - 0.1, y - 1.337), z - Zl + 0.55 * x * x) - ep)
  const branches = miroir(boudin([[0.178, 1.352, 0.238], [0.232, 1.352, 0.19], [0.272, 1.345, 0.08], [0.276, 1.325, -0.03]], () => ep * 0.95, 14))
  const pont = boudin([[-0.028, 1.345, Zl], [0, 1.356, Zl + 0.006], [0.028, 1.345, Zl]], () => ep * 0.9, 6)
  return { cadre: union(0.004, contour, branches, pont), verres: verre(f, 0.006) }
}
const L_RONDES = lunettes(rond(0.077), 0.0075), L_AVIATEUR = lunettes(goutte, 0.0055), L_CARREES = lunettes(carre(0.084, 0.062, 0.028), 0.011), L_COEUR = lunettes(coeur, 0.011)
const masqueSki: D2 = (x, y) => carre(0.195, 0.07, 0.05)(x, y - 1.337) - 0 + 0.028 * lisse(0.05, 0, Math.abs(x)) * lisse(1.33, 1.27, y)
const BOITE_L: [P3, P3] = [[-0.32, 1.2, -0.08], [0.32, 1.47, 0.32]]

// --- Accessoires ---
const haltere: F = union(0.002, baton([0, -0.052, -0.09], [0, -0.052, 0.09], 0.0125), ...[-1, 1].flatMap((s) => [0.082, 0.106, 0.127].map((z, i) => {
  const R = [0.062, 0.058, 0.042][i]!
  return inter(0.004, ((x, y) => { const a = Math.atan2(y + 0.052, x), k = Math.PI / 3; return (Math.hypot(x, y + 0.052) * Math.cos(((a % k) + k) % k - k / 2) - R * 0.93) }) as F, plan([0, 0, 1], s * z + 0.011), plan([0, 0, -1], -(s * z - 0.011)))
})))
const shaker: F = union(0.003, inter(0.004, (x, y, z) => Math.hypot(x, z + 0.0) - (0.036 + 0.006 * lisse(-0.12, 0.03, y)), plan([0, 1, 0], 0.03), plan([0, -1, 0], 0.13)), inter(0.004, (x, _y, z) => Math.hypot(x, z) - 0.045, plan([0, 1, 0], 0.062), plan([0, -1, 0], -0.026)), inter(0.004, (x, _y, z) => Math.hypot(x - 0.016, z) - 0.014, plan([0, 1, 0], 0.085), plan([0, -1, 0], -0.05)))
/** Point posé sur la poitrine, à la distance `e` du corps. */
const poitrine = (x: number, y: number, e: number): P3 => { let z = 0.4; while (z > 0 && BUSTE(x, y, z) > e) z -= 0.002; return [x, y, z] }
const memo = new Map<number, number>()
const chaine: F = union(0.002, ...Array.from({ length: 46 }, (_, i) => {
  const a = (i / 46) * Math.PI * 2, x = Math.sin(a) * 0.1, z = Math.cos(a) * 0.088 + 0.012
  const y = 0.985 - 0.078 * lisse(-0.2, 1, Math.cos(a)) - 0.0
  return boule(Math.cos(a) > 0.05 ? [x, y, Math.max(z, poitrine(x, y, 0.024)[2])] : [x, y, z], 0.0092)
}))
const serviette: F = (() => { const l = miroir(boudin([[0, 1.0, -0.075], [0.075, 1.012, -0.045], [0.105, 0.995, 0.03], poitrine(0.092, 0.94, 0.028), poitrine(0.086, 0.86, 0.03), poitrine(0.082, 0.77, 0.03), poitrine(0.084, 0.69, 0.03)], () => 0.03, 26)); return (x, y, z) => l(x, y, z) + 0.0035 * bruit(x * 40, y * 22, z * 40) })()
const giletPlaque = (s: 1 | -1): F => tourner(boite([0, 0.805, s * 0.125], [0.118, 0.118, 0.026], 0.024), [s * -3, 0, 0], [0, 0.805, s * 0.125])
const gilet: F = union(0.004,
  giletPlaque(1), giletPlaque(-1),
  miroir(boudin([[0.082, 0.9, 0.125], [0.092, 0.985, 0.075], [0.095, 1.005, 0], [0.092, 0.985, -0.075], [0.082, 0.9, -0.125]], () => 0.021, 16)),
  inter(0.006, moins(0.002, gonfler(BUSTE, 0.034), gonfler(BUSTE, 0.014)), plan([0, 1, 0], 0.79), plan([0, -1, 0], -0.71)),
  ...[-1, 0, 1].map((i) => boite([i * 0.07, 0.752, 0.168], [0.031, 0.046, 0.021], 0.009)),
  ...[-1, 0, 1].map((i) => boite([i * 0.07, 0.786, 0.176], [0.032, 0.014, 0.018], 0.007)),
  boite([-0.088, 0.9, 0.158], [0.019, 0.04, 0.015], 0.006), baton([-0.098, 0.94, 0.158], [-0.104, 1.0, 0.15], 0.0042, 0.003),
  boite([0.045, 0.872, 0.154], [0.045, 0.013, 0.004], 0.003),
  // Sangles cousues, rabats et boucles.
  ...[0.905, 0.838, 0.815].map((y) => boite([0, y, 0.1515], [0.1, 0.0062, 0.0032], 0.002)), ...[-1, 0, 1].map((i) => boite([i * 0.07, 0.776, 0.1945], [0.008, 0.015, 0.003], 0.002)), miroir(boite([0.088, 0.925, 0.142], [0.0145, 0.011, 0.009], 0.004)),
)
/** Morceaux posés autour d'un point, en éventail. */
const HAUTFORME: F = inter(0.008, (x, y, z) => (Math.hypot(x, z / 0.97) - (0.263 + 0.028 * ((y - 1.56) / 0.25) ** 2)) * 0.92, plan([0, 1, 0], 1.84), sous(BORD(1.45, 0.08)))
const bordRond = (R: number, y0: number, leve: number): F => (x, y, z) => { const r = Math.hypot(x, z); return Math.max(Math.max(r - R, 0) * 0.8, Math.abs(y - (y0 + 0.08 * z + leve * lisse(R * 0.72, R, r) * (0.5 + 0.5 * Math.cos(2 * Math.atan2(z, x))))) * 0.8 - 0.0085) - 0.0015 }
const ruban = (f: F, y0: number, h: number): F => inter(0.003, gonfler(f, 0.006), (x, y, z) => -f(x, y, z) - 0.006, sous(BORD(y0, 0.08)), (x, y, z) => BORD(y0, 0.08)(x, y, z) - h)
const PAILLE: F = inter(0.02, gonfler(CRANE, 0.034), plan([0, 1, 0], 1.6), sous(BORD(1.45, 0.08)))
const casqueViking: F = union(0.004, coiffe(0.036, BORD(1.45, 0.12)), bande(0.044, BORD(1.45, 0.12), 0.045, 0.016), inter(0.003, moins(0.001, gonfler(CRANE, 0.045), gonfler(CRANE, 0.03)), (x, _y, z) => Math.min(Math.abs(x), Math.abs(z)) - 0.015, sous(BORD(1.47, 0.12))), ...Array.from({ length: 14 }, (_, i) => { const a = ((i + 0.5) / 14) * Math.PI * 2; return boule([Math.sin(a) * 0.301, 1.473 + 0.12 * Math.cos(a) * 0.28, Math.cos(a) * 0.287], 0.0095) }))
const cornes: F = miroir(boudin([[0.262, 1.52, 0], [0.35, 1.54, 0], [0.405, 1.62, 0.005], [0.4, 1.73, 0.015]], (t) => 0.043 * (1 - t) ** 0.8 + 0.004, 22))
const feuille = (c: P3, r: P3, l = 0.036): F => tourner(moins(0.001, oeuf(c, [l * 0.44, l, 0.0065]), boite([c[0], c[1], c[2] + 0.0065], [0.0008, l * 0.8, 0.0022], 0.0005)), r, c)
const lauriers: F = union(0.002, anneau([0, 1.505, -0.005], 0.262, 0.247, 0.0065), ...Array.from({ length: 15 }, (_, i) => [1, -1].flatMap((s) => { const a = 0.16 + i * 0.185, c = [Math.sin(a) * 0.275 * s, 1.505 + (i % 2 ? 0.018 : -0.012), Math.cos(a) * 0.26 - 0.005] as P3; return [feuille(c, [i % 2 ? -14 : 14, (a * 180 * s) / Math.PI, s * (i % 2 ? 52 : 118)])] })).flat())
const lapin: F = union(0.006, boudin([[-0.27, 1.4, 0], [-0.24, 1.53, 0], [-0.12, 1.625, 0], [0, 1.645, 0], [0.12, 1.625, 0], [0.24, 1.53, 0], [0.27, 1.4, 0]], () => 0.0135, 24), tourner(moins(0.01, oeuf([0.1, 1.79, 0], [0.056, 0.165, 0.026]), oeuf([0.1, 1.785, 0.028], [0.035, 0.13, 0.02])), [-6, 0, -10], [0.1, 1.63, 0]), union(0.01, tourner(moins(0.01, oeuf([-0.1, 1.735, 0], [0.056, 0.11, 0.026]), oeuf([-0.1, 1.735, 0.028], [0.035, 0.085, 0.02])), [-6, 0, 10], [-0.1, 1.63, 0]), tourner(oeuf([-0.155, 1.815, 0.03], [0.052, 0.08, 0.02]), [38, 0, 52], [-0.135, 1.82, 0.0])))
const chantier: F = union(0.004, coiffe(0.05, BORD(1.46, 0.1), 0.02), inter(0.004, gonfler(CRANE, 0.06), (x) => Math.abs(Math.abs(x) - 0.028) - 0.007, sous(BORD(1.5, 0.1))), inter(0.004, gonfler(CRANE, 0.064), (x) => Math.abs(x) - 0.013, sous(BORD(1.5, 0.1))), inter(0.004, (x, y, z) => Math.max((Math.hypot(x / 0.34, (z - 0.02) / 0.4) - 1) * 0.33, Math.abs(y - (1.463 + 0.1 * z - 0.5 * Math.max(0, z - 0.26) ** 1.4 - 0.25 * x * x)) * 0.85 - 0.0085), sous(gonfler(CRANE, 0.03))))

// --- Lunettes en plus ---
const etoile5: D2 = (x0, y0) => { const k1x = 0.809016994, k1y = -0.587785252, R = 0.094, rf = 0.52; let x = Math.abs(x0), y = y0; let d = 2 * Math.max(k1x * x + k1y * y, 0); x -= d * k1x; y -= d * k1y; d = 2 * Math.max(-k1x * x + k1y * y, 0); x += d * k1x; y -= d * k1y; x = Math.abs(x); y -= R; const bx = rf * -k1y, by = rf * k1x - 1, h = Math.min(R, Math.max(0, (x * bx + y * by) / (bx * bx + by * by))); return Math.hypot(x - bx * h, y - by * h) * Math.sign(y * bx - x * by) - 0.006 }
const L_ETOILES = lunettes(etoile5, 0.0095)
const profil: D2 = (x, y) => carre(0.182 - 0.12 * Math.max(0, 1.335 - y), 0.046, 0.032)(x, y - 1.34) + 0.03 * lisse(0.045, 0, Math.abs(x)) * lisse(1.335, 1.29, y)
const Zs = (x: number, z: number) => z - 0.268 + 1.55 * x * x
const sportCadre: F = union(0.003, (x, y, z) => Math.max(Math.hypot(Math.max(profil(x, y), -0.004), Zs(x, z)) * 0.8 - 0.0065, 1.352 - y), miroir(boudin([[0.176, 1.362, 0.222], [0.235, 1.36, 0.165], [0.272, 1.35, 0.07], [0.276, 1.33, -0.03]], () => 0.0075, 14)))
const pixels: F = (() => { const u = 0.0205, dess = ['11111111111111111111111', '01112111100011121111000', '00121211000012121100000', '00011110000001111000000'.slice(0, 23)]; const l: F[] = []; dess.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '0') l.push(boite([(i - 11) * u, 1.372 - j * u, 0.272 - 1.1 * ((i - 11) * u) ** 2], [u * 0.53, u * 0.53, c === '2' ? 0.0075 : 0.0105], 0.0006)) })); return union(0, ...l, miroir(boudin([[0.2, 1.372, 0.225], [0.245, 1.37, 0.16], [0.272, 1.36, 0.07], [0.276, 1.335, -0.03]], () => 0.008, 14))) })()
const cacheOeil: F = union(0.003, inter(0.004, tourner(oeuf([0.1, 1.337, 0.215], [0.078, 0.07, 0.034]), [0, 14, 0], [0.1, 1.337, 0.215]), plan([0, 0, -1], -0.1)), inter(0.002, moins(0.001, gonfler(CRANE, 0.011), gonfler(CRANE, 0.001)), (x, y) => (Math.abs(y - 1.4 + 0.42 * (x - 0.02)) - 0.0075) * 0.9))

// --- Accessoires en plus ---
const CHEMISE = gonfler(BUSTE, 0.0335)
const cravate: F = union(0.003, cousu(CHEMISE, 0.0095, (x, y) => { const l = 0.0135 + 0.021 * lisse(0.95, 0.66, y); return Math.max(Math.abs(x) - l, y - 0.95, (0.6 + 0.95 * Math.abs(x) - y) * 0.72) }), tourner(boite(devant(CHEMISE, 0, 0.958, 0.011), [0.0195, 0.0165, 0.0115], 0.008), [-18, 0, 0], devant(CHEMISE, 0, 0.958, 0.011)))
const papillon: F = (() => { const [, y, z] = devant(CHEMISE, 0, 0.968, 0.014); return union(0.004, boite([0, y, z], [0.0105, 0.0125, 0.0105], 0.006), miroir(inter(0.006, (a, b, c) => Math.hypot(Math.max(0, Math.abs(b - y) - 0.007 - a * 0.42), c - z + 0.004 * Math.sin((b - y) * 260) * lisse(0, 0.04, a)) - 0.0085, (a) => a - 0.056))) })()
const T_MED = gonfler(BUSTE, 0.034)
const medRuban: F = miroir(boudin([[0.075, 1.012, -0.035], [0.1, 1.0, 0.03], devant(T_MED, 0.072, 0.93, 0.002), devant(T_MED, 0.038, 0.85, 0.002), devant(T_MED, 0.004, 0.785, 0.002)], () => 0.0078, 22))
const medaille: F = (() => { const [x, y, z] = devant(T_MED, 0, 0.745, 0.006); return union(0.002, inter(0.002, (a, b) => Math.hypot(a - x, b - y) - 0.036, (_a, _b, c) => Math.abs(c - z) - 0.0055), (a, b, c) => Math.hypot(Math.hypot(a - x, b - y) - 0.034, c - z) - 0.0062, tourner(inter(0.001, (a, b) => etoile5((a - x) * 4, (b - y) * 4) / 4, (_a, _b, c) => Math.abs(c - z - 0.005) - 0.004), [0, 0, 0]), boule([x, y + 0.038, z], 0.0075)) })()
const plaques: F = union(0.001, ...Array.from({ length: 44 }, (_, i) => { const t = i / 43, a = (t - 0.5) * 2, X = 0.095 * Math.sin(a * 2.2) * (1 - 0.2 * Math.abs(a)), y = 0.8 + 0.205 * Math.abs(a) ** 0.9; return boule(Math.abs(a) > 0.9 ? [X, 1.005, -0.02 - 0.05 * (Math.abs(a) - 0.9) * 10] : devant(BUSTE, X, Math.min(y, 0.985), 0.026), 0.0052) }), ...[-1, 1].map((s) => { const c = devant(BUSTE, s * 0.0085, 0.772 - 0.006 * s, 0.029 + 0.004 * s); return tourner(moins(0.001, (a, b, d) => Math.max(carre(0.0135, 0.024, 0.0125)(a - c[0], b - c[1]), Math.abs(d - c[2]) - 0.0024), (a, b, d) => Math.max(carre(0.0105, 0.021, 0.01)(a - c[0], b - c[1]), Math.abs(d - c[2] - 0.0034) - 0.0018)), [0, 0, s * 9], c) }))
/** Recul du dos, vêtement compris, à une hauteur donnée. */
const dosMemo = new Map<number, number>()
/** Maximum adouci : pas d'arête là où les deux se croisent. */
const fondu = (a: number, b: number): number => (a + b + Math.sqrt((a - b) ** 2 + 0.0012)) / 2
const dosA = (k: number): number => { let z = dosMemo.get(k); if (z === undefined) { z = 0.3; while (z > 0 && Math.min(BUSTE(0, k / 40, -z), BUSTE(0.07, k / 40, -z)) > 0.052) z -= 0.0005; dosMemo.set(k, z) } return z }
const arriere = (y: number): number => { const v = Math.min(0.97, Math.max(0.6, y)) * 40, k = Math.floor(v), t = lisse(0, 1, v - k); return dosA(k) * (1 - t) + dosA(k + 1) * t }
const cape: F = union(0.006, (x, y, z) => { const t = lisse(1.0, 0.2, y), X = Math.abs(x), Z = -fondu(0.088 + 0.17 * t, arriere(y)) + 0.9 * x * x * (1 - 0.45 * t) + 0.02 * t * Math.sin(x * 48 + 1.2 * Math.sin(y * 7)); return Math.max((Math.abs(z - Z) - 0.0065) * 0.62, (X - 0.135 - 0.16 * t) * 0.9, (y - 1.0 + 0.8 * Math.max(0, X - 0.05)) * 0.75, (0.17 + 0.012 * Math.sin(x * 48) - y) * 0.9) }, inter(0.004, tourner(anneau([0, 1.0, 0.0], 0.108, 0.105, 0.0125, 0.016), [12, 0, 0], [0, 1, 0])))
const sac: F = union(0.005, boite([0, 0.8, -0.205], [0.112, 0.145, 0.066], 0.045), boite([0, 0.745, -0.27], [0.08, 0.068, 0.028], 0.022), inter(0.002, gonfler(boite([0, 0.8, -0.205], [0.112, 0.145, 0.066], 0.045), 0.0035), (_x, y, z) => Math.abs(y - 0.875 - 0.2 * (z + 0.2)) - 0.0035), boudin([[-0.03, 0.945, -0.19], [-0.02, 0.975, -0.19], [0.02, 0.975, -0.19], [0.03, 0.945, -0.19]], () => 0.0065, 12),
  miroir(boudin([[0.07, 0.92, -0.15], [0.092, 1.015, -0.07], [0.096, 1.03, 0], [0.096, 0.985, 0.085], [0.108, 0.88, 0.142], [0.13, 0.77, 0.12], [0.16, 0.7, 0.02], [0.13, 0.69, -0.14]], () => 0.0155, 30)), miroir(boite([0.112, 0.845, 0.146], [0.017, 0.008, 0.012], 0.004)))
const echarpe: F = union(0.006, tourner(anneau([0, 0.998, 0.004], 0.118, 0.112, 0.036, 0.036), [12, 0, 0], [0, 1, 0]), (x, y, z) => { const q = devantEcharpe(y); return Math.hypot(Math.max(0, Math.abs(x - 0.055) - 0.026), z - q) * 0.9 - 0.0165 + 0.5 * Math.max(0, 0.69 - y) + Math.max(0, y - 0.99) }, ...Array.from({ length: 7 }, (_, i) => baton([0.022 + i * 0.011, 0.69, devantEcharpe(0.69)], [0.021 + i * 0.0115, 0.658, devantEcharpe(0.67)], 0.0048, 0.0036)))
function devantEcharpe(y: number) { const t = Math.min(0.97, Math.max(0.66, y)); return memo.get(Math.round(t * 200)) ?? (() => { const z = devant(BUSTE, 0.055, Math.round(t * 200) / 200, 0.046)[2]; memo.set(Math.round(t * 200), z); return z })() }
const plume = (a: P3, b: P3, r: number): F => { const f = baton(a, b, r, r * 0.55); const m = (a[2] + b[2]) / 2; return (x, y, z) => Math.max(f(x, y, z), (Math.abs(z - m - ((b[2] - a[2]) * 0.5)) - 0.0065) * 0.9) }
const ailes: F = miroir(union(0.003, boudin([[0.035, 0.86, -0.135], [0.13, 0.98, -0.17], [0.26, 1.06, -0.19], [0.36, 1.02, -0.2]], (t) => 0.024 - 0.008 * t, 16), ...Array.from({ length: 11 }, (_, i) => { const t = i / 10, x = 0.09 + 0.27 * t, y = 0.94 + 0.11 * Math.sin(t * 2.2); return plume([x, y, -0.178], [x + 0.03 + 0.075 * t, y - 0.36 + 0.13 * t - 0.03 * Math.cos(t * 3), -0.178], 0.033) }), ...Array.from({ length: 8 }, (_, i) => { const t = i / 7, x = 0.08 + 0.26 * t, y = 0.95 + 0.105 * Math.sin(t * 2.2); return plume([x, y, -0.19], [x + 0.02 + 0.05 * t, y - 0.19 + 0.06 * t, -0.19], 0.031) })))
const banane: F = union(0.004, tourner(boite([0.03, 0.668, 0.178], [0.075, 0.037, 0.03], 0.024), [0, 10, -4], [0.03, 0.668, 0.178]), tourner(boite([0.03, 0.66, 0.206], [0.052, 0.021, 0.0115], 0.009), [0, 10, -4], [0.03, 0.668, 0.178]), inter(0.003, moins(0.001, gonfler(BUSTE, 0.041), gonfler(BUSTE, 0.03)), (_x, y) => Math.abs(y - 0.672) - 0.013))

// --- Dans la main ---
const kettlebell: F = union(0.006, inter(0.004, boule([0, -0.158, 0], 0.062), plan([0, -1, 0], 0.21)), boudin([[0, -0.122, -0.043], [0, -0.078, -0.047], [0, -0.054, -0.028], [0, -0.052, 0], [0, -0.054, 0.028], [0, -0.078, 0.047], [0, -0.122, 0.043]], () => 0.0125, 24))
const gourde: F = union(0.002, inter(0.006, (x, y, z) => Math.hypot(x, z) - 0.0345 + 0.013 * lisse(0.028, 0.06, y), plan([0, 1, 0], 0.062), plan([0, -1, 0], 0.13)), inter(0.003, (x, _y, z) => Math.hypot(x, z) - 0.0225 + 0.0012 * Math.sin(Math.atan2(z, x) * 24), plan([0, 1, 0], 0.094), plan([0, -1, 0], -0.064)), (x, y, z) => Math.hypot(Math.hypot(x, y - 0.1) - 0.017, z) - 0.0042)
const trophee: F = union(0.004, inter(0.003, moins(0.002, (x, y, z) => (Math.hypot(x, z) - (0.02 + 0.045 * lisse(0.0, 0.1, y) ** 0.6)) * 0.75, (x, y, z) => (Math.hypot(x, z) - (0.013 + 0.045 * lisse(0.012, 0.1, y) ** 0.6)) * 0.75), plan([0, 1, 0], 0.115), plan([0, -1, 0], 0)), baton([0, 0.005, 0], [0, -0.075, 0], 0.0095, 0.012), inter(0.003, (x, _y, z) => Math.hypot(x, z) - 0.039, plan([0, 1, 0], -0.07), plan([0, -1, 0], 0.092)), ...[1, -1].map((s) => boudin([[s * 0.05, 0.098, 0], [s * 0.092, 0.092, 0], [s * 0.088, 0.05, 0], [s * 0.04, 0.028, 0]], () => 0.0062, 14)))
const telephone: F = union(0.0015, boite([0, 0, 0], [0.0068, 0.062, 0.031], 0.0055), boite([0.0085, 0.044, 0.014], [0.0028, 0.0105, 0.0105], 0.0025))
const pizza: F = inter(0.003, (x, y, z) => Math.abs(z - 0.006 * Math.sin(y * 40) - 0.5 * x * x) - 0.007, (x, y) => (Math.abs(x) - 0.3 * (y + 0.09)) * 0.95, (x, y) => Math.hypot(x, y + 0.09) - 0.15)
const pizzaPlus: F = union(0.001, ...([[0, 0.012], [0.018, 0.035], [-0.016, 0.036], [0.002, -0.03]] as const).map(([x, y]) => oeuf([x, y, 0.009], [0.0115, 0.0115, 0.0042])))
const pizzaCroute: F = inter(0.004, (x, y, z) => { const r = Math.hypot(x, y + 0.09); return Math.hypot(r - 0.148, z) - 0.0125 - 0.002 * bruit(x * 90, y * 90, z * 90) }, (x, y) => (Math.abs(x) - 0.3 * (y + 0.09) - 0.004) * 0.95)
const bandes: F = union(0.0015, (x, y, z) => Math.max(Math.hypot(x, z * 0.98) - 0.0385 - 0.0018 * Math.abs(Math.sin((y + 0.35 * x) * 210)), Math.abs(y - 0.022) - 0.026))
const gants: F = auPoignet((x, y, z) => union(0.012, oeuf([0.012, -0.055, 0], [0.056, 0.06, 0.054]), baton([0.006, -0.03, 0.03], [-0.022, -0.055, 0.05], 0.03, 0.026), baton([0, -0.012, 0], [0, 0.026, 0], 0.044, 0.047))(x, y, z))

const mainPiece = (n: string): Piece => p(auPoignet(MAINS[n]!), [POIGNET[0] - 0.09, POIGNET[1] - 0.16, -0.08], [POIGNET[0] + 0.15, POIGNET[1] + 0.06, 0.12], 0.0062, { os: 'mainG' })
const tenu = (f: F, min: P3, max: P3, pas: number): Piece => p(tourner(deplacer(f, POIGNET), [0, 0, 40], POIGNET), min, max, pas, { os: 'mainG' })
const autour = (e: number): [P3, P3] => [[POIGNET[0] - e, POIGNET[1] - e, -e], [POIGNET[0] + e, POIGNET[1] + e, e]]
const tete = (f: F, pas = 0.0125, b: [P3, P3] = TETE, erreur?: number): Piece => p(f, ...b, pas, { os: 'tete', ...(erreur ? { erreur } : {}) })

const BARBE: [P3, P3] = [[-0.33, 1.02, -0.06], [0.33, 1.4, 0.38]]
const debout = (f: F): F => tourner(deplacer(f, [-0.035, -0.045, 0]), [90, 0, 0], [-0.035, -0.045, 0])

export const PIECES: Record<string, Piece> = {
  corps: p(CORPS, [-0.47, -0.02, -0.22], [0.47, 1.12, 0.22], 0.0125),
  'tete-livio': tete(TETE_LIVIO, 0.0115), 'tete-rato': tete(TETE_RATO, 0.0135, [[-0.48, 0.98, -0.3], [0.48, 1.8, 0.32]]),
  'nez-rato': tete(NEZ_RATO, 0.009, [[-0.06, 1.23, 0.22], [0.06, 1.34, 0.32]]), 'dents-rato': tete(DENTS_RATO, 0.0055, [[-0.05, 1.1, 0.2], [0.05, 1.2, 0.29]]),
  'moustaches-rato': tete(MOUSTACHES, 0.0034, [[-0.34, 1.15, 0.12], [0.34, 1.33, 0.27]]), 'queue-rato': p(QUEUE, [-0.06, 0.12, -0.32], [0.42, 0.6, -0.05], 0.0095, { os: 'bassin' }),
  'bouche-livio': p(gonfler(TETE_LIVIO, 0.0015), [-0.12, 1.1, 0.02], [0.12, 1.235, 0.4], 0.0085, { os: 'tete', calque: true }),
  'bouche-rato': p(gonfler(TETE_RATO, 0.0015), [-0.14, 1.095, 0.02], [0.14, 1.275, 0.4], 0.0095, { os: 'tete', calque: true }),
  ...Object.fromEntries(Object.keys(MAINS).map((n) => [`main-${n}`, mainPiece(n)])),

  'cheveux-raie': tete(raie, 0.0105, [[-0.38, 1.05, -0.38], [0.38, 1.76, 0.38]]), 'cheveux-boucles': tete(boucles, 0.0095, [[-0.38, 1.1, -0.38], [0.38, 1.76, 0.38]]),
  'cheveux-court': tete(court, 0.013), 'cheveux-crete': tete(crete, 0.0115, [[-0.34, 1.1, -0.42], [0.34, 1.86, 0.4]]), 'cheveux-long': tete(long, 0.0115, [[-0.36, 0.92, -0.36], [0.36, 1.74, 0.32]]),

  'cheveux-degrade': tete(degrade, 0.0105, [[-0.36, 1.1, -0.36], [0.36, 1.78, 0.42]]), 'cheveux-afro': tete(afro, 0.012, [[-0.42, 1.08, -0.42], [0.42, 1.86, 0.36]]), 'cheveux-chignon': tete(chignon, 0.0105), 'cheveux-mulet': tete(mulet, 0.011, [[-0.36, 0.94, -0.38], [0.36, 1.78, 0.42]]), 'cheveux-tresses': tete(tresses, 0.0096, [[-0.36, 0.94, -0.38], [0.36, 1.7, 0.36]]),
  ...Object.fromEntries(([['livio', TETE_LIVIO], ['rato', TETE_RATO]] as const).flatMap(([n, t]) => [[`barbe-pleine-${n}`, tete(barbe(t, 0.02, 1.315), 0.0095, BARBE)], [`barbe-courte-${n}`, tete(barbe(t, 0.0065, 1.31), 0.0085, BARBE)], [`bouc-${n}`, tete(bouc(t), 0.0085, BARBE)], [`moustache-${n}`, tete(moustache(t, 0.052, 0.02), 0.0062, BARBE)], [`moustache-fine-${n}`, tete(moustache(t, 0.06, -0.03), 0.0056, BARBE)]])),

  debardeur: p(debardeur(0), ...HAUT, 0.0115), stringer: p(debardeur(0.022), ...HAUT, 0.0115),
  tshirt: p(haut({ bas: 0.56, manche: 0.125, e: 0.02, r: [0.08, 0.081] }), ...HAUT, 0.0115),
  compression: p(haut({ bas: 0.565, manche: POING - 0.01, e: 0.0165, r: [0.071, 0.046], plis: 0.0015 }), ...HAUT, 0.0115),
  sweat: p(haut({ bas: 0.555, manche: POING - 0.008, e: 0.03, r: [0.088, 0.068], plis: 0.009, poignets: true, ceinture: true, col: [0.082, 1.04, 0.022] }), ...HAUT, 0.0115),
  capuche: p(union(0.012, haut({ plus: (f) => [kangourou(f)], bas: 0.555, manche: POING - 0.008, e: 0.03, r: [0.088, 0.068], plis: 0.009, poignets: true, ceinture: true, col: [0.082, 1.04, 0.022] }), capuche), ...HAUT, 0.0115),
  veste: p(haut({ bas: 0.52, manche: POING - 0.01, e: 0.026, r: [0.083, 0.066], plis: 0.006, col: [0.078, 1.04, 0.03], plus: (f) => [colRabattu(f, 0.9), ...patte(f, 0.525, 0.965, 6), miroir(union(0.002, ...pocheRabat(f, 0.084, 0.84)))] }), ...HAUT, 0.0115),
  blouson: p(haut({ bas: 0.56, manche: POING - 0.01, e: 0.028, r: [0.086, 0.066], plis: 0.007, col: [0.08, 1.035, 0.03], poignets: true, ceinture: true, plus: () => [tourner(anneau([0, 1.004, 0], 0.092, 0.09, 0.0115, 0.02), [14, 0, 0], [0, 1, 0])] }), ...HAUT, 0.0115),
  perfecto: p(haut({ bas: 0.575, manche: POING - 0.012, e: 0.026, r: [0.082, 0.062], plis: 0.005, col: [0.08, 1.035, 0.035], ceinture: true, plus: (f) => [colRabattu(f, 1.5, 1.6)] }), ...HAUT, 0.0115),
  doudoune: p(haut({ bas: 0.56, manche: POING - 0.006, e: 0.04, r: [0.095, 0.078], plis: 0.004, matelas: 0.0085, col: [0.08, 1.04, 0.02], plus: () => [tourner(anneau([0, 1.004, -0.004], 0.102, 0.1, 0.021, 0.034), [13, 0, 0], [0, 1, 0])] }), ...HAUT, 0.0115),
  'sans-manches': p((() => { const f = haut({ bas: 0.565, manche: 0, e: 0.038, plis: 0.003, matelas: 0.0085, col: [0.08, 1.04, 0.02], plus: () => [tourner(anneau([0, 1.004, -0.004], 0.1, 0.098, 0.02, 0.032), [13, 0, 0], [0, 1, 0])] }), t = miroir(oeuf([0.222, 0.93, 0], [0.066, 0.115, 0.17])); return union(0.004, moins(0.008, f, t), ourlet(gonfler(BUSTE, 0.03), t, 0.0105)) })(), ...HAUT, 0.0115),
  chemise: p(haut({ bas: 0.545, manche: 0.135, e: 0.023, r: [0.083, 0.084], plis: 0.006, col: [0.082, 1.03, 0.045], plus: (f) => [colRabattu(f, 1.1), ...patte(f, 0.55, 0.955, 6)] }), ...HAUT, 0.0115),
  'chemise-longue': p(haut({ bas: 0.545, manche: POING - 0.01, e: 0.022, r: [0.08, 0.058], plis: 0.006, col: [0.08, 1.035, 0.04], poignets: true, plus: (f) => [colRabattu(f, 0.7), ...patte(f, 0.55, 0.965, 6), cousu(f, 0.0045, (x, y) => Math.max(rect(0.076, 0.85, 0.03, 0.032)(x, y), (0.822 + 0.4 * Math.abs(x - 0.076) - y) * 0.9))] }), ...HAUT, 0.0115),
  polo: p(haut({ bas: 0.56, manche: 0.118, e: 0.018, r: [0.079, 0.074], col: [0.08, 1.035, 0.035], plus: (f) => [colRabattu(f, 0.8, 0.8), ...patte(f, 0.88, 0.97, 2)] }), ...HAUT, 0.0115),
  roule: p(union(0.012, haut({ bas: 0.555, manche: POING - 0.008, e: 0.027, r: [0.085, 0.066], plis: 0.006, poignets: true, ceinture: true, col: [0.08, 1.04, 0.02] }), tourner(anneau([0, 1.012, -0.004], 0.092, 0.09, 0.0165, 0.034), [10, 0, 0], [0, 1, 0])), ...HAUT, 0.0115),
  demizip: p(union(0.012, haut({ bas: 0.555, manche: POING - 0.008, e: 0.022, r: [0.08, 0.06], plis: 0.006, poignets: true, col: [0.08, 1.04, 0.02] }), col3(0.045)), ...HAUT, 0.0115),
  costume: p(haut({ bas: 0.505, manche: POING - 0.012, e: 0.027, r: [0.082, 0.064], plis: 0.003, col: [0.076, 1.04, 0.03], plus: (f) => [revers(f), inter(0.002, colRabattu(f, 2.6, 0.2), (x, _y, z) => (0.75 - auDos(x, z)) * 0.08), miroir(cousu(f, 0.0055, rect(0.088, 0.63, 0.034, 0.011, 0.004))), bouton(f, 0.012, 0.715, 0.0085), bouton(f, 0.012, 0.655, 0.0085)] }), ...HAUT, 0.0115),
  'capuche-cordons': p(miroir(union(0.002, boudin([[0.04, 0.985, 0.115], devant(BUSTE, 0.043, 0.94, 0.043), devant(BUSTE, 0.041, 0.885, 0.041), devant(BUSTE, 0.044, 0.835, 0.041)], () => 0.0042, 20), baton(devant(BUSTE, 0.044, 0.836, 0.041), devant(BUSTE, 0.0445, 0.815, 0.041), 0.0058, 0.0052))), [-0.08, 0.79, 0.04], [0.08, 1.01, 0.2], 0.0062),
  tunique: p(tunique(0.115, 0.232, null), [-0.48, 0.05, -0.26], [0.48, 1.08, 0.26], 0.0125),
  kimono: p(tunique(0.33, 0.215, null), [-0.48, 0.25, -0.26], [0.48, 1.08, 0.26], 0.0125),

  jean: p(bas({ cuisse: 0.101, genou: 0.094, ourlet: 0.098, y: 0.032, plis: 0.005, passants: true }), [-0.25, -0.01, -0.2], [0.25, 0.72, 0.2], 0.0115),
  droit: p(bas({ cuisse: 0.096, genou: 0.079, ourlet: 0.079, y: 0.042, plis: 0.003, passants: true }), [-0.25, -0.01, -0.2], [0.25, 0.72, 0.2], 0.0115),
  jogging: p(bas({ cuisse: 0.103, genou: 0.087, ourlet: 0.069, y: 0.075, plis: 0.007, serre: true }), [-0.25, 0.02, -0.2], [0.25, 0.72, 0.2], 0.0115),
  treillis: p(union(0.006, bas({ cuisse: 0.103, genou: 0.089, ourlet: 0.078, y: 0.12, plis: 0.006, passants: true }), pochesCargo), [-0.26, 0.06, -0.2], [0.26, 0.72, 0.2], 0.0115),
  salopette: p(bas({ cuisse: 0.101, genou: 0.09, ourlet: 0.09, y: 0.034, plis: 0.005, passants: false, bavette: true }), [-0.25, -0.01, -0.22], [0.25, 1.07, 0.24], 0.0115),
  legging: p(collant(0.07), [-0.25, 0.03, -0.2], [0.25, 0.72, 0.2], 0.0115), cycliste: p(collant(0.37), [-0.25, 0.33, -0.2], [0.25, 0.72, 0.2], 0.0115), kilt: p(kilt, [-0.25, 0.3, -0.22], [0.25, 0.7, 0.22], 0.0105),
  'cordon-bas': p(miroir(union(0.001, boudin([devant(BUSTE, 0.01, 0.641, 0.0145), devant(BUSTE, 0.022, 0.612, 0.0145), devant(BUSTE, 0.018, 0.578, 0.0145)], () => 0.0034, 10), boule(devant(BUSTE, 0.018, 0.577, 0.0145), 0.0045))), [-0.05, 0.53, 0.06], [0.05, 0.67, 0.19], 0.0056),
  short: p(bas({ cuisse: 0.11, genou: 0.108, ourlet: 0.112, y: 0.345, plis: 0.006 }), [-0.27, 0.3, -0.2], [0.27, 0.72, 0.2], 0.0115),
  bermuda: p(bas({ cuisse: 0.108, genou: 0.101, ourlet: 0.1, y: 0.24, plis: 0.006 }), [-0.27, 0.2, -0.2], [0.27, 0.72, 0.2], 0.0115),

  baskets: p(basket(0.105), ...CHAUSSURES, 0.0085), 'baskets-semelle': p(miroir(semelle(0.0555, 0.025)), ...CHAUSSURES, 0.0085), 'baskets-lacets': p(lacets(T_BASKET, [[0.035, 33], [0.035, 43], [0.035, 54], [0.035, 66]]), ...CHAUSSURES, 0.0056),
  montantes: p(basket(0.168), ...CHAUSSURES, 0.0085), 'montantes-semelle': p(miroir(semelle(0.0555, 0.025)), ...CHAUSSURES, 0.0085), 'montantes-lacets': p(lacets(T_MONTANTE, [[0.035, 33], [0.035, 44], [0.045, 52], [0.07, 42], [0.105, 22], [0.135, 12]]), ...CHAUSSURES, 0.0056),
  haltero: p(basket(0.112, [inter(0.002, gonfler(T_HALTERO, 0.0065), (_x, y, z) => Math.abs((z - 0.062) * 0.62 + (y - 0.075) * 0.78) - 0.0125, plan([0, -1, 0], -0.03)), boite([0.158, 0.058, 0.062], [0.007, 0.012, 0.011], 0.004)]), ...CHAUSSURES, 0.0085), 'haltero-semelle': p(miroir(semelle(0.054, 0.02, 1, 0, 0.022)), ...CHAUSSURES, 0.0085), 'haltero-lacets': p(lacets(T_HALTERO, [[0.035, 32], [0.035, 42]], false), ...CHAUSSURES, 0.0056),
  rangers: p(rangers, ...CHAUSSURES, 0.0085), 'rangers-semelle': p(miroir(semelle(0.0575, 0.024, 1, 0.004)), ...CHAUSSURES, 0.0085), 'rangers-lacets': p(lacets(gonfler(T_RANGERS, 0.0015), [[0.035, 44], [0.045, 55], [0.07, 45], [0.1, 22], [0.125, 10], [0.15, 6], [0.176, 4]]), ...CHAUSSURES, 0.0056),
  bottes: p(bottes, ...CHAUSSURES, 0.0085), 'bottes-semelle': p(miroir(union(0.002, inter(0.003, (x, y, z) => gonfler(oeuf([0.117, 0.02, 0.055], [0.044, 0.05, 0.122]), 0.004)(x, y, z), plan([0, 1, 0], 0.02), plan([0, -1, 0], -0.008), plan([0, 0, -1], 0)), boite([0.107, 0.0145, -0.03], [0.044 , 0.0145, 0.032], 0.01))), ...CHAUSSURES, 0.0085),
  mocassins: p(miroir(union(0.003, moins(0.004, chausson(0.078), baton([0.108, 0.07, 0.008], [0.108, 0.13, -0.004], 0.039)), inter(0.002, gonfler(chausson(0.078), 0.0045), (_x, y, z) => Math.abs((z - 0.064) * 0.7 + (y - 0.07) * 0.7) - 0.011, plan([0, -1, 0], -0.035)), inter(0.002, ourlet(chausson(0.078), (x, _y, z) => Math.hypot((x - 0.115) / 0.033, (z - 0.085) / 0.052) * 0.04 - 0.04, 0.0042), plan([0, 0, -1], -0.07)))), ...CHAUSSURES, 0.0078), 'mocassins-semelle': p(miroir(semelle(0.053, 0.016, 0.98)), ...CHAUSSURES, 0.0085),
  chaussettes: p(chaussettes, ...CHAUSSURES, 0.0085),
  claquettes: p(miroir(inter(0.004, moins(0.002, oeuf([0.1145, 0.03, 0.05], [0.0705, 0.0585, 0.105]), oeuf([0.1145, 0.03, 0.05], [0.0625, 0.0495, 0.12])), plan([0, 0, 1], 0.092), plan([0, 0, -1], -0.03), plan([0, -1, 0], -0.01))), ...CHAUSSURES, 0.0075), 'claquettes-semelle': p(miroir(semelle(0.0575, 0.02, 1.04)), ...CHAUSSURES, 0.0085),

  casquette: tete(union(0.004, coiffe(0.026, BORD(1.42, 0.29), 0.023, true), visiere(1), boule([0, 1.636, -0.005], 0.012)), 0.0105, GRAND), 'casquette-envers': tete(union(0.004, coiffe(0.026, BORD(1.415, 0.3), 0.023, true), visiere(-1), boule([0, 1.636, -0.005], 0.012)), 0.0105, GRAND),
  bonnet: tete(union(0.004, coiffe(0.032, BORD(1.46, 0.3)), ((x, y, z) => bande(0.046, BORD(1.415, 0.3), 0.066, 0.024)(x, y, z) + 0.0035 * cote2(x, y, z)) as F), 0.0105, GRAND), pompon: tete((x, y, z) => boule([0, 1.69, -0.01], 0.064)(x, y, z) - 0.008 * bruit(x * 70, y * 70, z * 70), 0.0115, [[-0.1, 1.58, -0.1], [0.1, 1.79, 0.1]]),
  bob: tete(union(0.01, coiffe(0.028, BORD(1.475, 0.05), 0.023, true), inter(0.008, (x, y, z) => Math.abs(Math.hypot(x, z) - (0.285 + (1.495 - y) * 0.95)) * 0.7 - 0.0095, plan([0, 1, 0], 1.505), plan([0, -1, 0], -1.425))), 0.0105, GRAND),
  beret: tete(union(0.03, bande(0.02, BORD(1.425), 0.04, 0.016), inter(0.01, tourner(oeuf([-0.045, 1.535, -0.02], [0.345, 0.125, 0.325]), [-10, 0, 13], [-0.045, 1.535, -0.02]), sous(BORD(1.455))), coiffe(0.024, BORD(1.44))), 0.0115, GRAND),
  casque: tete(union(0.005, coiffe(0.05, (x, y, z) => BORD(1.44, 0.12)(x, y, z) + 0.085 * lisse(0.18, 0.26, Math.abs(x)) * lisse(0.14, 0.02, z) + 0.06 * lisse(-0.05, -0.2, z), 0.026), boite([0, 1.555, 0.243], [0.032, 0.03, 0.017], 0.008), miroir(boite([0.306, 1.45, 0.0], [0.011, 0.015, 0.1], 0.006)), miroir(boudin([[0.285, 1.37, 0.05], [0.262, 1.24, 0.06], [0.17, 1.12, 0.12], [0, 1.078, 0.155]], () => 0.008, 16))), 0.0105, GRAND),
  cowboy: tete(union(0.014, inter(0.02, (x, y, z) => oeuf([0, 1.5, -0.005], [0.285 - 0.03 * lisse(1.55, 1.75, y), 0.26, 0.275])(x, y, z) + 0.05 * Math.exp(-((x / 0.05) ** 2)) * lisse(1.62, 1.76, y), sous(BORD(1.44, 0.08))), ((x, y, z) => Math.max(Math.hypot(x / 0.47, z / 0.43) - 1, 0) * 0.4 + Math.abs(y - (1.452 + 0.08 * z + 1.35 * Math.max(0, Math.abs(x) - 0.2) ** 1.6 - 0.5 * Math.max(0, z - 0.25) ** 1.5)) * 0.72 - 0.0085) as F), 0.0125, GRAND),
  sorcier: tete(union(0.02, inter(0.01, pic(0.292, [0, 1.42, -0.005], [[0, 1.62, -0.02], [0.02, 1.82, -0.06], [0.1, 1.98, -0.1]]), sous(BORD(1.44, 0.08))), ((x, y, z) => Math.max(Math.hypot(x, z) - 0.455, 0) * 0.8 + Math.abs(y - (1.452 + 0.08 * z + 0.022 * Math.sin(Math.atan2(x, z) * 3 + 1) * lisse(0.28, 0.45, Math.hypot(x, z)))) * 0.75 - 0.0085) as F), 0.0125, GRAND),
  bandeau: tete(bande(0.018, BORD(1.435), 0.052), 0.0105), couronne: tete(union(0.003, anneau([0, 1.6, 0], 0.212, 0.2, 0.012, 0.014), inter(0.004, ((x, y, z) => Math.abs(Math.hypot(x / 1.06, z) - 0.2 - (y - 1.6) * 0.12) - 0.0075) as F, plan([0, -1, 0], -1.56), ((x, y, z) => (y - 1.65 - 0.075 * Math.abs(((Math.atan2(x, z) / Math.PI) * 4 + 8) % 1 - 0.5) * 2) * 0.6) as F), ...Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.0) / 4) * Math.PI; return boule([Math.sin(a) * 0.225, 1.735, Math.cos(a) * 0.213], 0.0155) })), 0.0095, GRAND),
  durag: tete(union(0.008, coiffe(0.014, BORD(1.42, 0.3)), boudin([[0, 1.36, -0.262], [0.02, 1.25, -0.3], [0.05, 1.1, -0.3], [0.06, 0.99, -0.27]], (t) => 0.03 - 0.012 * t, 10), boudin([[0, 1.36, -0.262], [-0.03, 1.27, -0.31], [-0.07, 1.15, -0.31]], (t) => 0.028 - 0.012 * t, 10)), 0.0105, [[-0.36, 0.94, -0.36], [0.36, 1.7, 0.36]]),
  toque: tete(union(0.012, bande(0.02, BORD(1.44, 0.1), 0.09, 0.014), ((x, y, z) => { const a = Math.atan2(x, z); return oeuf([0.02, 1.68, -0.02], [0.305, 0.135, 0.295])(x, y, z) + 0.016 * Math.abs(Math.sin(a * 5)) * lisse(0.05, 0.2, Math.hypot(x, z)) }) as F, inter(0.01, ((x, _y, z) => Math.hypot(x, z) - 0.268) as F, plan([0, 1, 0], 1.68), plan([0, -1, 0], -1.5))), 0.0125, GRAND),
  'pere-noel': tete(union(0.016, inter(0.01, pic(0.285, [0, 1.44, -0.005], [[0.03, 1.66, -0.03], [0.17, 1.76, -0.07], [0.3, 1.62, -0.09], [0.335, 1.48, -0.09]]), sous(BORD(1.44, 0.15)))), 0.0115, GRAND), 'pere-noel-fourrure': tete((x, y, z) => union(0.002, bande(0.056, BORD(1.41, 0.17), 0.066, 0.036), boule([0.345, 1.44, -0.09], 0.05))(x, y, z) - 0.006 * bruit(x * 48, y * 48, z * 48), 0.0095, GRAND),
  'casque-audio': tete(union(0.004, boudin([[-0.3, 1.36, 0], [-0.27, 1.56, 0], [-0.13, 1.7, 0], [0, 1.72, 0], [0.13, 1.7, 0], [0.27, 1.56, 0], [0.3, 1.36, 0]], () => 0.019, 26), miroir(tourner(oeuf([0.302, 1.31, 0], [0.036, 0.082, 0.075]), [0, 0, 5], [0.302, 1.31, 0]))), 0.0105, GRAND),

  'haut-de-forme': tete(union(0.006, HAUTFORME, bordRond(0.4, 1.455, 0.045)), 0.0115, GRAND), 'haut-de-forme-ruban': tete(ruban(HAUTFORME, 1.468, 0.062), 0.0105, GRAND), chantier: tete(chantier, 0.0105, GRAND),
  paille: tete((x, y, z) => union(0.012, PAILLE, bordRond(0.46, 1.455, 0.02))(x, y, z) - 0.0016 * Math.sin(Math.hypot(x, z) * 420), 0.0115, GRAND), 'paille-ruban': tete(ruban(PAILLE, 1.47, 0.05), 0.0105, GRAND),
  viking: tete(casqueViking, 0.0105, GRAND), 'viking-cornes': tete(cornes, 0.0105, GRAND), aureole: tete(anneau([0, 1.83, -0.01], 0.165, 0.16, 0.0145), 0.0095, GRAND), lauriers: tete(lauriers, 0.0072, [[-0.34, 1.42, -0.33], [0.34, 1.6, 0.33]]), lapin: tete(lapin, 0.0105, GRAND),

  etoiles: tete(L_ETOILES.cadre, 0.0066, BOITE_L), 'etoiles-verres': tete(L_ETOILES.verres, 0.0072, BOITE_L), sport: tete(sportCadre, 0.0066, BOITE_L), 'sport-verres': tete(((x, y, z) => Math.max(profil(x, y), Math.abs(Zs(x, z)) * 0.75 - 0.004)) as F, 0.008, BOITE_L), pixels: tete(pixels, 0.0062, BOITE_L), 'cache-oeil': tete(cacheOeil, 0.0085, [[-0.32, 1.2, -0.32], [0.32, 1.6, 0.32]]),
  rondes: tete(L_RONDES.cadre, 0.0058, BOITE_L), 'rondes-verres': tete(L_RONDES.verres, 0.0075, BOITE_L), aviateur: tete(L_AVIATEUR.cadre, 0.005, BOITE_L), 'aviateur-verres': tete(L_AVIATEUR.verres, 0.0075, BOITE_L),
  carrees: tete(L_CARREES.cadre, 0.0068, BOITE_L), 'carrees-verres': tete(L_CARREES.verres, 0.0075, BOITE_L), coeurs: tete(L_COEUR.cadre, 0.0068, BOITE_L), 'coeurs-verres': tete(L_COEUR.verres, 0.0075, BOITE_L),
  ski: tete(union(0.004, ((x, y, z) => Math.hypot(masqueSki(x, y), z - 0.275 + 1.35 * x * x) * 0.8 - 0.013) as F, bande(0.016, (_x, y) => y - 1.315, 0.04)), 0.0085, [[-0.32, 1.2, -0.3], [0.32, 1.47, 0.32]]), 'ski-verres': tete(((x, y, z) => Math.max(masqueSki(x, y), Math.abs(z - 0.275 + 1.35 * x * x) * 0.75 - 0.006)) as F, 0.0085, BOITE_L),

  gilet: p(gilet, [-0.24, 0.62, -0.21], [0.24, 1.06, 0.24], 0.0088, { os: 'torse' }), chaine: p(chaine, [-0.13, 0.87, -0.11], [0.13, 1.02, 0.17], 0.0052, { os: 'torse' }), serviette: p(serviette, [-0.16, 0.62, -0.13], [0.16, 1.06, 0.2], 0.0098, { os: 'torse' }),
  ceinture: p(union(0.004, inter(0.006, moins(0.002, gonfler(BUSTE, 0.047), gonfler(BUSTE, 0.02)), (_x, y, z) => Math.abs(y - 0.665) - (0.036 + 0.02 * lisse(0.05, -0.08, z))), boite([0, 0.665, 0.159], [0.034, 0.03, 0.008], 0.006)), [-0.22, 0.56, -0.19], [0.22, 0.76, 0.19], 0.0095, { os: 'bassin' }),
  cravate: p(cravate, [-0.06, 0.57, 0.02], [0.06, 1.0, 0.22], 0.0078, { os: 'torse' }), papillon: p(papillon, [-0.08, 0.92, 0.04], [0.08, 1.02, 0.2], 0.0062, { os: 'torse' }), 'medaille-ruban': p(medRuban, [-0.13, 0.76, -0.07], [0.13, 1.04, 0.21], 0.0076, { os: 'torse' }), medaille: p(medaille, [-0.06, 0.69, 0.08], [0.06, 0.8, 0.22], 0.0052, { os: 'torse' }),
  plaques: p(plaques, [-0.13, 0.72, -0.12], [0.13, 1.03, 0.21], 0.0048, { os: 'torse' }), cape: p(cape, [-0.33, 0.14, -0.32], [0.33, 1.05, 0.14], 0.0105, { os: 'torse' }), sac: p(sac, [-0.2, 0.62, -0.32], [0.2, 1.07, 0.18], 0.0102, { os: 'torse' }), echarpe: p(echarpe, [-0.18, 0.63, -0.17], [0.18, 1.06, 0.22], 0.0098, { os: 'torse' }), ailes: p(ailes, [-0.52, 0.5, -0.24], [0.52, 1.12, -0.09], 0.0105, { os: 'torse' }), banane: p(banane, [-0.22, 0.6, -0.19], [0.22, 0.73, 0.24], 0.0092, { os: 'bassin' }),
  kettlebell: tenu(kettlebell, ...autour(0.26), 0.0085), gourde: tenu(debout(gourde), ...autour(0.24), 0.0072), trophee: tenu(debout(trophee), ...autour(0.24), 0.0072), telephone: tenu(debout(telephone), ...autour(0.2), 0.0062), bandes: tenu(bandes, ...autour(0.1), 0.0066),
  pizza: tenu(debout(pizza), ...autour(0.22), 0.0066), 'pizza-croute': tenu(debout(pizzaCroute), ...autour(0.22), 0.0066), 'pizza-plus': tenu(debout(pizzaPlus), ...autour(0.22), 0.0052),
  haltere: tenu(haltere, ...autour(0.2), 0.0072), shaker: tenu(tourner(deplacer(shaker, [-0.035, -0.045, 0.0]), [90, 0, 0], [-0.035, -0.045, 0]), ...autour(0.24), 0.0072),
  montre: tenu(union(0.002, anneau([0, 0.012, 0], 0.036, 0.034, 0.005, 0.011), boite([0.04, 0.012, 0], [0.008, 0.019, 0.019], 0.005)), ...autour(0.1), 0.0052), gants: p(gants, ...autour(0.16), 0.0098, { os: 'mainG' }),

  ...exclusifs({ haut, bas, coiffe, BORD, tete, tenu, debout, meche, crane, calotte }),
}
for (const [n, x] of Object.entries(PIECES)) if (/^(cheveux|barbe|bouc|moustache|pompon|paille|pere-noel-fourrure|doudoune|sans-manches)/.test(n)) x.erreur = /afro|paille$/.test(n) ? 0.002 : 0.0009
PIECES['tete-livio']!.couleur = peauLivio
PIECES['tete-rato']!.couleur = poilRato

export { OEIL, type V3 }
