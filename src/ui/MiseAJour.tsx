import { useRegisterSW } from 'virtual:pwa-register/react'
import { Bouton } from './base.tsx'

/** Une nouvelle version ne s'installe jamais toute seule : pas de rechargement surprise pendant une série. */
export function MiseAJour() {
  const { needRefresh: [pret, setPret], updateServiceWorker } = useRegisterSW({
    onRegisteredSW(_url, r) {
      const verifier = () => { if (document.visibilityState === 'visible' && navigator.onLine) void r?.update() }
      document.addEventListener('visibilitychange', verifier)
    },
  })
  if (!pret) return null
  return (
    <div role="status" className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+76px)] z-40 mx-auto flex max-w-[600px] items-center gap-2 rounded-m bg-encre p-2 pl-4 text-fond">
      <p className="flex-1 font-semibold">Nouvelle version prête</p>
      <button type="button" className="min-h-12 px-3 font-semibold" onClick={() => setPret(false)}>Plus tard</button>
      <Bouton variante="principal" onClick={() => void updateServiceWorker(true)}>Mettre à jour</Bouton>
    </div>
  )
}
