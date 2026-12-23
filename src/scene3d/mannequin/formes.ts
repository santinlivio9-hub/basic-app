import { Vector3, type Matrix4 } from 'three'
import type { Chef } from '../../catalogue/chefs.ts'
import { v } from '../kit/piece.ts'
import { estTronc, SEMELLE, type Os, type OsCote, type OsTronc } from './squelette.ts'

/*
 * Le corps est une somme de volumes simples fondus ensemble (champ de distance).
 * Les muscles sont des volumes comme les autres : ils sculptent la peau et servent à la colorer.
 * Coordonnées d'une forme : (vers l'extérieur du corps, le long de l'os, vers l'avant), en mètres.
 */
type OsBase = OsTronc | OsCote
type Point = [os: OsBase, dehors: number, long: number, avant: number]
interface Forme {
  a: Point
  /** Second bout. Sans lui, la forme est un ellipsoïde de rayons `r`. */
  b?: Point
  r: [number, number, number] | [number, number]
  /** Rotation de l'ellipsoïde autour de l'axe avant puis de l'axe extérieur, en radians. */
  tourne?: [number, number]
  /** Rayon de fondu avec les voisins. */
  k?: number
  chef?: Chef
  /** Sépare d'un sillon deux volumes du même chef : les tablettes des abdominaux, les digitations du dentelé. */
  bloc?: number
  /** Inclinaison des fibres sur l'axe du muscle : positive, elles partent en V depuis la ligne médiane. */
  penne?: number
  /** Forme unique, sur l'axe du corps. */
  seul?: boolean
}

