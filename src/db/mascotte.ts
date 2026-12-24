import type { Habits, Perso } from '../mascotte/garderobe.ts'
import { uid } from '../domaine/seance.ts'
import { db, MASCOTTE_DEFAUT } from './base.ts'
import type { Portrait, ReglageMascotte } from './types.ts'

export const majMascotte = (p: Partial<ReglageMascotte>) => db.transaction('rw', db.mascotte, async () => { await db.mascotte.put({ ...MASCOTTE_DEFAUT, ...(await db.mascotte.get('mascotte')), ...p }) })

export const garderTenue = (nom: string, perso: Perso, habits: Habits, image: Blob | null) => db.tenues.add({ id: uid(), nom: nom.trim(), perso, habits, creeLe: Date.now(), ...(image ? { image } : {}) })
export const supprimerTenue = (id: string) => db.tenues.delete(id)

/** Remplace des images, une par humeur : l'ancienne reste visible tant que la nouvelle n'est pas faite. */
export const garderPortraits = (l: Portrait[]) => db.portraits.bulkPut(l)
/** Humeurs déjà photographiées dans cette tenue. */
export const portraitsAJour = async (perso: Perso, cle: string) => new Set((await db.portraits.where('perso').equals(perso).toArray()).filter((p) => p.cle === cle).map((p) => p.humeur))
