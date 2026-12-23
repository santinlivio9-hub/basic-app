import { AXE_BRAS, COUDE, EPAULE, L_AVANT, L_BRAS, POIGNET, type V3 } from '../os.ts'
import { anneau, baton, boudin, boule, bruit, deplacer, fondre, gonfler, inter, miroir, moins, oeuf, plan, tourner, union, type F, type P3 } from './sdf.ts'

export type Rgb = [number, number, number]
export type Couleur = (x: number, y: number, z: number, n: P3) => Rgb
export const rgb = (h: string): Rgb => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as Rgb
export const mele = (a: Rgb, b: Rgb, t: number): Rgb => { const u = Math.min(1, Math.max(0, t)); return [0, 1, 2].map((i) => a[i]! + (b[i]! - a[i]!) * u) as Rgb }
export const lisse = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }

/** Point le long du bras, à `d` mètres de l'épaule. */
export const surBras = (d: number, avant = 0): V3 => [EPAULE[0] + AXE_BRAS[0] * d, EPAULE[1] + AXE_BRAS[1] * d, EPAULE[2] + avant]
/** Distance parcourue le long du bras. */
export const auBras = (x: number, y: number) => (Math.abs(x) - EPAULE[0]) * AXE_BRAS[0] + (y - EPAULE[1]) * AXE_BRAS[1]

const buste: F = union(0.05,
  oeuf([0, 0.85, 0], [0.175, 0.13, 0.115]),
  oeuf([0, 0.72, 0.004], [0.142, 0.13, 0.102]),
  oeuf([0, 0.6, 0], [0.152, 0.09, 0.115]),
  miroir(oeuf([0.075, 0.872, 0.07], [0.078, 0.052, 0.045])),
  miroir(boule([0.17, 0.918, -0.005], 0.062)),
  miroir(baton([0.04, 0.985, -0.02], [0.15, 0.94, -0.01], 0.045, 0.045)),
)
const bras: F = miroir(union(0.025,
  baton(surBras(0), surBras(L_BRAS), 0.06, 0.047),
  oeuf(surBras(0.085, 0.014), [0.05, 0.062, 0.045]),
  oeuf(surBras(0.09, -0.018), [0.045, 0.06, 0.04]),
  baton(surBras(L_BRAS), surBras(L_BRAS + 0.05), 0.047, 0.047),
  baton(surBras(L_BRAS + 0.05), surBras(L_BRAS + L_AVANT + 0.004), 0.047, 0.032),
))
const jambe: F = miroir(union(0.03,
  baton([0.088, 0.55, 0], [0.1, 0.31, 0.005], 0.09, 0.058),
  baton([0.1, 0.31, 0.005], [0.105, 0.09, -0.005], 0.056, 0.04),
  oeuf([0.103, 0.24, -0.018], [0.05, 0.075, 0.045]),
))
const pied: F = miroir(union(0.03, baton([0.105, 0.07, -0.01], [0.105, 0.045, -0.015], 0.045, 0.042), oeuf([0.115, 0.036, 0.055], [0.052, 0.036, 0.085])))
const cou: F = baton([0, 0.95, -0.012], [0, 1.09, -0.005], 0.07, 0.066)

/** Corps nu, sans tête ni mains. */
export const CORPS: F = union(0.045, buste, bras, jambe, moins(0.01, pied, plan([0, 1, 0], 0.004)), cou)
export const BUSTE = buste, BRAS = bras, JAMBE = jambe, COU = cou

/** Crâne commun : chapeaux, lunettes et coiffures vont aux deux têtes. */
export const CRANE_C: V3 = [0, 1.36, -0.005]
export const CRANE_R: V3 = [0.262, 0.25, 0.246]
export const CRANE: F = oeuf(CRANE_C, CRANE_R)
export const OEIL: V3 = [0.1, 1.335, 0.168]

const orbites = (r: number, y = 1) => miroir(oeuf(OEIL, [r, r * y, r]))