const FORMES: Forme[] = [
  // Tronc
  { a: ['bassin', 0, 0.035, 0], r: [0.148, 0.1, 0.092], seul: true, k: 0.04 },
  { a: ['bassin', 0, -0.03, 0.005], r: [0.12, 0.075, 0.08], seul: true, k: 0.04 },
  { a: ['lombaires', 0, 0.045, 0.012], r: [0.13, 0.14, 0.088], seul: true, k: 0.05 },
  { a: ['thorax', 0, 0.09, 0.004], r: [0.146, 0.17, 0.103], seul: true, k: 0.05 },
  { a: ['thorax', 0, 0.2, -0.008], r: [0.14, 0.07, 0.07], seul: true, k: 0.04 },
  // Tête et cou
  { a: ['cou', 0, -0.03, -0.004], b: ['tete', 0, 0.02, -0.004], r: [0.06, 0.053], seul: true, k: 0.03 },
  { a: ['tete', 0, 0.125, -0.004], r: [0.076, 0.098, 0.094], seul: true, k: 0.02 },
  { a: ['tete', 0, 0.062, 0.03], r: [0.056, 0.066, 0.062], seul: true, k: 0.03 },
  { a: ['tete', 0, 0.03, 0.055], r: [0.026, 0.024, 0.026], seul: true, k: 0.03 },
  { a: ['tete', 0, 0.112, 0.082], b: ['tete', 0, 0.074, 0.096], r: [0.0085, 0.0125], seul: true, k: 0.022 },
  // Arcades, pommettes et mâchoire : un visage lisible, sans traits.
  { a: ['tete', 0.012, 0.121, 0.08], b: ['tete', 0.05, 0.117, 0.06], r: [0.011, 0.01], k: 0.022 },
  { a: ['tete', 0.043, 0.08, 0.058], r: [0.02, 0.017, 0.018], k: 0.03 },
  { a: ['tete', 0, 0.047, 0.078], r: [0.022, 0.0075, 0.012], seul: true, k: 0.02 },
  { a: ['tete', 0.05, 0.06, 0.008], b: ['tete', 0.014, 0.02, 0.06], r: [0.02, 0.016], k: 0.03 },
  { a: ['tete', 0.077, 0.09, -0.005], r: [0.008, 0.026, 0.017], k: 0.008 },
  // Clavicules et muscles du cou
  { a: ['thorax', 0.022, 0.244, 0.05], b: ['clavicule', -0.02, 0.026, 0.018], r: [0.0085, 0.01], k: 0.018 },
  { chef: 'sterno', a: ['thorax', 0.014, 0.25, 0.046], b: ['tete', 0.05, 0.045, -0.02], r: [0.012, 0.016], k: 0.014 },
  // Bras
  { a: ['clavicule', -0.01, 0, 0], b: ['bras', 0, 0.02, 0], r: [0.048, 0.05], k: 0.03 },
  { a: ['bras', 0, 0.02, 0], b: ['bras', 0, 0.318, 0], r: [0.04, 0.033], k: 0.025 },
  { a: ['avantBras', 0, 0, 0], b: ['avantBras', 0, 0.262, 0], r: [0.032, 0.024], k: 0.03 },
  { a: ['avantBras', 0, 0.255, 0], b: ['main', 0, 0.012, 0], r: [0.025, 0.025], k: 0.012 },
  { a: ['avantBras', 0, 0, -0.024], r: [0.018, 0.026, 0.016], k: 0.02 },
  // Jambes
  { a: ['cuisse', 0.004, 0, 0], b: ['cuisse', -0.004, 0.43, -0.004], r: [0.074, 0.046], k: 0.03 },
  { a: ['tibia', 0, 0.004, 0.01], r: [0.041, 0.047, 0.038], k: 0.03 },
  { a: ['cuisse', 0, 0.33, 0.026], b: ['tibia', 0, 0.05, 0.022], r: [0.034, 0.024], k: 0.03 },
  { a: ['tibia', 0, 0.02, -0.002], b: ['tibia', 0, 0.425, -0.004], r: [0.046, 0.032], k: 0.02 },
  { a: ['tibia', 0.006, 0.06, 0.016], b: ['tibia', 0, 0.36, 0.006], r: [0.032, 0.024], k: 0.02 },
  { a: ['tibia', 0, 0.4, -0.006], b: ['pied', 0, 0.0, -0.02], r: [0.034, 0.038], k: 0.015 },

  // Pectoraux : trois faisceaux qui partent de la clavicule, du sternum et des côtes, et se rejoignent sur le bras.
  { chef: 'pec_haut', a: ['thorax', 0.026, 0.202, 0.064], b: ['bras', -0.004, 0.092, 0.022], r: [0.022, 0.017], k: 0.012 },
  { chef: 'pec_haut', a: ['thorax', 0.084, 0.176, 0.066], r: [0.023, 0.062, 0.028], tourne: [-1.72, -0.05], k: 0.012 },
  { chef: 'pec_milieu', a: ['thorax', 0.026, 0.158, 0.08], b: ['bras', -0.01, 0.086, 0.018], r: [0.024, 0.017], k: 0.01 },
  { chef: 'pec_milieu', a: ['thorax', 0.082, 0.143, 0.074], r: [0.026, 0.064, 0.031], tourne: [-1.5, 0], k: 0.01 },
  { chef: 'pec_bas', a: ['thorax', 0.032, 0.114, 0.082], b: ['bras', -0.014, 0.076, 0.014], r: [0.023, 0.017], k: 0.01 },
  { chef: 'pec_bas', a: ['thorax', 0.085, 0.108, 0.069], r: [0.024, 0.06, 0.031], tourne: [-1.2, 0], k: 0.01 },
  // Dos
  { chef: 'grand_dorsal', a: ['thorax', 0.098, 0.04, -0.05], r: [0.062, 0.14, 0.045], tourne: [-0.2, 0], k: 0.018 },
  { chef: 'grand_dorsal', a: ['lombaires', 0.04, 0.06, -0.06], b: ['thorax', 0.1, 0.05, -0.05], r: [0.024, 0.042], k: 0.022 },
  { chef: 'grand_dorsal', a: ['thorax', 0.128, 0.08, -0.05], b: ['bras', -0.018, 0.08, -0.008], r: [0.036, 0.018], k: 0.018 },
  { chef: 'grand_rond', a: ['thorax', 0.108, 0.112, -0.078], b: ['bras', -0.012, 0.06, -0.018], r: [0.026, 0.019], k: 0.018 },
  { chef: 'infra_epineux', a: ['thorax', 0.086, 0.152, -0.083], b: ['clavicule', -0.012, -0.012, -0.034], r: [0.031, 0.018], k: 0.02 },
  { chef: 'rhomboides', a: ['thorax', 0.05, 0.128, -0.086], b: ['thorax', 0.076, 0.1, -0.082], r: [0.022, 0.022], k: 0.02 },
  { chef: 'trap_haut', a: ['cou', 0.012, 0.035, -0.03], b: ['clavicule', -0.03, 0.03, -0.018], r: [0.031, 0.023], k: 0.024 },
  { chef: 'trap_haut', a: ['tete', 0.014, 0.05, -0.066], b: ['cou', 0.016, 0.02, -0.034], r: [0.016, 0.026], k: 0.02 },
  { chef: 'trap_milieu', a: ['thorax', 0.012, 0.205, -0.076], b: ['clavicule', -0.03, 0.014, -0.034], r: [0.028, 0.019], k: 0.02 },
  { chef: 'trap_bas', a: ['thorax', 0.01, 0.0, -0.09], b: ['thorax', 0.05, 0.172, -0.086], r: [0.011, 0.026], k: 0.016 },
  { chef: 'trap_bas', a: ['thorax', 0.009, 0.05, -0.09], b: ['thorax', 0.014, 0.165, -0.088], r: [0.013, 0.022], k: 0.016 },
  { chef: 'lombaires', a: ['bassin', 0.034, 0.05, -0.072], b: ['thorax', 0.034, 0.0, -0.082], r: [0.028, 0.026], k: 0.016 },
  // Ventre
  { chef: 'abdos_bas', bloc: 1, a: ['lombaires', 0.034, -0.014, 0.083], b: ['bassin', 0.015, -0.01, 0.083], r: [0.029, 0.015], k: 0.008 },
  { chef: 'abdos_bas', bloc: 2, a: ['lombaires', 0.034, 0.03, 0.081], r: [0.032, 0.03, 0.023], k: 0.007 },
  { chef: 'abdos_haut', bloc: 1, a: ['lombaires', 0.034, 0.083, 0.083], r: [0.033, 0.03, 0.023], k: 0.007 },
  { chef: 'abdos_haut', bloc: 2, a: ['lombaires', 0.034, 0.136, 0.082], r: [0.034, 0.031, 0.022], k: 0.007 },
  { chef: 'obliques', a: ['lombaires', 0.1, 0.04, 0.03], r: [0.036, 0.108, 0.06], tourne: [0.12, 0], penne: 0.5, k: 0.014 },
  // Dentelés : quatre digitations sur les côtes.
  ...[0, 1, 2, 3].map((i): Forme => ({ chef: 'dentele', bloc: i, a: ['thorax', 0.104 - i * 0.004, 0.084 - i * 0.027, 0.058], b: ['thorax', 0.138 - i * 0.003, 0.1 - i * 0.027, 0.01], r: [0.0105, 0.0135], k: 0.007 })),
  // Hanches
  { chef: 'grand_fessier', a: ['bassin', 0.072, -0.016, -0.062], r: [0.076, 0.082, 0.062], tourne: [0.6, 0], k: 0.016 },
  { chef: 'grand_fessier', a: ['bassin', 0.084, -0.012, -0.05], b: ['cuisse', 0.032, 0.09, -0.024], r: [0.06, 0.046], k: 0.022 },
  { chef: 'moyen_fessier', a: ['bassin', 0.09, 0.066, -0.02], b: ['cuisse', 0.05, 0.0, -0.004], r: [0.04, 0.024], k: 0.016 },
  { chef: 'tenseur', a: ['bassin', 0.108, 0.05, 0.034], b: ['cuisse', 0.05, 0.075, 0.03], r: [0.024, 0.018], k: 0.014 },

  // Épaule et bras
  { chef: 'epaules_avant', a: ['clavicule', -0.016, 0.014, 0.034], b: ['bras', 0.014, 0.12, 0.018], r: [0.031, 0.019], k: 0.01 },
  { chef: 'epaules_cote', a: ['clavicule', 0.018, 0.014, 0], b: ['bras', 0.026, 0.128, 0], r: [0.037, 0.018], k: 0.01 },
  { chef: 'epaules_arriere', a: ['clavicule', -0.012, 0.008, -0.034], b: ['bras', 0.014, 0.12, -0.02], r: [0.032, 0.018], k: 0.01 },
  { chef: 'biceps_long', a: ['bras', 0.011, 0.182, 0.024], r: [0.021, 0.094, 0.029], k: 0.008 },
  { chef: 'biceps_court', a: ['bras', -0.015, 0.188, 0.023], r: [0.02, 0.09, 0.028], k: 0.008 },
  { chef: 'brachial', a: ['bras', 0.025, 0.235, 0.003], r: [0.016, 0.075, 0.02], k: 0.01 },
  { chef: 'triceps_lateral', a: ['bras', 0.021, 0.15, -0.021], r: [0.022, 0.092, 0.028], tourne: [0.08, 0], k: 0.008 },
  { chef: 'triceps_long', a: ['bras', -0.013, 0.145, -0.026], r: [0.024, 0.108, 0.03], k: 0.008 },
  { chef: 'triceps_medial', a: ['bras', -0.018, 0.255, -0.014], r: [0.018, 0.05, 0.02], k: 0.01 },
  // Tendon du triceps
  { a: ['bras', 0.002, 0.2, -0.036], b: ['bras', 0, 0.3, -0.026], r: [0.011, 0.012], k: 0.012 },
  { chef: 'brachio_radial', a: ['bras', 0.026, 0.262, 0.012], b: ['avantBras', 0.022, 0.16, 0.014], r: [0.015, 0.0125], k: 0.012 },
  { chef: 'flechisseurs', a: ['avantBras', -0.01, 0.08, 0.014], r: [0.028, 0.092, 0.025], k: 0.01 },
  { chef: 'extenseurs', a: ['avantBras', 0.014, 0.085, -0.01], r: [0.03, 0.092, 0.026], k: 0.01 },

  // Cuisse
  { chef: 'vaste_externe', a: ['cuisse', 0.038, 0.24, 0.022], r: [0.041, 0.152, 0.046], penne: 0.35, k: 0.01 },
  { chef: 'droit_femoral', a: ['cuisse', 0.004, 0.205, 0.05], r: [0.032, 0.162, 0.035], penne: 0.45, k: 0.01 },
  { chef: 'vaste_interne', a: ['cuisse', -0.028, 0.312, 0.028], r: [0.032, 0.09, 0.035], tourne: [0.12, 0], penne: 0.45, k: 0.01 },
  { chef: 'couturier', a: ['cuisse', 0.034, 0.0, 0.054], b: ['cuisse', -0.03, 0.17, 0.042], r: [0.013, 0.012], k: 0.008 },
  { chef: 'couturier', a: ['cuisse', -0.03, 0.17, 0.042], b: ['cuisse', -0.05, 0.36, -0.002], r: [0.012, 0.01], k: 0.008 },
  { chef: 'biceps_femoral', a: ['cuisse', 0.022, 0.24, -0.034], r: [0.038, 0.162, 0.038], tourne: [-0.05, 0], penne: 0.25, k: 0.01 },
  { chef: 'semi_tendineux', a: ['cuisse', -0.02, 0.235, -0.034], r: [0.035, 0.162, 0.0345], k: 0.01 },
  { chef: 'adducteurs', a: ['cuisse', -0.034, 0.12, -0.002], r: [0.043, 0.13, 0.055], tourne: [-0.12, 0], k: 0.016 },

  // Jambe
  { chef: 'jumeau_externe', a: ['tibia', 0.02, 0.118, -0.031], r: [0.034, 0.096, 0.035], penne: 0.3, k: 0.008 },
  { chef: 'jumeau_interne', a: ['tibia', -0.02, 0.13, -0.029], r: [0.035, 0.106, 0.036], penne: 0.3, k: 0.008 },
  { chef: 'soleaire', a: ['tibia', 0.001, 0.21, -0.016], r: [0.043, 0.125, 0.029], k: 0.01 },
  { chef: 'tibial', a: ['tibia', 0.02, 0.05, 0.02], b: ['tibia', 0.004, 0.33, 0.014], r: [0.021, 0.0115], k: 0.01 },
  { chef: 'fibulaires', a: ['tibia', 0.034, 0.06, 0.0], b: ['tibia', 0.024, 0.34, -0.006], r: [0.015, 0.0095], k: 0.01 },
  // Tendon d'Achille
  { a: ['tibia', 0, 0.26, -0.026], b: ['tibia', 0, 0.41, -0.034], r: [0.017, 0.012], k: 0.02 },
]

