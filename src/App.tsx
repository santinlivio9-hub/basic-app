import { useLiveQuery } from 'dexie-react-hooks'
import { lazy, Suspense, useEffect, useLayoutEffect, useState, type ComponentType, type ReactNode } from 'react'
import { HashRouter, Outlet, Route, Routes, useLocation, useNavigate, useNavigationType } from 'react-router'
import { seanceEnCours } from './db/actions.ts'
import { db } from './db/base.ts'
import { FournisseurAcces } from './db/acces.tsx'
import { FournisseurDonnees, useDonnees } from './db/donnees.tsx'
import { Routines } from './ecrans/routines/Routines.tsx'
import { Accueil } from './ecrans/seance/Accueil.tsx'
import { useDemarrage } from './ecrans/seance/demarrage.ts'
import { FeuilleDemarrer } from './ecrans/seance/FeuilleDemarrer.tsx'
import { MiniLecteur } from './ecrans/seance/MiniLecteur.tsx'
import { SeanceActive } from './ecrans/seance/SeanceActive.tsx'
import { EntretienAmis } from './amis/EntretienAmis.tsx'
import { nomLocal } from './essai.ts'
import { EntretienPortraits } from './mascotte/Portrait.tsx'
import { useMaintenant } from './ui/hooks.ts'
import { aLire, derniereLue, toutLu } from './ui/nouveautes.ts'
import { MiseAJour } from './ui/MiseAJour.tsx'
import { BarreOnglets } from './ui/BarreOnglets.tsx'
import { annoncer, Annonces } from './ui/Annonces.tsx'
import { reglerClics } from './ui/son.ts'
import { appliquerTheme } from './ui/theme.ts'

/** Écrans les plus ouverts : leur code se charge pendant les temps morts, une fois l'accueil affiché. Le premier appui n'attend plus. La 3D n'en fait pas partie. */
const aVenir: (() => Promise<unknown>)[] = []
const bientot = <T extends ComponentType,>(charger: () => Promise<{ default: T }>) => { aVenir.push(charger); return lazy(charger) }
const auCalme = (f: () => void) => (window.requestIdleCallback ? window.requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 200))
const prechauffer = () => { const f = aVenir.shift(); if (f) void f().catch(() => {}).then(() => auCalme(prechauffer)) }

