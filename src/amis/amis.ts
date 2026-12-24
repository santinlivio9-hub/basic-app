import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback, useEffect, useState } from 'react'
import { db } from '../db/base.ts'
import { nomLocal } from '../essai.ts'
import { imageDefaut } from '../mascotte/Portrait.tsx'
import type { AccueilAmis, Personne, ProfilAmi, SeanceAmie, SeanceDetail } from './types.ts'

/**
 * Les amis vus du téléphone : on demande au serveur, on garde la réponse dans `db.amis`, et les écrans lisent cette copie.
 * Elle s'efface avec le compte, et ne part ni en ligne ni dans la sauvegarde.
 */
let demo: Promise<(quoi: string, donnees?: Record<string, unknown>) => unknown> | null = null
// La constante de construction elle-même : sans elle, ces personnes inventées partiraient aussi dans la vraie appli.
const lireDemo = !__ESSAI__ ? null : () => (demo ??= import('./demo.ts').then((m) => { const cle = nomLocal('fonte-demo-amis'); return m.creerDemo({ lire: () => localStorage.getItem(cle), ecrire: (t) => localStorage.setItem(cle, t) }) }))

async function appeler<T>(quoi: string, donnees: Record<string, unknown> = {}): Promise<T> {
  // Chargés à la demande : ouvrir l'accueil n'attend pas le code du compte.
  const [{ avecSession }, { demanderAmis, ErreurServeur }] = await Promise.all([import('../db/synchro.ts'), import('../compte/serveur.ts')])
  if (lireDemo) {
    const miennes = (await db.seances.where('etat').equals('terminee').toArray()).toSorted((a, b) => b.debut - a.debut).map((s): SeanceAmie => ({ id: s.id, nom: s.nom, debut: s.debut, fin: s.fin, exercices: s.exercices.map((e) => ({ exerciceId: e.exerciceId, machineId: e.machineId, nom: null, sens: null, series: e.series.filter((x) => x.valideeLe).map((x) => ({ type: x.type, charge: x.charge ?? undefined, reps: x.reps ?? undefined, dureeS: x.dureeS ?? undefined, distanceKm: x.distanceKm ?? undefined, cote: x.cote ?? undefined })) })) }))
    const r = structuredClone((await lireDemo())(quoi, { ...donnees, miennes })) as T & { erreur?: string }
    if (r?.erreur) throw new ErreurServeur(r.erreur)
    return r
  }
  return avecSession((a) => demanderAmis<T>(a, quoi, donnees))
}

const quiSuisJe = async () => { const c = await db.compte.get('compte'); return c?.connecte ? c.userId : null }
/** Garde une réponse, sauf si le compte a changé pendant l'attente : elle parle des amis de quelqu'un d'autre. */
const garder = (qui: string | null, lignes: { id: string; valeur: unknown; v?: string }[]) => db.transaction('rw', db.amis, db.compte, async () => {
  if (!qui || await quiSuisJe() !== qui) return
  const le = Date.now()
  await db.amis.bulkPut(lignes.map((l) => ({ ...l, le })))
})

const LOT = 40
/** Ne redemande que les images qui ont changé. `pied` : la mascotte en entier, pour une page de profil. */
async function majImages(qui: string | null, personnes: readonly Personne[], genre: 'img' | 'pied' = 'img'): Promise<void> {
  const voulues = new Map(personnes.filter((p) => p.v).map((p) => [p.id, p.v]))
  const ici = await db.amis.bulkGet([...voulues.keys()].map((id) => `${genre}:${id}`))
  for (const l of ici) if (l && l.v === voulues.get(l.id.slice(genre.length + 1))) voulues.delete(l.id.slice(genre.length + 1))
  const ids = [...voulues.keys()]
  for (let i = 0; i < ids.length; i += LOT) {
    const r = await appeler<{ id: string; v: string; image: string | null }[]>('images', { ids: ids.slice(i, i + LOT), grand: genre === 'pied' })
    await garder(qui, r.map((x) => ({ id: `${genre}:${x.id}`, v: x.v, valeur: x.image })))
  }
}

