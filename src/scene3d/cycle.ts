/** Rythme d'une répétition, en secondes. */
export const CYCLE = { monte: 2, haut: 0.4, descend: 2.6, bas: 0.5 } as const
export const DUREE_CYCLE = CYCLE.monte + CYCLE.haut + CYCLE.descend + CYCLE.bas

const doux = (x: number) => (1 - Math.cos(Math.PI * x)) / 2

/** Avancement du mouvement, 0 au départ et 1 à l'arrivée, `s` secondes après le début. */
export function avancement(s: number, tour?: number): number {
  if (tour) return (s / tour) % 1
  let t = ((s % DUREE_CYCLE) + DUREE_CYCLE) % DUREE_CYCLE
  if (t < CYCLE.monte) return doux(t / CYCLE.monte)
  t -= CYCLE.monte
  if (t < CYCLE.haut) return 1
  t -= CYCLE.haut
  if (t < CYCLE.descend) return doux(1 - t / CYCLE.descend)
  return 0
}

/** Où en est celui qui travaille. */
export interface Etat {
  /** Avancement du mouvement, de 0 à 1. */
  t: number
  /** Fatigue de la série, de 0 à 1. */
  fatigue: number
  /** Force du moment : 1 en poussant, faible en retenant, 0 au repos. */
  force: number
}

export const REPS = 6
/** Récupération entre deux séries, en secondes. */
export const RECUPERE = 5
/** Les dernières répétitions montent moins vite. */
const lenteur = (k: number) => 1 + 0.75 * (k / (REPS - 1)) ** 2
const durees = Array.from({ length: REPS }, (_, k) => CYCLE.monte * lenteur(k) + CYCLE.haut + CYCLE.descend + CYCLE.bas)
export const DUREE_SERIE = durees.reduce((a, b) => a + b, 0) + RECUPERE
const RESTE = 0.3
const lisse = (x: number) => x * x * (3 - 2 * x)

/** Une série qui fatigue, puis une courte récupération. Sur une machine de cardio, la fatigue va et vient lentement. */
export function serie(s: number, tour?: number): Etat {
  if (tour) return { t: (s / tour) % 1, fatigue: (1 - Math.cos((s / 60) * 2 * Math.PI)) / 2, force: 0.45 }
  const n = Math.floor(s / DUREE_SERIE), depart = n ? RESTE : 0
  let x = s - n * DUREE_SERIE
  for (let k = 0; k < REPS; k++) {
    const d = durees[k]!
    if (x >= d) { x -= d; continue }
    const fatigue = depart + (1 - depart) * ((k + x / d) / REPS) ** 0.85, monte = CYCLE.monte * lenteur(k)
    if (x < monte) {
      // Point dur aux deux tiers : la charge ralentit, puis passe.
      const u = x / monte, dur = 0.05 * (lenteur(k) - 1) * Math.sin(2 * Math.PI * u)
      return { t: Math.min(1, Math.max(0, doux(u) + dur * u * (1 - u) * 4)), fatigue, force: 0.55 + 0.45 * Math.sin(Math.PI * u) }
    }
    x -= monte
    if (x < CYCLE.haut) return { t: 1, fatigue, force: 0.7 }
    x -= CYCLE.haut
    if (x < CYCLE.descend) return { t: doux(1 - x / CYCLE.descend), fatigue, force: 0.35 }
    return { t: 0, fatigue, force: 0.15 }
  }
  return { t: 0, fatigue: 1 - (1 - RESTE) * lisse(Math.min(1, x / RECUPERE)), force: 0 }
}
