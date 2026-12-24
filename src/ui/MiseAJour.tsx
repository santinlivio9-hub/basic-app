import { lazy, Suspense, useState } from 'react'
import { useLocation } from 'react-router'
import { ESSAI } from '../essai.ts'
import { Bouton } from './base.tsx'
import { Icone } from './icones.tsx'
import { NOUVEAUTES } from './nouveautes.ts'
import { chercher, installer, repousser, useVersion, type EtatVersion } from './nouveaute.ts'

/** Bandeau en haut de l'écran, dès qu'une nouvelle version est trouvée. Jamais pendant une série. */
export function MiseAJour() {
  const { pathname } = useLocation()
  const { etat, repousse } = useVersion()
  if ((etat !== 'prete' && etat !== 'telechargement') || repousse || pathname === '/seance') return null
  const prete = etat === 'prete'
  return (
    <div role="status" className="fixed inset-x-3 top-[calc(env(safe-area-inset-top)+8px)] z-50 mx-auto flex min-h-16 max-w-[600px] items-center gap-1 rounded-l bg-encre p-2 pl-5 text-fond">
      <p className="flex-1 leading-snug font-semibold">{prete ? 'Nouvelle version prête' : 'Nouvelle version : téléchargement…'}</p>
      {prete && <>
        <button type="button" className="min-h-12 px-3 font-semibold" onClick={repousser}>Plus tard</button>
        <Bouton variante="principal" onClick={installer}>Mettre à jour</Bouton>
      </>}
    </div>
  )
}

const DIT: Record<EtatVersion, string> = {
  'a-jour': 'Tu as la dernière version', recherche: 'Recherche en cours…', telechargement: 'Nouvelle version : téléchargement…', prete: 'Une nouvelle version est prête',
  injoignable: 'Recherche impossible : vérifie ta connexion', inconnu: 'Pas encore vérifié',
}
const QuoiDeNeuf = lazy(() => import('./QuoiDeNeuf.tsx'))
/** Version installée et recherche à la demande, dans les réglages. */
export function CarteVersion() {
  const { etat } = useVersion()
  const [relire, setRelire] = useState(false)
  const occupe = etat === 'recherche' || etat === 'telechargement'
  return (
    <div className="carte p-4">
      <p className="font-semibold">{ESSAI ? 'Version de test' : 'Version'} du {__VERSION__}</p>
      <p role="status" className="mt-0.5 flex items-center gap-1.5 text-[15px] text-encre-2">{etat === 'a-jour' && <Icone nom="valide" taille={18} className="shrink-0 text-accent-texte" />}{DIT[etat]}</p>
      <div className="mt-3 grid gap-2.5">
        {etat === 'prete' ? <Bouton variante="principal" className="w-full" onClick={installer}>Mettre à jour</Bouton>
          : <Bouton className="w-full" disabled={occupe} onClick={() => void chercher(true)}>Vérifier les mises à jour</Bouton>}
        <Bouton icone="etincelle" className="w-full" onClick={() => setRelire(true)}>Quoi de neuf</Bouton>
      </div>
      {relire && <Suspense fallback={null}><QuoiDeNeuf liste={NOUVEAUTES.slice(0, 1)} onFermer={() => setRelire(false)} /></Suspense>}
    </div>
  )
}
