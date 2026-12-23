import type { Cible } from '../cibles.ts'

/** Questions précises sur l'entraînement. `faits` : le conseil, le même dans les trois tons. Sources : docs/conseils-sources.md. */
export const CORPS: Cible[] = [
  { id: 'vertige', motif: /tete (qui |me )?tourne|vertige|vois des (etoiles|points)|voile noir|(nausee|envie de vomir|vomi).{0,20}(seance|effort|entrain|salle|squat|jambes?)/, calme: true, humeur: 'calme',
    fixe: `Arrête l'exercice. Assieds-toi ou allonge-toi, respire, et bois par petites gorgées. Ça vient souvent d'un effort trop fort, d'un ventre vide ou d'un manque d'eau, donc la séance s'arrête là. Si ça ne passe pas en quelques minutes, si tu perds connaissance ou si tu as mal à la poitrine : appelle le 15 ou le 112. Si ça revient d'une séance à l'autre, vois un médecin.` },
  { id: 'reprisesoin', motif: /(repren|repris|retour).{0,30}(blessure|operation|entorse|fracture)|apres (ma|une|mon) (blessure|operation|fracture|entorse)|\bplatre\b|\bkine\b|\breeducation/, calme: true, humeur: 'calme',
    faits: `Reprise après une blessure : l'accord du médecin ou du kiné d'abord, puis des charges légères, sans douleur, qui montent d'une semaine à l'autre.`,
    gentil: `Prends ton temps, tu ne perds pas ta place.
      Ton corps a déjà fait le plus dur en réparant. On y va doucement.
      Une reprise lente, c'est une reprise qui dure.`,
    muscle: `Le vrai travail de force, là, c'est la patience.
      On reconstruit la base avant de remettre du lourd.
      Reprends la technique à zéro. C'est l'occasion de la rendre propre.`,
    mechant: `Là je rigole pas : tu forces pas, tu fais ce que dit le kiné.
      T'as le droit d'être impatient. T'as pas le droit d'être con. Doucement.
      Les héros qui reprennent trop vite, on les revoit chez le kiné.` },
  { id: 'jeunemuscu', motif: /\b1[0-7] ans\b.{0,40}(muscu|entrain|salle|sport|commenc)|(muscu|poids|salle).{0,30}(croissance|grandir|taille adulte|ado\b|enfant)|(croissance|grandir).{0,20}(muscu|poids)/,
    faits: `Bien encadrée, avec des charges légères et une technique propre, la musculation n'est pas dangereuse pour les cartilages de croissance : c'est la position des pédiatres américains. À éviter pendant la croissance : les charges maximales.`,
    gentil: `C'est un bon âge pour apprendre les mouvements, tranquillement.
      Montre-les à un coach ou à quelqu'un qui sait, ça vaut de l'or.`,
    muscle: `Technique d'abord, charge ensuite. Longtemps ensuite.
      Dix répétitions propres, poids du corps compris. Tu poses les fondations.`,
    mechant: `T'as toute la vie pour mettre lourd. Commence par apprendre à bouger.
      Si tu veux frimer, frime avec une technique parfaite. Personne l'a.` },
  { id: 'ventreplat', motif: /(perd|brul|elimin|enlev|fond)\w*.{0,20}\b(ventre|bide|poignees)|ventre plat|gras (du|au) ventre|abdos? .{0,24}(perdre|bruler|ventre)|localise/,
    faits: `On ne choisit pas l'endroit où on perd : faire des abdos ne fait pas fondre le ventre (13 études réunies, plus de 1 100 personnes, aucun effet local). Ce qui marche, c'est l'ensemble : muscu, marche, repas réguliers, sommeil.`,
    gentil: `Travaille tes abdos pour être plus solide, pas pour une mesure.
      Le corps fait à son rythme. On s'occupe de ce qu'on contrôle.
      Des habitudes simples, tenues longtemps : c'est tout le secret.`,
    muscle: `Abdos deux fois par semaine, comme n'importe quel muscle. Le reste se joue sur la durée.
      On garde les gros exercices et les protéines. Pas de raccourci.
      Oublie les machines miracles. Régularité.`,
    mechant: `Deux cents abdos par jour ? Ça va surtout te donner deux cents raisons d'arrêter.
      La ceinture vibrante, elle allège que ton compte en banque.`,
    trash: `Les vidéos « ventre plat en 7 jours », c'est de la merde en boîte. Voilà, j'ai résumé dix ans d'internet.
      Personne a jamais réussi à dire à son corps où taper dans la réserve. T'es pas aux commandes, désolé, bordel.` },
  { id: 'resultats', motif: /(combien de temps|quand|au bout de combien).{0,34}(resultat|voi[rst]|progres|changement|difference)|(voi[st]|vois) (pas|aucune?|rien|toujours pas).{0,20}(resultat|progres|changement|difference)?$|(pas|aucun) de resultat/,
    faits: `Repère : la force monte dès les premières semaines, parce que le système nerveux apprend. Le volume se voit plutôt après deux ou trois mois réguliers.
      Le meilleur témoin, ce sont tes charges : si elles montent, ton corps change, même quand le miroir ne dit rien.`,
    gentil: `C'est normal de trouver ça long quand on se voit tous les jours.
      Compare-toi à il y a trois mois, pas à hier.
      Tu en es à {total} séances. Chacune compte.`,
    muscle: `Regarde tes chiffres, pas ton reflet.
      {total} séances au compteur. On juge à cinquante.
      Une progression d'un cran par mois, ça fait douze crans par an.`,
    mechant: `Ça fait combien de temps que t'y vas sans sauter une semaine ? Ah.
      {total} séances et tu veux déjà la statue ?`,
    trash: `Tu veux des résultats ou un tour de magie ? {semaine} cette semaine. Fais le calcul, bordel.
      Les résultats arrivent quand t'arrêtes de les attendre comme un colis. Bosse.
      T'as planté la graine hier et tu gueules sur le pot. Arrose et ferme-la.` },
  { id: 'dureeseance', motif: /(combien de temps|duree).{0,20}(dure\w*|seance|entrainement|a la salle)|seance.{0,14}(trop (longue|courte)|dur\w+ combien|de combien)|(1|une|2|deux) ?h(eures?)? .{0,14}(suffi|trop|assez)/,
    faits: `Repère : 45 à 75 minutes, échauffement compris. Une séance de 30 minutes avec deux ou trois gros exercices est déjà une vraie séance.`,
    gentil: `La bonne durée, c'est celle qui rentre dans ta journée.
      Si c'est court, garde les gros exercices et laisse les petits.`,
    muscle: `Le chrono compte moins que les séries dures.
      Repos tenus, téléphone rangé : tu gagnes un quart d'heure.`,
    mechant: `Une heure. Pas une heure plus quarante minutes de papotage.
      Deux heures à la salle dont une et demie sur un banc à regarder le plafond, ça compte pas.`,
    trash: `Le temps de faire tes séries. Si tu dépasses, c'est que tu glandes entre.
      Trois quarts d'heure à fond. Ceux qui restent trois heures, ils louent un banc, ils s'entraînent pas.` },
  { id: 'quandentrainer', motif: /matin ou .{0,8}soir|soir ou .{0,8}matin|meilleure? (moment|heure)|quelle heure.{0,24}(entrain|salle|seance|muscu)|(entrain\w*|seance|muscu) (le|du|tot le) (matin|soir|midi)/,
    faits: `Matin ou soir, les gains sont les mêmes à la fin (11 études réunies). On est souvent un peu plus fort le soir, et le corps s'habitue vite à l'heure choisie.`,
    gentil: `Choisis l'heure où tu as le plus de chances d'y aller vraiment.
      Le matin, c'est fait. Le soir, ça détend. Les deux se valent.
      Prends dix minutes d'échauffement de plus si c'est très tôt.`,
    muscle: `La meilleure heure, c'est toujours la même heure. Fixe-la.
      Le matin, personne ne te vole ton créneau.
      Garde deux ou trois heures avant le coucher si la séance t'excite.`,
    mechant: `Le matin t'as sommeil, à midi t'as faim, le soir t'as plus de jus. Choisis l'excuse que tu veux perdre.
      La meilleure heure ? Celle où t'y vas.`,
    trash: `À l'heure où tu ranges ton téléphone, bordel. Matin, soir, minuit, on s'en fout.
      Tu cherches l'heure parfaite pour éviter toutes les autres. Je te vois.` },
  { id: 'ajeun', motif: /(entrain\w*|seance|muscu|salle|sport|courir|cardio).{0,30}(a jeun|ventre vide|sans (rien |avoir )?mange)|(a jeun|ventre vide).{0,30}(entrain\w*|seance|muscu|salle|sport|courir|cardio)/,
    faits: `S'entraîner à jeun ne fait pas perdre plus de gras à la fin : c'est le total de la semaine qui compte. Pour pousser lourd, une petite collation une heure avant aide souvent.`,
    gentil: `Une banane avant, et tout devient plus facile.
      Si tu te sens bien à jeun, garde la séance courte et de l'eau à portée.
      Au moindre vertige, on s'arrête et on mange.`,
    muscle: `Moteur sans essence, performance en baisse. Mange un truc.
      À jeun, on garde du léger. Le lourd, c'est réservoir plein.`,
    mechant: `Ventre vide et presse à fond ? Mauvaise idée. Mange une banane, héros.
      À jeun, t'es pas un guerrier, t'es quelqu'un qui a oublié son petit-déj.` },
  { id: 'avantseance', motif: /(mang\w+|repas|collation|encas|prendre|quoi).{0,30}avant (la |ma |une |l |d aller |mon |de m )?(a la |en )?(seance|entrain\w*|muscu|salle|sport|training|pousser)/, bouton: ['Voir les idées de repas', '/manger/idees'], suite: ['Une idée de repas', 'Et après la séance ?', 'Le café, bonne idée ?'],
    faits: `Repère : un vrai repas deux à trois heures avant, ou une collation facile à digérer une heure avant. Banane, pain, compote, skyr. Peu de gras et peu de fibres juste avant.`,
    gentil: `Choisis quelque chose que ton ventre connaît.
      Une banane et un verre d'eau, et c'est parti.
      Pas besoin de grand-chose, juste d'un peu de carburant.`,
    muscle: `Glucides avant, protéines dans la journée. Simple.
      Teste toujours la même collation. Zéro surprise le jour du lourd.`,
    mechant: `Pas une raclette, déjà.
      Une banane. Voilà. T'as cru que j'allais t'écrire un menu gastronomique ?`,
    trash: `Un truc qui remonte pas au troisième squat. C'est mon seul critère.
      Du pain, une banane, de l'eau. Et arrête de googler « meal pre-workout optimal », tu perds ton temps.` },
  { id: 'apresseance', motif: /(mang\w+|repas|collation|encas|prendre|quoi|shaker|proteines?).{0,30}apres (la |ma |une |l |mon |m )?(etre )?(seance|entrain\w*|muscu|salle|sport|training)|fenetre (anabolique|metabolique)/, bouton: ['Voir les idées de repas', '/manger/idees'], suite: ['Une idée de repas', 'Combien de protéines ?', 'La whey, c’est utile ?'],
    faits: `Pas besoin de courir après la fameuse demi-heure : à quantité de protéines égale sur la journée, le moment exact ne change presque rien. Ton prochain vrai repas suffit.`,
    gentil: `Prends le temps de te doucher, puis mange tranquillement.
      Des protéines, des féculents, des légumes : un repas normal, quoi.
      Tu as bien travaillé, fais-toi plaisir à table.`,
    muscle: `Protéines et féculents au prochain repas. On recharge.
      Il te reste {pmanque} g de protéines à trouver aujourd'hui. Voilà la cible.`,
    mechant: `Non, tes muscles vont pas tomber si t'as pas bu ton shaker dans le vestiaire.
      Mange. Un repas. Avec une fourchette. Comme les gens.`,
    trash: `Le mec qui court au vestiaire boire son shaker comme si sa vie en dépendait… Respire. T'as toute la journée.
      Bouffe un vrai repas et fous la paix à la « fenêtre ». Elle est grande ouverte.` },
  { id: 'touslesjours', motif: /(tous les jours|chaque jour|7 jours sur 7|7 ?\/ ?7).{0,40}(entrain|muscu|seance|salle|sport|abdos?|pompes?)|(entrain\w*|muscu|seance|salle|sport|abdos?|pompes?).{0,40}(tous les jours|chaque jour|7 jours sur 7|7 ?\/ ?7)/,
    faits: `Possible si les muscles tournent, mais inutile : à nombre de séries égal sur la semaine, la fréquence change peu le résultat. Garde un ou deux jours vraiment tranquilles.`,
    gentil: `Ton envie fait plaisir à voir ! Mais tu grandis aussi les jours de repos.
      Trois ou quatre bonnes séances, et de la marche les autres jours.`,
    muscle: `Le muscle se construit au repos. Le repos fait partie du programme.
      Sept jours sur sept, tu tiens un mois. Quatre jours, tu tiens dix ans.`,
    mechant: `Tous les jours ? Fais déjà ceux que t'as prévus.
      {semaine} cette semaine. On parle de « tous les jours » quand t'auras fini de blaguer ?`,
    trash: `Tous les jours pendant une semaine, puis plus rien pendant six mois. Je connais ce film, il est nul.
      Commence par arrêter d'en sauter, bordel, après tu joueras au stakhanoviste.` },
  { id: 'deuxjours', motif: /(deux|2) jours (de suite|d affilee|consecutifs)|memes? muscles?.{0,24}(demain|jours?|suite|lendemain)|(repos|attendre|temps).{0,20}(meme|un) muscle/,
    faits: `Repère : environ 48 heures avant de retravailler durement le même muscle. Deux jours de suite, aucun souci si tu changes de muscles.`,
    gentil: `Haut un jour, bas le lendemain, et tout le monde se repose à tour de rôle.
      Écoute tes sensations : si le muscle est encore raide, laisse-lui un jour.`,
    muscle: `Alterne. Pendant qu'un groupe bosse, l'autre récupère.
      Deux jours d'affilée, oui. Deux fois les pecs d'affilée, non.`,
    mechant: `Lundi pecs, mardi pecs, mercredi pecs. T'as aussi un dos, tu sais ?
      Change de muscle. T'en as plus de six cents, fais un effort.` },
  { id: 'cardioavant', motif: /cardio.{0,24}(avant|apres|ou apres|meme jour)|(avant|apres).{0,14}cardio|(cardio|courir|course).{0,24}(tue|perd\w*|bouffe|brule|casse|freine).{0,14}(muscle|gain|masse|prise)/,
    faits: `Le cardio ne mange pas tes muscles : sur 43 études, il ne freine ni la force ni le volume. Fais la muscu d'abord si c'est ta priorité, et sépare les deux de quelques heures quand tu peux.`,
    gentil: `Cinq à dix minutes tranquilles avant, pour s'échauffer, et le reste après.
      Deux ou trois petites sorties par semaine, et ton souffle te dira merci.`,
    muscle: `Muscu d'abord, jambes fraîches. Cardio ensuite.
      Un bon cœur, c'est des séries plus longues et des repos plus courts.`,
    mechant: `« Le cardio ça bouffe les gains. » T'es essoufflé dans les escaliers, commence par là.
      T'inquiète pas pour tes gains, dix minutes de vélo vont pas les kidnapper.`,
    trash: `T'as peur de perdre quoi exactement ? Pédale, on fera l'inventaire après.
      Le cardio tue pas les gains. L'absence, si. Bouge.` },
  { id: 'machinesoupoids', motif: /machines?.{0,30}\b(ou|vs|contre|mieux|plutot)\b.{0,30}(libres?|halteres?|barres?)|(poids libres?|halteres?|barres?).{0,30}\b(ou|vs|contre|mieux|plutot)\b.{0,30}machines?|(machines?|poids libres?).{0,20}(servent a rien|inutiles?|mieux)/,
    faits: `Pour le volume, aucune différence : machines et poids libres font grossir pareil. Pour la force, tu progresses surtout sur ce que tu pratiques.`,
    gentil: `Prends celles où tu te sens à l'aise, et ajoute du libre quand tu en as envie.
      Les machines sont parfaites pour apprendre à pousser fort sans stress.`,
    muscle: `Les deux. Un gros exercice libre, puis des machines pour finir le muscle.
      Le muscle ne lit pas l'étiquette. Il sent la tension, c'est tout.`,
    mechant: `Débat éternel de gens qui font ni l'un ni l'autre.
      Celle qui est libre. Et tu y vas maintenant.`,
    trash: `Ton muscle s'en bat les couilles de savoir si c'est une barre ou une poulie. Pousse.
      Trois heures de forum pour savoir quoi faire, zéro minute pour le faire. Magnifique.` },
  { id: 'respirer', motif: /respir/,
    faits: `Souffle pendant l'effort, inspire au retour. Sur une charge lourde, prends de l'air avant de descendre et relâche en remontant. Ne bloque pas longtemps, surtout si tu as de la tension.`,
    gentil: `Au début, compte à voix basse : ça oblige à respirer.
      N'y pense pas trop, l'important est de ne pas rester bloqué.`,
    muscle: `Expire quand tu pousses. Inspire quand tu contrôles.
      Le souffle donne le rythme. Et le rythme fait la série.`,
    mechant: `T'as besoin d'une notice pour respirer. On part de loin.
      Dedans, dehors. Recommence. Voilà, cours terminé.`,
    trash: `Souffle quand ça pousse, bordel, pas quand c'est fini. T'as l'air d'une cocotte-minute.
      Respire. C'est gratuit et ça évite de tomber dans les pommes devant tout le monde.` },
  { id: 'sentirmuscle', motif: /(je |j y )(ne )?sens rien|(sens|sent|senti|ressens?|ressenti) (pas|rien|jamais|plus|que).{0,34}(pecs?|dos|muscles?|fess\w+|epaules?|bras|biceps|triceps|jambes?|travail\w*)|connexion (muscle|esprit)|(comment|mieux) (res)?sentir/,
    faits: `Pour mieux sentir un muscle : baisse la charge de 20 à 30 %, descends en trois secondes, marque une pause d'une seconde là où ça serre. Une série légère avant, pour le réveiller, aide aussi.`,
    gentil: `Ça vient avec la pratique, ne t'inquiète pas.
      Pose un doigt sur le muscle pendant une série légère, tu verras.`,
    muscle: `Moins de charge, plus de contrôle. Deux semaines, et tu le sentiras.
      Pense au coude qui bouge, pas à la main qui serre.`,
    mechant: `Tu sens rien parce que tu balances la charge comme un sac-poubelle. Ralentis.
      Enlève deux plaques et ton ego. Tu vas le sentir.`,
    trash: `Tu fais des quarts de mouvement avec trop lourd et tu sens rien. Quel mystère, bordel.
      Trois secondes à la descente. Tu vas le sentir, et tu vas m'insulter. Parfait.` },
  { id: 'asymetrie', motif: /(bras|cote|jambe|pec|epaule|mollet)s? .{0,30}(plus (fort|faible|gros|petit|costaud)|(que|sur) l autre)|asymetri|desequilibr/,
    faits: `Un petit écart entre droite et gauche est normal. Pour le réduire : des exercices un côté à la fois, en commençant par le plus faible, et le plus fort fait le même nombre de répétitions.`,
    gentil: `Tout le monde a un côté préféré, promis.
      Quelques semaines d'haltères ou de poulie à une main, et ça s'équilibre.`,
    muscle: `Le côté faible décide. L'autre s'aligne.
      Unilatéral en début de séance, avec toute ton énergie.`,
    mechant: `T'as un bras qui bosse et un bras qui regarde. Change les rôles.
      Commence par le côté nul. Et non, l'autre a pas le droit d'en faire plus.` },
  { id: 'mains', motif: /cloques?\b|ampoules?\b|callosit|\bcorne\b|mains? .{0,14}(abim|arrach|en feu|en sang|glisse)/,
    faits: `La corne protège, mais il faut la limer après la douche pour qu'elle ne s'arrache pas. Serre la barre à la base des doigts, pas au milieu de la paume. Une ampoule ouverte : on nettoie, on couvre, on évite les barres deux ou trois jours.`,
    gentil: `Tes mains s'habituent en quelques semaines.
      Des gants ou des sangles, ce n'est pas tricher.`,
    muscle: `Des mains qui ont travaillé. Entretiens-les, c'est ton outil.
      Travaille aussi la prise : reste suspendu à une barre, trois fois trente secondes.`,
    mechant: `Bobo aux mains ? Lime, pansement, et on repart demain.
      C'est de la corne, pas une blessure de guerre.` },
  { id: 'prise', motif: /(prise|poigne|doigts?) .{0,12}(lache|glisse|faible|fatigue)|(renforcer|ameliorer|travailler) .{0,8}(ma |la |sa )?(prise|poigne)\b/, suite: ['Mes avant-bras', 'Combien de repos ?'],
    faits: `Quand la main lâche avant le dos : serre fort dès le départ, sèche tes mains, et travaille la prise en fin de séance, suspension à une barre, trois fois 30 secondes. Pour les séries lourdes, des sangles laissent le dos finir son travail.`,
    gentil: `C'est très courant, et la prise progresse vite.
      Tes avant-bras apprennent encore, laisse-leur quelques semaines.`,
    muscle: `Une main solide, et tout ton tirage monte.
      Serre comme si la barre voulait s'enfuir.`,
    mechant: `Ton dos veut continuer et tes doigts démissionnent. Recadre-les.
      Une poignée de main de poisson mort. On va régler ça.` },
  { id: 'materiel', motif: /\bgants?\b|magnesie|\bsangles?\b|\bstraps?\b|ceinture (de |pour )?(force|muscu|la muscu|le squat)|(besoin|faut|mettre|acheter|prendre|quelle?).{0,14}(ceinture|chaussures?|genouilleres?)|chaussures? (pour|de) (muscu|la salle|squat|training)/,
    faits: `Utile dans l'ordre : des chaussures stables à semelle ferme, une serviette, une gourde. Les sangles servent quand la main lâche avant le dos. La ceinture, seulement sur du très lourd et une fois la technique acquise.`,
    gentil: `Commence sans rien, tu verras bien ce qui te manque.
      Du simple et du confortable, c'est parfait.`,
    muscle: `Le matériel aide celui qui bosse déjà. Bosse d'abord.
      Semelle ferme au squat, jamais des chaussures de course toutes molles.`,
    mechant: `Ceinture, gants, bandes, genouillères… pour soulever 20 kg. T'as oublié l'armure.
      Achète rien. Fais dix séances. On en reparle.` },
  { id: 'hygiene', motif: /transpir|\bsueur\b|je (pue|schlingue)|sens mauvais|\bodeurs?\b|deodorant|(oublie|sans|ma|une) serviette/,
    faits: `Transpirer, c'est le système de refroidissement qui marche, pas une mesure du travail. Serviette sur les bancs, tenue lavée à chaque séance, et bois pour remplacer ce que tu perds.`,
    gentil: `C'est naturel, personne ne t'en voudra. Une serviette et tout va bien.
      Un t-shirt de rechange dans le sac, et tu repars à neuf.`,
    muscle: `Ça coule, donc ça chauffe. Essuie le banc et continue.
      Serviette obligatoire. Question de respect.`,
    mechant: `Transpirer, oui. Laisser une flaque sur le banc, non. Serviette.
      Lave ta tenue. Le « elle a servi qu'une fois », on le sent tous.`,
    trash: `Ton sac de sport est devenu un écosystème. Vide-le, bordel, y a un truc vivant au fond.
      Le banc est pas une éponge. Serviette, ou je te dénonce.` },
  { id: 'froidsauna', motif: /(douche|bain|eau) (froide|glacee?)|bain de glace|cryo|\bsauna|hammam/,
    faits: `Le bain glacé juste après la muscu réduit un peu la prise de muscle, d'après les études réunies en 2024. Garde-le pour les jours sans muscu. Le sauna détend, mais bois beaucoup et sors au moindre malaise.`,
    gentil: `Une douche tiède et un bon repas récupèrent déjà très bien.
      Si le froid te fait du bien au moral, garde-le loin de la séance.`,
    muscle: `Pas de glace derrière une séance de volume. Sommeil et assiette d'abord.
      Le froid forge peut-être le mental. Le muscle, lui, préfère dormir.`,
    mechant: `Tu veux souffrir ? J'ai des squats. C'est plus utile que ton bac à glaçons.
      Bain glacé filmé pour les réseaux et zéro séance. On t'a vu.` },
  { id: 'politesse', motif: /(partag|alterner|pret[et]\w*).{0,20}(machine|banc|cage|barre|appareil)|(gens|mec|meuf|type|gars|quelqu un|il|ils|on).{0,24}(squatte|monopolise|range (pas|jamais|rien)|me (parle|colle|regarde))|rang\w+ (les|ses|mes|leurs) (poids|halteres|disques)|regles? (de|a) la salle/,
    faits: `Les règles qui évitent les histoires : on range ses poids, on essuie, on laisse alterner entre deux séries. Et pour une machine squattée, la phrase magique : « Il te reste combien de séries ? »`,
    gentil: `Demande avec le sourire, neuf fois sur dix ça se passe très bien.
      Propose d'alterner, c'est souvent le début d'une bonne discussion.`,
    muscle: `Poli, direct, bref. « On alterne ? » Et c'est réglé.
      Prends une autre machine en attendant. Dis-moi laquelle est occupée, je te trouve une remplaçante.`,
    mechant: `Celui qui range pas ses disques, c'est le même qui laisse le micro-ondes à 0:01. Aucun respect.
      Demande-lui combien de séries il lui reste. Il va pas te mordre.`,
    trash: `Quinze minutes sur la machine à répondre à ses messages. Va le voir et dis-lui « il te reste combien de vidéos ? »
      Les gens qui rangent pas leurs poids méritent des chaussettes mouillées à vie. Range les tiens, toi.` },
  { id: 'maison', motif: /(entrain\w*|seance|exos?|exercices?|muscu\w*|sport|faire|fais).{0,30}(chez (moi|soi)|a la maison|sans (materiel|machines?|salle|equipement)|dans ma chambre|dans mon appart)|sans materiel|(au )?poids du corps/, suite: ['Un défi', 'Mes pompes n’avancent pas', 'Motive-moi'],
    faits: `Séance sans matériel, quatre tours : 10 à 15 pompes, 15 squats, 10 fentes par jambe, 30 secondes de gainage, une minute de repos. Pour durcir : descends en trois secondes.`,
    gentil: `Ton salon fait une très bonne salle, et il n'y a pas la queue.
      Un sac à dos rempli de livres, et voilà des charges.`,
    muscle: `Le sol, un mur, une chaise. Tu as tout.
      Pas de matériel, pas d'excuse. On compte les tours.`,
    mechant: `Même sans salle t'as plus d'excuse. Par terre. Dix pompes. Je compte.
      Pousse la table basse. Elle servait qu'à poser tes pieds.`,
    trash: `Ton tapis sert à autre chose qu'à ramasser des miettes. Descends dessus. Dix pompes, bordel.
      Zéro trajet, zéro queue, zéro abonnement. Trouve-moi une excuse, vas-y, je me marre.` },
  { id: 'premieretraction', motif: /(premiere|reussir|arrive (pas|jamais|a rien)|progresser?|passer|zero|0|une seule).{0,30}tractions?|tractions? .{0,24}(arrive (pas|jamais)|trop dur|impossible|progresse|stagne)/, bouton: ['Voir les machines du dos', '/machines?m=dos'],
    faits: `Vers la première traction : 1. la machine d'assistance, en réduisant l'aide petit à petit. 2. Des négatives : tu montes avec une chaise, tu descends en 5 secondes. 3. Le tirage vertical. Deux fois par semaine.`,
    gentil: `C'est un des exercices les plus durs. T'y attaquer, c'est déjà fort.
      Chaque descente contrôlée te rapproche de la première.`,
    muscle: `Négatives, assistance, tirage. Deux fois par semaine, et elle tombe.
      Cherche la première. Les dix suivantes viendront toutes seules.`,
    mechant: `Zéro traction aujourd'hui. Une dans quelques semaines. À condition d'y aller, évidemment.
      Tu descends en cinq secondes. En CINQ. Pas en chute libre.`,
    trash: `La barre se fout de tes excuses. Tu montes avec une chaise, tu descends lentement, tu recommences, bordel.
      Agiter les jambes comme un poisson, c'est pas une traction, c'est un appel au secours. Descente lente.` },
  { id: 'pompesplus', motif: /combien de pompes|(premiere|reussir|arrive (pas|jamais)|progresser?|plus de|ameliorer|avancent (pas|plus)|bloque).{0,24}pompes?|pompes? .{0,24}(arrive (pas|jamais)|trop dur|avancent? (pas|plus)|progresse|stagne|bloque)/,
    faits: `Trois fois par semaine : 4 séries, en t'arrêtant deux répétitions avant de casser la ligne du dos. Trop dur ? Mains sur un banc. Trop facile ? Pieds surélevés ou descente en trois secondes.`,
    gentil: `Une de plus par semaine, et dans trois mois tu ne te reconnais pas.
      Commence mains surélevées, il n'y a aucune honte.`,
    muscle: `Corps gainé, poitrine en bas, bras tendus en haut. Que du complet.
      Petites séries fraîches, souvent. C'est comme ça que ça monte.`,
    mechant: `Une pompe, ça descend jusqu'en bas. Ce que tu fais, c'est un hochement de tête.
      Dix propres. Je préfère dix propres à trente de travers.` },
  { id: 'genousquat', motif: /genoux?.{0,34}(depass|pointe|orteil|rentr\w+|craqu)|descendre.{0,20}(squat|plus bas|assez bas)|squat.{0,24}(bas|profond|genou|talon)|talons?.{0,14}(decoll|levent?|leve)/,
    faits: `Le genou peut dépasser la pointe du pied, c'est normal chez beaucoup de gens. Ce qui compte : talons au sol, genoux dans l'axe des pieds, dos neutre. Descends aussi bas que tu restes propre.`,
    gentil: `Une petite cale sous les talons aide beaucoup au début.
      Filme-toi de profil, tu verras tout de suite ce qui se passe.`,
    muscle: `Talons ancrés, genoux poussés vers l'extérieur, buste fier.
      Amplitude d'abord, charge ensuite. Toujours.`,
    mechant: `Un quart de squat avec le double de charge, c'est toujours un quart de squat.
      Descends. Non, plus bas. Voilà, ça c'était un squat.`,
    trash: `Tu plies les genoux de trois centimètres et t'appelles ça un squat. T'as salué la barre, bordel, c'est tout.
      Enlève des disques et descends pour de vrai. La honte dure dix secondes, le résultat reste.` },
  { id: 'lourdleger', motif: /(lourd|leger).{0,24}\b(ou|vs|et)\b.{0,24}(lourd|leger|series? longues?)|series? longues?|(mieux|faut).{0,12}(lourd|leger)\b/,
    faits: `Pour le volume, 6 à 20 répétitions marchent toutes, si la fin de la série est vraiment dure. Pour la force, il faut du lourd : 3 à 6. Mélange : lourd sur les gros exercices, plus léger sur les petits.`,
    gentil: `Alterne, c'est plus agréable et ça ménage les articulations.
      Choisis la charge qui te laisse deux répétitions en réserve.`,
    muscle: `Lourd et propre d'abord. Léger et brûlant pour finir.
      La charge change. L'effort, jamais.`,
    mechant: `Lourd, ça veut pas dire de travers. Léger, ça veut pas dire en bâillant.
      Si tu peux parler pendant la série, c'est trop léger. Tais-toi et pousse.` },
  { id: 'changerprogramme', motif: /(chang\w+|varier|modifier).{0,20}(de |mon |mes |le )?(programme|routine|exercices?|exos?)|(garder|combien de temps).{0,24}(programme|routine|memes? exercices?)|choc musculaire|muscles? .{0,12}s habitue/, bouton: ['Mes routines', '/routines'],
    faits: `Repère : garde le même programme 8 à 12 semaines, tant que les charges montent. Change un exercice quand il stagne, qu'il fait mal ou qu'il t'ennuie. Pas tout à la fois.`,
    gentil: `Un petit changement suffit souvent à retrouver l'envie.
      Remplace un seul exercice et garde le reste, tu verras mieux ce qui marche.`,
    muscle: `Si ça monte, on ne touche à rien.
      Changer toutes les semaines, c'est débuter toutes les semaines.`,
    mechant: `T'as déjà testé de le FINIR, ton programme, avant d'en changer ?
      Le meilleur programme ? Celui que t'as abandonné il y a trois semaines.`,
    trash: `« Choquer le muscle »… Commence par le saluer deux fois par semaine, on verra pour le choc après.
      Sept programmes en deux mois, zéro terminé. C'est plus de la muscu, c'est une collection de timbres.` },
  { id: 'ordre', motif: /ordre .{0,20}(exercices?|exos?|seance)|(quel|quoi).{0,20}(en premier|d abord)|commenc\w+ par (quel|quoi).{0,20}(exercice|exo|muscle|machine)?/,
    faits: `Du plus dur au plus simple : gros exercices d'abord (presse, squat, développé, tirage), petits ensuite (biceps, triceps, mollets), abdos à la fin. Si un muscle est ta priorité, il passe en premier.`,
    gentil: `Tes routines sont déjà rangées comme ça, tu peux les réorganiser à ta main.
      Si la première machine est prise, inverse deux exercices, rien de grave.`,
    muscle: `Le lourd au début, réservoir plein. Le détail à la fin.
      Ce qui passe en premier progresse le plus. Choisis.`,
    mechant: `Pas par les biceps. Je t'ai vu venir.
      Par ce que t'as le moins envie de faire. Comme d'habitude.` },
  { id: 'perdremuscle', motif: /(perd\w*|fond\w*).{0,20}(muscles?|force|gains?|acquis|tout)\b.{0,30}(arret|pause|vacances|semaine|repos)?|memoire musculaire|si j arrete/,
    faits: `Une à deux semaines d'arrêt ne changent presque rien. La force tient plusieurs semaines, et ce qui se perd revient bien plus vite que la première fois. En pause, garde tes protéines et marche.`,
    gentil: `Tes efforts ne s'effacent pas en quelques jours, promis.
      Une pause fait parfois même du bien.`,
    muscle: `Une séance par semaine suffit à garder l'essentiel.
      Le muscle a de la mémoire. Rappelle-lui qui tu es.`,
    mechant: `Tu perds pas du muscle en trois jours. Tu perds l'habitude. C'est pire.
      Détends-toi. Ça fond pas comme un glaçon.` },
  { id: 'pasdecourbature', motif: /(pas|plus|aucune?|jamais|sans) .{0,14}courbatures?|courbatures?.{0,30}(bon signe|normal|preuve|bien travaill|utile|obligatoire)/,
    faits: `Pas de courbatures ne veut pas dire séance ratée. Elles viennent surtout de la nouveauté. Ce qui dit que tu progresses : la charge ou les répétitions qui montent.`,
    gentil: `C'est même plutôt bon signe : ton corps s'est adapté.
      Regarde tes chiffres, ils te diront la vérité.`,
    muscle: `La douleur n'est pas un résultat. La barre, si.
      Tu récupères bien. Profites-en pour pousser.`,
    mechant: `Tu regrettes de pas avoir mal ? T'es quand même un sacré numéro.
      Ajoute un cran, si tu t'ennuies. On va arranger ça.` },
  { id: 'avecourbatures', motif: /(entrain\w*|seance|salle|muscu|y aller).{0,30}(avec|malgre).{0,12}courbatures?|courbatures?.{0,24}(entrain\w*|seance|salle|y aller|quand meme|je fais quoi)/,
    faits: `Courbatures légères : tu peux t'entraîner, l'échauffement les calme. Muscle très raide ou qui fait mal au toucher : travaille autre chose et reviens-y dans un jour ou deux.`,
    gentil: `Une séance douce ou un autre groupe, et ton corps te remerciera.
      Marche un peu aujourd'hui, ça aide vraiment.`,
    muscle: `On tourne : les muscles frais bossent, les autres récupèrent.
      Échauffement long. Si ça passe, on y va. Sinon, on change de groupe.`,
    mechant: `T'as mal aux jambes ? Ça tombe bien, t'as aussi des bras.
      Des courbatures, c'est pas un arrêt maladie.` },
  { id: 'crampe', motif: /crampes?\b/, calme: true, humeur: 'explique',
    faits: `Étire doucement le muscle et tiens 20 à 30 secondes, puis marche un peu. Bois. Si les crampes reviennent souvent, la nuit surtout, parles-en à un médecin ou un pharmacien.`,
    gentil: `Aïe. Respire, ça va passer.
      Garde le muscle allongé, sans à-coup.`,
    muscle: `On étire, on souffle, on relâche. Puis on baisse la charge.
      Muscle fatigué, muscle qui crampe. On calme le jeu.`,
    mechant: `Ton mollet vient de poser sa démission. Étire-le, négocie.
      Ouais, ça fait un mal de chien. Étire, attends, et force pas dessus tout de suite.` },
  { id: 'pointcote', motif: /points? de cote/, calme: true, humeur: 'explique',
    faits: `Ralentis, appuie avec la main là où ça pique et souffle longuement. Pour l'éviter : pas de gros repas dans les deux heures avant, et un départ plus lent.`,
    gentil: `Ça passe vite. Marche une minute, puis repars tranquille.`,
    muscle: `Ralentis, souffle, repars. On ne s'arrête pas pour si peu.`,
    mechant: `T'es parti comme un lapin. Pars comme une tortue, tu finiras.` },
  { id: 'posture', motif: /posture|dos rond|me tenir droit|(assis|bureau).{0,20}(toute la journee|8 ?h|des heures)|je suis (tout )?voute/,
    faits: `Aucune position n'est parfaite, c'est rester immobile qui raidit. Lève-toi toutes les heures, et muscle le haut du dos : rowing, tirage vers le visage, deux fois par semaine.`,
    gentil: `Deux minutes debout maintenant, et tu te sentiras déjà mieux.
      Roule les épaules en arrière cinq fois. Voilà, c'est un début.`,
    muscle: `Un dos fort tient droit sans y penser.
      Rowing, face pull, gainage. La posture suit.`,
    mechant: `Tu me lis plié en deux sur ton téléphone. Redresse-toi. Oui, maintenant.
      T'es assis en point d'interrogation. Fais du rowing.` },
  { id: 'tropmuscle', motif: /(devenir|etre|finir|peur).{0,16}trop (muscle|musclee|gros|grosse|massif|massive|carre)/,
    faits: `On ne devient pas énorme par accident : prendre quelques kilos de muscle demande des mois de travail et de repas réguliers. Tu pourras toujours t'arrêter à ce qui te plaît.`,
    gentil: `Tu gardes les commandes du début à la fin.
      Beaucoup de force et de confiance, voilà ce qui arrive en premier.`,
    muscle: `Personne ne s'est réveillé trop fort un matin. Pousse tranquille.
      Tu décides de la charge, du volume, et de l'arrivée.`,
    mechant: `C'est comme refuser de conduire par peur de gagner la Formule 1.
      T'as fait {total} séances. Je crois qu'on a encore un peu de marge.` },
  { id: 'ennuiseance', motif: /(seances?|muscu|programme|routine|salle).{0,24}(ennuy|m ennuie|chiant|monotone|lass|toujours pareil)|(marre|lasse?) (de |du )(mon |ma |la |toujours )?(programme|routine|salle|muscu|memes?)/, bouton: ['Changer de routine', '/routines'], suite: ['Un défi', 'Quand changer de programme ?', 'Motive-moi'],
    faits: `Pour casser la routine sans perdre tes progrès : garde tes deux gros exercices et change tout le reste, ou bats une seule répétition par séance. Un but petit et précis, ça réveille.`,
    gentil: `Une nouvelle playlist et une machine jamais essayée, et ça repart.
      Demande-moi un défi, j'en ai plein.`,
    muscle: `Donne-toi un chiffre à battre. L'ennui disparaît.
      Change l'ordre, change la salle, garde l'effort.`,
    mechant: `Tu t'ennuies ? Ajoute 5 kg. Tu vas voir comme ça devient passionnant.
      La muscu t'amuse plus ? Elle est pas là pour te divertir. Elle est là pour marcher.` },
  { id: 'pump', motif: /congestion|\bpump\b/,
    faits: `La congestion, c'est le sang qui afflue pendant la série. Agréable, mais ce n'est pas une preuve de progrès : elle part en une heure ou deux.`,
    gentil: `Profites-en, c'est un petit cadeau de fin de séance.`,
    muscle: `Bonne sensation, bon moral. La charge reste le juge.`,
    mechant: `Prends ta photo, t'as une heure avant que ça dégonfle.
      Le pump, c'est une location. Le muscle, c'est un achat. Continue de payer.` },
  { id: 'fessiers', motif: /\bfess\w*/, faible: true, bouton: ['Machines fessiers', '/machines?m=fessiers'],
    faits: `Les plus efficaces : hip thrust, presse pieds hauts, fentes, soulevé de terre roumain. Serre une seconde en haut, et pousse dans les talons.`,
    gentil: `Deux exercices par semaine suffisent pour bien commencer.`,
    muscle: `C'est le moteur du corps. On ne le laisse pas au parking.`,
    mechant: `Ils servent pas qu'à t'asseoir. Même si on dirait.` },
  { id: 'epaules', motif: /\bepaules?\b|deltoide/, faible: true, bouton: ['Machines épaules', '/machines?m=epaules'],
    faits: `Trois faisceaux à travailler : l'avant (déjà pris par les développés), le côté (élévations latérales) et l'arrière (oiseau, face pull). Les deux derniers sont souvent oubliés.`,
    gentil: `Reste léger sur les élévations, c'est la forme qui compte.`,
    muscle: `Côté et arrière, 10 à 15 répétitions, lentement. C'est là que ça se joue.`,
    mechant: `Balancer les haltères avec les hanches, ça travaille surtout le ridicule.` },
  { id: 'mollets', motif: /\bmollets?\b/, faible: true, bouton: ['Machines mollets', '/machines?m=mollets'],
    faits: `Pause d'une seconde en bas, étiré, et une seconde en haut. Debout (jambes tendues) et assis (genoux pliés), 10 à 20 répétitions, deux ou trois fois par semaine.`,
    gentil: `Ils sont têtus, mais ils finissent par écouter.`,
    muscle: `Amplitude complète. Pas de rebond. Ils n'ont pas l'habitude, justement.`,
    mechant: `Tu fais trois petits sauts et tu râles qu'ils bougent pas. Descends jusqu'en bas.` },
  { id: 'avantbras', motif: /avant bras|\bpoigne\b|\bgrip\b/, faible: true,
    faits: `Pour la poigne : rester suspendu à une barre 30 secondes, porter des haltères lourds en marchant, curls marteau. Deux ou trois séries en fin de séance suffisent.`,
    gentil: `Ils travaillent déjà à chaque tirage, un petit bonus suffit.`,
    muscle: `Suspends-toi. Compte. Bats ton temps la semaine prochaine.`,
    mechant: `Ouvrir des bocaux, ça compte pas comme entraînement. Suspends-toi à la barre.` },
  { id: 'trapezes', motif: /trapezes?\b|\bnuque\b/, faible: true,
    faits: `Les trapèzes montent les épaules et tiennent les omoplates. Rowing et tirages en font déjà beaucoup. Pour insister : shrugs, face pull, et marche avec des haltères lourds.`,
    gentil: `Pense aussi à les détendre, ils gardent le stress de la journée.`,
    muscle: `Monte, tiens une seconde, redescends lentement. Pas de cercles.`,
    mechant: `Hausser les épaules, tu fais ça toute la journée quand je te parle. Mets des haltères dans les mains.` },
  { id: 'souleve', motif: /souleve(r)? de terre|deadlift|\bsdt\b/, faible: true,
    faits: `Barre au-dessus du milieu du pied, dos plat, ventre serré, et on pousse le sol au lieu de tirer la barre. Commence léger : 3 séries de 5 à 8, une fois par semaine suffit.`,
    gentil: `Fais-toi regarder par quelqu'un qui sait, au moins la première fois.`,
    muscle: `Verrouille le dos avant que la barre décolle. Ensuite, pousse.`,
    mechant: `Dos rond de chat fâché ? Pose. Enlève des disques. Recommence.` },
  { id: 'cuisses', motif: /\bcuisses?\b|quadri\w*|ischios?\b|adducteurs?|\bsquats?\b/, faible: true, bouton: ['Machines cuisses', '/machines?m=cuisses'],
    faits: `Équilibre l'avant et l'arrière : presse ou squat et leg extension pour le quadriceps, leg curl et soulevé de terre roumain pour les ischios. Le même nombre de séries des deux côtés.`,
    gentil: `C'est fatigant, c'est normal : ce sont tes plus gros muscles.`,
    muscle: `Les jambes portent tout le reste. On les respecte, on les charge.`,
    mechant: `Le jour des jambes existe. Il est dans ton calendrier. Entre « jamais » et « la semaine pro ».
      Trembler dans l'escalier après, c'est le reçu. Garde-le.` },
]
