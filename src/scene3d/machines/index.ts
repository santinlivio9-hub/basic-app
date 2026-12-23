import { developpeAssis } from './developpe-assis.ts'
import { bancAbdos, bancDecline, bancDeveloppe, bancGhd, bancIncline, bancLombaires, bancPlat, cageSquat, pupitreCurl, smith } from './bancs.ts'
import { elliptique, escalier, rameur, tapisCourse, veloDroit, veloSemiAllonge } from './cardio.ts'
import { beltSquat, developpeDecline, developpeEpaulesDisques, developpeIncline, developpeIso, hackSquat, hipThrust, legCurlGenoux, molletsAssis, molletsDebout, pendulumSquat, presseInclinee, reverseHyper, rowingIso, rowingT, squatLevier, tirageVerticalDisques } from './disques.ts'
import { curlSureleve, developpeCouche, extensionInclinee, hipThrustDebout, rowingBas, tirageHaut } from './disques-plus.ts'
import { curlBiceps, developpeEpaules, ecarte, elevationLaterale, extensionTriceps, tirageHorizontal, tricepsAssis } from './haut-assis.ts'
import { adducteurs, extensionJambes, legCurlAllonge, legCurlAssis, presseMollets } from './jambes.ts'
import { barreEz, barreOlympique, barresDips, barreTraction, chaiseRomaine, disquesLibres, halteres, kettlebells, tapisSol } from './libres.ts'
import { poulieBasse, poulieHaute, visAVis } from './poulies.ts'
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
  'poulie-haute': poulieHaute,
  'poulie-basse': poulieBasse,
  'vis-a-vis': visAVis,
  'rowing-iso': rowingIso,
  'developpe-iso': developpeIso,
  'developpe-incline-disques': developpeIncline,
  'developpe-decline-disques': developpeDecline,
  'developpe-epaules-disques': developpeEpaulesDisques,
  'tirage-vertical-disques': tirageVerticalDisques,
  'rowing-t': rowingT,
  'presse-inclinee': presseInclinee,
  'hack-squat': hackSquat,
  'pendulum-squat': pendulumSquat,
  'squat-levier': squatLevier,
  'belt-squat': beltSquat,
  'hip-thrust': hipThrust,
  'mollets-assis': molletsAssis,
  'mollets-debout': molletsDebout,
  'leg-curl-genoux': legCurlGenoux,
  'reverse-hyper': reverseHyper,
  'developpe-couche-machine': developpeCouche,
  'tirage-haut-disques': tirageHaut,
  'rowing-bas-disques': rowingBas,
  'curl-biceps-disques': curlSureleve,
  'extension-jambes-inclinee': extensionInclinee,
  'hip-thrust-debout': hipThrustDebout,
  smith,
  'cage-squat': cageSquat,
  'banc-developpe': bancDeveloppe,
  'banc-plat': bancPlat,
  'banc-incline': bancIncline,
  'banc-decline': bancDecline,
  pupitre: pupitreCurl,
  'banc-lombaires': bancLombaires,
  'banc-ghd': bancGhd,
  'banc-abdos': bancAbdos,
  halteres,
  'barre-olympique': barreOlympique,
  'barre-ez': barreEz,
  kettlebells,
  disques: disquesLibres,
  'barre-traction': barreTraction,
  'barres-dips': barresDips,
  'chaise-romaine': chaiseRomaine,
  'tapis-sol': tapisSol,
  'tapis-course': tapisCourse,
  'velo-droit': veloDroit,
  'velo-semi-allonge': veloSemiAllonge,
  elliptique,
  rameur,
  escalier,
}
