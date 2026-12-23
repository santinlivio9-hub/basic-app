import type { ReglageMachine } from '../catalogue/charges.ts'
import type { Exercice } from '../catalogue/types.ts'
import { suggerer, type Suggestion } from '../domaine/progression.ts'
import { avecExercices, preparerSeries, remplacerExercice, terminer, uid } from '../domaine/seance.ts'
import type { ExerciceSeance, Fourchette, Seance, Serie, TypeSerie } from '../domaine/types.ts'
import { db } from './base.ts'
import { DISQUES_DEFAUT } from '../domaine/disques.ts'
import { lireDonnees, type Donnees } from './donnees.tsx'
import type { Club, Dossier, Prefs, ReglageExercice, Routine, RoutineExercice } from './types.ts'

// ——— Historique d'un exercice ———

export interface Passage {
  seance: Seance
  series: Serie[]
}

/** Séances terminées contenant l'exercice, la plus récente d'abord. */
export async function passages(exerciceId: string): Promise<Passage[]> {
  const s = await db.seances.where('exerciceIds').equals(exerciceId).toArray()
  return s
    .filter((x) => x.etat === 'terminee')
    .sort((a, b) => b.debut - a.debut)
    .map((seance) => ({ seance, series: seance.exercices.filter((e) => e.exerciceId === exerciceId).flatMap((e) => e.series) }))
}

export function conseiller(d: Donnees, e: Exercice, machineId: string, fourchette: Fourchette, historique: Serie[][]): Suggestion {
  const m = d.machine(machineId)
  return suggerer({
    historique,
    crans: d.crans(machineId),
    fourchette,
    sens: m?.sens ?? 'charge',
    predictible: e.mesure === 'charge' && m?.charges.mode !== 'corps',
  })
}

export async function preparerExercice(d: Donnees, plan: Omit<RoutineExercice, 'uid'>): Promise<ExerciceSeance | null> {
  const e = d.exercice(plan.exerciceId)
  if (!e) return null
  const r = d.reglageExercice(e.id)
  const fourchette = r?.fourchette ?? e.fourchette
  const hist = await passages(e.id)
  const passee = hist[0]?.series
  const base: Omit<ExerciceSeance, 'series'> = {
    uid: uid(), exerciceId: e.id, machineId: e.machineId, note: plan.note, reposS: r?.reposS ?? e.reposS, fourchette,
    parCote: r?.parCote ?? e.parCote, supersetId: plan.supersetId,
  }
  if (e.mesure !== 'charge') {
    const series = plan.series.map((type, i): Serie => {
      const avant = passee?.[i] ?? passee?.at(-1)
      return { uid: uid(), type, charge: null, reps: null, dureeS: avant?.dureeS ?? (e.mesure === 'cardio' ? 600 : 30), distanceKm: avant?.distanceKm ?? null, valideeLe: null }
    })
    return { ...base, series }
  }
  const crans = d.crans(e.machineId)
  const sansLest = d.machine(e.machineId)?.charges.mode === 'corps' ? (crans[0] ?? null) : null
  const series = preparerSeries(plan.series, passee, conseiller(d, e, e.machineId, fourchette, hist.slice(0, 3).map((h) => h.series)), crans)
  return { ...base, series: series.map((s) => (s.charge ? s : { ...s, charge: sansLest })) }
}

// ——— Séance ———

export const seanceEnCours = () => db.seances.where('etat').equals('en_cours').first()

export const SERIES_DEFAUT: TypeSerie[] = ['normale', 'normale', 'normale']
export const seriesDefaut = (e: Exercice): TypeSerie[] => (e.mesure === 'cardio' ? ['normale'] : SERIES_DEFAUT)

/** Démarre une séance. S'il y en a déjà une en cours, on la garde et on ne crée rien. */
export async function demarrerSeance(nom: string, plans: Omit<RoutineExercice, 'uid'>[], routineId: string | null = null): Promise<string> {
  const d = await lireDonnees()
  const exercices = (await Promise.all(plans.map((p) => preparerExercice(d, p)))).filter((e) => e !== null)
  return ouvrirSeance(d, nom, exercices, { routineId })
}