const Bienvenue = lazy(() => import('./ecrans/compte/Bienvenue.tsx'))
const QuoiDeNeuf = lazy(() => import('./ui/QuoiDeNeuf.tsx'))
const MdpProvisoire = lazy(() => import('./ecrans/compte/Entrer.tsx'))
const Progres = bientot(() => import('./ecrans/progres/Progres.tsx'))
const Manger = bientot(() => import('./ecrans/manger/Manger.tsx'))
const Idees = lazy(() => import('./ecrans/manger/Idees.tsx'))
const Calcul = lazy(() => import('./ecrans/manger/Calcul.tsx'))
const Profil = bientot(() => import('./ecrans/profil/Profil.tsx'))
const Mesures = lazy(() => import('./ecrans/profil/Mesures.tsx'))
const Machines = bientot(() => import('./ecrans/machines/Machines.tsx'))
const Moi = bientot(() => import('./ecrans/moi/Moi.tsx'))
const Compte = lazy(() => import('./ecrans/moi/Compte.tsx'))
const APropos = lazy(() => import('./ecrans/moi/APropos.tsx'))
const Club = lazy(() => import('./ecrans/moi/Club.tsx'))
const Sauvegarde = lazy(() => import('./ecrans/moi/Donnees.tsx'))
const DetailSeance = lazy(() => import('./ecrans/progres/DetailSeance.tsx'))
const Records = bientot(() => import('./ecrans/records/Records.tsx'))
const Fiche = bientot(() => import('./ecrans/machines/Fiche.tsx'))
const Charges = lazy(() => import('./ecrans/machines/Charges.tsx'))
const MachinePerso = lazy(() => import('./ecrans/machines/MachinePerso.tsx'))
const FicheExercice = bientot(() => import('./ecrans/machines/FicheExercice.tsx'))
const Routine = bientot(() => import('./ecrans/routines/Routine.tsx'))
const Organiser = lazy(() => import('./ecrans/routines/Organiser.tsx'))
const Modeles = lazy(() => import('./ecrans/routines/Modeles.tsx'))
const GardeRobe = bientot(() => import('./ecrans/mascotte/GardeRobe.tsx'))
const Discussion = bientot(() => import('./ecrans/mascotte/Discussion.tsx'))
const Coach = lazy(() => import('./ecrans/coach/Coach.tsx'))
const Stats = lazy(() => import('./ecrans/stats/Stats.tsx'))
const Bilan = lazy(() => import('./ecrans/stats/Bilan.tsx'))
const Boutique = bientot(() => import('./ecrans/boutique/Boutique.tsx'))
const Payer = lazy(() => import('./ecrans/boutique/Payer.tsx'))
const MesAchats = lazy(() => import('./ecrans/boutique/MesAchats.tsx'))
const Conditions = lazy(() => import('./ecrans/boutique/Conditions.tsx'))
const Premium = lazy(() => import('./ecrans/boutique/Premium.tsx'))
const Amis = bientot(() => import('./ecrans/amis/Amis.tsx'))
const ProfilAmi = bientot(() => import('./ecrans/amis/ProfilAmi.tsx'))
const SeanceAmi = lazy(() => import('./ecrans/amis/SeanceAmi.tsx'))
const ReglagesAmis = lazy(() => import('./ecrans/amis/ReglagesAmis.tsx'))
const Partage = lazy(() => import('./ecrans/routines/Partage.tsx'))

function Demarrer({ onFermer }: { onFermer: () => void }) {
  const x = useDemarrage(useMaintenant(true, 60_000))
  return x && <FeuilleDemarrer x={x} onFermer={onFermer} />
}

const CHEMINS = ['/', '/routines', null, '/manger', '/progres']

