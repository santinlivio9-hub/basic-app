import type { V3 } from './os.ts'

/** Bras : poignet et coude visés (repère du buste au repos, côté du personnage), direction des doigts et de la paume. */
export interface Bras { p: V3; c: V3; d: V3; n: V3; main: 'repos' | 'poing' | 'pouce' | 'plate' | 'ouverte' }
export interface Pose { G: Bras; D: Bras; tete?: V3; buste?: V3 }
const g = (b: Bras): Bras => { const m = (v: V3): V3 => [-v[0], v[1], v[2]]; return { p: m(b.p), c: m(b.c), d: m(b.d), n: m(b.n), main: b.main } }

// Écrits pour le bras gauche (X positif), puis retournés pour le droit.
const LONG: Bras = { p: [0.283, 0.636, 0.045], c: [0.36, 0.78, -0.12], d: [0.02, -1, 0.14], n: [-1, 0, 0], main: 'repos' }
const HANCHE: Bras = { p: [0.222, 0.688, 0.055], c: [0.5, 0.8, -0.1], d: [-0.62, -0.5, 0.42], n: [-0.45, 0.1, -0.88], main: 'repos' }
const POUCE: Bras = { p: [0.245, 0.885, 0.235], c: [0.42, 0.7, 0], d: [-0.12, 0.15, 1], n: [-1, 0, 0], main: 'pouce' }
const SALUT: Bras = { p: [0.31, 1.27, 0.19], c: [0.6, 1.1, 0.02], d: [-0.62, 0.76, 0.12], n: [0.1, 0, 1], main: 'plate' }
const COUCOU: Bras = { p: [0.405, 1.13, 0.1], c: [0.52, 0.86, -0.02], d: [0.14, 1, 0.05], n: [0, 0, 1], main: 'ouverte' }
const BICEPS: Bras = { p: [0.335, 1.095, 0.06], c: [0.56, 0.96, 0], d: [-0.3, 1, 0.1], n: [-0.95, -0.25, 0], main: 'poing' }
const EXPLIQUE: Bras = { p: [0.36, 0.835, 0.185], c: [0.42, 0.68, -0.1], d: [0.5, 0.2, 0.85], n: [-0.1, 1, -0.15], main: 'ouverte' }
const MENTON: Bras = { p: [0.115, 1.03, 0.255], c: [0.33, 0.74, 0.14], d: [-0.35, 0.85, -0.12], n: [-0.2, 0.1, -1], main: 'poing' }
const TRAVERS: Bras = { p: [-0.02, 0.805, 0.185], c: [0.34, 0.74, 0.1], d: [-1, 0.05, 0.05], n: [0, 0.1, -1], main: 'repos' }
const GARDE: Bras = { p: [0.15, 1.02, 0.275], c: [0.32, 0.76, 0.1], d: [-0.1, 0.9, 0.35], n: [-0.8, 0, -0.4], main: 'poing' }
const LEVE: Bras = { p: [0.36, 1.2, 0.05], c: [0.55, 1.0, 0], d: [0.1, 1, 0], n: [-0.2, 0, 1], main: 'poing' }
const BASCULE: Bras = { p: [0.27, 0.66, 0.1], c: [0.32, 0.78, -0.1], d: [0, -0.9, 0.5], n: [0.1, 0.5, 0.86], main: 'poing' }
const TIENT: Bras = { p: [0.285, 0.83, 0.2], c: [0.4, 0.72, -0.08], d: [0, 0.12, 1], n: [-1, 0, 0], main: 'poing' }
const HAUTCURL: Bras = { p: [0.245, 0.985, 0.18], c: [0.3, 0.76, -0.02], d: [-0.05, 1, 0.1], n: [0, 0.1, -1], main: 'poing' }
const DIRECT: Bras = { p: [0.13, 0.97, 0.37], c: [0.42, 0.86, 0.12], d: [-0.06, 0.02, 1], n: [-0.2, -1, 0], main: 'poing' }
const CIEL: Bras = { p: [0.42, 1.2, 0.09], c: [0.42, 0.95, -0.05], d: [0.55, 1, 0.1], n: [0, 0, 1], main: 'plate' }
const TENDU: Bras = { p: [0.53, 1.07, 0.02], c: [0.42, 0.86, -0.1], d: [1, 0.45, 0], n: [0, 0, 1], main: 'plate' }
const VISAGE: Bras = { p: [-0.03, 1.1, 0.33], c: [0.5, 1.02, 0.3], d: [-1, 0.45, -0.05], n: [0, 0, -1], main: 'poing' }
const CROISE: Bras = { p: [-0.03, 0.83, 0.2], c: [0.4, 0.74, 0.12], d: [-1, 0.12, 0.02], n: [0, 0.1, -1], main: 'repos' }

