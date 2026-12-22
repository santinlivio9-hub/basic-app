import { useDonnees } from '../db/donnees.tsx'
import { VignetteMachine } from './Vignette.tsx'

/** Aperçu d'une routine : ses machines en vignettes, dans l'ordre. */
export function BandeMachines({ exercices, max = 5 }: { exercices: string[]; max?: number }) {
  const d = useDonnees()
  const place = exercices.length > max ? max - 1 : max
  return (
    <span aria-hidden="true" className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${max}, minmax(0, 1fr))` }}>
      {exercices.slice(0, place).map((id, i) => {
        const e = d.exercice(id)
        const m = e && d.machine(e.machineId)
        return m ? <VignetteMachine key={i} machine={m} muscles={e.muscles} className="aspect-square w-full" /> : <span key={i} className="aspect-square rounded-m bg-surface-2" />
      })}
      {exercices.length > place && <span className="chiffres grid aspect-square place-items-center rounded-m bg-surface-2 text-lg text-encre-2">+{exercices.length - place}</span>}
    </span>
  )
}
