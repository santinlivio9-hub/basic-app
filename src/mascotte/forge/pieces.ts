import { L_AVANT, L_BRAS, POIGNET, type Os, type V3 } from '../os.ts'
import { auBras, auPoignet, BUSTE, CORPS, CRANE, CRANE_C, CRANE_R, DENTS_RATO, lisse, MAINS, mele, MOUSTACHES, NEZ_RATO, OEIL, QUEUE, rgb, surBras, TETE_LIVIO, TETE_RATO, type Couleur } from './corps.ts'
import { anneau, baton, boite, boudin, boule, bruit, coque, deplacer, gonfler, inter, miroir, moins, oeuf, ourlet, plan, tourner, union, type F, type P3 } from './sdf.ts'

export interface Piece { f: F; min: P3; max: P3; pas: number; os?: Os; couleur?: Couleur; calque?: boolean }
const p = (f: F, min: P3, max: P3, pas: number, x: Partial<Piece> = {}): Piece => ({ f, min, max, pas, ...x })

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
  return union(0.011, ...l)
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
const long: F = union(0.01, calotte(0.024, 1.5, 1.2), ...Array.from({ length: 19 }, (_, i) => {
  const a = 62 + (i * 236) / 18
  const [x0, y0, z0] = crane(a, 74, 0.02), m = crane(a, 28, 0.045), b = crane(a, -10, 0.045)
  const s = Math.sin((a * Math.PI) / 180), c = Math.cos((a * Math.PI) / 180)
  return meche([[x0, y0, z0], m, b, [s * 0.262, 1.13, c * 0.235 - 0.02], [s * 0.235, 0.985 + 0.02 * (i % 3), c * 0.215 - 0.03]], 0.048, 0.35)
}), ...[-1, 1].flatMap((s) => [0, 1, 2].map((i) => meche([[s * 0.012, 1.6, 0.13 - i * 0.05], [s * 0.12, 1.6, 0.17 - i * 0.05], [s * 0.225, 1.5, 0.15 - i * 0.05], [s * 0.285, 1.36, 0.085 - i * 0.05]], 0.044, 0.6))))

