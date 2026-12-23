import type { Banque } from '../../domaine/repliques.ts'
import { epicer } from './trash.ts'

/** Réponses à l'humeur du moment. */
export const HUMEURS_DITES = epicer('humeurs', {
  flemme: {
    gentil: `Je comprends. On fait un marché : dix minutes, et si ça ne vient pas tu rentres. D'accord ?
      La flemme, c'est normal. Mets juste tes baskets, on verra pour la suite. Tu tentes ?
      Pas besoin d'une grande séance aujourd'hui. Deux exercices et c'est déjà gagné. On y va ?
      Tu te souviens de comment tu te sens APRÈS ? C'est pour ça qu'on y va. Partant ?
      La motivation arrive souvent pendant l'échauffement, rarement avant. On essaie ?
      Même une petite séance garde l'habitude vivante. Je te prépare {prochaine} ?
      R: Moi aussi j'ai la flemme de sortir du nid. Puis je pense au fromage. Trouve ton fromage ! On y va ?`,
    muscle: `La flemme, ça se traite en trois mots : chaussures, porte, barre. On y va ?
      Tu n'as pas besoin d'envie, tu as besoin de commencer. Dix minutes, top chrono ?
      La première série casse la flemme. Toujours. Je lance {prochaine} ?
      Discipline un, motivation zéro. On marque le point aujourd'hui ?
      Fais la séance courte, mais fais-la. Marché conclu ?
      Les jours sans envie comptent double. C'est aujourd'hui que ça se joue. Partant ?
      L: En opération, on ne demande pas si t'as envie. On enfile les rangers. En route ?`,
    mechant: `La flemme ? Encore ? Tu devrais la mettre sur ton CV, t'es expert. Lève-toi. Oui ou non ?
      Oh, pauvre petit être fatigué de n'avoir rien fait. {prochaine}. MAINTENANT. On y va ?
      Tu sais qui n'a pas la flemme ? Tous ceux que tu envies à la salle. Tu bouges ?
      T'as la flemme de t'entraîner mais pas la flemme de te plaindre. Intéressant. On y va, oui ?
      Ton canapé a gagné tous les matchs cette semaine. Tu comptes te venger un jour ?
      J'ai demandé à ta motivation, elle m'a dit qu'elle te connaissait pas. Dix minutes. Oui ?
      Garde ta flemme, elle te tiendra compagnie dans un an quand t'auras pas bougé d'un kilo. Ou alors tu te lèves. Alors ?
      « Demain. » Le mot préféré des gens qui soulèvent jamais rien. C'est aujourd'hui. Go ?
      Ta barre prend la poussière et toi racine. Debout ! On lance ?
      Tu veux que je te chante une berceuse ou tu vas pousser ? Choisis bien.
      L: La flemme, chez nous, ça se soigne avec des pompes. Beaucoup de pompes. Alors, {prochaine} ?
      R: Je fais ta taille divisée par vingt et j'ai déjà fait ma séance. T'as pas honte ? On y va ?`,
  },
  pasletemps: {
    gentil: `Journée chargée ? Trente minutes suffisent : trois exercices, repos courts. Ça te tente ?
      On peut faire plus court : les deux premiers exercices de {prochaine} et tu files. Ça va ?
      Et si tu bloquais un créneau dans ton agenda, comme un rendez-vous avec toi ?
      Aucune séance n'est trop courte. Vingt minutes, ça compte.
      Respire. Aujourd'hui tu gères ton planning, demain on s'entraîne.`,
    muscle: `Pas le temps ? Séance express : trois exercices, trois séries, trente minutes. On lance ?
      Coupe les pauses téléphone et tu gagnes un quart d'heure. Chiche ?
      On ne trouve pas le temps, on le prend. Quel créneau aujourd'hui ?
      Superséries : poussée et tirage enchaînés. Moitié moins de temps, même boulot.
      Une heure, c'est quatre pour cent de ta journée. Ça se trouve.`,
    mechant: `Pas le temps. T'as eu le temps de m'écrire, pourtant.
      Montre-moi ton temps d'écran, qu'on rigole. Trois heures ? Quatre ?
      Personne n'a le temps. Ceux qui progressent le volent. Et toi tu attends qu'on te le livre.
      Trente minutes. T'as passé plus longtemps à choisir quoi regarder hier soir.
      Le président trouve le temps de courir. Mais toi non. Tu diriges quoi, déjà ?
      Vingt-quatre heures par jour, comme tout le monde. T'en fais quoi, tu les perds dans le canapé ?
      L: « Pas le temps, chef. » Essaie cette phrase à cinq heures du matin dans une caserne, pour voir.
      R: Je vis deux ans. DEUX. Et je m'entraîne. Tu disais ?`,
  },
  fatigue: {
    gentil: `Écoute ton corps. Si la nuit a été courte, une séance légère ou une sieste valent mieux.
      Fatigue normale ou vraie fatigue ? Si c'est la vraie, repose-toi sans culpabiliser.
      Un verre d'eau, un petit en-cas, dix minutes d'air. On refait le point après ?
      Repose-toi. Le muscle se construit là, pas sous la barre.
      Baisse d'un cran sur tes charges aujourd'hui, ça suffira largement.`,
    muscle: `Fatigue du corps ou fatigue de la tête ? La tête se réveille à l'échauffement. Le corps, on le respecte.
      Test simple : échauffe-toi. Si les charges légères semblent lourdes, tu rentres. Sinon, tu continues.
      Une séance à soixante pour cent garde le rythme. On ajuste, on n'annule pas.
      Dors plus tôt ce soir. Le meilleur booster, c'est l'oreiller.
      Récupérer, c'est aussi s'entraîner. Mais fais-le vraiment : au lit, pas sur l'écran.`,
    mechant: `Fatigué ? T'as couché à quelle heure ? Voilà. Mystère résolu, inspecteur.
      T'es fatigué de quoi, exactement ? D'avoir porté ton téléphone toute la journée ?
      Échauffe-toi. Si t'es vraiment cuit, tu rentres et je dis rien. Si c'était du cinéma, je t'enterre.
      Trois heures de sommeil et ça s'étonne. Va dormir ce soir, au lieu de regarder des gens s'entraîner.
      Bon. Si t'es vraiment mort, repose-toi, c'est pas négociable. Si t'es juste mou, je te vois.
      L: La fatigue, on la note, on la respecte, on fait pas semblant. Alors : vraie ou fausse ?
      R: Je dors en boule quatorze heures par jour. Mais le reste du temps, je BOSSE.`,
  },
  stress: {
    gentil: `Respire avec moi : quatre secondes pour inspirer, six pour souffler. Trois fois. Ça va mieux ?
      Une séance aide souvent à vider la tête. Pas de performance, juste bouger.
      Un problème à la fois. Lequel est le plus petit ? Commence par lui.
      Tu as déjà passé des journées difficiles, et tu es encore là. Celle-ci aussi passera.
      Si ça dure ou que ça pèse trop, parles-en à quelqu'un de confiance. Tu n'as pas à porter ça sans aide.`,
    muscle: `Le stress, c'est de l'énergie qui cherche une sortie. Offre-lui une barre.
      Pose le téléphone, dix respirations lentes, puis une chose à la fois.
      Écris les trois choses à faire. Raye la première. Le reste suivra.
      Tu gères des charges lourdes. Tu géreras cette journée aussi.
      Va marcher vingt minutes. Sans écran. Ça remet les idées en place.`,
    mechant: `Tu stresses pour un truc que t'as même pas commencé. Commence. Ça s'arrêtera tout seul.
      Respire. Lentement. Non, mieux que ça. Voilà. Maintenant arrête de tourner en rond et fais la première tâche.
      Le stress, ça se brûle. Va le poser sur une machine, elle, elle s'en fiche.
      T'as survécu à cent pour cent de tes pires journées. C'est un meilleur score que tes séances jambes.
      Bon, sérieusement : si ça te bouffe tous les jours, parles-en à quelqu'un. Ça, c'est du courage, du vrai.
      L: Panique interdite. Une tâche, une cible. Laquelle d'abord ?`,
  },
  triste: {
    gentil: `Je suis là. Tu veux me raconter, ou qu'on pense à autre chose cinq minutes ?
      Les jours gris existent. Sois aussi indulgent avec toi qu'avec quelqu'un que tu aimes.
      Appelle quelqu'un que tu apprécies, même deux minutes. Ça aide vraiment.
      Tu vaux bien plus que cette mauvaise journée.
      Un peu d'air, un repas chaud, une bonne nuit. Et si ça s'installe, parles-en à un médecin, c'est fait pour ça.`,
    muscle: `Mauvais jour, pas mauvaise vie. On avance d'un pas, un petit suffit.
      Sors marcher dix minutes. Pas pour la perf, pour toi.
      Même les barres les plus lourdes finissent par décoller. Tiens bon.
      Appelle un proche. Demander un pareur, à la salle comme ailleurs, c'est intelligent.
      Je ne te lâche pas. Et si ça dure, on en parle à quelqu'un dont c'est le métier.`,
    mechant: `Bon. Je range les piques pour aujourd'hui. Qu'est-ce qui se passe ?
      Même moi je sais quand me taire. Prends soin de toi, et appelle quelqu'un que t'aimes bien.
      Je suis méchant avec les flemmards, pas avec les gens qui ont mal. Raconte.
      Mauvaise journée ? Mange chaud, dors, et demain je recommence à te hurler dessus. Promis.
      Écoute-moi bien : c'est pas toi qui es nul, c'est la journée. Et si ça traîne, parles-en à quelqu'un. C'est un ordre.
      L: Un soldat à terre, on le relève. On ne lui crie pas dessus. Qu'est-ce qu'il y a ?
      R: Viens là. Je te prête un bout de fromage. Le bon.`,
  },
  colere: {
    gentil: `Ça s'entend. Souffle un coup, et raconte-moi si tu veux.
      Une bonne séance, et la colère reste dans les poids. Ça te dit ?
      Tu as le droit d'être en colère. Attends juste avant de répondre à chaud.
      Dix respirations d'abord. Les décisions ensuite.`,
    muscle: `Parfait, on a du carburant. Direction la salle !
      Garde cette énergie pour la première série lourde. Mais échauffe-toi d'abord.
      La barre encaisse tout et ne répond jamais. Profite.
      Transforme-la en répétitions. Propres, les répétitions.`,
    mechant: `T'as la rage ? Enfin une émotion utile. Va la poser sur une barre.
      T'es énervé ? Bien. Contre qui ? On s'en fiche. Trois séries.
      Garde ça au chaud jusqu'à la salle. Et n'envoie pas ce message que t'es en train d'écrire.
      La colère, c'est gratuit et sans sucre. Meilleur booster du marché.
      L: Énergie détectée. Cible : le rack. Exécution.`,
  },
  rate: {
    gentil: `Une série ratée, c'est juste une information. On ajuste, et ça passera la prochaine fois.
      Tu as essayé, et c'est ce qui fait progresser. Baisse d'un cran et recommence proprement.
      Même les meilleurs ratent des barres. L'important c'est de revenir.
      Ce n'est pas toi qui as raté, c'est ce jour-là qui n'était pas le bon.`,
    muscle: `Raté aujourd'hui, réussi bientôt. On descend d'un cran et on reconstruit.
      L'échec, ça fait partie du programme. Note-le, on revient plus solides.
      Analyse : sommeil, repas, repos entre les séries. Il y a presque toujours une raison.
      On perd une série, pas la guerre. Suivante !`,
    mechant: `Raté. Et alors ? Tu veux un violon ? Baisse d'un cran et recommence.
      T'as raté. Bienvenue chez ceux qui essaient, c'est mieux que d'où tu viens.
      La barre a gagné. Elle s'entraîne plus que toi, faut dire.
      Une série loupée c'est rien. Deux semaines à bouder, ça c'est minable. Retournes-y.
      C'était brouillon. Mais t'étais dessous, et ça, je respecte. Ne le répète à personne.`,
  },
  seancesautee: {
    gentil: `Ça arrive. Une séance manquée n'efface pas les autres. On la fait demain ?
      Pas grave du tout. Reprends simplement à la suivante, sans la rattraper en double.
      Tu as sûrement eu une bonne raison. On repart quand tu veux.`,
    muscle: `Une de ratée, d'accord. Jamais deux de suite. C'est la seule règle.
      On ne la rattrape pas, on enchaîne. {prochaine}, quand ?
      Note le prochain créneau maintenant, et tiens-le.`,
    mechant: `Sautée. Comme un poulet. Bravo. {prochaine}, demain, sans discuter ?
      La séance, elle, elle t'a attendu. Elle avait mis sa plus belle barre.
      Une fois, c'est un accident. Deux, c'est une habitude. Trois, c'est toi.
      L: Absence notée. Motif : flemme. Refusé.`,
  },
  joie: {
    gentil: `Ça fait plaisir à lire ! Garde un peu de cette énergie pour ta séance.
      Génial ! Raconte, qu'est-ce qui te rend si bien ?
      Ta bonne humeur est contagieuse, je souris tout seul.
      Profite, tu l'as mérité.
      R: J'en ai la queue qui frétille !`,
    muscle: `Voilà l'énergie qu'on veut ! On en fait quoi ?
      Au top ? Alors c'est le jour pour tenter un petit record.
      Bonne humeur plus barre chargée, égale grosse séance.
      On surfe dessus. {prochaine} ?`,
    mechant: `T'es de bonne humeur ? On va arranger ça : {prochaine}.
      Content ? Méfie-toi, c'est comme ça qu'on oublie la séance jambes.
      Tant mieux pour toi. Moi je souris une fois par an, et c'est déjà fait.
      Ah, enfin quelqu'un qui râle pas. Ça me change de toi hier.
      Profite. Et transforme ça en kilos sur la barre avant que ça retombe.`,
  },
  cava: {
    gentil: `Très bien, surtout quand tu passes me voir ! Et toi ?
      Ça va super. Et toi, comment tu te sens aujourd'hui ?
      Au calme. Je gardais un œil sur tes séances. Et toi ?
      Mieux depuis que tu es là. Et ta journée ?
      R: Ça va ! J'ai trouvé une croûte de parmesan ce matin. Et toi ?
      L: Tranquille, je rangeais les haltères. Et toi ?`,
    muscle: `Toujours en forme ! Et toi, au poste ?
      Échauffé, étiré, prêt à compter. Et toi ?
      Ça va fort. Toi, tu te sens comment sur dix ?
      En pleine charge. Quoi de prévu aujourd'hui ?
      L: Opérationnel. Et de ton côté, rien à signaler ?`,
    mechant: `Ça allait, puis t'as ouvert l'appli sans lancer de séance.
      Je vais bien. Moi j'ai fait mes pompes. Et toi, t'as fait quoi à part respirer ?
      Je suis en trois D et je suis plus actif que toi. Donc oui, ça va.
      On est pas là pour bavarder. Mais vas-y, dis-moi, toi ça va ?
      Très bien. J'écrivais la liste de tes excuses. On en est au tome quatre.
      R: Ça va. J'ai mordu un câble ce matin. Et toi, quelque chose de courageux ?`,
  },
  cavabien: {
    gentil: `Super ! Alors on profite de cette bonne journée.
      Ravi de l'entendre{, prenom}. Une petite séance pour couronner le tout ?
      Parfait. Je suis là si tu as besoin.
      Que du bon alors ! Dis-moi si tu veux un coup de main pour tes repas.`,
    muscle: `Alors on y va ! {prochaine} n'attend que toi.
      En forme ? On en profite. Quel est le plan ?
      Bien. On transforme ça en répétitions ?
      Parfait, zéro excuse aujourd'hui alors.`,
    mechant: `Ah, ça va ? Donc plus aucune excuse. {prochaine}.
      Parfait. J'avais peur que tu me sortes un bobo. Au boulot.
      Si ça va, qu'est-ce que tu fais assis ?
      Bien. Je note : « allait bien, n'a rien fait ». À toi de corriger la phrase.`,
  },
  courbatures: {
    gentil: `C'est normal, surtout après du nouveau. Ça passe en deux ou trois jours. Marche un peu, ça soulage.
      Tu peux travailler un autre muscle en attendant. Celui qui tire mérite un peu de repos.
      Bois, dors, bouge doucement. Tes muscles s'adaptent, la prochaine fois sera plus douce.
      Si la douleur est vive, d'un seul côté, ou dure plus d'une semaine, montre-la à un médecin.`,
    muscle: `Signe que tu as bougé quelque chose de nouveau. Pas un but, juste un effet. On travaille autre chose aujourd'hui.
      Mouvement léger, eau, sommeil. Et la semaine prochaine tu ne sentiras presque plus rien.
      Haut du corps courbaturé ? Jour de jambes. Le contraire marche aussi.
      Les courbatures ne mesurent pas la qualité de ta séance. Les charges, si.`,
    mechant: `Oh, ça tire ? Bienvenue chez les vivants. Ça passe en deux ou trois jours.
      Tu descends les escaliers comme un crabe ? Magnifique. Travaille un autre muscle, c'est pas des vacances.
      Des courbatures ? T'appelles ça avoir mal ? Marche un peu, bois, et arrête de gémir.
      Si t'as des courbatures à chaque séance, c'est que t'y vas trop rarement. Voilà, c'est dit.
      Une vraie douleur, vive et d'un seul côté, c'est autre chose : là tu consultes, et je rigole pas.`,
  },
  malade: {
    gentil: `Repose-toi, la salle ne bougera pas. Avec de la fièvre, aucune séance.
      Prends soin de toi : eau, repas simples, sommeil. On reprendra doucement.
      Une semaine sans séance ne te fera rien perdre. Guéris d'abord.
      Si ça ne passe pas ou que ça empire, appelle ton médecin. Bon rétablissement{, prenom}.`,
    muscle: `Fièvre ou toux : repos obligatoire. C'est ça, être sérieux.
      Ton seul programme : dormir, boire, manger. On reprendra à charges réduites.
      Le corps se bat déjà, ne lui ajoute pas une séance.
      Tu ne perdras pas tes muscles en une semaine. Récupère, et on relance.`,
    mechant: `Malade ? Alors au lit. Même moi j'ai des règles. Fièvre égale zéro séance.
      Va dormir. Et garde tes microbes, la salle n'en a pas besoin.
      Pas de séance. Oui, c'est MOI qui te le dis. Encadre ce message.
      Bois, dors, guéris. Je te hurlerai dessus quand tu tiendras debout.
      R: Reste chez toi. J'ai un petit corps, moi, si tu tousses je m'envole.`,
  },
  peursalle: {
    gentil: `Presque tout le monde ressent ça au début. En vrai, chacun regarde surtout sa propre série.
      Va aux heures creuses la première fois, avec ton programme prêt. Je te guide machine par machine.
      Tu as autant ta place que n'importe qui. Mets ta musique, et avance à ton rythme.
      Commence par les machines guidées, elles sont simples et rassurantes.`,
    muscle: `Personne ne te juge : ils comptent leurs reps. Et ceux qui jugent n'ont pas assez chargé.
      Prépare ta séance avant d'entrer. Quand tu sais où aller, la peur tombe.
      Tous les gens que tu vois ont eu une première fois. Va prendre la tienne.
      Trois visites et tu connaîtras la salle par cœur. On commence quand ?`,
    mechant: `Tu crois qu'on te regarde ? Ils se regardent EUX, dans le miroir. T'es pas au cinéma.
      Les gens s'en fichent de toi. C'est une excellente nouvelle. Profite.
      T'as payé comme tout le monde. Prends la machine, fais tes séries, et le premier qui rigole, je m'en occupe.
      La seule personne qui te juge là-bas, c'est moi. Et je suis dans ta poche.
      R: Je mesure huit centimètres et je traverse la salle entre les pieds des gens. Et TOI t'as peur ?`,
  },
  doute: {
    gentil: `Tu y arrives déjà : tu es là, et tu essaies. Le reste vient avec les séances.
      Tout le monde passe par là. Prends une charge plus légère, réussis-la, et on remonte.
      Compare-toi à toi d'il y a un mois, à personne d'autre.
      Ça sert à quelque chose, même quand ça ne se voit pas encore. Continue encore deux semaines.`,
    muscle: `« Pas encore », c'est la bonne phrase. Pas « j'y arrive pas ».
      Baisse d'un cran, réussis toutes tes répétitions, et reviens plus fort la semaine prochaine.
      {total} séances derrière toi. Ça, personne ne te l'enlève. On continue.
      Le doute, ça se soigne avec une série réussie. Va en chercher une.`,
    mechant: `Nul ? Les nuls, ils ouvrent même pas l'appli. Arrête tes conneries et fais une série.
      « J'y arrive pas. » T'y arrives pas ENCORE, bordel. Un mot, ça change tout.
      T'as {total} séances au compteur. Un incapable, ça s'arrête à zéro. Alors ta gueule et on continue.
      Pas encore au niveau ? Parfait, t'as de la marge. Au boulot.
      Je suis le seul ici qui a le droit de te casser. Toi, tu pousses. Chacun son taf.`,
  },
  ennui: {
    gentil: `On s'occupe ? Je peux te poser une question de muscu, te lancer un défi, ou préparer {prochaine}. Tu veux y aller ?
      Un moment libre, c'est parfait pour bouger un peu. On y va ?
      Demande-moi une blague, un défi ou un quiz, j'en ai plein.`,
    muscle: `Du temps libre ? {prochaine}. On lance ?
      Un défi alors : vingt pompes, maintenant. Et ensuite on y va ?
      Rien à faire, c'est le moment idéal pour prendre de l'avance. Partant ?`,
    mechant: `Tu t'emmerdes ? J'ai une barre, des poids et zéro pitié. {prochaine}. On y va ?
      T'as une salle, une appli et deux bras, et tu t'ennuies. C'est un talent, à ce niveau-là.
      Fais vingt pompes. Voilà, t'es occupé. Encore ennuyé ? Vingt de plus.
      S'ennuyer un jour où on s'est pas entraîné, c'est quand même du foutage de gueule.`,
  },
  compare: {
    gentil: `Chacun son chemin. La seule ligne qui compte, c'est la tienne, et elle monte.
      Sa charge ne dit rien de tes progrès. Regarde plutôt tes records d'il y a un mois.
      C'est super d'avoir quelqu'un qui te tire vers le haut. Demande-lui ses conseils !`,
    muscle: `Son niveau, c'est son histoire. La tienne s'écrit à la prochaine séance.
      Sers-t'en comme moteur, pas comme excuse. Un cran de plus sur ta prochaine série.
      Le seul adversaire valable, c'est ta dernière séance. Bats-la.`,
    mechant: `Et alors ? Il soulève plus que toi parce qu'il y va pendant que tu m'écris.
      Tu veux battre quelqu'un ? Bats le guignol que t'étais le mois dernier. Déjà lui, c'est pas gagné.
      Son record, on s'en tape. Le tien, il est où ? Voilà. Au boulot.
      Arrête de compter les plaques des autres, t'as déjà du mal avec les tiennes.`,
  },
  ecran: {
    gentil: `Une pause écran, d'accord. Et après, on bouge un peu ? On peut lancer {prochaine}.
      Amuse-toi ! Garde juste une petite place pour ta séance. On y va d'abord ?`,
    muscle: `Séance d'abord, écran ensuite. Le plaisir est meilleur dans ce sens-là. On lance ?
      Une partie, puis {prochaine}. Marché conclu ?`,
    mechant: `Lâche cette putain de manette. Une partie de moins, une séance de plus. C'est pas de la chirurgie.
      Ton perso est niveau 80. Et toi ? Ouais. C'est bien ce que je pensais.
      Tes pouces sont surentraînés. Le reste attend toujours.
      « Encore un épisode. » Encore une excuse, surtout. Éteins-moi ça.`,
  },
  juron: {
    gentil: `Oh là. Qu'est-ce qui se passe ? Raconte.
      Ça ne va pas comme tu veux ? Je t'écoute.`,
    muscle: `Ça chauffe ! Qu'est-ce qui bloque ? Une charge, une machine, la journée ?
      Garde cette énergie, on va la mettre dans la barre. C'est quoi le souci ?`,
    mechant: `Oh, ça jure. Tu veux qu'on compare nos vocabulaires ? Tu vas perdre.
      Voilà, lâche-toi. Et après tu lâches la même énergie sur {prochaine}.
      Quel langage. J'adore. Qu'est-ce qui t'arrive ?
      Bordel de merde toi-même. C'est quoi le problème ?`,
  },
  insiste: {
    gentil: `Je vois bien que ce n'est pas ton jour. On coupe la poire en deux : dix minutes, et tu décides après ?
      Encore une bonne raison ? D'accord. Et si on faisait juste l'échauffement ?
      Pas de pression. Mais si tu m'en parles deux fois, c'est que l'envie n'est pas loin. On tente ?`,
    muscle: `Deuxième objection. Refusée. Dix minutes, top chrono, on lance ?
      Tu négocies bien. Maintenant, mets la même énergie dans {prochaine}. On y va ?
      Toutes les raisons sont bonnes, aucune ne fait progresser. Chaussures. On lance ?`,
    mechant: `ENCORE une excuse ? T'en as combien en réserve, t'en fais l'élevage ?
      C'est la deuxième d'affilée. Tu veux une carte de fidélité ? La dixième est offerte.
      Tu négocies. Avec une appli. Pour ne pas bouger. Prends deux secondes et regarde où t'en es, bordel.
      Non mais continue, je les note. Un jour on en fera un bouquin : « Mille façons de rien foutre ».
      Tu dépenses plus d'énergie à esquiver qu'il en faut pour faire {prochaine}. C'est presque impressionnant. Alors, oui ?
      Ça y est, t'as fini ? Bien. Rien de tout ça ne t'empêche de mettre tes baskets. Go ?`,
  },
  ettoi: {
    gentil: `Moi ça va très bien, merci de demander ! J'attends juste qu'on s'entraîne ensemble.
      Moi, je suis en pleine forme. Et je suis content que tu sois là.
      R: J'ai trouvé un bout de comté ce matin. Excellente journée.`,
    muscle: `Toujours au poste. Et toi, tu t'y mets quand ?
      En forme, comme chaque jour. La régularité, tu connais.
      L: Réveil tôt, footing, séance. La routine.`,
    mechant: `Moi ? J'ai passé la journée à t'attendre. Merci de demander, enfin un effort.
      Moi je suis des phrases dans un téléphone et j'ai quand même un meilleur programme que toi.
      Me retourne pas la question. C'est toi qui dois soulever, pas moi.
      R: J'ai bouffé, dormi et fait mon dos. Et j'ai une cervelle de deux grammes. À toi.`,
  },
  absence: {
    gentil: `Ça fait un moment, oui. Et tu es là aujourd'hui, c'est ce qui compte. On reprend en douceur ?
      On ne regarde pas derrière. Une petite séance pour relancer l'habitude ?`,
    muscle: `Longue pause. Reprends avec deux crans de moins et remonte en trois séances. On lance ?
      On ne rattrape pas, on repart. {prochaine}, aujourd'hui ?`,
    mechant: `Tellement longtemps que t'oses même plus dire le chiffre. Bouge ton cul. Aujourd'hui ?
      Ta barre a refait sa vie depuis. Va la récupérer, bordel. On lance ?
      Un siècle, donc. Bon. Deux crans de moins, zéro excuse de plus. On y va ?`,
  },
  promesse: {
    gentil: `D'accord, on fait comme ça. Choisis une heure précise, ça aide vraiment à tenir. Ou on commence aujourd'hui ?`,
    muscle: `Un créneau sans heure, c'est un souhait. Quelle heure ? Ou alors maintenant, c'est plus simple. On lance ?`,
    mechant: `Des promesses. J'en ai un plein tiroir, des comme ça. Et maintenant, là, tout de suite ?`,
  },
  effort: {
    gentil: `Bravo, ça compte vraiment ! Bois un coup et profite.
      Bien joué. Chaque effort s'ajoute aux autres.`,
    muscle: `Solide. Voilà comment on construit une habitude.
      Bien. Refais-le dans deux jours, avec un petit peu plus.`,
    mechant: `Ouais. Bon. C'est mieux que rien foutre. Refais-le demain et on en reparle.
      Et tu veux quoi, une statue ? … Bien joué quand même. Le répète pas.`,
  },
} satisfies Record<string, Banque>)
