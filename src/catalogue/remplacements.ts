import type { Exercice } from './types.ts'

export interface OptionsRemplacement {
  /** Machines cochées dans le club. Vide : on ne sait pas, donc aucune priorité. */
  machinesClub: ReadonlySet<string>
  /** Exercices déjà dans la séance. */
  exclus: ReadonlySet<string>
  nombre?: number
}

export function materiel(e: Exercice): string[] {
  return [e.machineId, ...e.avec]
}

/** Exercices travaillant les mêmes muscles sur une autre machine, ceux du club d'abord. */
export function remplacements(origine: Exercice, tous: Exercice[], o: OptionsRemplacement): Exercice[] {
  const p = new Set(origine.muscles.principaux)
  const s = new Set(origine.muscles.secondaires)
  return tous
    .filter((e) => e.id !== origine.id && e.machineId !== origine.machineId && e.mesure === origine.mesure && !o.exclus.has(e.id))
    .map((e) => {
      const communs = e.muscles.principaux.filter((x) => p.has(x)).length
      const secondaires = e.muscles.secondaires.filter((x) => s.has(x)).length + e.muscles.principaux.filter((x) => s.has(x)).length * 0.5
      const enTrop = e.muscles.principaux.filter((x) => !p.has(x) && !s.has(x)).length
      const presents = materiel(e).every((x) => o.machinesClub.has(x)) ? 1 : 0
      return { e, communs, score: presents * 100 + (communs / p.size) * 10 + secondaires - enTrop * 3 }
    })
    .filter((x) => x.communs > 0)
    .sort((a, b) => b.score - a.score || a.e.nomFr.localeCompare(b.e.nomFr))
    .slice(0, o.nombre ?? 3)
    .map((x) => x.e)
}
