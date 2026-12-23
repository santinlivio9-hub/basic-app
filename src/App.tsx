import { useLiveQuery } from 'dexie-react-hooks'
import { lazy, Suspense, useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { HashRouter, NavLink, Outlet, Route, Routes, useLocation, useNavigate, useNavigationType } from 'react-router'
import { seanceEnCours } from './db/actions.ts'
import { db } from './db/base.ts'
import { FournisseurDonnees, useDonnees } from './db/donnees.tsx'
import { Routines } from './ecrans/routines/Routines.tsx'
import { Accueil } from './ecrans/seance/Accueil.tsx'
import { useDemarrage } from './ecrans/seance/demarrage.ts'
import { FeuilleDemarrer } from './ecrans/seance/FeuilleDemarrer.tsx'
import { MiniLecteur } from './ecrans/seance/MiniLecteur.tsx'
import { SeanceActive } from './ecrans/seance/SeanceActive.tsx'
import { EntretienPortraits } from './mascotte/Portrait.tsx'
import { useMaintenant } from './ui/hooks.ts'
import { MiseAJour } from './ui/MiseAJour.tsx'
import { Icone } from './ui/icones.tsx'
import { annoncer, Annonces } from './ui/Annonces.tsx'
import { reglerClics } from './ui/son.ts'
import { appliquerTheme } from './ui/theme.ts'

const Bienvenue = lazy(() => import('./ecrans/compte/Bienvenue.tsx'))
const MdpProvisoire = lazy(() => import('./ecrans/compte/Entrer.tsx'))
const Progres = lazy(() => import('./ecrans/progres/Progres.tsx'))
const Manger = lazy(() => import('./ecrans/manger/Manger.tsx'))
const Idees = lazy(() => import('./ecrans/manger/Idees.tsx'))
const Calcul = lazy(() => import('./ecrans/manger/Calcul.tsx'))
const Profil = lazy(() => import('./ecrans/profil/Profil.tsx'))
const Mesures = lazy(() => import('./ecrans/profil/Mesures.tsx'))
const Machines = lazy(() => import('./ecrans/machines/Machines.tsx'))
const Moi = lazy(() => import('./ecrans/moi/Moi.tsx'))
const Compte = lazy(() => import('./ecrans/moi/Compte.tsx'))
const APropos = lazy(() => import('./ecrans/moi/APropos.tsx'))
const Club = lazy(() => import('./ecrans/moi/Club.tsx'))
const Sauvegarde = lazy(() => import('./ecrans/moi/Donnees.tsx'))
const DetailSeance = lazy(() => import('./ecrans/progres/DetailSeance.tsx'))
const Records = lazy(() => import('./ecrans/records/Records.tsx'))
const Fiche = lazy(() => import('./ecrans/machines/Fiche.tsx'))
const Charges = lazy(() => import('./ecrans/machines/Charges.tsx'))
const MachinePerso = lazy(() => import('./ecrans/machines/MachinePerso.tsx'))
const FicheExercice = lazy(() => import('./ecrans/machines/FicheExercice.tsx'))
const Routine = lazy(() => import('./ecrans/routines/Routine.tsx'))
const Organiser = lazy(() => import('./ecrans/routines/Organiser.tsx'))
const Modeles = lazy(() => import('./ecrans/routines/Modeles.tsx'))
const GardeRobe = lazy(() => import('./ecrans/mascotte/GardeRobe.tsx'))
const Discussion = lazy(() => import('./ecrans/mascotte/Discussion.tsx'))
const Partage = lazy(() => import('./ecrans/routines/Partage.tsx'))

const GAUCHE = [{ vers: '/', nom: 'Accueil', icone: 'accueil' }, { vers: '/routines', nom: 'Routines', icone: 'routines' }]
const DROITE = [{ vers: '/manger', nom: 'Manger', icone: 'manger' }, { vers: '/progres', nom: 'Progrès', icone: 'progres' }]

const Onglet = ({ vers, nom, icone }: (typeof GAUCHE)[number]) => (
  <NavLink to={vers} end className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-0.5 text-[12px] font-semibold ${isActive ? 'text-accent-texte' : 'text-encre-2'}`}>
    {({ isActive }) => <><span key={String(isActive)} className={isActive ? 'animate-[rebond_250ms_var(--ease-ressort)]' : ''}><Icone nom={icone} taille={26} strokeWidth={isActive ? 2.4 : 1.9} /></span>{nom}</>}
  </NavLink>
)

/** Bouton central : il ouvre la séance en cours, ou propose d'en démarrer une. Il rentre dans la barre quand le mini-lecteur est au-dessus. */
function BoutonSeance({ encours }: { encours: boolean }) {
  const nav = useNavigate()
  const [ouvert, setOuvert] = useState(false)
  return (
    <>
      <button type="button" data-univers="muscu" onClick={() => (encours ? void nav('/seance') : setOuvert(true))} className="flex min-h-14 flex-col items-center justify-end gap-0.5 pb-[7px] text-[12px] font-semibold text-encre">
        <span className={`grid place-items-center ${encours ? 'plein h-[30px] w-14 rounded-s' : 'touche-accent -mt-7 size-[62px] rounded-[22px]'}`}><Icone nom={encours ? 'horloge' : 'seance'} taille={encours ? 22 : 30} strokeWidth={2.4} /></span>
        Séance
      </button>
      {ouvert && <Demarrer onFermer={() => setOuvert(false)} />}
    </>
  )
}

function Demarrer({ onFermer }: { onFermer: () => void }) {
  const x = useDemarrage(useMaintenant(true, 60_000))
  return x && <FeuilleDemarrer x={x} onFermer={onFermer} />
}

function Onglets() {
  const s = useLiveQuery(async () => (await seanceEnCours()) ?? null)
  return (
    <div className="flex min-h-dvh flex-col">
      <main className="page w-full flex-1"><Outlet /></main>
      <div className="pointer-events-none sticky bottom-0 z-30 *:pointer-events-auto">
        <div className="mx-auto max-w-[640px]">{s && <MiniLecteur s={s} />}</div>
        <nav aria-label="Principale" className="barre-onglets shadow-[inset_0_1px_0_var(--lumiere)] pb-[env(safe-area-inset-bottom)]">
          <div className="mx-auto grid max-w-[640px] grid-cols-5">
            {GAUCHE.map((o) => <Onglet key={o.vers} {...o} />)}
            <BoutonSeance encours={!!s} />
            {DROITE.map((o) => <Onglet key={o.vers} {...o} />)}
          </div>
        </nav>
      </div>
    </div>
  )
}

/** Chargé après le premier affichage : le compte ne ralentit pas l'ouverture. */
function SuiviCompte() {
  useEffect(() => {
    let arreter: (() => void) | undefined, parti = false
    void import('./db/synchro.ts').then((m) => { if (parti) return; m.quandRecu((l) => annoncer(l.length > 1 ? `${l.length} nouvelles séances reçues, dans Routines` : `Nouvelle séance reçue : ${l[0]}`)); arreter = m.suivreCompte() }).catch(() => {})
    return () => { parti = true; arreter?.() }
  }, [])
  return null
}

/** Les tests et les captures passent l'accueil avec cette marque ; personne d'autre ne la pose. */
const sansAccueil = () => { try { return localStorage.getItem('fonte-accueil') === 'vu' } catch { return false } }

/** Ce qui passe avant l'appli : l'accueil de la première ouverture, et un mot de passe provisoire à changer. */
function Portes({ children }: { children: ReactNode }) {
  const { accueilVu } = useDonnees().prefs
  const [saute] = useState(sansAccueil)
  const c = useLiveQuery(async () => (await db.compte.get('compte')) ?? null)
  if (c === undefined) return accueilVu || saute ? children : null
  if (c?.connecte && c.fiche?.provisoire) return <MdpProvisoire c={c} />
  return accueilVu || saute ? children : <Bienvenue compte={c} />
}

function Theme() {
  const { theme, clics } = useDonnees().prefs
  useEffect(() => reglerClics(clics), [clics])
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

/** La couleur de l'appli suit l'écran : voir les univers dans `styles.css`. */
const UNIVERS: [debut: string, univers: string][] = [['/manger', 'nutrition'], ['/progres', 'suivi'], ['/profil', 'suivi'], ['/records', 'records']]
const universDe = (chemin: string) => UNIVERS.find(([d]) => chemin.startsWith(d))?.[1] ?? 'muscu'

/** Chaque écran s'ouvre en haut et prend la couleur de son univers. Le retour arrière reste géré par le navigateur. */
function HautDePage() {
  const { pathname } = useLocation()
  const sens = useNavigationType()
  // Un écran neuf glisse depuis la droite. Au retour, rien : le geste de l'iPhone anime déjà.
  useLayoutEffect(() => { document.documentElement.dataset.sens = sens }, [sens, pathname])
  useEffect(() => { void scrollTo(0, 0); document.documentElement.dataset.univers = universDe(pathname) }, [pathname])
  return null
}

export function App() {
  return (
    <FournisseurDonnees attente={null}>
      <Theme />
      <HashRouter>
        <HautDePage />
        <EntretienPortraits />
        <Suspense fallback={null}>
          <Portes><Routes>
            <Route element={<Onglets />}>
              <Route index element={<Accueil />} />
              <Route path="routines" element={<Routines />} />
              <Route path="manger" element={<Manger />} />
              <Route path="progres" element={<Progres />} />
              <Route path="*" element={<Accueil />} />
            </Route>
            <Route path="seance" element={<SeanceActive />} />
            <Route path="routines/organiser" element={<Organiser />} />
            <Route path="routines/:id" element={<Routine />} />
            <Route path="modeles" element={<Modeles />} />
            <Route path="partage" element={<Partage />} />
            <Route path="manger/idees" element={<Idees />} />
            <Route path="manger/calcul" element={<Calcul />} />
            <Route path="profil" element={<Profil />} />
            <Route path="profil/mesures" element={<Mesures />} />
            <Route path="machines" element={<Machines />} />
            <Route path="machines/nouvelle" element={<MachinePerso />} />
            <Route path="machines/:id" element={<Fiche />} />
            <Route path="machines/:id/modifier" element={<MachinePerso />} />
            <Route path="machines/:id/charges" element={<Charges />} />
            <Route path="exercices/:id" element={<FicheExercice />} />
            <Route path="progres/:id" element={<DetailSeance />} />
            <Route path="mascotte" element={<Discussion />} />
            <Route path="mascotte/tenue" element={<GardeRobe />} />
            <Route path="records" element={<Records />} />
            <Route path="moi" element={<Moi />} />
            <Route path="moi/club/:id" element={<Club />} />
            <Route path="moi/donnees" element={<Sauvegarde />} />
            <Route path="moi/compte" element={<Compte />} />
            <Route path="moi/a-propos" element={<APropos />} />
          </Routes></Portes>
        </Suspense>
        <Annonces />
        <SuiviCompte />
        <MiseAJour />
      </HashRouter>
    </FournisseurDonnees>
  )
}
