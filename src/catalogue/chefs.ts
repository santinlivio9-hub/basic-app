import { MUSCLES, type Muscle } from './muscles.ts'
import type { Muscles } from './types.ts'

/**
 * Les parties visibles de chaque muscle, celles qu'on distingue sur une planche d'anatomie.
 * `muscle` : le muscle suivi dans l'appli. Sans lui, la partie est dessinée mais jamais comptée.
 */
export const CHEFS = {
  pec_haut: { nom: 'Haut des pectoraux', muscle: 'pectoraux' },
  pec_milieu: { nom: 'Milieu des pectoraux', muscle: 'pectoraux' },
  pec_bas: { nom: 'Bas des pectoraux', muscle: 'pectoraux' },
  epaules_avant: { nom: 'Avant de l’épaule', muscle: 'epaules_avant' },
  epaules_cote: { nom: 'Côté de l’épaule', muscle: 'epaules_cote' },
  epaules_arriere: { nom: 'Arrière de l’épaule', muscle: 'epaules_arriere' },
  trap_haut: { nom: 'Haut des trapèzes', muscle: 'trapezes' },
  trap_milieu: { nom: 'Milieu des trapèzes', muscle: 'trapezes' },
  trap_bas: { nom: 'Bas des trapèzes', muscle: 'trapezes' },
  grand_dorsal: { nom: 'Grand dorsal', muscle: 'dorsaux' },
  grand_rond: { nom: 'Grand rond', muscle: 'dorsaux' },
  rhomboides: { nom: 'Rhomboïdes', muscle: 'milieu_dos' },
  infra_epineux: { nom: 'Infra-épineux', muscle: 'milieu_dos' },
  lombaires: { nom: 'Lombaires', muscle: 'lombaires' },
  biceps_long: { nom: 'Biceps, chef long', muscle: 'biceps' },
  biceps_court: { nom: 'Biceps, chef court', muscle: 'biceps' },
  brachial: { nom: 'Brachial', muscle: 'biceps' },
  triceps_long: { nom: 'Triceps, chef long', muscle: 'triceps' },
  triceps_lateral: { nom: 'Triceps, chef latéral', muscle: 'triceps' },
  triceps_medial: { nom: 'Triceps, chef médial', muscle: 'triceps' },
  brachio_radial: { nom: 'Brachio-radial', muscle: 'avant_bras' },
  flechisseurs: { nom: 'Fléchisseurs du poignet', muscle: 'avant_bras' },
  extenseurs: { nom: 'Extenseurs du poignet', muscle: 'avant_bras' },
  abdos_haut: { nom: 'Haut des abdominaux', muscle: 'abdominaux' },
  abdos_bas: { nom: 'Bas des abdominaux', muscle: 'abdominaux' },
  obliques: { nom: 'Obliques', muscle: 'obliques' },
  grand_fessier: { nom: 'Grand fessier', muscle: 'fessiers' },
  moyen_fessier: { nom: 'Moyen fessier', muscle: 'abducteurs' },
  tenseur: { nom: 'Tenseur du fascia lata', muscle: 'abducteurs' },
  droit_femoral: { nom: 'Droit fémoral', muscle: 'quadriceps' },
  vaste_externe: { nom: 'Vaste externe', muscle: 'quadriceps' },
  vaste_interne: { nom: 'Vaste interne', muscle: 'quadriceps' },
  biceps_femoral: { nom: 'Biceps fémoral', muscle: 'ischios' },
  semi_tendineux: { nom: 'Semi-tendineux', muscle: 'ischios' },
  adducteurs: { nom: 'Adducteurs', muscle: 'adducteurs' },
  jumeau_externe: { nom: 'Jumeau externe', muscle: 'mollets' },
  jumeau_interne: { nom: 'Jumeau interne', muscle: 'mollets' },
  soleaire: { nom: 'Soléaire', muscle: 'mollets' },
  dentele: { nom: 'Dentelé antérieur', muscle: null },
  sterno: { nom: 'Sterno-cléido-mastoïdien', muscle: null },
  couturier: { nom: 'Couturier', muscle: null },
  tibial: { nom: 'Tibial antérieur', muscle: null },
  fibulaires: { nom: 'Fibulaires', muscle: null },
} as const satisfies Record<string, { nom: string; muscle: Muscle | null }>

export type Chef = keyof typeof CHEFS
export const LISTE_CHEFS = Object.keys(CHEFS) as Chef[]