export const POSES = {
  repos: { G: LONG, D: g(LONG) },
  hanches: { G: HANCHE, D: g(HANCHE), buste: [-3, 0, 0] },
  pouce: { G: HANCHE, D: g(POUCE), tete: [0, 0, -5] },
  salut: { G: LONG, D: g(SALUT), buste: [-3, 0, 0], tete: [-3, 0, 0] },
  coucou: { G: LONG, D: g(COUCOU), tete: [0, 0, -6] },
  biceps: { G: BICEPS, D: g(BICEPS), buste: [-4, 0, 0] },
  explique: { G: LONG, D: g(EXPLIQUE), tete: [0, 0, -4] },
  hausse: { G: EXPLIQUE, D: g(EXPLIQUE), tete: [0, 0, 8] },
  reflechit: { G: TRAVERS, D: g(MENTON), tete: [2, -8, 5] },
  garde: { G: GARDE, D: g({ ...GARDE, p: [0.19, 0.98, 0.21] }), buste: [5, 12, 0] },
  victoire: { G: LEVE, D: g(LEVE), buste: [-5, 0, 0], tete: [-6, 0, 0] },
  dort: { G: LONG, D: g(LONG), buste: [5, 0, 0], tete: [16, 0, 9] },
  tient: { G: LONG, D: g(TIENT) },
  curlBas: { G: LONG, D: g(BASCULE) },
  curlHaut: { G: LONG, D: g(HAUTCURL) },
  croise: { G: CROISE, D: g({ ...CROISE, p: [-0.03, 0.79, 0.235] }), buste: [-4, 0, 0], tete: [-3, 0, 0] },
  directD: { G: GARDE, D: g(DIRECT), buste: [4, 16, 0] },
  directG: { G: DIRECT, D: g(GARDE), buste: [4, -14, 0] },
  ciel: { G: HANCHE, D: g(CIEL), buste: [0, 0, 5], tete: [-4, 10, 4] },
  cielG: { G: CIEL, D: g(HANCHE), buste: [0, 0, -5], tete: [-4, -10, -4] },
  dab: { G: TENDU, D: g(VISAGE), buste: [4, 0, -6], tete: [14, -12, 10] },
} satisfies Record<string, Pose>
export type NomPose = keyof typeof POSES

/** Visage. Paupières en degrés (haut : ouverture au-dessus de l'œil ; bas : en dessous), sourcils en mètres et degrés. */
export interface Visage { haut: number; bas: number; incl: number; sy: number; sr: number; ouvre: number; large: number; sourit: number; biais: number; /** Dents serrées, de 0 à 1. */ serre: number }
const V = (haut: number, bas: number, incl: number, sy: number, sr: number, ouvre: number, large: number, sourit: number, biais = 0, serre = 0): Visage => ({ haut, bas, incl, sy, sr, ouvre, large, sourit, biais, serre })
export const VISAGES = {
  neutre: V(40, 46, 0, 0, 0, 0, 0.72, 0.42, 0.25),
  content: V(38, 30, 0, 0.01, -3, 0.34, 0.9, 0.95),
  rire: V(31, 3, 0, 0.018, -4, 0.85, 1, 1),
  fier: V(20, 40, 0, 0.006, 4, 0, 0.88, 0.85, 0.55),
  severe: V(17, 40, 9, -0.016, 17, 0, 0.7, -0.4, 0),
  mechant: V(20, 24, 11, -0.018, 20, 0.3, 0.95, 0.7, 0.4),
  surpris: V(66, 62, 0, 0.03, -4, 0.75, 0.42, 0),
  fatigue: V(4, 40, -7, 0.002, -14, 0, 0.6, -0.3, 0.15),
  triste: V(24, 44, -8, 0.012, -20, 0, 0.6, -0.8),
  reflechit: V(32, 40, 0, 0.012, 3, 0, 0.45, 0, 0.7),
  blase: V(8, 42, 0, 0.004, 0, 0, 0.72, 0, -0.2),
  effort: V(37, 40, 4, -0.012, 13, 0.24, 0.85, 0.1, 0),
  dur: V(10, 7, 15, -0.03, 31, 0.5, 1.08, -0.3, 0.06, 1),
  epuise: V(9, 34, -9, 0.016, -20, 0.62, 0.66, -0.5, 0.1),
  souffle: V(20, 40, -5, 0.012, -12, 0.42, 0.34, -0.1),
  dort: V(-34, 30, 0, 0.004, -3, 0.16, 0.34, 0.1),
} satisfies Record<string, Visage>
/** Mélange de deux visages. */
export const entre = (a: Visage, b: Visage, x: number): Visage => Object.fromEntries((Object.keys(a) as (keyof Visage)[]).map((k) => [k, a[k] + (b[k] - a[k]) * x])) as unknown as Visage
export type NomVisage = keyof typeof VISAGES

/** Humeurs montrées dans l'appli : une pose, un visage. Chacune a son image toute prête. */
export const HUMEURS = {
  coucou: ['coucou', 'content'], calme: ['hanches', 'fier'], content: ['pouce', 'content'], fort: ['biceps', 'rire'], severe: ['hanches', 'severe'], mechant: ['garde', 'mechant'],
  pense: ['reflechit', 'reflechit'], dort: ['dort', 'dort'], fete: ['victoire', 'rire'], blase: ['hausse', 'blase'], explique: ['explique', 'content'], salut: ['salut', 'neutre'], surpris: ['hausse', 'surpris'],
} satisfies Record<string, [NomPose, NomVisage]>
export type Humeur = keyof typeof HUMEURS
