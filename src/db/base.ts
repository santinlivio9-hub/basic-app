import Dexie, { type EntityTable, type Table } from 'dexie'
import { DISQUES_DEFAUT } from '../domaine/disques.ts'
import type { AlimentPerso, Club, Dossier, ExercicePerso, MachinePerso, Mesure, Prefs, Prise, Profil, ReglageExercice, ReglageMachine, RepasPerso, Routine, Seance } from './types.ts'

export const NOM_BASE = 'fonte'

/**
 * Règle : une version publiée ne se modifie jamais. On ajoute `this.version(n + 1)` avec sa migration
 * dans `.upgrade()`, et un test dans `base.test.ts`.
 */
export class BaseFonte extends Dexie {
  prefs!: EntityTable<Prefs, 'id'>
  clubs!: EntityTable<Club, 'id'>
  machinesPerso!: EntityTable<MachinePerso, 'id'>
  exercicesPerso!: EntityTable<ExercicePerso, 'id'>
  reglagesMachine!: Table<ReglageMachine, [string, string]>
  reglagesExercice!: EntityTable<ReglageExercice, 'exerciceId'>
  dossiers!: EntityTable<Dossier, 'id'>
  routines!: EntityTable<Routine, 'id'>
  seances!: EntityTable<Seance, 'id'>

  profil!: EntityTable<Profil, 'id'>
  mesures!: EntityTable<Mesure, 'id'>
  prises!: EntityTable<Prise, 'id'>
  alimentsPerso!: EntityTable<AlimentPerso, 'id'>
  repasPerso!: EntityTable<RepasPerso, 'id'>

  constructor(nom = NOM_BASE) {
    super(nom)
    this.version(1).stores({
      prefs: 'id',
      clubs: 'id',
      machinesPerso: 'id',
      exercicesPerso: 'id, machineId',
      reglagesMachine: '[clubId+machineId], clubId',
      reglagesExercice: 'exerciceId',
      dossiers: 'id, ordre',
      routines: 'id, dossierId, ordre',
      seances: 'id, etat, debut, routineId, *exerciceIds, cleImport',
    })
    // Profil, mesures et repas. Rien à convertir : ce sont des tables nouvelles.
    this.version(2).stores({
      profil: 'id',
      mesures: 'id, type, jour',
      prises: 'id, jour',
      alimentsPerso: 'id',
      repasPerso: 'id',
    })
    this.on('populate', () => {
      void this.clubs.add({ id: 'club-1', nom: 'Mon club', machines: [], disques: DISQUES_DEFAUT })
      void this.prefs.add(PREFS_DEFAUT)
    })
  }
}

export const PREFS_DEFAUT: Prefs = { id: 'prefs', clubActifId: 'club-1', theme: 'sombre', rirVisible: false, son: true, derniereSauvegarde: null }

export const db = new BaseFonte()
