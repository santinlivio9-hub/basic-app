import type { Table } from 'dexie'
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

/** Les portraits se refont tout seuls ; la discussion est privée et reste sur ce téléphone. */
const HORS_FICHIER = new Set(['portraits', 'messages'])

export async function creerSauvegarde(): Promise<Sauvegarde> {
  const tables: Sauvegarde['tables'] = {}
  for (const t of db.tables) if (!HORS_FICHIER.has(t.name)) tables[t.name] = await t.toArray()
  for (const [table, champ] of IMAGES) tables[table] = await Promise.all((tables[table] as Record<string, unknown>[]).map(async (m) => (m[champ] ? { ...m, [champ]: await versTexte(m[champ] as Blob) } : m)))
  return { format: 'fonte', version: db.verno, date: new Date().toISOString(), tables }
}

export type Lecture = { ok: true; sauvegarde: Sauvegarde } | { ok: false; erreur: string }

export function lireSauvegarde(texte: string): Lecture {
  let x: Sauvegarde
  try { x = JSON.parse(texte) as Sauvegarde } catch { return { ok: false, erreur: 'Ce fichier est illisible ou incomplet.' } }
  if (x?.format !== 'fonte' || typeof x.tables !== 'object' || !Array.isArray(x.tables?.seances) || !Array.isArray(x.tables?.prefs) || !x.tables.prefs.length) return { ok: false, erreur: 'Ce fichier n’est pas une sauvegarde FONTE.' }
  if (x.version > db.verno) return { ok: false, erreur: 'Cette sauvegarde vient d’une version plus récente de FONTE. Mets l’appli à jour d’abord.' }
  return { ok: true, sauvegarde: x }
}

/** Remplace tout le contenu, en une seule transaction : en cas d'erreur, rien n'est modifié. */
export async function restaurer(s: Sauvegarde): Promise<void> {
  const avecImages = new Map(IMAGES.map(([table, champ]) => [table as string, (s.tables[table] ?? []).map((m) => { const p = (m as Record<string, unknown>)[champ]; return typeof p === 'string' ? { ...(m as object), [champ]: versBlob(p) } : m })]))
  await db.transaction('rw', db.tables, async () => {
    for (const t of db.tables as Table<unknown>[]) {
      await t.clear()
      const lignes = avecImages.get(t.name) ?? s.tables[t.name]
      if (lignes?.length) await t.bulkAdd(lignes)
    }
  })
}

/** Partage le fichier (feuille iOS : Fichiers, AirDrop…) ou le télécharge. Renvoie faux si l'utilisateur annule. */
export async function donnerFichier(nom: string, contenu: string, type = 'application/json'): Promise<boolean> {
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
