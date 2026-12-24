import { useState } from 'react'
import { useNavigate } from 'react-router'
import { demanderObjet, messageErreur, ouvrirAbonnement } from '../../compte/serveur.ts'
import { useAcces } from '../../db/acces.tsx'
import { avecSession, relireDroits } from '../../db/synchro.ts'
import { annoncer } from '../../ui/Annonces.tsx'

/** Obtenir un objet : l'acheter si la vente est ouverte, ou le demander à l'administrateur, qui l'offre. */
export function useObtenir() {
  const a = useAcces()
  const nav = useNavigate()
  const [occupe, occuper] = useState('')
  const faire = async (quoi: string, f: () => Promise<void>) => {
    if (occupe) return
    occuper(quoi)
    try { await f() } catch (e) { annoncer(messageErreur(e)) } finally { occuper('') }
  }
  return {
    occupe,
    /** Le prix et les conditions d'abord ; la page de paiement ensuite. */
    payer: (objet: string) => void nav(`/boutique/payer?objet=${encodeURIComponent(objet)}`),
    demander: (objet: string) => {
      if (!a.compte) return void nav('/moi/compte')
      void faire(objet, async () => {
        await avecSession((j) => demanderObjet(j, objet))
        await relireDroits()
        annoncer('Demande envoyée à Livio')
      })
    },
    gerer: () => void faire('gerer', async () => location.assign(await avecSession(ouvrirAbonnement))),
    actualiser: () => void faire('actualiser', async () => { await relireDroits(); annoncer('Tes accès sont à jour') }),
  }
}
