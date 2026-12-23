import { useEffect, useState, type ReactNode } from 'react'
import { fermerAccueil } from '../../db/actions.ts'
import { majMascotte } from '../../db/mascotte.ts'
import { majProfil, noterMesure, supprimerMesure } from '../../db/nutrition.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { synchroniser } from '../../db/synchro.ts'
import { MESURES, type Compte } from '../../db/types.ts'
import { nombreFr } from '../../domaine/crans.ts'
import { TONS_MASCOTTE } from '../../domaine/repliques.ts'
import { PERSOS } from '../../mascotte/garderobe.ts'
import { imageDefaut } from '../../mascotte/Portrait.tsx'
import { annoncer } from '../../ui/Annonces.tsx'
import { AVerifier, Bouton, BoutonIcone, PiedDePage, Section, Segments } from '../../ui/base.tsx'
import { ChampNombre } from '../../ui/ChampNombre.tsx'
import { Logo } from '../../ui/Logo.tsx'
import { entier, useNutrition } from '../manger/useNutrition.ts'
import { ALERTES, ChampNaissance, ChoixActivite, ChoixObjectif, ChoixSexe } from '../profil/Champs.tsx'
import { Connexion, Inscription } from './Entrer.tsx'

type Etape = 'choix' | 'entrer' | 'creer' | 'corps' | 'but' | 'compagnon'
const SUITE: Etape[] = ['creer', 'corps', 'but', 'compagnon']

function Page({ etape, titre, texte, retour, children }: { etape: Etape; titre: string; texte?: string; retour?: () => void; children: ReactNode }) {
  const i = SUITE.indexOf(etape)
  useEffect(() => { void scrollTo(0, 0) }, [etape])
  return (
    <main key={etape} className="entre mx-auto flex min-h-dvh max-w-[640px] flex-col px-4 pt-[calc(env(safe-area-inset-top)+10px)]">
      <div className="mb-4 flex min-h-12 items-center gap-3">
        {retour && <BoutonIcone icone="retour" nom="Retour" onClick={retour} />}
        {i >= 0 && <div role="img" aria-label={`Étape ${i + 1} sur ${SUITE.length}`} className="flex flex-1 gap-1.5">{SUITE.map((s, n) => <span key={s} className={`h-2 flex-1 rounded-full ${n <= i ? 'plein' : 'creux bg-surface-3'}`} />)}</div>}
      </div>
      <h1 className="grand-titre">{titre}</h1>
      {texte && <p className="mt-2 px-1 text-encre-2">{texte}</p>}
      <div className="mt-5 flex flex-1 flex-col">{children}</div>
    </main>
  )
}
const Pied = ({ onSuite, nom = 'Continuer', pret = true, plusTard }: { onSuite: () => void; nom?: string; pret?: boolean; plusTard?: () => void }) => (
  <PiedDePage className="mt-auto!"><Bouton variante="principal" className="min-h-[60px] w-full text-lg" disabled={!pret} onClick={onSuite}>{nom}</Bouton>{plusTard && <Bouton variante="discret" className="mt-1 w-full" onClick={plusTard}>Remplir plus tard</Bouton>}</PiedDePage>
)