/** 3 : fait l'essentiel du mouvement. 2 : aide beaucoup. 1 : aide un peu ou stabilise. */
export type Niveau = 1 | 2 | 3
export type Efforts = Partial<Record<Chef, Niveau>>
export const NIVEAUX: Record<Niveau, string> = { 3: 'Travail fort', 2: 'Travail moyen', 1: 'Travail léger' }

type Nuances = Partial<Record<Chef, Niveau | 0>>

/** Nuances communes à une famille de mouvements. Elles corrigent la règle générale : principal = 3, secondaire = 2. */
const N = {
  plat: { pec_haut: 2, triceps_long: 1, dentele: 1 },
  incline: { pec_haut: 3, pec_milieu: 2, pec_bas: 1, epaules_avant: 2, triceps_long: 1, dentele: 1 },
  decline: { pec_haut: 1, pec_bas: 3, epaules_avant: 1, triceps_long: 1 },
  ecarte: { pec_haut: 2, epaules_avant: 1, biceps_court: 1, dentele: 1 },
  dips: { pec_haut: 1, pec_milieu: 2, pec_bas: 3, triceps_long: 2 },
  epaules: { epaules_avant: 3, epaules_cote: 2, triceps_long: 1, pec_haut: 1, trap_haut: 1, dentele: 1 },
  laterale: { trap_haut: 1, trap_milieu: 1, trap_bas: 0, epaules_avant: 1 },
  oiseau: { trap_haut: 0, trap_milieu: 2, trap_bas: 1, rhomboides: 2, infra_epineux: 2, epaules_cote: 1 },
  tirage: { grand_rond: 3, rhomboides: 2, infra_epineux: 1, trap_bas: 2, trap_milieu: 1, epaules_arriere: 1, brachial: 2, biceps_long: 1, biceps_court: 1, brachio_radial: 1 },
  tirageSupination: { grand_rond: 3, rhomboides: 1, infra_epineux: 1, trap_bas: 1, biceps_long: 2, biceps_court: 2, brachial: 2, brachio_radial: 1 },
  rowing: { grand_dorsal: 3, grand_rond: 2, rhomboides: 3, infra_epineux: 2, trap_milieu: 2, trap_bas: 2, trap_haut: 0, epaules_arriere: 2, biceps_long: 1, biceps_court: 1, brachial: 2, brachio_radial: 1 },
  rowingLarge: { rhomboides: 3, infra_epineux: 2, trap_milieu: 3, trap_bas: 2, trap_haut: 1, grand_dorsal: 1, grand_rond: 2, biceps_long: 1, biceps_court: 1, brachial: 1 },
  rowingLibre: { lombaires: 2 },
  pullOver: { grand_rond: 2, triceps_lateral: 0, triceps_medial: 0, triceps_long: 2, abdos_haut: 1, abdos_bas: 1, dentele: 1 },
  curl: { brachial: 2, brachio_radial: 1, flechisseurs: 1, extenseurs: 0 },
  curlEtire: { biceps_long: 3, biceps_court: 2, brachial: 2, brachio_radial: 1 },
  curlCourt: { biceps_long: 2, biceps_court: 3, brachial: 2, brachio_radial: 1, flechisseurs: 1, extenseurs: 0 },
  marteau: { biceps_long: 2, biceps_court: 1, brachial: 3, brachio_radial: 3, flechisseurs: 1, extenseurs: 1 },
  tricepsBas: { triceps_lateral: 3, triceps_medial: 3, triceps_long: 2 },
  tricepsHaut: { triceps_long: 3, triceps_lateral: 2, triceps_medial: 2 },
  squat: { droit_femoral: 2, biceps_femoral: 1, semi_tendineux: 1, lombaires: 1, moyen_fessier: 1, abdos_bas: 0 },
  presse: { droit_femoral: 2, biceps_femoral: 1, semi_tendineux: 1 },
  squatQuadri: { droit_femoral: 2, grand_fessier: 2, adducteurs: 2 },
  fentes: { droit_femoral: 2, biceps_femoral: 1, semi_tendineux: 1, adducteurs: 2, moyen_fessier: 2, tenseur: 1 },
  pont: { biceps_femoral: 2, semi_tendineux: 2, moyen_fessier: 1, vaste_externe: 1, vaste_interne: 1, droit_femoral: 0, adducteurs: 1 },
  hanche: { biceps_femoral: 2, semi_tendineux: 2, moyen_fessier: 1, lombaires: 1 },
  charniere: { grand_fessier: 3, adducteurs: 1, lombaires: 2, flechisseurs: 1, extenseurs: 1, brachio_radial: 0, trap_haut: 1 },
  mollets: { soleaire: 2 },
  molletsAssis: { soleaire: 3, jumeau_externe: 1, jumeau_interne: 1 },
  legCurl: { jumeau_externe: 1, jumeau_interne: 1, soleaire: 0, couturier: 1 },
  crunch: { abdos_haut: 3, abdos_bas: 2, obliques: 1 },
  releve: { abdos_haut: 2, abdos_bas: 3, obliques: 2, droit_femoral: 1, tenseur: 1, brachio_radial: 0, extenseurs: 0, flechisseurs: 1 },
  rotation: { obliques: 3, abdos_haut: 1, abdos_bas: 1 },
  abduction: { moyen_fessier: 3, tenseur: 2, grand_fessier: 2 },
  haussement: { trap_haut: 3, trap_milieu: 2, trap_bas: 0, flechisseurs: 2, extenseurs: 1, brachio_radial: 1 },
} satisfies Record<string, Nuances>

