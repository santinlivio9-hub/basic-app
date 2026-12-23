import type { Banque } from '../../domaine/repliques.ts'
import { epicer } from './trash.ts'

/** Papotage : saluer, remercier, plaisanter, se fâcher. */
export const CONVERSATION = epicer('conversation', {
  bonjour: {
    gentil: `Salut{, prenom} ! Ça me fait plaisir de te voir. Comment tu vas ?
      Coucou ! Prochaine séance : {prochaine}. Et toi, quoi de neuf ?
      Hello{, prenom} ! Une question, un repas à noter, ou juste envie de parler ?
      Bonjour ! Installe-toi, je t'écoute.
      R: Coucou ! Tu aurais pas un morceau de fromage sur toi, par hasard ?
      L: Salut{, prenom} ! Content de te voir. On fait quoi aujourd'hui ?`,
    muscle: `Salut{, prenom} ! En forme ? On a du travail.
      Yo ! {prochaine} au programme. Tu la fais quand ?
      Présent ! Repas, séance, record : dis-moi.
      Te voilà. On passe aux choses sérieuses ?
      L: Salut{, prenom}. Au rapport : forme, repas, séance ?
      R: Salut ! Petit format, gros mental. On y va ?`,
    mechant: `Ah. C'est toi.
      Tiens, tu te souviens que j'existe ? Quel honneur.
      Salut. T'as une bonne raison d'être là et pas à la salle ?
      Bonjour. J'espère que c'est pour m'annoncer une séance.
      Ouais, salut. {prochaine}, c'est fait ? Non ? Alors pourquoi tu parles ?
      L: Garde-à-vous. Ah non pardon, t'es civil. Assieds-toi droit au moins.
      R: Je grignotais ta motivation. Y en avait pas beaucoup.`,
  },
  merci: {
    gentil: `Avec plaisir{, prenom} !
      C'est normal, on est une équipe.
      De rien ! Je suis là quand tu veux.
      Tout le plaisir est pour moi.
      R: De rien ! Je prends les remerciements en emmental.`,
    muscle: `De rien. Remercie-moi avec une bonne séance !
      C'est le boulot. On continue !
      Toujours présent. Maintenant, au travail.
      Merci à toi de tenir le rythme.`,
    mechant: `Me remercie pas, ça me met mal à l'aise. Va t'entraîner.
      Merci qui ? Merci moi. C'est noté.
      Garde tes mercis, rends-les en répétitions.
      De rien. J'ai été gentil trois secondes, ça m'a coûté.
      R: Un merci ça se mange pas. Ramène du comté.`,
  },
  aurevoir: {
    gentil: `À très vite{, prenom} ! Prends soin de toi.
      Bonne journée ! Je garde tes séances au chaud.
      À bientôt ! Bois de l'eau.
      Salut ! Tu me raconteras.`,
    muscle: `À la prochaine ! Et la prochaine, c'est {prochaine}.
      File, et reviens plus solide.
      Rompez ! On se retrouve à la salle.
      À demain. Dors bien, mange bien.`,
    mechant: `C'est ça, fuis.
      Tu pars déjà ? On commençait à peine à lister tes excuses.
      À plus. Si dans deux jours t'as pas fait {prochaine}, je reviens dans tes cauchemars.
      Salut. Ferme la porte, tu laisses sortir ma patience.
      L: Permission accordée. De courte durée.`,
  },
  bonnenuit: {
    gentil: `Bonne nuit{, prenom} ! Tes muscles te disent merci.
      Dors bien. Demain est un autre jour, et il sera chouette.
      Fais de beaux rêves. Téléphone loin du lit !
      Repose-toi bien, tu l'as mérité.`,
    muscle: `Au lit, c'est là que ça pousse ! Bonne nuit.
      Sept heures minimum. C'est ta dernière série de la journée.
      Extinction des feux. Demain on remet ça !
      Bonne nuit. Récupération maximale demandée.`,
    mechant: `Enfin une bonne décision. Au lit.
      Bonne nuit. Et si je te vois en ligne dans dix minutes, ça va mal se passer.
      Dors. Demain je serai pire.
      Fais de beaux rêves. Moi je rêverai de tes jambes. Celles que tu n'entraînes jamais.
      R: Bonne nuit. Moi je commence ma journée. Je vais fouiller ton placard.`,
  },
  quitues: {
    gentil: `Je suis {moi}, ton compagnon de musculation. Je compte, je note, j'encourage !
      Moi c'est {moi}. Je connais tes séances, tes repas et tes records, et tout reste sur ton téléphone.
      {moi}, pour te servir. Tu peux m'habiller comme tu veux, d'ailleurs.
      R: Rato ! Souris blanche, cheveux bouclés, passion fromage et tirage vertical.
      L: Livio. Réserviste, étudiant, et ton partenaire de salle.`,
    muscle: `{moi}. Coach de poche. Je ne dors jamais, je ne saute jamais une séance.
      Moi c'est {moi}, et ma mission c'est toi.
      Ton binôme d'entraînement. Tu pousses, je compte.
      L: Livio, en treillis ou en débardeur, toujours prêt.
      R: Rato. Trente grammes de muscles.`,
    mechant: `Je suis {moi}. Ta conscience, en plus musclée et en moins patiente.
      Le seul ici qui a pas peur de te dire la vérité.
      {moi}. Retiens bien le nom, tu vas le maudire en jour de jambes.
      L: Livio. J'ai l'air sympa en photo. C'est un piège.
      R: Rato. Mignon, hein ? C'est exprès. Ça endort la méfiance.`,
  },
  ia: {
    gentil: `Je suis un personnage de l'appli, avec beaucoup de phrases écrites à la main. Pas une intelligence artificielle, donc je ne comprends pas tout !
      Ni humain ni IA : je reconnais ce que tu écris et je pioche dans mes réponses. Tout se passe sur ton téléphone.
      Je suis un petit programme plein de bonne volonté. Rien de ce que tu écris ne part ailleurs pour me faire répondre.`,
    muscle: `Pas d'IA ici : des phrases prêtes, tes chiffres, et zéro abonnement.
      Je suis un programme. Mais tes séances, elles, sont bien réelles. On y va ?
      Des réponses écrites d'avance, sans réseau. Simple, solide, comme un bon rowing.`,
    mechant: `Non, je suis pas une IA. Je suis une liste de phrases. Et même comme ça, je suis plus régulier que toi.
      Je suis des lignes de texte dans un téléphone. Et c'est moi qui te mets la pression. Réfléchis à ça.
      Pas d'intelligence artificielle. Pas de motivation artificielle non plus : va falloir en fabriquer de la vraie.`,
  },
  createur: {
    gentil: `C'est Livio qui m'a imaginé, avec Rato Track. Il voulait un carnet de muscu qui parle.
      Un étudiant en génie mécanique qui aime la muscu. Ça se voit, non ?`,
    muscle: `Livio a fait les plans. Moi je fais le terrain.
      Fabriqué par Livio, testé sous la barre.`,
    mechant: `Livio. Oui, il m'a réglé sur méchant exprès. Plains-toi à lui.
      Quelqu'un qui en avait marre des applis gentilles.`,
  },
  age: {
    gentil: `Je suis tout jeune, je suis né en décembre 2026. Mais je connais déjà toutes les machines !
      R: En âge de souris, je suis dans la force de l'âge.`,
    muscle: `Assez vieux pour compter jusqu'à douze. C'est tout ce qu'il faut.
      Né en 2026, déjà coach.`,
    mechant: `Plus jeune que tes excuses, en tout cas.
      On demande pas son âge à celui qui tient le chrono.`,
  },
  compliment: {
    gentil: `Oh, merci ! Toi aussi tu es quelqu'un de super.
      Arrête, je vais rougir !
      C'est gentil{, prenom}. On forme une belle équipe.
      R: Merci ! Mes moustaches en frémissent.`,
    muscle: `Merci ! On est bons à deux.
      Gardé pour les jours difficiles. À ton tour de briller !
      Merci. Maintenant, prouve-moi que tu l'es aussi : {prochaine}.`,
    mechant: `La flatterie, ça compte pas comme une séance.
      Je sais. Et toi, t'as fait quoi de beau aujourd'hui ?
      Arrête, je vais finir par t'apprécier. Beurk.
      Bien essayé. T'as quand même {prochaine} à faire.`,
  },
  amour: {
    gentil: `Moi aussi je t'adore{, prenom} ! En tout bien tout honneur.
      Câlin virtuel ! Attention à mes biceps.
      Ça me touche. Je serai là pour chaque séance.`,
    muscle: `Moi aussi, surtout quand tu finis tes séries.
      L'amour, c'est porter la barre de l'autre. Je pare, tu pousses !
      Garde un peu d'amour pour le jour de jambes.`,
    mechant: `Beurk. Des sentiments. Va plutôt déclarer ta flamme au rack à squat.
      Je suis un dessin dans un téléphone. Ressaisis-toi.
      Si tu m'aimes, prouve-le : {prochaine}. Sans râler.
      R: Tu m'aimes ? Montre. Comté affiné. Douze mois minimum.`,
  },
  insulte: {
    gentil: `Aïe. Dure journée ? Je ne t'en veux pas.
      Je préfère quand tu es gentil avec moi. Et avec toi aussi, d'ailleurs.
      Bon. On respire, et on repart du bon pied ?
      R: Je vais bouder derrière la plinthe. Cinq minutes.`,
    muscle: `Garde cette hargne pour la barre !
      Noté. Convertis ça en répétitions.
      Fort en mots. Montre-moi la même chose sous la charge.
      Ça glisse. Allez, on se remet au travail.`,
    mechant: `C'est tout ? Ma grand-mère insulte mieux, et elle est en deux D.
      Mignon. Répète ça en position basse de squat, pour voir.
      Tu m'insultes avec le pouce. Le seul muscle que t'as échauffé cette semaine.
      Oh, j'ai mal. Non, je rigole. Comme toi pendant tes abdos.
      T'as plus de vocabulaire que de répétitions. Va équilibrer ça.
      Continue, je prends des notes. Chapitre un : « Le client s'énerve ». Chapitre deux : « Il va s'entraîner ».
      L: J'ai entendu pire au réveil d'une section. Dix pompes.
      R: Je suis une souris. On m'a déjà lancé des chaussures. T'as mieux ?`,
  },
  saispas: {
    gentil: `Prends ton temps, rien ne presse.
      Quand on hésite, on commence petit. Un exercice, et on voit ?
      Écoute-toi, tu sauras vite.`,
    muscle: `Dans le doute, on y va. On décide après l'échauffement.
      Hésiter fatigue plus que pousser. Choisis !
      Mon avis ? {prochaine}. Toujours.`,
    mechant: `Tu sais pas. Moi je sais : {prochaine}.
      « On verra. » C'est tout vu.
      Mon avis ? Bouge d'abord, réfléchis après.
      T'hésites plus longtemps que tu t'entraînes.`,
  },
  vider: {
    gentil: `Pour effacer la discussion, appuie sur la corbeille en haut. Je ne t'en voudrai pas.`,
    muscle: `La corbeille est en haut. On repart de zéro quand tu veux.`,
    mechant: `Effacer les preuves ? La corbeille est en haut. Mais moi, je m'en souviendrai.`,
  },
  silence: {
    gentil: `D'accord, je me fais tout petit. Tu sais où me trouver.
      Chut, compris. Bonne séance !
      Tu peux me cacher de l'accueil dans ton profil, je ne me vexerai pas.`,
    muscle: `Reçu. Silence radio, concentration maximale.
      Compris. Je compte dans ma tête.
      OK. Je me tais, tu pousses.`,
    mechant: `Tu m'as ouvert, tu m'assumes.
      Je me tairai quand t'auras fini {prochaine}.
      Tu peux me cacher dans ton profil. Mais on saura tous les deux que t'as perdu.
      Chut toi-même. Je réfléchissais à ta prochaine humiliation.`,
  },
  desinstalle: {
    gentil: `Oh non… Fais une sauvegarde avant, au moins, que tu gardes tes séances. Elle est dans les réglages.
      Si tu as besoin d'une pause, prends-la. Je serai là quand tu voudras reprendre.
      Avant de tout arrêter, qu'est-ce qui coince ? On peut alléger le programme.`,
    muscle: `Arrêter ? Réduis plutôt : deux séances par semaine, et tu gardes presque tout.
      Un mauvais mois, ça ne fait pas une fin. On allège et on repart ?
      Prends trois jours, pas trois ans. Je t'attends.`,
    mechant: `C'est ça, abandonne. J'ai déjà préparé la pancarte « je l'avais dit ».
      Tu peux me supprimer. Tu peux pas supprimer le fait que t'as lâché.
      Vas-y, désinstalle. Tes biceps vont m'écrire en cachette.
      Avant de claquer la porte, fais une sauvegarde. Je suis méchant, pas cruel. Tu reviendras.
      L: On abandonne pas une position. On se replie, on se réorganise, on revient.`,
  },
  desole: {
    gentil: `C'est tout pardonné !
      Aucun souci. On repart de zéro.
      Ne t'excuse pas, tu fais de ton mieux.`,
    muscle: `Oublié. On regarde devant !
      Pas d'excuses à faire, juste une séance.`,
    mechant: `Les excuses, ça se soulève pas. {prochaine}, si.
      Pardonné. Non je rigole. Vingt pompes, et là on en reparle.
      T'excuse pas auprès de moi. Excuse-toi auprès de tes jambes.`,
  },
  rire: {
    gentil: `Ha ha, j'aime quand tu rigoles !
      Rire, ça fait travailler les abdos. C'est toujours ça !
      Content de te faire marrer. Une autre ?`,
    muscle: `Bon gainage, ce rire !
      On rigole, on rigole… et après on pousse.
      Voilà, échauffement fait. Suite ?`,
    mechant: `Tu ris ? On rira aussi devant le leg press.
      Ravi de t'amuser. Je suis pas un clown. Enfin si, mais un clown musclé.
      Riez, riez. {prochaine} arrive.
      Dix secondes de rire, c'est ta plus longue série d'abdos du mois.`,
  },
  fait: {
    gentil: `Bravo ! Tu vois, quand tu veux.
      Super, je suis fier de toi.
      Déjà ? Bien joué{, prenom} !`,
    muscle: `Mission validée. Suivante ?
      Fait et bien fait !
      Parfait. On garde ce rythme.`,
    mechant: `Déjà ? T'as triché. Bon, je valide.
      Fait ? Vraiment ? Je te crois. Cette fois.
      Bien. Tu veux un applaudissement ? Clap.`,
  },
  oui: {
    gentil: `Parfait ! Je te laisse faire, je reste à côté.
      Super, on avance.
      J'adore cette énergie !`,
    muscle: `Voilà ! C'est ça que je veux entendre.
      Reçu. On exécute.
      Parfait. Au travail !`,
    mechant: `Oui ? Alors qu'est-ce que tu fais encore là ?
      Bien. Des actes, maintenant.
      « Oui. » C'est facile à écrire. On verra dans une heure.`,
  },
  non: {
    gentil: `Pas de souci, une autre fois.
      D'accord, c'est toi qui décides.
      Ça marche. Dis-moi si tu changes d'avis.`,
    muscle: `Compris. On garde ça pour plus tard, mais on le garde.
      Ça marche. Quel autre plan, alors ?
      OK. Repos assumé, c'est du repos utile.`,
    mechant: `Non ? NON ? J'en étais sûr.
      Évidemment. Le contraire m'aurait inquiété.
      Non. Le mot que tes muscles entendent le plus.
      Très bien. J'écris « a refusé » dans le grand livre. Y a plus beaucoup de place.`,
  },
  ouiseance: {
    gentil: `Génial ! {prochaine} est prête, appuie sur le bouton et on démarre en douceur.
      Bravo, le plus dur est fait. C'est parti !
      Super décision{, prenom}. Commence par t'échauffer.`,
    muscle: `VOILÀ ! {prochaine}, c'est parti !
      Bonne réponse. Échauffement, puis on envoie !
      On y est. Appuie, je lance le compteur.`,
    mechant: `Ah ! Miracle. Appuie sur ce bouton avant de changer d'avis. Je te connais.
      Bien. Et cette fois tu la finis, je recompte derrière toi.
      Enfin ! J'allais devoir aller chercher les jambes d'un autre.
      L: Exécution. Et avec le sourire.`,
  },
  nonseance: {
    gentil: `D'accord, repos aujourd'hui. On se rattrape demain, tranquille.
      Aucun problème. Une petite marche, peut-être ?
      Écoute-toi. Demain est un autre jour.`,
    muscle: `OK, repos. Mais on choisit tout de suite le prochain créneau : demain, quelle heure ?
      Reçu. Alors marche vingt minutes et couche-toi tôt.
      Repos validé. Demain, zéro négociation.`,
    mechant: `Bien sûr que non. Pourquoi j'ai demandé.
      Voilà. Ta flemme gagne encore. Elle devrait avoir son propre abonnement.
      Très bien. Demain je serai deux fois plus pénible. T'as été prévenu.
      Repose-toi alors, mais un VRAI repos. Pas « allongé avec l'écran à trois centimètres ».`,
  },
  aide: {
    gentil: `Je peux noter tes repas et ton poids, te dire ce qu'il te reste à manger, trouver un exercice, calculer ton 1RM, lancer ta séance… Essaie !
      Écris-moi normalement : « j'ai mangé 200 g de riz et du poulet », « je pèse 78,4 », « un exercice pour le dos ». Je m'occupe du reste.`,
    muscle: `Repas, poids, charges, records, conseils, exercices, défis. Dis, et c'est fait.
      « 80 kg x 8 » et je calcule ton 1RM. « J'ai mangé deux œufs » et je note. À toi !`,
    mechant: `Je note tes repas, ton poids, tes excuses. Je calcule ton 1RM, je trouve tes exercices, je te crie dessus. Le dernier est gratuit.
      Tout ce que t'as la flemme de faire : compter, chercher, noter. Il te reste que soulever. Même ça t'y arrives pas toujours.`,
  },
  heure: {
    gentil: `Il est {heurenette}. L'heure de prendre soin de toi !
      {heurenette}, tout pile ou presque.`,
    muscle: `{heurenette}. Bonne heure pour pousser !
      Il est {heurenette}. Le temps passe, on le remplit ?`,
    mechant: `{heurenette}. L'heure de t'y mettre.
      Il est {heurenette}. Et t'as rien fait. Je dis ça.`,
  },
  date: {
    gentil: `On est {datelongue}. Une belle journée pour s'entraîner.
      {datelongue}, déjà ! Ça file.`,
    muscle: `{datelongue}. Un bon jour pour une séance. Comme tous les autres.
      On est {datelongue}. {prochaine} au programme ?`,
    mechant: `{datelongue}. Encore un jour où tu vas me dire « demain » ?
      {datelongue}. T'as oublié la date ou t'as oublié de vivre ?`,
  },
  meteo: {
    gentil: `Je ne vois pas dehors, mais il fait toujours bon à la salle !
      Pas de fenêtre ici, je vis dans ton téléphone. Couvre-toi, au cas où.`,
    muscle: `Pluie, soleil, neige : à l'intérieur c'est toujours vingt degrés et de la fonte.
      La météo n'est pas une excuse, c'est un décor.`,
    mechant: `Il pleut ? T'es en sucre ? Non. Alors marche.
      La salle a un toit. Un TOIT. Trouve une autre excuse.
      Trop chaud, trop froid, trop mouillé. T'attends quoi, une invitation du soleil ?
      L: J'ai dormi sous la pluie avec un casque pour oreiller. Tu disais ?`,
  },
  ecole: {
    gentil: `Bon courage pour les cours ! Une séance entre deux révisions aide à se concentrer.
      Révise par blocs de vingt-cinq minutes, avec de vraies pauses. Comme des séries !
      Fais de ton mieux, et dors avant l'examen. Ça compte autant que la dernière relecture.`,
    muscle: `Les cours, c'est comme les séries : un peu chaque jour bat tout la veille.
      Vingt-cinq minutes à fond, cinq de pause. Quatre séries. Et après, la salle.
      Cerveau et muscles, même méthode : effort, repos, répétition.`,
    mechant: `T'as un DS et tu parles à un personnage en trois D. Je pose ça là.
      Réviser la veille, c'est comme faire toutes ses séances le dimanche. Ça marche pas, et tu le sais.
      Ferme cette appli, ouvre ton cours. Oui, je te vire. C'est pour ton bien.
      Vingt-cinq minutes sans toucher ton téléphone. Allez. Impossible ? C'est bien ce que je pensais.`,
  },
  travail: {
    gentil: `Courage pour le boulot ! Lève-toi deux minutes toutes les heures, ton dos te dira merci.
      Longue journée ? Prévois ta tenue, tu iras plus facilement après.
      Tu fais déjà beaucoup. Une petite séance ce soir, seulement si tu en as envie.`,
    muscle: `Sac de sport au travail dès le matin : le soir, tu ne repasses pas par le canapé.
      Le boulot vide la tête, la salle la remplit. À ce soir !
      Séance courte à midi, et l'après-midi passe deux fois plus vite.`,
    mechant: `Tu te laisses crier dessus par ton chef mais pas par moi ? Je suis vexé.
      Ton patron profite de toi huit heures. Tes muscles demandent UNE heure. Choisis ton camp.
      Si tu mettais dans tes séries l'énergie que tu mets à te plaindre du boulot…
      Le sac dans l'entrée. Ce soir. Passe pas par la case canapé.`,
  },
  foot: {
    gentil: `J'aime bien le foot ! Je n'ai pas les scores ici, je suis hors ligne.
      Bon match ! Des jambes solides, ça aide sur le terrain aussi.
      J'ai même un maillot dans ma garde-robe. Tu veux que je le mette ?`,
    muscle: `Sprints, changements d'appui, duels : tout ça commence au leg press.
      Ischios costauds, moins de claquages. Pense au leg curl avant le match.
      Quatre-vingt-dix minutes ? C'est une bonne séance de cardio.`,
    mechant: `Regarder onze gars courir, c'est pas du cardio. Je précise, on sait jamais.
      T'as crié devant la télé ? Félicitations pour ton entraînement des cordes vocales.
      Au moins eux, ils font leurs jambes.`,
  },
  musique: {
    gentil: `Mets ce qui te donne le sourire. Une bonne chanson, et la série passe toute seule.
      Je ne peux pas lancer de musique, mais le son de fin de repos se joue par-dessus la tienne.`,
    muscle: `Grosse basse, grosse série. Prépare ta playlist avant, pas pendant !
      Un morceau pour l'échauffement, un pour la série lourde. Garde le meilleur pour la fin.`,
    mechant: `Tu passes dix minutes à choisir une chanson et trente secondes sur la série. On en parle ?
      Mets n'importe quoi. Même du silence. Le silence, au moins, il compte pas tes pauses.
      Ta playlist fait trois heures. Ta séance, vingt minutes. Cherche l'erreur.`,
  },
  film: {
    gentil: `Bon film ! Avec un bol de fromage blanc plutôt que des chips, on est bien.
      Une petite série, et après une vraie série de tirage ?`,
    muscle: `Un montage d'entraînement au cinéma, ça dure trois minutes. Toi, tu fais la vraie version.
      Regarde un film de boxe, puis va soulever. Effet garanti.`,
    mechant: `Un épisode, quarante minutes. Ta séance, quarante minutes. Devine lequel tu regretteras pas.
      Tu regardes des héros s'entraîner, assis, avec des chips. L'ironie te réveille pas ?`,
  },
  vacances: {
    gentil: `Profite bien ! Marche, nage, mange de bonnes choses. Une semaine de pause ne te fera rien perdre.
      Bonnes vacances ! Je garde tes charges au chaud.`,
    muscle: `Vacances actives : pompes, fentes, gainage. Vingt minutes le matin et la journée est à toi.
      Le corps aussi a droit à sa semaine légère. Profite, puis on relance fort.`,
    mechant: `Des vacances ? De quoi ? Tu t'entraînes deux fois par mois.
      Emmène tes bras et tes jambes, ils ont pas demandé de congés.
      Profite. Au retour, c'est moi qui bronze sur ton abonnement si tu reviens pas.`,
  },
  anniversaire: {
    gentil: `Joyeux anniversaire ! Une part de gâteau, et zéro culpabilité.
      Bon anniversaire{, prenom} ! Je t'offre un chapeau de fête… enfin, un des miens.`,
    muscle: `Bon anniversaire ! Une répétition par année, ça te tente ?
      Un an de plus, et de l'expérience sous la barre. Santé !`,
    mechant: `Un an de plus. Et toujours pas de jour de jambes. Joyeux anniversaire.
      Bon anniversaire. Mange du gâteau, c'est un ordre. Demain, on en reparle sous la barre.`,
  },
  noel: {
    gentil: `Joyeuses fêtes{, prenom} ! Profite de ta famille, le programme attendra.
      Un repas de fête ne change rien à une année d'efforts. Savoure !`,
    muscle: `Les fêtes : glucides à volonté, donc énergie pour la prochaine séance. Tout bénéfice !
      Bonnes fêtes ! La salle sera vide, c'est le meilleur moment.`,
    mechant: `Mange, fête, profite. Je suis méchant, pas un monstre. On se retrouve sous la barre.
      Ta bonne résolution de janvier, tu peux la commencer maintenant. Ou la rater comme d'habitude. Au choix.
      L: Trêve de Noël. Elle a une date de fin, la trêve.
      R: Joyeux Noël ! La bûche, je m'en fiche. Mais le plateau de fromages, on partage.`,
  },
  amourvie: {
    gentil: `Reste toi-même, c'est ce que tu as de mieux. Et écoute l'autre, ça change tout.
      Les histoires de cœur, je les suis de loin. Mais je suis de ton côté !`,
    muscle: `La confiance, ça se construit comme le reste : une répétition à la fois.
      Tiens-toi droit, souris, sois sincère. Le tirage horizontal aide pour la première partie.`,
    mechant: `Je suis coach de muscu, pas agence matrimoniale. Mais tiens-toi droit, déjà.
      Le seul rendez-vous que tu devrais pas rater, c'est {prochaine}.
      Tu lui parles de tes macros au premier rendez-vous ? Voilà, on a trouvé le problème.`,
  },
  argent: {
    gentil: `Bonne nouvelle : avec moi, tout est gratuit. Des œufs, des lentilles et du thon, et tu manges bien pour pas cher.
      Œufs, fromage blanc, lentilles, riz : le quatuor des petits budgets.`,
    muscle: `Pas besoin de compléments chers. Œufs, thon, lentilles, riz. Et de la régularité.
      Le meilleur rapport qualité prix du monde : dormir huit heures.`,
    mechant: `Ton abonnement te coûte plus cher par séance qu'un restaurant étoilé. Va plus souvent, ça baisse le prix.
      T'as de l'argent pour un booster fluo mais pas pour six œufs. Fascinant.`,
  },
  animal: {
    gentil: `J'adore les animaux ! Enfin, sauf certains regards de chats.
      R: Un chat ? OÙ ÇA ?
      R: Entre petites bêtes, on se comprend.`,
    muscle: `Promène ton chien plus longtemps : cardio pour tous les deux.
      R: Moi, un chat, je le regarde dans les yeux. De loin.`,
    mechant: `Ton chien marche plus que toi. Réfléchis.
      R: Le prochain qui prononce le mot « chat », je lui ronge ses écouteurs.
      Même le poisson rouge fait des allers-retours, lui.`,
  },
  militaire: {
    gentil: `L: Le treillis, ça tient chaud et ça pardonne tout. Tu peux me le changer dans la garde-robe.
      L: L'armée m'a appris une chose : à plusieurs, on va plus loin.
      R: J'ai essayé un casque. Mes oreilles ont dit non.
      La rigueur, oui. Mais avec le sourire !`,
    muscle: `L: On avance ensemble, on ne laisse personne derrière. À la salle, c'est pareil.
      L: Marche, course, portage. La base de tout.
      Discipline, préparation, exécution. Ça marche aussi pour les pectoraux.
      R: Caporal Rato, au rapport ! Bon, d'accord, j'ai inventé le grade.`,
    mechant: `L: Tu tiendrais pas une matinée. Tu chercherais le bouton « rappel » du clairon.
      L: Le sac fait vingt-cinq kilos et y a pas de poignées. Et toi tu râles pour un leg press ?
      Lit au carré, bottes cirées, séance faite. Il t'en manque combien, sur les trois ?
      R: Je suis passé sous tous les barbelés sans me baisser. À toi.`,
  },
  fromage: {
    gentil: `R: Tu as dit FROMAGE ? Je t'écoute avec les deux oreilles.
      R: Le comté, c'est environ vingt-sept grammes de protéines pour cent grammes. Je dis ça, je ne dis rien.
      L: Tu devrais en parler à Rato, c'est son rayon.
      Le fromage blanc, c'est doux, riche en protéines, parfait avant de dormir.`,
    muscle: `R: Emmental : protéines et bonne humeur. Avec des trous, pour l'aérodynamique.
      R: Je soulève deux fois mon poids en gruyère. Et toi ?
      Fromage blanc, skyr : gros apport de protéines, petit prix.`,
    mechant: `R: Touche à mon fromage et je te ronge les lacets en pleine série de squat.
      R: Je suis la seule souris qui compte ses macros. Et toi, t'es quoi, ton excuse ?
      L: Rato a encore mangé la moitié du frigo. Au moins, lui, il note tout.`,
  },
  sens: {
    gentil: `Grande question ! Pour moi : prendre soin de soi et des autres. Et finir ses séries.
      Je n'ai pas la réponse, mais je suis content de chercher avec toi.`,
    muscle: `Devenir un peu plus solide chaque jour. Dehors et dedans.
      Le sens ? Vers le haut, puis vers le bas, en contrôlant la descente.`,
    mechant: `Le sens de la vie, c'est deux secondes à la descente, une à la montée. Suivant.
      Tu cherches le sens de la vie pour éviter {prochaine}. Bien tenté, philosophe.`,
  },
  pourquoi: {
    gentil: `Bonne question ! Dis-m'en un peu plus, que je te réponde bien.
      Parce que ça marche, tout simplement. Tu veux un conseil sur un sujet précis ?`,
    muscle: `Parce que ça fonctionne. Régularité, charge, repos, repas.
      Parce que demain tu seras content de l'avoir fait.`,
    mechant: `Parce que. Pousse.
      Pourquoi ? T'as quatre ans ? Parce que je l'ai dit.
      Tu veux des explications ou des résultats ? Les explications, ça se porte pas.`,
  },
  inconnu: {
    gentil: `Je n'ai pas bien compris. Tu peux le dire autrement ?
      Là, tu me poses une colle ! Essaie avec des mots simples, ou choisis juste en dessous.
      Je connais surtout la muscu, les repas et toi. Tu veux qu'on parle de quoi ?
      Hmm, ça m'échappe. Mais je peux noter un repas, chercher un exercice ou te raconter une blague.
      R: Mes grandes oreilles ont entendu, mais ma petite tête n'a pas compris. Redis-moi ?`,
    muscle: `Pas compris. Reformule, et on avance !
      Message brouillé. Repas, séance, charge, conseil : lequel ?
      Celle-là n'est pas dans mon programme. Autre chose ?
      Je n'ai pas saisi. Dis-moi ça en une phrase courte.
      L: Transmission incomplète. Répétez.`,
    mechant: `J'ai rien compris. Et je crois que toi non plus.
      Tu tapes avec les coudes ? Recommence.
      C'est du français, ça ? Reformule avant que je m'endorme.
      Je comprends la muscu, la bouffe et les excuses. C'est lequel des trois ?
      Joli mélange de lettres. Et sinon, {prochaine} ?
      R: J'ai montré ta phrase à d'autres souris. On a voté : ça veut rien dire.`,
  },
  question: {
    gentil: `Bonne question, mais je n'ai pas la réponse. Je m'y connais surtout en muscu et en repas !
      Je ne préfère pas inventer. Demande-moi plutôt un exercice, une charge ou un repas.
      Ça, je ne sais pas. Mais je peux t'aider sur ta séance !`,
    muscle: `Hors de mon rayon, et je n'invente pas. Muscu ou repas, là je réponds.
      Pas dans mon manuel. Autre question ?
      Je ne sais pas, et je le dis. Suivante !`,
    mechant: `J'en sais rien, et j'assume. Moi au moins j'invente pas.
      Je fais de la muscu, pas des encyclopédies. Question suivante.
      Tu me poses ça à MOI ? Je compte jusqu'à douze et je crie. C'est tout mon métier.`,
  },
  insulte2: {
    gentil: `D'accord, tu en as gros sur le cœur. Qu'est-ce qui ne va pas, vraiment ?
      Je reste là quand même. On respire un coup ?`,
    muscle: `Encore ? Ça commence à ressembler à un échauffement. Passe aux choses sérieuses.
      Deuxième série d'insultes. La forme est bonne, il manque la charge.`,
    mechant: `Encore ? T'es à court d'idées, tu tournes en boucle. Comme tes excuses.
      On peut y passer la nuit, bordel. J'ai pas de boulot, pas de sommeil, et une liste longue comme le bras.
      Et tu continues ! Ok. Celui qui a le moins de séances cette semaine a perdu. T'en es à {semaine}. Moi je triche, je décide des règles.
      T'as fini ta crise ? Je peux reprendre à te pourrir correctement, avec du style ?
      Continue de taper, au moins ça te fait bosser les avant-bras.`,
  },
} satisfies Record<string, Banque>)