// --- Hauts ---
interface Haut { e?: number; bas: number; manche: number; r?: [number, number]; col?: [number, number, number]; plis?: number; poignets?: boolean; ceinture?: boolean }
const pliage = (a: number): F => (x, y, z) => a * (0.6 * bruit(x * 13 + 4, y * 17, z * 12) + 0.5 * Math.sin(y * 62 + 5 * bruit(x * 9, y * 5, z * 9)) * lisse(0.8, 0.62, y))
/** Vêtement du buste : volume gonflé, encolure creusée, manches et ourlet ouverts. */
function haut({ e = 0.017, bas, manche, r = [0.074, 0.068], col = [0.088, 1.035, 0.03], plis = 0.006, poignets, ceinture }: Haut): F {
  const corps = union(0.035, gonfler(BUSTE, e), baton([0, 0.63, 0], [0, 0.68, 0], 0.13 + e * 0.6))
  const m = manche > 0 ? inter(0.006, miroir(baton(surBras(-0.02), surBras(manche), r[0], r[1])), (x, y) => auBras(x, y) - manche) : null
  const pl = pliage(plis)
  const tout: F = (x, y, z) => (m ? union(0.03, corps, m) : corps)(x, y, z) + pl(x, y, z)
  const trou = [oeuf([0, col[1], col[2]], [col[0], 0.085, col[0]])]
  if (m) trou.push(miroir(baton(surBras(manche - 0.018), surBras(manche + 0.08), r[1] - 0.014)))
  const f = moins(0.006, inter(0.008, tout, plan([0, -1, 0], -bas)), ...trou, inter(0.002, gonfler(BUSTE, e - 0.012), plan([0, 1, 0], bas + 0.02)))
  const milieu: F = (x, y, z) => tout(x, y, z) + 0.0065
  const extra: F[] = [ourlet(milieu, trou[0]!, 0.0088), ourlet(milieu, plan([0, 1, 0], bas), 0.0085)]
  if (m) { const bras = miroir(baton(surBras(-0.02), surBras(manche + 0.1), r[0], r[1])); extra.push(ourlet((x, y, z) => bras(x, y, z) + pl(x, y, z) + 0.0065, (x, y) => auBras(x, y) - manche, 0.0085)) }
  if (poignets) extra.push(miroir(tourner(anneau(surBras(manche - 0.016), r[1] - 0.012, r[1] - 0.012, 0.0105, 0.02), [0, 0, 40], surBras(manche - 0.016))))
  if (ceinture) extra.push(inter(0.006, moins(0.003, gonfler(BUSTE, e + 0.003), gonfler(BUSTE, e - 0.016)), plan([0, 1, 0], bas + 0.034), plan([0, -1, 0], -bas)))
  return union(0.004, f, ...extra)
}
const debardeur = (large: number): F => {
  const f = haut({ e: 0.019, bas: 0.575, manche: 0, col: [0.1, 1.0, 0.055], plis: 0.005 })
  // Emmanchures : on creuse autour des épaules.
  const trou = miroir(oeuf([0.205, 0.94, 0], [0.085 + large, 0.13 + large, 0.16]))
  return union(0.004, moins(0.006, f, trou), ourlet(gonfler(BUSTE, 0.0125), trou, 0.0088))
}
const colChemise = (h = 0.028): F => union(0.006, inter(0.004, tourner(anneau([0, 1.0, -0.005], 0.082, 0.082, 0.009, h), [14, 0, 0], [0, 1, 0]), plan([0, 0, 1], 0.06)), miroir(tourner(boite([0.052, 0.965, 0.092], [0.03, 0.024, 0.006], 0.006), [-32, 22, -28], [0.052, 0.965, 0.092])))
const capuche: F = union(0.02, moins(0.01, oeuf([0, 1.0, -0.075], [0.135, 0.07, 0.085]), oeuf([0, 1.045, -0.045], [0.1, 0.062, 0.075])), tourner(anneau([0, 1.0, 0.01], 0.104, 0.1, 0.024, 0.022), [16, 0, 0], [0, 1, 0]))
const col3 = (h: number): F => tourner(coque(moins(0, inter(0.01, baton([0, 0.9, -0.01], [0, 1.2, -0.005], 0.085, 0.082), plan([0, 1, 0], 1.0 + h), plan([0, -1, 0], -0.96)), () => 9), 0.007), [10, 0, 0], [0, 1, 0])
const revers: F = miroir(tourner(boite([0.062, 0.89, 0.128], [0.026, 0.075, 0.006], 0.006), [-14, 26, -24], [0.062, 0.89, 0.128]))
const jupe = (y0: number, y1: number, r0: number, r1: number, plat = 0.8): F => inter(0.006, (x, y, z) => {
  const t = lisse(y0, y1, y), r = r0 + (r1 - r0) * t
  const a = Math.atan2(z, x)
  return (Math.hypot(x, z / plat) - r - 0.006 * t * Math.sin(a * 9 + 2 * bruit(x * 5, 2, z * 5))) * 0.78
}, plan([0, 1, 0], y0 + 0.04), plan([0, -1, 0], -y1))
const tunique = (y1: number, r1: number, col: F | null): F => union(0.02, haut({ e: 0.022, bas: 0.56, manche: POING - 0.012, r: [0.08, 0.07], col: [0.076, 1.04, 0.02], plis: 0.007 }), moins(0.004, jupe(0.66, y1, 0.19, r1), jupe(0.4, y1 - 0.05, 0.15, r1 - 0.016)), ...(col ? [col] : []))

