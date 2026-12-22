import { e1rm, repsPrevues } from './force.ts'
import { cranPrecedent, cranSuivant, memeCharge } from './crans.ts'
import type { Charge, Fourchette, SensCharge, Serie } from './types.ts'
import { estTravail } from './types.ts'

export interface EntreeProgression {
  /** Séries des séances passées pour cet exercice, la plus récente d'abord. */
  historique: Serie[][]
  crans: Charge[]
  fourchette: Fourchette
  sens: SensCharge
  /** Faux au poids du corps : sans la masse déplacée, Epley n'a pas de sens. */
  predictible: boolean
}

export interface Suggestion {
  action: 'decouverte' | 'monter' | 'monter_plafond' | 'repeter' | 'baisse'
  /** Objectif de chaque série normale. S'il y en a plus que prévu, la dernière se répète. */
  series: { charge: Charge | null; reps: number }[]
  raison: string
  alternative?: { charge: Charge; libelle: string }
}

const dixieme = (n: number) => Math.round(n * 10) / 10

/** Séries de référence : les normales, ou à défaut celles à l'échec. */
export function seriesReference(series: Serie[]): Serie[] {
  const utiles = series.filter((s) => estTravail(s) && s.reps && s.charge)
  const normales = utiles.filter((s) => s.type === 'normale')
  return normales.length ? normales : utiles.filter((s) => s.type === 'echec')
}

/**
 * Répétitions à atteindre avant de monter : assez pour faire encore `min` répétitions à la charge suivante,
 * sans dépasser le plafond.
 */
export function objectifAvantMontee(charge: number, suivante: number, f: Fourchette): { reps: number; prevues: number; suffisant: boolean } {
  const plafond = Math.max(f.max, f.plafond)
  for (let reps = f.max; reps <= plafond; reps++) {
    const prevues = repsPrevues(e1rm(charge, reps), suivante)
    if (dixieme(prevues) >= f.min) return { reps, prevues, suffisant: true }
  }
  return { reps: plafond, prevues: repsPrevues(e1rm(charge, plafond), suivante), suffisant: false }
}

const meilleur = (series: Serie[]) => Math.max(0, ...series.map((s) => e1rm(s.charge!.exact, s.reps!)))
const chargeMax = (series: Serie[]): Charge => series.reduce((a, s) => (s.charge!.exact > a.exact ? s.charge! : a), series[0]!.charge!)

function enBaisse(seances: Serie[][]): boolean {
  if (seances.length < 3) return false
  const [a, b, c] = seances as [Serie[], Serie[], Serie[]]
  // Une charge qu'on vient d'augmenter fait baisser les répétitions : ce n'est pas une régression.
  if (chargeMax(a).exact > chargeMax(b).exact + 0.05 || chargeMax(b).exact > chargeMax(c).exact + 0.05) return false
  return meilleur(a) < meilleur(b) * 0.99 && meilleur(b) < meilleur(c) * 0.99
}

export function suggerer(e: EntreeProgression): Suggestion {
  const { crans, fourchette: f, sens } = e
  const seances = e.historique.map(seriesReference).filter((s) => s.length > 0)
  const derniere = seances[0]
  if (!derniere) {
    return {
      action: 'decouverte',
      series: [{ charge: null, reps: f.min }],
      raison: `Première fois : prends une charge tenable ${f.min} à ${f.max} fois.`,
    }
  }

  const plusUn = (limite: number) => derniere.map((s) => ({ charge: s.charge, reps: Math.max(s.reps!, Math.min(s.reps! + 1, limite)) }))
  const plusDur = (c: Charge) => (sens === 'assistance' ? cranPrecedent(crans, c.exact) : cranSuivant(crans, c.exact))
  const minReps = Math.min(...derniere.map((s) => s.reps!))
  const travail = sens === 'assistance' ? derniere.reduce((a, s) => (s.charge!.exact < a.exact ? s.charge! : a), derniere[0]!.charge!) : chargeMax(derniere)
  const suivante = plusDur(travail)

  // Une paire d'haltères, une pile, une barre : on sait prévoir. Assistance ou poids du corps : règle simple.
  const calculable = e.predictible && sens === 'charge' && travail.exact > 0

  if (calculable && enBaisse(seances)) {
    const dessous = cranPrecedent(crans, travail.exact)
    return {
      action: 'baisse',
      series: derniere.map((s) => ({ charge: s.charge, reps: s.reps! })),
      raison: `En baisse depuis 2 séances : garde ${travail.etiquette} kg${dessous ? ` ou descends à ${dessous.etiquette}` : ''}.`,
      ...(dessous ? { alternative: { charge: dessous, libelle: `Baisser à ${dessous.etiquette} kg` } } : {}),
    }
  }

  if (!suivante) {
    return {
      action: 'repeter',
      series: plusUn(99),
      raison: sens === 'assistance' ? 'Aide au minimum : tente une série sans aide.' : `Dernier cran de la machine : vise ${minReps + 1} répétitions.`,
    }
  }

  const monter = (reps: (s: Serie) => number, raison: string, action: 'monter' | 'monter_plafond' = 'monter'): Suggestion => ({
    action,
    series: derniere.map((s) => ({ charge: plusDur(s.charge!) ?? s.charge, reps: reps(s) })),
    raison,
  })

  if (!calculable) {
    if (minReps >= f.max) {
      return sens === 'assistance'
        ? monter(() => f.min, `${minReps} partout : enlève de l'aide, passe à ${suivante.etiquette} kg.`)
        : monter(() => f.min, `${minReps} partout : ajoute du lest, ${suivante.etiquette} kg.`)
    }
    return { action: 'repeter', series: plusUn(f.max), raison: `Même charge, vise ${Math.min(minReps + 1, f.max)} répétitions.` }
  }

  const objectif = objectifAvantMontee(travail.exact, suivante.exact, f)
  const prevuesPour = (s: Serie, vers: Charge) => Math.min(f.max, Math.max(1, Math.floor(dixieme(repsPrevues(e1rm(s.charge!.exact, s.reps!), vers.exact)))))
  if (minReps >= objectif.reps) {
    const reps = (s: Serie) => prevuesPour(s, plusDur(s.charge!) ?? s.charge!)
    const env = Math.min(...derniere.filter((s) => memeCharge(s.charge, travail)).map((s) => prevuesPour(s, suivante)))
    return env >= f.min
      ? monter(reps, `${minReps} partout : passe à ${suivante.etiquette} kg, environ ${env} répétitions.`)
      : monter(reps, `${minReps} partout : passe à ${suivante.etiquette} kg. Attention, environ ${env} répétitions, moins de ${f.min}.`, 'monter_plafond')
  }

  const vise = Math.min(minReps + 1, objectif.reps)
  const faible = derniere.reduce((a, s) => (s.reps! < a.reps! ? s : a), derniere[0]!)
  const env = Math.round(repsPrevues(e1rm(faible.charge!.exact, faible.reps!), suivante.exact))
  return {
    action: 'repeter',
    series: plusUn(objectif.reps),
    raison: env < 3 ? `Même charge, vise ${vise} : ${suivante.etiquette} kg serait encore trop lourd.` : `Même charge, vise ${vise} : à ${suivante.etiquette} kg, environ ${env} rép.`,
  }
}