const MINUTE = 60_000, VIEUX = 60 * 86_400_000
let dernier = { qui: '', t: 0 }
let encours: Promise<void> | null = null
/** Relit l'écran des amis, au plus une fois par minute sauf après un geste. */
export async function rafraichir(force = false): Promise<void> {
  const qui = await quiSuisJe()
  if (!qui) return
  if (encours) { if (!force) return encours; await encours.catch(() => {}) }
  if (!force && dernier.qui === qui && Date.now() - dernier.t < MINUTE) return
  return (encours = (async () => {
    const e = await appeler<AccueilAmis>('accueil')
    dernier = { qui, t: Date.now() }
    await garder(qui, [{ id: 'etat', valeur: e }])
    if (!e.moi) return
    await majImages(qui, [e.moi, ...e.recues, ...e.amis, ...e.nouvelles, ...e.envoyees, ...e.suggestions])
    await db.amis.filter((l) => l.id !== 'etat' && l.id !== 'envoi' && l.le < Date.now() - VIEUX).delete()
  })().finally(() => { encours = null }))
}

/** Un geste, puis l'écran à jour. Lève l'erreur du serveur s'il refuse. */
export async function agir<T = unknown>(quoi: string, donnees: Record<string, unknown> = {}): Promise<T> {
  const r = await appeler<T>(quoi, donnees)
  await rafraichir(true).catch(() => {})
  return r
}

/** Bravo tout de suite à l'écran, puis en ligne. En cas de refus, on revient en arrière. */
export async function direBravo(qui: string, seance: string, oui: boolean): Promise<void> {
  const poser = (v: boolean) => db.amis.where('id').equals('etat').modify((l) => { for (const s of (l.valeur as AccueilAmis).fil ?? []) if (s.id === seance && s.qui === qui && s.moi !== v) { s.moi = v; s.bravos += v ? 1 : -1 } })
  await poser(oui)
  try { await appeler('bravo', { qui, seance, oui }) } catch (e) { await poser(!oui); throw e }
}
export const lireSeanceAmi = async (qui: string, seance: string): Promise<SeanceDetail> => {
  const s = await appeler<SeanceDetail>('seance', { qui, seance })
  await majImages(await quiSuisJe(), [s.auteur, ...s.bravos, ...s.commentaires]).catch(() => {})
  return s
}
export async function lireProfil(id: string): Promise<void> {
  const qui = await quiSuisJe(), p = await appeler<ProfilAmi>('profil', { qui: id })
  await garder(qui, [{ id: `profil:${id}`, valeur: p }])
  await Promise.all([majImages(qui, [p]), majImages(qui, [p], 'pied')])
}

export interface VueAmis { /** Nul tant que la base du téléphone n'a pas répondu. */ pret: boolean; connecte: boolean; e: AccueilAmis | undefined; /** Code de la dernière panne. */ souci: string; relire: () => void }
/** L'écran des amis, tenu à jour tant qu'on le regarde. `attente` : laisse passer l'ouverture de l'appli d'abord. */
export function useAmis(attente = 0): VueAmis {
  const x = useLiveQuery(async () => { const [c, l] = await Promise.all([db.compte.get('compte'), db.amis.get('etat')]); return { connecte: !!c?.connecte, e: l?.valeur as AccueilAmis | undefined } })
  const [souci, noter] = useState('')
  const connecte = !!x?.connecte
  const relire = useCallback(() => { if (document.visibilityState === 'visible') void rafraichir().then(() => noter(''), (e: unknown) => noter((e as { code?: string }).code ?? 'erreur')) }, [])
  useEffect(() => {
    if (!connecte) return
    const t = setTimeout(relire, attente)
    document.addEventListener('visibilitychange', relire)
    return () => { clearTimeout(t); document.removeEventListener('visibilitychange', relire) }
  }, [connecte, relire, attente])
  return { pret: !!x, connecte, e: connecte ? x?.e : undefined, souci, relire }
}

/** Image d'une personne : sa photo ou sa mascotte. En attendant, la mascotte d'origine, déjà dans l'appli. */
export function useVisage(p: Personne): string {
  const l = useLiveQuery(async () => (p.v ? await db.amis.get(`img:${p.id}`) : undefined), [p.id, p.v])
  return p.v && typeof l?.valeur === 'string' ? l.valeur : imageDefaut(p.perso, 'tete')
}
export function usePied(p: Personne): string {
  const l = useLiveQuery(async () => (p.v ? await db.amis.get(`pied:${p.id}`) : undefined), [p.id, p.v])
  return p.v && typeof l?.valeur === 'string' ? l.valeur : imageDefaut(p.perso, 'pied')
}
export const useProfil = (id: string) => useLiveQuery(async () => (await db.amis.get(`profil:${id}`))?.valeur as ProfilAmi | undefined ?? null, [id])