/** Poing fermé sur une poignée de 16 mm de rayon. Même convention, le pouce est vers l'extérieur. */
const MAIN: Forme[] = [
  { a: ['main', 0, 0.045, -0.002], r: [0.043, 0.056, 0.019], k: 0.014 },
  { a: ['main', 0, 0.008, 0], r: [0.029, 0.03, 0.022], k: 0.014 },
  { a: ['main', 0.026, 0.03, 0.012], r: [0.018, 0.032, 0.017], k: 0.012 },
  ...[-0.031, -0.0105, 0.0105, 0.031].flatMap((x, i): Forme[] => {
    const r = i === 0 ? 0.0092 : 0.0105
    const pts: [number, number][] = [[0.088, -0.003], [0.108, 0.018], [0.104, 0.044], [0.082, 0.057], [0.062, 0.05]]
    return pts.slice(1).map(([y, z], j) => ({ a: ['main', x, ...pts[j]!], b: ['main', x, y, z], r: [r, r], k: 0.004 }) as Forme)
  }),
  { a: ['main', 0.036, 0.034, 0.016], b: ['main', 0.036, 0.062, 0.05], r: [0.0125, 0.011], k: 0.008 },
  { a: ['main', 0.036, 0.062, 0.05], b: ['main', 0.018, 0.084, 0.068], r: [0.011, 0.0095], k: 0.004 },
]

