/** Temps, en millisecondes, que met la mascotte à lire puis à écrire. Une réponse qui tombe d'un coup sonne faux. */
export interface Tempo { /** Avant les trois points. */ lire: number; /** Trois points avant chaque message. */ ecrire: number[] }

const LIRE_MAX = 1100, ECRIRE_MAX = 2600, TOTAL_MAX = 6000

/** `recu` : ce que la personne vient d'écrire. `alea` : tirage de 0 à 1. `urgent` : un numéro à appeler ne se fait pas attendre. */
export function tempo(recu: string, textes: string[], urgent = false, alea: () => number = Math.random): Tempo {
  if (urgent) return { lire: 0, ecrire: textes.map((_, i) => (i ? 0 : 300)) }
  const varier = (ms: number) => ms * (0.8 + 0.4 * alea())
  const lire = Math.round(Math.min(LIRE_MAX, varier(320 + recu.length * 14)))
  const ecrire = textes.map((t) => Math.min(ECRIRE_MAX, varier(700 + t.length * 20)))
  const total = ecrire.reduce((a, b) => a + b, 0), k = Math.min(1, (TOTAL_MAX - lire) / Math.max(1, total))
  return { lire, ecrire: ecrire.map((x) => Math.round(x * k)) }
}
