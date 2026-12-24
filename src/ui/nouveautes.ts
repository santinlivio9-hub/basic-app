import type { Ton as Parler } from '../domaine/repliques.ts'
import { nomLocal } from '../essai.ts'
import type { Ton } from './base.tsx'

/**
 * « Quoi de neuf » : ce qui s'affiche une fois après chaque mise à jour, en pages façon histoires, présentées par Rato.
 * Une version pour tout le monde = une entrée en tête de `NOUVEAUTES` (`npm run mettre-en-ligne` le vérifie).
 * Grosse nouveauté : une page. Petite : une ligne dans `petits`. On ne parle que de ce qui se voit.
 */
export interface PageNeuve {
  scene: 'amis' | 'reglages'
  univers: 'muscu' | 'nutrition' | 'suivi' | 'records' | 'amis'
  pose: 'coucou' | 'content' | 'explique' | 'fete' | 'fort' | 'mechant' | 'severe' | 'pense'
  titre: string
  texte: string
  /** Ce qu'en dit Rato, selon le ton choisi. */
  rato: Record<Parler, string>
  vers?: { chemin: string; nom: string }
}
export interface Petit { icone: string; ton: Ton; titre: string; texte: string }
export interface Nouveaute { id: string; pages: PageNeuve[]; petits: Petit[]; /** Son mot de la fin. */ fin: Record<Parler, string> }

/** La plus récente d'abord. Un identifiant publié ne change plus : il dit qui a déjà lu quoi. */
export const NOUVEAUTES: Nouveaute[] = [
  {
    id: '2026-12-amis',
    pages: [
      {
        scene: 'amis', univers: 'amis', pose: 'fort', titre: 'Tes potes sont là',
        texte: 'Ajoute-les, regarde leurs séances et leurs records, dis-leur bravo ou laisse un commentaire.',
        rato: {
          gentil: 'À plusieurs, on lâche moins. Et un bravo, ça fait toujours plaisir.',
          muscle: 'Ramène ton équipe. On va enfin savoir qui soulève le plus.',
          mechant: 'On va enfin voir qui pousse vraiment et qui raconte des conneries.',
        },
        vers: { chemin: '/amis', nom: 'Voir les amis' },
      },
      {
        scene: 'reglages', univers: 'suivi', pose: 'explique', titre: 'Tu choisis ce qu’ils voient',
        texte: 'Personne ne te voit tant que tu n’as pas activé les amis. Ton poids, tes repas et tes mensurations ne sont jamais montrés.',
        rato: {
          gentil: 'Tu montres ce que tu veux, et tu changes d’avis quand tu veux.',
          muscle: 'Tes charges, tu les montres si tu veux. Ton poids, jamais.',
          mechant: 'T’as honte de tes charges ? Tu peux les cacher. Moi, je les ai vues.',
        },
      },
    ],
    petits: [
      { icone: 'etincelle', ton: 'or', titre: 'Nouvelle ouverture', texte: 'Rato surgit pendant que l’appli se charge.' },
      { icone: 'seance', ton: 'orange', titre: 'Séance plus compacte', texte: 'Charge en orange, répétitions en violet, moins de place prise.' },
      { icone: 'cintre', ton: 'violet', titre: 'Garde-robe plus vive', texte: 'Les habits s’enfilent d’un coup, sans saccade.' },
      { icone: 'info', ton: 'gris', titre: 'Quoi de neuf', texte: 'À chaque mise à jour, et à relire dans les réglages.' },
    ],
    fin: {
      gentil: 'Voilà pour les nouveautés. Bonne séance !',
      muscle: 'Fini la lecture. À la barre.',
      mechant: 'C’est bon, t’as lu ? Alors lâche ce téléphone et va pousser.',
    },
  },
]

const CLE = nomLocal('fonte-nouveautes')
export const derniereLue = () => { try { return localStorage.getItem(CLE) } catch { return NOUVEAUTES[0]!.id } }
export const toutLu = () => { try { localStorage.setItem(CLE, NOUVEAUTES[0]!.id) } catch { /* navigation privée : rien ne s'affiche, voir derniereLue */ } }

/** Ce qui n'a pas encore été lu, au plus trois versions. Quelqu'un qui n'a jamais rien lu ne voit que la dernière. */
export function aLire(lue: string | null, toutes = NOUVEAUTES): Nouveaute[] {
  const i = toutes.findIndex((n) => n.id === lue)
  return toutes.slice(0, i < 0 ? 1 : Math.min(i, 3))
}
