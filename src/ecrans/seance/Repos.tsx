import { useEffect } from 'react'
import { agir } from '../../db/actions.ts'
import { ajusterChrono, dureeLisible, minutesSecondes, restantS } from '../../domaine/chrono.ts'
import type { Chrono } from '../../domaine/types.ts'
import { useMaintenant } from '../../ui/hooks.ts'
import { Icone } from '../../ui/icones.tsx'
import { jouer } from '../../ui/son.ts'

const ajuster = (delta: number) => agir((s) => (s.chrono ? { ...s, chrono: ajusterChrono(s.chrono, delta, Date.now()) } : s))
const arreter = () => agir((s) => ({ ...s, chrono: null }))

/** Au-delà de dix minutes, les secondes ne disent plus rien : « 1 h 10 » plutôt que « 70:11 ». */
export const depuis = (s: number) => (s < 600 ? minutesSecondes(s) : dureeLisible(s * 1000))

let dejaSonne: number | null = null

/** Temps de repos restant, sans rien faire d'autre. */
function useReste(chrono: Chrono | null): { reste: number; fini: boolean } {
  const t = useMaintenant(chrono !== null, 250)
  const reste = chrono ? restantS(chrono, Math.max(t, chrono.debut)) : 0
  return { reste, fini: chrono !== null && reste <= 0 }
}

/** Temps de repos restant. Sonne une seule fois, que l'on soit dans la séance ou sur un autre onglet. */
export function useRepos(chrono: Chrono | null, son: boolean): { reste: number; fini: boolean } {
  const { reste, fini } = useReste(chrono)
  useEffect(() => {
    if (!chrono || !fini || dejaSonne === chrono.debut) return
    dejaSonne = chrono.debut
    // Pas de sonnerie au retour d'une longue veille : seulement si la fin arrive sous nos yeux.
    if (son && reste > -2) jouer('repos')
  }, [chrono, fini, reste, son])
  return { reste, fini }
}

/** La lumière du haut de page dit où on en est : orange à l'effort, bleue au repos, verte quand toutes les séries sont faites.
    À part, pour que la séance entière ne soit pas redessinée quatre fois par seconde. */
export function Lueur({ chrono, fait }: { chrono: Chrono | null; fait: boolean }) {
  const { fini } = useReste(chrono)
  const etat = fait ? 'fait' : chrono && !fini ? 'repos' : 'effort'
  useEffect(() => { document.documentElement.dataset.lueur = etat }, [etat])
  useEffect(() => () => { delete document.documentElement.dataset.lueur }, [])
  return null
}

/** Barre de repos, sous l'en-tête. Sa hauteur ne change jamais : rien ne bouge en dessous quand le repos démarre. */
export function Repos({ chrono, prevuS, son, onRegler }: { chrono: Chrono | null; prevuS: number; son: boolean; onRegler: () => void }) {
  const { reste, fini } = useRepos(chrono, son)
  if (!chrono) {
    return (
      <button type="button" onClick={onRegler} className="flex h-12 min-w-0 flex-1 items-center gap-2.5 touche rounded-full bg-surface px-4 text-[15px] text-encre-2">
        <Icone nom="horloge" taille={22} />
        <span className="flex-1 text-left">{prevuS > 0 ? 'Repos après la série' : 'Sans repos automatique'}</span>
        {prevuS > 0 && <span className="chiffres text-xl text-encre">{minutesSecondes(prevuS)}</span>}
      </button>
    )
  }
  if (fini) {
    return (
      <button type="button" data-univers="valide" onClick={() => void arreter()} className="flex h-12 min-w-0 flex-1 animate-[apparait_200ms] items-center gap-2 rounded-full plein px-4 whitespace-nowrap">
        <Icone nom="valide" taille={22} strokeWidth={3} />
        <span className="flex-1 text-left text-[16px] font-bold">Repos terminé</span>
        <span className="tab text-[15px] max-[370px]:hidden">depuis {depuis(-reste)}</span>
      </button>
    )
  }
  const touche = 'cible grid h-10 min-w-12 place-items-center touche rounded-full px-3 text-[15px] font-semibold max-[350px]:min-w-10 max-[350px]:px-2'
  return (
    <div role="group" aria-label="Repos" data-univers="repos" className="relative flex h-12 min-w-0 flex-1 items-center gap-1 creux overflow-hidden rounded-full bg-surface pr-1 pl-4">
      <span className="absolute inset-0 origin-left bg-linear-to-r from-accent/45 to-accent/20 transition-transform duration-250 ease-linear" style={{ transform: `scaleX(${Math.min(1, reste / chrono.dureeS)})` }} />
      <span role="timer" className="chiffres relative flex-1 text-[22px] text-bleu">{minutesSecondes(reste)}</span>
      <button type="button" onClick={() => void ajuster(-15)} aria-label="−15 s" className={touche}>−15</button>
      <button type="button" onClick={() => void ajuster(15)} aria-label="+15 s" className={touche}>+15</button>
      <button type="button" onClick={() => void arreter()} aria-label={`Passer le repos, ${minutesSecondes(reste)}`} className={touche}>Passer</button>
    </div>
  )
}
