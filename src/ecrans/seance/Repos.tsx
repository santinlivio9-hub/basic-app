import { useEffect } from 'react'
import { agir } from '../../db/actions.ts'
import { ajusterChrono, minutesSecondes, restantS } from '../../domaine/chrono.ts'
import type { Chrono } from '../../domaine/types.ts'
import { useMaintenant } from '../../ui/hooks.ts'
import { Icone } from '../../ui/icones.tsx'
import { sonnerFinRepos } from '../../ui/son.ts'

const ajuster = (delta: number) => agir((s) => (s.chrono ? { ...s, chrono: ajusterChrono(s.chrono, delta, Date.now()) } : s))
const arreter = () => agir((s) => ({ ...s, chrono: null }))

let dejaSonne: number | null = null

/** Temps de repos restant. Sonne une seule fois, que l'on soit dans la séance ou sur un autre onglet. */
export function useRepos(chrono: Chrono | null, son: boolean): { reste: number; fini: boolean } {
  const t = useMaintenant(chrono !== null, 250)
  const reste = chrono ? restantS(chrono, Math.max(t, chrono.debut)) : 0
  const fini = chrono !== null && reste <= 0
  useEffect(() => {
    if (!chrono || !fini || dejaSonne === chrono.debut) return
    dejaSonne = chrono.debut
    // Pas de sonnerie au retour d'une longue veille : seulement si la fin arrive sous nos yeux.
    if (son && reste > -2) sonnerFinRepos()
  }, [chrono, fini, reste, son])
  return { reste, fini }
}

/** Barre de repos, sous l'en-tête. Sa hauteur ne change jamais : rien ne bouge en dessous quand le repos démarre. */
export function Repos({ chrono, prevuS, son, onRegler }: { chrono: Chrono | null; prevuS: number; son: boolean; onRegler: () => void }) {
  const { reste, fini } = useRepos(chrono, son)
  if (!chrono) {
    return (
      <button type="button" onClick={onRegler} className="flex h-14 w-full items-center gap-2.5 rounded-full bg-surface px-5 text-encre-2 active:bg-surface-2">
        <Icone nom="horloge" taille={22} />
        <span className="flex-1 text-left">{prevuS > 0 ? 'Repos après la série' : 'Sans repos automatique'}</span>
        {prevuS > 0 && <span className="chiffres text-xl text-encre">{minutesSecondes(prevuS)}</span>}
      </button>
    )
  }
  if (fini) {
    return (
      <button type="button" onClick={() => void arreter()} className="flex h-14 w-full animate-[apparait_200ms] items-center gap-2.5 rounded-full bg-accent px-5 text-sur-accent">
        <Icone nom="valide" taille={22} strokeWidth={3} />
        <span className="flex-1 text-left text-lg font-bold">Repos terminé</span>
        <span className="tab">depuis {minutesSecondes(reste)}</span>
      </button>
    )
  }
  const touche = 'relative grid h-12 min-w-14 place-items-center rounded-full bg-surface-3 px-3 text-[15px] font-semibold active:brightness-125'
  return (
    <div role="group" aria-label="Repos" className="relative flex h-14 items-center gap-1 overflow-hidden rounded-full bg-surface pr-1 pl-5">
      <span className="absolute inset-0 origin-left bg-accent/25 transition-transform duration-250 ease-linear" style={{ transform: `scaleX(${Math.min(1, reste / chrono.dureeS)})` }} />
      <span className="relative flex flex-1 items-baseline gap-2">
        <span role="timer" className="chiffres text-[28px]">{minutesSecondes(reste)}</span>
        <span className="text-[15px]">repos</span>
      </span>
      <button type="button" onClick={() => void ajuster(-15)} aria-label="−15 s" className={touche}>−15</button>
      <button type="button" onClick={() => void ajuster(15)} aria-label="+15 s" className={touche}>+15</button>
      <button type="button" onClick={() => void arreter()} aria-label={`Passer le repos, ${minutesSecondes(reste)}`} className={touche}>Passer</button>
    </div>
  )
}
