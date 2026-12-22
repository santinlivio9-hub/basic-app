import { useLocation } from 'react-router'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { Bouton } from './base.tsx'

/** Une nouvelle version ne s'installe jamais toute seule : pas de rechargement surprise pendant une série. */
export function MiseAJour() {
  const { pathname } = useLocation()
  const { needRefresh: [pret, setPret], updateServiceWorker } = useRegisterSW({
    onRegisteredSW(_url, r) {
      const verifier = () => { if (document.visibilityState === 'visible' && navigator.onLine) void r?.update() }
      document.addEventListener('visibilitychange', verifier)
    },
  })
  if (!pret || pathname === '/seance') return null
  return (
    <div role="status" className="fixed inset-x-3 top-[calc(env(safe-area-inset-top)+8px)] z-50 mx-auto flex max-w-[600px] items-center gap-1 rounded-l bg-encre p-2 pl-5 text-fond">
      <p className="flex-1 font-semibold">Nouvelle version prête</p>
      <button type="button" className="min-h-12 px-3 font-semibold" onClick={() => setPret(false)}>Plus tard</button>
      <Bouton variante="principal" onClick={() => void updateServiceWorker(true)}>Mettre à jour</Bouton>
    </div>
  )
}
