// Pièces des tenues exclusives : armure, dragon, samouraï, couronne royale, feu… Mêmes repères et mêmes outils que pieces.ts.
import { L_AVANT, L_BRAS, type Os } from '../os.ts'
import { auBras, BUSTE, CRANE, devant, lisse, surBras } from './corps.ts'
import { anneau, baton, boite, boudin, boule, bruit, gonfler, inter, miroir, moins, oeuf, ourlet, plan, tourner, union, type F, type P3 } from './sdf.ts'

interface Outil { f: F; min: P3; max: P3; pas: number; os?: Os; erreur?: number }
type Tete = (f: F, pas?: number, b?: [P3, P3], erreur?: number) => Outil
/** Ce que pieces.ts prête : ses patrons de vêtements et de chapeaux. */
export interface Atelier {
  haut: (o: { e?: number; bas: number; manche: number; r?: [number, number]; col?: [number, number, number]; plis?: number; poignets?: boolean; ceinture?: boolean; matelas?: number; plus?: (peau: F) => F[] }) => F
  bas: (o: { cuisse: number; genou: number; ourlet: number; y: number; plis?: number; passants?: boolean }) => F
  coiffe: (e: number, bord: F, ep?: number, cousue?: boolean) => F
  BORD: (y?: number, pente?: number) => F
  tete: Tete
  tenu: (f: F, min: P3, max: P3, pas: number) => Outil
  debout: (f: F) => F
  meche: (pts: P3[], r: number, bout?: number) => F
  crane: (a: number, h: number, e: number) => P3
  calotte: (e: number, front?: number, nuque?: number) => F
}

const HAUT: [P3, P3] = [[-0.48, 0.5, -0.24], [0.48, 1.08, 0.26]]
const GRAND: [P3, P3] = [[-0.5, 1.05, -0.5], [0.5, 2.1, 0.55]]
const POING = L_BRAS + L_AVANT
const autour = (e: number): [P3, P3] => { const c = surBras(POING); return [[c[0] - e, c[1] - e, -e], [c[0] + e, c[1] + e, e]] }
const sous = (f: F): F => (x, y, z) => -f(x, y, z)

/** Contour fermé, vu de face : négatif à l'intérieur. */
const contour = (pts: [number, number][]) => (x: number, y: number): number => {
  let d = 9, dedans = false
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [ax, ay] = pts[i]!, [bx, by] = pts[j]!, ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay
    const t = Math.min(1, Math.max(0, (wx * ex + wy * ey) / (ex * ex + ey * ey)))
    d = Math.min(d, Math.hypot(wx - ex * t, wy - ey * t))
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) dedans = !dedans
  }
  return dedans ? -d : d
}
/** Langue de feu : large en bas, pointe qui ondule. */
const langue = (b: P3, h: number, r: number, vrille: number, vers: P3 = [0, 1, 0]): F => {
  const n = 5, pts: P3[] = Array.from({ length: n }, (_, i) => { const t = i / (n - 1), s = Math.sin(t * 5.2 + vrille) * 0.16 * h * t; return [b[0] + vers[0] * h * t + s * Math.cos(vrille * 2), b[1] + vers[1] * h * t, b[2] + vers[2] * h * t + s * Math.sin(vrille * 2)] })
  return boudin(pts, (t) => r * (1 - t) ** 0.75 * (0.72 + 1.1 * t * (1 - t)) + 0.0025, 12)
}

