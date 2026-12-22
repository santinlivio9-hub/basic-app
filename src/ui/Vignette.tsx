import { useEffect, useState } from 'react'
import type { Machine, Muscles } from '../catalogue/types.ts'
import type { MachinePerso } from '../db/types.ts'
import { GrosPlan } from './CarteCorps.tsx'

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

/** Image tirée du modèle 3D par `npm run vignettes`, si la machine en a un. */
export const imageMachine = (m: Machine | MachinePerso): string | null => (m.modele3d ? `${import.meta.env.BASE_URL}vignettes/${m.modele3d}.webp` : null)

/** Image d'une machine dans une liste. Jamais de 3D ici : une image fixe, ou la carte des muscles. `nue` : sans fond, dans une carte. */
export function VignetteMachine({ machine, muscles = machine.muscles, nue, className = '' }: { machine: Machine | MachinePerso; muscles?: Muscles; nue?: boolean; className?: string }) {
  const photo = usePhoto('photo' in machine ? machine.photo : undefined)
  const image = imageMachine(machine)
  return (
    <span className={`block shrink-0 overflow-hidden ${nue ? '' : 'rounded-m bg-surface-2'} ${className}`}>
      {photo ? <img src={photo} alt="" className="size-full object-cover" /> : image ? <img src={image} alt="" width={640} height={512} loading="lazy" className="size-full object-contain" /> : <GrosPlan {...muscles} />}
    </span>
  )
}
