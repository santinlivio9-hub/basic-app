import { developpeAssis } from './developpe-assis.ts'
import { presseCuisses } from './presse-cuisses.ts'
import { tirageVertical } from './tirage-vertical.ts'
import type { Modele } from './type.ts'

/** Modèles 3D, par identifiant `modele3d` du catalogue. */
export const MODELES_3D: Record<string, () => Modele> = {
  'developpe-assis': developpeAssis,
  'tirage-vertical': tirageVertical,
  'presse-cuisses': presseCuisses,
}
