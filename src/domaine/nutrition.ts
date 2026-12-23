/** Besoins et bilan de la journée. Formules et sources : `docs/nutrition-sources.md`. */

export type Sexe = 'homme' | 'femme'
export type Activite = 'sedentaire' | 'leger' | 'modere' | 'eleve' | 'intense'
export type Objectif = 'seche' | 'maintien' | 'masse'
export type Rythme = 'doux' | 'soutenu'

export interface Profil {
  id: 'profil'
  prenom: string
  /** AAAA-MM-JJ */
  naissance: string | null
  sexe: Sexe | null
  tailleCm: number | null
  activite: Activite
  objectif: Objectif
  rythme: Rythme
  /** Poids à atteindre, en kg. */
  poidsVise: number | null
  /** Quota fixé à la main, en kcal : il remplace le calcul. */
  quotaManuel: number | null
  /** Corriger la dépense avec le poids et les repas réels. */
  recalage: boolean
}

export interface Macros { kcal: number; p: number; g: number; l: number }

export const FACTEURS: Record<Activite, { facteur: number; nom: string; detail: string }> = {
  sedentaire: { facteur: 1.2, nom: 'Très peu actif', detail: 'Assis toute la journée, pas de sport' },
  leger: { facteur: 1.375, nom: 'Un peu actif', detail: '1 à 3 séances par semaine' },
  modere: { facteur: 1.55, nom: 'Actif', detail: '3 à 5 séances par semaine' },
  eleve: { facteur: 1.725, nom: 'Très actif', detail: '6 à 7 séances par semaine' },
  intense: { facteur: 1.9, nom: 'Extrêmement actif', detail: 'Métier physique et sport chaque jour' },
}

/** Part de la dépense retirée ou ajoutée. */
export const ECARTS: Record<Objectif, Record<Rythme, number>> = {
  seche: { doux: -0.1, soutenu: -0.2 },
  maintien: { doux: 0, soutenu: 0 },
  masse: { doux: 0.07, soutenu: 0.14 },
}
/** Protéines en g par kg de poids. */
const PROTEINES: Record<Objectif, number> = { seche: 2.2, maintien: 1.8, masse: 1.8 }
export const KCAL_PAR_KG = 7700
const PLANCHER: Record<Sexe, number> = { homme: 1500, femme: 1200 }

export const jourDe = (t: number): string => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
/** Midi local : ajouter des jours ne fait jamais sauter une date au changement d'heure. */
export const tempsDe = (jour: string): number => { const [a, m, j] = jour.split('-').map(Number) as [number, number, number]; return new Date(a, m - 1, j, 12).getTime() }
export const decaler = (jour: string, n: number): string => { const d = new Date(tempsDe(jour)); d.setDate(d.getDate() + n); return jourDe(d.getTime()) }
export const ecartJours = (a: string, b: string): number => Math.round((tempsDe(b) - tempsDe(a)) / 86_400_000)

export function ageDe(naissance: string, jour: string): number {
  const [a, m, j] = naissance.split('-').map(Number) as [number, number, number]
  const [a2, m2, j2] = jour.split('-').map(Number) as [number, number, number]
  return a2 - a - (m2 < m || (m2 === m && j2 < j) ? 1 : 0)
}

/** Poids le plus bas proposé pour une taille : un IMC de 18,5, le seuil bas de l'OMS. */
export const poidsMini = (tailleCm: number): number => Math.ceil(18.5 * (tailleCm / 100) ** 2 * 2) / 2
/** Ce qui sépare du poids visé, et en combien de semaines au rythme prévu. `semaines` est nul si le quota n'y mène pas. */
export function versPoidsVise(poids: number, vise: number, kgParSemaine: number): { reste: number; semaines: number | null } {
  const reste = Math.round((vise - poids) * 10) / 10
  return { reste, semaines: Math.abs(kgParSemaine) > 0.02 && Math.sign(kgParSemaine) === Math.sign(reste) ? Math.max(1, Math.round(reste / kgParSemaine)) : null }
}
export const imc = (poids: number, tailleCm: number): number => poids / (tailleCm / 100) ** 2

