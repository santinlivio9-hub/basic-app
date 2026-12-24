import { liveQuery, type Table } from 'dexie'
import { ErreurServeur, envoyerDocuments, lireDroits, lireFiche, fermerSession, lireDocuments, prolonger, type Document, type Envoi, type Session } from '../compte/serveur.ts'
import { DISQUES_DEFAUT } from '../domaine/disques.ts'
import { ESSAI, nomLocal } from '../essai.ts'
import { db, PREFS_DEFAUT } from './base.ts'
import { viderCopies } from './copies.ts'
import { imagesEnTexte, texteEnImages } from './sauvegarde.ts'
import { estSuivie, SUIVIES, versCle, versId, type Suivie } from './suivi.ts'
import type { Attente, Compte } from './types.ts'

export type Resultat = 'ok' | 'sans-compte' | 'reseau' | 'session' | 'erreur'

const suivie = (t: Suivie) => db.table(t) as Table<Record<string, unknown>, unknown>
const TOUTES = [...SUIVIES, 'attente', 'compte']

/** Un seul échange à la fois, même avec deux onglets : le jeton de prolongation ne sert qu'une fois. */
const seul = <T>(f: () => Promise<T>): Promise<T> => (globalThis.navigator?.locks ? navigator.locks.request(nomLocal('fonte-compte'), f) as Promise<T> : f())

async function jeton(c: Compte): Promise<string> {
  if (c.expire - Date.now() > 60_000) return c.acces
  try {
    const s = await prolonger(c.refresh)
    await db.compte.update('compte', { acces: s.acces, refresh: s.refresh, expire: s.expire })
    return s.acces
  } catch (e) {
    // Seul un refus du serveur ferme la session : une panne ou une coupure ne déconnecte pas.
    throw e instanceof ErreurServeur && !['reseau', 'serveur', 'over_request_rate_limit'].includes(e.code) ? new ErreurServeur('session') : e
  }
}

/** Appelle le serveur avec une session valable. */
export const avecSession = <T>(f: (acces: string) => Promise<T>): Promise<T> => seul(async () => {
  const c = await db.compte.get('compte')
  if (!c?.connecte) throw new ErreurServeur('session')
  return f(await jeton(c))
})

/** Appelée avec le nom des routines envoyées depuis la page d'administration. */
let recu: (noms: string[]) => void = () => {}
export const quandRecu = (f: (noms: string[]) => void): void => { recu = f }

/** Pose les lignes reçues. Une ligne modifiée ici plus tard que là-bas reste : elle partira à l'envoi. */
async function poser(docs: Document[], appareil: string, curseur: number): Promise<void> {
  const lots = new Map<Suivie, { doc: Document; ligne: Record<string, unknown> | null }[]>()
  for (const doc of docs) if (doc.appareil !== appareil && estSuivie(doc.nom_table)) {
    const l = lots.get(doc.nom_table) ?? []
    l.push({ doc, ligne: doc.data && texteEnImages(doc.nom_table, doc.data) })
    lots.set(doc.nom_table, l)
  }
  await db.transaction('rw', TOUTES, async () => {
    for (const [table, l] of lots) {
      const ici = await db.attente.bulkGet(l.map((x) => [table, x.doc.id] as [string, string]))
      const bons = l.filter((x, i) => !ici[i] || ici[i]!.t <= x.doc.modifie_le)
      await suivie(table).bulkPut(bons.flatMap((x) => (x.ligne ? [x.ligne] : [])))
      await suivie(table).bulkDelete(bons.filter((x) => !x.ligne).map((x) => versCle(x.doc.id)))
      await db.attente.bulkDelete(bons.map((x) => [table, x.doc.id] as [string, string]))
    }
    await db.compte.update('compte', { curseur })
  })
}

const LOT = 200
async function recevoir(acces: string, c: Compte): Promise<void> {
  // Une version plus récente de l'appli connaît peut-être des tables ignorées jusqu'ici : on relit tout.
  let curseur = c.schema === db.verno ? c.curseur : 0
  for (;;) {
    const docs = await lireDocuments(acces, curseur, LOT)
    if (docs.length) await poser(docs, c.appareil, (curseur = docs.at(-1)!.version))
    // Au premier échange, tout arrive d'un coup : rien n'est nouveau.
    const envoyees = c.curseur ? docs.filter((d) => d.appareil === 'admin' && d.nom_table === 'routines' && d.data) : []
    if (envoyees.length) recu(envoyees.map((d) => String(d.data!.nom)))
    if (docs.length < LOT) break
  }
  if (c.schema !== db.verno) await db.compte.update('compte', { schema: db.verno })
}

/** Ce qui peut partir. La séance en cours attend d'être terminée. De l'appli de test, rien ne part. */
export async function aEnvoyer(): Promise<Attente[]> {
  if (ESSAI) return []
  const [l, enCours] = await Promise.all([db.attente.toArray(), db.seances.where('etat').equals('en_cours').primaryKeys()])
  return enCours.length ? l.filter((a) => a.table !== 'seances' || !enCours.includes(a.id)) : l
}

