import Dexie, { type EntityTable } from 'dexie'
import { aEffacer, type CopieDatee } from '../domaine/copies.ts'
import { debutJour } from '../domaine/dates.ts'
import { nomLocal } from '../essai.ts'
import { creerSauvegarde, lireSauvegarde, restaurer, type Lecture, type Sauvegarde } from './sauvegarde.ts'
import { dernierEcrit } from './suivi.ts'

export interface Copie extends CopieDatee {
  seances: number
  routines: number
  repas: number
  poids: number
}
interface Contenu { id: string; donnees: ArrayBuffer; compresse: boolean }

/** Base à part : une erreur ou une restauration dans le carnet n'atteint pas ses copies. Même règle que la principale : on ajoute une version, on n'en modifie pas. */
class BaseCopies extends Dexie {
  copies!: EntityTable<Copie, 'id'>
  contenus!: EntityTable<Contenu, 'id'>
  constructor() {
    super(nomLocal('fonte-copies'))
    this.version(1).stores({ copies: 'id, t', contenus: 'id' })
  }
}
export const dbCopies = new BaseCopies()

const passer = (b: ArrayBuffer | string, f: CompressionStream | DecompressionStream) => new Response(new Blob([b]).stream().pipeThrough(f as ReadableWritablePair<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>)).arrayBuffer()

async function emballer(texte: string): Promise<Omit<Contenu, 'id'>> {
  if (typeof CompressionStream === 'undefined') return { donnees: new TextEncoder().encode(texte).buffer, compresse: false }
  return { donnees: await passer(texte, new CompressionStream('gzip')), compresse: true }
}
const deballer = async (c: Contenu) => new TextDecoder().decode(c.compresse ? await passer(c.donnees, new DecompressionStream('gzip')) : c.donnees)

/** Un carnet encore vide ne mérite pas de copie : elle prendrait la place d'une bonne. */
const vide = (s: Sauvegarde) => !['seances', 'routines', 'prises', 'mesures', 'machinesPerso', 'alimentsPerso', 'reglagesMachine'].some((t) => s.tables[t]?.length)

const ranger = (c: Copie, k: Contenu) => dbCopies.transaction('rw', dbCopies.copies, dbCopies.contenus, async () => {
  await dbCopies.copies.put(c)
  await dbCopies.contenus.put(k)
  const partent = aEffacer(await dbCopies.copies.toArray())
  await dbCopies.copies.bulkDelete(partent)
  await dbCopies.contenus.bulkDelete(partent)
})

let derniere = 0
/** Copie tout le carnet. Renvoie faux s'il n'y a rien à copier. */
export async function copier(cause: Copie['cause'] = 'auto'): Promise<boolean> {
  const debut = Date.now()
  const s = await creerSauvegarde()
  if (vide(s)) return false
  const k = await emballer(JSON.stringify(s))
  const id = crypto.randomUUID()
  const n = (t: string) => s.tables[t]?.length ?? 0
  const c: Copie = { id, t: debut, cause, seances: n('seances'), routines: n('routines'), repas: n('prises'), poids: k.donnees.byteLength }
  try { await ranger(c, { id, ...k }) } catch (e) {
    // Plus de place : la plus vieille laisse la sienne, puis on réessaie une fois.
    const v = (e as { name?: string; inner?: { name?: string } }), vieille = await dbCopies.copies.orderBy('t').first()
    if ((v.name !== 'QuotaExceededError' && v.inner?.name !== 'QuotaExceededError') || !vieille) throw e
    await dbCopies.copies.delete(vieille.id)
    await dbCopies.contenus.delete(vieille.id)
    await ranger(c, { id, ...k })
  }
  if (cause === 'auto') derniere = debut
  return true
}

export const listeCopies = () => dbCopies.copies.orderBy('t').reverse().toArray()

export async function texteCopie(id: string): Promise<string | null> {
  const c = await dbCopies.contenus.get(id)
  return c ? deballer(c) : null
}
export async function lireCopie(id: string): Promise<Lecture> {
  const t = await texteCopie(id)
  return t === null ? { ok: false, erreur: 'Cette copie n’existe plus.' } : lireSauvegarde(t)
}

/** Remplace le carnet, après avoir gardé une copie de ce qu'il contient : on peut revenir en arrière. */
export async function restaurerAvecFilet(s: Sauvegarde): Promise<void> {
  await copier('avant')
  await restaurer(s)
}

/** Quand quelqu'un d'autre prend le téléphone et repart de zéro : il ne doit pas trouver le carnet du précédent. */
export const viderCopies = () => dbCopies.transaction('rw', dbCopies.copies, dbCopies.contenus, async () => { await dbCopies.copies.clear(); await dbCopies.contenus.clear() })

const ECART = 5 * 60_000
const CALME = 20_000

/**
 * Copie toute seule : à la première ouverture du jour, peu après un changement (au plus toutes les 5 minutes),
 * et tout de suite quand on quitte l'appli. Sans bruit : un échec est retenté à l'occasion suivante.
 */
export function suivreCopies(): () => void {
  let minuterie: ReturnType<typeof setTimeout> | undefined
  let occupe: Promise<unknown> | null = null
  let vu = dernierEcrit()
  const faire = () => {
    if (occupe) return
    const t = dernierEcrit()
    occupe = copier().then(() => { vu = t }, () => {}).finally(() => { occupe = null })
  }
  const enPause = () => { if (document.visibilityState === 'hidden' && dernierEcrit() > vu) faire() }
  document.addEventListener('visibilitychange', enPause)
  const battre = setInterval(() => {
    const t = dernierEcrit()
    if (t > vu && Date.now() - t > CALME && Date.now() - derniere > ECART) faire()
  }, 10_000)
  minuterie = setTimeout(() => void dbCopies.copies.orderBy('t').filter((c) => c.cause === 'auto').last().then((c) => {
    derniere = c?.t ?? 0
    if (debutJour(derniere) !== debutJour(Date.now())) faire()
  }).catch(() => {}), 4000)
  return () => { clearTimeout(minuterie); clearInterval(battre); document.removeEventListener('visibilitychange', enPause) }
}
