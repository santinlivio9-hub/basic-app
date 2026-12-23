import { ALIMENTS, type Aliment } from '../catalogue/aliments.ts'
import { decaler, type Profil, type TypeRepas } from '../domaine/nutrition.ts'
import { normaliser, pertinence } from '../domaine/recherche.ts'
import { uid } from '../domaine/seance.ts'
import { db } from './base.ts'
import type { AlimentPerso, Prise, TypeMesure } from './types.ts'

export const PROFIL_DEFAUT: Profil = { id: 'profil', prenom: '', naissance: null, sexe: null, tailleCm: null, activite: 'modere', objectif: 'maintien', rythme: 'doux', poidsVise: null, quotaManuel: null, recalage: true }

export const majProfil = (p: Partial<Profil>) => db.transaction('rw', db.profil, async () => { await db.profil.put({ ...PROFIL_DEFAUT, ...(await db.profil.get('profil')), ...p }) })

export const noterMesure = (type: TypeMesure, jour: string, valeur: number) => db.mesures.put({ id: `${type}:${jour}`, type, jour, valeur })
export const supprimerMesure = (id: string) => db.mesures.delete(id)

export async function ajouterPrises(jour: string, repas: TypeRepas, l: { aliment: Aliment; g: number }[]): Promise<string[]> {
  const t = Date.now()
  const prises = l.map(({ aliment: a, g }, i): Prise => ({ id: uid(), jour, repas, alimentId: a.id, nom: a.nom, grammes: g, kcal: a.kcal, p: a.p, g: a.g, l: a.l, ajouteLe: t + i }))
  await db.prises.bulkAdd(prises)
  return prises.map((p) => p.id)
}
export const majPrise = (id: string, p: Partial<Pick<Prise, 'grammes' | 'repas'>>) => db.prises.update(id, p)
export const supprimerPrises = (ids: string[]) => db.prises.bulkDelete(ids)
export const remettrePrise = (p: Prise) => db.prises.put(p)

/** Recopie un repas (ou toute la journée) de la veille. Renvoie ce qui a été ajouté. */
export async function recopierVeille(jour: string, repas?: TypeRepas): Promise<string[]> {
  const l = (await db.prises.where('jour').equals(decaler(jour, -1)).toArray()).filter((p) => !repas || p.repas === repas)
  const t = Date.now()
  const copies = l.map((p, i) => ({ ...p, id: uid(), jour, ajouteLe: t + i }))
  await db.prises.bulkAdd(copies)
  return copies.map((p) => p.id)
}

export async function garderAliment(a: Omit<AlimentPerso, 'id' | 'perso' | 'creeLe'> & { id?: string }): Promise<AlimentPerso> {
  const x: AlimentPerso = { ...a, id: a.id ?? uid(), perso: true, creeLe: Date.now() }
  await db.alimentsPerso.put(x)
  return x
}
export const supprimerAliment = (id: string) => db.alimentsPerso.delete(id)
/** Une valeur estimée par la discussion n'est dans aucun catalogue : elle devient un aliment à soi, pour pouvoir resservir. */
export async function garderRepas(nom: string, prises: Prise[]): Promise<void> {
  const elements: { alimentId: string; g: number }[] = []
  for (const p of prises) elements.push({ alimentId: p.alimentId === 'estime' ? (await garderAliment({ nom: p.nom, categorie: 'plats', kcal: p.kcal, p: p.p, g: p.g, l: p.l, portion: { nom: '1 portion', g: p.grammes } })).id : p.alimentId, g: p.grammes })
  await db.repasPerso.add({ id: uid(), nom: nom.trim(), elements, creeLe: Date.now() })
}
export const supprimerRepas = (id: string) => db.repasPerso.delete(id)

/** Recherche tolérante. Sans texte : les aliments déjà mangés, les plus fréquents d'abord. */
export function chercherAliments(q: string, perso: Aliment[], recents: Prise[], categorie: string | null): Aliment[] {
  const tous = [...perso, ...ALIMENTS].filter((a) => !categorie || a.categorie === categorie)
  const fois = new Map<string, number>()
  for (const p of recents) fois.set(p.alimentId, (fois.get(p.alimentId) ?? 0) + 1)
  if (!normaliser(q)) return categorie ? tous : tous.filter((a) => fois.has(a.id)).sort((a, b) => fois.get(b.id)! - fois.get(a.id)!)
  return tous
    .map((a) => { const s = pertinence(q, [{ texte: a.nom, poids: 1 }]); return { a, s: s && s + Math.min(0.2, (fois.get(a.id) ?? 0) * 0.05) + (a.perso ? 0.1 : 0) } })
    .filter((x) => x.s > 0)
    .sort((x, y) => y.s - x.s || x.a.nom.length - y.a.nom.length)
    .map((x) => x.a)
}
