import { useId, useState } from 'react'
import { useNavigate } from 'react-router'
import { majProfil, noterMesure, supprimerMesure } from '../../db/nutrition.ts'
import { MESURES } from '../../db/types.ts'
import { nombreFr } from '../../domaine/crans.ts'
import { ageDe, FACTEURS, imc, jourDe, type Activite, type Alerte, type Objectif, type Rythme, type Sexe } from '../../domaine/nutrition.ts'
import { AVerifier, Bouton, Champ, CHAMP, EnTete, Interrupteur, Ligne, PageSecondaire, Section, Segments } from '../../ui/base.tsx'
import { ChampNombre } from '../../ui/ChampNombre.tsx'
import { useMaintenant } from '../../ui/hooks.ts'
import { Icone } from '../../ui/icones.tsx'
import { entier, OBJECTIFS, useNutrition } from '../manger/useNutrition.ts'

const ALERTES: Record<Alerte, string> = {
  mineur: 'Avant 18 ans, on ne se met pas en déficit sans suivi médical : le quota reste au maintien.',
  maigreur: 'Ton poids est déjà bas pour ta taille : le quota reste au maintien. Pour maigrir encore, vois un médecin.',
  plancher: 'Le quota s’arrête à ton métabolisme de base : descendre plus bas fait surtout perdre du muscle.',
}
const RYTHMES: Record<Exclude<Objectif, 'maintien'>, { v: Rythme; nom: string }[]> = {
  seche: [{ v: 'doux', nom: 'Douce, −10 %' }, { v: 'soutenu', nom: 'Soutenue, −20 %' }],
  masse: [{ v: 'doux', nom: 'Propre, +7 %' }, { v: 'soutenu', nom: 'Rapide, +14 %' }],
}

