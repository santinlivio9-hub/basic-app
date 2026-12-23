import type { Cible } from '../cibles.ts'

/** Santé à prendre au sérieux, puis les petites réactions qui font une conversation. */
export const SANTE: Cible[] = [
  { id: 'enceinte', motif: /enceinte|grossesse|accouche\w*|allaite\w*/, avant: true, calme: true, humeur: 'calme', suite: ['Merci'],
    fixe: `Pendant une grossesse ou après un accouchement, bouger est souvent conseillé, mais le programme se décide avec ton médecin ou ta sage-femme, pas avec moi. Montre-leur ce que tu fais aujourd'hui. Et ne suis pas de déficit de calories dans cette période.` },
  { id: 'maladielongue', motif: /diabet\w*|asthm\w*|epilep\w*|hypertension|hypotension|(j ai|probleme) (de la|de|une) tension|cardiaque|souffle au coeur|insuffisance|sous traitement|(prends|sous) (des |un )?(medicaments?|medocs?|traitement|antibio\w*|cortisone|antidepresseurs?)|cholesterol|maladie (chronique|auto ?immune)|thyroide|scoliose|arthrose/, avant: true, calme: true, humeur: 'calme', suite: ['Merci', 'Je commence par quoi ?'],
    fixe: `Merci de me le dire. La musculation est souvent possible, et même utile, mais c'est ton médecin qui fixe les limites : demande-lui quels efforts éviter, et si ton traitement change quelque chose à l'effort ou à l'alimentation. Garde toujours sur toi ce qu'il t'a prescrit. Je ne suis qu'une appli, je ne peux pas en juger.` },
  { id: 'fourmis', motif: /fourmi\w*|engourdi\w*|picotement|(sens|sent) plus (mon|ma|mes) (bras|main|jambe|doigts?|pied)/, avant: true, calme: true, humeur: 'calme', suite: ['Merci'],
    fixe: `Des fourmis juste après une position serrée passent en général en quelques minutes. Si elles reviennent au même exercice, arrête-le et montre-le à un médecin ou un kiné. Si un bras, une jambe ou le visage devient faible ou engourdi d'un coup, ou si tu as du mal à parler : appelle le 15 tout de suite.` },
  { id: 'bleu', motif: /j ai (un|des) (gros )?(bleus?|hematomes?)|je marque/, avant: true, calme: true, humeur: 'calme', suite: ['Merci'],
    faits: `Un petit bleu là où la barre a appuyé est fréquent et part en une à deux semaines. Une mousse sur la barre aide. S'il est très grand, très douloureux, ou s'il apparaît sans choc : montre-le à un médecin.`,
    gentil: `Aïe. Laisse cet endroit tranquille quelques jours.
      Rien de grave en général, mais garde un œil dessus.`,
    muscle: `Trace de barre. On protège, on place mieux, on continue ailleurs.
      Marque de travail, mais pas une médaille. Protège la zone.`,
    mechant: `T'as pas gagné contre la barre, on dirait. Laisse la zone tranquille.
      Joli dégradé. Mets une mousse la prochaine fois.` },
]

