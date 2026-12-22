import type { Muscle } from '../catalogue/muscles.ts'

/*
 * Carte du corps, face et dos, dans un repère de 100 × 200 par vue. L'axe du corps est x = 50.
 * Chaque tracé ne décrit que la moitié gauche de l'image : l'autre est son miroir.
 */
const SILHOUETTE =
  'M50 4C44.6 4 41.6 8 41.8 13.4C42 18 43.6 21.6 45.6 23.6V28.6C42 31 35.6 31.6 31.4 34.4C27.4 37 26 41.6 25.4 47.6C24.8 54 22.6 60.4 20.6 67C18.6 73.6 16.8 80.4 15.4 87.6C14.8 91 13 94 13 98.4C13 102.6 14.6 105.4 17 105.2C19.6 105 20.4 100.6 21 96C21.4 92 22.8 88.4 24.8 83.6C28 76 30 68.6 31.4 61.6L33 56C34.4 62.6 35.6 68.6 35.4 75C35.2 82 32.4 88.6 31.8 97C31 108.4 33 119.6 34.6 129.6C35.6 136 34 142.6 34.6 149.6C35.2 158.6 38 168 39 177.6C39.4 182.6 37.4 187 37 191C36.8 194.4 39.6 195.6 43 195.6C46 195.6 47.4 193.6 47 189.6C46.4 184 45.8 179.6 46.4 172.6C47.2 163 49 153.6 48.4 144.6C48 138.6 48.4 132 49 124.6L49.6 104H50Z'

type Traces = Partial<Record<Muscle, string[]>>

const FACE: Traces = {
  trapezes: ['M45.4 26.4C44.6 29.4 40.4 31 37 32.4C41 33 45.6 32.8 48.4 33.6Z'],
  epaules_avant: ['M37.4 34C33.8 35.2 31.4 38 30.8 42.6C32.6 45 34.8 44.6 36.2 41.6C37 39 38.2 36.6 40 34.8C39.4 34 38.4 33.8 37.4 34Z'],
  epaules_cote: ['M34.6 34.4C29.6 36 27 40.6 26.6 47.4C28.2 48.4 29.6 46.2 30 43.4C30.6 39.6 32.2 36.6 34.6 34.4Z'],
  pectoraux: ['M49.4 36.4C46 34.8 42.4 34.8 40.4 36.2C38.2 38 37.2 41.4 35.6 44C35 47.6 37.6 51.8 42 52.2C45.6 52.4 48.4 51 49.4 48.8Z'],
  biceps: ['M30.8 46.6C28.4 48.6 27 52.6 26 57.4C25.4 60.8 26.8 63 28.8 61.2C31 58.8 32.4 54 32.8 49.6C32.8 47 32 45.8 30.8 46.6Z'],
  avant_bras: ['M25.2 63.4C22.8 67 20.6 73.6 19 80.6C18.4 84 17.6 87.6 18 89.4C19.4 90 20.8 88 22 85C25 78 27.8 70.4 28.6 64.4C27.8 63.4 26.4 62.8 25.2 63.4Z'],
  abdominaux: ['M49.4 53.6C46.6 54.2 44.8 55 44.2 57.6C43.6 61.4 44 64.2 44 67.8C44 73 43.6 77.6 44.4 82C45.6 86.6 47.6 90 49.4 92.4Z'],
  obliques: ['M37 52.6C39 54.6 41.4 55.4 43 56C42.2 61 42.6 66.4 42.6 70.6C42.6 75.4 42 79 42.6 82.6C40.4 81.6 37.8 79.8 36.8 77.4C37.4 69.4 36 61 34.8 54.4C35.2 52.4 36 52 37 52.6Z'],
  abducteurs: ['M35.8 82C34 86.6 33 92 32.8 97.6C34 99.6 35.4 98 36 94.6C36.4 91 37.6 87 38.6 84.6C37.8 83.4 36.6 82.4 35.8 82Z'],
  quadriceps: ['M38.4 88.6C35.4 95 33.6 102 34 110C34.4 117.4 35.6 124.4 37.4 129.4C38.8 131.4 40.6 130 41.4 127.4C43 128.6 45.2 128.2 45.8 125.4C46.8 118 46 108 44.2 101.6C42.8 96.4 40.6 92 38.4 88.6Z'],
  adducteurs: ['M41.4 88C43.4 93.4 46 99.6 46.8 107C48 107.6 48.6 104 48.8 100.6C48.8 96.6 46 91.6 41.4 88Z'],
  mollets: ['M36.2 140C35.4 145.6 36 152 37.4 158C38.2 160.6 39 158.6 38.8 154.6C38.4 149.6 37.8 143.6 36.2 140ZM47 141C47.6 147.6 46.6 154.6 45.2 160C44.4 161.6 43.6 158.6 44 154.6C44.4 149 45.6 144 47 141Z'],
}

