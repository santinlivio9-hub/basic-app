import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useDonnees } from '../db/donnees.tsx'
import { graineDe, tirer, type Variables } from '../domaine/repliques.ts'
import { humeurDe, situations, type Moment } from '../domaine/situation.ts'
import { Bouton, BoutonIcone } from '../ui/base.tsx'
import { Portrait } from './Portrait.tsx'
import { ACCUEIL } from './repliques/accueil.ts'

/** La mascotte sur l'accueil : elle réagit à ta journée. Un appui sur elle, et elle dit autre chose. */
export function Compagnon({ moment, variables, jour }: { moment: Moment; variables: Variables; jour: string }) {
  const { mascotte: m } = useDonnees()
  const nav = useNavigate()
  const [appuis, appuyer] = useState(0)
  const l = situations(moment)
  const s = l[appuis % l.length]!
  const texte = tirer(ACCUEIL[s], m.ton, m.perso, { ...variables, moi: m.perso === 'livio' ? 'Livio' : 'Rato' }, graineDe(`${jour}${s}${m.ton}${m.perso}`) + appuis * 7919)
  return (
    <section aria-label="Mon compagnon" className="mb-1 flex items-end gap-1">
      <button type="button" aria-label="Faire réagir la mascotte" onClick={() => appuyer((n) => n + 1)} className="-mb-1 -ml-3 w-[148px] shrink-0 active:brightness-110"><Portrait humeur={humeurDe(s, m.ton)} className="w-full" /></button>
      <div className="bulle bulle-gauche mb-5 min-w-0 flex-1 p-4 pb-3.5">
        <p key={texte} aria-live="polite" className="animate-[apparait_200ms] text-[17px] leading-snug font-semibold text-pretty">{texte}</p>
        <div className="mt-3 flex gap-2">
          <Bouton icone="bulle" className="flex-1 px-2! text-[15px]" onClick={() => void nav('/mascotte', { state: { texte, humeur: humeurDe(s, m.ton) } })}>Répondre</Bouton>
          <BoutonIcone icone="cintre" nom="L’habiller" onClick={() => void nav('/mascotte/tenue')} />
        </div>
      </div>
    </section>
  )
}
