import { useEffect, useRef, type ReactNode } from 'react'
import { Icone } from '../../ui/icones.tsx'

/** Bouton − ou + : un appui, un cran. En restant appuyé, ça défile. */
function Touche({ icone, nom, onPas, inactif }: { icone: string; nom: string; onPas: () => void; inactif: boolean }) {
  const pas = useRef(onPas)
  const minuterie = useRef<ReturnType<typeof setTimeout>>(undefined)
  const defile = useRef(false)
  useEffect(() => { pas.current = onPas })
  const arreter = () => clearTimeout(minuterie.current)
  useEffect(() => arreter, [])
  const demarrer = () => {
    defile.current = false
    const suite = () => { defile.current = true; pas.current(); minuterie.current = setTimeout(suite, 110) }
    minuterie.current = setTimeout(suite, 420)
  }
  return (
    <button
      type="button"
      aria-label={nom}
      disabled={inactif}
      onPointerDown={demarrer}
      onPointerUp={arreter}
      onPointerLeave={arreter}
      onPointerCancel={arreter}
      onContextMenu={(e) => e.preventDefault()}
      onClick={() => { if (!defile.current) onPas(); defile.current = false }}
      className="grid h-[68px] w-[76px] place-items-center rounded-m bg-surface transition-colors duration-150 select-none active:bg-surface-2"
    >
      <Icone nom={icone} taille={30} strokeWidth={2.4} />
    </button>
  )
}

interface Props {
  nom: string
  valeur: string
  unite: string
  /** Ligne d'appoint sous la valeur (disques par côté, par exemple). */
  detail?: ReactNode
  onMoins: (() => void) | null
  onPlus: (() => void) | null
  onClavier: () => void
}

export function Reglette({ nom, valeur, unite, detail, onMoins, onPlus, onClavier }: Props) {
  return (
    <div role="group" aria-label={nom} className="grid grid-cols-[76px_1fr_76px] items-center">
      <Touche icone="moins" nom={`${nom} : moins`} onPas={onMoins ?? (() => {})} inactif={!onMoins} />
      <div className="flex min-w-0 flex-col items-center">
        <button type="button" onClick={onClavier} aria-label={`${nom} : ${valeur} ${unite}, saisir au clavier`} className="flex min-h-[52px] max-w-full items-baseline justify-center gap-2 rounded-m px-2">
          <span className={`chiffres leading-[0.92] ${valeur.length > 4 ? 'text-[56px]' : 'text-[72px]'}`}>{valeur}</span>
          <span className="text-lg whitespace-nowrap text-encre-2">{unite}</span>
        </button>
        {detail}
      </div>
      <Touche icone="plus" nom={`${nom} : plus`} onPas={onPlus ?? (() => {})} inactif={!onPlus} />
    </div>
  )
}
