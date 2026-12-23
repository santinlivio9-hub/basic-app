import type { Action } from '../mascotte/discussion.ts'
import type { Aliment } from '../catalogue/aliments.ts'
import { decaler } from '../domaine/nutrition.ts'
import type { Carte } from '../domaine/ia.ts'
import { uid } from '../domaine/seance.ts'
import { db } from './base.ts'
import { majMascotte } from './mascotte.ts'
import { ajouterPrises } from './nutrition.ts'
import { MESURES, type Ecrit, type Message, type TypeMesure } from './types.ts'

/** Au-delà, les plus anciens s'effacent. */
const GARDES = 200

export async function ajouterMessages(l: Omit<Message, 'id' | 't'>[]): Promise<void> {
  await db.transaction('rw', db.messages, async () => {
    // Toujours après le dernier : l'ordre tient même si l'horloge recule.
    const t = Math.max(Date.now(), ((await db.messages.orderBy('t').last())?.t ?? 0) + 1)
    await db.messages.bulkAdd(l.map((m, i) => ({ ...m, id: uid(), t: t + i })))
    const trop = (await db.messages.count()) - GARDES
    // Les photos pèsent : on n'en garde que quelques-unes.
    if (l.some((m) => m.photo)) for (const m of (await db.messages.orderBy('t').reverse().filter((x) => !!x.photo).toArray()).slice(12)) await db.messages.update(m.id, { photo: undefined })
    if (trop > 0) await db.messages.bulkDelete(await db.messages.orderBy('t').limit(trop).primaryKeys())
  })
}
/** Écrit le repas de la carte au carnet. Deux appuis ne le notent qu'une fois. */
export async function noterCarte(id: string, jour: string): Promise<Carte | null> {
  return db.transaction('rw', [db.messages, db.prises, db.attente], async () => {
    const m = await db.messages.get(id)
    if (!m?.carte?.plats.length || m.fait) return null
    const { plats, repas, hier } = m.carte, t = Date.now()
    const prises = plats.map(({ id: a, ...x }, i) => ({ ...x, id: uid(), jour: hier ? decaler(jour, -1) : jour, repas, alimentId: a ?? 'estime', ajouteLe: t + i }))
    await db.prises.bulkAdd(prises)
    await db.messages.update(id, { fait: { prises: prises.map((p) => p.id) } })
    return m.carte
  })
}
export const majCarte = (id: string, carte: Carte) => db.messages.update(id, { carte })
/** Défait ce qu'un message a noté. */
export async function denoter(id: string): Promise<void> {
  await db.transaction('rw', [db.messages, db.prises, db.attente], async () => {
    const m = await db.messages.get(id)
    if (!m?.fait || !('prises' in m.fait)) return
    await db.prises.bulkDelete(m.fait.prises)
    await db.messages.update(id, { fait: undefined })
  })
}
export const effacerMessages = () => db.messages.clear()

/** Ce que la mascotte écrit à la demande. Renvoie de quoi l'annuler. « lancer » est l'affaire de l'écran. */
export async function executer(a: Action, jour: string, aliment: (id: string) => Aliment | undefined): Promise<Ecrit | undefined> {
  switch (a.type) {
    case 'prises': {
      const l = a.elements.flatMap((e) => { const x = aliment(e.id); return x ? [{ aliment: x, g: e.g }] : [] })
      return { prises: await ajouterPrises(a.hier ? decaler(jour, -1) : jour, a.repas, l) }
    }
    case 'poids': case 'mesure': {
      const type = a.type === 'poids' ? 'poids' : a.mesure
      if (!(type in MESURES)) return undefined
      const id = `${type}:${jour}`
      return db.transaction('rw', db.mesures, async () => {
        const avant = (await db.mesures.get(id)) ?? null
        await db.mesures.put({ id, type: type as TypeMesure, jour, valeur: a.valeur })
        return { mesure: id, avant }
      })
    }
    case 'ton': await majMascotte({ ton: a.ton }); return undefined
    case 'perso': await majMascotte({ perso: a.perso }); return undefined
    case 'annuler': await annuler(); return undefined
    case 'lancer': return undefined
  }
}

/** Défait la dernière chose notée par la discussion, et elle seule. */
async function annuler(): Promise<void> {
  await db.transaction('rw', [db.messages, db.prises, db.mesures], async () => {
    const m = await db.messages.orderBy('t').reverse().filter((x) => !!x.fait).first()
    if (!m?.fait) return
    if ('prises' in m.fait) await db.prises.bulkDelete(m.fait.prises)
    else if (m.fait.avant) await db.mesures.put(m.fait.avant)
    else await db.mesures.delete(m.fait.mesure)
    await db.messages.update(m.id, { fait: undefined })
  })
}
