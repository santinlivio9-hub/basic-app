import { lazy, Suspense, useEffect } from 'react'
import { HashRouter, NavLink, Outlet, Route, Routes, useLocation } from 'react-router'
import { FournisseurDonnees, useDonnees } from './db/donnees.tsx'
import { Accueil } from './ecrans/seance/Accueil.tsx'
import { Machines } from './ecrans/machines/Machines.tsx'
import { MiseAJour } from './ui/MiseAJour.tsx'
import { Icone } from './ui/icones.tsx'
import { appliquerTheme } from './ui/theme.ts'

const Progres = lazy(() => import('./ecrans/progres/Progres.tsx'))
const Moi = lazy(() => import('./ecrans/moi/Moi.tsx'))
const APropos = lazy(() => import('./ecrans/moi/APropos.tsx'))

const ONGLETS = [
  { vers: '/', nom: 'Séance', icone: 'seance' },
  { vers: '/machines', nom: 'Machines', icone: 'machines' },
  { vers: '/progres', nom: 'Progrès', icone: 'progres' },
  { vers: '/moi', nom: 'Moi', icone: 'moi' },
]

function Onglets() {
  return (
    <div className="flex min-h-dvh flex-col">
      <main className="page w-full flex-1"><Outlet /></main>
      <div className="sticky bottom-0 z-30 border-t border-trait bg-fond">
        <nav aria-label="Principale" className="mx-auto flex max-w-[640px] pb-[env(safe-area-inset-bottom)]">
          {ONGLETS.map((o) => (
            <NavLink key={o.vers} to={o.vers} end={o.vers === '/'} className={({ isActive }) => `flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 border-t-3 text-[13px] font-semibold ${isActive ? 'border-accent text-encre' : 'border-transparent text-encre-2'}`}>
              <Icone nom={o.icone} />
              {o.nom}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}

function Theme() {
  const { theme } = useDonnees().prefs
  useEffect(() => {
    appliquerTheme(theme)
    if (theme !== 'systeme') return
    const m = matchMedia('(prefers-color-scheme: light)')
    const f = () => appliquerTheme('systeme')
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [theme])
  return null
}

/** Chaque écran s'ouvre en haut. Le retour arrière reste géré par le navigateur. */
function HautDePage() {
  const { pathname } = useLocation()
  useEffect(() => { void scrollTo(0, 0) }, [pathname])
  return null
}

export function App() {
  return (
    <FournisseurDonnees attente={null}>
      <Theme />
      <HashRouter>
        <HautDePage />
        <Suspense fallback={null}>
          <Routes>
            <Route element={<Onglets />}>
              <Route index element={<Accueil />} />
              <Route path="machines" element={<Machines />} />
              <Route path="progres" element={<Progres />} />
              <Route path="moi" element={<Moi />} />
              <Route path="*" element={<Accueil />} />
            </Route>
            <Route path="moi/a-propos" element={<APropos />} />
          </Routes>
        </Suspense>
        <MiseAJour />
      </HashRouter>
    </FournisseurDonnees>
  )
}