/** Chaussure, semelle plate à 78 mm sous la cheville. */
const PIED: Forme[] = [
  { a: ['pied', 0, 0.0, -0.005], b: ['pied', 0, -0.012, -0.045], r: [0.039, 0.04], k: 0.02 },
  { a: ['pied', 0, -0.018, -0.048], b: ['pied', 0.004, 0.13, -0.058], r: [0.037, 0.04], k: 0.02 },
  { a: ['pied', 0, 0.02, -0.02], b: ['pied', 0.002, 0.12, -0.055], r: [0.036, 0.034], k: 0.02 },
  { a: ['pied', 0.002, 0.15, -0.062], r: [0.046, 0.05, 0.026], k: 0.016 },
  // Semelle débordante, contrefort et languette
  { a: ['pied', 0, -0.03, -0.074], b: ['pied', 0.003, 0.15, -0.074], r: [0.041, 0.0475], k: 0.004 },
  { a: ['pied', 0, -0.045, -0.02], b: ['pied', 0, -0.05, -0.05], r: [0.018, 0.02], k: 0.012 },
  { a: ['pied', 0, 0.035, 0.012], b: ['pied', 0, 0.085, -0.022], r: [0.02, 0.022], k: 0.012 },
]

/** Une forme placée dans l'espace, prête à être évaluée. */
export interface Volume {
  type: 'capsule' | 'ellipsoide'
  a: Vector3
  b: Vector3
  /** Capsule : rayons aux deux bouts. Ellipsoïde : trois rayons. */
  r: number[]
  /** Ellipsoïde : axes du repère, en ligne. */
  axes: number[]
  k: number
  chef: Chef | null
  bloc: number
  penne: number
  cote: 1 | -1
  /** Direction qui regarde vers l'extérieur du corps : le départ des fibres autour de l'axe. */
  repere: Vector3
  osA: Os
  osB: Os
  /** Plan de coupe : rien ne dépasse du côté de la normale. Donne une semelle plate. */
  coupe?: { n: Vector3; d: number }
  min: Vector3
  max: Vector3
}

