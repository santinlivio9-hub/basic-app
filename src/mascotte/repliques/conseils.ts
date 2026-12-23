import type { Banque } from '../../domaine/repliques.ts'
import { epicer } from './trash.ts'

/** Un conseil = une phrase selon le ton, puis un fait qui ne change pas d'un ton à l'autre. Sources : docs/conseils-sources.md. */
export type Conseil = Banque & { faits: string }

export const CONSEILS_DITS = epicer('conseils', {
  combienseances: {
    faits: `Repère : 2 à 4 séances par semaine, avec chaque muscle travaillé deux fois. Trois séances régulières valent mieux que cinq une semaine sur deux.
      Deux séances complètes suffisent pour progresser. À partir de quatre, sépare haut et bas du corps.`,
    gentil: `Choisis un nombre que tu tiendras même les semaines chargées.
      Tu fais {semaine} cette semaine. Le bon chiffre, c'est celui qui te va.
      Pas besoin d'y vivre, promis.
      On construit une habitude, pas une punition.`,
    muscle: `La régularité bat l'intensité. Toujours.
      Ton compteur : {semaine} cette semaine. On vise la constance.
      Fixe tes jours, et protège-les.
      Moins mais tout le temps. C'est ça, la recette.`,
    mechant: `Plus que ce que tu fais. Voilà. {semaine} cette semaine, sérieusement ?
      Tu veux le minimum légal, c'est ça ?
      Une de plus que ta flemme n'en autorise.
      Assez pour que les gens de l'accueil connaissent ton visage.`,
  },
  combienseries: {
    faits: `Repère : 10 séries par muscle et par semaine, échauffement non compté. Débute à 6 ou 8, monte doucement si tu récupères bien.
      Trois à quatre séries par exercice, et environ dix par muscle sur la semaine. Au-delà, le gain existe mais devient plus petit.`,
    gentil: `La qualité d'abord, le nombre ensuite.
      Commence petit, tu ajouteras quand ce sera facile.
      Tu peux répartir sur deux séances, c'est plus confortable.
      Mieux vaut trois belles séries que six brouillonnes.`,
    muscle: `Des séries dures, bien faites, comptées.
      On note, on additionne, on progresse.
      Le volume se construit semaine après semaine.
      Répartis-les sur deux jours : tu pousseras plus fort.`,
    mechant: `Des VRAIES séries. Celles où tu fais une grimace, pas celles où tu regardes ton téléphone.
      Une série où tu pouvais en faire dix de plus, ça s'appelle un échauffement.
      Compte-les. Sur tes doigts si besoin.
      Et non, celles que t'as faites « dans ta tête » comptent pas.`,
  },
  combienreps: {
    faits: `Repère : 6 à 12 répétitions sur les gros exercices, 10 à 15 sur les petits. L'important est de finir à 1 à 3 répétitions de l'échec.
      Pour la force : 3 à 6. Pour le volume : tout marche de 6 à 20 si la fin de série est dure.`,
    gentil: `Choisis une fourchette où ta technique reste belle.
      Chaque exercice de l'appli a déjà sa fourchette, tu peux la régler.
      Garde un peu de réserve, surtout au début.
      Quand le haut de la fourchette devient facile, on monte la charge.`,
    muscle: `Haut de la fourchette atteint sur toutes les séries ? On ajoute un cran.
      Les dernières répétitions sont celles qui comptent.
      Contrôle la descente, explose à la montée.
      Fourchette fixe, charge qui grimpe. Simple.`,
    mechant: `Jusqu'à ce que ça devienne désagréable. Puis deux de plus.
      Si tu comptes jusqu'à douze en souriant, c'est trop léger.
      Dix. Des entières. Pas des quarts de mouvement déguisés.
      Une demi-répétition, c'est zéro répétition. J'ai fait les maths.`,
  },
  reposserie: {
    faits: `Repère : 2 à 3 minutes sur les gros exercices, 1 à 1 min 30 sur les petits. Un repos plus long aide à garder tes charges.
      Trop court, tu perds des répétitions à la série suivante. Compte 2 minutes au moins dès que c'est lourd. L'appli lance le chrono toute seule.`,
    gentil: `Prends le temps de retrouver ton souffle.
      Tu n'es pas en retard, respire.
      Profites-en pour boire une gorgée.
      Si tu te sens prêt avant la fin, c'est bon aussi.`,
    muscle: `Assez pour repousser fort, pas assez pour refroidir.
      Le chrono décide, pas l'humeur.
      Respire, visualise, et tu y retournes.
      Récupère vraiment : la série suivante en dépend.`,
    mechant: `Deux minutes. Pas deux minutes plus trois vidéos.
      Le repos, c'est pas les vacances. Regarde le chrono, pas ton écran.
      T'as le temps de souffler, pas de raconter ta vie au voisin.
      Repos fini. Oui, déjà. Lève-toi.`,
  },
  creatine: {
    faits: `La créatine monohydrate est l'un des compléments les mieux étudiés : 3 à 5 g par jour, tous les jours, à n'importe quelle heure. En cas de maladie des reins, de traitement ou avant 18 ans, vois d'abord avec un médecin.`,
    gentil: `C'est un petit plus, pas une obligation.
      Tu peux très bien progresser sans.
      D'abord dormir et bien manger, ensuite on en parle.
      La plus simple et la moins chère suffit.`,
    muscle: `Utile, simple, pas magique.
      Un coup de pouce sur les séries lourdes, rien de plus.
      Tous les jours, même au repos. La régularité, encore.
      Prends la monohydrate, oublie les versions fluo.`,
    mechant: `Ça marche. Mais ça soulève pas la barre à ta place.
      Tu cherches une poudre magique ? Elle s'appelle « y aller ».
      Tu veux de la créatine alors que t'as sauté deux séances. Priorités.
      Cinq grammes de poudre et zéro gramme d'effort, ça fait toujours zéro.`,
  },
  whey: {
    faits: `La whey est juste une source pratique de protéines : environ 24 g par dose de 30 g. Si tes repas couvrent déjà ton quota, tu n'en as pas besoin.
      Une dose de whey équivaut à peu près à 80 g de poulet cuit. C'est un repas pratique, pas un produit à part.`,
    gentil: `Pratique quand on n'a pas le temps de cuisiner.
      Rien d'obligatoire : œufs, laitages et légumes secs font très bien le travail.
      Après la séance ou au petit-déjeuner, comme tu préfères.
      Avec une banane et du lait, c'est un bon goûter.`,
    muscle: `Un outil, pas une base. La base, c'est l'assiette.
      Il te reste {pmanque} g à trouver aujourd'hui : elle peut aider.
      Le total de la journée compte plus que l'heure.
      Shaker dans le sac, zéro excuse après la séance.`,
    mechant: `C'est du lait en poudre avec un nom de super-héros. Calme-toi.
      Boire un shaker sans s'entraîner, c'est juste boire un milk-shake triste.
      Lave ton shaker. Je sais ce qu'il y a dedans. Tout le monde le sent.
      D'abord tu t'entraînes, après tu secoues.`,
  },
  prework: {
    faits: `Le seul ingrédient vraiment utile d'un booster est la caféine : environ 3 mg par kilo, 45 à 60 minutes avant. Un grand café suffit souvent. Évite après 16 h pour garder ton sommeil, et sans avis médical en cas de souci de cœur ou avant 18 ans.`,
    gentil: `Un café et une bonne playlist, c'est déjà un super booster.
      Teste petit, surtout si tu y es sensible.
      Une bonne nuit marche encore mieux.
      Garde-le pour les jours vraiment difficiles.`,
    muscle: `L'échauffement est un booster gratuit.
      Café, eau, première série. On y est.
      N'en fais pas une béquille.
      Dose raisonnable, effet réel. Doubler la dose ne double rien.`,
    mechant: `T'as besoin d'une poudre qui gratte le visage pour aller pousser un truc ? Émouvant.
      Un booster à dix-neuf heures, et à deux heures du matin tu contemples ton plafond. Bravo.
      Le vrai booster, c'est moi. Et je suis gratuit. LÈVE-TOI.
      Tu bois du fluo et tu fais trois séries. Garde tes sous.`,
  },
  complement: {
    faits: `La plupart des compléments ne servent à rien si tu manges varié. Les BCAA n'apportent rien si tes protéines sont couvertes. Une vraie carence se vérifie par une prise de sang chez le médecin.`,
    gentil: `Ton assiette fait déjà l'essentiel.
      Fruits, légumes, un peu de tout : voilà ton complément.
      Garde ton argent pour de bons produits frais.
      En cas de doute, un médecin répondra mieux que moi.`,
    muscle: `Quatre-vingt-dix pour cent du résultat : entraînement, repas, sommeil.
      On règle la base avant les détails.
      Pas de gélule pour remplacer une séance.
      Investis plutôt dans de bonnes chaussures.`,
    mechant: `Tu cherches une gélule qui fait des squats ? Elle existe pas.
      Ton placard ressemble à une pharmacie et ton carnet de séances est vide.
      Des BCAA. Avec ton quota de protéines pas atteint. On rêve.
      Le seul complément qui te manque, c'est un complément d'effort.`,
  },
  eau: {
    faits: `Repère : 1,5 à 2 litres par jour, plus un demi-litre par heure d'entraînement. Une urine claire est le meilleur indicateur.`,
    gentil: `Une gorgée maintenant, tant qu'on en parle ?
      Garde une gourde à portée de main, ça change tout.
      Petites gorgées entre les séries, c'est parfait.
      Ton corps te remerciera.`,
    muscle: `Gourde pleine avant d'entrer, vide en sortant.
      Mal hydraté, tu perds en force. Bois.
      L'eau, premier complément. Gratuit.
      Une gorgée par série. Facile à retenir.`,
    mechant: `De l'EAU. Pas du soda. De l'eau.
      T'es une plante verte qu'on oublie d'arroser. Bois.
      Un café n'est pas une gourde.
      Bois avant d'avoir soif. Même un cactus gère mieux que toi.`,
  },
  alcool: {
    faits: `L'alcool ralentit la récupération et abîme le sommeil. Une soirée de temps en temps ne ruine rien : bois de l'eau entre les verres, mange, et ne prends pas le volant.`,
    gentil: `Profite de ta soirée, on n'est pas des machines.
      Un verre d'eau entre chaque, et demain tu te remercieras.
      Demain, repos ou séance légère, sans pression.
      Rentre bien, surtout.`,
    muscle: `Soirée ce soir, séance avancée ou décalée. On s'organise.
      Mange avant, bois de l'eau, dors.
      Une soirée, d'accord. Trois par semaine, ça se voit sur la barre.
      Demain matin : marche, eau, vrai repas.`,
    mechant: `Lever le coude, c'est pas un exercice de biceps.
      Demain tu me diras que t'as « mal dormi ». On connaît la chanson.
      Profite. Mais si tu touches à un volant, là je deviens VRAIMENT méchant.
      Ta gueule de bois ne sera pas un certificat médical.`,
  },
  craquage: {
    faits: `Un repas ne change rien : ce qui compte, c'est la moyenne des semaines. Pas de repas sauté pour compenser, reprends simplement au suivant.
      Un burger n'annule pas un mois d'efforts, comme une salade n'en crée pas un.`,
    gentil: `C'était bon, au moins ? Alors tout va bien.
      Zéro culpabilité, on continue tranquillement.
      Manger, c'est aussi du plaisir.
      Tu veux le noter ? Seulement si ça t'aide.`,
    muscle: `Glucides rechargés. On va en faire quelque chose !
      Pas de drame, pas de punition. Prochain repas normal.
      Une bonne séance là-dessus et ça tombe à pic.
      Note-le et avance.`,
    mechant: `Et alors ? T'as mangé, t'es pas en procès. Reprends au prochain repas.
      Arrête le cinéma. Un repas, c'est un repas. Ce qui m'énerve, c'est tes séances sautées.
      Tu te flagelles pour une pizza mais pas pour trois semaines sans jambes. Revois tes priorités.
      Interdiction de sauter le repas suivant. J'ai dit. Ça, c'est une vraie bêtise.`,
  },
  jeune: {
    faits: `Le jeûne intermittent n'a rien de magique : à calories égales, les résultats sont les mêmes. S'il te fait rater tes protéines ou t'affaiblit à l'entraînement, laisse tomber. Déconseillé avant 18 ans ou en cas de trouble alimentaire.`,
    gentil: `Mange aux heures où tu te sens bien.
      Le meilleur rythme est celui qui ne te pèse pas.
      Pas besoin de te compliquer la vie.
      Un bon petit-déjeuner, ça a son charme aussi.`,
    muscle: `Les horaires sont un détail. Le total, non.
      Trois ou quatre repas avec des protéines : simple et solide.
      Si tu t'entraînes à jeun et que tu faiblis, mange avant.
      On nourrit la machine.`,
    mechant: `Sauter le petit-déjeuner n'est pas une stratégie, c'est souvent juste te lever trop tard.
      T'as déjà du mal à tenir trois repas normaux, et tu veux compliquer ?
      Mange. Tes muscles poussent pas à l'air frais.
      À la mode ne veut pas dire utile. Regarde les pantalons.`,
  },
  sucre: {
    faits: `Le sucre n'est pas un poison : garde-le comme un plaisir, et mets surtout des fruits, des laitages et de vrais repas à côté. Une envie qui revient souvent vient souvent d'un repas trop léger avant.`,
    gentil: `Deux carrés de chocolat et tout va bien.
      Un fruit et un yaourt, ça calme bien l'envie.
      Pas d'interdit, juste un peu d'équilibre.
      Tu as assez mangé à midi ? C'est souvent ça.`,
    muscle: `Avant ou après la séance, il sert de carburant.
      Une envie ? Protéines et fruit d'abord. Puis on voit.
      On prévoit une collation, et l'envie tombe toute seule.
      Garde-le pour les moments où ça vaut le coup.`,
    mechant: `Mange tes bonbons et arrête de me demander la permission.
      T'as faim ou tu t'ennuies ? C'est pas pareil.
      Un fruit. Ça pousse sur les arbres. C'est gratuit en marketing.
      Le paquet entier « par accident ». Mais bien sûr.`,
  },
  seche: {
    faits: `Une sèche sérieuse, c'est lent : 0,5 % du poids par semaine environ, un petit déficit, des protéines hautes et les mêmes charges. L'appli refuse de descendre sous ton métabolisme de base, et c'est voulu. Règle ton objectif dans le profil.`,
    gentil: `Doucement, et sans te priver de tout.
      Garde de bons repas, on ne fait pas ça dans la souffrance.
      Dors bien, ça aide beaucoup plus qu'on croit.
      Si ça devient pénible, on fait une pause. C'est prévu.`,
    muscle: `On garde la force, on garde le muscle. Les charges ne baissent pas.
      Protéines hautes, sommeil propre, patience.
      Petit déficit, longue durée. Pas l'inverse.
      Marche tous les jours, c'est l'outil le plus sous-coté.`,
    mechant: `Lentement. Les régimes express, c'est pour les gens qui aiment recommencer.
      Tu veux être sec pour l'été et on est quand ? Voilà. T'as le temps, fais-le bien.
      Hors de question que tu manges trois feuilles de salade. Mange, et pousse.
      Et non, sauter des repas c'est pas de la discipline. C'est une bêtise.`,
  },
  masse: {
    faits: `Une prise de masse propre : 7 à 14 % de calories en plus, 1,8 g de protéines par kilo, et des charges qui montent. Plus vite, tu prends surtout du gras. L'objectif se règle dans le profil.`,
    gentil: `Ajoute une collation que tu aimes, c'est le plus simple.
      Un peu plus à chaque repas, sans te forcer.
      Du riz, des œufs, des fruits secs : facile et bon.
      Patience, ça se construit sur des mois.`,
    muscle: `Mange, pousse, dors, recommence.
      Si les charges ne montent pas, ce n'est pas une prise de masse.
      Boire une partie de tes calories aide : lait, whey, avoine, banane.
      On vise le muscle, pas la montgolfière.`,
    mechant: `« Je mange énormément. » Note tout pendant trois jours, on en reparle.
      Prise de masse sans jambes ? Ça s'appelle juste manger.
      Tu picores comme un moineau et tu veux un dos de gorille.
      Une assiette. Une VRAIE. Avec du riz qui déborde.`,
  },
  sommeil: {
    faits: `Repère : 7 heures ou plus par nuit pour un adulte, 8 à 10 pour un ado. Heure de coucher fixe, chambre fraîche, écran loin du lit.
      Après une mauvaise nuit, garde la séance mais baisse d'un cran. Deux ou trois mauvaises nuits de suite : repos.`,
    gentil: `Une bonne nuit, et tout paraît plus léger.
      Pose le téléphone un peu plus tôt ce soir, pour voir ?
      Tes muscles font leur travail pendant que tu rêves.
      Prends soin de tes nuits, c'est précieux.`,
    muscle: `Le sommeil fait partie du programme. Coche la case.
      Tu veux progresser ? Couche-toi.
      Aucune poudre ne remplace une nuit.
      Même heure ce soir et demain. Discipline.`,
    mechant: `T'as dormi quatre heures et tu cherches pourquoi t'es faible. Enquête terminée.
      Éteins ce téléphone. Oui, même moi.
      Une vidéo de plus et je viens débrancher ton chargeur.
      Le sommeil est gratuit et tu trouves encore le moyen de t'en priver.`,
  },
  echauffement: {
    faits: `Cinq minutes de cardio léger, puis 2 ou 3 séries montantes sur ton premier exercice : environ 50 %, puis 70 % de ta charge. Mets-les en « Échauffement » dans l'appli, elles ne comptent pas dans tes records.`,
    gentil: `C'est le petit réveil de tes articulations.
      Prends ces dix minutes, elles te protègent.
      Commence tout doux, et monte tranquillement.
      Rien de compliqué, promis.`,
    muscle: `Moteur chaud, grosse série. Moteur froid, casse.
      Dix minutes qui rendent ta première série meilleure.
      Même mouvement, charge légère, vitesse contrôlée.
      On échauffe ce qu'on va utiliser.`,
    mechant: `Tu démarres une voiture en cinquième, toi ?
      « J'ai pas le temps de m'échauffer. » T'auras le temps d'avoir mal, par contre.
      Tourner les bras deux fois, c'est pas un échauffement, c'est chasser une mouche.
      Dix minutes. Ou six semaines d'arrêt. Au choix.`,
  },
  etirement: {
    faits: `Évite les longs étirements juste avant de pousser lourd. Garde-les pour après ou pour un autre moment : 2 fois 30 secondes par muscle. Travailler en amplitude complète assouplit aussi.`,
    gentil: `Un peu le soir devant une série, c'est agréable.
      Doucement, sans jamais forcer.
      Ça détend la tête autant que le corps.
      Même cinq minutes font du bien.`,
    muscle: `Amplitude complète sur chaque répétition : premier étirement du programme.
      Hanches et chevilles d'abord : ton squat te dira merci.
      Après la séance, pas avant la barre lourde.
      Souple et fort, ce n'est pas incompatible.`,
    mechant: `Tu touches tes genoux et t'appelles ça « toucher tes pieds ». Mignon.
      T'as la souplesse d'une porte de garage.
      Trente secondes. Et on respire, on ne pleure pas.
      Descends vraiment sur tes squats, t'auras fait la moitié du travail.`,
  },
  cardio: {
    faits: `Le cardio ne mange pas tes muscles. Repère de santé : 150 minutes modérées par semaine, marche rapide comprise. Fais-le après la muscu ou un autre jour si ta priorité est la force.`,
    gentil: `Marche avec quelqu'un que tu aimes bien, ça compte.
      Trouve celui qui t'amuse : vélo, natation, danse.
      Vingt minutes, à une allure où tu peux parler.
      Ton cœur est un muscle aussi, on en prend soin.`,
    muscle: `Meilleur souffle, meilleures séries. Aucune raison de l'éviter.
      Vingt minutes de rameur en fin de séance, et on boucle.
      Marche inclinée : simple, efficace, sans casse.
      Un moteur solide sous une carrosserie solide.`,
    mechant: `Tu prends l'ascenseur pour aller à la salle. On va parler, toi et moi.
      Essoufflé en faisant tes lacets ? Vingt minutes de vélo.
      Le tapis roulant te regarde. Tu l'évites. Il le sait.
      « Le cardio, ça fait fondre les muscles. » Lesquels ?`,
  },
  stagne: {
    faits: `Vérifie dans l'ordre : sommeil, protéines, régularité, puis repos entre les séries. Si tout est bon, change un seul paramètre : une série de plus, une autre fourchette, ou une semaine légère.
      Un plateau de deux semaines est normal. Au-delà de quatre, allège une semaine puis repars un cran plus bas.`,
    gentil: `Ça arrive à tout le monde, vraiment.
      Regarde tes records d'il y a trois mois : tu as avancé.
      Un petit réglage, et ça repart.
      Sois patient avec toi.`,
    muscle: `Un plateau, c'est un palier. On prend de l'élan.
      On regarde les chiffres, pas les impressions.
      Change une seule chose, et teste trois semaines.
      Regarde ton historique : la réponse y est souvent.`,
    mechant: `Tu stagnes ou tu viens une fois tous les dix jours ? Va voir ton historique.
      T'as changé quoi depuis deux mois ? Rien. Voilà, élucidé.
      Ton programme stagne pas. Il t'attend.
      Tu dors mal, tu manges mal, et c'est la barre le problème ?`,
  },
  deload: {
    faits: `Une semaine légère : mêmes exercices, moitié moins de séries, charges à 80 ou 90 %. Utile toutes les 6 à 10 semaines, ou quand fatigue et charges qui baissent durent plus d'une semaine.`,
    gentil: `S'alléger, ce n'est pas reculer.
      Ton corps a bien travaillé, laisse-le respirer.
      Tu reviendras avec plus d'envie.
      Une semaine douce, ça fait du bien à la tête aussi.`,
    muscle: `Reculer d'un pas pour repartir plus lourd.
      Une semaine légère, puis on attaque.
      La récupération est planifiée, pas subie.
      Mouvement propre, charge douce, tête fraîche.`,
    mechant: `Une semaine légère, ça se mérite. T'as fait six semaines dures ? VRAIMENT ?
      Une décharge, pas une disparition. Tu viens quand même.
      Tu fais déjà une semaine légère sur deux sans le savoir.
      D'accord. Mais dans huit jours, plus d'excuse.`,
  },
  echecseries: {
    faits: `Finis à 1 à 3 répétitions de l'échec sur les gros exercices. Garde l'échec pour les dernières séries des petits exercices et des machines. Jamais sans pareur sous une barre libre.`,
    gentil: `Pas besoin de souffrir pour progresser.
      Garde une ou deux répétitions sous le pied.
      Ta technique d'abord, toujours.
      Tu apprendras vite à sentir ta limite.`,
    muscle: `Proche de l'échec : oui. Technique perdue : non.
      Machine : tu peux tout donner. Barre libre : garde une marge.
      La dernière série, on la fait parler.
      Note ta réserve dans l'appli, elle guide la charge suivante.`,
    mechant: `Ton « échec » arrive bizarrement toujours quand ça commence à chauffer.
      T'es à l'échec ou t'es juste vexé ? Parce qu'il en restait quatre.
      À l'échec tous les jours, c'est pas du courage, c'est mal compter.
      Sous une barre sans pareur, tu gardes une marge. Et là je rigole pas.`,
  },
  debutant: {
    faits: `Pour commencer : 2 ou 3 séances complètes par semaine, 5 à 6 exercices sur machines guidées, 3 séries de 10 à 12, charge facile les deux premières semaines. Les programmes prêts sont dans l'onglet Routines.`,
    gentil: `Bienvenue ! Le premier mois, on apprend, c'est tout.
      Tu vas progresser vite, c'est la plus belle période.
      Une séance après l'autre, je reste avec toi.
      Aucune question n'est bête ici.`,
    muscle: `On pose les bases. Technique, régularité, patience.
      Choisis un programme, tiens-le huit semaines.
      Commence léger : tu monteras chaque semaine.
      Note tout dès la première séance. Tu adoreras comparer.`,
    mechant: `Un débutant ! De la chair fraîche. Onglet Routines, choisis un programme, et on y va.
      Commence léger. Ton ego peut rester au vestiaire.
      Tu vas être nul pendant trois semaines, comme tout le monde. Après, ça devient intéressant.
      Tu suis UN programme. Pas douze vidéos qui se contredisent.`,
  },
  partenaire: {
    faits: `S'entraîner à deux aide à tenir dans la durée, et permet de se parer sur les charges lourdes. Seul, préfère les machines ou un rack avec sécurités.`,
    gentil: `Propose à un proche, même pour une seule séance.
      Et sinon, je suis là, moi.
      Demander un coup de main à la salle, ça se fait très bien.
      Seul ou à deux, l'important c'est que tu aimes y aller.`,
    muscle: `Un bon binôme : même heure, même sérieux.
      À deux, on ne saute pas la séance. L'autre attend.
      Pas de binôme ? Le chrono et moi, ça suffit.
      Demande un pareur sur le lourd. Toujours.`,
    mechant: `Ton pote annule autant que toi ? Alors c'est pas un binôme, c'est un complice.
      T'as pas besoin d'un pote, t'as besoin d'une heure.
      Seul ? Parfait. Personne pour papoter entre les séries.
      Je suis ton partenaire. Pas de chance.`,
  },
  jambes: {
    faits: `Les bases : presse ou squat, leg curl, leg extension, mollets. Deux fois par semaine si possible. Descends au moins jusqu'à la cuisse à l'horizontale si tes genoux et tes hanches le permettent.`,
    gentil: `Les jambes portent tout le reste, on les choie.
      Commence par la presse, c'est rassurant.
      Le lendemain, les escaliers seront ton ennemi. C'est normal.
      Tu vas être fier de l'avoir fait.`,
    muscle: `Jour de jambes : le jour qui sépare.
      Grosse base, gros reste. On descend, on pousse.
      Les plus gros muscles du corps. On ne les oublie pas.
      Contrôle la descente, et pousse le sol.`,
    mechant: `Ah, les jambes ! Tu connais ? T'en as deux. Sous les bras.
      Le jean cache tout. Mais moi je sais.
      Tu mets toujours un pantalon large. Coïncidence ? Au leg press.
      Tu vas marcher comme un cow-boy demain. Et j'aurai du pop-corn.`,
  },
  pecs: {
    faits: `Les bases : un développé (assis, couché ou incliné) et un écarté. Omoplates serrées, coudes à environ 45° du buste, descente contrôlée. Équilibre avec autant de tirage.`,
    gentil: `Serre les omoplates, et tu sentiras tout de suite la différence.
      La machine assise est parfaite pour bien sentir le muscle.
      Prends ton temps à la descente.
      Et pense à travailler le dos aussi, pour tes épaules.`,
    muscle: `Poitrine haute, omoplates verrouillées, on pousse.
      Un développé lourd, un écarté propre. Terminé.
      Deux secondes en bas, et on explose.
      Autant de tirage que de poussée. Règle d'or.`,
    mechant: `Encore les pecs ? C'est lundi ou t'as oublié l'existence de ton dos ?
      Ta barre rebondit sur ta poitrine. C'est un développé, pas un trampoline.
      Pecs, pecs, pecs. Et de dos, on te confond avec une planche.
      Lève les fesses du banc encore une fois et je compte plus rien.`,
  },
  bras: {
    faits: `Les triceps font la plus grande partie du bras : ne fais pas que des curls. 6 à 10 séries directes par semaine pour chacun, en plus des développés et des tirages.`,
    gentil: `Coudes immobiles, et ça va chauffer comme il faut.
      Fin de séance, petite charge, joli mouvement.
      Alterne biceps et triceps, ça passe vite.
      C'est le petit plaisir de la séance, profite.`,
    muscle: `Biceps, triceps, on alterne, on congestionne.
      Coudes fixes, descente lente. Sans élan.
      Les triceps d'abord, si tu veux des bras plus gros.
      On finit en feu, mais on finit propre.`,
    mechant: `Un curl, pas un déhanché. Ton dos n'a rien demandé.
      Des bras, évidemment. Et les jambes, on les prévient quand ?
      Curl dans le rack à squat ? Dehors.
      T'as fait trois curls et tu regardes déjà le miroir.`,
  },
  dos: {
    faits: `Les bases : un tirage vertical et un tirage horizontal. Pense à tirer avec les coudes, sors la poitrine, marque une seconde de pause. Pas d'à-coups avec le bas du dos.`,
    gentil: `Imagine que tu ranges tes omoplates dans tes poches arrière.
      On ne le voit pas dans le miroir, mais il fait toute ta posture.
      Une charge un peu plus légère, et tu le sentiras enfin.
      Ton dos te remerciera après une journée assise.`,
    muscle: `Les coudes tirent, les mains suivent.
      Vertical pour la largeur, horizontal pour l'épaisseur.
      Une seconde de contraction. Chaque répétition.
      Poitrine sortie, et on tire comme un moteur.`,
    mechant: `T'as un dos ? Première nouvelle.
      Tu te balances tellement au tirage qu'on dirait un pendule.
      Le miroir te montre que la moitié du travail. Va bosser l'autre.
      Tire avec les coudes. Pas avec l'espoir.`,
  },
  abdos: {
    faits: `Les abdos se travaillent comme le reste : 2 ou 3 fois par semaine, 3 séries dures. On ne choisit pas où le gras part, donc cent crunchs ne « brûlent » pas le ventre.`,
    gentil: `Un bon gainage protège aussi ton dos.
      Trois petites séries à la fin, et c'est réglé.
      Respire, ne bloque pas.
      Qualité plutôt que quantité, comme toujours.`,
    muscle: `Enroule le bassin, serre fort, contrôle.
      Machine ou poulie, avec de la charge. Oui, les abdos aussi.
      Gainage solide, squat solide.
      Trois séries, à fond, terminé.`,
    mechant: `Tu tires sur ta nuque, pas sur tes abdos. Ils sont en dessous, au cas où.
      Mille crunchs pour rien. Fais-en douze, mais des vrais.
      « Je les ai sentis hier. » C'était un fou rire.
      Ta planche s'affaisse. On dirait un hamac.`,
  },
  jourrepos: {
    faits: `Le muscle se construit pendant le repos : un à deux jours calmes par semaine au moins, et environ 48 heures avant de retravailler lourd le même muscle. Marche, étire-toi, dors.`,
    gentil: `Profite, tu l'as bien mérité.
      Une petite balade, un bon repas, et hop.
      Le repos n'est pas de la paresse.
      Recharge tes batteries tranquillement.`,
    muscle: `Le repos est une séance invisible. Fais-la bien.
      Mange tes protéines, même aujourd'hui.
      Récupération active : trente minutes de marche.
      On recharge, et on revient plus lourd.`,
    mechant: `Un jour de repos, d'accord. Pas un trimestre.
      Repos ? De quoi ? Montre-moi le motif.
      OK. Mais marche au moins jusqu'à la boulangerie. À pied. Sans voiture.
      Repose-toi. Je surveille le calendrier.`,
  },
  douleur: {
    faits: `Arrête l'exercice qui déclenche la douleur, ne force pas dessus. Si elle est vive, qu'elle gonfle, bloque ou dure plus de quelques jours, vois un médecin ou un kiné : je ne peux pas dire ce que c'est.`,
    gentil: `Prends-en soin, la muscu attendra.
      Travaille une autre zone sans douleur, si tu en as envie.
      On ne joue pas les héros avec une articulation.
      Je préfère te voir au repos que blessé.`,
    muscle: `Douleur et effort, ce n'est pas pareil. On respecte la première.
      On contourne, on ne traverse pas.
      Le reste du corps peut travailler, sans gêne.
      Un arrêt court maintenant évite un arrêt long après.`,
    mechant: `Là, je rigole plus. Tu arrêtes cet exercice.
      Forcer sur une douleur, c'est pas courageux, c'est bête. Va te faire voir. Par un kiné.
      Je crie sur les flemmards, pas sur les blessés. Repos pour cette zone.
      Joue pas au dur. Les durs, ils consultent et ils reviennent.`,
  },
  maigrirvite: {
    faits: `Perdre vite, c'est surtout perdre de l'eau et du muscle, puis tout reprendre. Un rythme tenable : environ 0,5 % du poids par semaine, sans sauter de repas. Pour un vrai objectif de santé, parles-en à un médecin ou un diététicien.`,
    gentil: `Ton corps mérite mieux qu'un régime express.
      Allons-y en douceur, et mange à ta faim.
      Rien ne presse, vraiment.
      Tu n'as rien à te faire pardonner.`,
    muscle: `Le rapide ne tient pas. Le régulier, si.
      On nourrit la machine, sinon elle cale.
      Trois vrais repas, trois séances, du sommeil. Voilà le plan.
      Pas de raccourci, mais une route qui marche.`,
    mechant: `Non. Je suis méchant, pas irresponsable. Tu manges tes repas.
      Les régimes express, c'est de l'arnaque. Et toi t'es pas un pigeon.
      Sauter des repas ? Hors de question. Passe à table.
      Je te pousse à la salle, jamais à la faim. Compris ?`,
  },
  dopage: {
    faits: `Là, je ne t'aiderai pas : ces produits peuvent abîmer le cœur, le foie et les hormones, parfois pour toujours. Si tu y penses ou si tu en prends déjà, parles-en à un médecin, sans honte : il est tenu au secret.`,
    gentil: `Tu progresses très bien sans, je te le promets.
      Prends soin de toi, tu n'en as qu'un, de corps.
      Je préfère te voir avancer lentement, mais en forme.`,
    muscle: `On le construit propre, ou on ne le construit pas.
      Sommeil, repas, régularité : tu es loin d'avoir tout utilisé.
      La force qui dure ne s'injecte pas.`,
    mechant: `Non. Même en mode méchant, c'est non.
      T'as pas encore essayé de dormir huit heures, et tu penses à ça ?
      Pas de raccourci qui te détruit le cœur. Fin de la discussion.`,
  },
} satisfies Record<string, Conseil>)