const DOS: Traces = {
  trapezes: ['M49.4 26C47.4 28.4 46 30.4 42.4 31.6C39.6 32.6 37.8 33 36.4 33.6C40 35.8 43.4 38 45.6 42.6C47.2 47 48.4 52.6 49.4 57.6Z'],
  epaules_arriere: ['M35.6 34.4C30.4 35.8 27.4 40.4 26.8 47C29 48 31.4 45.6 33.4 42.6C35.4 40 38 38 40.4 37C39 35.8 37.4 34.8 35.6 34.4Z'],
  milieu_dos: ['M41.4 38C38.8 39 36.6 41 35.6 43.4C38 45.2 41.4 46.6 46 48.4C45 44 43.6 40.4 41.4 38Z'],
  dorsaux: ['M34.6 45C34 49 34.8 53.6 36 58C37 62.4 38 66 40.4 69.6C43.4 70 46.4 68 48.8 65.4C48.4 60 47.6 54.6 46.6 50.4C42 48.8 37.8 47 34.6 45Z'],
  triceps: ['M32.6 46.4C29.8 47.8 27.8 51.6 26.6 56.8C26 60.4 27.4 62.8 29.4 61C31.8 58.4 33.4 53.6 33.8 49.4C33.8 47.2 33.4 46.2 32.6 46.4Z'],
  avant_bras: ['M25.2 63.4C22.8 67 20.6 73.6 19 80.6C18.4 84 17.6 87.6 18 89.4C19.4 90 20.8 88 22 85C25 78 27.8 70.4 28.6 64.4C27.8 63.4 26.4 62.8 25.2 63.4Z'],
  lombaires: ['M49.4 67.4C46.4 70 43.4 71.4 41 71.4C40.4 75 41 78.4 43 80.4C45 81.6 47.6 83 49.4 86Z'],
  abducteurs: ['M37.4 77C35.2 80.4 33.8 84 33.4 87.4C35.4 86 38.6 82.8 41.2 81C40 79.4 38.6 77.8 37.4 77Z'],
  fessiers: ['M49.4 88C47 84 44 82.4 41.6 82.6C37.4 84.6 33.6 89 32.8 94.6C32.8 100 36.6 103.4 41.6 103.2C45.6 103 48.6 101 49.4 97.6Z'],
  ischios: ['M34 102C33.6 110 34.8 119 36.6 127C38 132.6 40 131.6 41 126C42 130.6 44.8 131 45.8 126C47 119 47.6 111 47.2 104.6C43.4 106.4 37.8 106 34 102Z'],
  adducteurs: ['M48.8 102.8C48 107 47.8 113 47.4 118.6C48.4 117 49 111 49.2 104.6Z'],
  mollets: ['M36 135C34.8 142 35 150 37.2 157C39 160.6 41 159.6 41.4 154.6C42.4 160 44.8 160.6 46 156.6C47.8 150 48.2 142 47.2 136C44.4 133 39.4 132.6 36 135Z'],
}

