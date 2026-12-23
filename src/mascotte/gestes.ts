import type { NomPose, NomVisage } from './poses.ts'

/** Un temps d'un geste : une pose tenue `ms`, avec au besoin un saut ou un tour complet. */
export interface Temps { pose: NomPose; visage: NomVisage; ms: number; saut?: true; tour?: true }
export interface Geste { id: string; nom: string; temps: Temps[] }
const t = (pose: NomPose, visage: NomVisage, ms: number, x: Partial<Temps> = {}): Temps => ({ pose, visage, ms, ...x })
const repete = (n: number, ...l: Temps[]) => Array.from({ length: n }, () => l).flat()

/** Enchaînements réservés au Premium. Le choix se fait dans la garde-robe ; ils se jouent en touchant la mascotte. */
export const GESTES: Geste[] = [
  { id: 'defile', nom: 'Défilé', temps: [t('hanches', 'fier', 250, { tour: true }), t('hanches', 'fier', 1000), t('croise', 'fier', 1300)] },
  { id: 'biceps', nom: 'Concours', temps: [t('biceps', 'dur', 900), t('hanches', 'fier', 500, { tour: true }), t('hanches', 'fier', 750), t('biceps', 'rire', 1200, { saut: true })] },
  { id: 'danse', nom: 'Danse', temps: [...repete(3, t('ciel', 'rire', 330), t('cielG', 'rire', 330)), t('victoire', 'rire', 900, { tour: true })] },
  { id: 'boxe', nom: 'Boxe', temps: [t('garde', 'severe', 350), ...repete(2, t('directD', 'dur', 210), t('garde', 'severe', 170), t('directG', 'dur', 210), t('garde', 'severe', 170)), t('victoire', 'rire', 1100, { saut: true })] },
  { id: 'dab', nom: 'Dab', temps: [t('hausse', 'content', 350), t('dab', 'fier', 1100), t('pouce', 'content', 900)] },
  { id: 'patron', nom: 'Patron', temps: [t('croise', 'severe', 1100), t('explique', 'fier', 900), t('croise', 'fier', 900)] },
]
export const geste = (id: string | undefined): Geste | undefined => GESTES.find((g) => g.id === id)
export const dureeGeste = (g: Geste): number => g.temps.reduce((n, x) => n + x.ms, 0)
