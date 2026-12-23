import { useId } from 'react'
import { majProfil } from '../../db/nutrition.ts'
import { nombreFr } from '../../domaine/crans.ts'
import { ageDe, FACTEURS, jourDe, poidsMini, tempsDe, versPoidsVise, type Activite, type Alerte, type Objectif, type Profil, type Rythme, type Sexe } from '../../domaine/nutrition.ts'
import { CHAMP, Segments } from '../../ui/base.tsx'
import { ChampNombre } from '../../ui/ChampNombre.tsx'
import { Icone } from '../../ui/icones.tsx'
import type { Nutrition } from '../manger/useNutrition.ts'

/** Champs du profil, communs à l'écran « Mon profil » et à la première ouverture. */
export const ALERTES: Record<Alerte, string> = {
  mineur: 'Avant 18 ans, on ne se met pas en déficit sans suivi médical : le quota reste au maintien.',
  maigreur: 'Ton poids est déjà bas pour ta taille : le quota reste au maintien. Pour maigrir encore, vois un médecin.',
  plancher: 'Le quota s’arrête à ton métabolisme de base : descendre plus bas fait surtout perdre du muscle.',
}
const RYTHMES: Record<Exclude<Objectif, 'maintien'>, { v: Rythme; nom: string }[]> = {
  seche: [{ v: 'doux', nom: 'Douce, −10 %' }, { v: 'soutenu', nom: 'Soutenue, −20 %' }],
  masse: [{ v: 'doux', nom: 'Propre, +7 %' }, { v: 'soutenu', nom: 'Rapide, +14 %' }],
}

export const ChoixSexe = ({ p }: { p: Profil }) => (
  <>
    <Segments<Sexe> nom="Sexe" valeur={p.sexe ?? ('' as Sexe)} options={[{ v: 'homme', nom: 'Homme' }, { v: 'femme', nom: 'Femme' }]} onChange={(sexe) => void majProfil({ sexe })} />
    <p className="mt-1.5 mb-4 px-1 text-[15px] text-encre-2">Sert seulement à la formule du métabolisme.</p>
  </>
)

export function ChampNaissance({ valeur, jour, onChange }: { valeur: string; jour: string; onChange: (v: string) => void }) {
  const id = useId()
  return (
    <>
      <label htmlFor={id} className="mb-1.5 flex justify-between px-1 text-[15px] font-semibold">Date de naissance{valeur && <span className="font-normal text-encre-2">{ageDe(valeur, jour)} ans</span>}</label>
      <input id={id} type="date" defaultValue={valeur} autoComplete="bday" min="1920-01-01" max={jourDe(tempsDe(jour) - 12 * 365.25 * 86_400_000)} onChange={(e) => { if (e.target.validity.valid) onChange(e.target.value) }} className={`${CHAMP} mb-4 block appearance-none`} />
    </>
  )
}

export function ChoixObjectif({ x }: { x: Nutrition }) {
  const { profil: p, besoins: b, poids } = x
  const v = poids && p.poidsVise && b ? versPoidsVise(poids, p.poidsVise, b.kgParSemaine) : null
  return (
    <div data-univers="nutrition">
      <Segments<Objectif> nom="Objectif" valeur={p.objectif} options={[{ v: 'seche', nom: 'Sèche' }, { v: 'maintien', nom: 'Maintien' }, { v: 'masse', nom: 'Masse' }]} onChange={(objectif) => void majProfil({ objectif })} />
      {p.objectif !== 'maintien' && <div className="mt-2.5"><Segments<Rythme> nom="Rythme" valeur={p.rythme} options={RYTHMES[p.objectif]} onChange={(rythme) => void majProfil({ rythme })} /></div>}
      {b && Math.abs(b.kgParSemaine) > 0.02 && <p className="mt-2 px-1 text-[15px] text-encre-2">Environ {nombreFr(Math.abs(b.kgParSemaine), 2)} kg {b.kgParSemaine < 0 ? 'perdu' : 'pris'} par semaine.</p>}
      <ChampNombre className="mt-4" nom="Poids visé (facultatif)" unite="kg" valeur={p.poidsVise} min={p.tailleCm ? poidsMini(p.tailleCm) : 40} max={200} onChange={(poidsVise) => void majProfil({ poidsVise })} />
      {v && <p className="mt-1.5 px-1 text-[15px] text-encre-2">{v.reste === 0 ? 'Tu y es.' : `${nombreFr(Math.abs(v.reste), 1)} kg à ${v.reste < 0 ? 'perdre' : 'prendre'}${v.semaines ? `, soit environ ${v.semaines} ${v.semaines > 1 ? 'semaines' : 'semaine'} à ce rythme` : '. Ton objectif actuel n’y mène pas : change-le au-dessus'}.`}</p>}
    </div>
  )
}

export const ChoixActivite = ({ p }: { p: Profil }) => (
  <div role="radiogroup" aria-label="Activité" className="groupe">
    {(Object.keys(FACTEURS) as Activite[]).map((a) => (
      <button key={a} type="button" role="radio" aria-checked={p.activite === a} onClick={() => void majProfil({ activite: a })} className="flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left active:bg-surface-2">
        <span className="min-w-0 flex-1"><span className="block leading-snug font-semibold">{FACTEURS[a].nom}</span><span className="block text-[15px] leading-snug text-encre-2">{FACTEURS[a].detail}</span></span>
        <span className={`grid size-7 shrink-0 place-items-center rounded-full ${p.activite === a ? 'plein' : 'border-2 border-encre-2'}`}>{p.activite === a && <Icone nom="valide" taille={18} strokeWidth={3} />}</span>
      </button>
    ))}
  </div>
)
