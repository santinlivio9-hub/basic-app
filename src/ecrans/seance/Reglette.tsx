import { useEffect, useRef } from 'react'
import { Icone, type NomIcone } from '../../ui/icones.tsx'

/** Bouton − ou + : un appui, un cran. En restant appuyé, ça défile. */
function Touche({ icone, nom, onPas, inactif }: { icone: NomIcone; nom: string; onPas: () => void; inactif: boolean }) {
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
      className="cible grid size-12 shrink-0 place-items-center touche rounded-full select-none max-[350px]:size-10"
    >
      <Icone nom={icone} taille={22} strokeWidth={2.6} />
    </button>
  )
}

interface Props {
  nom: string
  valeur: string
  unite: string
  /** Une couleur par réglage, la même que sa colonne du tableau : orange pour le premier, violet pour le second. */
  ton: Ton
  onMoins: (() => void) | null
  onPlus: (() => void) | null
  onClavier: () => void
}

export type Ton = 'orange' | 'violet'
/** Couleur de la valeur, et le même ton en fond léger. Les contrastes sont testés dans `ui/contrastes.test.ts`. */
export const TONS: Record<Ton, { texte: string; fond: string }> = { orange: { texte: 'text-orange', fond: 'bg-orange/15' }, violet: { texte: 'text-violet', fond: 'bg-violet/15' } }

/** Un réglage : − valeur +. Deux tiennent côte à côte. Appuyer sur la valeur ouvre le clavier. */
export function Reglette({ nom, valeur, unite, ton, onMoins, onPlus, onClavier }: Props) {
  return (
    <div role="group" aria-label={nom} className={`flex h-14 min-w-0 flex-1 items-center rounded-full p-1 ${TONS[ton].fond}`}>
      <Touche icone="moins" nom={`${nom} : moins`} onPas={onMoins ?? (() => {})} inactif={!onMoins} />
      <button type="button" onClick={onClavier} aria-label={`${nom} : ${valeur} ${unite}, saisir au clavier`} className="flex h-12 min-w-0 flex-1 flex-col items-center justify-center">
        <span className={`chiffres leading-none ${valeur.length > 4 ? 'text-[22px] max-[350px]:text-[18px]' : 'text-[26px]'} ${TONS[ton].texte}`}>{valeur}</span>
        <span className="mt-0.5 max-w-full truncate text-[12px] leading-none text-encre-2">{unite}</span>
      </button>
      <Touche icone="plus" nom={`${nom} : plus`} onPas={onPlus ?? (() => {})} inactif={!onPlus} />
    </div>
  )
}