/** Toute première ouverture : créer un compte, se connecter, ou continuer sans. Ne revient jamais ensuite. */
export default function Bienvenue({ compte }: { compte: Compte | null }) {
  // Inscription interrompue : on reprend aux informations.
  const [etape, aller] = useState<Etape>(compte?.connecte ? 'corps' : 'choix')
  const [charge, charger] = useState(false)
  const { mascotte: m } = useDonnees()
  const x = useNutrition(useState(() => Date.now())[0])
  const finir = () => void fermerAccueil()

  if (charge) return (
    <main role="status" className="grid min-h-dvh place-content-center justify-items-center gap-3 px-6 text-center">
      <img src={imageDefaut('livio', 'fort')} alt="" width={400} height={440} className="vivant w-[200px]" />
      <p className="text-[22px] font-bold">Je récupère ton carnet…</p>
    </main>
  )
  if (etape === 'choix') return (
    <main className="entre mx-auto flex min-h-dvh max-w-[640px] flex-col px-4 pt-[calc(env(safe-area-inset-top)+24px)] pb-[calc(env(safe-area-inset-bottom)+18px)]">
      <div className="flex items-center gap-3"><Logo taille={44} /><span className="text-[24px] font-extrabold">Rato Track</span></div>
      <div className="relative mx-auto my-auto flex w-full max-w-[380px] items-end justify-center py-4">
        <img src={imageDefaut('rato', 'coucou')} alt="" width={400} height={440} className="vivant -mr-10 w-[46%]" />
        <img src={imageDefaut('livio', 'fort')} alt="" width={400} height={440} className="vivant relative w-[62%]" />
      </div>
      <h1 className="grand-titre">Ton carnet de muscu, avec quelqu’un qui te pousse.</h1>
      <p className="mt-2 mb-5 text-encre-2">Séances, machines en 3D, repas et records. Tout marche sans réseau.</p>
      <div className="grid gap-2.5">
        <Bouton variante="principal" className="min-h-[60px] w-full text-lg" onClick={() => aller('creer')}>Créer un compte</Bouton>
        <Bouton className="min-h-[56px] w-full text-lg" onClick={() => aller('entrer')}>Se connecter</Bouton>
        <Bouton variante="discret" className="w-full" onClick={() => aller('corps')}>Continuer sans compte</Bouton>
      </div>
    </main>
  )
  if (etape === 'entrer') return (
    <Page etape={etape} titre="Content de te revoir" texte="Ton carnet revient tout seul sur ce téléphone." retour={() => aller('choix')}>
      <Connexion onEntre={async () => {
        charger(true)
        if (await synchroniser() !== 'ok') annoncer('Connecté. Ton carnet arrivera dès que le réseau le permet.')
        finir()
      }} />
    </Page>
  )
  if (etape === 'creer') return <Page etape={etape} titre="Créer ton compte" retour={() => aller('choix')}><Inscription onEntre={() => { void synchroniser(); aller('corps') }} /></Page>

  if (!x) return null
  const { profil: p, besoins: b, poids, jour } = x
  if (etape === 'corps') return (
    <Page etape={etape} titre={p.prenom ? `Salut ${p.prenom}` : 'Ton corps'} texte="Ces infos servent à calculer tes calories et à suivre tes progrès." retour={compte?.connecte ? undefined : () => aller('choix')}>
      <ChoixSexe p={p} />
      {/* Avec un compte, l'inscription l'a déjà demandée. */}
      {!compte && <ChampNaissance valeur={p.naissance ?? ''} jour={jour} onChange={(naissance) => void majProfil({ naissance: naissance || null })} />}
      <div className="grid grid-cols-2 gap-3">
        <ChampNombre nom="Taille" unite="cm" valeur={p.tailleCm} min={120} max={230} onChange={(tailleCm) => void majProfil({ tailleCm })} />
        <ChampNombre nom="Poids du jour" unite="kg" valeur={poids} min={MESURES.poids.min} max={MESURES.poids.max} onChange={(v) => void (v === null ? supprimerMesure(`poids:${jour}`) : noterMesure('poids', jour, v))} />
      </div>
      <Section titre="Mon activité"><ChoixActivite p={p} /></Section>
      <Pied onSuite={() => aller('but')} pret={!!(p.sexe && p.naissance && p.tailleCm && poids)} plusTard={() => aller('compagnon')} />
    </Page>
  )
  if (etape === 'but') return (
    <Page etape={etape} titre="Ton objectif" retour={() => aller('corps')}>
      <ChoixObjectif x={x} />
      {b && <section className="heros mt-5" data-univers="nutrition" aria-label="Mon quota"><p className="font-semibold">Ton quota pour commencer</p><p className="mt-1"><span className="chiffres text-[46px] leading-none">{entier(b.kcal)}</span> <span className="font-semibold">kcal par jour</span></p>{Math.abs(b.kgParSemaine) > 0.02 && <p className="mt-2 text-[15px] font-semibold">Environ {nombreFr(Math.abs(b.kgParSemaine) * 4.3, 1)} kg {b.kgParSemaine < 0 ? 'en moins' : 'en plus'} par mois</p>}</section>}
      {b?.alertes.map((a) => <AVerifier key={a} className="mt-3 px-1 text-[15px]">{ALERTES[a]}</AVerifier>)}
      <Pied onSuite={() => aller('compagnon')} />
    </Page>
  )
  return (
    <Page etape={etape} titre="Qui t’accompagne ?" texte="Il suit tes séances et tes repas, et il te répond. Tu pourras changer." retour={() => aller('but')}>
      <div className="grid grid-cols-2 gap-3">
        {PERSOS.map(({ v, nom }) => (
          <button key={v} type="button" aria-pressed={m.perso === v} onClick={() => void majMascotte({ perso: v })} className={`carte appuyable px-2! pb-3! text-center ${m.perso === v ? 'outline-3 outline-accent' : ''}`}>
            <img src={imageDefaut(v, m.ton === 'mechant' ? 'mechant' : m.ton === 'muscle' ? 'fort' : 'coucou')} alt="" width={400} height={440} className="w-full" />
            <span className="mt-1 block text-[20px] font-bold">{nom}</span>
          </button>
        ))}
      </div>
      <div className="mt-4"><Segments nom="Façon de parler" valeur={m.ton} options={TONS_MASCOTTE} onChange={(ton) => void majMascotte({ ton })} /></div>
      <p className="mt-2 px-1 text-[15px] text-encre-2">{TONS_MASCOTTE.find((t) => t.v === m.ton)!.detail}</p>
      <Pied nom="C’est parti" onSuite={finir} />
    </Page>
  )
}
