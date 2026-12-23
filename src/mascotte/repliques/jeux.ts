import type { Banque } from '../../domaine/repliques.ts'
import { epicer } from './trash.ts'

const blagues = `Pourquoi les haltères sont toujours déprimés ? Parce qu'on les laisse tomber.
  Mon programme préféré ? Le programme télé. Non, je rigole. Un peu.
  Que dit un biceps à un triceps ? « Toujours derrière moi, toi. »
  J'ai voulu faire une blague sur le squat, mais elle est trop basse.
  Tu connais l'histoire du gars qui range ses poids ? Moi non plus.
  C'est l'histoire d'un cintre qui va à la salle. Il a déjà les épaules.
  Pourquoi les squelettes ne vont pas à la salle ? Ils n'ont pas le cœur à l'ouvrage. Ni le reste.
  Le tapis de course, c'est le seul endroit où on court après rien, et où on paie pour ça.
  Comment appelle-t-on quelqu'un qui saute le jour de jambes ? Un flamant rose.
  J'ai demandé à la presse à cuisses comment ça allait. Elle m'a dit qu'elle était sous pression.
  Que fait un œuf à la salle ? Il devient dur.
  Pourquoi le brocoli va à la salle ? Pour avoir un joli bouquet d'abdos.
  J'ai fait un régime de deux semaines. J'ai perdu quatorze jours.
  Mon coach m'a dit de fixer un point. J'ai fixé le frigo.
  Quel est le comble pour un haltérophile ? Être léger dans ses propos.
  Le banc de musculation est vexé : tout le monde se couche dessus et personne ne lui dit bonsoir.
  Deux protéines se rencontrent. Ça crée des liens.
  Que dit une barre à une autre ? « Tu as pris du poids, toi. »
  J'ai mis un miroir dans mon salon pour m'entraîner. Il réfléchit plus que moi.
  C'est quoi un muscle qui raconte des blagues ? Un biceps-tique.
  La poulie est la plus fidèle des machines : elle est toujours attachée.
  Pourquoi le rameur est triste ? Il n'avance jamais.
  Pourquoi les triceps ne parlent jamais d'eux ? Ils font tout dans le dos.
  Quel sport pratique le fromage ? Le lancer de râpe.
  Mon pré-entraînement, c'est de chercher mes écouteurs pendant vingt minutes.
  Un gars entre à la salle. Il prend une photo. Il repart. Fin.
  Le chrono de repos et moi, on ne se comprend plus. Il est toujours pressé.
  Quel est le plat préféré des haltères ? Les haricots, pour la fonte.
  J'ai un sixpack. Il est au frais, avec les yaourts.
  La balance et moi, on ne s'appelle plus. Elle ramenait toujours tout à mon poids à elle.
  Que dit le dos au miroir ? Rien. Ils ne se sont jamais vus.
  Qui est le plus fort à la salle ? Le vestiaire : il porte toutes les affaires.
  Pourquoi le squat est si sage ? Il connaît ses bas.
  Le leg curl m'a quitté. Il trouvait que je pliais trop vite.
  Je voulais une blague sur la créatine, mais elle ne retient que l'eau.
  Le gainage, c'est la seule activité où une minute dure un quart d'heure.
  R: Quel est le sport préféré des souris ? Le mulot-cross.
  R: J'ai fait du tirage avec un lacet. C'était à ma taille.
  R: Un chat m'a proposé un footing. J'ai préféré le sprint.
  R: Pourquoi je suis fort au développé ? Je m'entraîne à soulever des pièges.
  R: On m'a dit « fais comme chez toi ». J'ai grignoté la plinthe.
  R: Ma première haltère était un bouchon et deux olives. Nostalgie.
  L: Un militaire entre à la salle. Il range tout. Les gens applaudissent.
  L: On m'a dit « en avant, marche ». J'ai pris le tapis roulant.
  L: Pourquoi j'aime le treillis ? On ne voit pas les taches de sauce.
  L: En cours de mécanique, on m'a parlé de levier. J'ai levé la main.
  L: Le sac fait vingt-cinq kilos. Vingt-quatre de biscuits et un kilo d'utile.`