// --- Bas ---
interface Bas { cuisse: number; genou: number; ourlet: number; y: number; taille?: number; plis?: number; serre?: boolean }
function bas({ cuisse, genou, ourlet: bout, y, taille = 0.655, plis = 0.005, serre }: Bas): F {
  const rY = (h: number) => (h > 0.31 ? genou + (cuisse - genou) * lisse(0.31, 0.53, h) : genou + (bout - genou) * lisse(0.31, Math.min(y, 0.3), h))
  const jambes: F = miroir((x, h, z) => {
    const t = Math.min(1, Math.max(0, (0.55 - h) / 0.46))
    return (Math.hypot(x - (0.09 + 0.017 * t), (z + 0.002) / 1.02) - rY(h)) * 0.86
  })
  const pl = pliage(plis)
  const tassement: F = (x, h, z) => plis * 1.1 * Math.sin(h * 95 + 3 * bruit(x * 12, h * 6, z * 12)) * lisse(0.26, y + 0.02, h) * (y < 0.2 ? 1 : 0)
  const f: F = union(0.028, inter(0.02, jambes, plan([0, 1, 0], 0.575)), inter(0.01, gonfler(BUSTE, 0.011), plan([0, 1, 0], taille), plan([0, -1, 0], -0.5)))
  const fente = boite([0, 0.22, 0], [0.004, 0.262, 0.4], 0.002)
  const corps = moins(0.02, inter(0.006, (x, h, z) => f(x, h, z) + pl(x, h, z) + tassement(x, h, z), plan([0, -1, 0], -y)), fente)
  const trou = miroir(baton([0.107, y - 0.1, -0.002], [0.107, y + 0.012, -0.002], bout - 0.015))
  const ceint = inter(0.004, moins(0.003, gonfler(BUSTE, 0.0145), gonfler(BUSTE, 0.002)), plan([0, 1, 0], taille + 0.003), plan([0, -1, 0], -(taille - 0.033)))
  const bord = ourlet(miroir((x, h, z) => Math.hypot(x - (0.09 + 0.017 * Math.min(1, (0.55 - h) / 0.46)), z + 0.002) - rY(h) + 0.0065), plan([0, 1, 0], y), 0.0098)
  return union(0.004, moins(0.005, corps, trou), ceint, bord, ...(serre ? [miroir(anneau([0.107, y + 0.013, -0.002], bout - 0.008, bout - 0.008, 0.01, 0.017))] : []))
}
const pochesCargo: F = miroir(tourner(boite([0.196, 0.41, 0], [0.012, 0.05, 0.043], 0.01), [0, 0, 3], [0.196, 0.41, 0]))

// --- Chaussures ---
const semelle = (l: number, h: number, L = 1): F => inter(0.006, (x, _y, z) => { const t = lisse(-0.06, 0.12, z); return (Math.hypot(x - (0.106 + 0.008 * t), Math.max(0, Math.abs(z - 0.04 * L) - 0.055 * L)) - (l + 0.007 * t)) * 0.95 }, plan([0, 1, 0], h), plan([0, -1, 0], 0))
const tige = (h: number, r: number, bosse = 0.05): F => inter(0.01, union(0.03, oeuf([0.116, 0.03, 0.068], [0.055, bosse, 0.075]), baton([0.107, 0.03, -0.012], [0.106, h, -0.006], 0.052, r)), plan([0, 1, 0], h), plan([0, -1, 0], -0.012))
const CHAUSSURES: [P3, P3] = [[-0.22, -0.02, -0.12], [0.22, 0.24, 0.2]]

// --- Chapeaux ---
/** Bord de chapeau : plus haut devant que derrière. */
export const BORD = (y = 1.425, pente = 0.2): F => (_x, h, z) => (h - y - pente * z) * 0.97
const sous = (f: F): F => (x, y, z) => -f(x, y, z)
const coiffe = (e: number, bord: F, ep = 0.023): F => union(0.003, moins(0.003, inter(0.006, gonfler(CRANE, e), sous(bord)), gonfler(CRANE, e - ep)), ourlet(gonfler(CRANE, e - 0.008), bord, 0.0095))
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
const chaine: F = union(0.002, ...Array.from({ length: 46 }, (_, i) => {
  const a = (i / 46) * Math.PI * 2, x = Math.sin(a) * 0.1, z = Math.cos(a) * 0.088 + 0.012
  const y = 0.985 - 0.078 * lisse(-0.2, 1, Math.cos(a)) - 0.0
  return boule(Math.cos(a) > 0.05 ? [x, y, Math.max(z, poitrine(x, y, 0.024)[2])] : [x, y, z], 0.0092)
}))
const serviette: F = (() => { const l = miroir(boudin([[0, 1.0, -0.075], [0.075, 1.012, -0.045], [0.105, 0.995, 0.03], poitrine(0.092, 0.94, 0.028), poitrine(0.086, 0.86, 0.03), poitrine(0.082, 0.77, 0.03), poitrine(0.084, 0.69, 0.03)], () => 0.03, 26)); return (x, y, z) => l(x, y, z) + 0.0035 * bruit(x * 40, y * 22, z * 40) })()
const giletPlaque = (s: 1 | -1): F => tourner(boite([0, 0.805, s * 0.125], [0.118, 0.118, 0.026], 0.024), [s * -3, 0, 0], [0, 0.805, s * 0.125])
const gilet: F = union(0.006,
  giletPlaque(1), giletPlaque(-1),
  miroir(boudin([[0.082, 0.9, 0.125], [0.092, 0.985, 0.075], [0.095, 1.005, 0], [0.092, 0.985, -0.075], [0.082, 0.9, -0.125]], () => 0.021, 16)),
  inter(0.006, moins(0.002, gonfler(BUSTE, 0.034), gonfler(BUSTE, 0.014)), plan([0, 1, 0], 0.79), plan([0, -1, 0], -0.71)),
  ...[-1, 0, 1].map((i) => boite([i * 0.07, 0.752, 0.168], [0.031, 0.046, 0.021], 0.009)),
  ...[-1, 0, 1].map((i) => boite([i * 0.07, 0.786, 0.176], [0.032, 0.014, 0.018], 0.007)),
  boite([-0.088, 0.9, 0.158], [0.019, 0.04, 0.015], 0.006), baton([-0.098, 0.94, 0.158], [-0.104, 1.0, 0.15], 0.0042, 0.003),
  boite([0.045, 0.872, 0.154], [0.045, 0.013, 0.004], 0.003),
)
const gants: F = auPoignet((x, y, z) => union(0.012, oeuf([0.012, -0.055, 0], [0.056, 0.06, 0.054]), baton([0.006, -0.03, 0.03], [-0.022, -0.055, 0.05], 0.03, 0.026), baton([0, -0.012, 0], [0, 0.026, 0], 0.044, 0.047))(x, y, z))