/** Le bouton central ouvre la séance en cours, ou propose d'en démarrer une. */
function Onglets() {
  const s = useLiveQuery(async () => (await seanceEnCours()) ?? null)
  const nav = useNavigate()
  const { pathname } = useLocation()
  const [demarrer, setDemarrer] = useState(false)
  const actif = Math.max(0, CHEMINS.indexOf(pathname))
  return (
    <div className="flex min-h-dvh flex-col">
      <main className="page w-full flex-1"><Outlet /></main>
      <BarreOnglets actif={actif} dessus={s && <MiniLecteur s={s} />} onglets={[
        { nom: 'Accueil', icone: 'accueil', univers: 'muscu', vers: '/' },
        { nom: 'Routines', icone: 'routines', univers: 'muscu', vers: '/routines' },
        { nom: 'Séance', icone: s ? 'horloge' : 'seance', univers: 'muscu', vedette: true, agir: () => (s ? void nav('/seance') : setDemarrer(true)) },
        { nom: 'Manger', icone: 'manger', univers: 'nutrition', vers: '/manger' },
        { nom: 'Progrès', icone: 'progres', univers: 'suivi', vers: '/progres' },
      ]} />
      {demarrer && <Demarrer onFermer={() => setDemarrer(false)} />}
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

/** Une séance en cours : l'appli relancée entre deux séries s'ouvre sans animation (src/ui/ouverture.html). */
function MarqueSeance() {
  const oui = useLiveQuery(async () => !!(await seanceEnCours()))
  useEffect(() => { if (oui !== undefined) try { const cle = nomLocal('fonte-encours'); if (oui) localStorage.setItem(cle, '1'); else localStorage.removeItem(cle) } catch { /* navigation privée */ } }, [oui])
  return null
}

/** Copies automatiques du carnet, gardées dans le téléphone. */
function CopiesAuto() {
  useEffect(() => {
    let arreter: (() => void) | undefined, parti = false
    void import('./db/copies.ts').then((m) => { if (!parti) arreter = m.suivreCopies() }).catch(() => {})
    return () => { parti = true; arreter?.() }
  }, [])
  return null
}

/** Les tests et les captures passent l'accueil avec cette marque ; personne d'autre ne la pose. */
const sansAccueil = () => { try { return localStorage.getItem('fonte-accueil') === 'vu' } catch { return false } }

/** « Quoi de neuf », une fois par version : à l'accueil, l'animation d'ouverture finie, jamais pendant une séance. */
function Nouveautes() {
  const [liste, setListe] = useState(() => aLire(derniereLue()))
  const [ouverte, setOuverte] = useState(() => !document.getElementById('ouverture'))
  const encours = useLiveQuery(async () => !!(await seanceEnCours()))
  const { pathname } = useLocation()
  useEffect(() => {
    const f = () => setOuverte(true)
    addEventListener('ouverture-finie', f)
    if (!document.getElementById('ouverture')) f()
    return () => removeEventListener('ouverture-finie', f)
  }, [])
  if (!liste.length || !ouverte || encours !== false || pathname !== '/') return null
  return <Suspense fallback={null}><QuoiDeNeuf liste={liste} onFermer={() => { toutLu(); setListe([]) }} /></Suspense>
}

/** Ce qui passe avant l'appli : l'accueil de la première ouverture, et un mot de passe provisoire à changer. */
function Portes({ children }: { children: ReactNode }) {
  const { accueilVu } = useDonnees().prefs
  const [saute] = useState(sansAccueil)
  const c = useLiveQuery(async () => (await db.compte.get('compte')) ?? null)
  // Première ouverture : tout est nouveau, il n'y a rien à annoncer.
  useEffect(() => { if (!accueilVu) toutLu() }, [accueilVu])
  useEffect(() => { const t = setTimeout(() => auCalme(prechauffer), 1500); return () => clearTimeout(t) }, [])
  if (c === undefined) return accueilVu || saute ? children : null
  if (c?.connecte && c.fiche?.provisoire) return <MdpProvisoire c={c} />
  if (saute) return children
  return accueilVu ? <>{children}<Nouveautes /></> : <Bienvenue compte={c} />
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
const UNIVERS: [debut: string, univers: string][] = [['/manger', 'nutrition'], ['/progres', 'suivi'], ['/profil', 'suivi'], ['/records', 'records'], ['/stats', 'suivi'], ['/bilan', 'suivi'], ['/premium', 'records'], ['/boutique', 'records'], ['/amis', 'amis']]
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
    <FournisseurDonnees attente={null}><FournisseurAcces>
      <Theme />
      <HashRouter>
        <HautDePage />
        <EntretienPortraits />
        <EntretienAmis />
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
            <Route path="amis" element={<Amis />} />
            <Route path="amis/reglages" element={<ReglagesAmis />} />
            <Route path="amis/:id" element={<ProfilAmi />} />
            <Route path="amis/:id/:seance" element={<SeanceAmi />} />
            <Route path="coach" element={<Coach />} />
            <Route path="stats" element={<Stats />} />
            <Route path="bilan" element={<Bilan />} />
            <Route path="boutique" element={<Boutique />} />
            <Route path="boutique/payer" element={<Payer />} />
            <Route path="boutique/achats" element={<MesAchats />} />
            <Route path="boutique/conditions" element={<Conditions />} />
            <Route path="premium" element={<Premium />} />
            <Route path="moi" element={<Moi />} />
            <Route path="moi/club/:id" element={<Club />} />
            <Route path="moi/donnees" element={<Sauvegarde />} />
            <Route path="moi/compte" element={<Compte />} />
            <Route path="moi/a-propos" element={<APropos />} />
          </Routes></Portes>
        </Suspense>
        <Annonces />
        <SuiviCompte />
        <CopiesAuto />
        <MarqueSeance />
        <MiseAJour />
      </HashRouter>
    </FournisseurAcces></FournisseurDonnees>
  )
}
