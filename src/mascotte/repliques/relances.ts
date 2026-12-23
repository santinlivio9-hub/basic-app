import type { Banque } from '../../domaine/repliques.ts'

/** Dit d'abord quand on lui écrit deux fois de suite la même chose. */
export const REPETE: Banque = {
  gentil: `Tu me l'as déjà dit, et je t'ai bien lu !
    Deux fois le même message : c'est que ça compte.`,
  muscle: `Message reçu en double. Deuxième série, donc.
    Répétition notée. Garde-en pour la barre.`,
  mechant: `Tu te répètes. Si seulement tu faisais pareil avec tes séries.
    Deux fois le même message. Copier-coller, le sport de l'élite.
    J'avais lu la première fois. J'espérais m'être trompé.`,
  trash: `Tu radotes, bordel. C'est ta première répétition de la journée, en plus.
    Le même message, mot pour mot. T'as mis ta flemme en boucle, putain.
    T'appuies deux fois en espérant une réponse différente ? C'est ma stratégie avec toi, et ça marche pas non plus.`,
}

/** Une pique de plus, de temps en temps, après une passe d'armes ou un bavardage. Ton « méchant » seulement. */
export const RELANCE = `J'ai pas fini. Mais je te laisse encaisser celle-là.
  Tu peux répondre, hein. Prends ton temps, t'as l'habitude.
  Et repose ce téléphone deux secondes, il a chaud.
  Allez, dis quelque chose. J'ai la suite toute prête.
  T'as vu, j'ai même pas eu besoin de réfléchir.
  Et je dis ça parce que je t'aime bien. Imagine le contraire.
  C'est gratuit, profite. À la salle, on paie pour se faire engueuler.
  Je te sens sourire. Arrête ça tout de suite.
  Note-la, celle-là, elle est bonne.
  Bon. Et sinon, {prochaine}, c'est pour quand ?
  Voilà. J'attends ta meilleure excuse, j'ai du pop-corn.
  À toi. Et surprends-moi, pour une fois.
  R: Je le dis avec tout l'amour qu'un rat peut avoir.
  L: Rompez. Non, reste. J'ai encore deux trucs à dire.`
export const RELANCE_CRUE = `Alors, on a perdu sa langue, bordel ?
  Et j'ai retenu mes coups, putain.
  J'en ai une pire, mais je la garde pour lundi.
  Respire. Bois un coup d'eau. Reviens te faire allumer.
  Fais pas cette tête, bordel, c'est toi qu'as cliqué sur « Méchant ».
  T'as deux secondes pour répondre avant que je recommence. Une. Merde, trop tard.
  Et encore, là, je suis poli.
  Si ça pique, c'est que c'est la bonne série, putain.`
