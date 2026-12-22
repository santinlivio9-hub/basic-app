import { useLiveQuery } from 'dexie-react-hooks'
import { lazy, Suspense, useEffect } from 'react'
import { HashRouter, Link, NavLink, Outlet, Route, Routes, useLocation } from 'react-router'
import { seanceEnCours } from './db/actions.ts'
import { FournisseurDonnees, useDonnees } from './db/donnees.tsx'
import { Accueil } from './ecrans/seance/Accueil.tsx'
import { SeanceActive } from './ecrans/seance/SeanceActive.tsx'
import { Machines } from './ecrans/machines/Machines.tsx'
import { MiseAJour } from './ui/MiseAJour.tsx'
import { Icone } from './ui/icones.tsx'
import { appliquerTheme } from './ui/theme.ts'

const Progres = lazy(() => import('./ecrans/progres/Progres.tsx'))
const Moi = lazy(() => import('./ecrans/moi/Moi.tsx'))
const APropos = lazy(() => import('./ecrans/moi/APropos.tsx'))
const Club = lazy(() => import('./ecrans/moi/Club.tsx'))
const Sauvegarde = lazy(() => import('./ecrans/moi/Donnees.tsx'))
const DetailSeance = lazy(() => import('./ecrans/progres/DetailSeance.tsx'))
const Fiche = lazy(() => import('./ecrans/machines/Fiche.tsx'))
const Charges = lazy(() => import('./ecrans/machines/Charges.tsx'))
const MachinePerso = lazy(() => import('./ecrans/machines/MachinePerso.tsx'))
const FicheExercice = lazy(() => import('./ecrans/machines/FicheExercice.tsx'))
const Routine = lazy(() => import('./ecrans/routines/Routine.tsx'))
const Organiser = lazy(() => import('./ecrans/routines/Organiser.tsx'))
const Modeles = lazy(() => import('./ecrans/routines/Modeles.tsx'))
const Partage = lazy(() => import('./ecrans/routines/Partage.tsx'))

const ONGLETS = [
  { vers: '/', nom: 'Séance', icone: 'seance' },
  { vers: '/machines', nom: 'Machines', icone: 'machines' },
  { vers: '/progres', nom: 'Progrès', icone: 'progres' },
  { vers: '/moi', nom: 'Moi', icone: 'moi' },
]

/** Depuis n'importe quel onglet, la séance en cours reste à un appui. L'accueil a déjà son gros bouton. */
function BandeauSeance() {
  const s = useLiveQuery(seanceEnCours)
  const { pathname } = useLocation()
  if (!s || pathname === '/') return null
  return (
    <Link to="/seance" className="mx-auto flex min-h-14 max-w-[640px] items-center gap-3 border-b border-trait px-5 active:bg-surface">
      <span className="size-2.5 rounded-full bg-accent" />
      <span className="min-w-0 flex-1 truncate font-semibold">{s.nom}</span>
      <span className="font-semibold text-accent-texte">Reprendre</span>
    </Link>
  )
}

function Onglets() {
  return (
    <div className="flex min-h-dvh flex-col">
      <main className="page w-full flex-1"><Outlet /></main>
      <div className="sticky bottom-0 z-30 border-t border-trait bg-fond">
        <BandeauSeance />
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
            <Route path="seance" element={<SeanceActive />} />
            <Route path="routines" element={<Organiser />} />
            <Route path="routines/:id" element={<Routine />} />
            <Route path="modeles" element={<Modeles />} />
            <Route path="partage" element={<Partage />} />
            <Route path="machines/nouvelle" element={<MachinePerso />} />
            <Route path="machines/:id" element={<Fiche />} />
            <Route path="machines/:id/modifier" element={<MachinePerso />} />
            <Route path="machines/:id/charges" element={<Charges />} />
            <Route path="exercices/:id" element={<FicheExercice />} />
            <Route path="progres/:id" element={<DetailSeance />} />
            <Route path="moi/club/:id" element={<Club />} />
            <Route path="moi/donnees" element={<Sauvegarde />} />
            <Route path="moi/a-propos" element={<APropos />} />
          </Routes>
        </Suspense>
        <MiseAJour />
      </HashRouter>
    </FournisseurDonnees>
  )
}
