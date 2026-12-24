import { useVisage } from './amis.ts'
import type { Personne } from './types.ts'

/** Photo ou mascotte de quelqu'un, dans une pastille. */
export function Visage({ p, className = 'size-12' }: { p: Personne; className?: string }) {
  return <img src={useVisage(p)} alt="" draggable={false} className={`shrink-0 rounded-full bg-surface-3 object-cover object-top ${className}`} />
}
