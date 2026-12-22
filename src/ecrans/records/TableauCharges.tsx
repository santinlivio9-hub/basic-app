import { nombreFr } from '../../domaine/crans.ts'
import { tableauCharges } from '../../domaine/force.ts'
import type { Charge } from '../../domaine/types.ts'

/** Charges conseillées de 1 à 12 répétitions, calées sur les crans de la machine. Avec `onChoisir`, une ligne remplit la série. */
export function TableauCharges({ rm, crans, onChoisir }: { rm: number; crans: Charge[]; onChoisir?: (reps: number, charge: Charge) => void }) {
  return (
    <ol className="groupe">
      {tableauCharges(rm, crans).map((l) => {
        const part = l.theorique / rm
        const contenu = (
          <>
            <span className="tab w-[74px] shrink-0 text-left"><b className="chiffres text-xl">{l.reps}</b> <span className="text-[15px] text-encre-2">rép.</span></span>
            <span aria-hidden="true" className="creux h-2.5 flex-1 overflow-hidden rounded-full bg-surface-2"><span className="plein block h-full rounded-full" style={{ width: `${part * 100}%` }} /></span>
            <span className="tab w-11 shrink-0 text-right text-[15px] text-encre-2">{Math.round(part * 100)} %</span>
            <span className="tab w-[82px] shrink-0 text-right"><b className="chiffres text-xl">{l.charge?.etiquette ?? nombreFr(l.theorique, 0)}</b> <span className="text-[15px] text-encre-2">kg</span></span>
          </>
        )
        const c = 'flex min-h-12 w-full items-center gap-2 px-4'
        return <li key={l.reps}>{onChoisir && l.charge ? <button type="button" className={`${c} active:bg-surface-2`} onClick={() => onChoisir(l.reps, l.charge!)}>{contenu}</button> : <div className={c}>{contenu}</div>}</li>
      })}
    </ol>
  )
}

export const ExplicationRM = () => <p className="mt-3 px-1 text-[15px] text-encre-2">Estimation d’Epley : charge × (1 + répétitions ÷ 30). Elle est fiable jusqu’à 12 répétitions, et plus juste quand la série est dure. Ce n’est pas une charge à tenter sans pareur.</p>
