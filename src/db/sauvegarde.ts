import type { Table } from 'dexie'
import { imageValable } from '../domaine/images.ts'
import { db } from './base.ts'

export interface Sauvegarde {
  format: 'fonte'
  version: number
  date: string
  tables: Record<string, unknown[]>
}

const versTexte = async (b: Blob): Promise<string> => {
  const o = new Uint8Array(await b.arrayBuffer())
  let s = ''
  for (let i = 0; i < o.length; i += 8192) s += String.fromCharCode(...o.subarray(i, i + 8192))
  return `data:${b.type};base64,${btoa(s)}`
}
const versBlob = (t: string): Blob => {
  const [tete, corps] = t.split(',') as [string, string]
  return new Blob([Uint8Array.from(atob(corps), (c) => c.charCodeAt(0))], { type: /data:([^;]*)/.exec(tete)?.[1] ?? '' })
}

/** Champs qui portent une image : gardés en texte dans le fichier. */
const IMAGES = [['machinesPerso', 'photo'], ['tenues', 'image']] as const

/** Les portraits se refont tout seuls ; la discussion et ce qu'on voit de ses amis restent sur ce téléphone. */
const HORS_FICHIER = new Set(['portraits', 'messages', 'amis', 'attente', 'compte'])
/** Une restauration n'y touche pas : la file d'envoi se remplit toute seule avec ce qui change. */
const INTOUCHABLES = new Set(['messages', 'amis', 'attente', 'compte'])

const champImage = (table: string) => IMAGES.find(([t]) => t === table)?.[1]
/** Ligne prête à devenir du JSON. */
export async function imagesEnTexte(table: string, ligne: Record<string, unknown>): Promise<Record<string, unknown>> {
  const c = champImage(table)
  if (!c || !(ligne[c] instanceof Blob)) return ligne
  // Une image que la base refuserait bloquerait tout l'envoi : la ligne part sans elle.
  const { [c]: image, ...reste } = ligne
  const texte = await versTexte(image as Blob)
  return imageValable(texte) ? { ...reste, [c]: texte } : reste
}
export function texteEnImages(table: string, ligne: Record<string, unknown>): Record<string, unknown> {
  const c = champImage(table)
  if (!c || ligne[c] === undefined) return ligne
  // Une fausse image, venue d'un fichier trafiqué, est laissée de côté ; le reste de la ligne est gardé.
  const { [c]: image, ...reste } = ligne
  return imageValable(image) ? { ...reste, [c]: versBlob(image) } : reste
}

export async function creerSauvegarde(): Promise<Sauvegarde> {
  const tables: Sauvegarde['tables'] = {}
  for (const t of db.tables) if (!HORS_FICHIER.has(t.name)) tables[t.name] = await Promise.all((await t.toArray()).map((l) => imagesEnTexte(t.name, l as Record<string, unknown>)))
  return { format: 'fonte', version: db.verno, date: new Date().toISOString(), tables }
}

export type Lecture = { ok: true; sauvegarde: Sauvegarde } | { ok: false; erreur: string }

export function lireSauvegarde(texte: string): Lecture {
  let x: Sauvegarde
  try { x = JSON.parse(texte) as Sauvegarde } catch { return { ok: false, erreur: 'Ce fichier est illisible ou incomplet.' } }
  if (x?.format !== 'fonte' || typeof x.tables !== 'object' || !Array.isArray(x.tables?.seances) || !Array.isArray(x.tables?.prefs) || !x.tables.prefs.length) return { ok: false, erreur: 'Ce fichier n’est pas une sauvegarde Rato Track.' }
  if (x.version > db.verno) return { ok: false, erreur: 'Cette sauvegarde vient d’une version plus récente de Rato Track. Mets l’appli à jour d’abord.' }
  return { ok: true, sauvegarde: x }
}

/** Remplace tout le contenu, en une seule transaction : en cas d'erreur, rien n'est modifié. */
export async function restaurer(s: Sauvegarde): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    for (const t of db.tables as Table<unknown>[]) {
      if (INTOUCHABLES.has(t.name)) continue
      await t.clear()
      const lignes = HORS_FICHIER.has(t.name) ? [] : s.tables[t.name]?.map((l) => texteEnImages(t.name, l as Record<string, unknown>))
      if (lignes?.length) await t.bulkAdd(lignes)
    }
  })
}

/** Partage le fichier (feuille iOS : Fichiers, AirDrop…) ou le télécharge. Renvoie faux si l'utilisateur annule. */
export async function donnerFichier(nom: string, contenu: string | Blob, type = 'application/json'): Promise<boolean> {
  const f = new File([contenu], nom, { type })
  if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ files: [f] }); return true } catch (e) { if ((e as Error).name === 'AbortError') return false }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(f)
  a.download = nom
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000)
  return true
}
