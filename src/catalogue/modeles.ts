import type { TypeSerie } from '../domaine/types.ts'

/** Un mouvement à faire, avec les exercices possibles par ordre de préférence. */
interface Mouvement {
  choix: string[]
  series: number
  echauffement?: boolean
}

export interface ModeleProgramme {
  id: string
  nom: string
  resume: string
  seances: { nom: string; mouvements: Mouvement[] }[]
}

const m = (choix: string, series = 3, echauffement = false): Mouvement => ({ choix: choix.split(' '), series, echauffement })

const POUSSER = 'developpe-assis developpe-iso developpe-couche-smith developpe-halteres developpe-couche pompes'
const INCLINE = 'developpe-incline-disques developpe-incline-halteres developpe-incline-smith ecarte-poulie-bas'
const TIRAGE_V = 'tirage-poitrine tractions-assistees tractions pull-over-poulie'
const TIRAGE_H = 'rowing-assis rowing-iso rowing-poulie-basse rowing-haltere rowing-barre'
const JAMBES = 'presse presse-inclinee hack-squat squat-smith squat goblet-squat'
const QUADRI = 'extension-jambes extension-une-jambe fentes-halteres squat-kettlebell'
const ISCHIO = 'leg-curl-allonge leg-curl-assis souleve-roumain-halteres souleve-roumain'
const FESSE = 'hip-thrust-machine fessiers-machine hip-thrust-smith hip-thrust-barre kickback-poulie pont-fessier'
const EPAULE = 'developpe-epaules-machine developpe-epaules-halteres developpe-militaire'
const LATERAL = 'elevation-laterale elevation-laterale-poulie'
const ARRIERE = 'oiseau-machine face-pull oiseau-vis-a-vis oiseau-halteres'
const ECARTE = 'ecarte-machine ecarte-poulie ecarte-halteres'
const BICEPS = 'curl-machine curl-halteres curl-poulie curl-barre-ez curl-marteau'
const TRICEPS = 'extension-triceps-corde triceps-machine extension-triceps-barre dips-assistes triceps-haltere-nuque'
const MOLLET = 'mollets-presse mollets-assis mollets-presse-inclinee mollets-smith'
const ABDOS = 'crunch-machine crunch-poulie releve-genoux sit-up-banc crunch-sol'
const DOS_BAS = 'extension-banc-lombaires extension-lombaire souleve-roumain-halteres'

export const MODELES: ModeleProgramme[] = [
  {
    id: 'full-body', nom: 'Full body, 3 jours', resume: 'Tout le corps à chaque séance. Le plus simple pour commencer ou reprendre.',
    seances: [
      { nom: 'Full body A', mouvements: [m(JAMBES, 3, true), m(POUSSER, 3, true), m(TIRAGE_V), m(ISCHIO), m(LATERAL, 2), m(ABDOS, 2)] },
      { nom: 'Full body B', mouvements: [m(TIRAGE_H, 3, true), m(EPAULE, 3, true), m(QUADRI), m(FESSE), m(BICEPS, 2), m(MOLLET, 2)] },
      { nom: 'Full body C', mouvements: [m(JAMBES, 3, true), m(INCLINE, 3, true), m(TIRAGE_V), m(ARRIERE, 2), m(TRICEPS, 2), m(DOS_BAS, 2)] },
    ],
  },
  {
    id: 'haut-bas', nom: 'Haut / bas, 4 jours', resume: 'Deux séances pour le haut, deux pour le bas. Bon équilibre volume et récupération.',
    seances: [
      { nom: 'Haut 1', mouvements: [m(POUSSER, 4, true), m(TIRAGE_H, 4, true), m(EPAULE), m(TIRAGE_V), m(BICEPS), m(TRICEPS)] },
      { nom: 'Bas 1', mouvements: [m(JAMBES, 4, true), m(ISCHIO), m(QUADRI), m(MOLLET), m(ABDOS)] },
      { nom: 'Haut 2', mouvements: [m(TIRAGE_V, 4, true), m(INCLINE, 4, true), m(TIRAGE_H), m(LATERAL), m(ARRIERE), m(ECARTE)] },
      { nom: 'Bas 2', mouvements: [m(FESSE, 4, true), m(JAMBES, 3, true), m(ISCHIO), m('adducteurs abducteurs abduction-poulie', 2), m(MOLLET), m(DOS_BAS, 2)] },
    ],
  },
  {
    id: 'push-pull-legs', nom: 'Push / pull / legs', resume: 'Pousser, tirer, jambes. À faire 3 fois par semaine, ou 6 en doublant.',
    seances: [
      { nom: 'Pousser', mouvements: [m(POUSSER, 4, true), m(EPAULE, 3, true), m(INCLINE), m(LATERAL), m(TRICEPS), m(ECARTE, 2)] },
      { nom: 'Tirer', mouvements: [m(TIRAGE_V, 4, true), m(TIRAGE_H, 4), m(ARRIERE), m(BICEPS), m('curl-marteau curl-marteau-corde curl-incline', 2)] },
      { nom: 'Jambes', mouvements: [m(JAMBES, 4, true), m(ISCHIO), m(QUADRI), m(FESSE), m(MOLLET, 4), m(ABDOS)] },
    ],
  },
]

export interface SeanceModele {
  nom: string
  exercices: { exerciceId: string; series: TypeSerie[] }[]
}

/** Choisit pour chaque mouvement le premier exercice faisable dans le club, ou à défaut le premier de la liste. */
export function realiser(p: ModeleProgramme, faisable: (id: string) => boolean): SeanceModele[] {
  return p.seances.map((s) => {
    const pris = new Set<string>()
    return {
      nom: s.nom,
      exercices: s.mouvements.map((x) => {
        const libres = x.choix.filter((id) => !pris.has(id))
        const id = libres.find(faisable) ?? libres[0]!
        pris.add(id)
        return { exerciceId: id, series: [...(x.echauffement ? ['echauffement' as const] : []), ...Array<TypeSerie>(x.series).fill('normale')] }
      }),
    }
  })
}
