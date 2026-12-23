import { useState } from 'react'
import { useNavigate } from 'react-router'
import { majProfil, noterMesure, supprimerMesure } from '../../db/nutrition.ts'
import { majMascotte } from '../../db/mascotte.ts'
import { useDonnees } from '../../db/donnees.tsx'
import { MESURES } from '../../db/types.ts'
import { nombreFr } from '../../domaine/crans.ts'
import { TONS_MASCOTTE } from '../../domaine/repliques.ts'
import { imc } from '../../domaine/nutrition.ts'
import { Portrait } from '../../mascotte/Portrait.tsx'
import { PERSOS } from '../../mascotte/garderobe.ts'
import { AVerifier, Bouton, BoutonIcone, Champ, EnTete, Interrupteur, Ligne, PageSecondaire, Section, Segments, Repere } from '../../ui/base.tsx'
import { ChampNombre } from '../../ui/ChampNombre.tsx'
import { useMaintenant } from '../../ui/hooks.ts'
import { entier, OBJECTIFS, useNutrition } from '../manger/useNutrition.ts'
import { ALERTES, ChampNaissance, ChoixActivite, ChoixObjectif, ChoixSexe } from './Champs.tsx'
import { LignesPremium } from '../boutique/LignesPremium.tsx'

const HUMEUR_DU_TON = { gentil: 'coucou', muscle: 'fort', mechant: 'mechant' } as const

