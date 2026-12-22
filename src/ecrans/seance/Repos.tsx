import { useEffect, useRef } from 'react'
import { agir } from '../../db/actions.ts'
import { ajusterChrono, minutesSecondes, restantS } from '../../domaine/chrono.ts'
import type { Chrono } from '../../domaine/types.ts'
import { useMaintenant } from '../../ui/hooks.ts'
import { sonnerFinRepos } from '../../ui/son.ts'

const ajuster = (delta: number) => agir((s) => (s.chrono ? { ...s, chrono: ajusterChrono(s.chrono, delta, Date.now()) } : s))
const arreter = () => agir((s) => ({ ...s, chrono: null }))

/** Bande de repos, toujours à la même place et de la même hauteur pour que rien ne bouge sous le pouce. */
export function Repos({ chrono, prevuS, son, onRegler }: { chrono: Chrono | null; prevuS: number; son: boolean; onRegler: () => void }) {
  const t = useMaintenant(chrono !== null, 250)
  const reste = chrono ? restantS(chrono, Math.max(t, chrono.debut)) : 0
  const fini = chrono !== null && reste <= 0

  // Sonne une seule fois, et seulement si la fin arrive sous nos yeux (pas au retour d'une longue veille).
  const sonne = useRef<number | null>(null)
  useEffect(() => {
    if (!chrono || !fini || sonne.current === chrono.debut) return
    sonne.current = chrono.debut
    if (son && reste > -2) sonnerFinRepos()
  }, [chrono, fini, reste, son])

  if (!chrono) {
    return (
      <button type="button" onClick={onRegler} className="flex h-14 w-full items-center justify-center gap-2 text-encre-2">
        {prevuS > 0 ? <>Repos prévu <span className="tab font-semibold text-encre">{minutesSecondes(prevuS)}</span></> : 'Sans repos automatique'}
      </button>
    )
  }
  if (fini) {
    return (
      <button type="button" onClick={() => void arreter()} className="flex h-14 w-full animate-[apparait_200ms] items-center justify-center gap-3 rounded-m bg-encre text-fond">
        <span className="font-bold">Repos terminé</span>
        <span className="tab">depuis {minutesSecondes(reste)}</span>
      </button>
    )
  }
  return (
    <div className="relative flex h-14 items-center justify-between">
      <span className="absolute inset-x-0 top-0 h-1 overflow-hidden rounded-full bg-surface-2">
        <span className="block h-full origin-left bg-accent transition-transform duration-250 ease-linear" style={{ transform: `scaleX(${Math.min(1, reste / chrono.dureeS)})` }} />
      </span>
      <button type="button" onClick={() => void ajuster(-15)} className="min-h-12 min-w-20 rounded-m font-semibold active:bg-surface">−15 s</button>
      <button type="button" onClick={() => void arreter()} aria-label={`Repos, ${minutesSecondes(reste)}. Passer`} className="flex min-h-12 items-baseline gap-2 px-3">
        <span role="timer" className="chiffres text-[30px] text-accent-texte">{minutesSecondes(reste)}</span>
        <span className="text-encre-2">passer</span>
      </button>
      <button type="button" onClick={() => void ajuster(15)} className="min-h-12 min-w-20 rounded-m font-semibold active:bg-surface">+15 s</button>
    </div>
  )
}
