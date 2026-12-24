import Dexie, { type EntityTable, type Table } from 'dexie'
import type { Programme } from '../domaine/coach.ts'
import { DISQUES_DEFAUT } from '../domaine/disques.ts'
import { nomLocal } from '../essai.ts'
import { LOOK_DEFAUT } from '../mascotte/garderobe.ts'
import { suivi } from './suivi.ts'
import type { AlimentPerso, Attente, Club, Compte, Dossier, ExercicePerso, LigneAmis, MachinePerso, Mesure, Message, Portrait, Prefs, Prise, Profil, ReglageExercice, ReglageMachine, ReglageMascotte, RepasPerso, Routine, Seance, TenuePerso } from './types.ts'

export const NOM_BASE = nomLocal('fonte')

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

  mascotte!: EntityTable<ReglageMascotte, 'id'>
  tenues!: EntityTable<TenuePerso, 'id'>
  portraits!: EntityTable<Portrait, 'id'>
  messages!: EntityTable<Message, 'id'>

  programmes!: EntityTable<Programme, 'id'>

  /** Ce que le serveur a dit des amis, pour l'afficher sans réseau. Jamais copié ailleurs. */
  amis!: EntityTable<LigneAmis, 'id'>

  attente!: Table<Attente, [string, string]>
  compte!: EntityTable<Compte, 'id'>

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
    // Compagnon, ses tenues gardées et ses images. Tables nouvelles.
    this.version(3).stores({ mascotte: 'id', tenues: 'id', portraits: 'id, perso' })
    // Discussion avec le compagnon. Table nouvelle.
    this.version(4).stores({ messages: 'id, t' })
    // Compte en ligne et file d'envoi. Tables nouvelles ; `suivi` remplit la file à chaque écriture.
    this.version(5).stores({ attente: '[table+id]', compte: 'id' })
    // Programmes du Coach. Table nouvelle.
    this.version(6).stores({ programmes: 'id' })
    // Amis, gardés pour être lus sans réseau. Table nouvelle.
    this.version(7).stores({ amis: 'id' })
    this.use(suivi)
    this.on('populate', () => {
      void this.clubs.add({ id: 'club-1', nom: 'Mon club', machines: [], disques: DISQUES_DEFAUT })
      void this.prefs.add({ ...PREFS_DEFAUT, accueilVu: false })
    })
  }
}

export const PREFS_DEFAUT: Prefs = { id: 'prefs', clubActifId: 'club-1', theme: 'sombre', rirVisible: false, son: true, clics: true, derniereSauvegarde: null, accueilVu: true, corps3d: 'ecorche', ia: null }

export const MASCOTTE_DEFAUT: ReglageMascotte = { id: 'mascotte', perso: 'livio', habits: { livio: LOOK_DEFAUT.livio.habits, rato: LOOK_DEFAUT.rato.habits }, fond: 'braise', ton: 'gentil', visible: true }

export const db = new BaseFonte()
