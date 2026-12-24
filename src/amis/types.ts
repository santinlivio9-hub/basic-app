import type { Cote, TypeSerie } from '../domaine/types.ts'
import type { Perso } from '../mascotte/garderobe.ts'

/** Une personne telle que le serveur la montre. `v` change avec son image ; vide, c'est sa mascotte dans sa tenue d'origine. */
export interface Personne { id: string; pseudo: string; perso: Perso; v: string }
/** `tous` : proposé à tout le monde. `communs` : aux amis de mes amis. `personne` : seulement par mon lien ou mon code. */
export type Visible = 'tous' | 'communs' | 'personne'
export interface Moi extends Personne { code: string; visible: Visible; partage: boolean; /** A mis sa propre photo. */ photo: boolean; /** Bravos et commentaires lus jusqu'à cette heure. */ vu: number }
/** `demande` : c'est moi qui avais demandé. */
export interface Ami extends Personne { partage: boolean; depuis: number; demande: boolean }
export interface Recue extends Personne { le: number; communs: number }
export interface Suggestion extends Personne { communs: number }

export interface SerieAmie { type: TypeSerie; charge?: { exact: number; etiquette: string }; reps?: number; dureeS?: number; distanceKm?: number; cote?: Cote }
/** `nom` et `sens` : donnés seulement pour un exercice que cette personne a créé, absent de mon catalogue. */
export interface ExerciceAmi { exerciceId: string; machineId: string; nom: string | null; sens: string | null; series: SerieAmie[] }
export interface SeanceAmie { id: string; nom: string; debut: number; fin: number | null; exercices: ExerciceAmi[] }
export interface DansLeFil extends SeanceAmie { qui: string; bravos: number; /** J'ai dit bravo. */ moi: boolean; commentaires: number }
/** Une charge jamais atteinte avant par cette personne. */
export interface RecordAmi { exerciceId: string; machineId: string; charge: string; reps: number; avant: number }
export interface Nouvelle extends Personne { genre: 'bravo' | 'commentaire'; seance: string; nom: string | null; texte?: string; le: number; neuf: boolean }

export interface AccueilAmis {
  moi: Moi | null
  amis: Ami[]
  recues: Recue[]
  envoyees: (Personne & { le: number })[]
  suggestions: Suggestion[]
  bloques: { id: string; pseudo: string }[]
  fil: DansLeFil[]
  records: (RecordAmi & { qui: string; seance: string })[]
  nouvelles: Nouvelle[]
}
export type Lien = 'moi' | 'amis' | 'envoyee' | 'recue' | ''
export interface Meilleur { exerciceId: string; machineId: string; charge: string; reps: number; le: number; fois: number; nom: string | null }
/** Sans amitié, ou si la personne a coupé le partage, les séances sont absentes. */
export interface ProfilAmi extends Personne { communs: number; lien: Lien; depuis?: number; partage?: boolean; total?: number; /** Début et durée, sur 91 jours. */ jours?: [number, number][]; seances?: SeanceAmie[]; meilleurs?: Meilleur[] }
export interface Commentaire extends Personne { numero: number; texte: string; le: number }
export interface SeanceDetail extends SeanceAmie { auteur: Personne; records: RecordAmi[]; bravos: Personne[]; commentaires: Commentaire[] }
