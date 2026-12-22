export const DISQUES_DEFAUT = [25, 20, 15, 10, 5, 2.5, 1.25]

export interface Montage {
  /** Disques d'un côté, du plus gros au plus petit. */
  parCote: number[]
  total: number
  /** Faux si la charge demandée est impossible : `total` est alors la plus proche en dessous. */
  exact: boolean
}

export function calculerDisques(cible: number, vide: number, disques: number[] = DISQUES_DEFAUT): Montage {
  // Travail en grammes entiers pour éviter les erreurs d'arrondi des décimaux.
  let reste = Math.round(((cible - vide) / 2) * 1000)
  const parCote: number[] = []
  for (const d of [...disques].sort((a, b) => b - a)) {
    const g = Math.round(d * 1000)
    while (g > 0 && reste >= g) {
      parCote.push(d)
      reste -= g
    }
  }
  const total = vide + 2 * parCote.reduce((a, b) => a + b, 0)
  return { parCote, total, exact: cible >= vide && reste === 0 }
}
