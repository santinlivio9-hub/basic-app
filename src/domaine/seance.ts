import { demarrerChrono } from './chrono.ts'
import { cranPrecedent, memeCharge } from './crans.ts'
import type { Suggestion } from './progression.ts'
import type { Charge, ExerciceSeance, Seance, Serie, TypeSerie } from './types.ts'

export const uid = (): string => crypto.randomUUID()

// ——— Préparation ———

const parType = (series: Serie[], t: TypeSerie) => series.filter((s) => s.type === t)

/** Série équivalente de la séance précédente : même type, même rang dans ce type. */
export function seriePrecedente(series: Serie[], index: number, passee: Serie[] | undefined): Serie | null {
  const s = series[index]
  if (!s || !passee) return null
  const rang = parType(series.slice(0, index), s.type).length
  return parType(passee, s.type)[rang] ?? null
}

/** Préremplit les séries prévues : suggestion pour les normales, dernière fois pour les autres. */
export function preparerSeries(types: TypeSerie[], passee: Serie[] | undefined, suggestion: Suggestion, crans: Charge[]): Serie[] {
  const rangs: Partial<Record<TypeSerie, number>> = {}
  return types.map((type) => {
    const rang = rangs[type] ?? 0
    rangs[type] = rang + 1
    const avant = passee ? parType(passee, type) : []
    const memeRang = avant[rang] ?? avant.at(-1)
    const vise = suggestion.series[Math.min(rang, suggestion.series.length - 1)]!
    const base: Serie = { uid: uid(), type, charge: vise.charge, reps: vise.reps, valideeLe: null }
    if (type === 'normale') return base
    if (memeRang) return { ...base, charge: memeRang.charge, reps: memeRang.reps }
    if (type === 'echauffement') return { ...base, charge: vise.charge ? (cranPrecedent(crans, vise.charge.exact * 0.55) ?? crans[0] ?? vise.charge) : null, reps: 12 }
    return base
  })
}

// ——— Modifications (toutes sans effet de bord) ———

const majExercice = (s: Seance, exUid: string, f: (e: ExerciceSeance) => ExerciceSeance): Seance => avecExercices(s, s.exercices.map((e) => (e.uid === exUid ? f(e) : e)))

export function avecExercices(s: Seance, exercices: ExerciceSeance[]): Seance {
  const propres = normaliserSupersets(exercices)
  const actif = propres.some((e) => e.uid === s.exerciceActif) ? s.exerciceActif : (propres[0]?.uid ?? null)
  return { ...s, exercices: propres, exerciceIds: [...new Set(propres.map((e) => e.exerciceId))], exerciceActif: actif }
}

export const nbValidees = (e: ExerciceSeance): number => e.series.filter((s) => s.valideeLe !== null).length
export const prochaineSerie = (e: ExerciceSeance): Serie | null => e.series.find((s) => s.valideeLe === null) ?? null

/** Exercice suivant dans une supersérie : celui qui a le moins de séries faites, en tournant après `e`. */
function suivantDuGroupe(s: Seance, e: ExerciceSeance): ExerciceSeance | null {
  if (!e.supersetId) return null
  const groupe = s.exercices.filter((x) => x.supersetId === e.supersetId)
  const i = groupe.findIndex((x) => x.uid === e.uid)
  const reste = [...groupe.slice(i + 1), ...groupe.slice(0, i + 1)].filter((x) => prochaineSerie(x))
  if (!reste.length) return null
  const min = Math.min(...reste.map(nbValidees))
  return reste.find((x) => nbValidees(x) === min)!
}

export function validerSerie(s: Seance, exUid: string, serieUid: string, maintenant: number): Seance {
  const apres = majExercice(s, exUid, (e) => ({ ...e, series: e.series.map((x) => (x.uid === serieUid ? { ...x, valideeLe: maintenant } : x)) }))
  const e = apres.exercices.find((x) => x.uid === exUid)
  if (!e) return s
  const suivant = suivantDuGroupe(apres, e)
  // Pas de repos au milieu d'un tour de supersérie, ni avant une série dégressive.
  const tourEnCours = suivant !== null && suivant.uid !== e.uid && nbValidees(suivant) < nbValidees(e)
  const enchaine = prochaineSerie(e)?.type === 'degressive' && !suivant
  const chrono = tourEnCours || enchaine ? null : demarrerChrono(exUid, e.reposS, maintenant)
  return { ...apres, chrono, exerciceActif: suivant?.uid ?? exUid }
}

export const annulerSerie = (s: Seance, exUid: string, serieUid: string): Seance =>
  ({ ...majExercice(s, exUid, (e) => ({ ...e, series: e.series.map((x) => (x.uid === serieUid ? { ...x, valideeLe: null } : x)) })), chrono: null })

