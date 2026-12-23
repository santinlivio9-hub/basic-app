import { useEffect, useRef, useState } from 'react'
import type { Geste } from '../../mascotte/gestes.ts'
import type { NomPose, NomVisage } from '../../mascotte/poses.ts'

interface Etat { pose: NomPose; visage: NomVisage; saut: number; tour: number; actif: boolean }

/** Fait bouger la mascotte puis la ramène au calme. Un geste nouveau coupe celui en cours. */
export function useGeste(calme: { pose: NomPose; visage: NomVisage }) {
  const [etat, animer] = useState<Etat>({ ...calme, saut: 0, tour: 0, actif: false })
  const minuteur = useRef(0)
  useEffect(() => () => clearTimeout(minuteur.current), [])
  const suite = (ms: number, f: () => void) => { clearTimeout(minuteur.current); minuteur.current = window.setTimeout(f, ms) }
  const calmer = () => animer((e) => ({ ...e, ...calme, actif: false }))
  const reagir = (pose: NomPose, visage: NomVisage, ms: number, saut = false) => { animer((e) => ({ ...e, pose, visage, saut: e.saut + Number(saut), actif: true })); suite(ms, calmer) }
  const jouer = (g: Geste) => {
    // Animations réduites : on montre la pose la plus parlante, sans l'enchaînement.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { const t = g.temps.reduce((a, b) => (b.ms > a.ms ? b : a)); return reagir(t.pose, t.visage, 1600) }
    const pas = (i: number) => {
      const t = g.temps[i]
      if (!t) return calmer()
      animer((e) => ({ pose: t.pose, visage: t.visage, saut: e.saut + Number(!!t.saut), tour: e.tour + Number(!!t.tour), actif: true }))
      suite(t.ms, () => pas(i + 1))
    }
    pas(0)
  }
  return { etat, jouer, reagir }
}