export function ouvrirSeance(d: Donnees, nom: string, exercices: ExerciceSeance[], plus: Pick<Seance, 'routineId' | 'coach'>): Promise<string> {
  return db.transaction('rw', db.seances, async () => {
    const deja = await seanceEnCours()
    if (deja) return deja.id
    const vide: Seance = {
      id: uid(), nom, ...plus, clubId: d.club.id, debut: Date.now(), fin: null, etat: 'en_cours', exercices: [], exerciceIds: [], chrono: null, exerciceActif: null, note: '', source: 'app',
    }
    const s = avecExercices(vide, exercices)
    await db.seances.add(s)
    return s.id
  })
}

export const demarrerRoutine = (r: Routine) => demarrerSeance(r.nom, r.exercices, r.id)

export const planDepuisSeance = (s: Seance): RoutineExercice[] =>
  s.exercices.map((e) => ({ uid: uid(), exerciceId: e.exerciceId, series: e.series.map((x) => x.type), supersetId: e.supersetId, note: e.note }))

export const refaireSeance = (s: Seance) => demarrerSeance(s.nom, planDepuisSeance(s), s.routineId)

/** Toute action passe par ici : lecture, calcul et écriture dans la même transaction, donc rien ne se perd. */
export const agir = (f: (s: Seance) => Seance): Promise<void> =>
  db.transaction('rw', db.seances, async () => {
    const s = await seanceEnCours()
    if (s) await db.seances.put(f(s))
  })

export async function ajouterExercices(ids: string[]): Promise<void> {
  const d = await lireDonnees()
  const nouveaux = (
    await Promise.all(ids.map((id) => { const e = d.exercice(id); return e ? preparerExercice(d, { exerciceId: id, series: seriesDefaut(e), supersetId: null, note: '' }) : null }))
  ).filter((e) => e !== null)
  await agir((s) => {
    const x = avecExercices(s, [...s.exercices, ...nouveaux])
    return { ...x, exerciceActif: nouveaux[0]?.uid ?? x.exerciceActif }
  })
}

export async function remplacer(ancien: ExerciceSeance, exerciceId: string): Promise<void> {
  const d = await lireDonnees()
  const restantes = ancien.series.filter((s) => s.valideeLe === null).map((s) => s.type)
  const nouveau = await preparerExercice(d, { exerciceId, series: restantes.length ? restantes : ['normale'], supersetId: null, note: '' })
  if (nouveau) await agir((s) => remplacerExercice(s, ancien.uid, nouveau))
}

export async function terminerSeance(): Promise<string | null> {
  const s = await seanceEnCours()
  if (!s) return null
  await db.seances.put(terminer(s, Date.now()))
  return s.id
}

export async function abandonnerSeance(): Promise<void> {
  const s = await seanceEnCours()
  if (s) await db.seances.delete(s.id)
}

/** Rouvre une séance terminée pour la corriger. */
export const rouvrirSeance = (s: Seance) => db.seances.update(s.id, { etat: 'en_cours', exerciceActif: s.exercices[0]?.uid ?? null })
export const supprimerSeance = (id: string) => db.seances.delete(id)

// ——— Routines ———

/** L'écran de bienvenue ne reviendra plus. Heure 0 : si le compte a déjà ses réglages en ligne, ce sont eux qui gagnent. */
export const fermerAccueil = () => db.transaction('rw', db.prefs, db.attente, async () => {
  await db.prefs.update('prefs', { accueilVu: true })
  await db.attente.put({ table: 'prefs', id: 'prefs', t: 0 })
})

export const nouvelleRoutine = (nom: string, exercices: RoutineExercice[], dossierId: string | null = null): Routine => {
  const t = Date.now()
  return { id: uid(), nom, dossierId, ordre: t, exercices, creeLe: t, modifieLe: t }
}

export const enregistrerRoutine = (r: Routine) => db.routines.put({ ...r, modifieLe: Date.now() })

export const supprimerRoutine = (id: string) => db.routines.delete(id)