/** Métabolisme de base : Katch-McArdle si la masse grasse est connue, sinon Mifflin-St Jeor. */
export function metabolismeBase(x: { poids: number; tailleCm: number; age: number; sexe: Sexe; graisse?: number | null }): number {
  if (x.graisse) return 370 + 21.6 * x.poids * (1 - x.graisse / 100)
  return 10 * x.poids + 6.25 * x.tailleCm - 5 * x.age + (x.sexe === 'homme' ? 5 : -161)
}

/** Masse grasse estimée au mètre ruban (méthode de la marine américaine). Nul si les mesures ne tiennent pas. */
export function graisseMetreRuban(x: { sexe: Sexe; tailleCm: number; cou: number; ventre: number; hanches?: number | null }): number | null {
  const tour = x.sexe === 'homme' ? x.ventre - x.cou : x.ventre + (x.hanches ?? 0) - x.cou
  if (tour <= 0 || (x.sexe === 'femme' && !x.hanches)) return null
  const densite = x.sexe === 'homme' ? 1.0324 - 0.19077 * Math.log10(tour) + 0.15456 * Math.log10(x.tailleCm) : 1.29579 - 0.35004 * Math.log10(tour) + 0.221 * Math.log10(x.tailleCm)
  const g = 495 / densite - 450
  return g >= 3 && g <= 60 ? g : null
}

export interface Point { jour: string; valeur: number }

/** Pente de la droite des moindres carrés, par jour. */
export function pente(points: Point[]): number {
  if (points.length < 2) return 0
  const x0 = points[0]!.jour
  const xs = points.map((p) => ecartJours(x0, p.jour))
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length
  const my = points.reduce((a, p) => a + p.valeur, 0) / points.length
  const v = xs.reduce((a, x) => a + (x - mx) ** 2, 0)
  return v ? xs.reduce((a, x, i) => a + (x - mx) * (points[i]!.valeur - my), 0) / v : 0
}

export interface Observation { depense: number; joursNotes: number; kgParSemaine: number }

export const JOURS_NOTES_MIN = 10
export const PESEES_MIN = 4

/**
 * Dépense déduite de ce qui s'est vraiment passé sur 28 jours : apport moyen moins l'énergie prise ou perdue en poids.
 * Le jour en cours est ignoré, de même que les jours presque vides : ils n'ont pas été notés en entier.
 */
export function observer(poids: Point[], apports: ReadonlyMap<string, number>, jour: string, base: number): Observation | null {
  const debut = decaler(jour, -28)
  const pesees = poids.filter((p) => p.jour >= debut && p.jour <= jour).toSorted((a, b) => a.jour.localeCompare(b.jour))
  const notes = [...apports].filter(([j, k]) => j >= debut && j < jour && k >= base * 0.5).map(([, k]) => k)
  if (pesees.length < PESEES_MIN || notes.length < JOURS_NOTES_MIN || ecartJours(pesees[0]!.jour, pesees.at(-1)!.jour) < 14) return null
  const parJour = pente(pesees)
  return { depense: notes.reduce((a, b) => a + b, 0) / notes.length - parJour * KCAL_PAR_KG, joursNotes: notes.length, kgParSemaine: parJour * 7 }
}

export type Alerte = 'mineur' | 'maigreur' | 'plancher'

export interface Besoins extends Macros {
  age: number
  base: number
  methode: 'mifflin' | 'katch'
  /** Dépense estimée par la formule, puis celle retenue après recalage. */
  formule: number
  depense: number
  observation: Observation | null
  objectif: Objectif
  /** Évolution de poids attendue avec ce quota. */
  kgParSemaine: number
  manuel: boolean
  alertes: Alerte[]
}

const arrondir = (n: number, pas: number) => Math.round(n / pas) * pas