export function exclusifs({ haut, bas, coiffe, BORD, tete, tenu, debout, meche, crane, calotte }: Atelier): Record<string, Outil> {
  const p = (f: F, min: P3, max: P3, pas: number, x: Partial<Outil> = {}): Outil => ({ f, min, max, pas, ...x })
  const epaule = miroir(oeuf([0.215, 0.935, 0], [0.074, 0.12, 0.17]))

  // --- Armure ---
  const plaque = haut({ e: 0.036, bas: 0.6, manche: 0, col: [0.1, 1.02, 0.045], plis: 0 })
  const relief = (x: number, y: number, s: number): F => { const q = devant(gonfler(BUSTE, 0.036), x, y, -0.012); return oeuf(q, [s, s * 0.74, 0.021]) }
  const cuirasse: F = moins(0.006, union(0.007,
    union(0.012, plaque, miroir(relief(0.062, 0.862, 0.062)), ...[0.783, 0.735, 0.688].map((y) => miroir(relief(0.03, y, 0.0275)))),
    inter(0.004, moins(0.002, gonfler(BUSTE, 0.048), gonfler(BUSTE, 0.026)), plan([0, 1, 0], 0.634), plan([0, -1, 0], -0.592)),
    ourlet(gonfler(BUSTE, 0.032), epaule, 0.0115),
  ), epaule)
  /** Trois lames qui se recouvrent, de l'épaule vers le coude. */
  const lames = (R: number, n = 3): F => miroir(union(0.0015, ...Array.from({ length: n }, (_, i) => {
    const c = surBras(-0.012 + i * 0.03, 0.002), r = R - i * 0.0085
    return inter(0.004, moins(0.002, oeuf(c, [r, r * 0.95, r * 1.04]), oeuf(c, [r - 0.0085, r * 0.95 - 0.0085, r * 1.04 - 0.0085])), (x, y) => auBras(x, y) - 0.036 - i * 0.034, (x, y) => (0.116 + 0.3 * (i ? 1 : 0) * 0.2 - Math.abs(x) + 0.55 * (y - 0.98)) * 0.85)
  }).flatMap((f, i) => (i ? [f] : [f, inter(0.002, ourlet((x, y, z) => { const c = surBras(-0.012, 0.002); return oeuf(c, [R - 0.003, R * 0.95 - 0.003, R * 1.04 - 0.003])(x, y, z) }, (x, y) => auBras(x, y) - 0.034, 0.0062), (x) => 0.1 - Math.abs(x))]))))
  const pics: F = miroir(union(0.004, ...([[-0.02, 0.05, 0.12], [0.028, 0.02, 0.1], [-0.02, -0.055, 0.1]] as const).map(([d, z, h]) => { const b = surBras(d), n: P3 = [0.64, 0.74, z * 3.2], l = Math.hypot(...n), u = n.map((v) => v / l) as P3; const a: P3 = [b[0] + u[0] * 0.082, b[1] + u[1] * 0.08, z * 0.9 + u[2] * 0.06]; return boudin([a, [a[0] + u[0] * h * 0.5, a[1] + u[1] * h * 0.55, a[2] + u[2] * h * 0.5], [a[0] + u[0] * h * 0.75, a[1] + u[1] * h * 1.15, a[2] + u[2] * h]], (t) => 0.0225 * (1 - t) ** 0.85 + 0.002, 10) })))
  const gantelets: F = union(0.002, inter(0.004, moins(0.002, (x, y, z) => (Math.hypot(x, z) - (0.041 + 0.021 * lisse(0.0, 0.085, y))) * 0.95, (x, y, z) => (Math.hypot(x, z) - (0.034 + 0.021 * lisse(0.0, 0.085, y))) * 0.95), plan([0, 1, 0], 0.09), plan([0, -1, 0], 0.012)), anneau([0, 0.086, 0], 0.0585, 0.0585, 0.0052), anneau([0, -0.008, 0], 0.0385, 0.0385, 0.0058), anneau([0, 0.036, 0], 0.0465, 0.0465, 0.0042), boite([0.05, 0.05, 0], [0.008, 0.022, 0.016], 0.006))

  // --- Dragon ---
  const zAile = (x: number, y: number) => -0.175 - 0.11 * lisse(0.05, 0.5, x) - 0.02 * Math.sin(y * 9)
  const pointes: [number, number][] = [[0.6, 0.93], [0.53, 0.7], [0.38, 0.565], [0.2, 0.55]]
  const poignet: [number, number] = [0.4, 1.21]
  const creux = pointes.slice(0, -1).map((a, i) => { const b = pointes[i + 1]!; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.5] as const })
  const voile = contour([[0.03, 0.9], [0.2, 1.1], poignet, ...pointes, [0.04, 0.66]])
  const os3 = (pts: [number, number][], r0: number, r1: number): F => boudin(pts.map(([x, y]) => [x, y, zAile(x, y)] as P3), (t) => r0 + (r1 - r0) * t, 16)
  const membrane: F = (x, y, z) => { let d = voile(x, y); for (const [cx, cy, r] of creux) d = Math.max(d, r * 0.92 - Math.hypot(x - cx * 1.02, y - (cy - r * 0.42))); return Math.max(d, Math.abs(z - zAile(x, y)) - 0.0055) * 0.86 }
  const ailesDragon: F = miroir(union(0.007, (x, y, z) => membrane(x, y, z)))
  const arc = (a: [number, number], b: [number, number], g: number): [number, number][] => [a, [(a[0] + b[0]) / 2 + g, (a[1] + b[1]) / 2 + Math.abs(g) * 0.6], b]
  const ossature: F = miroir(union(0.006, os3([[0.03, 0.87], [0.12, 1.0], [0.24, 1.12], poignet], 0.0245, 0.0165), ...pointes.map((q, i) => os3(arc(poignet, q, 0.045 - i * 0.012), 0.0135, 0.004)), boudin([[...poignet, zAile(...poignet)] as P3, [0.425, 1.255, zAile(0.42, 1.25) + 0.012], [0.41, 1.3, zAile(0.42, 1.25) + 0.035]], (t) => 0.0165 * (1 - t) + 0.002, 8)))
  const cornes: F = union(0.004, miroir((x, y, z) => boudin([[0.125, 1.555, 0.115], [0.165, 1.66, 0.09], [0.215, 1.745, 0.0], [0.225, 1.8, -0.12]], (t) => 0.036 * (1 - t) ** 0.7 + 0.003, 22)(x, y, z) + 0.0022 * Math.sin((y * 0.9 - z * 0.7) * 260)), miroir(boudin([[0.225, 1.5, 0.095], [0.285, 1.56, 0.06], [0.325, 1.6, -0.02]], (t) => 0.021 * (1 - t) ** 0.7 + 0.002, 14)))

  // --- Royal ---
  const Yc = 1.585, fleuron = (i: number, n: number): F => { const a = (i / n) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), h = i % 2 ? 0.05 : 0.082, q = (r: number, y: number): P3 => [s * r * 1.06, y, c * r - 0.004]; return union(0.004, boudin([q(0.213, Yc), q(0.222, Yc + h * 0.55), q(0.228, Yc + h)], (t) => 0.0175 - 0.007 * t, 6), boule(q(0.229, Yc + h + 0.008), i % 2 ? 0.0125 : 0.0165)) }
  const couronneRoyale: F = union(0.003, anneau([0, Yc - 0.028, -0.004], 0.222, 0.21, 0.0085, 0.0095), anneau([0, Yc + 0.022, -0.004], 0.226, 0.214, 0.007, 0.0075), inter(0.003, (x, _y, z) => Math.abs(Math.hypot(x / 1.055, z + 0.004) - 0.21) - 0.0065, plan([0, 1, 0], Yc + 0.022), plan([0, -1, 0], -(Yc - 0.028))), ...Array.from({ length: 12 }, (_, i) => fleuron(i, 12)),
    ...[0, 1].flatMap((k) => [1, -1].map((s) => { const q = (r: number, y: number): P3 => (k ? [0, y, s * r - 0.004] : [s * r * 1.06, y, -0.004]); return boudin([q(0.22, Yc + 0.08), q(0.205, Yc + 0.155), q(0.12, Yc + 0.2), q(0.0, Yc + 0.182)], () => 0.0115, 16) })), boule([0, Yc + 0.215, -0.004], 0.0265))
  const royaleGemmes: F = union(0, ...Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return oeuf([Math.sin(a) * 0.232, Yc - 0.003, Math.cos(a) * 0.218 - 0.004], i % 2 ? [0.0105, 0.0105, 0.0105] : [0.0155, 0.0175, 0.0155]) }))
  const royaleVelours: F = inter(0.01, oeuf([0, Yc + 0.03, -0.004], [0.2, 0.135, 0.19]), plan([0, -1, 0], -(Yc - 0.02)))
  const col: F = (x, y, z) => union(0.02, tourner(anneau([0, 0.985, -0.006], 0.15, 0.138, 0.046, 0.042), [11, 0, 0], [0, 1, 0]), miroir(boudin([[0.1, 0.975, 0.125], [0.085, 0.9, 0.158], [0.082, 0.8, 0.168], [0.084, 0.72, 0.166]], (t) => 0.036 - 0.006 * t, 12)))(x, y, z) - 0.0045 * bruit(x * 42, y * 42, z * 42)
  const sceptre: F = union(0.003, baton([0, -0.19, 0], [0, 0.2, 0], 0.0105), ...[-0.18, -0.075, 0.075, 0.185].map((y) => anneau([0, y, 0], 0.0125, 0.0125, 0.0068)), miroir(boudin([[0.008, 0.2, 0], [0.04, 0.235, 0], [0.034, 0.285, 0], [0.004, 0.315, 0]], () => 0.0062, 12)), boudin([[0, 0.2, 0.008], [0, 0.235, 0.04], [0, 0.285, 0.034], [0, 0.315, 0.004]], () => 0.0062, 12), boudin([[0, 0.2, -0.008], [0, 0.235, -0.04], [0, 0.285, -0.034], [0, 0.315, -0.004]], () => 0.0062, 12))

  // --- Feu et énergie ---
  const couronneFeu: F = union(0.012, anneau([0, 1.562, -0.004], 0.222, 0.21, 0.017, 0.02), ...Array.from({ length: 15 }, (_, i) => { const a = (i / 15) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); return langue([s * 0.226, 1.555, c * 0.212 - 0.004], [0.25, 0.15, 0.2][i % 3]!, [0.047, 0.036, 0.042][i % 3]!, i * 1.9, [s * 0.16, 1, c * 0.16]) }))
  const boule2: F = union(0.02, oeuf([0, 0.055, 0], [0.052, 0.052, 0.052]), ...Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2; return langue([Math.sin(a) * 0.03, 0.06, Math.cos(a) * 0.03], i % 2 ? 0.15 : 0.1, 0.03, i * 1.7, [Math.sin(a) * 0.12, 1, Math.cos(a) * 0.12]) }))
  const cheveuxFeu: F = union(0.012, calotte(0.012, 1.5, 1.25), ...Array.from({ length: 34 }, (_, i) => {
    const a = (i * 137.508) % 360, h = 90 - Math.sqrt((i + 0.4) / 34) * 62, b = crane(a, h, -0.004), l = 0.16 + 0.07 * ((i * 5) % 4) / 3, s = Math.sin((a * Math.PI) / 180), c = Math.cos((a * Math.PI) / 180), k = Math.cos((h * Math.PI) / 180)
    return meche([b, [b[0] + s * k * 0.05, b[1] + l * 0.42, b[2] + c * k * 0.05 - 0.004], [b[0] + s * k * 0.045, b[1] + l * 0.78, b[2] + c * k * 0.04 - 0.018], [b[0] + s * k * 0.02, b[1] + l * 1.12, b[2] + c * k * 0.02 - 0.04]], 0.047, 0.55)
  }))

  // --- Gladiateur ---
  const bordG: F = (x, y, z) => BORD(1.462, 0.11)(x, y, z) + 0.075 * lisse(0.0, -0.18, z)
  const casqueG: F = union(0.004, coiffe(0.04, bordG, 0.02), inter(0.003, moins(0.002, gonfler(CRANE, 0.05), gonfler(CRANE, 0.034)), (x, y, z) => Math.abs(BORD(1.485, 0.11)(x, y, z)) - 0.015),
    inter(0.005, (x, y, z) => Math.max((Math.hypot(x / 0.345, (z - 0.01) / 0.36) - 1) * 0.32, Math.abs(y - (1.462 + 0.11 * z - 0.35 * x * x + 0.06 * lisse(0.24, 0.36, z))) * 0.9 - 0.0072), sous(gonfler(CRANE, 0.025)), plan([0, 0, -1], 0.12)),
    miroir(inter(0.004, moins(0.002, gonfler(CRANE, 0.044), gonfler(CRANE, 0.03)), (_x, y, z) => Math.hypot((z - 0.075) / 0.062, (y - 1.35) / 0.15) * 0.062 - 0.062, plan([0, 1, 0], 1.48), plan([-1, 0, 0], -0.12))),
    inter(0.003, (x) => Math.abs(x) - 0.017, gonfler(CRANE, 0.066), sous(gonfler(CRANE, 0.03)), plan([0, -1, 0], -1.5)))
  const crete: F = (x, y, z) => { const r = Math.hypot(y - 1.36, z + 0.005), a = Math.atan2(y - 1.36, z + 0.005); return Math.max(Math.abs(x) - 0.0165 - 0.017 * lisse(0.31, 0.43, r), r - 0.425 - 0.012 * Math.sin(a * 46), 0.302 - r, (0.62 - a) * 0.3 * (z > 0 ? 1 : 0), z < 0 && y < 1.44 ? 1.44 - y : -9) * 0.8 - 0.002 * bruit(x * 90, a * 40, r * 12) }

  // --- Samouraï ---
  const kabuto: F = union(0.004, coiffe(0.044, BORD(1.468, 0.1), 0.022), inter(0.003, gonfler(CRANE, 0.0505), (x, _y, z) => (Math.abs(Math.sin(Math.atan2(x, z) * 6)) * Math.hypot(x, z)) / 6 - 0.0048, sous(BORD(1.49, 0.1))), boule([0, 1.655, -0.005], 0.028),
    ...[0, 1, 2].map((i) => inter(0.003, (x, y, z) => { const r = Math.hypot(x, z * 1.02); return Math.abs(r - (0.292 + i * 0.03 + (1.45 - i * 0.047 - y) * 0.72)) * 0.8 - 0.0062 }, (_x, y, z) => y - (1.462 - i * 0.042) - 0.1 * z, (_x, y, z) => 1.404 - i * 0.044 + 0.1 * z - y, (x, _y, z) => (z - 0.1 + 0.18 * Math.abs(x)) * 0.8)),
    inter(0.005, (x, y, z) => Math.max((Math.hypot(x / 0.32, (z - 0.03) / 0.36) - 1) * 0.3, Math.abs(y - (1.47 + 0.1 * z - 0.3 * Math.max(0, z - 0.2))) * 0.9 - 0.0075), sous(gonfler(CRANE, 0.03)), plan([0, 0, -1], -0.1)))
  const lune: F = union(0.002, inter(0.003, (x, y) => (Math.hypot(x, y - 1.735) - 0.165) * 0.98, (x, y) => (0.142 - Math.hypot(x, y - 1.772)) * 0.98, (_x, y, z) => Math.abs(z - 0.292 + 0.3 * Math.max(0, y - 1.56)) - 0.0075), oeuf([0, 1.575, 0.291], [0.031, 0.031, 0.014]))

  // --- Champion et bijoux ---
  const avant = (x: number, y: number): P3 => devant(gonfler(BUSTE, 0.047), x, y, 0.0015)
  const etoile = (c: P3, R: number, e: number): F => inter(0.0015, (x, y) => { const a = Math.atan2(x - c[0], y - c[1]), k = (Math.PI * 2) / 5, t = Math.abs((((a % k) + k + k / 2) % k) - k / 2), r = Math.hypot(x - c[0], y - c[1]); return (r * Math.cos(t) + r * Math.sin(t) * 1.55 - R) * 0.55 }, (_x, _y, z) => Math.abs(z - c[2]) - e)
  const c0 = avant(0, 0.665), cote: P3 = [0.118, 0.665, avant(0.118, 0.665)[2]], plaqueC: F = union(0.0015, inter(0.003, (x, y) => (Math.hypot(x / 0.074, (y - 0.665) / 0.057) - 1) * 0.056, (_x, _y, z) => Math.abs(z - c0[2] - 0.004) - 0.0075), (x, y, z) => Math.hypot((Math.hypot(x / 0.068, (y - 0.665) / 0.051) - 1) * 0.052, z - c0[2] - 0.011) - 0.0052, etoile([0, 0.665, c0[2] + 0.013], 0.034, 0.005),
    ...Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return boule([Math.sin(a) * 0.056, 0.665 + Math.cos(a) * 0.041, c0[2] + 0.012], 0.0042) }),
    miroir(tourner(union(0.001, inter(0.003, (x, y) => Math.hypot(x - 0.118, y - 0.665) - 0.029, (_x, _y, z) => Math.abs(z - cote[2]) - 0.007), (x, y, z) => Math.hypot(Math.hypot(x - 0.118, y - 0.665) - 0.025, z - cote[2] - 0.007) - 0.004, boule([0.118, 0.665, cote[2] + 0.007], 0.0105)), [0, 38, 0], cote)))
  const maillon = (i: number, n: number): F => { const a = (i / n) * Math.PI * 2, x = Math.sin(a) * 0.106, y = 0.98 - 0.092 * lisse(-0.2, 1, Math.cos(a)); const q: P3 = Math.cos(a) > 0.02 ? devant(gonfler(BUSTE, 0.03), x, y, 0.004) : [x, y, Math.cos(a) * 0.098 + 0.008]; const f = (X: number, Y: number, Z: number) => Math.hypot(Math.hypot(X, Y) - 0.0105, Z) - 0.0056; const d = (a * 180) / Math.PI; return tourner(tourner((X, Y, Z) => f(X - q[0], Y - q[1], Z - q[2]), [i % 2 ? 26 : -26, 0, 0], q), [0, d, 0], q) }
  const chaineC: F = union(0.0012, ...Array.from({ length: 34 }, (_, i) => maillon(i, 34)))
  const m0 = devant(gonfler(BUSTE, 0.03), 0, 0.822, 0.006), pendu: F = union(0.0015, inter(0.002, (_x, y, z) => Math.hypot(y - m0[1], z - m0[2]) - 0.0078, (x) => Math.abs(x) - 0.05), ...[0.021, 0.034, 0.045].map((ou, i) => miroir(inter(0.0025, (_x, y, z) => Math.hypot(y - m0[1], (z - m0[2]) * 1.5) - [0.027, 0.0235, 0.0155][i]!, (x) => Math.abs(x - ou) - 0.0052))))
  const micro: F = union(0.003, baton([0, -0.11, 0], [0, 0.06, 0], 0.0125, 0.0185), anneau([0, 0.066, 0], 0.0215, 0.0215, 0.005), (x, y, z) => boule([0, 0.095, 0], 0.0325)(x, y, z) + 0.0011 * Math.sin(Math.atan2(x, z) * 22) * Math.sin(y * 420))

  // --- Pieds ---
  const plume = (a: P3, b: P3, r: number): F => { const f = baton(a, b, r, r * 0.45), n = (a[0] + b[0]) / 2; return (x, y, z) => Math.max(f(x, y, z), (Math.abs(x - n) - 0.0052) * 0.95) }
  const ailettes: F = miroir(union(0.0018, ...[0, 1, 2, 3].map((i) => plume([0.1605, 0.082 + i * 0.012, -0.012], [0.174, 0.118 + i * 0.031, -0.075 - 0.012 * (3 - i) + 0.004 * i * i], 0.0145 - i * 0.0011)), oeuf([0.1595, 0.085, 0.0], [0.0085, 0.017, 0.022])))

  const fourrure: F = union(0.02, haut({ e: 0.046, bas: 0.485, manche: POING - 0.008, r: [0.1, 0.086], plis: 0.004, col: [0.078, 1.05, 0.045] }), tourner(anneau([0, 1.0, -0.004], 0.112, 0.108, 0.036, 0.04), [13, 0, 0], [0, 1, 0]))
  const cristaux: F = union(0.002, anneau([0, 1.56, -0.004], 0.222, 0.21, 0.0095, 0.013), ...Array.from({ length: 13 }, (_, i) => {
    const a = ((i - 6) / 13) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), h = 0.07 + 0.15 * Math.max(0, c) ** 1.5 + (i % 2 ? 0 : 0.03), b: P3 = [s * 0.225, 1.55, c * 0.212 - 0.004], r = 0.0215
    const f: F = (x, y, z) => { const t = (y - b[1]) / h, X = x - b[0] - s * 0.1 * (y - b[1]), Z = z - b[2] - c * 0.1 * (y - b[1]), k = Math.PI / 3, an = Math.atan2(Z, X) + i, ri = Math.hypot(X, Z) * Math.cos((((an % k) + k) % k) - k / 2); return Math.max((ri - r * (t > 0.72 ? Math.max(0, (1 - t) / 0.28) : 0.86 + 0.19 * t)) * 0.8, y - b[1] - h, b[1] - 0.012 - y) }
    return f
  }))

  return {
    cuirasse: p(cuirasse, ...HAUT, 0.0108), epaulieres: p(lames(0.106), [-0.42, 0.74, -0.16], [0.42, 1.1, 0.16], 0.0092), 'epaulieres-pics': p(pics, [-0.42, 0.9, -0.16], [0.42, 1.2, 0.16], 0.0078), gantelets: tenu(gantelets, ...autour(0.16), 0.0066),
    'ailes-dragon': p(ailesDragon, [-0.64, 0.5, -0.36], [0.64, 1.26, -0.1], 0.0092, { os: 'torse', erreur: 0.0008 }), 'ailes-dragon-os': p(ossature, [-0.66, 0.5, -0.36], [0.66, 1.34, -0.09], 0.0086, { os: 'torse' }), 'cornes-dragon': tete(cornes, 0.0092, GRAND),
    'couronne-royale': tete(couronneRoyale, 0.0084, [[-0.3, 1.5, -0.3], [0.3, 1.86, 0.3]]), 'couronne-royale-gemmes': tete(royaleGemmes, 0.0056, [[-0.3, 1.54, -0.3], [0.3, 1.62, 0.3]]), 'couronne-royale-velours': tete(royaleVelours, 0.012, [[-0.3, 1.5, -0.3], [0.3, 1.8, 0.3]]),
    'cape-col': p(col, [-0.26, 0.62, -0.24], [0.26, 1.1, 0.26], 0.0105, { os: 'torse', erreur: 0.0009 }), sceptre: tenu(debout(sceptre), ...autour(0.4), 0.0072), 'sceptre-gemme': tenu(debout(oeuf([0, 0.258, 0], [0.027, 0.037, 0.027])), ...autour(0.4), 0.0062),
    'couronne-feu': tete(couronneFeu, 0.0092, GRAND), 'boule-feu': tenu(debout(boule2), ...autour(0.3), 0.0078), 'cheveux-feu': tete(cheveuxFeu, 0.0105, [[-0.42, 1.08, -0.42], [0.42, 1.98, 0.42]]),
    'casque-gladiateur': tete(casqueG, 0.0095, GRAND), 'casque-gladiateur-crete': tete(crete, 0.0092, GRAND, 0.0009), kabuto: tete(kabuto, 0.0095, GRAND), 'kabuto-lune': tete(lune, 0.0074, [[-0.22, 1.5, 0.1], [0.22, 1.95, 0.36]]),
    'ceinture-plaque': p(plaqueC, [-0.18, 0.59, 0.05], [0.18, 0.74, 0.24], 0.0052, { os: 'bassin' }), 'chaine-cubaine': p(chaineC, [-0.15, 0.85, -0.13], [0.15, 1.03, 0.22], 0.005, { os: 'torse' }), 'pendentif-haltere': p(union(0.001, pendu, boudin([[0, m0[1] + 0.008, m0[2]], [0, m0[1] + 0.04, m0[2] - 0.004], [0, m0[1] + 0.066, m0[2] - 0.006]], () => 0.0062, 6)), [-0.07, 0.77, 0.1], [0.07, 0.92, 0.26], 0.0048, { os: 'torse' }), micro: tenu(debout(micro), ...autour(0.24), 0.0062),
    ailettes: p(ailettes, [-0.22, 0.04, -0.17], [0.22, 0.26, 0.06], 0.0068), 'manteau-fourrure': p(fourrure, [-0.5, 0.42, -0.28], [0.5, 1.1, 0.28], 0.0115), evase: p(bas({ cuisse: 0.097, genou: 0.083, ourlet: 0.119, y: 0.03, plis: 0.003, passants: true }), [-0.27, -0.01, -0.2], [0.27, 0.72, 0.2], 0.0115),
    'couronne-glace': tete(cristaux, 0.0082, [[-0.32, 1.5, -0.32], [0.32, 1.86, 0.32]]),
  }
}
