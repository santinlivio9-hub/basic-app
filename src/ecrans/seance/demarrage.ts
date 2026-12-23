import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useRef } from 'react'
import { useNavigate } from 'react-router'
import { demarrerRoutine, demarrerSeance, seanceEnCours } from '../../db/actions.ts'
import { db } from '../../db/base.ts'
import { demarrerCoach, useSuivi } from '../../db/coach.ts'
import type { Routine } from '../../db/types.ts'
import { ilYA } from '../../domaine/dates.ts'
import { prochaineRoutine } from '../../domaine/routines.ts'

/** Tout ce qu'il faut pour lancer une séance, depuis l'accueil, l'onglet Routines ou le bouton central. */
export function useDemarrage(t: number) {
  const nav = useNavigate()
  const lance = useRef(false)
  const x = useLiveQuery(async () => {
    const [routines, dossiers, encours, faites] = await Promise.all([db.routines.orderBy('ordre').toArray(), db.dossiers.orderBy('ordre').toArray(), seanceEnCours(), db.seances.where('etat').equals('terminee').toArray()])
    return { routines, dossiers, encours: encours ?? null, faites: faites.sort((a, b) => b.debut - a.debut) }
  })
  const coach = useSuivi()
  const prochaine = useMemo(() => (x ? prochaineRoutine(x.routines, x.faites) : null), [x])
  if (!x || coach === undefined) return null

  const partir = async (f: () => Promise<string>) => {
    if (lance.current) return
    lance.current = true
    void navigator.storage?.persist?.()
    try { await f() } finally { lance.current = false }
    void nav('/seance')
  }
  return {
    ...x,
    prochaine,
    /** Séance du Coach à faire ; nul sans programme, ou une fois fini. */
    coach: coach && !coach.ou.fini ? coach : null,
    lancerCoach: () => { if (coach) void partir(() => demarrerCoach(coach)) },
    lancer: (r: Routine) => void partir(() => demarrerRoutine(r)),
    libre: () => void partir(() => demarrerSeance('Séance libre', [])),
    derniereFois: (r: Routine) => {
      const s = x.faites.find((f) => f.routineId === r.id)
      return s ? ilYA(s.debut, t) : 'jamais faite'
    },
  }
}

export type Demarrage = NonNullable<ReturnType<typeof useDemarrage>>
export const compter = (n: number, un: string, plusieurs = `${un}s`) => `${n} ${n > 1 ? plusieurs : un}`
export const nbSeries = (r: Routine) => r.exercices.reduce((n, e) => n + e.series.filter((s) => s !== 'echauffement').length, 0)
