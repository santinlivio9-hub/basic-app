import type { Banque, Ton } from '../../domaine/repliques.ts'
import type { Humeur } from '../poses.ts'
import { ASSIETTE } from './cibles/assiette.ts'
import { CORPS } from './cibles/corps.ts'
import { ENCORE } from './cibles/encore.ts'
import { PERSO } from './cibles/perso.ts'
import { QUOTIDIEN } from './cibles/quotidien.ts'
import { REACTIONS, SANTE } from './cibles/reactions.ts'
import { REPARTIE } from './cibles/repartie.ts'
import { VIE } from './cibles/vie.ts'
import { CRUES_CIBLES } from './crues.ts'

/**
 * Réponses ciblées : un motif précis, sa banque de répliques, et au besoin un conseil (`faits`).
 * Elles passent avant les sujets généraux de `domaine/comprendre.ts`, jamais avant une action, un chiffre demandé ou une urgence.
 */
export type Cible = {
  id: string
  /** Lu sur le message déplié : sans accents ni ponctuation. */
  motif: RegExp
  /** Le conseil, le même dans les trois tons. Une ligne par conseil. */
  faits?: string
  /** On peut le dire à quelqu'un qui a mal, qui est malade ou triste : la réponse ne pousse pas à s'entraîner. */
  calme?: boolean
  /** Mot isolé (« mollets ») : ne sert que si rien de plus précis n'est compris. */
  faible?: boolean
  /** Passe même devant un repas à noter ou un chiffre demandé : le motif ne laisse aucun doute. */
  avant?: boolean
  humeur?: Humeur
  suite?: string[]
  /** Nom et adresse d'un écran utile. */
  bouton?: [string, string]
} & ({ fixe: string } | Banque)

const TOUTES: Cible[] = [...SANTE, ...VIE.filter((c) => c.calme), ...ENCORE, ...QUOTIDIEN, ...CORPS, ...ASSIETTE, ...VIE.filter((c) => !c.calme), ...PERSO, ...REPARTIE, ...REACTIONS]
export const CIBLES: readonly Cible[] = TOUTES.map((c) => {
  const crue = 'fixe' in c ? undefined : CRUES_CIBLES[c.id]
  return crue && !('fixe' in c) ? { ...c, trash: c.trash ? `${c.trash}\n${crue}` : crue } : c
})
export const banqueDe = (c: Cible): Banque => ('fixe' in c ? { gentil: c.fixe, muscle: c.fixe, mechant: c.fixe } : c)
export const CIBLE_PAR_ID = new Map(CIBLES.map((c) => [c.id, c]))
export const HUMEUR_CIBLE = (c: Cible, ton: Ton): Humeur => c.humeur ?? (c.faits ? (ton === 'mechant' ? 'severe' : 'explique') : ton === 'gentil' ? 'content' : ton === 'muscle' ? 'fort' : 'severe')