/** Modifie une série. Une nouvelle charge ou un nouveau nombre de répétitions se reporte sur les séries suivantes du même type qui avaient la même valeur. */
export function modifierSerie(s: Seance, exUid: string, serieUid: string, patch: Partial<Serie>): Seance {
  return majExercice(s, exUid, (e) => {
    const i = e.series.findIndex((x) => x.uid === serieUid)
    const cible = e.series[i]
    if (!cible) return e
    return {
      ...e,
      series: e.series.map((x, j) => {
        if (j === i) return { ...x, ...patch }
        if (cible.valideeLe !== null || j < i || x.valideeLe !== null || x.type !== cible.type) return x
        const memeKg = x.charge === cible.charge || memeCharge(x.charge, cible.charge)
        return { ...x, ...(patch.charge !== undefined && memeKg ? { charge: patch.charge } : {}), ...(patch.reps !== undefined && x.reps === cible.reps ? { reps: patch.reps } : {}) }
      }),
    }
  })
}

export const ajouterSerie = (s: Seance, exUid: string): Seance =>
  majExercice(s, exUid, (e) => {
    const d = e.series.at(-1)
    const type: TypeSerie = !d || d.type === 'echauffement' ? 'normale' : d.type
    const nouvelle: Serie = { uid: uid(), type, charge: d?.charge ?? null, reps: d?.reps ?? e.fourchette.min, dureeS: d?.dureeS ?? null, distanceKm: d?.distanceKm ?? null, valideeLe: null }
    return { ...e, series: [...e.series, nouvelle] }
  })

export const supprimerSerie = (s: Seance, exUid: string, serieUid: string): Seance =>
  majExercice(s, exUid, (e) => ({ ...e, series: e.series.filter((x) => x.uid !== serieUid) }))

export function deplacer<T>(liste: T[], i: number, vers: number): T[] {
  if (vers < 0 || vers >= liste.length || i === vers) return liste
  const l = [...liste]
  l.splice(vers, 0, ...l.splice(i, 1))
  return l
}

interface Groupable { supersetId: string | null }

/** Une supersérie est un bloc d'exercices voisins : on défait ce qui a été séparé. */
export function normaliserSupersets<T extends Groupable>(liste: T[]): T[] {
  const vus = new Set<string>()
  const res = [...liste]
  for (let i = 0; i < res.length; ) {
    const id = res[i]!.supersetId
    let j = i + 1
    while (id && j < res.length && res[j]!.supersetId === id) j++
    if (id) {
      const nouvel = j - i < 2 ? null : vus.has(id) ? uid() : id
      for (let k = i; k < j; k++) if (res[k]!.supersetId !== nouvel) res[k] = { ...res[k]!, supersetId: nouvel }
      vus.add(id)
    }
    i = j
  }
  return res
}

/** Lie ou délie l'élément `i` et le suivant. */
export function basculerSuperset<T extends Groupable>(liste: T[], i: number): T[] {
  const a = liste[i]
  const b = liste[i + 1]
  if (!a || !b) return liste
  if (a.supersetId && a.supersetId === b.supersetId) {
    const nouveau = uid()
    let suite = true
    return normaliserSupersets(liste.map((x, k) => {
      if (k <= i) return x
      suite = suite && x.supersetId === a.supersetId
      return suite ? { ...x, supersetId: nouveau } : x
    }))
  }
  const id = a.supersetId ?? uid()
  const ancien = b.supersetId
  return normaliserSupersets(liste.map((x, k) => (k === i || k === i + 1 || (ancien && x.supersetId === ancien) ? { ...x, supersetId: id } : x)))
}

/**
 * Remplace un exercice par un autre. Les séries déjà faites restent sur l'ancien,
 * les séries restantes passent sur le nouveau.
 */
export function remplacerExercice(s: Seance, exUid: string, nouveau: ExerciceSeance): Seance {
  const i = s.exercices.findIndex((e) => e.uid === exUid)
  const ancien = s.exercices[i]
  if (!ancien) return s
  const faites = ancien.series.filter((x) => x.valideeLe !== null)
  const remplacant = { ...nouveau, supersetId: ancien.supersetId }
  const garde = faites.length ? [{ ...ancien, series: faites }] : []
  const liste = [...s.exercices.slice(0, i), ...garde, remplacant, ...s.exercices.slice(i + 1)]
  return { ...avecExercices(s, liste), exerciceActif: remplacant.uid }
}

/** Clôt la séance : seules les séries validées sont gardées. Une séance rouverte garde son heure de fin. */
export function terminer(s: Seance, maintenant: number): Seance {
  const exercices = s.exercices.map((e) => ({ ...e, series: e.series.filter((x) => x.valideeLe !== null) })).filter((e) => e.series.length > 0)
  return { ...avecExercices(s, exercices), etat: 'terminee', fin: s.fin ?? maintenant, chrono: null, exerciceActif: null }
}
