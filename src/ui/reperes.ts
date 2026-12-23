import type { Categorie } from '../catalogue/aliments.ts'
import type { TypeRepas } from '../domaine/nutrition.ts'
import type { Ton } from './base.tsx'

type Signe = { icone: string; ton: Ton }

/** L'heure du repas se lit au ciel : le jour se lève, midi, la pause, la nuit. */
export const SIGNES_REPAS: Record<TypeRepas, Signe> = {
  'petit-dejeuner': { icone: 'aube', ton: 'or' },
  dejeuner: { icone: 'soleil', ton: 'orange' },
  collation: { icone: 'pomme', ton: 'vert' },
  diner: { icone: 'lune', ton: 'violet' },
}

export const SIGNES_ALIMENTS: Record<Categorie, Signe> = {
  viandes: { icone: 'viandes', ton: 'orange' }, poissons: { icone: 'poissons', ton: 'bleu' }, oeufs: { icone: 'oeufs', ton: 'or' }, laitages: { icone: 'laitages', ton: 'bleu' },
  feculents: { icone: 'feculents', ton: 'or' }, cereales: { icone: 'cereales', ton: 'or' }, legumineuses: { icone: 'legumineuses', ton: 'vert' }, legumes: { icone: 'legumes', ton: 'vert' },
  fruits: { icone: 'pomme', ton: 'vert' }, oleagineux: { icone: 'oleagineux', ton: 'orange' }, grasses: { icone: 'grasses', ton: 'or' }, sucres: { icone: 'sucres', ton: 'violet' },
  plats: { icone: 'plats', ton: 'orange' }, boissons: { icone: 'boissons', ton: 'bleu' }, complements: { icone: 'complements', ton: 'violet' },
}
