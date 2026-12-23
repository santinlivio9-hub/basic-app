import type { Action } from '../mascotte/discussion.ts'
import type { Aliment } from '../catalogue/aliments.ts'
import { decaler } from '../domaine/nutrition.ts'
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
    if (trop > 0) await db.messages.bulkDelete(await db.messages.orderBy('t').limit(trop).primaryKeys())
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
