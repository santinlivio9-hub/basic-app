import type { Cible } from '../cibles.ts'

/** Questions précises sur les repas. Jamais un appel à moins manger. Sources : docs/conseils-sources.md et docs/nutrition-sources.md. */
export const ASSIETTE: Cible[] = [
  { id: 'fetes', motif: /(noel|reveillon|fetes?|jour de l an|nouvel an).{0,34}(mang\w*|repas|buche|exces|craqu|regime|chocolats?|poids|gross\w*)|(repas|exces|buche|manger).{0,20}(noel|reveillon|fetes?|jour de l an)/, suite: ['Une blague', 'On fait quoi aujourd’hui ?', 'Une idée de repas'],
    faits: `Deux ou trois repas de fête ne changent rien à une année d'efforts. La balance monte surtout à cause de l'eau et du sel, et redescend en quelques jours.
      Pas besoin de compenser : ni repas sauté, ni séance punition. Tu reprends tes habitudes le lendemain, c'est tout.`,
    gentil: `Profite, c'est fait pour ça. Les gens autour de la table comptent plus que les chiffres.
      Mange ce que tu aimes, sans calculatrice. On se retrouve après.
      Une petite marche en famille après le repas, et c'est parfait.`,
    muscle: `Repas de fête, séance solide derrière : jamais autant de carburant dans la barre.
      Un jour de fête n'est pas un jour de triche. C'est un jour normal, avec de la bûche.
      On place une séance avant ou après, pas à la place.`,
    mechant: `C'est Noël, pas un contrôle fiscal. Mange ta bûche et fous la paix aux calories.
      Tu vas pas ramener ta balance de cuisine au réveillon, rassure-moi.
      L'année se joue pas entre l'entrée et le dessert. Elle se joue les 360 autres jours.`,
    trash: `Bouffe, rigole, reprends du dessert. Et le 26, je veux te voir pousser tout ça, bordel.
      Celui qui compte les calories du foie gras devant sa grand-mère, je le bloque. Mange.
      R: Tu dis bûche, moi j'entends plateau de fromages. Garde-m'en, ou c'est la guerre.` },
  { id: 'oeufs', motif: /oeufs?.{0,24}(par jour|trop|cholesterol|limite|mauvais|combien)|combien d oeufs/,
    faits: `Un œuf apporte environ 7 g de protéines. Un ou deux par jour ne posent pas de souci à la plupart des gens en bonne santé. En cas de cholestérol, de diabète ou de maladie du cœur, demande à ton médecin.`,
    gentil: `Pratique, pas cher et vite prêt : un très bon choix.
      Garde le jaune, c'est là que sont les vitamines.`,
    muscle: `Trois œufs, 21 g de protéines, quatre minutes de cuisson. Imbattable.
      Varie quand même : œufs, laitages, poisson, viande, légumes secs.`,
    mechant: `Mange tes œufs, laisse la poule tranquille et arrête de jeter les jaunes.
      Six œufs crus au réveil comme dans les films ? Fais-les cuire, t'es pas dans un film.` },
  { id: 'sansviande', motif: /vegeta\w*|\bvege\b|vegan|sans viande|(mange|aime) (pas|plus) (de |la )?viande/,
    faits: `On progresse très bien sans viande : œufs, skyr, fromage blanc, lentilles, pois chiches, tofu, seitan. Mélange légumes secs et céréales sur la journée. Sans aucun produit animal, la vitamine B12 en complément est obligatoire.`,
    gentil: `C'est tout à fait compatible avec tes objectifs.
      Un dahl de lentilles avec du riz, et tu as un super repas de sportif.`,
    muscle: `Vise ton quota de protéines, peu importe d'où elles viennent.
      Une source de protéines à chaque repas. Le reste suit.`,
    mechant: `Des lentilles, du tofu, des œufs. Voilà, plus aucune excuse protéinée.
      Un gorille mange des feuilles. Il t'attend à la presse.` },
  { id: 'prendrepoids', motif: /(arrive (pas|jamais) a|du mal a|galere (a|pour)|comment) .{0,12}(grossir|prendre du poids|prendre de la masse|manger (assez|plus|autant))|(prends|grossi[st]) (pas|rien|jamais)|hardgainer|(manger|mange) .{0,14}(assez|suffisamment)/,
    faits: `Pour manger plus sans te forcer : ajoute 200 à 300 kcal par jour. Un verre de lait, une poignée d'amandes, une cuillère d'huile d'olive, une banane. Les calories liquides passent mieux.
      Quatre repas moyens passent mieux que deux énormes. Si ton poids ne bouge pas en deux semaines, ajoute encore un petit quelque chose.`,
    gentil: `Ça vient doucement, sans te rendre mal à table.
      Note tes repas trois jours, tu verras tout de suite ce qui manque.`,
    muscle: `Ajoute une collation fixe, à heure fixe. Tous les jours.
      Lourd à la barre, plein à table. Les deux.`,
    mechant: `« Je mange énormément. » Note tout pendant trois jours, qu'on rigole.
      Un café et un sandwich, c'est pas un repas de prise de masse, c'est une pause clope sans clope.`,
    trash: `Tu manges « comme quatre » le dimanche et comme un moineau le reste de la semaine. Note tout, bordel.
      Mets de l'huile d'olive, du fromage, des amandes. C'est pas une punition, c'est le meilleur objectif du monde et tu râles.` },
  { id: 'petitdej', motif: /petit ?dej\w*.{0,30}(important|obligatoire|utile|necessaire|faut|sert)|(important|obligatoire|faut|besoin).{0,24}petit ?dej|(prends|mange) (pas|jamais) (de |le )?petit ?dej/,
    faits: `Pas obligatoire si tu n'as pas faim : c'est le total de la journée qui compte. Mais c'est une bonne occasion de placer 20 à 30 g de protéines, surtout si tu t'entraînes le matin.`,
    gentil: `Écoute ta faim, et garde une banane dans le sac au cas où.
      Skyr, flocons d'avoine, fruit : prêt en deux minutes.`,
    muscle: `Protéines dès le matin, et le quota devient facile.
      Si tu bosses ou si tu pousses le matin, mange.`,
    mechant: `Un café noir et de la mauvaise humeur, c'est pas un petit-déj.
      T'as pas faim le matin ou t'as mis ton réveil trop tard ? Voilà.` },
  { id: 'mangersoir', motif: /(feculents?|glucides?|pates|riz|pain|mang\w+).{0,24}(le soir|tard|avant (de )?(dormir|me coucher)).{0,30}(gross\w*|grave|mauvais|bien|poids|stock\w*)|(feculents?|glucides?) (le )?soir/,
    faits: `Les féculents du soir ne font pas prendre plus de gras que ceux du midi : c'est le total de la journée qui compte. Évite juste le très gros repas collé au coucher, pour bien dormir.`,
    gentil: `Une assiette de pâtes le soir, et tu dors souvent mieux.
      Mange à l'heure qui te va, sans culpabiliser.`,
    muscle: `Séance le soir ? Alors féculents le soir. Logique.
      Le total de la journée commande. Pas l'horloge.`,
    mechant: `Les calories savent pas lire l'heure. Mange tes pâtes.
      Après 18 h le riz devient pas méchant. Moi, si.` },
  { id: 'pascher', motif: /(mang\w*|proteines?|repas|courses|bouffe|cuisine\w*).{0,30}(pas cher|moins cher|petit budget|economique|sans se ruiner|fauche)|budget.{0,14}(bouffe|courses|repas|muscu)|(pas cher|petit budget).{0,20}(mang\w*|proteines?|repas)/, bouton: ['Voir les idées de repas', '/manger/idees'],
    faits: `Les protéines les moins chères : œufs, lentilles, pois chiches, thon et sardines en boîte, fromage blanc, lait, cuisses de poulet. Ajoute riz, pâtes, flocons d'avoine et légumes surgelés, et tu manges bien toute la semaine.`,
    gentil: `Cuisine une grosse casserole le dimanche, c'est la meilleure économie.
      Les marques du distributeur font très bien le travail.`,
    muscle: `Liste écrite, ventre plein, et tu ne sors pas de la liste.
      Grand format, congélateur, boîtes. Budget tenu.`,
    mechant: `Une livraison de burger, c'est deux semaines de lentilles. Je dis ça.
      Des œufs, du riz, une poêle. T'as pas besoin d'un chef étoilé.` },
  { id: 'mealprep', motif: /meal ?prep|prepar\w+.{0,24}(repas|gamelles?|a l avance)|gamelles?|tupperware|batch ?cooking/, avant: true, bouton: ['Voir les idées de repas', '/manger/idees'],
    faits: `Une heure, quatre repas : une grande cuisson de riz ou de pâtes, une plaque au four (poulet et légumes), des œufs durs. Trois jours au frigo, le reste au congélateur.`,
    gentil: `Commence par deux repas, pas quatorze.
      Change juste la sauce, et tu n'as pas l'impression de manger pareil.`,
    muscle: `Le dimanche tu cuisines, la semaine tu exécutes.
      Boîte prête, zéro décision à midi. C'est ça, la discipline facile.`,
    mechant: `Quatorze boîtes de riz-poulet sans sel ? T'es pas en prison. Mets des épices.
      Cuisine une fois, râle zéro fois. Essaie.` },
  { id: 'balancevarie', motif: /(balance|poids|kilos?).{0,30}(monte|augmente|bouge|varie|change|pris|stagne|descend (pas|plus)).{0,30}|pris .{0,14}(en|dans) (une|1|la) (nuit|journee)|(me|se) peser|je me pese/, avant: true, suite: ['Mon évolution de poids', 'Il me reste combien ?'],
    faits: `Ton poids bouge de un à deux kilos d'un jour à l'autre : eau, sel, repas dans le ventre, sommeil. Ce n'est ni du gras ni du muscle. Pèse-toi le matin, dans les mêmes conditions, et compare des moyennes sur une semaine.`,
    gentil: `Un chiffre ne dit rien de tes efforts.
      Regarde la courbe, jamais un point tout seul.
      Si la balance te mine le moral, laisse-la au placard quelque temps.`,
    muscle: `On juge une tendance sur trois semaines, pas un mardi matin.
      Charges, sommeil, énergie : trois autres compteurs, souvent plus honnêtes.`,
    mechant: `La balance pèse aussi ton verre d'eau et tes chaussettes. Calme-toi.
      Un kilo en une nuit ? Il te faudrait des milliers de calories de trop. C'est de l'eau. Respire.` },
  { id: 'sodalight', motif: /(soda|coca|boissons?).{0,14}(light|zero)|(light|zero).{0,10}(soda|coca)|edulcorant|aspartame|sans sucres?\b/,
    faits: `Une boisson sans sucre n'apporte presque pas de calories, donc elle rentre dans ton quota. L'eau reste la boisson de tous les jours, et mieux vaut ne pas s'habituer à boire sucré toute la journée.`,
    gentil: `De temps en temps, ça dépanne bien.
      De l'eau pétillante avec du citron, tu as déjà goûté ?`,
    muscle: `Un verre au repas si tu veux. De l'eau le reste du temps.
      Priorité : ton litre et demi d'eau. Ensuite on discute.`,
    mechant: `Ta gourde, tu te souviens ? Le truc avec de l'eau dedans ?
      C'est de l'eau chimiquement contrariée. Bois-en si tu veux, mais bois l'autre aussi.` },
  { id: 'legumes', motif: /legumes?\b(?! secs)|\bfibres?\b(?! muscul)|constip|(5|cinq) fruits/,
    faits: `Repère : 30 g de fibres par jour pour un adulte, selon l'Anses. La moitié de l'assiette en légumes, un ou deux fruits, des légumes secs deux fois par semaine, et tu n'es pas loin. Augmente petit à petit et bois assez.`,
    gentil: `Les surgelés comptent aussi, et ils sont très bien.
      Commence par ceux que tu aimes. Il y en a forcément un.`,
    muscle: `Du vert à chaque repas. C'est l'entretien de la machine.
      Prépare une grande plaque de légumes au four, et c'est réglé pour trois jours.`,
    mechant: `La sauce tomate de ta pizza, c'est pas « des légumes ».
      T'as peur d'un brocoli mais tu veux soulever cent kilos. Mange.`,
    trash: `Bouffe un truc vert de temps en temps, bordel. Et les bonbons à la pomme, ça compte pas.
      Un brocoli t'a jamais fait de mal. Arrête de le regarder comme un impôt.` },
  { id: 'restau', motif: /\bresto?s?\b|restau\w*|mang\w+ dehors|invit\w+ a (manger|diner|dejeuner)|buffet|je (vais (me )?)?(mange\w*|commande\w*|prends|prendre) .{0,12}(kebab|pizza|burger|tacos|sushis?|mcdo|macdo)\b.{0,20}(ce soir|ce midi|demain|tout a l heure)/, avant: true,
    faits: `Au restaurant : une viande ou un poisson, un accompagnement, de l'eau, et le dessert si tu en as envie. Pour le noter, cherche le plat le plus proche dans l'appli, une estimation suffit.`,
    gentil: `Profite du moment, un repas dehors ne dérange rien.
      Choisis ce qui te fait vraiment plaisir.`,
    muscle: `Protéines d'abord, plaisir ensuite. Les deux tiennent dans l'assiette.
      Séance avant, resto après. Combo parfait.`,
    mechant: `Prends pas une salade triste en regardant les frites des autres. Commande ce que tu veux.
      Et tu laisses ton téléphone dans ta poche. Tu noteras après.` },
  { id: 'faimnuit', motif: /(faim|mang\w+|grignot\w+|frigo).{0,24}(la nuit|minuit|au lit|avant (de )?(dormir|me coucher)|du mat\b)/,
    faits: `Une faim du soir veut souvent dire que la journée était trop légère. Un fromage blanc, une banane ou un verre de lait passent très bien avant de dormir. Et demain, un vrai goûter.`,
    gentil: `Si tu as faim, mange. Quelque chose de simple, et au lit.
      Ton corps te parle, ce n'est pas un ennemi.`,
    muscle: `Fromage blanc, 200 g : 15 g de protéines pendant que tu dors.
      Avance ta collation à 17 h demain, et la nuit sera calme.`,
    mechant: `Devant le frigo à minuit, éclairé par la petite lumière. Quelle ambiance. Prends un skyr et au lit.
      R: La nuit, c'est MON créneau dans la cuisine. Prends un skyr et file.` },
  { id: 'tropproteines', motif: /(trop|exces) (de )?prot\w*|proteines?.{0,30}(reins?|danger\w*|mauvais|foie|sante|toxique)/,
    faits: `Chez une personne en bonne santé, les quantités habituelles en musculation (jusqu'à environ 2 g par kilo) ne posent pas de problème connu. En cas de maladie des reins, c'est au médecin de fixer la dose.`,
    gentil: `Ton quota dans l'appli reste dans ces repères, tu peux être tranquille.
      Au-delà, ça n'apporte rien de plus. Garde de la place pour le reste.`,
    muscle: `Vise ton quota, pas le double. Le surplus ne fait pas plus de muscle.
      Protéines, féculents, légumes. Toute l'équipe joue.`,
    mechant: `T'en es à combien aujourd'hui, avant de t'inquiéter du « trop » ? Voilà.
      Six shakers par jour, ça fait surtout fuir tes collègues.` },
  { id: 'ramadan', motif: /ramadan|iftar|\bftour\b|suhoor|\bjeune du mois/, avant: true,
    faits: `Repères pour s'entraîner pendant le ramadan : séance après la rupture du jeûne, ou juste avant pour pouvoir boire et manger aussitôt. Un peu moins de séries, de l'eau régulièrement entre les deux repas, des protéines à chacun. Au moindre malaise, on arrête.`,
    gentil: `Le but ce mois-ci, c'est de garder tes acquis, pas de battre des records.
      Bon courage, et prends soin de ton sommeil.`,
    muscle: `Deux ou trois séances courtes suffisent pour tout garder.
      Charges maintenues, volume réduit. On relance fort après.`,
    mechant: `Là, je baisse d'un ton. Séances courtes, eau dès que tu peux, et tu joues pas au héros.
      Respect. Garde deux séances par semaine et dors.` },
  { id: 'digestion', motif: /ballonn|digest|\bgaz\b|\bpets?\b|\bpete[rs]?\b|flatul/, calme: true, humeur: 'pense',
    faits: `Les coupables habituels : trop de fibres d'un coup, trop de lactose dans la whey, un repas avalé en cinq minutes. Change une seule chose à la fois. Si ça dure ou si ça fait mal, vois un médecin.`,
    gentil: `Ça arrive à tout le monde, vraiment.
      Mange plus lentement, c'est déjà la moitié du travail.`,
    muscle: `Une isolate, moins de lait, et on observe une semaine.
      Pas de légumes secs juste avant les squats. Question de survie collective.`,
    mechant: `Je sens rien, je suis en 3D. Mais je pense aux autres.
      Évite le chili avant la presse. Pour toi. Pour nous tous.`,
    trash: `C'est la whey. C'est TOUJOURS la whey. Ouvre une fenêtre, bordel.
      Squat plus lentilles, c'est une arme. Change ton menu d'avant séance.` },
]
