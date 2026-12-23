import type { Cible } from '../cibles.ts'

/** Les petites et grandes choses de la journée, dites sans rapport avec la salle ou presque. */
export const QUOTIDIEN: Cible[] = [
  { id: 'peurblessure', motif: /(peur|crains?|risque|eviter) .{0,14}(bless|faire mal|casser le dos)|peur (du|de la|des|de faire des?) (squats?|barres?|souleve|machines?|banc|developpe|poids)/, avant: true, humeur: 'explique', suite: ['Combien de séries ?', 'L’échauffement ?'],
    faits: `Pour réduire le risque : échauffement progressif, une ou deux répétitions en réserve, un petit cran à la fois, et on arrête un exercice qui fait mal. Une machine guidée est très bien pour prendre confiance.`,
    gentil: `C'est normal d'y penser, et ça se travaille en douceur.
      Commence léger, la confiance vient avec les séances.`,
    muscle: `Technique propre, charge raisonnable. Le reste suit.
      La peur baisse quand la maîtrise monte.`,
    mechant: `Se blesser en soulevant 15 kg proprement ? Peu probable. En soulevant 90 pour frimer ? Là, on en reparle.
      Bien. Quelqu'un qui réfléchit avant de charger. Ça me change.` },
  { id: 'boirealcool', motif: /^(?!.*\beau\b).*boire .{0,18}(alcool|bieres?|verres?|vodka|vin\b|coup)|\bvin\b.{0,14}(ce soir|repas)/, avant: true, suite: ['Et l’eau ?', 'Séance demain ?'],
    faits: `Un verre de temps en temps ne ruine pas tes progrès, mais l'alcool abîme le sommeil et ralentit la récupération. Mange avant, alterne avec de l'eau, et on ne conduit pas après.`,
    gentil: `C'est toi qui décides. Profite, et prends soin de toi.
      Une soirée, ça compte aussi. Rentre bien.`,
    muscle: `Séance avant, soirée après, repos demain. On s'organise.
      Moins il y en a, mieux tu récupères.`,
    mechant: `Je suis coach, pas barman. Un verre d'eau entre deux, et tu rentres pas en voiture.
      Fais ce que tu veux, mais demain je crie plus fort.` },
  { id: 'galere', motif: /(perdu|oublie|casse|vole) (mes?|mon|ma) (cles?|clefs?|telephone|tel|portefeuille|carte|velo|sac|papiers|voiture)|m a vole|en panne de (voiture|velo)|(journee|semaine) (de merde|pourrie|horrible|nulle)|jour sans/, avant: true, humeur: 'surpris', suite: ['Une blague', 'Motive-moi'],
    gentil: `Oh non, quelle galère ! Une chose à la fois, ça va s'arranger.
      Pas de chance… Souffle un coup. Tu veux te changer les idées ?`,
    muscle: `Mauvais tirage. On règle le problème, puis on passe à autre chose.
      Une journée ratée ne décide pas de la suivante.`,
    mechant: `Ah, là, même moi j'ai pas de vanne. Si, j'en ai une, mais je la garde.
      Y a des jours comme ça. Le destin a fait une série de trop.`,
    trash: `Quelle journée de merde, sérieux. Règle ça, mange un truc correct, et on repart.` },
  { id: 'enretard', motif: /je suis (encore |trop |super )?en retard|a la bourre/, suite: ['Merci', 'J’ai la flemme'],
    gentil: `Alors file ! On se parle après.
      Vas-y vite, je ne bouge pas.`,
    muscle: `Téléphone dans la poche, et pars. Échauffement gratuit.
      Pas rapide, tête haute. Go.`,
    mechant: `En retard, et tu m'écris ? Priorités, bonjour. Cours.
      Lâche-moi et cours, ça te fera ton cardio.` },
  { id: 'chomage', motif: /(fait|suis) (virer|vire|licenci\w*)|perdu mon (boulot|travail|job|taf)|au chomage/, calme: true, avant: true, humeur: 'calme', suite: ['Je cherche un stage', 'Merci'],
    gentil: `Mince, c'est dur. Ça ne dit rien de ce que tu vaux. Prends une journée pour encaisser.
      Je suis désolé pour toi. Parles-en à quelqu'un ce soir, ne garde pas ça dans un coin.`,
    muscle: `Coup dur. On garde un rythme : lever, repas, une démarche par jour.
      Tu tombes, tu respires, tu te relèves. Dans cet ordre.`,
    mechant: `Merde. Là je range les vannes. Prends la soirée, et demain tu mets un CV propre.
      Leur perte. Souffle ce soir, on attaque demain.` },
  { id: 'nouveauboulot', motif: /(nouveau|trouve un|decroche un|eu (le|un)) (boulot|travail|job|taf|stage|poste|alternance)|je suis (pris|prise|embauche\w*|recrute\w*)$/, avant: true, humeur: 'content', suite: ['Merci', 'Combien de séances par semaine ?'],
    gentil: `Félicitations ! Raconte, ça consiste en quoi ?
      Super nouvelle ! Je te souhaite un très bon début.`,
    muscle: `Nouveau poste, nouveaux horaires. On recale les jours de séance ?
      Objectif atteint. Bien joué.`,
    mechant: `Quelqu'un te paie, maintenant ? Impressionnant. Bravo, sincèrement.
      Bien. Et n'essaie pas « j'ai plus le temps à cause du boulot », je l'attends déjà.` },
  { id: 'travailnuit', motif: /(bosse|travaille|boulot|taf|poste|horaires?) .{0,10}(de nuit|la nuit|decales?|en 3 ?x ?8)/, calme: true, humeur: 'explique', suite: ['Je dors mal', 'Une idée de repas'],
    faits: `Avec des horaires de nuit : chambre noire et fraîche, même heure de coucher après chaque poste, café seulement en début de service. Cale la séance après ton sommeil, pas à la sortie du poste. Si la fatigue s'installe, parles-en au médecin du travail.`,
    gentil: `C'est exigeant, ce rythme. Ménage-toi.
      Bravo de tenir, vraiment.`,
    muscle: `Ta journée est décalée, ton plan aussi. On garde la régularité.
      Deux bonnes séances par semaine suffisent sur ce rythme.`,
    mechant: `Tu bosses quand les autres ronflent. Respect. Maintenant, va dormir.
      Là, la fatigue, c'est pas une excuse. Dors d'abord.` },
  { id: 'amoureux', motif: /amoureu(x|se)|(elle|il) (a |m a )(dit oui|repondu|embrasse\w*)|(suis|on est) (en couple|ensemble)/, humeur: 'content', suite: ['Merci', 'Une blague'],
    gentil: `Oh, que c'est beau ! Profite de chaque minute.
      Ça me fait plaisir pour toi, vraiment.`,
    muscle: `Le cœur aussi, ça se muscle. Bien joué.
      Excellente nouvelle. Séance à deux ?`,
    mechant: `Le cœur bat enfin pour autre chose que les escaliers. Félicitations.
      C'est mignon. J'ai presque versé une larme. Presque.` },
  { id: 'trac', motif: /\ble trac\b|j ai peur (de|du|pour) (parler|l oral|demain|passer|la presentation|mon)/, avant: true, calme: true, humeur: 'calme', suite: ['J’ai un oral demain', 'Une blague'],
    faits: `Contre le trac : souffle plus longtemps que tu n'inspires, cinq fois. Répète à voix haute ta première phrase jusqu'à la connaître par cœur, le reste suit.`,
    gentil: `Le trac veut dire que ça compte pour toi. Ça va aller.
      Tu as le droit d'avoir peur et d'y aller quand même.`,
    muscle: `C'est la même montée que juste avant une grosse série. Sers-t'en.
      Prépare, respire, exécute.`,
    mechant: `Personne va te manger. Et si quelqu'un essaie, tu fais des squats.
      Le trac dure deux minutes. Les regrets, plus. Vas-y.` },
  { id: 'matchdemain', motif: /j ai (un |une |mon |ma )(match|competition|compet|tournoi|course|semi|marathon|trail)\b/, humeur: 'fort', suite: ['Je mange quoi avant ?', 'Motive-moi'],
    faits: `La veille : rien de lourd pour les jambes, un repas que tu connais avec des féculents, de l'eau, et une bonne nuit. Le jour même : dernier vrai repas trois heures avant, échauffement progressif.`,
    gentil: `Bonne chance ! Je suis à fond derrière toi.
      Amuse-toi, c'est là qu'on joue le mieux.`,
    muscle: `Le travail est fait. Maintenant, on récolte.
      Affaires prêtes ce soir, tête claire demain.`,
    mechant: `Reviens avec une victoire ou une bonne excuse. Je préfère la victoire.
      Pas de séance jambes la veille, malin. Garde-les pour courir.` },
  { id: 'defaite', motif: /(on a|j ai) perdu( (le|mon|un|notre) (match|tournoi|combat|finale?))?$|perdu .{0,8}(match|tournoi|finale)/, avant: true, humeur: 'calme', suite: ['Motive-moi', 'Une blague'],
    gentil: `Dommage… Ça arrive aux meilleurs, vraiment. La prochaine sera la bonne.
      Tu as tout donné ? Alors tu peux dormir tranquille.`,
    muscle: `Une défaite, une leçon. Note-la et avance.
      On analyse demain. Ce soir, on récupère.`,
    mechant: `Perdu ? Bon. Tu fais la tête ce soir, et demain on travaille. Marché conclu.
      Ça pique. Tant mieux, ça veut dire que t'en as quelque chose à faire.` },
  { id: 'envacances', motif: /(je )?(pars|suis|vais) (en |a la )(vacances|plage|mer|montagne|voyage|camping)|(en|pendant les) vacances .{0,30}(faire|fais|perdre|garder|muscu|sport|seance)|(quoi|sport|muscu|seance).{0,16}(en|pendant les) vacances/, avant: true, humeur: 'content', suite: ['Un entraînement à la maison', 'Je vais perdre mes muscles ?'],
    faits: `Une à deux semaines de pause ne te feront presque rien perdre. Si l'envie est là : deux fois 20 minutes de pompes, squats, fentes et gainage par semaine, plus de la marche et de la baignade.`,
    gentil: `Profite, tu l'as mérité ! Repose-toi et reviens avec le sourire.
      Bonnes vacances ! Tes muscles aussi en ont besoin.`,
    muscle: `Bonne coupure. On reprend un cran plus bas au retour, et ça remonte vite.
      Récupération longue. C'est dans le plan.`,
    mechant: `Vacances, d'accord. Disparition de six mois, pas d'accord. On a une date de retour ?
      Va bronzer. Tes haltères t'attendent, et moi aussi.` },
  { id: 'monde', motif: /(trop|plein|beaucoup) de monde|(salle|c est) (bondee?|blindee?|pleine|remplie)|heures? (creuses?|de pointe)|quand .{0,14}(moins de monde|la salle est vide)/, humeur: 'explique', suite: ['Un gars squatte la machine', 'Remplacer un exercice'],
    faits: `En général, c'est plus calme en début d'après-midi et après 20 h 30, et plein de 17 h à 20 h. Si tout est pris : garde l'ordre des muscles, change juste de machine, ou alterne avec la personne.`,
    gentil: `Pas grave, on s'adapte. Il y a toujours un coin tranquille.
      Prends ton temps, personne ne te presse.`,
    muscle: `Plan B prêt pour chaque exercice, et la foule n'est plus un problème.
      Haltères et tapis : ça suffit pour une vraie séance.`,
    mechant: `Trop de monde ? Tous ceux-là ont trouvé la motivation, eux.
      Plein à 18 h, quelle découverte. Viens à 21 h.` },
  { id: 'sallefermee', motif: /salle .{0,12}(est |sera |reste )?fermee?/, suite: ['Un entraînement à la maison', 'Un défi'], humeur: 'explique',
    faits: `Quatre tours chez toi : 10 à 15 pompes, 15 squats, 10 fentes par jambe, 30 secondes de gainage, une minute de repos. Vingt minutes, et c'est fait.`,
    gentil: `Dommage ! On fait ça à la maison, ou tu te reposes, au choix.
      Un petit repos imprévu, ce n'est pas un drame.`,
    muscle: `Salle fermée, corps ouvert. On s'adapte.
      Pas de barre, mais toujours un sol.`,
    mechant: `La salle est fermée. Ton salon, lui, il ouvre à toute heure. Zut, hein ?
      T'as vérifié ou t'espères ? Bon. Plan B.` },
  { id: 'cetaitdur', motif: /c (etait|est) (trop |super |tres |hyper |vraiment )?(dur|chaud|intense|violent)$|tout donne|je suis mort de (la|ma) seance|(grosse|belle|bonne) seance/, humeur: 'fort', suite: ['Je mange quoi après ?', 'Mes records'],
    gentil: `Bravo pour cet effort, savoure-le. Bois un coup et souffle.
      C'est exactement ces séances-là qui comptent. Repose-toi bien.`,
    muscle: `Dur, donc utile. Protéines, eau, sommeil.
      Voilà du vrai travail. On récupère, et on recommence.`,
    mechant: `Dur ? Parfait. Si c'était facile, ça servirait à rien.
      Je suis presque ému. Va manger avant que ça me passe.`,
    trash: `T'en as chié ? Magnifique. C'est comme ça qu'on les reconnaît, les bonnes.` },
  { id: 'apres40', motif: /(4[05]|5\d|6\d|7\d|quarante|cinquante|soixante) ans|(trop|plus) (vieux|vieille|age|agee) pour|senior|a mon age/, humeur: 'explique', suite: ['Combien de séances par semaine ?', 'Je commence par quoi ?'],
    faits: `La musculation est utile à tout âge : elle entretient la force, les os et l'équilibre. Deux séances par semaine sur machines guidées, montée très progressive. Après une longue pause ou avec un souci de santé, un avis médical avant de commencer.`,
    gentil: `Il n'est jamais trop tard, et les progrès viennent vite.
      Quelle bonne idée ! On commence tranquillement.`,
    muscle: `L'âge change la vitesse, pas la direction.
      Régularité, technique, patience. Ça marche à tout âge.`,
    mechant: `Trop tard ? Y a des grands-parents qui poussent plus que la moitié de la salle.
      L'âge, c'est la seule excuse que tout le monde aura un jour. Suivante.` },
  { id: 'procheveut', motif: /(mon|ma|mes) .{0,16}(veut|voudrait|veulent) .{0,14}(s y mettre|commencer|venir|essayer|faire (de la muscu|du sport))|(emmener|motiver|convaincre) (mon|ma|mes|un)/, humeur: 'content', suite: ['Je commence par quoi ?', 'Comment partager ma routine ?'],
    faits: `Pour une première fois à deux : 45 minutes, cinq machines simples, des charges trop légères exprès, et on finit sur un truc réussi. Tu peux lui envoyer ta routine avec « Partager par lien ».`,
    gentil: `Trop bien ! S'entraîner à deux, c'est encore plus motivant.
      Belle idée, tu vas pouvoir transmettre.`,
    muscle: `Tu passes coach. Montre une chose à la fois.
      À deux, on rate deux fois moins de séances. Calcul personnel, mais j'y crois.`,
    mechant: `Attention, tu vas devoir montrer l'exemple. Pression.
      Et si {qui} soulève plus que toi au bout d'un mois, je veux des photos.` },
  { id: 'malsommeil', motif: /(je |j ai )(dors|dormais) (tres |super |hyper |trop )?(mal|peu)|(pas|plus) a (m endormir|dormir)|insomni\w*|trouver le sommeil/, avant: true, calme: true, humeur: 'calme', suite: ['Je fais une sieste ?', 'Merci'],
    faits: `Ce qui aide vraiment : même heure de lever tous les jours, pas de café après 14 h, chambre fraîche et sombre, écrans coupés une heure avant. Si tu ne dors pas au bout de 20 minutes, lève-toi et lis un peu. Si ça dure plusieurs semaines, vois un médecin.`,
    gentil: `C'est usant, les mauvaises nuits. On allège le reste en attendant.
      Courage, ça revient souvent avec un rythme régulier.`,
    muscle: `Le sommeil, c'est la base. On répare ça avant d'ajouter des charges.
      Séances plus courtes cette semaine, coucher plus tôt.`,
    mechant: `Et ton téléphone, il dort où ? Dans ton lit. Voilà le problème.
      Je peux pas te bercer. Mais je peux te dire de poser cet écran.` },
  { id: 'fruits', motif: /\bquels? .{0,8}fruits?\b|\bfruits? .{0,14}(font grossir|avant|apres|le soir|meilleur)|trop de fruits/, humeur: 'explique', suite: ['Une idée de repas', 'J’aime pas les légumes'],
    faits: `Celui que tu aimes et qui est de saison : c'est celui que tu mangeras. Banane avant la séance, fruits rouges ou agrumes le reste du temps. Un fruit entier cale mieux qu'un jus.`,
    gentil: `Tous sont de bons choix, vraiment.
      Varie les couleurs, c'est plus joli et plus complet.`,
    muscle: `Banane avant de pousser. Simple.
      Deux par jour, sans se poser de questions.`,
    mechant: `Mange un fruit. N'importe lequel. Celui des bonbons, ça compte pas.
      Personne a jamais raté sa vie à cause d'une pomme.` },
  { id: 'pasparjour', motif: /\b(\d ?000|dix mille|10k) pas\b|combien de pas\b|pas par jour/, avant: true, humeur: 'explique', suite: ['Le cardio, c’est utile ?', 'Un défi'],
    faits: `10 000 pas n'est pas un seuil magique : l'important est d'en faire plus que d'habitude. Ajoute 1 000 à 2 000 pas à ta moyenne, par exemple dix minutes de marche après deux repas.`,
    gentil: `Marcher, c'est simple et ça fait du bien partout.
      Chaque pas compte, même jusqu'à la boulangerie.`,
    muscle: `La marche récupère sans fatiguer. À garder tous les jours.
      Escaliers, trajets, coups de fil debout. Ça monte vite.`,
    mechant: `Le trajet canapé-frigo, ça fait douze pas. Il t'en manque quelques-uns.
      Descends un arrêt plus tôt. Voilà, de rien.` },
  { id: 'autresport', motif: /natation|\bnager\b|piscine|escalade|\bboxe\b|\bjudo|\byoga|pilates|crossfit|basket ?ball|\bbasket\b|tennis|padel|rugby|handball|de la danse|arts? martia/, humeur: 'content', suite: ['Combien de séances par semaine ?', 'Un jour de repos ?'],
    faits: `Un autre sport et la muscu vont très bien ensemble. Garde deux séances de muscu par semaine, évite les jambes lourdes la veille d'un gros effort, et compte cet entraînement dans ta fatigue.`,
    gentil: `Super complément ! Et si ça te plaît, c'est le meilleur sport pour toi.
      J'aime beaucoup l'idée, varie les plaisirs.`,
    muscle: `Deux sports, un seul corps : on répartit les efforts.
      La force te servira là-bas aussi.`,
    mechant: `Un deuxième sport ? Et toujours pas d'excuse ? Tu m'inquiètes.
      Parfait. Tant que c'est pas « à la place » des jambes.` },
  { id: 'split', motif: /(c est quoi|ca veut dire quoi|difference).{0,20}(split|half body|full body|ppl|push pull)/, avant: true, humeur: 'explique', bouton: ['Programmes tout prêts', '/modeles'], suite: ['Combien de séances par semaine ?'],
    fixe: `Un split, c'est la façon de répartir les muscles dans la semaine. Full body : tout le corps à chaque séance, idéal à 2 ou 3 jours. Haut et bas : une séance chacun, idéal à 4. PPL : pousser, tirer, jambes, à partir de 5 ou 6.` },
]
