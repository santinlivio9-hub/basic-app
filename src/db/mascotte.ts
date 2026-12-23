import type { Habits, Perso } from '../mascotte/garderobe.ts'
import { uid } from '../domaine/seance.ts'
import { db, MASCOTTE_DEFAUT } from './base.ts'
import type { Portrait, ReglageMascotte } from './types.ts'

export const majMascotte = (p: Partial<ReglageMascotte>) => db.transaction('rw', db.mascotte, async () => { await db.mascotte.put({ ...MASCOTTE_DEFAUT, ...(await db.mascotte.get('mascotte')), ...p }) })

export const garderTenue = (nom: string, perso: Perso, habits: Habits, image: Blob | null) => db.tenues.add({ id: uid(), nom: nom.trim(), perso, habits, creeLe: Date.now(), ...(image ? { image } : {}) })
export const supprimerTenue = (id: string) => db.tenues.delete(id)

/** Remplace les images d'un personnage. */
export const garderPortraits = (perso: Perso, l: Portrait[]) => db.transaction('rw', db.portraits, async () => { await db.portraits.where('perso').equals(perso).delete(); await db.portraits.bulkAdd(l) })
