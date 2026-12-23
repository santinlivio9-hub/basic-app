import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { useDonnees } from '../db/donnees.tsx'
import { restantS } from '../domaine/chrono.ts'
import { graineDe, tirer, type Variables } from '../domaine/repliques.ts'
import { nbValidees, prochaineSerie } from '../domaine/seance.ts'
import type { ExerciceSeance, Seance } from '../domaine/types.ts'
import { useMaintenant } from '../ui/hooks.ts'
import { Icone } from '../ui/icones.tsx'
import { Tete } from './Portrait.tsx'
import { PENDANT } from './repliques/seance.ts'

/** Un mot de la mascotte, en une ligne. Un appui ouvre la discussion. */
export function PetiteBulle({ quoi, variables = {}, cle, className = '' }: { quoi: keyof typeof PENDANT; variables?: Variables; cle: string; className?: string }) {
  const { mascotte: m } = useDonnees()
  const nav = useNavigate()
  if (!m.visible) return null
  const texte = tirer(PENDANT[quoi], m.ton, m.perso, variables, graineDe(cle + quoi + m.ton + m.perso))
  return (
    <button type="button" aria-label={`${m.perso === 'livio' ? 'Livio' : 'Rato'} : ${texte} Répondre`} onClick={() => void nav('/mascotte', { state: { texte, humeur: 'content' } })} className={`flex w-full items-end gap-2.5 text-left active:brightness-110 ${className}`}>
      <Tete className="size-14 shrink-0 rounded-[20px] bg-surface-2" />
      <span className="bulle bulle-gauche flex min-h-14 min-w-0 flex-1 items-center gap-2 py-2 pr-3 pl-4">
        <span key={texte} className="flex-1 animate-[apparait_200ms] text-[15px] leading-snug font-semibold text-pretty">{texte}</span>
        <Icone nom="bulle" taille={22} className="shrink-0 text-accent-texte" />
      </span>
    </button>
  )
}

/** Pendant la séance : sa tête à côté du repos, et une bulle de quelques secondes après chaque série. */
export function MascotteSeance({ s, e, record, prenom }: { s: Seance; e: ExerciceSeance; record: boolean; prenom: string }) {
  const { mascotte: m } = useDonnees()
  const nav = useNavigate()
  const t = useMaintenant(s.chrono !== null, 1000)
  const faites = s.exercices.reduce((n, x) => n + nbValidees(x), 0)
  const reste = s.exercices.reduce((n, x) => n + x.series.length, 0) - faites
  const ici = prochaineSerie(e) ? e.series.length - nbValidees(e) : 0
  const pause = !!s.chrono && restantS(s.chrono, Math.max(t, s.chrono.debut)) <= 0
  const quoi = !faites ? 'debut' : record ? 'record' : !reste ? 'finie' : pause ? 'reposfini' : reste === 1 ? 'derniereserie' : 'serie'
  const cle = `${faites}${quoi}`
  // Rien au retour sur l'écran : elle ne parle que si quelque chose vient de se passer.
  const [vue, voir] = useState(() => (faites || Date.now() - s.debut > 8000 ? cle : ''))
  useEffect(() => {
    if (vue === cle) return
    const f = setTimeout(() => voir(cle), 4200)
    return () => clearTimeout(f)
  }, [vue, cle])
  if (!m.visible) return null
  const nom = m.perso === 'livio' ? 'Livio' : 'Rato'
  const texte = tirer(PENDANT[quoi], m.ton, m.perso, { prenom, resteseries: ici ? `${ici} série${ici > 1 ? 's' : ''}` : null }, graineDe(s.id + cle + m.ton + m.perso))
  return (
    <>
      <button type="button" aria-label={`Parler à ${nom}`} onClick={() => void nav('/mascotte')} className="touche size-14 shrink-0 overflow-hidden rounded-[20px] bg-surface-2"><Tete className="size-full" /></button>
      <div aria-live="polite" className="pointer-events-none absolute inset-x-4 top-[calc(100%+10px)] z-20">
        {vue !== cle && <p key={cle} className="bulle w-fit max-w-full origin-top-left animate-[bulle_200ms_var(--ease-net)] bg-surface-3! px-4 py-3 text-[17px] leading-snug font-semibold shadow-[0_14px_30px_-6px_var(--ombre)] before:absolute before:-top-[9px] before:left-5 before:h-3 before:w-5 before:bg-surface-3 before:content-[''] before:[clip-path:polygon(35%_0,100%_100%,0_100%)]">{texte}</p>}
      </div>
    </>
  )
}
