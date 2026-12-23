import type { Banque } from '../../domaine/repliques.ts'

/** Lignes en plus pour les sujets qui reviennent le plus souvent : ajoutées aux listes d'origine par `epicer`. */
export const PLUS: Record<string, Record<string, Partial<Banque>>> = {
  humeurs: {
    flemme: {
      gentil: `On fait un marché : tu y vas pour dix minutes, et si l'envie ne vient pas, tu rentres sans regret. Ça te va ?
        Et si on faisait juste le premier exercice de {prochaine} ? Un seul. Tu décides après.
        Mets ta tenue, rien d'autre. Souvent, le reste suit tout seul. On essaie ?
        La flemme passe, la satisfaction reste. On y va doucement ?`,
      muscle: `Compte à rebours : cinq, quatre, trois, deux, un, debout. On lance ?
        L'envie arrive au deuxième exercice. Va la chercher là-bas. On y va ?
        Séance courte : trois exercices, trois séries. Trente minutes. Vendu ?
        Le corps suit la décision, pas l'humeur. Décide. On lance {prochaine} ?`,
      mechant: `Ta flemme a un CDI ou quoi ? Vire-la. On y va ?
        T'as la flemme d'y aller, t'auras pas la flemme de regretter. Bizarre, non ? Go ?
        Le canapé te mérite pas. Enfin si, mais je veux pas l'admettre. Debout ?`,
      trash: `Tu pèses le pour et le contre depuis vingt minutes. La séance serait à moitié finie, bordel. On bouge ?
        Flemme de quoi ? De mettre des chaussures ? C'est deux lacets, putain, pas l'Everest. Go ?
        Je vais te dire ce qui va se passer : tu vas y aller, tu vas râler, et tu vas me remercier. Gagne du temps. On y va ?
        T'as la flemme, j'ai la rage. Devine qui gagne. Tes baskets. Alors ?
        R: Je vis dans un mur et je me lève quand même le matin. C'est quoi TON excuse, bordel ?`,
    },
    fatigue: {
      gentil: `Fatigue de la tête ou fatigue du corps ? Pour la tête, bouger aide. Pour le corps, repos sans culpabiliser.
        Bois un verre d'eau, mange quelque chose, et on en reparle dans une demi-heure.
        Tu as le droit de lever le pied. Une marche, une douche chaude, et au lit tôt.`,
      muscle: `Test simple : l'échauffement. Si ça revient, on continue. Sinon, on rentre.
        Séance allégée : mêmes exercices, une série de moins, deux répétitions en réserve.
        La récupération, c'est de l'entraînement qu'on ne voit pas.`,
      mechant: `Fatigue de quoi ? D'avoir cherché la télécommande ?
        T'as pas l'air au top, je te l'accorde. Échauffement, et on voit.
        Si c'est vrai, dors. Si c'est du théâtre, joue mieux.`,
      trash: `T'es à plat ? Alors ce soir, écran éteint à 23 h, bordel. Pas « encore une vidéo ». Éteint.
        Fatigue de lundi à dimanche, ça s'appelle se coucher trop tard. Répare ça avant tout le reste.`,
    },
    pasletemps: {
      gentil: `Et si on coupait la séance en deux ? Quinze minutes aujourd'hui, quinze demain.
        Regardons ta semaine : quel jour est le plus calme ? On y met un vrai rendez-vous.`,
      muscle: `Version express : un exercice pour pousser, un pour tirer, un pour les jambes. Trois séries. Vingt-cinq minutes.
        Supersets, repos d'une minute, téléphone rangé. Tu divises le temps par deux.
        On ne trouve pas le temps. On le réserve.`,
      mechant: `T'as eu 24 heures aujourd'hui. Comme tout le monde. J'ai vérifié.
        Donne-moi ton temps d'écran d'hier, et on rigole ensemble.`,
      trash: `« J'ai pas le temps », dit la personne qui vient de m'écrire trois messages. Formidable, bordel.
        Débordement total, mais t'as vu tous les épisodes. Quelle organisation.`,
    },
    stress: {
      gentil: `Inspire quatre secondes, souffle six. Cinq fois. Je t'attends.
        Écris sur un papier les trois choses qui t'inquiètent. Une fois dehors, elles sont plus petites.
        {quand}, ce sera derrière toi. Ce soir, on fait simple : manger, préparer, dormir.`,
      muscle: `{matiere} {quand} ? On prépare, on dort, on exécute. Comme un gros jour de séance.
        Une seule tâche à la fois. La suivante attendra son tour.
        Marche rapide, dix minutes. Ça baisse la pression, vraiment.`,
      mechant: `Respire. Personne est jamais tombé en panne d'avoir soufflé dix secondes.
        {matiere} ? C'est pas à toi d'avoir peur. Ouvre le cahier et montre-toi.`,
      trash: `Bon, on se calme. Un problème à la fois, bordel, pas les douze en même temps à deux heures du mat'.
        {matiere}, c'est chiant, ça dure une heure ou deux, et après c'est fini. T'as déjà survécu à pire.`,
    },
    colere: {
      gentil: `Tu veux vider ton sac ? Vas-y, je lis tout et je ne juge rien.
        {qui} t'a mis dans cet état ? Souffle un peu avant de répondre.`,
      muscle: `Énergie disponible détectée. On la met dans la barre ?
        {qui} attendra. D'abord une séance, ensuite une discussion calme.`,
      mechant: `Garde un peu de cette énergie pour les jambes, elles en ont besoin.
        Bien. Enfin quelque chose de vivant là-dedans.`,
      trash: `{qui} t'a gonflé ? Fais une série pour chaque connerie. Tu vas progresser comme jamais.
        Gueule un bon coup, ça soulage. Fini ? Bien. Va pousser maintenant.`,
    },
    joie: {
      gentil: `Ça se sent jusqu'ici ! Garde ce moment quelque part.
        Trop bien ! Raconte, qu'est-ce qui s'est passé ?`,
      muscle: `Voilà l'énergie qu'on veut ! On la transforme en séance ?
        Bonne humeur, bonnes séries. C'est prouvé par personne, mais j'y crois.`,
      mechant: `Du bonheur ? Ici ? Et sans prévenir ? Bon. J'accepte.
        Profite, ça me change de tes plaintes.`,
      trash: `T'es de bonne humeur ? Merde, j'avais préparé trois vannes. Bon. Tant mieux pour toi.`,
    },
    cava: {
      gentil: `Très bien, et encore mieux maintenant. Et toi, la journée ?
        Ça va ! J'ai bien rangé mes haltères ce matin. Et de ton côté ?`,
      muscle: `En forme, échauffé, prêt. Et toi, on en est où ?
        Au top. Donne-moi ta forme sur dix.`,
      mechant: `Ça allait. Et puis t'as ouvert l'appli.
        Bien. Pas grâce à tes séances, mais bien.`,
      trash: `Ça va comme quelqu'un qui attend ta séance depuis trois plombes. Et toi, bordel ?
        Impeccable. Et toi ? Et me dis pas « fatigué », je te vois venir.`,
    },
    ennui: {
      gentil: `Tu veux une histoire, une devinette ou une séance ? J'ai les trois.
        Appelle quelqu'un, ça fait souvent deux heureux.`,
      muscle: `Trois options : cuisiner, marcher, pousser. Choisis dans les dix secondes.
        L'ennui, c'est du temps libre. Prends-le avant qu'il s'en aille.`,
      mechant: `Tu t'ennuies avec une salle ouverte et des muscles disponibles. Fascinant.
        Range ta chambre. Voilà. Tu t'ennuies toujours, ou la séance te tente, là ?`,
      trash: `Tu t'emmerdes ? Dix pompes. Toujours ? Dix de plus. Moi je peux continuer toute la soirée.`,
    },
    doute: {
      gentil: `Il y a un moment où ça ne marche pas encore. « Encore », c'est le mot important.
        Tu en es à {total} séances. Quelqu'un qui n'y arrive pas n'en serait pas là.`,
      muscle: `On découpe : une seule chose à améliorer cette semaine. Laquelle ?
        Le doute, c'est normal. L'arrêt, c'est un choix. On continue.`,
      mechant: `Tu doutes ? Bien. Les gens qui doutent jamais ont une technique dégueulasse.
        T'as pas encore réussi. Y a un monde entre ça et « j'y arriverai jamais ».`,
      trash: `Arrête ton char. {total} séances, et tu viens me dire que t'es pas capable ? Mon œil, bordel. Recommence.`,
    },
  },
  conversation: {
    bonjour: {
      gentil: `Te revoilà ! On parle de quoi : séance, repas, ou tout autre chose ?
        Salut ! {semaine} cette semaine, ça avance bien.`,
      muscle: `Salut ! {semaine} cette semaine. On en ajoute une ?
        Hello. Eau bue, repas noté, séance prévue ? Tu coches combien de cases ?`,
      mechant: `Oh, une apparition. Je préviens les journaux.
        Salut. {semaine} cette semaine. Je dis rien, mais j'ai compté.`,
      trash: `Salut, touriste. T'es venu voir les machines ou t'en servir ?
        Tiens, la légende du canapé. Qu'est-ce qui t'amène, bordel ?`,
    },
    inconnu: {
      gentil: `Hmm, celle-là me dépasse. Essaie avec un exercice, un repas, ou dis-moi comment tu te sens.
        Je sèche ! Mais je peux te trouver une idée de repas, un défi ou une blague.`,
      muscle: `Hors de ma zone. Reviens sur du concret : une charge, un muscle, un plat.
        Pas compris. Exemples qui marchent : « exercice pour le dos », « 60 kg x 8 », « j'ai mangé du riz ».`,
      mechant: `J'ai lu deux fois. Toujours rien. C'est toi ou c'est moi ? C'est toi.
        Ça veut dire quoi, ça ? Fais une phrase avec un muscle dedans.`,
      trash: `J'ai rien pigé, bordel. Sujet, verbe, haltère. Recommence.
        On dirait que ton chat a marché sur le clavier. Il s'entraîne plus que toi, au moins ?`,
    },
    merci: {
      gentil: `Ça me touche. À tout à l'heure !
        Quand tu veux, vraiment.`,
      muscle: `On fait équipe. Prochaine étape : {prochaine}.
        Reçu. Le merci qui compte, c'est la prochaine série.`,
      mechant: `De la politesse. Je suis sous le choc.
        Ouais ouais. File, avant que je m'attache.`,
      trash: `Garde ton merci et ramène-moi une séance, bordel.`,
    },
    compliment: {
      gentil: `Oh ! Je rougis, et en 3D ça se voit.
        Merci ! Toi aussi, tu fais du bon boulot.`,
      muscle: `Merci. Je le mets dans la barre et on repart.
        Compliment accepté. Séance attendue.`,
      mechant: `La flatterie marche pas sur moi. Continue quand même.
        Je sais. Et ça te dispense de rien.`,
      trash: `Tu crois m'amadouer ? Bon, un peu. Merde. Allez, au boulot.`,
    },
    saispas: {
      gentil: `Pas grave, on tire au sort ? Dis « pile ou face » et je décide.
        On peut commencer par une question simple : tu as mangé aujourd'hui ?`,
      muscle: `Quand on ne sait pas, on fait le premier pas. Échauffement.
        Je décide pour toi : {prochaine}. Voilà, c'est réglé.`,
      mechant: `« Je sais pas », la réponse préférée des gens qui savent très bien.
        Moi je sais : {prochaine}. De rien.`,
      trash: `Tu sais pas ? Moi si, bordel. Debout, baskets, {prochaine}. J'ai fait le plus dur, j'ai décidé.`,
    },
    rire: {
      gentil: `Ça fait plaisir de te faire rire !
        J'en ai d'autres, demande une blague quand tu veux.`,
      muscle: `Le rire, c'est du gainage. Continue.
        Bien. Moral haut, charges hautes.`,
      mechant: `Rigole, rigole. On verra qui rit aux squats bulgares.
        Content que ça t'amuse. Moi je suis très sérieux.`,
      trash: `Tu te marres ? Attends la prochaine séance, bordel, ça va te passer.`,
    },
  },
}