/** Ajoute un programme entier : un dossier et ses routines, dans l'ordre. */
export async function ajouterProgramme(nom: string, seances: { nom: string; exercices: Omit<RoutineExercice, 'uid' | 'supersetId' | 'note'>[] }[]): Promise<void> {
  await db.transaction('rw', db.dossiers, db.routines, async () => {
    const dossierId = await creerDossier(nom)
    const t = Date.now()
    await db.routines.bulkAdd(seances.map((s, i) => ({ ...nouvelleRoutine(s.nom, s.exercices.map((e) => ({ uid: uid(), ...e, supersetId: null, note: '' })), dossierId), ordre: t + i })))
  })
}

export async function dupliquerRoutine(r: Routine): Promise<void> {
  const groupes = new Map<string, string>()
  const idGroupe = (g: string | null) => (g ? (groupes.get(g) ?? groupes.set(g, uid()).get(g)!) : null)
  await db.routines.add({ ...nouvelleRoutine(`${r.nom} (copie)`, r.exercices.map((e) => ({ ...e, uid: uid(), supersetId: idGroupe(e.supersetId) })), r.dossierId), ordre: r.ordre + 0.5 })
}

/** Réécrit l'ordre complet d'une liste de routines. */
export const ordonnerRoutines = (l: Routine[]) => db.routines.bulkPut(l.map((r, i) => ({ ...r, ordre: i })))

export async function creerDossier(nom: string): Promise<string> {
  const id = uid()
  await db.dossiers.add({ id, nom: nom.trim(), ordre: Date.now() })
  return id
}
export const renommerDossier = (id: string, nom: string) => db.dossiers.update(id, { nom: nom.trim() })
export const ordonnerDossiers = (l: Dossier[]) => db.dossiers.bulkPut(l.map((d, i) => ({ ...d, ordre: i })))

export const supprimerDossier = (id: string) =>
  db.transaction('rw', db.dossiers, db.routines, async () => {
    await db.routines.where('dossierId').equals(id).modify({ dossierId: null })
    await db.dossiers.delete(id)
  })

// ——— Réglages ———

export const majPrefs = (p: Partial<Prefs>) => db.prefs.update('prefs', p)
export const majClub = (id: string, p: Partial<Club>) => db.clubs.update(id, p)

/** Crée un club et le rend actif. */
export async function creerClub(nom: string): Promise<string> {
  const id = uid()
  await db.transaction('rw', db.clubs, db.prefs, async () => {
    await db.clubs.add({ id, nom, machines: [], disques: DISQUES_DEFAUT })
    await majPrefs({ clubActifId: id })
  })
  return id
}

/** Supprime un club et ses réglages. `suivant` devient actif s'il l'était. */
export const supprimerClub = (id: string, suivant: string) =>
  db.transaction('rw', db.clubs, db.reglagesMachine, db.prefs, async () => {
    await db.reglagesMachine.where('clubId').equals(id).delete()
    await db.clubs.delete(id)
    if ((await db.prefs.get('prefs'))?.clubActifId === id) await majPrefs({ clubActifId: suivant })
  })

export const basculerMachine = (clubId: string, machineId: string) =>
  db.clubs.where('id').equals(clubId).modify((c) => {
    c.machines = c.machines.includes(machineId) ? c.machines.filter((x) => x !== machineId) : [...c.machines, machineId]
  })

export async function majReglage(clubId: string, machineId: string, p: Partial<ReglageMachine>): Promise<void> {
  await db.transaction('rw', db.reglagesMachine, async () => {
    const r = (await db.reglagesMachine.get([clubId, machineId])) ?? { clubId, machineId, valeurs: {}, note: '' }
    await db.reglagesMachine.put({ ...r, ...p })
  })
}

export async function majReglageExercice(exerciceId: string, p: Partial<ReglageExercice>): Promise<void> {
  await db.transaction('rw', db.reglagesExercice, async () => {
    await db.reglagesExercice.put({ ...(await db.reglagesExercice.get(exerciceId)), ...p, exerciceId })
  })
}