const POIDS_MAX = 1_500_000
async function envoyer(acces: string, appareil: string): Promise<void> {
  const reste = await aEnvoyer()
  while (reste.length) {
    const docs: Envoi[] = [], partis: Attente[] = []
    for (let poids = 0; reste.length && docs.length < LOT && poids < POIDS_MAX;) {
      const a = reste.shift()!
      const ligne = estSuivie(a.table) ? await suivie(a.table).get(versCle(a.id)) : undefined
      const data = ligne ? await imagesEnTexte(a.table, ligne) : null
      poids += data ? JSON.stringify(data).length : 60
      docs.push({ nom_table: a.table, id: a.id, data, modifie_le: a.t })
      partis.push(a)
    }
    await envoyerDocuments(acces, docs, appareil)
    // Une ligne retouchée pendant l'envoi garde sa place dans la file.
    await db.transaction('rw', db.attente, async () => {
      const l = await db.attente.bulkGet(partis.map((a) => [a.table, a.id] as [string, string]))
      await db.attente.bulkDelete(partis.filter((a, i) => l[i]?.t === a.t).map((a) => [a.table, a.id] as [string, string]))
    })
  }
}

/** Si les droits ne répondent pas, on garde les derniers connus : le carnet passe avant la boutique. */
const majDroits = async (acces: string) => { const droits = await lireDroits(acces).catch(() => null); if (droits) await db.compte.update('compte', { droits }) }
/** Relit les droits tout de suite, après un achat ou une demande. */
export const relireDroits = () => avecSession(majDroits)

let enCours: Promise<Resultat> | null = null
/** Reçoit puis envoie. Ne lève jamais d'erreur : l'appli marche pareil sans réseau. */
export function synchroniser(): Promise<Resultat> {
  return (enCours ??= seul(async (): Promise<Resultat> => {
    const c = await db.compte.get('compte')
    if (!c?.connecte) return 'sans-compte'
    try {
      const acces = await jeton(c)
      const [fiche] = await Promise.all([lireFiche(acces), majDroits(acces)])
      await db.compte.update('compte', { fiche })
      await recevoir(acces, c)
      await envoyer(acces, c.appareil)
      await db.compte.update('compte', { derniere: Date.now(), souci: null })
      return 'ok'
    } catch (e) {
      const code = e instanceof ErreurServeur ? e.code : 'erreur'
      const r: Resultat = code === 'reseau' || code === 'session' ? code : 'erreur'
      await db.compte.update('compte', { souci: r })
      return r
    }
  }).finally(() => { enCours = null }))
}

/** Le téléphone porte-t-il le carnet d'un autre compte ? */
export async function carnetDUnAutre(userId: string): Promise<boolean> {
  const c = await db.compte.get('compte')
  return !!c && c.userId !== userId
}

/**
 * Relie ce téléphone au compte. Ce qui est déjà ici est ajouté au carnet en ligne ;
 * quand une même ligne existe des deux côtés, celle du compte gagne (son heure est toujours plus récente que 0).
 */
export async function relier(s: Session, repartirDeZero = false): Promise<void> {
  const fiche = await lireFiche(s.acces)
  if (repartirDeZero) await viderCopies()
  await db.transaction('rw', [...TOUTES, 'messages', 'portraits', 'amis'], async () => {
    const avant = await db.compte.get('compte')
    if (avant?.userId === s.userId) {
      await db.compte.update('compte', { ...s, fiche, connecte: true, souci: null })
      return
    }
    await db.amis.clear()
    if (repartirDeZero) {
      for (const t of [...SUIVIES, 'messages', 'portraits']) await db.table(t).clear()
      await db.clubs.add({ id: 'club-1', nom: 'Mon club', machines: [], disques: DISQUES_DEFAUT })
      await db.prefs.add(PREFS_DEFAUT)
    }
    await db.attente.clear()
    for (const table of SUIVIES) await db.attente.bulkPut((await suivie(table).toCollection().primaryKeys()).map((c) => ({ table, id: versId(c), t: 0 })))
    await db.compte.put({ id: 'compte', ...s, fiche, connecte: true, appareil: crypto.randomUUID(), curseur: 0, schema: db.verno, derniere: null, souci: null })
  })
}

/** Les données restent sur le téléphone. On garde à qui elles sont, pour ne jamais les mêler au carnet d'un autre. */
export async function delier(): Promise<void> {
  const c = await db.compte.get('compte')
  if (!c) return
  await db.amis.clear()
  await db.compte.update('compte', { connecte: false, acces: '', refresh: '', expire: 0 })
  if (c.acces) await fermerSession(c.acces).catch(() => {})
}

/** Après suppression du compte en ligne : le téléphone redevient un carnet sans compte. */
export const oublierCompte = async () => { await db.amis.clear(); await db.compte.delete('compte') }

/** Échange dès qu'il y a de quoi : au démarrage, au retour dans l'appli, au retour du réseau, et peu après une écriture. */
export function suivreCompte(): () => void {
  let minuterie: ReturnType<typeof setTimeout> | undefined
  const bientot = (ms: number) => { clearTimeout(minuterie); minuterie = setTimeout(() => void synchroniser(), ms) }
  const tout = () => bientot(0)
  addEventListener('online', tout)
  document.addEventListener('visibilitychange', tout)
  const abo = liveQuery(async () => ((await db.compte.get('compte'))?.connecte ? (await aEnvoyer()).reduce((m, a) => Math.max(m, a.t), -1) : -1)).subscribe({ next: (t) => { if (t >= 0) bientot(3000) }, error: () => {} })
  bientot(1500)
  return () => { clearTimeout(minuterie); abo.unsubscribe(); removeEventListener('online', tout); document.removeEventListener('visibilitychange', tout) }
}
