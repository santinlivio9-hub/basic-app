import type { Niveau, Objectif, SeanceCoach } from '../domaine/coach.ts'
import { MODELES, type ModeleProgramme } from './modeles.ts'

type Seances = ModeleProgramme['seances']
const de = (id: string): Seances => MODELES.find((m) => m.id === id)!.seances
const FULL = de('full-body'), HB = de('haut-bas'), PPL = de('push-pull-legs')

/** Débutant : tout le corps. Ensuite haut et bas, puis une séance par groupe quand on vient souvent (ACSM, 2009). */
function trame(jours: number, niveau: Niveau): Seances {
  if (jours <= 2) return FULL.slice(0, 2)
  if (jours === 3) return niveau === 'avance' ? PPL : FULL
  if (jours === 4) return HB
  if (jours === 5) return [HB[0]!, HB[1]!, ...PPL]
  return [...PPL, ...PPL]
}

export interface Souhaits {
  objectif: Objectif
  niveau: Niveau
  jours: number
  /** Muscles à mettre en avant : une série de plus sur leurs exercices. */
  priorite: readonly string[]
}

/** Construit les séances d'une semaine avec les exercices faisables dans le club, ou à défaut les premiers de chaque liste. */
export function composer({ niveau, jours, priorite }: Souhaits, faisable: (id: string) => boolean, musclesDe: (id: string) => readonly string[]): SeanceCoach[] {
  const vues = new Map<string, number>()
  return trame(jours, niveau).map((s) => {
    const passage = vues.get(s.nom) ?? 0
    vues.set(s.nom, passage + 1)
    const pris = new Set<string>()
    return {
      nom: passage ? `${s.nom} 2` : trame(jours, niveau).filter((x) => x.nom === s.nom).length > 1 ? `${s.nom} 1` : s.nom,
      exercices: s.mouvements.map((m) => {
        const libres = m.choix.filter((id) => !pris.has(id))
        const bons = libres.filter(faisable)
        const liste = bons.length ? bons : libres
        // La deuxième séance du même nom prend l'exercice suivant de la liste, pour varier.
        const id = (m.echauffement ? liste[0] : liste[passage % liste.length])!
        pris.add(id)
        const base = !!m.echauffement
        const plus = Number(niveau === 'avance' && base) + Number(musclesDe(id).some((x) => priorite.includes(x)))
        return { exerciceId: id, echauffement: base, base, series: niveau === 'debutant' ? Math.min(3, m.series) + (plus && m.series < 3 ? 1 : 0) : Math.min(5, m.series + plus) }
      }),
    }
  })
}