export type Teinte = 1 | 2

interface Props {
  /** 1 : muscle principal, 2 : secondaire. */
  teintes: Partial<Record<Muscle, Teinte>>
  className?: string
  /** Description lue par VoiceOver. Sans elle, l'image est décorative. */
  description?: string
  /** Rend chaque muscle touchable. Toujours doublé d'une liste : certains muscles sont petits. */
  onMuscle?: (m: Muscle) => void
}

function Vue({ traces, teintes, x, onMuscle }: { traces: Traces; teintes: Props['teintes']; x: number; onMuscle?: Props['onMuscle'] }) {
  const moitie = (
    <>
      <path d={SILHOUETTE} fill="var(--corps)" stroke="var(--corps)" strokeWidth=".6" />
      {(Object.keys(traces) as Muscle[]).map((m) => {
        const t = teintes[m]
        return traces[m]!.map((d, i) => (
          <path key={m + i} d={d} fill={t === 1 ? 'var(--muscle-1)' : t === 2 ? 'var(--muscle-2)' : 'var(--fond)'} fillOpacity={t ? 1 : 0.28} {...(onMuscle && { onClick: () => onMuscle(m), stroke: 'transparent', strokeWidth: 3, className: 'cursor-pointer' })} />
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
export function CarteCorps({ teintes, className, description, onMuscle }: Props) {
  return (
    <svg viewBox="0 0 180 200" className={className} {...(description ? { role: 'img', 'aria-label': description } : { 'aria-hidden': true })}>
      <Vue traces={FACE} teintes={teintes} x={-4} onMuscle={onMuscle} />
      <Vue traces={DOS} teintes={teintes} x={84} onMuscle={onMuscle} />
    </svg>
  )
}

/** Hauteur de chaque muscle sur la silhouette, de 0 (tête) à 200 (pieds). */
const HAUTEURS: Record<Muscle, number> = {
  trapezes: 38, epaules_avant: 42, epaules_cote: 42, epaules_arriere: 42, pectoraux: 48, milieu_dos: 52, biceps: 58, triceps: 58, dorsaux: 62, abdominaux: 72, obliques: 74, lombaires: 78, avant_bras: 80,
  fessiers: 100, abducteurs: 102, adducteurs: 118, quadriceps: 126, ischios: 130, mollets: 160,
}

/** Gros plan sur les muscles travaillés, pour les petites images : de loin, une silhouette entière ne dit rien. */
export function GrosPlan({ principaux, secondaires }: { principaux: Muscle[]; secondaires: Muscle[] }) {
  const vue = meilleureVue(principaux)
  const y = Math.min(154, Math.max(46, principaux.reduce((s, m) => s + HAUTEURS[m], 0) / Math.max(1, principaux.length)))
  return (
    <svg viewBox={`4 ${y - 46} 92 92`} preserveAspectRatio="xMidYMid slice" className="size-full" aria-hidden="true">
      <Vue traces={vue === 'face' ? FACE : DOS} teintes={teintesDe({ principaux, secondaires })} x={0} />
    </svg>
  )
}

/** Vue où l'on voit le mieux un ensemble de muscles. */
export function meilleureVue(muscles: Muscle[]): 'face' | 'dos' {
  const n = (t: Traces) => muscles.filter((m) => t[m]).length
  const auDos: Muscle[] = ['ischios', 'fessiers', 'dorsaux', 'milieu_dos', 'trapezes', 'mollets', 'triceps', 'lombaires', 'epaules_arriere']
  return n(DOS) > n(FACE) || (n(DOS) === n(FACE) && muscles.some((m) => auDos.includes(m))) ? 'dos' : 'face'
}

export const teintesDe = (m: { principaux: Muscle[]; secondaires: Muscle[] }): Partial<Record<Muscle, Teinte>> =>
  Object.fromEntries([...m.secondaires.map((x) => [x, 2] as const), ...m.principaux.map((x) => [x, 1] as const)])