export default function Profil() {
  const t = useMaintenant(true, 60_000)
  const x = useNutrition(t)
  const nav = useNavigate()
  const idDate = useId()
  if (!x) return null
  const { profil: p, besoins: b, poids, jour } = x
  const age = p.naissance ? ageDe(p.naissance, jour) : null
  const manque = [!p.sexe && 'ton sexe', !p.naissance && 'ta date de naissance', !p.tailleCm && 'ta taille', !poids && 'ton poids'].filter(Boolean).join(', ')
  const noter = (type: 'poids' | 'graisse') => (v: number | null) => void (v === null ? supprimerMesure(`${type}:${jour}`) : noterMesure(type, jour, v))

  return (
    <PageSecondaire>
      <EnTete titre="Mon profil" retour="/" />
      {b ? (
        <section className="heros" data-univers="nutrition" aria-label="Mon quota">
          <p className="font-semibold">{OBJECTIFS[b.objectif]}{b.manuel ? ', quota choisi par toi' : b.observation ? ', corrigé par tes résultats' : ''}</p>
          <p className="mt-1"><span className="chiffres text-[46px] leading-none">{entier(b.kcal)}</span> <span className="font-semibold">kcal par jour</span></p>
          <p className="tab mt-2 text-[15px] font-semibold tracking-tight">{b.p} g protéines, {b.g} g glucides, {b.l} g lipides</p>
        </section>
      ) : <p className="carte">Pour calculer tes calories, il me manque : {manque}.</p>}
      {b?.alertes.map((a) => <AVerifier key={a} className="mt-3 px-1 text-[15px]">{ALERTES[a]}</AVerifier>)}

      <Section titre="Moi" ton="bleu">
        <Prenom valeur={p.prenom} />
        <Segments<Sexe> nom="Sexe" valeur={p.sexe ?? ('' as Sexe)} options={[{ v: 'homme', nom: 'Homme' }, { v: 'femme', nom: 'Femme' }]} onChange={(sexe) => void majProfil({ sexe })} />
        <p className="mt-1.5 mb-4 px-1 text-[15px] text-encre-2">Sert seulement à la formule du métabolisme.</p>
        <label htmlFor={idDate} className="mb-1.5 flex justify-between px-1 text-[15px] font-semibold">Date de naissance{age !== null && <span className="font-normal text-encre-2">{age} ans</span>}</label>
        <input id={idDate} type="date" defaultValue={p.naissance ?? ''} min="1920-01-01" max={jourDe(t - 12 * 365.25 * 86_400_000)} onChange={(e) => { if (e.target.validity.valid) void majProfil({ naissance: e.target.value || null }) }} className={`${CHAMP} mb-4 block appearance-none`} />
        <div className="grid grid-cols-2 gap-3">
          <ChampNombre nom="Taille" unite="cm" valeur={p.tailleCm} min={120} max={230} onChange={(tailleCm) => void majProfil({ tailleCm })} />
          <ChampNombre nom="Poids du jour" unite="kg" valeur={poids} min={MESURES.poids.min} max={MESURES.poids.max} onChange={noter('poids')} />
          <ChampNombre className="col-span-2" nom="Masse grasse (facultatif)" unite="%" valeur={x.graisse} min={MESURES.graisse.min} max={MESURES.graisse.max} onChange={noter('graisse')} />
        </div>
        <p className="mt-1.5 px-1 text-[15px] text-encre-2">{poids && p.tailleCm ? `IMC ${nombreFr(imc(poids, p.tailleCm), 1)}. Il ne distingue pas le muscle du gras : la masse grasse et le tour de ventre en disent plus.` : 'Laisse vide si tu ne sais pas : tu pourras l’estimer au mètre ruban.'}</p>
        <div className="groupe mt-4"><Ligne vers="/profil/mesures" debut={<Icone nom="progres" className="text-accent-texte" />} titre="Mensurations et courbes" detail="Bras, poitrine, ventre, cuisse…" /></div>
      </Section>

      <Section titre="Mon objectif" ton="vert">
        <div data-univers="nutrition">
          <Segments<Objectif> nom="Objectif" valeur={p.objectif} options={[{ v: 'seche', nom: 'Sèche' }, { v: 'maintien', nom: 'Maintien' }, { v: 'masse', nom: 'Masse' }]} onChange={(objectif) => void majProfil({ objectif })} />
          {p.objectif !== 'maintien' && <div className="mt-2.5"><Segments<Rythme> nom="Rythme" valeur={p.rythme} options={RYTHMES[p.objectif]} onChange={(rythme) => void majProfil({ rythme })} /></div>}
          {b && Math.abs(b.kgParSemaine) > 0.02 && <p className="mt-2 px-1 text-[15px] text-encre-2">Environ {nombreFr(Math.abs(b.kgParSemaine), 2)} kg {b.kgParSemaine < 0 ? 'perdu' : 'pris'} par semaine.</p>}
        </div>
      </Section>

      <Section titre="Mon activité">
        <div role="radiogroup" aria-label="Activité" className="groupe">
          {(Object.keys(FACTEURS) as Activite[]).map((a) => (
            <button key={a} type="button" role="radio" aria-checked={p.activite === a} onClick={() => void majProfil({ activite: a })} className="flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left active:bg-surface-2">
              <span className="min-w-0 flex-1"><span className="block leading-snug font-semibold">{FACTEURS[a].nom}</span><span className="block text-[15px] leading-snug text-encre-2">{FACTEURS[a].detail}</span></span>
              <span className={`grid size-7 shrink-0 place-items-center rounded-full ${p.activite === a ? 'plein' : 'border-2 border-encre-2'}`}>{p.activite === a && <Icone nom="valide" taille={18} strokeWidth={3} />}</span>
            </button>
          ))}
        </div>
      </Section>

      <Section titre="Réglages fins">
        <div className="groupe">
          <Interrupteur titre="Corriger avec mes résultats" detail="Le quota suit ton poids réel et tes repas notés" actif={p.recalage} onChange={(recalage) => void majProfil({ recalage })} />
          <Interrupteur titre="Choisir mon quota moi-même" detail="Si un coach ou un diététicien t’en a donné un" actif={p.quotaManuel !== null} onChange={(oui) => void majProfil({ quotaManuel: oui ? (b?.kcal ?? 2200) : null })} />
        </div>
        {p.quotaManuel !== null && <ChampNombre className="mt-3" nom="Mon quota" unite="kcal" valeur={p.quotaManuel} min={1200} max={7000} onChange={(v) => v !== null && void majProfil({ quotaManuel: v })} />}
      </Section>

      <p className="mt-6 px-1 text-[15px] text-encre-2">Tout reste sur ce téléphone. Rien n’est envoyé.</p>
      {b && <Bouton variante="principal" className="mt-4 min-h-14 w-full" onClick={() => void nav('/manger')}>Voir ma journée</Bouton>}
    </PageSecondaire>
  )
}

function Prenom({ valeur }: { valeur: string }) {
  const [t, setT] = useState(valeur)
  return <Champ nom="Prénom" valeur={t} maxLength={30} autoComplete="given-name" onChange={(v) => { setT(v); void majProfil({ prenom: v.trim() }) }} />
}
