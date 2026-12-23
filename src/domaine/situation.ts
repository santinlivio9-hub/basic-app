import type { Humeur } from '../mascotte/poses.ts'
import type { SituationAccueil } from '../mascotte/repliques/accueil.ts'
import type { Ton } from './repliques.ts'

/** Ce que la mascotte sait du moment. Tout vient des données déjà notées. */
export interface Moment {
  heure: number
  encours: boolean
  /** Jours depuis la dernière séance ; null si aucune. */
  depuis: number | null
  semaine: number
  /** Jours depuis le dernier record ; null si aucun. */
  record: number | null
  quota: boolean
  repasNotes: number
  proteinesManquantes: number
}

/** Situations qui conviennent, la plus importante d'abord. */
export function situations(m: Moment): SituationAccueil[] {
  const l: SituationAccueil[] = []
  if (m.encours) l.push('encours')
  if (m.record !== null && m.record <= 1) l.push('record')
  if (m.depuis === null) l.push('premiere')
  else if (m.depuis === 0) l.push('faite')
  else if (m.depuis >= 6) l.push('absence')
  const nuit = m.heure >= 23 || m.heure < 5
  if (nuit) l.push('nuit')
  if (!nuit && m.quota && m.heure >= 14 && !m.repasNotes) l.push('rienmange')
  if (!nuit && m.quota && m.heure >= 18 && m.repasNotes > 0 && m.proteinesManquantes >= 25) l.push('proteines')
  if (m.semaine >= 3) l.push('semaine')
  if (!nuit) l.push(m.heure < 11 ? 'matin' : m.heure < 18 ? 'midi' : 'soir')
  return l
}

const HUMEUR: Record<SituationAccueil, Record<Ton, Humeur>> = {
  encours: { gentil: 'explique', muscle: 'fort', mechant: 'severe' },
  faite: { gentil: 'content', muscle: 'fort', mechant: 'blase' },
  record: { gentil: 'fete', muscle: 'fete', mechant: 'calme' },
  premiere: { gentil: 'coucou', muscle: 'calme', mechant: 'severe' },
  absence: { gentil: 'coucou', muscle: 'explique', mechant: 'mechant' },
  semaine: { gentil: 'content', muscle: 'fort', mechant: 'surpris' },
  rienmange: { gentil: 'pense', muscle: 'explique', mechant: 'severe' },
  proteines: { gentil: 'explique', muscle: 'fort', mechant: 'blase' },
  matin: { gentil: 'coucou', muscle: 'fort', mechant: 'severe' },
  midi: { gentil: 'content', muscle: 'calme', mechant: 'blase' },
  soir: { gentil: 'coucou', muscle: 'calme', mechant: 'mechant' },
  nuit: { gentil: 'dort', muscle: 'dort', mechant: 'severe' },
}
export const humeurDe = (s: SituationAccueil, ton: Ton): Humeur => HUMEUR[s][ton]
