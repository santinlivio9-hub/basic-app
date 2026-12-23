import { CHEFS, type Chef, effortsDe, type Efforts, type Niveau } from '../catalogue/chefs.ts'
import type { Muscle } from '../catalogue/muscles.ts'
import type { Muscles } from '../catalogue/types.ts'
import { type Vue as Planche, VUES } from './carteCorps.data.ts'

/*
 * Écorché de face et de dos, tracé depuis le mannequin 3D (`npm run carte`), dans un repère de 100 × 200 par vue.
 * Chaque tracé ne décrit que la moitié gauche de l'image : l'autre est son miroir.
 */
export const COULEURS: Record<Niveau, string> = { 3: 'var(--muscle-1)', 2: 'var(--muscle-2)', 1: 'var(--muscle-3)' }

interface Props {
  efforts: Efforts
  className?: string
  /** Description lue par VoiceOver. Sans elle, l'image est décorative. */
  description?: string
  /** Rend chaque muscle touchable. Toujours doublé d'une liste : certains muscles sont petits. */
  onMuscle?: (m: Muscle) => void
}

function Vue({ planche, efforts, x, onMuscle }: { planche: Planche; efforts: Efforts; x: number; onMuscle?: Props['onMuscle'] }) {
  const moitie = (
    <>
      <path d={planche.silhouette} fill="var(--tendon)" stroke="var(--tendon)" strokeWidth=".5" />
      {(Object.keys(planche.traces) as Chef[]).map((c) => {
        const n = efforts[c], { muscle } = CHEFS[c]
        return planche.traces[c]!.map((d, i) => (
          <path key={c + i} d={d} fill={n ? COULEURS[n] : 'var(--corps)'} stroke="var(--sillon)" strokeWidth=".55" {...(onMuscle && muscle && { onClick: () => onMuscle(muscle), className: 'cursor-pointer' })} />
        ))
      })}
    </>
  )
  return (
    <g transform={`translate(${x} 0)`}>
      <g>{moitie}</g>
      <g transform="translate(100 0) scale(-1 1)">{moitie}</g>
    </g>
  )
}

/** Corps de face et de dos, côte à côte. */
export function CarteCorps({ efforts, className, description, onMuscle }: Props) {
  return (
    <svg viewBox="0 0 196 200" className={className} {...(description ? { role: 'img', 'aria-label': description } : { 'aria-hidden': true })}>
      <Vue planche={VUES.face} efforts={efforts} x={-2} onMuscle={onMuscle} />
      <Vue planche={VUES.dos} efforts={efforts} x={98} onMuscle={onMuscle} />
    </svg>
  )
}

/** Surface et milieu, en hauteur, de ce qui travaille le plus sur une vue. */
function mesurer(planche: Planche, efforts: Efforts): { aire: number; y: number } {
  const fort = Math.max(0, ...Object.values(efforts))
  let aire = 0, y = 0
  for (const c of Object.keys(planche.traces) as Chef[]) if (efforts[c] === fort) for (const d of planche.traces[c]!) {
    const n = d.match(/-?[\d.]+/g)!.map(Number), xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2)
    const haut = Math.min(...ys), bas = Math.max(...ys), a = (Math.max(...xs) - Math.min(...xs)) * (bas - haut)
    aire += a
    y += a * (haut + bas) / 2
  }
  return { aire, y: aire ? y / aire : 60 }
}

/** Gros plan sur les muscles travaillés, pour les petites images : de loin, une silhouette entière ne dit rien. */
export function GrosPlan(muscles: Muscles) {
  const efforts = effortsDe(muscles)
  const face = mesurer(VUES.face, efforts), dos = mesurer(VUES.dos, efforts)
  const vue = dos.aire > face.aire ? 'dos' : 'face'
  const y = Math.min(154, Math.max(46, (vue === 'dos' ? dos : face).y))
  return (
    <svg viewBox={`4 ${y - 46} 92 92`} preserveAspectRatio="xMidYMid slice" className="size-full" aria-hidden="true">
      <Vue planche={VUES[vue]} efforts={efforts} x={0} />
    </svg>
  )
}