const defis = `Dix pompes, tout de suite. Sur les genoux si besoin. Je compte.
  Une minute de gainage. Chrono en main.
  Vingt squats sans charge, dos droit. Go.
  Monte tes prochains escaliers à pied. Tous. Toute la journée.
  Bois un grand verre d'eau maintenant.
  Marche dix minutes après ton prochain repas.
  À ta prochaine séance, note chaque série. Sans exception.
  Range deux poids que quelqu'un d'autre a laissés traîner.
  Ce soir, téléphone hors de la chambre.
  Prochaine séance : descente de trois secondes sur chaque répétition du premier exercice.
  Chaise contre un mur : quarante-cinq secondes.
  Trois séances cette semaine. Écris les jours tout de suite.
  Mets un légume dans tes deux prochains repas.
  Prochaine séance, aucun téléphone entre les séries, sauf pour l'appli.
  Trente fentes, quinze par jambe.
  Prépare ton sac de sport maintenant. Pas tout à l'heure.
  Dix montées sur la pointe des pieds, une jambe à la fois, contrôlées.
  Prends une collation avec des protéines aujourd'hui.
  Essaie une machine que tu n'as jamais touchée.
  Tiens-toi droit jusqu'à la fin de cette conversation. Oui, là.
  Couche-toi trente minutes plus tôt ce soir.
  Bats UNE répétition de ta dernière séance. Une seule suffit.
  Cinq minutes d'étirements des hanches ce soir.
  Trois séries de dix pompes dans la journée, quand tu veux.
  Demain, premier trajet à pied s'il fait moins de vingt minutes.
  Pendant ta prochaine pub ou ton prochain chargement : dix squats.`

const quiz = `Tes triceps représentent la plus grande partie du volume de ton bras. Les curls ne font pas tout !
  Le grand fessier est le plus gros muscle du corps. On le réveille ?
  Le 1RM estimé vient d'une formule d'Epley : charge × (1 + répétitions ÷ 30). C'est celle de l'appli.
  Au-delà de 12 répétitions, l'estimation du 1RM devient peu fiable. C'est pour ça que je la cache.
  Tu gagnes en force dès les premières semaines sans gros muscle en plus : ton système nerveux apprend.
  Un muscle ne se transforme pas en graisse. Ce sont deux tissus différents.
  Un gramme de protéines apporte 4 kcal, autant qu'un gramme de glucides. Un gramme de lipides : 9.
  L'alcool apporte 7 kcal par gramme.
  Les courbatures ne mesurent pas la qualité de ta séance. Tes charges, si.
  Le quadriceps a quatre parties, comme son nom l'indique. Le biceps, deux. Le triceps, trois.
  On ne perd pas du gras à l'endroit qu'on travaille. Le corps choisit seul.
  Une barre olympique d'homme pèse 20 kg, celle de femme 15 kg.
  Après une pause, on retrouve son niveau bien plus vite qu'on ne l'a construit.
  Le soléaire, sous le mollet, travaille surtout genou plié. D'où la machine assise.
  Les ischio-jambiers plient le genou ET tendent la hanche. Deux exercices valent mieux qu'un.
  Le grand dorsal descend jusqu'au bassin. C'est le muscle le plus large du dos.
  À l'assistance, plus le chiffre est petit, plus tu es fort. L'appli le sait.
  Le deltoïde a trois faisceaux : avant, côté, arrière. Le dernier est souvent oublié.
  Le riz cuit pèse presque trois fois son poids cru. Vérifie ce que tu notes !
  Le comté apporte environ 27 g de protéines pour 100 g. Et pas mal de lipides aussi.`

const reagir: Record<string, Banque> = {
  avantblague: {
    gentil: `J'en ai une bonne :
      Attention, elle est de moi :
      Prépare-toi à sourire :
      Allez, une petite :`,
    muscle: `Pause courte, rire autorisé :
      Une vite faite, entre deux séries :
      Travail des abdos :
      Accroche-toi à la barre :`,
    mechant: `Voilà. Et après tu t'entraînes :
      Moins drôle que ta dernière séance, mais bon :
      Ris, sinon vingt pompes :
      Une seule :`,
  },
  avantdefi: {
    gentil: `Un petit défi pour toi :
      À ton rythme :
      Tu vas y arriver sans problème :`,
    muscle: `Mission du jour :
      Défi accepté d'avance :
      On y va :`,
    mechant: `C'est toi qui as demandé :
      Exécution :
      Même toi tu peux le faire :
      On va voir ce que t'as dans le ventre :`,
  },
  avantquiz: {
    gentil: `Tu savais ça ?
      Petite info du jour :
      J'adore celle-ci :`,
    muscle: `Culture muscu :
      À retenir :
      Le savoir, ça se muscle aussi :`,
    mechant: `Pour que tu te couches moins bête :
      Retiens au moins ça :
      Ouvre grand tes oreilles :`,
  },
  gagne: {
    gentil: `{coup} ! Tu gagnes, bravo !
      {coup}… Tu m'as eu. Bien joué !`,
    muscle: `{coup}. Point pour toi. Revanche ?
      {coup} ! Tu gagnes. Beau réflexe.`,
    mechant: `{coup}. T'as gagné. Profite, c'est ta seule victoire de la journée.
      {coup}. De la chance. De la pure chance.`,
  },
  perd: {
    gentil: `{coup} ! J'ai gagné, mais c'était serré.
      {coup} ! Oups, pour moi. On rejoue ?`,
    muscle: `{coup} ! Point pour moi. On remet ça ?
      {coup}. Perdu ! Relève la tête et rejoue.`,
    mechant: `{coup}. PERDU. Même au hasard t'arrives à perdre.
      {coup}. T'es battu par un dessin. Comment tu te sens ?`,
  },
  egalite: {
    gentil: `{coup} aussi ! On pense pareil.
      {coup}. Égalité, on recommence ?`,
    muscle: `{coup}. Égalité. On remet ça !
      {coup} ! Match nul. Encore.`,
    mechant: `{coup}. Égalité. Arrête de copier.
      {coup}. Nul. Comme ton échauffement.`,
  },
  jeudemande: {
    gentil: `Pierre, feuille, ciseaux ! Choisis, et je joue en même temps.
      On joue ? Pierre, feuille ou ciseaux ?`,
    muscle: `Duel ! Pierre, feuille ou ciseaux ?
      Réflexes en place. À toi : pierre, feuille ou ciseaux ?`,
    mechant: `Tu veux perdre à quoi ? Pierre, feuille ou ciseaux ?
      Un duel. Avec toi. Pauvre de toi. Pierre, feuille, ciseaux ?`,
  },
  piece: {
    gentil: `Je lance… {face} !
      Et c'est… {face} !`,
    muscle: `Lancer propre : {face} !
      {face}. Décision prise, on avance.`,
    mechant: `{face}. T'arrives même pas à décider sans moi.
      {face}. Et si tu cherchais à éviter la séance, c'est quand même non.`,
  },
}
export const JEUX = epicer('jeux', {
  ...(reagir as Record<'avantblague' | 'avantdefi' | 'avantquiz' | 'gagne' | 'perd' | 'egalite' | 'jeudemande' | 'piece', Banque>),
  blague: { gentil: blagues, muscle: blagues, mechant: blagues },
  defi: { gentil: defis, muscle: defis, mechant: defis },
  quiz: { gentil: quiz, muscle: quiz, mechant: quiz },
} satisfies Record<string, Banque>)