/**
 * Nuances par exercice. Elles viennent du rôle anatomique de chaque chef et des tendances admises en électromyographie :
 * ce sont des estimations, pas des mesures (voir docs/muscles-sources.md).
 */
const PAR_EXERCICE: Record<string, Nuances> = {
  'developpe-assis': N.plat, 'developpe-couche': N.plat, 'developpe-couche-smith': N.plat, 'developpe-iso': N.plat, 'developpe-couche-machine': N.plat, 'developpe-vis-a-vis': N.plat, 'developpe-halteres': N.plat,
  pompes: { ...N.plat, abdos_haut: 1, abdos_bas: 1, dentele: 2 },
  'developpe-couche-serre': { ...N.plat, pec_milieu: 2, pec_bas: 2, triceps_lateral: 3, triceps_medial: 3, triceps_long: 2 },
  'developpe-incline-disques': N.incline, 'developpe-incline-smith': N.incline, 'developpe-incline-halteres': N.incline,
  'ecarte-incline-halteres': { ...N.incline, triceps_long: 0, biceps_court: 1 },
  'developpe-decline-disques': N.decline, 'developpe-decline-halteres': N.decline,
  'ecarte-machine': N.ecarte, 'ecarte-poulie': N.ecarte, 'ecarte-halteres': N.ecarte,
  'ecarte-poulie-bas': { ...N.incline, triceps_long: 0, biceps_court: 1 },
  'ecarte-poulie-haut': { pec_haut: 1, pec_milieu: 2, pec_bas: 3, triceps_lateral: 0, triceps_medial: 0, triceps_long: 1, epaules_avant: 1 },
  dips: N.dips, 'dips-assistes': N.dips, 'triceps-machine': { ...N.tricepsBas, pec_haut: 0, pec_milieu: 1, pec_bas: 2 },
  'developpe-epaules-machine': N.epaules, 'developpe-epaules-disques': N.epaules, 'developpe-epaules-halteres': N.epaules,
  'developpe-militaire': { ...N.epaules, abdos_haut: 1, abdos_bas: 1, lombaires: 1 },
  'elevation-laterale': N.laterale, 'elevation-laterale-machine': N.laterale, 'elevation-laterale-poulie': N.laterale,
  'elevation-frontale': { epaules_cote: 1, pec_haut: 2, trap_haut: 1, dentele: 1 }, 'elevation-disque': { epaules_cote: 1, pec_haut: 2, trap_haut: 1, dentele: 1 },
  'oiseau-machine': N.oiseau, 'oiseau-vis-a-vis': N.oiseau, 'oiseau-halteres': { ...N.oiseau, lombaires: 1 },
  'face-pull': { ...N.oiseau, trap_milieu: 3, infra_epineux: 3 },
  'tirage-poitrine': N.tirage, tractions: { ...N.tirage, flechisseurs: 2, extenseurs: 1 }, 'tractions-assistees': N.tirage, 'tirage-vertical-disques': N.tirage, 'tirage-haut-disques': { ...N.rowing, grand_rond: 3, trap_bas: 2 },
  'tirage-serre': { ...N.tirage, grand_rond: 2, brachial: 2, biceps_long: 2, biceps_court: 2 },
  'tirage-supination': N.tirageSupination, 'tractions-supination': { ...N.tirageSupination, biceps_long: 3, biceps_court: 3, flechisseurs: 1 },
  'rowing-assis': N.rowing, 'rowing-iso': N.rowing, 'rowing-bas-disques': N.rowing, 'rowing-iso-un-bras': { ...N.rowing, obliques: 1 }, 'rowing-un-bras-poulie': { ...N.rowing, obliques: 1 }, 'rowing-haltere': { ...N.rowing, obliques: 1 }, 'rowing-poitrine-halteres': N.rowing,
  'rowing-assis-large': N.rowingLarge,
  'rowing-poulie-basse': { ...N.rowing, lombaires: 1 }, 'rowing-t': { ...N.rowing, ...N.rowingLibre }, 'rowing-barre': { ...N.rowing, ...N.rowingLibre, biceps_femoral: 1, semi_tendineux: 1 },
  'pull-over-poulie': N.pullOver, 'pull-over-haltere': { ...N.pullOver, pec_haut: 1, pec_milieu: 2, pec_bas: 2, abdos_haut: 0, abdos_bas: 0 },
  'curl-machine': N.curl, 'curl-biceps-disques': N.curlCourt, 'curl-poulie': N.curl, 'curl-halteres': N.curl, 'curl-barre-ez': { ...N.curl, brachio_radial: 2 },
  'curl-incline': N.curlEtire, 'curl-pupitre': N.curlCourt, 'curl-concentre': N.curlCourt, 'curl-vis-a-vis': { ...N.curlCourt, flechisseurs: 0 },
  'curl-marteau': N.marteau, 'curl-marteau-corde': N.marteau,
  'extension-triceps-corde': N.tricepsBas, 'extension-triceps-barre': N.tricepsBas, 'extension-triceps-un-bras': N.tricepsBas, 'extension-triceps-machine': N.tricepsBas, 'triceps-vis-a-vis': N.tricepsBas, 'kickback-triceps': N.tricepsBas,
  'extension-triceps-nuque': N.tricepsHaut, 'triceps-haltere-nuque': N.tricepsHaut, 'barre-front': { triceps_long: 3, triceps_lateral: 3, triceps_medial: 2 },
  presse: N.presse, 'presse-une-jambe': { ...N.presse, moyen_fessier: 1 }, 'presse-inclinee': N.presse,
  squat: N.squat, 'squat-smith': N.squat, 'squat-levier': N.squat, 'belt-squat': { ...N.squat, lombaires: 0 }, 'squat-kettlebell': N.squat, 'goblet-squat': { ...N.squat, abdos_haut: 1, abdos_bas: 1 },
  'squat-avant': { ...N.squatQuadri, adducteurs: 1, abdos_haut: 1, abdos_bas: 1, lombaires: 1 }, 'hack-squat': N.squatQuadri, 'pendulum-squat': N.squatQuadri,
  'extension-jambes': { tenseur: 0 }, 'extension-jambes-inclinee': { droit_femoral: 3, tenseur: 0 }, 'extension-une-jambe': {},
  'fentes-smith': N.fentes, 'fentes-halteres': N.fentes, 'fentes-bulgares': N.fentes,
  'hip-thrust-machine': N.pont, 'hip-thrust-debout': { ...N.hanche, vaste_externe: 1, vaste_interne: 1 }, 'hip-thrust-smith': N.pont, 'hip-thrust-barre': N.pont, 'pont-fessier': N.pont,
  'fessiers-machine': N.hanche, 'extension-hanche-debout': N.hanche, 'kickback-poulie': N.hanche, 'pull-through': N.hanche, 'reverse-hyper': { ...N.hanche, lombaires: 3 },
  'souleve-roumain': N.charniere, 'souleve-roumain-halteres': N.charniere, swing: { ...N.charniere, abdos_haut: 1, abdos_bas: 1, vaste_externe: 1, vaste_interne: 1 },
  'souleve-de-terre': { ...N.charniere, lombaires: 3, droit_femoral: 1, vaste_externe: 2, vaste_interne: 2, trap_haut: 2, trap_milieu: 2, trap_bas: 1, flechisseurs: 2, extenseurs: 1, grand_dorsal: 1 },
  'extension-lombaire': { grand_fessier: 1, biceps_femoral: 1, semi_tendineux: 1 }, 'extension-banc-lombaires': { grand_fessier: 2 },
  'mollets-presse': N.mollets, 'presse-mollets': N.mollets, 'mollets-presse-inclinee': N.mollets, 'mollets-debout': N.mollets, 'mollets-smith': N.mollets, 'mollets-assis': N.molletsAssis,
  'leg-curl-allonge': N.legCurl, 'leg-curl-assis': N.legCurl, 'leg-curl-genoux': N.legCurl, ghr: { ...N.legCurl, grand_fessier: 2, lombaires: 1 },
  adducteurs: { couturier: 1 }, 'adduction-poulie': { couturier: 1 },
  abducteurs: { moyen_fessier: 3, tenseur: 2, grand_fessier: 2 }, 'abduction-poulie': { ...N.abduction, grand_fessier: 1 },
  'crunch-machine': N.crunch, 'crunch-poulie': N.crunch, 'crunch-sol': N.crunch, 'sit-up-banc': { ...N.crunch, abdos_bas: 3, droit_femoral: 1, tenseur: 1 },
  'releve-jambes-barre': N.releve, 'releve-genoux': N.releve,
  gainage: { obliques: 2, lombaires: 1, dentele: 1, droit_femoral: 1 }, 'gainage-lateral': { abdos_haut: 1, abdos_bas: 1, moyen_fessier: 2, tenseur: 1 },
  'rotation-buste': N.rotation, 'rotation-buste-machine': N.rotation, 'russian-twist': { ...N.rotation, abdos_haut: 2, abdos_bas: 2 }, pallof: { abdos_haut: 2, abdos_bas: 2 },
  'haussement-epaules': N.haussement, 'haussement-barre': N.haussement,
  'tirage-menton': { trap_haut: 3, trap_milieu: 2, trap_bas: 0, epaules_avant: 1, biceps_long: 1, biceps_court: 1, brachial: 1 },
  'flexion-poignets': { flechisseurs: 3, extenseurs: 1, brachio_radial: 1 },
  'course-tapis': { grand_fessier: 2, soleaire: 3, tibial: 1, moyen_fessier: 1 }, 'marche-inclinee': { tibial: 1, moyen_fessier: 1, droit_femoral: 1 },
  'velo-droit': { droit_femoral: 2, jumeau_externe: 1, jumeau_interne: 1, soleaire: 2, biceps_femoral: 1, semi_tendineux: 1 }, 'velo-semi-allonge': { droit_femoral: 2, jumeau_externe: 1, jumeau_interne: 1, soleaire: 1, biceps_femoral: 1, semi_tendineux: 1 },
  elliptique: { droit_femoral: 2, biceps_femoral: 1, semi_tendineux: 1, grand_dorsal: 1, grand_rond: 1, jumeau_externe: 1, jumeau_interne: 1, soleaire: 1 },
  rameur: { droit_femoral: 2, trap_milieu: 2, lombaires: 2, biceps_long: 1, biceps_court: 1, brachial: 1, biceps_femoral: 1, semi_tendineux: 1, epaules_arriere: 1 },
  escalier: { droit_femoral: 2, moyen_fessier: 1, biceps_femoral: 1, semi_tendineux: 1 },
}
export const EXERCICES_NUANCES = Object.keys(PAR_EXERCICE)

/** Effort de chaque chef : tous ceux du muscle principal à 3, du secondaire à 2, puis les nuances de l'exercice. */
export function effortsDe(m: Muscles, exerciceId?: string): Efforts {
  const e: Efforts = {}
  for (const c of LISTE_CHEFS) {
    const muscle = CHEFS[c].muscle
    const n = (exerciceId && PAR_EXERCICE[exerciceId]?.[c]) ?? (muscle && m.principaux.includes(muscle) ? 3 : muscle && m.secondaires.includes(muscle) ? 2 : 0)
    if (n) e[c] = n
  }
  return e
}

/** Ce qui travaille à un niveau donné, en clair. Un muscle dont toutes les parties sont au même niveau ne prend que son nom. */
export function nommer(e: Efforts, n: Niveau): string[] {
  const noms: string[] = []
  for (const c of LISTE_CHEFS) {
    if (e[c] !== n) continue
    const { nom, muscle } = CHEFS[c]
    const entier = muscle && LISTE_CHEFS.filter((x) => CHEFS[x].muscle === muscle).every((x) => e[x] === n)
    const texte = entier ? MUSCLES[muscle] : nom
    if (!noms.includes(texte)) noms.push(texte)
  }
  return noms
}