function placer(os: Record<Os, Matrix4>, p: Point, cote: 1 | -1): { q: Vector3; os: Os; M: Matrix4; s: number } {
  const tronc = estTronc(p[0])
  const nom = (tronc ? p[0] : `${p[0]}${cote > 0 ? 'G' : 'D'}`) as Os
  // Sur les membres, X pointe vers l'intérieur à gauche et vers l'extérieur à droite. La clavicule garde le repère du tronc.
  const s = tronc || p[0] === 'clavicule' ? cote : -cote
  return { q: v(p[1] * s, p[2], p[3]).applyMatrix4(os[nom]), os: nom, M: os[nom], s }
}

function volume(os: Record<Os, Matrix4>, f: Forme, cote: 1 | -1): Volume {
  const A = placer(os, f.a, cote)
  const commun = { k: f.k ?? 0.02, chef: f.chef ?? null, bloc: f.bloc ?? 0, penne: f.penne ?? 0, cote, repere: new Vector3(A.M.elements[8], A.M.elements[9], A.M.elements[10]) }
  if (f.b) {
    const B = placer(os, f.b, cote)
    const m = Math.max(f.r[0], f.r[1])
    return { ...commun, type: 'capsule', a: A.q, b: B.q, r: [...f.r], axes: [], osA: A.os, osB: B.os, min: A.q.clone().min(B.q).subScalar(m), max: A.q.clone().max(B.q).addScalar(m) }
  }
  const X = v(0, 0, 0), Y = v(0, 0, 0), Z = v(0, 0, 0)
  A.M.extractBasis(X, Y, Z)
  if (f.tourne) {
    const [rz, rx] = f.tourne
    X.applyAxisAngle(Z, rz * A.s); Y.applyAxisAngle(Z, rz * A.s)
    Y.applyAxisAngle(X, rx); Z.applyAxisAngle(X, rx)
  }
  const m = Math.max(...f.r)
  return { ...commun, type: 'ellipsoide', a: A.q, b: A.q, r: [...f.r], axes: [...X, ...Y, ...Z], osA: A.os, osB: A.os, min: A.q.clone().subScalar(m), max: A.q.clone().addScalar(m) }
}

