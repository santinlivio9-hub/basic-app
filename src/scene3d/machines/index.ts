import { developpeAssis } from './developpe-assis.ts'
import { curlBiceps, developpeEpaules, ecarte, elevationLaterale, extensionTriceps, tirageHorizontal, tricepsAssis } from './haut-assis.ts'
import { adducteurs, extensionJambes, legCurlAllonge, legCurlAssis, presseMollets } from './jambes.ts'
import { presseCuisses } from './presse-cuisses.ts'
import { abdominaux, extensionLombaire, fessiers, multiHanche, rotationBuste, tractionsAssistees } from './tronc.ts'
import { tirageVertical } from './tirage-vertical.ts'
import type { Modele } from './type.ts'

/** Modèles 3D, par identifiant `modele3d` du catalogue. */
export const MODELES_3D: Record<string, () => Modele> = {
  'developpe-assis': developpeAssis,
  'tirage-vertical': tirageVertical,
  'presse-cuisses': presseCuisses,
  ecarte,
  'developpe-epaules': developpeEpaules,
  'tirage-horizontal': tirageHorizontal,
  'elevation-laterale-machine': elevationLaterale,
  'curl-biceps': curlBiceps,
  'extension-triceps': extensionTriceps,
  'triceps-assis': tricepsAssis,
  'extension-jambes': extensionJambes,
  'leg-curl-assis': legCurlAssis,
  'leg-curl-allonge': legCurlAllonge,
  'adducteurs-abducteurs': adducteurs,
  'presse-mollets': presseMollets,
  abdominaux,
  'extension-lombaire': extensionLombaire,
  'rotation-buste-machine': rotationBuste,
  'tractions-assistees': tractionsAssistees,
  fessiers,
  'multi-hanche': multiHanche,
}
