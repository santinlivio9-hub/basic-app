import { useLiveQuery } from 'dexie-react-hooks'
import { useNavigate } from 'react-router'
import { accesActuel, useAcces } from '../../db/acces.tsx'
import { db } from '../../db/base.ts'
import { peutCreer, type Limitee } from '../../domaine/premium.ts'

/** Ce qui compte dans la limite. Une routine envoyée par l'administrateur est un cadeau : elle ne compte pas. */
const compterDeja = (quoi: Limitee): Promise<number> => (quoi === 'routines' ? db.routines.filter((r) => !r.de).count() : db.exercicesPerso.count())

/** Vrai si on peut en créer `combien` de plus ; sinon ouvre la page Premium, qui explique. */
export function useLimite() {
  const nav = useNavigate()
  return async (quoi: Limitee, combien = 1): Promise<boolean> => {
    if (peutCreer(await accesActuel(), quoi, await compterDeja(quoi), combien)) return true
    void nav(`/premium?pour=${quoi}`)
    return false
  }
}

/** Nombre déjà créé, et s'il reste de la place. Nul tant que la base n'a pas répondu. */
export function useReste(quoi: Limitee): { deja: number; place: boolean } | null {
  const a = useAcces()
  const deja = useLiveQuery(() => compterDeja(quoi), [quoi])
  return deja === undefined ? null : { deja, place: peutCreer(a, quoi, deja) }
}
