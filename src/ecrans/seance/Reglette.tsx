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
      className="grid h-[58px] w-[72px] place-items-center rounded-full bg-surface-2 transition-colors duration-150 select-none active:bg-surface-3"
    >
      <Icone nom={icone} taille={28} strokeWidth={2.6} />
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
    <div role="group" aria-label={nom} className="grid grid-cols-[72px_1fr_72px] items-center">
      <Touche icone="moins" nom={`${nom} : moins`} onPas={onMoins ?? (() => {})} inactif={!onMoins} />
      <div className="flex min-w-0 flex-col items-center">
        <button type="button" onClick={onClavier} aria-label={`${nom} : ${valeur} ${unite}, saisir au clavier`} className="flex min-h-[56px] max-w-full items-baseline justify-center gap-1.5 rounded-m px-2">
          <span className={`chiffres leading-none ${valeur.length > 5 ? 'text-[42px]' : 'text-[52px]'}`}>{valeur}</span>
          <span className="text-[17px] whitespace-nowrap text-encre-2">{unite}</span>
        </button>
        {detail}
      </div>
      <Touche icone="plus" nom={`${nom} : plus`} onPas={onPlus ?? (() => {})} inactif={!onPlus} />
    </div>
  )
}
