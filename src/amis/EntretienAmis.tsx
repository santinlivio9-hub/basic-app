import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect } from 'react'
import { db } from '../db/base.ts'
import { useDonnees } from '../db/donnees.tsx'
import { LOOK_DEFAUT } from '../mascotte/garderobe.ts'
import { cleTenue } from '../mascotte/Portrait.tsx'
import type { AccueilAmis } from './types.ts'

/** Quand la tenue change, la nouvelle part chez mes amis. Rien ne part tant que les amis ne sont pas activés. */
export function EntretienAmis() {
  const { perso, habits } = useDonnees().mascotte
  const cle = cleTenue(perso, habits[perso]), origine = cle === cleTenue(perso, LOOK_DEFAUT[perso].habits)
  const pret = useLiveQuery(async () => {
    const [c, e, envoi, t, p] = await Promise.all([db.compte.get('compte'), db.amis.get('etat'), db.amis.get('envoi'), db.portraits.get(`${perso}-tete`), db.portraits.get(`${perso}-pied`)])
    return !!c?.connecte && !!(e?.valeur as AccueilAmis | undefined)?.moi && envoi?.v !== cle && (origine || (t?.cle === cle && p?.cle === cle))
  }, [perso, cle, origine])
  useEffect(() => {
    if (!pret) return
    // Le temps de finir d'essayer des habits. Sans réseau, un nouvel essai suit à la prochaine ouverture.
    const t = setTimeout(() => void import('./images.ts').then((m) => m.envoyerMascotte(perso, cle, origine)).catch(() => {}), 4000)
    return () => clearTimeout(t)
  }, [pret, perso, cle, origine])
  return null
}