/** Tête de Livio : ovale, mâchoire nette, nez court, oreilles d'humain. */
export const TETE_LIVIO: F = union(0.012,
  moins(0.02, union(0.05,
    CRANE,
    oeuf([0, 1.245, 0.012], [0.218, 0.17, 0.205]),
    oeuf([0, 1.15, 0.075], [0.1, 0.062, 0.098]),
    miroir(oeuf([0.12, 1.225, 0.1], [0.085, 0.075, 0.09])),
  ), orbites(0.07, 0.86)),
  union(0.02, oeuf([0, 1.262, 0.232], [0.034, 0.028, 0.034]), baton([0, 1.27, 0.225], [0, 1.33, 0.2], 0.019, 0.014)),
  miroir(moins(0.012, tourner(oeuf([0.268, 1.295, -0.02], [0.026, 0.062, 0.045]), [0, 18, -8], [0.268, 1.295, -0.02]), oeuf([0.3, 1.3, 0.002], [0.022, 0.036, 0.022]))),
)
/** Oreilles de souris : deux coupelles rondes. */
const oreilleRato: F = tourner(moins(0.014, oeuf([0.275, 1.6, -0.03], [0.155, 0.158, 0.034]), oeuf([0.275, 1.6, 0.05], [0.125, 0.128, 0.066])), [-4, 20, -6], [0.275, 1.6, -0.03])
export const TETE_RATO: F = union(0.018,
  moins(0.02, union(0.06,
    CRANE,
    oeuf([0, 1.235, 0.01], [0.272, 0.17, 0.228]),
    oeuf([0, 1.232, 0.17], [0.125, 0.072, 0.1]),
  ), orbites(0.074)),
  miroir(oreilleRato),
)
export const NEZ_RATO: F = union(0.02, oeuf([0, 1.288, 0.272], [0.04, 0.032, 0.03]))
export const DENTS_RATO: F = miroir(gonfler(inter(0.004, oeuf([0.017, 1.158, 0.247], [0.028, 0.05, 0.02]), plan([1, 0, 0], 0.031), plan([-1, 0, 0], -0.004), plan([0, 1, 0], 1.185), plan([0, -1, 0], -1.128)), 0.0025))
export const QUEUE: F = boudin([[0, 0.56, -0.1], [0.02, 0.42, -0.2], [0.1, 0.24, -0.26], [0.22, 0.16, -0.27], [0.33, 0.22, -0.25], [0.37, 0.33, -0.24]], (t) => 0.021 - 0.013 * t, 26)
export const MOUSTACHES: F = miroir(union(0, ...([[0.012, 0.03, 0.05], [0, -0.004, 0.052], [-0.012, -0.04, 0.045]] as const).map(([dy, bout, z]) =>
  boudin([[0.1, 1.235 + dy, 0.232], [0.2, 1.245 + dy + bout * 0.6, 0.232], [0.32, 1.232 + dy + bout * 1.5, 0.15 + z]], (t) => 0.0036 - 0.0014 * t, 8))))

// Mains. Repère local : paume vers -X pour la gauche, doigts vers -Y, pouce vers +Z, puis pose au bout du bras.
const doigts = (plis: [number, number], ecart = 0): F[] => [0, 1, 2, 3].map((i) => {
  const z = 0.0275 - i * 0.0185, l = [0.05, 0.056, 0.052, 0.042][i]!, r = [0.0122, 0.0126, 0.0122, 0.0112][i]!
  const [a, b] = plis.map((v) => (v * Math.PI) / 180) as [number, number]
  const dz = (1.5 - i) * ecart
  const p0: P3 = [0, -0.055, z]
  const p1: P3 = [-Math.sin(a) * l * 0.55, p0[1] - Math.cos(a) * l * 0.55, z + dz * 0.5]
  const p2: P3 = [p1[0] - Math.sin(a + b) * l * 0.5, p1[1] - Math.cos(a + b) * l * 0.5, z + dz]
  return union(0.004, baton(p0, p1, r * 1.05, r), baton(p1, p2, r, r * 0.92))
})
const pouce = (p: P3[]): F => boudin(p, (t) => 0.0145 - 0.002 * t, 6)
const paume = union(0.014, oeuf([0, -0.034, 0], [0.019, 0.037, 0.038]), baton([0, -0.012, 0], [0, 0.012, 0], 0.027, 0.03))
const main = (plis: [number, number], pc: P3[], ecart = 0): F => union(0.007, paume, ...doigts(plis, ecart), pouce(pc))
export const MAINS: Record<string, F> = {
  repos: main([22, 34], [[-0.004, -0.018, 0.026], [-0.012, -0.04, 0.046], [-0.018, -0.063, 0.05]], 0.004),
  poing: main([88, 100], [[-0.006, -0.02, 0.028], [-0.026, -0.044, 0.042], [-0.047, -0.056, 0.022]]),
  pouce: main([88, 100], [[-0.006, -0.02, 0.028], [-0.012, -0.03, 0.055], [-0.006, -0.028, 0.092]]),
  plate: main([3, 4], [[-0.004, -0.018, 0.026], [-0.008, -0.044, 0.042], [-0.01, -0.068, 0.043]]),
  ouverte: main([8, 14], [[-0.004, -0.018, 0.026], [-0.01, -0.03, 0.054], [-0.012, -0.044, 0.076]], 0.02),
}
/** Pose la main gauche au bout du bras écarté de 40°. */
export const auPoignet = (f: F): F => tourner(deplacer(f, POIGNET), [0, 0, 40], POIGNET)

export { anneau, boule, bruit, COUDE, deplacer, fondre, gonfler, inter, miroir, moins, POIGNET, tourner, union }
