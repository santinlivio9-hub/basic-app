import { useEffect, useState } from 'react'
import type { Machine, Muscles } from '../catalogue/types.ts'
import type { MachinePerso } from '../db/types.ts'
import { CarteCorps, meilleureVue, teintesDe } from './CarteCorps.tsx'

/** Adresse temporaire d'une photo stockée en base, libérée au démontage. */
export function usePhoto(photo: Blob | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    if (!photo) return setUrl(null)
    const u = URL.createObjectURL(photo)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [photo])
  return url
}

/** Image d'une machine dans une liste. Jamais de 3D ici : une image fixe, ou la carte des muscles. */
export function VignetteMachine({ machine, muscles = machine.muscles, className = '' }: { machine: Machine | MachinePerso; muscles?: Muscles; className?: string }) {
  const photo = usePhoto('photo' in machine ? machine.photo : undefined)
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-m ${className}`}>
      {photo ? <img src={photo} alt="" className="size-full object-cover" /> : <CarteCorps teintes={teintesDe(muscles)} vue={meilleureVue(muscles.principaux)} className="h-[92%] max-h-full" />}
    </span>
  )
}