export default function Profil() {
  const t = useMaintenant(true, 60_000)
  const x = useNutrition(t)
  const nav = useNavigate()
  const d = useDonnees()
  if (!x) return null
  const { mascotte: m } = d
  const { profil: p, besoins: b, poids, jour } = x
  const manque = [!p.sexe && 'ton sexe', !p.naissance && 'ta date de naissance', !p.tailleCm && 'ta taille', !poids && 'ton poids'].filter(Boolean).join(', ')
  const noter = (type: 'poids' | 'graisse') => (v: number | null) => void (v === null ? supprimerMesure(`${type}:${jour}`) : noterMesure(type, jour, v))

  return (
    <PageSecondaire>
      <EnTete titre="" retour="/" action={<BoutonIcone icone="roue" nom="Réglages" onClick={() => void nav('/moi')} />} />
      <div className="-mt-3 mb-4 flex items-end gap-2">
        <button type="button" aria-label="Habiller ma mascotte" onClick={() => void nav('/mascotte/tenue')} className="-ml-2 w-[136px] shrink-0 appuyable"><Portrait humeur={HUMEUR_DU_TON[m.ton]} className="w-full" /></button>
        <div className="mb-3 min-w-0 flex-1">
          <h1 className="grand-titre">Mon profil</h1>
          <Bouton icone="cintre" className="mt-3 w-full px-3!" onClick={() => void nav('/mascotte/tenue')}>Habiller {m.perso === 'livio' ? 'Livio' : 'Rato'}</Bouton>
        </div>
      </div>
      {b ? (
        <section className="heros" data-univers="nutrition" aria-label="Mon quota">
          <p className="font-semibold">{OBJECTIFS[b.objectif]}{b.manuel ? ', quota choisi par toi' : b.observation ? ', corrigé par tes résultats' : ''}</p>
          <p className="mt-1"><span className="chiffres text-[46px] leading-none">{entier(b.kcal)}</span> <span className="font-semibold">kcal par jour</span></p>
          <p className="tab mt-2 text-[15px] font-semibold tracking-tight">{b.p} g protéines, {b.g} g glucides, {b.l} g lipides</p>
        </section>
      ) : <p className="carte">Pour calculer tes calories, il me manque : {manque}.</p>}
      {b?.alertes.map((a) => <AVerifier key={a} className="mt-3 px-1 text-[15px]">{ALERTES[a]}</AVerifier>)}

      <Section titre="Ma mascotte" ton="violet" icone="cintre">
        <Segments nom="Personnage" valeur={m.perso} options={PERSOS} onChange={(perso) => void majMascotte({ perso })} />
        <div className="mt-2.5"><Segments nom="Façon de parler" valeur={m.ton} options={TONS_MASCOTTE} onChange={(ton) => void majMascotte({ ton })} /></div>
        <p className="mt-2 mb-3 px-1 text-[15px] text-encre-2">{TONS_MASCOTTE.find((x) => x.v === m.ton)!.detail}</p>
        <div className="groupe"><Interrupteur debut={<Repere icone="oeil" ton="violet" />} titre="La voir dans l’appli" detail="Accueil, repas et séance" actif={m.visible} onChange={(visible) => void majMascotte({ visible })} /></div>
      </Section>

      <Section titre="Moi" ton="bleu" icone="moi">
        <Prenom valeur={p.prenom} />
        <ChoixSexe p={p} />
        <ChampNaissance valeur={p.naissance ?? ''} jour={jour} onChange={(naissance) => void majProfil({ naissance: naissance || null })} />
        <div className="grid grid-cols-2 gap-3">
          <ChampNombre nom="Taille" unite="cm" valeur={p.tailleCm} min={120} max={230} onChange={(tailleCm) => void majProfil({ tailleCm })} />
          <ChampNombre nom="Poids du jour" unite="kg" valeur={poids} min={MESURES.poids.min} max={MESURES.poids.max} onChange={noter('poids')} />
          <ChampNombre className="col-span-2" nom="Masse grasse (facultatif)" unite="%" valeur={x.graisse} min={MESURES.graisse.min} max={MESURES.graisse.max} onChange={noter('graisse')} />
        </div>
        <p className="mt-1.5 px-1 text-[15px] text-encre-2">{poids && p.tailleCm ? `IMC ${nombreFr(imc(poids, p.tailleCm), 1)}. Il ne distingue pas le muscle du gras : la masse grasse et le tour de ventre en disent plus.` : 'Laisse vide si tu ne sais pas : tu pourras l’estimer au mètre ruban.'}</p>
        <div className="groupe mt-4"><LignesPremium /></div>
        <div className="groupe mt-4"><Ligne vers="/profil/mesures" debut={<Repere icone="regle" ton="bleu" />} titre="Mensurations et courbes" detail="Bras, poitrine, ventre, cuisse…" /></div>
      </Section>

      <Section titre="Mon objectif" ton="vert" icone="jauge"><ChoixObjectif x={x} /></Section>

      <Section titre="Mon activité" ton="orange" icone="flamme"><ChoixActivite p={p} /></Section>

      <Section titre="Réglages fins">
        <div className="groupe">
          <Interrupteur debut={<Repere icone="progres" ton="vert" />} titre="Corriger avec mes résultats" detail="Le quota suit ton poids réel et tes repas notés" actif={p.recalage} onChange={(recalage) => void majProfil({ recalage })} />
          <Interrupteur debut={<Repere icone="calcul" ton="orange" />} titre="Choisir mon quota moi-même" detail="Si un coach ou un diététicien t’en a donné un" actif={p.quotaManuel !== null} onChange={(oui) => void majProfil({ quotaManuel: oui ? (b?.kcal ?? 2200) : null })} />
        </div>
        {p.quotaManuel !== null && <ChampNombre className="mt-3" nom="Mon quota" unite="kcal" valeur={p.quotaManuel} min={1200} max={7000} onChange={(v) => v !== null && void majProfil({ quotaManuel: v })} />}
      </Section>

      <p className="mt-6 px-1 text-[15px] text-encre-2">Sans compte, tout reste sur ce téléphone. Avec un compte, une copie privée est gardée en ligne.</p>
      {b && <Bouton variante="principal" className="mt-4 min-h-14 w-full" onClick={() => void nav('/manger')}>Voir ma journée</Bouton>}
    </PageSecondaire>
  )
}

function Prenom({ valeur }: { valeur: string }) {
  const [t, setT] = useState(valeur)
  return <Champ nom="Prénom" valeur={t} maxLength={30} autoComplete="given-name" onChange={(v) => { setT(v); void majProfil({ prenom: v.trim() }) }} />
}