/** Le quota du jour, ou nul tant qu'il manque une information. */
export function calculerBesoins(profil: Profil, poids: number | null, graisse: number | null, jour: string, observation: Observation | null = null): Besoins | null {
  const { sexe, tailleCm, naissance } = profil
  if (!sexe || !tailleCm || !naissance || !poids) return null
  const age = ageDe(naissance, jour)
  const base = metabolismeBase({ poids, tailleCm, age, sexe, graisse })
  const formule = base * FACTEURS[profil.activite].facteur
  let depense = formule
  const observee = profil.recalage ? observation : null
  if (observee) {
    // La confiance monte avec les jours notés ; l'écart reste borné à 25 % pour qu'un oubli ne dérègle pas tout.
    const confiance = Math.min(1, observee.joursNotes / 21)
    depense = formule + confiance * (Math.max(formule * 0.75, Math.min(formule * 1.25, observee.depense)) - formule)
  }
  const alertes: Alerte[] = []
  let { objectif } = profil
  if (objectif === 'seche' && age < 18) { objectif = 'maintien'; alertes.push('mineur') }
  else if (objectif === 'seche' && imc(poids, tailleCm) < 18.5) { objectif = 'maintien'; alertes.push('maigreur') }

  let kcal = depense * (1 + ECARTS[objectif][profil.rythme])
  // Jamais sous le métabolisme de base ni sous le plancher : en dessous, un suivi médical est nécessaire.
  const plancher = Math.max(base, PLANCHER[sexe])
  if (kcal < plancher && plancher < depense) { kcal = plancher; if (objectif === 'seche') alertes.push('plancher') }
  const manuel = profil.quotaManuel !== null && !alertes.includes('mineur') && !alertes.includes('maigreur')
  if (manuel) kcal = Math.max(PLANCHER[sexe], profil.quotaManuel!)
  kcal = arrondir(kcal, 10)

  return { ...repartir(kcal, poids, tailleCm, objectif), age, base, methode: graisse ? 'katch' : 'mifflin', formule, depense, observation: observee, objectif, kgParSemaine: ((kcal - depense) * 7) / KCAL_PAR_KG, manuel, alertes }
}

/** Protéines d'abord, un quart de l'énergie en lipides (0,8 g/kg au moins), le reste en glucides. */
export function repartir(kcal: number, poids: number, tailleCm: number, objectif: Objectif): Macros {
  // Au-delà d'un IMC de 30, compter les protéines sur le poids total les surestime.
  const reference = Math.min(poids, 30 * (tailleCm / 100) ** 2)
  const l = Math.max(0.8 * reference, (0.25 * kcal) / 9)
  const p = Math.min(PROTEINES[objectif] * reference, (0.4 * kcal) / 4)
  return { kcal, p: Math.round(p), l: Math.round(l), g: Math.max(0, Math.round((kcal - 4 * p - 9 * l) / 4)) }
}

export const pour = (a: Macros, grammes: number): Macros => ({ kcal: (a.kcal * grammes) / 100, p: (a.p * grammes) / 100, g: (a.g * grammes) / 100, l: (a.l * grammes) / 100 })
export const VIDE: Macros = { kcal: 0, p: 0, g: 0, l: 0 }
export const additionner = (l: Macros[]): Macros => l.reduce((a, b) => ({ kcal: a.kcal + b.kcal, p: a.p + b.p, g: a.g + b.g, l: a.l + b.l }), VIDE)

export type TypeRepas = 'petit-dejeuner' | 'dejeuner' | 'collation' | 'diner'
export const REPAS: Record<TypeRepas, { nom: string; court: string; vers: string; part: number }> = {
  'petit-dejeuner': { nom: 'Petit déjeuner', court: 'Matin', vers: 'au petit déjeuner', part: 0.25 },
  dejeuner: { nom: 'Déjeuner', court: 'Midi', vers: 'au déjeuner', part: 0.35 },
  collation: { nom: 'Collation', court: 'Collation', vers: 'à la collation', part: 0.12 },
  diner: { nom: 'Dîner', court: 'Soir', vers: 'au dîner', part: 0.28 },
}
export const repasDeLHeure = (t: number): TypeRepas => { const h = new Date(t).getHours(); return h >= 4 && h < 11 ? 'petit-dejeuner' : h >= 11 && h < 15 ? 'dejeuner' : h >= 15 && h < 18 ? 'collation' : 'diner' }
