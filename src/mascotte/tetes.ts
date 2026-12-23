import type { Tete } from './machine.ts'

/** Fait par `npm run tetes`, ne pas modifier à la main. Une machine absente garde la tête droite. */
export const TETES: Record<string, Tete> = {
  'developpe-assis': { e: 0.8, i: 20, a: 0, h: 0 },
  'presse-cuisses': { e: 0.8, i: 10, a: 0, h: 0 },
  'ecarte': { e: 0.74, i: 10, a: 0, h: 0 },
  'developpe-epaules': { e: 0.8, i: 20, a: 0, h: 0 },
  'presse-mollets': { e: 0.8, i: 10, a: 0, h: 0 },
  'developpe-iso': { e: 0.8, i: 20, a: 0, h: 0 },
  'developpe-incline-disques': { e: 0.8, i: 20, a: 0, h: 0 },
  'developpe-decline-disques': { e: 0.8, i: 10, a: 0, h: 0 },
  'developpe-epaules-disques': { e: 0.8, i: 20, a: 0, h: 0 },
  'hack-squat': { e: 0.8, i: 0, a: 0, h: 0.03 },
  'pendulum-squat': { e: 0.8, i: 0, a: 0, h: 0.03 },
  'mollets-debout': { e: 0.8, i: 0, a: 0, h: 0.06 },
  'developpe-couche-machine': { e: 0.8, i: 20, a: 0, h: 0 },
  'banc-developpe': { e: 0.8, i: 20, a: 0, h: 0 },
  'banc-plat': { e: 0.8, i: 20, a: 0, h: 0 },
  'banc-incline': { e: 0.8, i: 20, a: 0, h: 0 },
  'banc-decline': { e: 0.8, i: 20, a: 0, h: 0 },
  'banc-abdos': { e: 0.8, i: 20, a: 0, h: 0 },
  'barre-traction': { e: 0.8, i: 10, a: 0, h: 0 },
  'chaise-romaine': { e: 0.8, i: 10, a: 0, h: 0 },
  'tapis-sol': { e: 0.8, i: 20, a: 0, h: 0 },
}

const liste = (l: string) => new Set(l.split(' '))
/** Quelque chose touche le dos : le sac et les ailes restent au vestiaire. */
export const DOS_PRIS = liste('developpe-assis presse-cuisses ecarte developpe-epaules elevation-laterale-machine triceps-assis extension-jambes leg-curl-assis adducteurs-abducteurs presse-mollets abdominaux extension-lombaire developpe-iso developpe-incline-disques developpe-decline-disques developpe-epaules-disques presse-inclinee hack-squat pendulum-squat squat-levier belt-squat hip-thrust developpe-couche-machine extension-jambes-inclinee smith cage-squat banc-developpe banc-plat banc-incline banc-decline banc-abdos chaise-romaine tapis-sol velo-semi-allonge')
/** Siège, banc ou montant derrière le corps : la cape aussi, et la queue de Rato se range sur le côté. */
export const DERRIERE_PRIS = liste('developpe-assis tirage-vertical presse-cuisses ecarte developpe-epaules tirage-horizontal elevation-laterale-machine curl-biceps extension-triceps triceps-assis extension-jambes leg-curl-assis adducteurs-abducteurs presse-mollets abdominaux extension-lombaire rotation-buste-machine multi-hanche rowing-iso developpe-iso developpe-incline-disques developpe-decline-disques developpe-epaules-disques tirage-vertical-disques presse-inclinee hack-squat pendulum-squat squat-levier belt-squat hip-thrust mollets-assis mollets-debout developpe-couche-machine tirage-haut-disques rowing-bas-disques curl-biceps-disques extension-jambes-inclinee smith cage-squat banc-developpe banc-plat banc-incline banc-decline pupitre banc-abdos halteres chaise-romaine tapis-sol velo-droit velo-semi-allonge rameur')
