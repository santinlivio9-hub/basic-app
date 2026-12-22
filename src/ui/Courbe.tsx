import { useId, useRef, useState } from 'react'
import { nombreFr } from '../domaine/crans.ts'
import { dateCourte } from '../domaine/dates.ts'
import { ecartJours, tempsDe, type Point } from '../domaine/nutrition.ts'

const L = 340, H = 168, G = 4, D = 46, HAUT = 14, BAS = 26

/** Graduations rondes : trois ou quatre, qui encadrent les valeurs. */
export function graduations(min: number, max: number): number[] {
  const ecart = Math.max(max - min, 1)
  const pas = [0.5, 1, 2, 5, 10, 20, 50].find((p) => ecart / p <= 3) ?? 100
  const bas = Math.floor(min / pas) * pas, haut = Math.max(bas + pas, Math.ceil(max / pas) * pas)
  return Array.from({ length: Math.round((haut - bas) / pas) + 1 }, (_, i) => bas + i * pas)
}

/** Évolution d'une seule mesure. On pose le doigt pour lire une date ; la liste des valeurs est donnée sous la courbe par l'écran. */
export function Courbe({ points, unite, nom }: { points: Point[]; unite: string; nom: string }) {
  const id = useId()
  const ref = useRef<SVGSVGElement>(null)
  const [vu, voir] = useState<number | null>(null)
  if (points.length < 2) return null
  const debut = points[0]!, fin = points.at(-1)!
  const duree = Math.max(1, ecartJours(debut.jour, fin.jour))
  const ticks = graduations(Math.min(...points.map((p) => p.valeur)), Math.max(...points.map((p) => p.valeur)))
  const x = (p: Point) => G + 5 + (ecartJours(debut.jour, p.jour) / duree) * (L - G - D - 10)
  const y = (v: number) => HAUT + (1 - (v - ticks[0]!) / (ticks.at(-1)! - ticks[0]!)) * (H - HAUT - BAS)
  const ligne = points.map((p, i) => `${i ? 'L' : 'M'}${x(p).toFixed(1)} ${y(p.valeur).toFixed(1)}`).join('')
  const suivre = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect()
    const px = ((clientX - r.left) / r.width) * L
    voir(points.reduce((m, p, i) => (Math.abs(x(p) - px) < Math.abs(x(points[m]!) - px) ? i : m), 0))
  }
  const p = points[vu ?? points.length - 1]!
  return (
    <figure>
      <figcaption className="flex items-baseline justify-between gap-3" aria-live="polite">
        <span><span className="chiffres text-[34px]">{nombreFr(p.valeur, 1)}</span> <span className="text-encre-2">{unite}</span></span>
        <span className="text-[15px] text-encre-2">{dateCourte(tempsDe(p.jour))}</span>
      </figcaption>
      <svg ref={ref} viewBox={`0 0 ${L} ${H}`} role="img" aria-label={`${nom} : de ${nombreFr(debut.valeur, 1)} ${unite} le ${dateCourte(tempsDe(debut.jour))} à ${nombreFr(fin.valeur, 1)} ${unite} le ${dateCourte(tempsDe(fin.jour))}`} className="mt-1 block w-full touch-pan-y select-none" onPointerDown={(e) => suivre(e.clientX)} onPointerMove={(e) => suivre(e.clientX)} onPointerLeave={() => voir(null)}>
        <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--accent)" stopOpacity="0.32" /><stop offset="1" stopColor="var(--accent)" stopOpacity="0" /></linearGradient></defs>
        {ticks.map((t) => <g key={t}><line x1={G} x2={L - D + 6} y1={y(t)} y2={y(t)} stroke="var(--trait)" /><text x={L - D + 12} y={y(t) + 4} fontSize="12" fill="var(--encre-2)">{nombreFr(t, 1)}</text></g>)}
        <path d={`${ligne}L${x(fin)} ${y(ticks[0]!)}L${x(debut)} ${y(ticks[0]!)}Z`} fill={`url(#${id})`} />
        <path d={ligne} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {vu !== null && <line x1={x(p)} x2={x(p)} y1={HAUT} y2={H - BAS} stroke="var(--encre-2)" />}
        <circle cx={x(p)} cy={y(p.valeur)} r="5.5" fill="var(--accent)" stroke="var(--surface)" strokeWidth="2.5" />
        <text x={G} y={H - 6} fontSize="12" fill="var(--encre-2)">{dateCourte(tempsDe(debut.jour))}</text>
        <text x={L - D + 6} y={H - 6} fontSize="12" textAnchor="end" fill="var(--encre-2)">{dateCourte(tempsDe(fin.jour))}</text>
      </svg>
    </figure>
  )
}