const mainPiece = (n: string): Piece => p(auPoignet(MAINS[n]!), [POIGNET[0] - 0.09, POIGNET[1] - 0.16, -0.08], [POIGNET[0] + 0.15, POIGNET[1] + 0.06, 0.12], 0.0062, { os: 'mainG' })
const tenu = (f: F, min: P3, max: P3, pas: number): Piece => p(tourner(deplacer(f, POIGNET), [0, 0, 40], POIGNET), min, max, pas, { os: 'mainG' })
const autour = (e: number): [P3, P3] => [[POIGNET[0] - e, POIGNET[1] - e, -e], [POIGNET[0] + e, POIGNET[1] + e, e]]
const tete = (f: F, pas = 0.0125, b: [P3, P3] = TETE): Piece => p(f, ...b, pas, { os: 'tete' })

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

  debardeur: p(debardeur(0), ...HAUT, 0.0115), stringer: p(debardeur(0.022), ...HAUT, 0.0115),
  tshirt: p(haut({ bas: 0.56, manche: 0.125, e: 0.02, r: [0.08, 0.081] }), ...HAUT, 0.0115),
  compression: p(haut({ bas: 0.565, manche: POING - 0.01, e: 0.0165, r: [0.071, 0.046], plis: 0.0015 }), ...HAUT, 0.0115),
  sweat: p(haut({ bas: 0.555, manche: POING - 0.008, e: 0.03, r: [0.088, 0.068], plis: 0.009, poignets: true, ceinture: true, col: [0.082, 1.04, 0.022] }), ...HAUT, 0.0115),
  capuche: p(union(0.012, haut({ bas: 0.555, manche: POING - 0.008, e: 0.03, r: [0.088, 0.068], plis: 0.009, poignets: true, ceinture: true, col: [0.082, 1.04, 0.022] }), capuche), ...HAUT, 0.0115),
  veste: p(union(0.01, haut({ bas: 0.52, manche: POING - 0.01, e: 0.026, r: [0.083, 0.066], plis: 0.006, col: [0.078, 1.04, 0.03] }), colChemise(0.03)), ...HAUT, 0.0115),
  chemise: p(union(0.006, haut({ bas: 0.545, manche: 0.135, e: 0.023, r: [0.083, 0.084], plis: 0.006, col: [0.082, 1.03, 0.045] }), colChemise()), ...HAUT, 0.0115),
  polo: p(union(0.006, haut({ bas: 0.56, manche: 0.118, e: 0.018, r: [0.079, 0.074], col: [0.08, 1.035, 0.035] }), colChemise(0.022)), ...HAUT, 0.0115),
  demizip: p(union(0.012, haut({ bas: 0.555, manche: POING - 0.008, e: 0.022, r: [0.08, 0.06], plis: 0.006, poignets: true, col: [0.08, 1.04, 0.02] }), col3(0.045)), ...HAUT, 0.0115),
  costume: p(union(0.008, haut({ bas: 0.505, manche: POING - 0.012, e: 0.027, r: [0.082, 0.064], plis: 0.003, col: [0.076, 1.04, 0.03] }), revers, colChemise(0.026)), ...HAUT, 0.0115),
  tunique: p(tunique(0.115, 0.232, null), [-0.48, 0.05, -0.26], [0.48, 1.08, 0.26], 0.0125),
  kimono: p(tunique(0.33, 0.215, null), [-0.48, 0.25, -0.26], [0.48, 1.08, 0.26], 0.0125),

  jean: p(bas({ cuisse: 0.101, genou: 0.094, ourlet: 0.098, y: 0.032, plis: 0.005 }), [-0.25, -0.01, -0.2], [0.25, 0.72, 0.2], 0.0115),
  droit: p(bas({ cuisse: 0.096, genou: 0.079, ourlet: 0.073, y: 0.042, plis: 0.003 }), [-0.25, -0.01, -0.2], [0.25, 0.72, 0.2], 0.0115),
  jogging: p(bas({ cuisse: 0.103, genou: 0.087, ourlet: 0.064, y: 0.075, plis: 0.007, serre: true }), [-0.25, 0.02, -0.2], [0.25, 0.72, 0.2], 0.0115),
  treillis: p(union(0.006, bas({ cuisse: 0.103, genou: 0.089, ourlet: 0.078, y: 0.12, plis: 0.006 }), pochesCargo), [-0.26, 0.06, -0.2], [0.26, 0.72, 0.2], 0.0115),
  short: p(bas({ cuisse: 0.11, genou: 0.108, ourlet: 0.112, y: 0.345, plis: 0.006 }), [-0.27, 0.3, -0.2], [0.27, 0.72, 0.2], 0.0115),
  bermuda: p(bas({ cuisse: 0.108, genou: 0.101, ourlet: 0.1, y: 0.24, plis: 0.006 }), [-0.27, 0.2, -0.2], [0.27, 0.72, 0.2], 0.0115),

  baskets: p(miroir(union(0.004, tige(0.118, 0.053), moins(0.002, union(0.01, baton([0.116, 0.08, 0.055], [0.108, 0.125, 0.022], 0.026, 0.024))))), ...CHAUSSURES, 0.0085), 'baskets-semelle': p(miroir(semelle(0.064, 0.034)), ...CHAUSSURES, 0.0085),
  rangers: p(miroir(union(0.005, tige(0.205, 0.056, 0.058), anneau([0.106, 0.196, -0.006], 0.052, 0.052, 0.011, 0.012))), ...CHAUSSURES, 0.0085), 'rangers-semelle': p(miroir(union(0, semelle(0.063, 0.026), boite([0.107, 0.015, -0.028], [0.046, 0.017, 0.035], 0.01))), ...CHAUSSURES, 0.0085),
  claquettes: p(miroir(inter(0.004, moins(0.002, oeuf([0.115, 0.03, 0.05], [0.062, 0.05, 0.1]), oeuf([0.115, 0.03, 0.05], [0.054, 0.041, 0.12])), plan([0, 0, 1], 0.092), plan([0, 0, -1], -0.03), plan([0, -1, 0], -0.01))), ...CHAUSSURES, 0.0075), 'claquettes-semelle': p(miroir(semelle(0.06, 0.02, 1.05)), ...CHAUSSURES, 0.0085),

  casquette: tete(union(0.004, coiffe(0.026, BORD(1.42, 0.29)), visiere(1), boule([0, 1.636, -0.005], 0.012)), 0.0105, GRAND), 'casquette-envers': tete(union(0.004, coiffe(0.026, BORD(1.415, 0.3)), visiere(-1), boule([0, 1.636, -0.005], 0.012)), 0.0105, GRAND),
  bonnet: tete(union(0.004, coiffe(0.032, BORD(1.46, 0.3)), ((x, y, z) => bande(0.046, BORD(1.415, 0.3), 0.066, 0.024)(x, y, z) + 0.0035 * cote2(x, y, z)) as F), 0.0105, GRAND), pompon: tete((x, y, z) => boule([0, 1.69, -0.01], 0.062)(x, y, z) - 0.012 * bruit(x * 48, y * 48, z * 48), 0.0115, [[-0.1, 1.58, -0.1], [0.1, 1.79, 0.1]]),
  bob: tete(union(0.01, coiffe(0.028, BORD(1.475, 0.05)), inter(0.008, (x, y, z) => Math.abs(Math.hypot(x, z) - (0.285 + (1.495 - y) * 0.95)) * 0.7 - 0.0095, plan([0, 1, 0], 1.505), plan([0, -1, 0], -1.425))), 0.0105, GRAND),
  beret: tete(union(0.03, bande(0.02, BORD(1.425), 0.04, 0.016), inter(0.01, tourner(oeuf([-0.045, 1.535, -0.02], [0.345, 0.125, 0.325]), [-10, 0, 13], [-0.045, 1.535, -0.02]), sous(BORD(1.455))), coiffe(0.024, BORD(1.44))), 0.0115, GRAND),
  casque: tete(union(0.005, coiffe(0.05, (x, y, z) => BORD(1.44, 0.12)(x, y, z) + 0.085 * lisse(0.18, 0.26, Math.abs(x)) * lisse(0.14, 0.02, z) + 0.06 * lisse(-0.05, -0.2, z), 0.026), boite([0, 1.555, 0.243], [0.032, 0.03, 0.017], 0.008), miroir(boite([0.306, 1.45, 0.0], [0.011, 0.015, 0.1], 0.006)), miroir(boudin([[0.285, 1.37, 0.05], [0.262, 1.24, 0.06], [0.17, 1.12, 0.12], [0, 1.078, 0.155]], () => 0.008, 16))), 0.0105, GRAND),
  cowboy: tete(union(0.014, inter(0.02, (x, y, z) => oeuf([0, 1.5, -0.005], [0.285 - 0.03 * lisse(1.55, 1.75, y), 0.26, 0.275])(x, y, z) + 0.05 * Math.exp(-((x / 0.05) ** 2)) * lisse(1.62, 1.76, y), sous(BORD(1.44, 0.08))), ((x, y, z) => Math.max(Math.hypot(x / 0.47, z / 0.43) - 1, 0) * 0.4 + Math.abs(y - (1.452 + 0.08 * z + 1.35 * Math.max(0, Math.abs(x) - 0.2) ** 1.6 - 0.5 * Math.max(0, z - 0.25) ** 1.5)) * 0.72 - 0.0085) as F), 0.0125, GRAND),
  sorcier: tete(union(0.02, inter(0.01, pic(0.292, [0, 1.42, -0.005], [[0, 1.62, -0.02], [0.02, 1.82, -0.06], [0.1, 1.98, -0.1]]), sous(BORD(1.44, 0.08))), ((x, y, z) => Math.max(Math.hypot(x, z) - 0.455, 0) * 0.8 + Math.abs(y - (1.452 + 0.08 * z + 0.022 * Math.sin(Math.atan2(x, z) * 3 + 1) * lisse(0.28, 0.45, Math.hypot(x, z)))) * 0.75 - 0.0085) as F), 0.0125, GRAND),
  bandeau: tete(bande(0.018, BORD(1.435), 0.052), 0.0105), couronne: tete(union(0.003, anneau([0, 1.6, 0], 0.212, 0.2, 0.012, 0.014), inter(0.004, ((x, y, z) => Math.abs(Math.hypot(x / 1.06, z) - 0.2 - (y - 1.6) * 0.12) - 0.0075) as F, plan([0, -1, 0], -1.56), ((x, y, z) => (y - 1.65 - 0.075 * Math.abs(((Math.atan2(x, z) / Math.PI) * 4 + 8.5) % 1 - 0.5) * 2) * 0.6) as F), ...Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.0) / 4) * Math.PI; return boule([Math.sin(a) * 0.225, 1.735, Math.cos(a) * 0.213], 0.0155) })), 0.0095, GRAND),
  durag: tete(union(0.008, coiffe(0.014, BORD(1.42, 0.3)), boudin([[0, 1.36, -0.262], [0.02, 1.25, -0.3], [0.05, 1.1, -0.3], [0.06, 0.99, -0.27]], (t) => 0.03 - 0.012 * t, 10), boudin([[0, 1.36, -0.262], [-0.03, 1.27, -0.31], [-0.07, 1.15, -0.31]], (t) => 0.028 - 0.012 * t, 10)), 0.0105, [[-0.36, 0.94, -0.36], [0.36, 1.7, 0.36]]),
  toque: tete(union(0.012, bande(0.02, BORD(1.44, 0.1), 0.09, 0.014), ((x, y, z) => { const a = Math.atan2(x, z); return oeuf([0.02, 1.68, -0.02], [0.305, 0.135, 0.295])(x, y, z) + 0.016 * Math.abs(Math.sin(a * 5)) * lisse(0.05, 0.2, Math.hypot(x, z)) }) as F, inter(0.01, ((x, _y, z) => Math.hypot(x, z) - 0.268) as F, plan([0, 1, 0], 1.68), plan([0, -1, 0], -1.5))), 0.0125, GRAND),
  'pere-noel': tete(union(0.016, inter(0.01, pic(0.285, [0, 1.44, -0.005], [[0.03, 1.66, -0.03], [0.17, 1.76, -0.07], [0.3, 1.62, -0.09], [0.335, 1.48, -0.09]]), sous(BORD(1.44, 0.15)))), 0.0115, GRAND), 'pere-noel-fourrure': tete((x, y, z) => union(0.002, bande(0.056, BORD(1.41, 0.17), 0.066, 0.036), boule([0.345, 1.44, -0.09], 0.05))(x, y, z) - 0.008 * bruit(x * 30, y * 30, z * 30), 0.0105, GRAND),
  'casque-audio': tete(union(0.004, boudin([[-0.3, 1.36, 0], [-0.27, 1.56, 0], [-0.13, 1.7, 0], [0, 1.72, 0], [0.13, 1.7, 0], [0.27, 1.56, 0], [0.3, 1.36, 0]], () => 0.019, 26), miroir(tourner(oeuf([0.302, 1.31, 0], [0.036, 0.082, 0.075]), [0, 0, 5], [0.302, 1.31, 0]))), 0.0105, GRAND),

  rondes: tete(L_RONDES.cadre, 0.0058, BOITE_L), 'rondes-verres': tete(L_RONDES.verres, 0.0075, BOITE_L), aviateur: tete(L_AVIATEUR.cadre, 0.005, BOITE_L), 'aviateur-verres': tete(L_AVIATEUR.verres, 0.0075, BOITE_L),
  carrees: tete(L_CARREES.cadre, 0.0068, BOITE_L), 'carrees-verres': tete(L_CARREES.verres, 0.0075, BOITE_L), coeurs: tete(L_COEUR.cadre, 0.0068, BOITE_L), 'coeurs-verres': tete(L_COEUR.verres, 0.0075, BOITE_L),
  ski: tete(union(0.004, ((x, y, z) => Math.hypot(masqueSki(x, y), z - 0.275 + 1.35 * x * x) * 0.8 - 0.013) as F, bande(0.016, (_x, y) => y - 1.315, 0.04)), 0.0085, [[-0.32, 1.2, -0.3], [0.32, 1.47, 0.32]]), 'ski-verres': tete(((x, y, z) => Math.max(masqueSki(x, y), Math.abs(z - 0.275 + 1.35 * x * x) * 0.75 - 0.006)) as F, 0.0085, BOITE_L),

  gilet: p(gilet, [-0.24, 0.62, -0.21], [0.24, 1.06, 0.24], 0.0088, { os: 'torse' }), chaine: p(chaine, [-0.13, 0.87, -0.11], [0.13, 1.02, 0.17], 0.0052, { os: 'torse' }), serviette: p(serviette, [-0.16, 0.62, -0.13], [0.16, 1.06, 0.2], 0.0098, { os: 'torse' }),
  ceinture: p(union(0.004, inter(0.006, moins(0.002, gonfler(BUSTE, 0.04), gonfler(BUSTE, 0.02)), (_x, y, z) => Math.abs(y - 0.665) - (0.036 + 0.02 * lisse(0.05, -0.08, z))), boite([0, 0.665, 0.152], [0.034, 0.03, 0.008], 0.006)), [-0.22, 0.56, -0.19], [0.22, 0.76, 0.19], 0.0095, { os: 'bassin' }),
  haltere: tenu(haltere, ...autour(0.2), 0.0072), shaker: tenu(tourner(deplacer(shaker, [-0.035, -0.045, 0.0]), [90, 0, 0], [-0.035, -0.045, 0]), ...autour(0.24), 0.0072),
  montre: tenu(union(0.002, anneau([0, 0.012, 0], 0.036, 0.034, 0.005, 0.011), boite([0.04, 0.012, 0], [0.008, 0.019, 0.019], 0.005)), ...autour(0.1), 0.0052), gants: p(gants, ...autour(0.16), 0.0098, { os: 'mainG' }),
}
PIECES['tete-livio']!.couleur = peauLivio
PIECES['tete-rato']!.couleur = poilRato

export { OEIL, type V3 }
