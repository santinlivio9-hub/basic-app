/** Ce qui est gratuit, ce qui demande le Premium, et ce que chacun possède. Le serveur donne les droits ; ici on les lit, même hors ligne. */

/** `payant` : à acheter ou à recevoir. `premium` : avec l'abonnement. `gratuit` : pour tous. `cache` : retiré de la boutique. */
export type ModeArticle = 'payant' | 'premium' | 'gratuit' | 'cache'
export type Formule = 'mois' | 'an' | 'vie'
export interface ConfigBoutique {
  /** Les limites du gratuit s'appliquent. */
  limites: boolean
  /** Le paiement par carte est ouvert. Sinon, on fait une demande à l'administrateur. */
  paiement: boolean
  /** En centimes. */
  prix: Record<Formule, number>
  /** Ce que l'administrateur a changé, par objet. */
  articles: Record<string, { mode?: ModeArticle; prix?: number }>
  /** Tenue offerte chaque mois aux abonnés, de janvier à décembre. */
  mois: string[]
  /** Ce qui se vend et son prix, écrit par l'administration : le paiement ne lit que ça. */
  tarifs?: Record<string, { nom: string; prix: number }>
}
export const CONFIG_DEFAUT: ConfigBoutique = { limites: true, paiement: false, prix: { mois: 199, an: 1499, vie: 3999 }, articles: {}, mois: [] }
export const completerConfig = (c: Partial<ConfigBoutique> | null | undefined): ConfigBoutique => ({ ...CONFIG_DEFAUT, ...c, prix: { ...CONFIG_DEFAUT.prix, ...c?.prix }, articles: c?.articles ?? {}, mois: c?.mois ?? [] })

export interface Annonce { id: number; titre: string; texte: string; pour: 'tous' | 'premium' | 'gratuit'; fin: number }
/** Réponse du serveur, gardée sur le téléphone. `jusqua` : fin du Premium, en millisecondes. */
export interface Droits {
  hote: boolean
  jusqua: number | null
  vie: boolean
  abonne: boolean
  objets: string[]
  demandes: string[]
  config: Partial<ConfigBoutique>
  annonces: Annonce[]
  /** L'administrateur essaie d'acheter avec une fausse carte. Absent d'une réponse d'avant la vente. */
  testeur?: boolean
  achats?: Achat[]
}
/** Un article payé. `rembourse` : date à laquelle il a été rendu. */
export interface Achat { id: string; objet: string; centimes: number; essai: boolean; le: number; rembourse: number | null }
/** Jours pour changer d'avis, comme la loi le prévoit. */
export const JOURS_RENONCER = 14
/** Le bouton reste trois jours de plus : un délai qui finit un week-end ou un jour férié est prolongé. Même règle que `paiement/noyau.ts`. */
export const renoncable = (a: Achat, maintenant: number): boolean => !a.rembourse && maintenant - a.le < (JOURS_RENONCER + 3) * 86_400_000
/** Le Premium s'offre ou se demande, il ne se vend pas pour l'instant. Même choix que `paiement/noyau.ts`. */
export const VENTE_PREMIUM: boolean = false

/** Limites du gratuit, calquées sur Hevy. Les séances, elles, ne sont jamais limitées. */
export const LIMITES = { routines: 4, exercices: 7, moisCourbes: 3 } as const
export type Limitee = 'routines' | 'exercices'
/** Mesures gratuites : celles qui servent à calculer les calories et la masse grasse. */
export const MESURES_LIBRES: ReadonlySet<string> = new Set(['poids', 'graisse', 'cou', 'ventre', 'hanches'])

export interface Acces {
  /** Relié à un compte : sans lui, rien ne peut être offert ni acheté. */
  compte: boolean
  hote: boolean
  premium: boolean
  /** Aucune limite : abonné, ou limites coupées par l'administrateur. */
  libre: boolean
  /** Fin du Premium, si elle est connue. */
  jusqua: number | null
  vie: boolean
  abonne: boolean
  objets: ReadonlySet<string>
  demandes: ReadonlySet<string>
  config: ConfigBoutique
  /** On peut acheter : `essai`, une fausse carte et rien de débité ; `reel`, de l'argent. */
  vente: false | 'essai' | 'reel'
  achats: Achat[]
}

export function lireAcces(d: Droits | null | undefined, maintenant: number): Acces {
  const config = completerConfig(d?.config)
  const premium = !!d && (d.hote || d.vie || (d.jusqua ?? 0) > maintenant)
  const vente = config.paiement ? 'reel' : d?.testeur ? 'essai' : false
  return {
    compte: !!d, hote: !!d?.hote, premium, libre: premium || !config.limites, jusqua: premium && !d.vie && !d.hote ? d.jusqua : null, vie: !!d?.vie, abonne: !!d?.abonne,
    objets: new Set(d?.objets), demandes: new Set(d?.demandes), config, vente, achats: d?.achats ?? [],
  }
}

/** Combien on peut encore en créer. Ce qui dépasse déjà reste utilisable : seule la création est bloquée. */
export const resteACreer = (a: Pick<Acces, 'libre'>, quoi: Limitee, deja: number): number => (a.libre ? Infinity : Math.max(0, LIMITES[quoi] - deja))
export const peutCreer = (a: Pick<Acces, 'libre'>, quoi: Limitee, deja: number, combien = 1): boolean => combien <= resteACreer(a, quoi, deja)

/** Premier instant montré par une courbe, ou 0 si tout est visible. */
export function debutCourbe(a: Pick<Acces, 'libre'>, maintenant: number): number {
  if (a.libre) return 0
  const d = new Date(maintenant)
  return new Date(d.getFullYear(), d.getMonth() - LIMITES.moisCourbes, d.getDate()).getTime()
}

export const euros = (centimes: number): string => `${(centimes / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`
/** Ce que la formule annuelle fait gagner sur douze mois, en pourcentage entier. */
export const economie = (p: ConfigBoutique['prix']): number => Math.max(0, Math.round((1 - p.an / (p.mois * 12)) * 100))

/** Annonces à montrer : destinées à la personne, encore valables, pas déjà fermées. */
export const annoncesVisibles = (l: Annonce[] | undefined, premium: boolean, vues: readonly number[], maintenant: number): Annonce[] =>
  (l ?? []).filter((a) => a.fin > maintenant && !vues.includes(a.id) && (a.pour === 'tous' || (a.pour === 'premium') === premium))
