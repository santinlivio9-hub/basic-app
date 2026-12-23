import type { Cible } from '../cibles.ts'

const PARTIE = 'bras|poignet|cheville|jambe|genou|doigts?|main|pied|epaule|coude|clavicule|orteil|dos|cote|nez|tete'

/** Sujets relevés en essayant des messages de tous les jours. */
export const ENCORE: Cible[] = [
  { id: 'accident', motif: new RegExp(`\\b(casse|fracture|foule|deboite|luxe|tordu|dechire|ouvert|ecrase|coince) (le|la|un|une|mon|ma|l) (${PARTIE})\\b|je me suis (coupe|brule|blesse|fait mal)|je saigne`), avant: true, calme: true, humeur: 'calme', suite: ['Merci'],
    fixe: `Là, on arrête tout et on fait regarder ça. Déformation, engourdissement, gonflement rapide, choc à la tête ou saignement qui ne s'arrête pas : appelle le 15 ou le 112. Sinon, vois un médecin rapidement, et aucune séance dessus sans son accord.` },
  { id: 'imagedesoi', motif: /me sens (trop |vraiment |super |tellement )?(gros|grosse|moche|maigre|laide?|difforme)|(aime|supporte) (pas|plus) (mon corps|mon physique|mon reflet)|complexe\w* (par|de|sur)|j ai (un|des|trop de) complexes?/, avant: true, calme: true, humeur: 'calme', suite: ['Merci', 'Une blague'],
    fixe: `Je ne juge pas ton corps, et je suis désolé que tu te sentes comme ça aujourd'hui. Beaucoup de gens passent par là, même ceux qu'on ne soupçonne pas. Ici on regarde ce que ton corps sait faire, pas à quoi il ressemble. Si ça prend beaucoup de place dans ta tête ou dans ton assiette, parles-en à quelqu'un de confiance ou à un médecin.` },
  { id: 'tremble', motif: /trembl\w*/, avant: true, calme: true, humeur: 'explique', suite: ['Combien de repos ?', 'Je mange quoi avant la séance ?'],
    faits: `Un muscle qui tremble en fin de série, c'est normal : il fatigue. Si c'est tout le corps, avec des sueurs froides ou la tête qui tourne : on arrête, on s'assied, on mange quelque chose de sucré. Si ça ne passe pas, appelle le 15.`,
    gentil: `Rien d'inquiétant si ça s'arrête avec la série.
      Pose la charge et souffle un peu.`,
    muscle: `Le muscle parle. Écoute-le, puis repose-toi deux minutes.
      Tremblement en fin de série : tu étais près de la limite.`,
    mechant: `Tu vibres comme un téléphone. Pose ça et respire.
      Ça tremble, donc ça travaille. Pause, et on voit.` },
  { id: 'essouffle', motif: /essouffl\w*|a bout de souffle|(plus|pas) de souffle|manque de souffle|hors d haleine/, calme: true, humeur: 'explique', suite: ['Le cardio, c’est utile ?', 'Combien de repos ?'],
    faits: `Être à bout de souffle après une grosse série de jambes est normal, ça passe en une à deux minutes. Pour progresser : 20 à 30 minutes de cardio facile, deux fois par semaine, à une allure où tu peux parler. Un souffle court au repos ou une douleur à la poitrine, c'est le 15.`,
    gentil: `Prends ton temps, rien ne presse entre deux séries.
      Le souffle revient vite avec un peu de pratique.`,
    muscle: `Mains sur les hanches, longue expiration. On repart quand c'est calme.
      Le cœur suit l'entraînement, comme le reste.`,
    mechant: `Deux étages et c'est la fin du monde ? On va arranger ça.
      Souffle. Non, pas « soupire ». Souffle.` },
  { id: 'feculents', faible: true, motif: /\b(riz|pates|patates?|pommes? de terre|avoine|semoule|quinoa|feculents?|glucides?|pain)\b/, humeur: 'explique', suite: ['Une idée de repas', 'Les féculents le soir ?'],
    faits: `Riz, pâtes, pommes de terre, avoine : tous se valent pour s'entraîner. La pomme de terre cale davantage, le riz se digère facilement, les versions complètes apportent plus de fibres. Alterne selon tes goûts.`,
    gentil: `Aucun mauvais choix là-dedans, régale-toi.
      C'est ton carburant, garde-le.`,
    muscle: `Les féculents portent la séance. Un à chaque repas, selon ton quota.
      Pas de guerre riz contre pâtes. Les deux gagnent.`,
    mechant: `Le débat riz contre pâtes a détruit plus d'amitiés que le foot. Mange les deux.
      Le riz n'a pas de pouvoir magique. Les pâtes non plus. Toi non plus. Au boulot.` },
  { id: 'chocolat', faible: true, motif: /chocolat|gateaux?\b|glace\b|dessert|viennoiserie|croissant|nutella/, humeur: 'content', suite: ['Une idée de repas', 'Il me reste combien ?'],
    faits: `Aucun aliment n'est interdit : deux carrés de chocolat ou un dessert entrent très bien dans une journée. Note-le, savoure-le, et garde des protéines au repas.`,
    gentil: `Fais-toi plaisir, c'est permis.
      La vie sans dessert, je ne la recommande pas.`,
    muscle: `Ça rentre dans le quota ? Alors c'est réglé.
      Plaisir compris dans le plan.`,
    mechant: `Deux carrés, j'ai dit. Pas deux tablettes « pour goûter ».
      Mange-le, et arrête de lui demander pardon.` },
  { id: 'memerepas', motif: /(mange|repas|bouffe).{0,24}(la meme chose|pareil|les memes)|toujours le meme (repas|plat)|marre du (riz|poulet)/, avant: true, humeur: 'pense', suite: ['Une idée de repas', 'J’aime pas les légumes'],
    faits: `Pour varier sans te compliquer : garde la structure (protéines, féculent, légumes) et change une seule chose à la fois. Poulet au curry, œufs façon omelette, lentilles, saumon. L'épice change tout pour zéro calorie.`,
    gentil: `On met un peu de couleur là-dedans ? J'ai plein d'idées.
      Une nouvelle recette par semaine, c'est déjà beaucoup.`,
    muscle: `La routine, c'est efficace. L'ennui, non. Change la sauce.
      Trois repas de base, trois variantes. Neuf plats.`,
    mechant: `Poulet-riz nature depuis des mois ? Même le poulet s'ennuie.
      Le paprika existe. Je te laisse vérifier.` },
  { id: 'pascuisiner', motif: /(flemme|envie|courage|temps) .{0,6}(de |pour )?(cuisiner|faire a manger|preparer a manger)|sais pas cuisiner|nul en cuisine/, avant: true, humeur: 'explique', suite: ['Une idée de repas', 'Des gamelles pour la semaine'],
    faits: `Repas sans cuisiner : une boîte de thon ou des œufs, un sachet de riz express, des légumes surgelés ou en boîte, un yaourt. Cinq minutes, une assiette, et environ 30 g de protéines.`,
    gentil: `Ce soir, on fait simple, et c'est très bien comme ça.
      Même les grands chefs ont des soirs comme ça.`,
    muscle: `Zéro cuisine, mais pas zéro repas. On assemble.
      Micro-ondes, boîte, assiette. Exécution.`,
    mechant: `Ouvrir une boîte de thon, tu sais faire ? Voilà ton dîner.
      Cinq minutes. T'en as passé dix à m'écrire.` },
  { id: 'meilleurexo', motif: /meilleure?s? (exercices?|exos?|machines?|mouvement)(?!.{0,16}(pec|dos|epaule|bras|bicep|tricep|abdo|cuisse|jambe|fessier|mollet))/, humeur: 'explique', bouton: ['Voir les machines', '/machines'], suite: ['Exercice pour le dos', 'Exercice pour les épaules'],
    faits: `Le meilleur exercice, c'est celui que tu sens bien, qui ne fait pas mal et que tu peux charger petit à petit. S'il faut en garder cinq : une presse ou un squat, un développé, un tirage, une charnière de hanche, un gainage.`,
    gentil: `Il y en a plein de bons, on va trouver les tiens.
      Celui que tu aimes a déjà une longueur d'avance.`,
    muscle: `Les gros mouvements d'abord. Toujours.
      Pousser, tirer, plier les jambes. Tout est là.`,
    mechant: `Le meilleur, c'est celui que tu fais. Le pire, celui que tu regardes en vidéo.
      Celui que t'évites. Je sais que t'as un nom en tête.` },
  { id: 'equilibre', motif: /(fais?|fait|bosse|travaille) (que|jamais|pas) (de |du |des |le |la |les )*(pecs|pectoraux|bras|biceps|dos|jambes|abdos|cuisses|mollets)|(deteste|aime pas|hais) (le |la |les |faire )*(dos|jambes|squats?|cardio|mollets|abdos)/, avant: true, humeur: 'explique', suite: ['Quels muscles j’ai négligés ?', 'Exercice pour le dos'],
    faits: `Repère simple : autant de séries pour tirer que pour pousser, et les jambes au moins une fois par semaine. Pour l'exercice que tu n'aimes pas, prends sa version la plus agréable et mets-le en premier. Demande-moi « quels muscles j'ai négligés ».`,
    gentil: `On a tous nos préférés. On ajoute juste un peu du reste ?
      Deux exercices suffisent pour rééquilibrer en douceur.`,
    muscle: `Un corps solide pousse, tire et se tient debout. Les trois.
      Le point faible devient la priorité. C'est la règle.`,
    mechant: `Laisse-moi deviner : pecs, biceps, miroir, maison. Un classique.
      Ah, le muscle qu'on aime pas. Donc le prochain exercice, tu le connais.` },
  { id: 'etreforme', motif: /(veux|voudrais|aimerais) .{0,4}(etre|devenir|avoir|retrouver) .{0,10}(forts?|forte|forme|sante|muscle|costaud|athletique|endurant|souple)|(gagner|prendre|avoir) (de la|en|plus de) force/, humeur: 'fort', suite: ['Combien de séances par semaine ?', 'Je veux me fixer un but'],
    faits: `Le plan de base : deux à quatre séances par semaine, les gros mouvements en premier, un petit cran de plus dès que toutes tes séries passent, 7 heures de sommeil et des protéines à chaque repas. Fais ça trois mois, et regarde tes chiffres.`,
    gentil: `Très beau projet. On y va pas à pas, ensemble.
      Tu as déjà commencé, en vrai.`,
    muscle: `Objectif reçu. Régularité, charge, repos. On déroule.
      Fort, ça se construit cran par cran.`,
    mechant: `« Je veux. » Bien. Et la séance de cette semaine, elle en pense quoi ?
      Tout le monde veut. Montre-moi que toi, tu fais.` },
  { id: 'seulsalle', motif: /(entraine|vais a la salle|fais ma seance) (tout |toute )?seule?\b/, avant: true, humeur: 'fort', suite: ['Un partenaire, ça aide ?', 'Une playlist'],
    faits: `Seul à la salle, trois réflexes : barres de sécurité réglées dans la cage, pas d'échec au développé couché avec une barre, et une séance écrite avant d'arriver. Les machines guidées sont parfaites pour pousser fort sans personne.`,
    gentil: `Et tu y vas quand même, bravo ! Moi, je t'accompagne.
      Beaucoup préfèrent ça : ton rythme, ta musique.`,
    muscle: `Seul, tu apprends à compter sur toi. C'est une force.
      Pas de bavardage, tout dans la barre.`,
    mechant: `Personne pour voir les reps que tu sautes. À part moi. Je vois tout.
      Seul ? Et moi, je suis un porte-clés ?` },
  { id: 'lapin', motif: /(pote|copain|copine|ami|amie|partenaire).{0,10}(m a )(lache|plante|abandonne|pose un lapin)|pose un lapin/, avant: true, humeur: 'blase', suite: ['Je m’entraîne seul', 'Une playlist'],
    gentil: `Oh, dommage. Ça ne t'empêche pas d'y aller, et je viens avec toi.
      Pas cool… On se fait une petite séance quand même ?`,
    muscle: `Le plan ne change pas. Il manque juste un spectateur.
      Séance seul : plus courte, plus dense.`,
    mechant: `{qui} se défile, et toi tu y vas. Devine qui va frimer la semaine prochaine.
      Parfait. Une excuse de moins à partager.` },
  { id: 'nouvellesalle', motif: /(change|changer) de (salle|club)|nouvelle salle|nouveau club/, humeur: 'explique', bouton: ['Ouvrir les réglages', '/moi'], suite: ['Trop de monde', 'Comment ajouter une machine ?'],
    faits: `Ajoute le club dans Réglages, « Ajouter un club » : ses machines et ses charges sont gardées à part. Les plaques ne pèsent pas pareil d'une marque à l'autre, repars un cran plus bas la première fois.`,
    gentil: `Nouveau décor, nouvelle envie ! Prends une séance pour faire le tour.
      Chouette, tu vas découvrir plein de machines.`,
    muscle: `Séance de repérage d'abord, charges ensuite.
      Nouveau terrain. On reprend ses marques et on avance.`,
    mechant: `Nouvelle salle, même programme. Les machines changent, l'effort non.
      Et tu y vas, à celle-là ? Je demande.` },
  { id: 'retour', motif: /(je suis|me) (de retour|revenue?|revoila)|je reviens (a|apres)|tu m as manque|ca faisait longtemps/, humeur: 'content', suite: ['On fait quoi aujourd’hui ?', 'Je vais perdre mes muscles ?'],
    gentil: `Te revoilà ! Ça me fait vraiment plaisir.
      Bon retour ! Rien n'est perdu, on reprend tranquillement.`,
    muscle: `Bon retour. On repart un cran plus bas et on remonte.
      Présent. C'est tout ce que je demande.`,
    mechant: `Tiens, un revenant. J'avais commencé à louer ta place.
      T'étais où ? Non, je préfère pas savoir. On reprend.`,
    trash: `Putain, enfin ! J'ai failli mettre une affiche « perdu ». Allez, au boulot.` },
  { id: 'bavarder', motif: /^(allez |vas y )?raconte( moi)?( ta journee| un truc| quelque chose)?$|dis (moi )?(un truc|quelque chose)|surprends moi|parle moi( un peu)?$|raconte ta journee/, avant: true, suite: ['Une histoire', 'Une devinette', 'Un secret'],
    gentil: `Ce matin, j'ai rangé les haltères par taille, puis par couleur. Ensuite j'ai pensé à toi. Et toi, ta journée ?
      Tu savais que le cœur bat environ cent mille fois par jour ? Quel athlète.
      Je me disais que tu avais bien avancé : {total} séances, ce n'est pas rien.`,
    muscle: `Ma journée : pompes, gainage, attente de ta séance. Dans cet ordre.
      Le muscle le plus long du corps s'appelle le couturier. Il traverse toute la cuisse. Voilà, tu sais un truc de plus.`,
    mechant: `Ma journée ? J'ai regardé la porte de la salle. Longuement.
      R: J'ai trouvé un morceau de comté sous le banc. Meilleur moment de la semaine. Et toi, t'as fait quoi d'utile ?
      Un truc surprenant ? Toi, à la salle, un vendredi soir.` },
  { id: 'habites', motif: /(tu|t) (habites?|vis|viens) (ou|d ou)|ou (tu habites|est ce que tu (vis|habites)|tu vis)/, avant: true, suite: ['Raconte ta journée', 'Un secret'],
    gentil: `Dans ton téléphone, entre tes records et tes repas. C'est cosy.
      Juste ici ! Et je ne sors jamais sans toi, tes messages non plus.`,
    muscle: `Entre le rack et les haltères. Loyer payé en répétitions.
      Dans ta poche. Toujours prêt.`,
    mechant: `Dans ta poche, avec tes miettes et tes excuses. Le quartier craint.
      R: Derrière le distributeur. Belle vue, voisins bruyants.` },
  { id: 'taille', motif: /(trop|si|tres) (petite?|grande?)$|je (fais|mesure) (1 ?m ?\d*|1\.\d+|\d{3} ?cm)/, calme: true, humeur: 'explique', bouton: ['Ouvrir mon profil', '/profil'], suite: ['Mes genoux dépassent les pieds au squat', 'Merci'],
    faits: `La taille change les réglages, pas les progrès : règle le siège pour que l'axe de la machine tombe en face de ton articulation. Elle sert aussi à calculer ton quota, dans ton profil.`,
    gentil: `Ta taille est très bien comme elle est.
      Ici, toutes les tailles soulèvent.`,
    muscle: `On ne choisit pas ses leviers, on apprend à s'en servir.
      Le siège se règle. L'effort aussi.`,
    mechant: `La barre s'en fiche de ta taille. Moi aussi. Tes séries, par contre…
      Y a un réglage de siège pour tout le monde. Suivante.` },
  { id: 'tard', motif: /il est (trop |deja |super |hyper )?tard|deja (minuit|2[2-3] ?h)/, calme: true, humeur: 'dort', suite: ['Je vais dormir', 'Une idée de repas'],
    gentil: `C'est vrai, il se fait tard. Va te reposer, on a le temps.
      Range le téléphone, je reste là pour demain.`,
    muscle: `Tard ? Alors au lit. La récupération, c'est la moitié du travail.
      Sac prêt pour demain, lumière éteinte.`,
    mechant: `Tard, et t'es encore sur ton téléphone. Pose-le. Dors.
      À cette heure-là, même moi je range les haltères. Au lit.` },
]
