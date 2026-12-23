import { effortsDe, type Efforts } from './chefs.ts'
import { EXERCICES } from './exercices.ts'
import { MACHINES } from './machines.ts'

/** Le modèle 3D montre le premier exercice de la machine : ses muscles sont donc ceux qu'on colore. */
export function effortsMachine(id: string): Efforts {
  const e = EXERCICES.find((x) => x.id === id) ?? EXERCICES.find((x) => x.machineId === id)
  const m = MACHINES.find((x) => x.id === id)
  return e ? effortsDe(e.muscles, e.id) : m ? effortsDe(m.muscles) : {}
}
