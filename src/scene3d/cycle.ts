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
