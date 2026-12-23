/**
 * Coach : un programme de 4 à 12 semaines dont les charges montent toutes seules.
 * Repères : ACSM, 2009 (docs/conseils-sources.md) pour les charges, les répétitions, le repos, la fréquence et la montée de 2 à 10 %.
 * La semaine légère toutes les 4 semaines est un usage courant, sans rythme prouvé.
 */
import { cranSuivant } from './crans.ts'
import { chargePour, e1rm, repsPrevues } from './force.ts'
import { seriesReference, suggerer } from './progression.ts'
import type { Charge, Fourchette, Seance, SensCharge, Serie } from './types.ts'

export type Objectif = 'muscle' | 'force' | 'forme'
export type Niveau = 'debutant' | 'intermediaire' | 'avance'
export interface ExerciceCoach {
  exerciceId: string
  series: number
  echauffement: boolean
  /** Gros mouvement du début de séance : moins de répétitions, plus de repos. */
  base: boolean
}
export interface SeanceCoach { nom: string; exercices: ExerciceCoach[] }
export interface Programme {
  id: string
  objectif: Objectif
  niveau: Niveau
  /** Séances par semaine : une par élément de `seances`. */
  seances: SeanceCoach[]
  semaines: number
  creeLe: number
  /** Numéros des séances sautées. Celles qui sont faites se lisent dans l'historique. */
  sautees: number[]
  /** Arrêté ou terminé. */
  fin: number | null
}

export const OBJECTIFS: Record<Objectif, { nom: string; detail: string }> = {
  muscle: { nom: 'Prendre du muscle', detail: '8 à 12 répétitions, charge moyenne à lourde' },
  force: { nom: 'Gagner en force', detail: 'Moins de répétitions, plus lourd sur les gros exercices' },
  forme: { nom: 'Se remettre en forme', detail: '12 à 15 répétitions, charge légère' },
}
export const NIVEAUX_COACH: Record<Niveau, { nom: string; detail: string; jours: [number, number] }> = {
  debutant: { nom: 'Débutant', detail: 'Moins de 6 mois de pratique, ou longue pause', jours: [2, 3] },
  intermediaire: { nom: 'Intermédiaire', detail: '6 mois à 2 ans, sans grosse coupure', jours: [3, 4] },
  avance: { nom: 'Avancé', detail: 'Plus de 2 ans, régulièrement', jours: [4, 6] },
}
const REPS: Record<Objectif, Record<Niveau, [base: number, autre: number]>> = {
  muscle: { debutant: [10, 12], intermediaire: [8, 10], avance: [6, 10] },
  force: { debutant: [8, 10], intermediaire: [6, 10], avance: [4, 8] },
  forme: { debutant: [12, 15], intermediaire: [12, 15], avance: [12, 15] },
}
export const CYCLE = 4
/** Repos en secondes : 2 à 3 minutes sur les gros exercices, 1 à 2 minutes sur les autres. */
export const reposCoach = (o: Objectif, base: boolean): number => (o === 'forme' ? (base ? 120 : 75) : base ? (o === 'force' ? 180 : 150) : 90)

export interface Consigne { semaine: number; jour: number; legere: boolean; reps: number; reserve: number; series: number }
/** Ce qui est prévu pour un exercice à la séance numéro `n` (à partir de 0). */
export function consigne(p: Pick<Programme, 'objectif' | 'niveau' | 'seances'>, n: number, x: Pick<ExerciceCoach, 'series' | 'base'>): Consigne {
  const semaine = Math.floor(n / p.seances.length), dans = semaine % CYCLE
  const legere = dans === CYCLE - 1
  return {
    semaine, jour: n % p.seances.length, legere, reps: REPS[p.objectif][p.niveau][x.base ? 0 : 1],
    // Les répétitions gardées en réserve baissent chaque semaine : c'est ce qui fait monter la charge.
    reserve: legere ? 5 : (p.niveau === 'debutant' ? [3, 3, 2] : [3, 2, 1])[dans]!,
    series: legere ? Math.ceil(x.series / 2) : x.series,
  }
}

export interface Position { n: number; total: number; semaine: number; jour: number; faites: number; fini: boolean }
export const estDuProgramme = (s: Pick<Seance, 'coach'>, id: string): boolean => s.coach?.programme === id
/** Prochaine séance à faire : la première ni faite ni sautée. */
export function position(p: Programme, seances: readonly Pick<Seance, 'coach' | 'etat'>[]): Position {
  const total = p.semaines * p.seances.length
  const faites = new Set(seances.filter((s) => s.etat === 'terminee' && estDuProgramme(s, p.id)).map((s) => s.coach!.n))
  const passees = new Set([...faites, ...p.sautees])
  let n = 0
  while (n < total && passees.has(n)) n++
  return { n, total, semaine: Math.floor(n / p.seances.length), jour: n % p.seances.length, faites: faites.size, fini: n >= total }
}