const placerTout = (os: Record<Os, Matrix4>, l: Forme[]) => l.flatMap((f) => (f.seul ? [volume(os, f, 1)] : [volume(os, f, 1), volume(os, f, -1)]))
export const volumesCorps = (os: Record<Os, Matrix4>) => placerTout(os, FORMES)
export const volumesMain = (os: Record<Os, Matrix4>) => MAIN.map((f) => volume(os, f, 1))
function chausser(os: Record<Os, Matrix4>, cote: 1 | -1): Volume[] {
  const M = os[cote > 0 ? 'piedG' : 'piedD']
  const n = v(M.elements[8]!, M.elements[9]!, M.elements[10]!).negate()
  const coupe = { n, d: n.dot(v(0, 0, -SEMELLE).applyMatrix4(M)) }
  return PIED.map((f) => ({ ...volume(os, f, cote), coupe }))
}
export const volumesPied = (os: Record<Os, Matrix4>) => chausser(os, 1)
export const volumesPieds = (os: Record<Os, Matrix4>) => [...chausser(os, 1), ...chausser(os, -1)]

/** `Math.hypot` est cinq fois plus lent, et cette fonction tourne des centaines de milliers de fois par machine. */
const norme = (x: number, y: number, z: number) => Math.sqrt(x * x + y * y + z * z)

/** Distance signée d'un point à un volume : négative dedans. */
export function distance(w: Volume, x: number, y: number, z: number): number {
  const px = x - w.a.x, py = y - w.a.y, pz = z - w.a.z
  if (w.type === 'capsule') {
    const bx = w.b.x - w.a.x, by = w.b.y - w.a.y, bz = w.b.z - w.a.z
    const h = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)))
    return norme(px - bx * h, py - by * h, pz - bz * h) - (w.r[0]! + (w.r[1]! - w.r[0]!) * h)
  }
  const e = w.axes, r = w.r
  const u = (px * e[0]! + py * e[1]! + pz * e[2]!) / r[0]!
  const s = (px * e[3]! + py * e[4]! + pz * e[5]!) / r[1]!
  const t = (px * e[6]! + py * e[7]! + pz * e[8]!) / r[2]!
  const k0 = norme(u, s, t)
  if (k0 < 1e-6) return -Math.min(r[0]!, r[1]!, r[2]!)
  return (k0 * (k0 - 1)) / norme(u / r[0]!, s / r[1]!, t / r[2]!)
}

/** Union douce de deux distances. */
export function fondre(a: number, b: number, k: number): number {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.min(a, b) - h * h * k * 0.25
}

/** Retire ce qui dépasse d'un plan de coupe, une fois les volumes fondus. */
export const couper = (c: NonNullable<Volume['coupe']>, d: number, x: number, y: number, z: number) => Math.max(d, c.n.x * x + c.n.y * y + c.n.z * z - c.d)

/** Distance signée au corps entier dans la pose des volumes donnés. Sert aux contrôles de contact. */
export function distanceCorps(l: Volume[], x: number, y: number, z: number): number {
  let d = 1, pied = 1
  l.forEach((w, i) => {
    if (w.coupe && w.coupe !== l[i - 1]?.coupe) pied = 1
    if (x < w.min.x - 0.1 || x > w.max.x + 0.1 || y < w.min.y - 0.1 || y > w.max.y + 0.1 || z < w.min.z - 0.1 || z > w.max.z + 0.1) return
    const e = distance(w, x, y, z)
    if (!w.coupe) return void (d = fondre(d, e, w.k))
    pied = fondre(pied, e, w.k)
    d = Math.min(d, couper(w.coupe, pied, x, y, z))
  })
  return d
}