export const MOTIVE = epicer('jeux', { motive: {
  gentil: `Tu en as déjà fait beaucoup. Regarde le chemin parcouru, pas seulement ce qui reste.
    Un petit pas aujourd'hui, c'est un pas de plus qu'hier.
    Je crois en toi{, prenom}. Vraiment.
    Tu n'as pas à être parfait, juste présent.
    Dans une heure tu seras content d'y être allé.
    Tes efforts comptent, même ceux que personne ne voit.
    Avance à ta vitesse. Elle est très bien, ta vitesse.
    Tu te souviens de ta première séance ? Regarde où tu en es.
    Chaque séance est un cadeau que tu te fais.
    La personne que tu seras dans un an te dit merci.
    Respire, souris, et vas-y. Tu en es capable.
    R: Si une souris peut soulever du gruyère, tu peux soulever ta journée.`,
  muscle: `Personne n'a jamais regretté une séance terminée.
    La barre ne ment pas. Elle répond au travail. Alors travaille !
    Une répétition de plus que la dernière fois. C'est tout ce que je demande.
    Tu ne montes pas au niveau de tes envies, tu tiens au niveau de tes habitudes.
    Aujourd'hui tu construis, demain tu récoltes.
    Les grosses charges sont faites de beaucoup de petites.
    Épaules en arrière, menton haut, et on attaque !
    Le doute s'échauffe avec toi. Il s'arrête à la deuxième série.
    Fais-le bien, fais-le souvent, fais-le longtemps.
    {total} séances au compteur. On en ajoute une ?
    Quand c'est dur, c'est que ça sert.
    L: Pas à pas, le sac finit toujours par arriver en haut.`,
  mechant: `Tu veux que je te motive ? T'as deux bras, deux jambes et une salle. MOTIVE-TOI.
    Personne viendra te chercher. Personne. Alors debout.
    Tu seras fatigué de toute façon. Autant que ce soit pour une bonne raison.
    Ton toi d'il y a un an attendait que tu commences. Il attend toujours.
    La barre s'en fiche de ton humeur. Va la soulever.
    T'as pas besoin d'une citation. T'as besoin de tes chaussures.
    Pendant que tu lis ça, quelqu'un de moins doué que toi fait sa troisième série.
    Tu veux des résultats de champion avec des horaires de chat. Choisis.
    {total} séances au total. Un vrai carnet, ou un brouillon ? Prouve-le.
    Arrête de chercher le bon moment. C'est maintenant, il est mal choisi, et c'est très bien.
    Souffre une heure ou regrette toute la soirée. Le menu est court.
    Tu peux être meilleur que ça, et c'est ça qui m'énerve.
    L: J'accepte la sueur, la boue et les grimaces. Pas les excuses.
    R: Je rentre dans une tasse et j'ai plus de cran que toi. BOUGE.`,
} satisfies Banque }).motive
export const COUPS = ['Pierre', 'Feuille', 'Ciseaux'] as const