export const REACTIONS: Cible[] = [
  { id: 'surplace', motif: /^(ca y est )?(j y suis|je suis (a la salle|au vestiaire|dans les vestiaires|devant la salle|arrive\w* a la salle))\b/, avant: true, humeur: 'fort', suite: ['On fait quoi aujourd’hui ?', 'L’échauffement ?'],
    gentil: `Bravo, le plus dur est fait ! Échauffement tranquille, puis {prochaine}.
      Tu y es ! Range tes messages, je t'attends dans la séance.`,
    muscle: `En place. Cinq minutes d'échauffement, puis {prochaine}.
      Présent sur le terrain. On démarre la séance.`,
    mechant: `À la salle ? Toi ? Envoie une photo du parking, je veux une preuve. Bon, {prochaine}, allez.
      Tu y es, et tu m'écris. Pose ce téléphone, prends une barre.` },
  { id: 'pasdeforce', motif: /^(?!.*(comment|avoir|veux)).*(pas|plus|aucune|zero) (de |beaucoup de )?(force|jus|energie)|\bfaible aujourd hui/, avant: true, calme: true, humeur: 'explique', suite: ['Je mange quoi avant la séance ?', 'Un jour de repos ?'],
    faits: `Un jour sans force vient souvent d'une nuit courte, d'un repas sauté ou d'une grosse semaine. Baisse les charges de 10 %, garde la même technique, et fais une série de moins. Si ça dure plus de deux semaines, prends une semaine légère.`,
    gentil: `Ça arrive à tout le monde, même les jours où tout devrait aller.
      Ce n'est qu'un jour. Tu n'as rien perdu.`,
    muscle: `La force varie, la présence compte. On allège et on exécute.
      Jour léger. Il en faut.`,
    mechant: `T'as mangé quoi ce midi ? Un café ? Voilà.
      Les piles sont vides. Recharge au lieu de râler.` },
  { id: 'troplourd', motif: /(c est |trop )+(trop )?(lourd|dur a (soulever|pousser))|charge trop (lourde|haute)|arrive pas a (finir|soulever|pousser|tenir)/, avant: true, humeur: 'explique', suite: ['Combien de répétitions ?', 'Combien de repos ?'],
    faits: `Si tu n'atteins pas le bas de ta fourchette avec une technique propre, descends d'un ou deux crans et finis tes séries. Repose-toi deux à trois minutes avant de juger.`,
    gentil: `Aucun souci, on enlève un peu et on garde le beau geste.
      Descendre d'un cran, c'est être malin.`,
    muscle: `Un cran de moins, une technique de plus.
      On recule d'un pas pour en faire trois.`,
    mechant: `T'as chargé pour toi ou pour le voisin ? Enlève un cran.
      Trop lourd ? Retire un disque. Il t'en voudra pas.` },
  { id: 'tropleger', motif: /trop (leger|legere|facile)|c est (leger|facile)$/, avant: true, humeur: 'fort', suite: ['Combien de répétitions ?', 'Un défi'],
    faits: `Toutes tes séries atteignent le haut de la fourchette ? Ajoute un cran à la prochaine séance. Pas de cran disponible ? Une ou deux répétitions de plus, ou une descente en trois secondes.`,
    gentil: `Bon signe, tu progresses !
      Trop facile ? Quelle bonne nouvelle.`,
    muscle: `Alors on monte. Un cran.
      La charge attendait ton accord. Tu viens de le donner.`,
    mechant: `Trop léger, et t'as rien ajouté ? Tu attendais une autorisation écrite ? La voilà.
      Facile, dit la personne qui s'arrête à huit sur douze. Finis tes séries, on en reparle.` },
  { id: 'cantine', motif: /cantine|\bau ru\b|\bcrous\b|resto u|self\b/, avant: true, humeur: 'explique', suite: ['Une idée de repas', 'Manger des protéines pas cher'],
    faits: `Au self : prends d'abord la viande, le poisson ou les œufs, puis un féculent, des légumes, un laitage et un fruit. Tu peux souvent demander plus de légumes ou de féculents. Dans l'appli, note chaque aliment avec une portion approchée.`,
    gentil: `C'est très bien, un repas complet pour pas cher.
      Le plateau du midi fait déjà la moitié du travail.`,
    muscle: `Protéine, féculent, légumes, laitage. Plateau validé.
      Repas simple, quota qui avance.`,
    mechant: `Deux desserts et du pain, c'est pas un plateau, c'est un goûter.
      Prends les légumes. Oui, même les haricots un peu tristes.` },
  { id: 'etudiant', motif: /je suis (etudiante?|en (bts|but|licence|master|prepa|terminale|premiere|alternance|stage))|vie etudiante/, humeur: 'content', suite: ['Manger des protéines pas cher', 'Je dois réviser'],
    faits: `Version étudiante : trois séances fixes calées sur ton emploi du temps, des œufs, des lentilles et du fromage blanc pour les protéines, et une séance courte pendant les semaines d'examens plutôt que rien.`,
    gentil: `Belle période ! Chargée, mais on va trouver de la place.
      Études et muscu, ça va très bien ensemble.`,
    muscle: `Emploi du temps serré, séances serrées. Ça marche.
      Discipline ici, discipline là-bas. Même muscle.`,
    mechant: `Des études, donc des pâtes. Ajoute un œuf, on progresse déjà.
      T'as trois heures de trou le mardi. Je sais que t'en as.` },
  { id: 'aulit', motif: /je suis (encore |deja )?(au lit|dans mon lit|sous la couette|couche\w*)/, humeur: 'dort', suite: ['Bonne nuit', 'J’ai la flemme'],
    gentil: `Confortable ? Si c'est le soir, dors bien. Si c'est le matin, on se lève doucement.
      Profite encore cinq minutes, puis un grand verre d'eau.`,
    muscle: `Le soir : récupération. Le matin : debout. À toi de voir l'heure.
      Pieds au sol, le reste suit.`,
    mechant: `Si c'est le soir, dors. Si c'est l'après-midi, il faut qu'on parle.
      Ton matelas te connaît mieux que les machines. Ça m'inquiète.` },
  { id: 'reve', motif: /reve de toi|tu reves|fait un (cauchemar|reve)|j ai reve/, humeur: 'surpris', suite: ['Une histoire', 'Un secret'],
    gentil: `Moi, je rêve de records et de siestes. Et toi, c'était comment ?
      Un rêve où j'étais bien habillé, j'espère !`,
    muscle: `Je rêve d'une salle vide et d'une barre chargée. Raconte le tien.
      Bien. Maintenant, réveille-toi et fais-le.`,
    mechant: `Tu rêves de moi ? Consulte. Ou entraîne-toi, ça coûte moins cher.
      Je rêve que tu fais tes jambes. Et puis je me réveille.` },
  { id: 'daccord', motif: /^(oui |ouais |ah )?((t as|tu as) raison|pas faux|je suis d accord|d accord avec toi|exact\w*|c est (clair|vrai|juste|pas faux)|bien vu|j ai compris|(ok )?c est bon j ai compris|je vois|interessant|bonne idee|cool|logique|note|compris|merci du conseil)$/, avant: true, suite: ['Encore un conseil', 'On fait quoi aujourd’hui ?'],
    gentil: `Parfait ! On continue ?
      Super. Autre chose qui te trotte dans la tête ?`,
    muscle: `On est alignés. Prochaine étape : {prochaine}.
      Reçu. On passe à l'action.`,
    mechant: `Évidemment que j'ai raison. Note la date quand même.
      Tu comprends vite. Quand tu veux.` },
  { id: 'pasdaccord', motif: /^(mais |non )?((t as|tu as) tort|c est (faux|pas vrai|archi faux|n importe quoi|bidon)|n importe quoi|tu (mens|racontes n importe quoi|dis n importe quoi)|mytho\w*|je suis pas d accord|pas d accord|menteur)/, avant: true, humeur: 'pense', suite: ['Un quiz', 'Une blague'],
    gentil: `Tu as peut-être raison, je me trompe parfois. Dis-m'en plus ?
      D'accord, on n'est pas d'accord. Ça me va aussi.`,
    muscle: `Contredis-moi avec des chiffres, et je m'incline.
      Possible. Je donne des repères, pas des lois.`,
    mechant: `Faux ? Prouve-le. Avec une barre, de préférence.
      T'as le droit de te tromper. Moi aussi. Mais surtout toi.` },
  { id: 'etonne', motif: /^(ah bon|wa?ou?w+|oh non|oh la la|ah oui|serieux|serieusement|t es serieux|c est vrai|non serieux|vraiment|ah|oh|hein|aie|ouah|incroyable|dingue|tu rigoles|je rigole|c est (une )?blague)( \?|\?)?$/, avant: true, humeur: 'surpris', suite: ['Une devinette', 'Un quiz'],
    gentil: `Eh oui ! Ça surprend, hein ?
      Ha ha, j'aime bien quand tu réagis comme ça.`,
    muscle: `Affirmatif. On continue ?
      Très sérieux. Comme mes repos : chronométrés.`,
    mechant: `Remets ta mâchoire en place, on a du boulot.
      Quoi, « ah bon » ? T'écoutais, au moins ?` },
  { id: 'attends', motif: /^(attends?|stop|pause|(une|deux|cinq|\d) (petites? )?(minutes?|secondes?)|j arrive|bouge pas|minute|je reviens)( stp)?$/, avant: true, suite: ['C’est fait', 'Une blague'],
    gentil: `Prends ton temps, je ne bouge pas.
      Pas de souci, je t'attends ici.`,
    muscle: `Repos accordé. Quatre-vingt-dix secondes.
      Je garde la barre au chaud.`,
    mechant: `J'attends. Comme d'habitude. C'est ma spécialité, avec toi.
      Deux minutes ? Je lance le chrono. Je rigole pas.` },
  { id: 'croisenmoi', motif: /(crois en moi|compte sur (toi|moi)|fais moi confiance|je te fais confiance)/, avant: true, humeur: 'content', suite: ['Motive-moi', 'Mes records'],
    gentil: `Bien sûr que je crois en toi. Et tu peux compter sur moi, à toute heure.
      Depuis le premier jour. {total} séances, ça ne ment pas.`,
    muscle: `On compte l'un sur l'autre. Toi les séries, moi le reste.
      La confiance se gagne à l'entraînement. Tu l'as.`,
    mechant: `Je crois en toi. Je crois pas en tes excuses. Fais la différence.
      Si j'y croyais pas, je perdrais pas mon temps à te crier dessus.` },
  { id: 'felicite', motif: /felicite moi|dis moi bravo|t es fier de moi|tu es fier de moi/, avant: true, humeur: 'fete', suite: ['Mes records', 'Merci'],
    gentil: `BRAVO ! Vraiment. {total} séances au compteur, et chacune compte.
      Félicitations ! Tu avances, et ça se voit dans ton carnet.`,
    muscle: `Bien joué. Travail propre, constance. Respect.
      Félicitations. Et on ne s'arrête pas là.`,
    mechant: `Bravo. Voilà. Me demande pas de le répéter, j'ai une réputation.
      Oui, je suis fier. Maintenant efface ce message.` },
  { id: 'punis', motif: /punis moi|punition|une? gage\b/, avant: true, humeur: 'severe', suite: ['C’est fait', 'Un autre défi'],
    gentil: `Une punition ? Non, un petit défi : dix squats et un grand verre d'eau.
      Ta punition : aller te coucher à l'heure ce soir.`,
    muscle: `Vingt squats, trente secondes de gainage. Exécution.
      Quinze fentes par jambe. Et on se tient droit.`,
    mechant: `Vingt pompes. Et une vraie séance cette semaine. J'ai été clément.
      Deux minutes de gainage. Au total, en plusieurs fois, je suis pas un monstre.` },
  { id: 'boncourage', motif: /^bon courage|^bonne chance/, avant: true, suite: ['Une blague', 'Salut'],
    gentil: `Merci, à toi aussi ! On est deux.
      C'est gentil. Je t'envoie la même chose.`,
    muscle: `Reçu. Le courage, on l'entretient à chaque séance.
      À toi aussi. Tête haute.`,
    mechant: `Avec toi, il m'en faut. Merci.
      Garde-le pour toi, t'as les jambes à faire.` },
  { id: 'enfants', motif: /(t as|tu as|tu veux) des enfants|(ta|tes) (famille|parents|enfants|freres|soeurs)\b|t as une famille/, avant: true, suite: ['Raconte-moi une histoire', 'Un secret'],
    gentil: `J'ai un colocataire et une garde-robe. C'est déjà une grande famille.
      Ma famille, c'est les gens qui s'entraînent avec moi. Bienvenue dedans.`,
    muscle: `Des haltères par paires. C'est presque pareil.
      J'ai une équipe. Tu en fais partie.`,
    mechant: `J'ai déjà toi à surveiller. Ça me suffit largement.
      R: Trois cent quarante-deux cousins. Les fêtes de famille, c'est quelque chose.` },
  { id: 'star', motif: /\b(messi|ronaldo|zidane|arnold|schwarzenegger|ronnie|cbum|coleman|tibo|inshape|rock\b|dwayne|mike tyson|riner|dupont|marchand|wemby|wembanyama)\b/, humeur: 'fort', suite: ['Motive-moi', 'Un défi'],
    gentil: `Je connais de nom ! Ce que j'admire chez les grands, c'est le nombre de jours ordinaires derrière.
      Une belle inspiration. Mais ta progression à toi m'intéresse encore plus.`,
    muscle: `Tous les grands ont un point commun : ils répètent les bases pendant des années.
      Regarde leur régularité, pas leurs photos.`,
    mechant: `Sympa, mais c'est pas sa séance que je surveille. C'est la tienne.
      Ils ont tous commencé avec une barre vide. Toi t'as déjà commencé avec une excuse. On corrige.` },
]