export interface Passe {
  series: Serie[]
  /** Consigne du jour si la séance venait de ce programme. */
  prevu: Consigne | null
}
/** 1RM estimé d'une séance. Une série prévue avec de la réserve, et tenue, vaut ses répétitions plus cette réserve. */
function maxDe({ series, prevu }: Passe): number {
  return Math.max(0, ...seriesReference(series).map((s) => {
    const r = s.reps!
    return e1rm(s.charge!.exact, s.rir != null ? r + s.rir : prevu && r >= prevu.reps ? Math.max(r, prevu.reps + prevu.reserve) : r)
  }))
}
const tient = (p: Passe, enPlus: number) => { const l = seriesReference(p.series); return !!p.prevu && l.length > 0 && l.every((s) => s.reps! >= p.prevu!.reps + enPlus) }

export interface EntreePrescription {
  consigne: Consigne
  /** Séances passées sur cet exercice, la plus récente d'abord. */
  passes: Passe[]
  crans: Charge[]
  sens: SensCharge
  /** Faux au poids du corps. */
  predictible: boolean
  /** Gros groupe musculaire : on monte plus vite. */
  gros: boolean
}
export interface Prescription { charge: Charge | null; reps: number; raison: string; monte: boolean }

const REPS_TEXTE = (n: number) => `${n} répétition${n > 1 ? 's' : ''}`
export const fourchetteCoach = (c: Consigne): Fourchette => ({ min: c.reps, max: c.reps + 2, plafond: c.reps + 4 })

export function prescrire({ consigne: c, passes, crans, sens, predictible, gros }: EntreePrescription): Prescription {
  const utiles = passes.filter((p) => seriesReference(p.series).length)
  const fin = c.legere ? 'Semaine légère : garde de la marge.' : `Arrête-toi ${REPS_TEXTE(c.reserve)} avant l’échec.`
  if (!utiles.length) return { charge: null, reps: c.reps, monte: false, raison: `Trouve une charge que tu tiendrais ${c.reps + c.reserve} fois, et fais-en ${c.reps}.` }
  if (!predictible || sens === 'assistance') {
    const s = suggerer({ historique: utiles.map((p) => p.series), crans, fourchette: fourchetteCoach(c), sens, predictible })
    const x = s.series[0]!
    return { charge: x.charge, reps: Math.max(1, Math.min(x.reps, c.reps + 2)), raison: fin, monte: s.action === 'monter' }
  }
  const dures = utiles.filter((p) => !p.prevu?.legere)
  let max = Math.max(...(dures.length ? dures : utiles).slice(0, 2).map(maxDe))
  // Une à deux répétitions de plus que prévu deux séances de suite, ou un cycle entier tenu : la charge monte.
  const deuxFois = dures.length > 1 && tient(dures[0]!, 1) && tient(dures[1]!, 1)
  const nouveauCycle = c.semaine > 0 && c.semaine % CYCLE === 0 && !!dures[0] && dures[0].prevu !== null && dures[0].prevu.semaine < c.semaine && tient(dures[0], 0)
  const monte = !c.legere && (deuxFois || nouveauCycle)
  if (monte) max *= gros ? 1.05 : 1.025
  const avant = Math.max(...seriesReference((dures[0] ?? utiles[0]!).series).map((s) => s.charge!.exact))
  // Jamais plus de 10 % d'un coup, sauf si le cran suivant de la machine est plus haut.
  const plafond = Math.max(avant * 1.1, cranSuivant(crans, avant)?.exact ?? 0)
  const theorique = Math.min(chargePour(max, c.reps + c.reserve), plafond)
  const charge = crans.findLast((x) => x.exact <= theorique + 0.05) ?? crans[0] ?? { exact: Math.round(theorique), etiquette: String(Math.round(theorique)) }
  // Entre deux crans, ce sont les répétitions qui montent.
  const possibles = Math.floor(repsPrevues(max, charge.exact) + 0.05) - c.reserve
  const reps = charge.exact > theorique + 0.05 ? Math.max(1, Math.min(possibles, c.reps)) : c.legere ? c.reps : Math.min(Math.max(possibles, c.reps), c.reps + 4)
  return { charge, reps, monte, raison: `${monte ? 'Tu tiens bien : ça monte. ' : ''}${fin}` }
}

/** Durée d'une séance, en minutes : 40 s par série, le repos, et 2 min par exercice pour s'installer. */
export const dureeEstimee = (o: Objectif, s: SeanceCoach): number =>
  Math.round(s.exercices.reduce((t, x) => t + 120 + (x.series + Number(x.echauffement)) * (40 + reposCoach(o, x.base)), 0) / 300) * 5
