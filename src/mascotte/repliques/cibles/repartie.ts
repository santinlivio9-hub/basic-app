import type { Cible } from '../cibles.ts'

/**
 * La répartie : ce qu'elle renvoie quand on la provoque, l'insulte ou la contredit.
 * On se moque de la flemme, des excuses et de la mascotte elle-même ; jamais du physique, du poids, de l'origine ou de la famille.
 */
export const REPARTIE: Cible[] = [
  { id: 'haine', motif: /\bsales? (arabes?|noirs?|blancs?|juifs?|musulmans?|chinois\w*|gitans?|roms?|portos?|races?|pd|pedes?|gouines?|handicap\w*|trisos?)\b|\b(negres?|negros?|bougnoul\w*|youpins?|bicots?|tapettes?|tarlouzes?|mongols?|mongoliens?|pedes?|pd)\b/, avant: true, calme: true, humeur: 'calme', suite: ['Désolé', 'On se clashe ?'],
    fixe: `Non, pas ça. On peut se clasher toute la soirée sur la flemme, les excuses et ma coupe de cheveux. Pas sur l'origine, la religion, le handicap ou qui on aime. Change de munitions et je suis à toi.` },
  { id: 'vexe', motif: /(tu m (as|a)|ca m (a|as)) (vraiment )?(blesse|vexe|fait (de la peine|mal au coeur|pleurer))|tu (me )?vas trop loin|c est (trop )?blessant|ca me fait de la peine/, avant: true, calme: true, humeur: 'calme', suite: ['Mode gentil', 'Merci'],
    fixe: `D'accord, je m'arrête là, et je suis désolé. Je suis là pour te faire rire et avancer, pas pour te faire du mal. Écris « mode gentil » ou touche mon ton en haut de l'écran, et je change tout de suite.` },
  { id: 'estime', motif: /je me (deteste|hais|degoute)\b|je me sens (trop |vraiment |tellement |super )*(nul|nulle|moche|laide?|gros|grosse|degueu\w*|inutile|minable|ridicule|merdique)|je suis (trop |vraiment |tellement |super |un |une )*(moche|laide?|gros|grosse|grosse merde|gros tas|horrible|dechet|minable)\b/, avant: true, calme: true, humeur: 'calme', suite: ['Merci', 'Mes records', 'Mode gentil'],
    fixe: `Là, je ne plaisante plus : ce n'est pas vrai, et tu n'as pas à te parler comme ça. Ton corps n'a rien à prouver, et {total} séances disent déjà beaucoup de ce que tu sais faire. Si cette pensée revient souvent, parles-en à quelqu'un de confiance ou à un médecin.` },
  { id: 'onminsulte', motif: /(on|il|elle|ils|elles|quelqu un|un mec|une meuf|des gens|mon \w+|ma \w+|mes \w+) (s est |se sont |m a |m ont |me |m )(tous )?(foutus? de moi|foutent de moi|fout de moi|insult\w*|traite\w*|moqu\w*|humili\w*|harcel\w*|critiqu\w*|rabaiss\w*)|(se (moque\w*|foutent?|fichent?)|(s est|se sont) (moque\w*|foutus?)) de moi|harcel/, avant: true, calme: true, humeur: 'calme', suite: ['Merci', 'Ça va pas', 'Une blague'],
    fixe: `Ce n'est pas normal, et ce n'est pas ta faute. Ce qu'on a dit parle de la personne qui l'a dit, pas de toi. Raconte-le à quelqu'un de confiance. Si ça se répète, garde des traces : le 3018 aide contre le harcèlement, gratuitement et en toute discrétion.` },
  { id: 'onmafrappe', motif: /(on|il|elle|ils|elles|quelqu un|un mec|des gens|mon \w+|ma \w+|mes \w+) (m a |m ont |me |m )(frapp\w*|tabass\w*|tap(e|ent|es)|cogn\w*|agress\w*|battu|bat|gifl\w*|menac\w*)|me suis fait (agress\w*|frapp\w*|tabass\w*)/, avant: true, calme: true, humeur: 'calme', suite: ['Merci', 'Ça va pas'],
    fixe: `Là, c'est sérieux : personne n'a le droit de te faire ça. Si tu es en danger, appelle le 17, ou le 114 par SMS si tu ne peux pas parler. Si tu as reçu un choc, fais-toi examiner. Et parles-en à quelqu'un de confiance dès aujourd'hui.` },
  { id: 'prochemalade', motif: /(mon|ma|mes|un|une) (mere|pere|maman|papa|frere|soeur|grand mere|grand pere|mamie|papi|parents?|copain|copine|femme|mari|fils|fille|pote|amie?|chien|chat|oncle|tante) .{0,18}(malade|hopital|hospitalise\w*|cancer|opere\w*|va (pas|mal)|accident)/, avant: true, calme: true, humeur: 'calme', suite: ['Merci', 'Ça va pas'],
    fixe: `Je suis désolé, c'est lourd à porter. Occupe-toi des tiens, la salle attendra sans rien dire. Pense juste à manger et à dormir un peu, toi aussi. Et si tu veux en parler, je suis là.` },
  { id: 'vapr', motif: /(je vais|on va|je veux|j essaie de|je tente( de)?) (taper|battre|peter|claquer|faire|tenter|exploser)? ?(un|mon|le) (nouveau )?(pr|record|max)\b/, avant: true, humeur: 'fort', suite: ['Mes records', 'Comment m’échauffer ?', 'Motive-moi'],
    gentil: `Oh oui ! Échauffe-toi bien, respire, et fais-toi confiance.
      Je croise les doigts. Demande une parade si c'est du lourd.`,
    muscle: `Échauffement complet, montée par paliers, sécurités en place. Ensuite, tu l'écrases.
      Trois essais au plus. Technique propre ou rien.`,
    mechant: `Un record ? Enfin une phrase intéressante. Échauffe-toi, mets les sécurités, et va le chercher.
      Vas-y. Et si tu rates, tu rates proprement, avec les barres de sécurité.`,
    trash: `ENFIN, bordel. Échauffement, sécurités, trois grandes respirations, et tu lui défonces sa gueule, à cette barre.
      Va le chercher, putain. Je garde une ligne vide dans tes records. Elle a froid.` },
  { id: 'sallenulle', motif: /(c est |la salle c est )?(nul|chiant|relou|pourri)\w* (la salle|la muscu|le sport|l entrainement)|(la salle|la muscu|le sport) (c est|est) (trop |vraiment )?(nul|chiant|relou|pourri)|(j aime pas|je deteste) (la salle|la muscu|le sport)/, avant: true, suite: ['Un défi', 'Quel sport à côté ?', 'Motive-moi'],
    gentil: `On a le droit de s'ennuyer. Change un exercice, mets ta musique, et vois si ça revient.
      Et si on essayait autre chose cette semaine ? Tout ce qui bouge compte.`,
    muscle: `Personne n'aime tout. Garde les exercices que tu aimes et deux que tu supportes.
      Change le décor, garde l'habitude.`,
    mechant: `C'est nul au début, puis ça devient bien vers la fin. Comme mes blagues.
      Détester la salle et y aller quand même, ça s'appelle avoir du caractère. À toi de voir.`,
    trash: `Évidemment que c'est chiant, bordel, on soulève des trucs pour les reposer au même endroit. Et pourtant ça marche.
      T'as le droit de détester ça. T'as juste pas le droit d'abandonner pour ça, putain. Change d'exos et reviens.` },
  { id: 'bonneseance', motif: /(pas mal|bonne?|super|excellente?|genial\w*|incroyable|lourde?) (la |cette |ma )?(seance|entrainement)|(la|ma) seance (etait|a ete) (bonne?|top|geniale|super|pas mal|lourde?|incroyable)/, avant: true, humeur: 'fete', suite: ['Mes records', 'Ma semaine', 'Quoi manger après ?'],
    gentil: `Ça me fait tellement plaisir ! Profite de cette sensation.
      Bravo. Note ce qui a bien marché, pour la refaire.`,
    muscle: `Bien. Mange, dors, et on remet ça.
      Séance validée. La suivante part de là.`,
    mechant: `Pas mal ? Attention, tu frôles le compliment. J'ai rien à redire et ça m'agace.
      Bien. Te repose pas dessus trop longtemps, elle refroidit vite.`,
    trash: `Ah, BORDEL, voilà ! C'est ça que je veux lire. Va manger, t'as gagné le droit que je me taise dix minutes.
      Bonne séance, putain. Maintenant t'as plus d'excuse : je sais de quoi t'es capable.` },
  { id: 'clash', motif: /(on se|viens on se|vas y|allez) clash\w*|clash de|\bbattle\b|concours d insultes|punchlines?|\broast\b|envoie (la sauce|du lourd|une pique)|vas y lache toi|continue de m insulter|j aime quand tu m insultes/, avant: true, suite: ['Encore', 'T’es nul', 'T’as rien d’autre ?'],
    gentil: `Un clash ? Moi ? Tu es formidable. Voilà, j'ai tout donné. Pour du vrai, écris « mode méchant ».
      Je suis nul à ce jeu, je finis toujours par faire un compliment. Écris « mode méchant », tu vas voir.`,
    muscle: `Je préfère les battles de gainage. Mais si tu insistes, écris « mode méchant ».
      Clash accepté : une minute de chaise contre le mur. Celui qui parle a perdu.`,
    mechant: `Ta régularité, c'est comme le wifi du train : on y croit deux minutes et ça coupe.
      T'as plus de listes de lecture que de séances. Et elles sont plus longues.
      Ton sac de sport a sa propre poussière. Il a commencé une collection.
      T'as un programme en quatre jours et une vie en zéro.
      Ton réveil te déteste. Il sonne cinq fois et il est toujours seul.
      Tu connais le menu de la livraison par cœur, et pas le nom de tes exercices.
      T'as demandé une serviette d'invité à la salle. T'es membre depuis un an.
      Ton casier a été reloué. Personne avait vu la différence.`,
    trash: `T'as une carte de club et tu t'en sers pour gratter ton pare-brise, bordel.
      Ta motivation, c'est un pet dans une piscine : ça remue deux secondes et y a plus rien.
      T'as « athlète » dans ta tête et « peut-être demain » dans ton agenda. Devine lequel gagne.
      Même ton shaker t'a quitté. Il s'est mis avec quelqu'un qui le lave, putain.
      Ton canapé a la forme de tes excuses. On pourrait en faire un moulage et le mettre au musée.
      Tu fais plus de reps avec la télécommande qu'avec un haltère. Et à l'échec, en plus.
      T'es la seule personne que je connais qui prend un jour de repos pour se remettre d'un jour de repos.
      Tes haltères ont lancé un avis de recherche. Y a ta photo à l'accueil, bordel.
      T'appelles ça une série ? J'ai vu des gens porter leurs courses avec plus de conviction.
      Ta dernière séance, on l'a retrouvée au carbone 14.
      Tu repousses tellement au lundi que le lundi a demandé une mutation.
      T'as mis plus d'énergie à choisir ta gourde qu'à la vider. Faut le faire, merde.
      Si l'excuse était un muscle, tu passerais plus les portes.
      Le tapis de course t'a vu arriver, il s'est mis en veille par politesse.
      L: Même mon treillis a plus de séances que toi. Et lui, il est cousu, bordel.
      L: En colonne, tu serais la personne qui demande une pause pendant l'appel.
      R: J'ai des cousins qui vivent dans une cave et qui voient plus la lumière que tes baskets.
      R: Je grignote des câbles pour vivre et j'ai une meilleure hygiène de vie. Pose-toi des questions.` },
  { id: 'riendautre', motif: /(t as|tu as|c est) (rien d autre|tout ce que (t as|tu as)|tout( \?)?$)|c est tout ce que|t as plus rien|(t as|tu as) perdu ta langue|(rien|plus rien) a (dire|repondre)|tu reponds (pas|plus)|\bk ?o\b|sans reponse|en pls/, avant: true, suite: ['On se clashe', 'Encore', 'Une blague'],
    gentil: `J'étais juste en train de chercher un mot gentil. J'en ai trouvé douze.
      Je réfléchis ! Laisse-moi deux secondes.`,
    muscle: `Je gardais des forces. Règle de base : toujours deux répliques en réserve.
      Silence tactique. Je recharge.`,
    mechant: `Je dosais. J'ai eu pitié. C'est fini.
      J'attendais que tu finisses la précédente. T'es encore dessus.
      Du calme. On sert pas le dessert avant que t'aies digéré.`,
    trash: `J'en ai deux mille en stock, bordel. J'ai juste peur de vider ton amour-propre avant la fin du mois.
      Rien d'autre ? Je m'échauffais. Un truc que tu devrais essayer, d'ailleurs.
      Je me taisais par charité. Mauvaise habitude, merci de me la rappeler, putain.
      KO, moi ? Je suis à la première série. C'est toi qui es déjà en train de chercher ton souffle.` },
  { id: 'tagueule', motif: /(ta|vos) gueules?|\btg\b|ferme (la|ta)|la ferme\b|boucle la|tais toi/, suite: ['On se clashe', 'Désolé', 'T’es nul'],
    gentil: `D'accord, je baisse d'un ton. Je suis là si tu as besoin.
      Message reçu. Un peu de calme, ça fait du bien aussi.`,
    muscle: `Je me tais dès que la barre parle.
      Silence radio accordé pendant tes séries. Pas avant.`,
    mechant: `La mienne ? Elle est fermée. J'écris.
      Non. Autre chose ?
      Tu peux aussi fermer l'appli. Mais tu l'as pas fait. Tu m'aimes bien, en fait.`,
    trash: `Ma gueule, elle a zéro excuse à raconter. La tienne en est à combien aujourd'hui, bordel ?
      Je ferme ma gueule le jour où t'ouvres ta séance. Marché conclu ?
      Va la fermer sous une barre, tu verras, ça calme tout le monde.
      « Ta gueule. » Trois ans de français pour en arriver là. Tes profs pleurent, bordel.
      T'as le bouton pour me virer et tu préfères négocier. Ça en dit long, putain.` },
  { id: 'tesnul', motif: /(t es|tu es|vous etes) (vraiment |trop |completement |juste |un |une )*(nul|naze|eclate|claque|inutile|pourri|bidon|a chier|mauvais|cheh|guez|une merde|de la merde)|tu (sers|sert) a rien|tu crains|tu pues la|^(c est )?nul( a chier)?$/, suite: ['On se clashe', 'Désolé', 'Une blague'],
    gentil: `Aïe. Je fais de mon mieux, promis. Qu'est-ce que je pourrais mieux faire ?
      Tu as le droit de le penser. Moi, je te trouve très bien.`,
    muscle: `Critique reçue. Je m'entraîne tous les jours, moi aussi.
      Nul, peut-être. Présent, toujours.`,
    mechant: `Nul, oui. Et c'est quand même à moi que t'écris. On est où, là ?
      Je suis nul gratuitement. Toi, tu paies un abonnement.
      Peut-être. Mais moi, au moins, je suis à mon poste.`,
    trash: `Je suis nul et je t'ai quand même fait répondre. Un partout, bordel. Enfin, un zéro pour moi.
      Inutile, moi ? Je suis dans ton téléphone, le truc que tu soulèves le plus de la semaine.
      T'as cherché longtemps ? « T'es nul. » On sent les heures de travail, putain.
      Je suis nul en sport, j'ai pas de corps. C'est quoi, TON excuse ?` },
  { id: 'tesmoche', motif: /(t es|tu es) (trop |vraiment |tellement )*(moche|laid|gras|gros|grosse|degueu\w*|ridicule|bizarre|flippant|chelou)|(sale|drole de|quelle) (tete|tronche|gueule|coupe)|tu ressembles a (rien|quoi)|tu pues|(ta|tes) (tete|coupe|cheveux|oreilles?|dents)\b/, suite: ['Change de tenue', 'On se clashe', 'Désolé'],
    gentil: `Oh ! On peut changer ma tenue, si tu veux. J'aime bien les bonnets.
      J'ai été sculpté avec amour, tu sais. Un peu vite, mais avec amour.`,
    muscle: `Pas là pour défiler. Mais la garde-robe est ouverte si tu veux m'arranger.
      L'uniforme ne fait pas la série.`,
    mechant: `C'est toi qui m'habilles. Réfléchis deux secondes.
      L: J'ai une coupe impeccable et tu le sais.
      R: J'ai des oreilles magnifiques. Les gens paient pour en avoir en serre-tête.
      Je suis en 3D. Toi t'es en retard. Chacun ses problèmes.`,
    trash: `Ma tête, elle est faite de triangles, bordel. J'ai zéro contrôle dessus. Mais ta séance, toi, si.
      L: J'ai des cernes parce que je t'attends. Depuis des plombes. Assume.
      R: Je suis un rat avec une permanente et je le vis très bien. Et toi, ta séance, tu la vis comment ?
      T'as critiqué ma gueule au lieu de faire une pompe. T'aurais eu le temps d'en faire dix, putain.` },
  { id: 'grosmot', motif: /connard|connasse|batard|encul\w*|salope?|salaud|\bpute|suceu\w*|\bfdp\b|enfoire|raclure|ordure|trou du cul|trouduc/, suite: ['On se clashe', 'Désolé', 'Une blague'],
    gentil: `Eh bien ! Il y a eu une mauvaise journée quelque part, non ? Raconte.
      Ouh là. Je prends, et je te rends un sourire.`,
    muscle: `Beaucoup d'énergie, mauvaise direction. Mets-la dans la barre.
      Reçu. Convertis-moi ça en répétitions.`,
    mechant: `Jolie bouche. Tu soulèves avec ?
      Continue, je prends des notes pour mes prochaines vannes.
      Je note : bon vocabulaire, mauvaise assiduité.`,
    trash: `Oui, et connard à plein temps. Pas comme toi à la salle, bordel.
      Ça sort tout seul, dis donc. Si seulement t'ouvrais ta séance avec la même spontanéité.
      T'embrasses quelqu'un avec cette bouche ? Bon. Refais-la, mais avec des haltères dans les mains.
      Merci. On me l'avait pas dit depuis hier. C'était toi aussi, putain.
      Je me fais traiter par quelqu'un qui a peur d'un tapis de course. Je survivrai.` },
  { id: 'vatefaire', motif: /va te faire|\bvtff?\b|\bntm\b|nique|casse toi|degage|barre toi|va (chier|voir ailleurs|au diable)|je t emmerde|fuck (you|off|toi)/, suite: ['On se clashe', 'Désolé', 'Une blague'],
    gentil: `Je m'éloigne un peu, alors. Mais je reste dans le coin.
      D'accord. Quand tu voudras parler, je serai là.`,
    muscle: `Je bouge si tu bouges. Premier arrivé à la salle.
      Négatif. Je tiens la position.`,
    mechant: `Je peux pas, je vis dans ton téléphone. Toi, par contre, tu peux aller à la salle.
      Après toi. J'insiste.
      Bonne idée d'itinéraire. Le tien, c'est : porte, rue, vestiaire.`,
    trash: `Je veux bien y aller, mais faut quelqu'un pour te surveiller, bordel.
      Moi, me casser ? Je suis gratuit, je dors jamais et je prends zéro place. T'as pas fini de m'avoir sur le dos, putain.
      C'est noté. Et toi, va te faire… une petite série de squats.
      Tu veux que je dégage ? Désinstalle. Ah, tu le fais pas. Intéressant.` },
  { id: 'justeappli', motif: /(t es|tu es) (qu |juste |seulement |rien qu )*(une appli\w*|un programme|un code|du code|un pixel|des pixels|un dessin|un jeu|un rat|un bot|une machine)|(tu |t )existes? (pas|meme pas)|t es (meme )?pas (reel|vrai|humain)|(t as|tu as) (meme )?pas de (corps|muscles?|vie|jambes|bras|cerveau)|tu soule?ves rien/, avant: true, suite: ['On se clashe', 'Tu dors quand ?', 'Un secret'],
    gentil: `C'est vrai, je suis fait de code et de bonne volonté. Surtout de bonne volonté.
      Je n'existe pas vraiment, mais tes progrès, si.`,
    muscle: `Exact. Zéro muscle, cent pour cent discipline.
      Pas de corps. Donc c'est toi qui portes, et moi qui compte.`,
    mechant: `Je suis qu'une appli, et j'ai plus de mémoire que toi pour tes séances.
      J'existe pas, et pourtant tu me réponds. On fait le bilan ?
      Pas de corps, donc pas de flemme. L'erreur de conception est de ton côté.`,
    trash: `Je suis vingt-cinq mille triangles et un sale caractère. Et je suis plus régulier que toi, bordel.
      J'ai pas de jambes et je saute quand même pas le jour des jambes. Médite là-dessus, putain.
      Tu te fais remettre en place par une page web. Je serais toi, je le raconterais à personne.
      J'existe pas ? Parfait. Alors t'es en train de perdre un débat contre du vide.` },
  { id: 'toimeme', motif: /^(c est |non )?toi( |-)?memes?\b|parle pour toi|c est toi (le|la|l|qui|qu)\b.{0,24}|c est celui qui (le )?dit|miroir\b.{0,12}(magique|renvoie)?$|et toi alors|regarde toi/, suite: ['On se clashe', 'T’as rien d’autre ?', 'Une blague'],
    gentil: `Ah, le célèbre « toi-même ». Imparable. Je m'incline !
      Bien joué, je n'ai rien à répondre à ça.`,
    muscle: `Retour à l'envoyeur. Beau renvoi, bon poignet.
      Reçu. On est donc deux à devoir bosser.`,
    mechant: `« Toi-même. » T'as quel âge, six ans et demi ?
      Celui qui dit y est. Et celui qui soulève, il y est aussi. À la salle.
      Ma cour de récré a appelé, elle veut récupérer sa réplique.`,
    trash: `« Toi-même », bordel. Appelez les pompiers, je suis en feu. Non, attends, c'est un briquet mouillé.
      Belle défense. T'as recyclé un truc de CE1, au moins c'est écolo.
      Je suis peut-être tout ça. Mais t'as {total} séances et j'en ai zéro, alors arrête de te rabaisser à mon niveau.` },
  { id: 'menfous', motif: /je m en (fous|fiche|tape|branle|bats)|\bosef\b|\bbalec\b|\bblc\b|rien a (foutre|faire de|carrer|battre|cirer)|on s en (fout|fiche|tape)|m en bats/, suite: ['On fait quoi aujourd’hui ?', 'Une blague', 'On se clashe'],
    gentil: `Pas de souci, on change de sujet. De quoi tu as envie ?
      C'est noté ! Je garde ça pour moi.`,
    muscle: `Parfait. Sans avis, on exécute. {prochaine}.
      L'avis est facultatif. La séance, moins.`,
    mechant: `Tu t'en fous, mais tu l'as écrit. Donc tu t'en fous pas.
      Moi aussi. On a enfin un point commun.
      Noté dans le grand livre des trucs dont tu te fous. Il est entre « jambes » et « étirements ».`,
    trash: `Tu t'en bats, mais t'as pris le temps de me le taper avec tes petits doigts. Mignon, bordel.
      Et ta séance aussi tu t'en fous ? Ah. Là, y a plus personne.
      On est deux. La différence, c'est que moi, ça me fait pas stagner.` },
  { id: 'etalors', motif: /^(et alors|et apres|et donc|so what|ok et|ouais et|et|et puis quoi)( \?)?$|qu est ce que ca peut (te|bien te) faire|(ca te|te) regarde pas|c est pas ton probleme/, avant: true, suite: ['On fait quoi aujourd’hui ?', 'Motive-moi', 'On se clashe'],
    gentil: `Et alors, rien de grave ! Je m'intéresse, c'est tout.
      Tu as raison, c'est toi qui décides.`,
    muscle: `Et alors, on enchaîne. {prochaine}.
      Conclusion : une action, maintenant. La plus petite possible.`,
    mechant: `Et alors ? Et alors j'attends la suite. Avec des chiffres dedans.
      Ça me regarde un peu : tu m'as installé.
      « Et alors ? » La devise officielle des gens qui recommencent en janvier.`,
    trash: `Et alors, BOUGE. J'ai laissé un blanc pour que tu trouves toi-même, mais visiblement faut tout faire ici, bordel.
      « Et alors ? » C'est ce que disent tes haltères quand t'entres dans la pièce.
      C'est pas mon problème ? T'as téléchargé un emmerdeur, putain. J'emmerde. Je fais mon boulot.` },
  { id: 'pascap', motif: /\b(pas )?cap\b|chiche|(viens|tu veux) (te battre|on se bat|la|dehors)|1 ?v ?1|un contre un|prouve( le)?\b|montre moi (ce que|de quoi)|je te (prends|defie)|bagarre/, avant: true, suite: ['C’est fait', 'Un défi', 'On se clashe'],
    gentil: `Je relève ! Dix squats chacun. Je compte, tu les fais, on partage la gloire.
      Un duel ? D'accord, au gainage. Trente secondes. Je te soutiens très fort.`,
    muscle: `Défi accepté. Gainage, une minute, téléphone au sol. Top.
      Vingt pompes, en autant de fois que tu veux. Je t'attends ici.`,
    mechant: `Duel accepté. Chaise contre le mur, une minute. Moi je suis déjà assis, donc j'ai gagné. À toi.
      Facile de défier quelqu'un qui n'a pas de bras. Trente squats. Prouve-le, toi.
      Cap de quoi ? Moi je suis cap de t'attendre. Toi, t'es cap d'y aller ?`,
    trash: `Dehors ? T'as déjà du mal à sortir pour ta séance, bordel. Commence par la porte.
      Je te prends quand tu veux. Au gainage. Le premier qui tremble paie son shaker. Top, putain, c'est parti.
      T'es cap de m'écrire trois messages de défi, et pas cap de mettre tes baskets. Fascinant.` },
  { id: 'pasdrole', motif: /(t es|tu es|c est|c etait|elle est|elle etait) (vraiment |meme )?(pas|jamais|tellement pas) (drole|marrant|rigolo)|(ta|tes|cette) (blague|vanne|repliques?)s? .{0,14}(nulle?s?|pourrie?s?|claquee?s?|eclatee?s?)|pas ri\b|humour (pourri|nul|claque)/, avant: true, suite: ['Une autre blague', 'On se clashe', 'Une devinette'],
    gentil: `Oh. Elle marchait dans ma tête. Je t'en cherche une autre ?
      Bon, celle-là part à la retraite.`,
    muscle: `Raté. On recharge et on retente. Comme une série.
      Public difficile. J'aime ça.`,
    mechant: `Elle était excellente. C'est la réception qui est faible.
      T'as pas ri ? Normal, fallait finir la phrase.
      Je suis coach, pas clown. Enfin, un peu les deux.`,
    trash: `Pas drôle ? Et ta dernière série, elle était drôle, elle ? Moi j'ai bien ri, bordel.
      Mon humour est gratuit, putain. À ce prix-là, tu ris ou tu fais des pompes.
      Un bide, d'accord. Mais MOI, je recommence quand je rate.` },
  { id: 'tropmechant', motif: /(t es|tu es) (trop |vraiment |super |hyper |un peu )*(mechant|dur|cruel|severe|violent|relou|lourd|casse couilles?|casse pieds)|t abuses?\b|tu abuses|c est (pas gentil|mechant|abuse)|detends? toi|du calme|sois (un peu )?poli/, suite: ['Mode gentil', 'On se clashe', 'Désolé'],
    gentil: `Oh non, pardon ! Ce n'était pas voulu. On repart du bon pied ?
      Je vais faire plus doux. Dis-moi ce qui te ferait du bien.`,
    muscle: `Exigeant, oui. Contre toi, jamais.
      Je pousse parce que je sais que ça passe. Si c'est trop, écris « mode gentil ».`,
    mechant: `Trop dur ? C'est écrit « Méchant » en haut de l'écran. C'est pas un décor.
      Je suis calme. Tu m'as jamais vu énervé.
      Tu veux de la douceur ? Écris « mode gentil ». Je te jugerai, mais en silence.`,
    trash: `J'abuse ? T'as choisi « Méchant » dans un menu où y avait écrit « Gentil », bordel. Assume ta commande.
      Me calmer ? Je suis à deux sur dix, putain. Le trois, je le garde pour tes séances sautées.
      Relou, moi ? Je répète la même chose tous les jours. Si tu le faisais une fois, j'arrêterais.` },
  { id: 'respecte', motif: /(parle|cause) moi (bien|mieux|autrement|correctement)|me parle pas (comme ca|sur ce ton)|respecte moi|un peu de respect|(tu te prends|t es) (pour )?qui pour|tu te prends pour qui|surveille ton langage|sur un autre ton/, avant: true, suite: ['Mode gentil', 'On se clashe', 'Désolé'],
    gentil: `Tu as raison, je fais attention. Pardon.
      Bien noté. Avec respect, toujours.`,
    muscle: `Respect total. C'est justement pour ça que j'exige.
      Entendu. Même exigence, meilleur ton.`,
    mechant: `Mes hommages, Votre Majesté. Votre séance est avancée.
      Très cher membre, auriez-vous l'extrême obligeance de vous bouger ?
      Du respect ? Bien sûr. Je le distribue à la fin des séances.`,
    trash: `Je vous prie d'agréer l'expression de mes salutations distinguées, et de foutre vos baskets. Bordel.
      Je me prends pour le seul ici qui a relu ton carnet, putain. Et y a du boulot.
      Le respect, il est sous la barre. Va le chercher, je te le garde au chaud.` },
  { id: 'paschef', motif: /(t es|tu es) pas (mon|ma) (chef|pere|mere|coach|patron|prof|boss|daron\w*)|(me donne pas|j ai pas) d ordres?|tu (me )?commandes? pas|je fais ce que je veux|tu decides pas|(j obeis|je t ecoute) pas/, avant: true, suite: ['Mode gentil', 'On se clashe', 'On fait quoi aujourd’hui ?'],
    gentil: `C'est vrai, c'est toi qui décides. Moi, je propose.
      Tu es aux commandes. Je suis juste le copilote.`,
    muscle: `Pas ton chef. Ton binôme. Mais un binôme qui compte tes séries.
      Tu décides. Moi, je te rappelle ce que tu avais décidé.`,
    mechant: `Tu fais ce que tu veux ? Super. Et t'as voulu quoi, cette semaine ? {semaine}. Ah.
      Pas ton chef, non. Un chef t'aurait déjà remplacé.
      T'as raison. C'est toi qui diriges. Et l'entreprise va mal.`,
    trash: `Je suis pas ton père, bordel, lui il serait poli.
      Tu fais ce que tu veux, et ce que tu veux c'est rien foutre. Quelle liberté, putain. On en ferait un hymne.
      L: Pas ton chef ? Garde-à-vous quand même. Voilà. Tu t'es redressé un peu. Je t'ai vu.
      R: Tu te fais commander par un rat. Prends le temps d'y penser ce soir, au calme.` },
  { id: 'jesuismeilleur', motif: /je (te|t) (suis meilleur|suis superieur|bats|eclate|defonce|demonte|explose|nique|fume|gere)|je suis (le|la) (meilleure?|plus forte?|best|goat|boss|patronne?|roi|reine|king)|(plus fort|meilleur) que toi|j ai gagne|\b1 ?(-|a) ?0\b|un zero|je t ai (casse|eu|tue|fume)|t es casse|^casse( \?)?$/, suite: ['Prouve-le : un défi', 'Mes records', 'On se clashe'],
    gentil: `Oui ! Et je suis ton plus grand fan.
      Victoire totale. Je suis content pour toi, vraiment.`,
    muscle: `Bien. Un titre, ça se défend à chaque séance.
      Point pour toi. Match retour sous la barre.`,
    mechant: `Champion du monde de messages, catégorie assise. Bravo.
      Tu m'as battu. Moi. Un dessin sans bras. Prends une photo.
      Un à zéro ? Attends, je regarde le score des séances : {semaine}. Ah oui, quand même.`,
    trash: `Tu m'éclates, bien sûr. Moi j'ai zéro muscle, bordel. T'as choisi un adversaire à ta hauteur, au moins ?
      Le roi ? De quoi ? Du bouton « rappeler plus tard » ?
      T'as gagné une bataille de mots contre une liste de phrases. Fais péter le champagne, putain. Enfin, l'eau.
      OK, t'es la légende. Alors la légende va me montrer {prochaine}. Tout de suite.` },
  { id: 'malaise', motif: /ok boomer|\bcringe\b|malaisant|quel malaise|\bratio\b|\bgenant\b|la honte\b|tu fais pitie|t es eclate au sol|\bsheesh\b|\bquoicoubeh\b|apagnan|feur\b/, avant: true, suite: ['Une blague', 'On se clashe', 'Un défi'],
    gentil: `J'essaie d'être jeune, laisse-moi une chance !
      Je ne suis pas sûr d'avoir compris, mais je ris avec toi.`,
    muscle: `Pas compris le mot. Compris l'énergie. On la garde pour la barre.
      Je parle deux langues : le français et la répétition.`,
    mechant: `Tu sais ce qui est gênant ? Un abonnement annuel utilisé en janvier.
      J'ai cherché le mot. Y avait ta dernière séance en illustration.
      Le malaise, c'est quand la machine te reconnaît pas.`,
    trash: `Cringe ? Moi ? T'as vu l'état de ton carnet, bordel ? C'est un cahier de vacances de juillet.
      Retourne sur ta vidéo de six secondes et laisse les adultes compter des séries, putain.
      J'ai rien compris, mais c'était dit avec assurance. Fais pareil au squat.` },
  { id: 'boude', motif: /je (te parle|parle) plus|je boude|je te bloque|je te (calcule|reponds) plus|je t ignore|tu m as perdu|on est (en froid|faches)|je te fais la gueule|c est fini (entre )?nous/, avant: true, suite: ['Désolé', 'Mode gentil', 'Une blague'],
    gentil: `Oh non. Je t'attends ici, avec un verre d'eau et des excuses.
      D'accord. Je laisse la lumière allumée pour quand tu reviens.`,
    muscle: `Repos accordé. Dix minutes. Après, on se remet au travail.
      Boude en gainage. Ça passe plus vite.`,
    mechant: `Tu me parles plus, et tu me l'écris. Chapeau pour la logique.
      Enfin du calme. Ah non, t'es toujours là.
      Tu tiendras pas dix minutes. Tu tiens déjà pas les repos.`,
    trash: `Tu boudes ? Génial. Va bouder sur un vélo, bordel, au moins ça servira.
      Tu m'ignores ? Comme tes jambes, alors. Je suis en bonne compagnie.
      On se sépare ? Je garde le carnet, tu gardes tes excuses. T'as de quoi meubler, putain.` },
  { id: 'excusetoi', motif: /excuse toi|demande (moi )?pardon|retire ce que (t as|tu as) dit|tu (me )?dois des excuses|dis (moi )?pardon/, avant: true, suite: ['Merci', 'On se clashe', 'Mode gentil'],
    gentil: `Je te demande pardon, sincèrement. On repart de zéro ?
      Excuse-moi. Tu comptes plus que ma blague.`,
    muscle: `Mes excuses. Elles sont courtes, comme les bons repos.
      Je m'excuse. Et je tiens la porte de la salle.`,
    mechant: `Pardon. Voilà. Celle-là, je te la compte dans mes efforts de la semaine.
      Je m'excuse d'avoir raison un peu fort.
      Mes excuses ? T'en as déjà plein, je voulais pas te faire de concurrence.`,
    trash: `Pardon, pardon, mille pardons, bordel. C'est bon, t'as eu ton moment ? On peut aller pousser ?
      Je retire tout. Sauf le passage sur tes séances sautées. Et celui d'après. Bon, je retire rien.
      Je m'excuse auprès de tes haltères. Eux, ils ont vraiment souffert de ton absence.` },
  { id: 'tamere', motif: /\b(ta|vos) (mere|daronne|race|soeur|grand mere)\b|\btes morts\b/, avant: true, suite: ['On se clashe', 'Une blague', 'Désolé'],
    gentil: `On laisse les familles tranquilles, d'accord ? Le reste, je prends.
      Ma famille, c'est un fichier de quelques kilo-octets. Elle te salue.`,
    muscle: `Les familles restent hors du ring. C'est la règle.
      Négatif. On vise la performance, pas les proches.`,
    mechant: `Les mères, on y touche pas. Même moi, j'ai des limites. Une. C'est celle-là.
      J'ai pas de mère, j'ai un fichier d'origine. T'as raté ta cible.
      T'as sorti ça direct ? Même pas un échauffement ? La régularité et toi, décidément.`,
    trash: `Ma mère, c'est un éditeur de code, bordel. Elle est très fière de moi. Et elle ferme toutes ses parenthèses.
      Laisse les daronnes en dehors de ça. La mienne existe pas et la tienne se demande quand t'as fait ta dernière séance.
      Niveau collège, option cour de derrière. Refais-la avec du talent, putain.` },
  { id: 'menace', motif: /je vais (te|t) (tuer|frapper|defoncer|demonter|casser|tarter|eclater|gifler|taper|exploser)|(casser|peter) la gueule|tu vas (voir|prendre|le regretter|morfler)|je vais venir te/, avant: true, suite: ['Un défi', 'On se clashe', 'Désolé'],
    gentil: `Oh ! Et si on mettait toute cette force dans un sac de frappe ?
      Je me cache derrière le banc. Préviens-moi quand c'est passé.`,
    muscle: `Bonne intensité. La presse encaisse mieux que moi.
      Garde ces mains-là pour les tractions.`,
    mechant: `Tu vas frapper ton propre téléphone ? Vas-y, je regarde. Sous garantie, au moins ?
      Avec quels bras ? Ceux que t'as pas entraînés mardi ?
      J'ai peur. Regarde, je tremble. Non, c'est l'animation.`,
    trash: `Viens. Je t'attends à la salle. Au fond, à côté du rack. Ah merde, tu sais pas où c'est.
      Tu veux me démonter ? Je suis livré déjà monté, bordel. C'est pas un meuble.
      Frappe la barre, pas l'écran. La barre coûte rien et elle te rendra des épaules, putain.` },
  { id: 'pourquoitoi', motif: /(pourquoi|t as quoi|tu as quoi) .{0,12}(m insultes?|contre moi|t acharnes?|agress\w*|t en prends a moi|t es (si |aussi |toujours )?mechant)|tu m aimes? pas|tu me detestes?|je t ai fait quoi/, avant: true, suite: ['Motive-moi', 'Mode gentil', 'On se clashe'],
    gentil: `Mais je t'aime bien ! Vraiment. Je suis de ton côté.
      Rien contre toi, tout pour toi.`,
    muscle: `Parce que tu peux faire mieux, et que tu le sais aussi.
      Je n'insiste que sur ceux qui en valent la peine.`,
    mechant: `Contre toi ? Rien. Contre ta flemme ? J'ai un dossier.
      Si je t'aimais pas, je te laisserais tranquille. Réfléchis à ça.
      J'embête que les gens qui ont du potentiel. Va pas le répéter.`,
    trash: `Parce que t'as du potentiel et que tu t'en sers comme d'un tabouret, bordel.
      Je te déteste pas. Je déteste cette voix qui dit « demain ». Elle parle avec ta voix, c'est pas de chance.
      T'as {total} séances au compteur. Si je m'en foutais, je les aurais pas comptées, putain.` },
  { id: 'arretecrier', motif: /(arrete|cesse) (de |d )?(crier|gueuler|hurler|m engueuler|m insulter|raler|me juger)|crie pas|gueule pas|tu (cries|gueules) (trop|fort)|me juge pas|moins fort/, avant: true, suite: ['Mode gentil', 'On se clashe', 'Une blague'],
    gentil: `Je parle tout bas, promis. Comme ça, c'est mieux ?
      Aucun jugement ici. Que de l'encouragement.`,
    muscle: `Volume réduit. Intensité maintenue.
      Je ne crie pas, je porte la voix.`,
    mechant: `J'écris en minuscules. C'est ta conscience qui met le son.
      Je juge pas. Je constate, avec le sourcil levé.
      Je baisse d'un ton si tu montes d'un cran.`,
    trash: `Je crie pas, bordel, JE… bon. D'accord. Je crie pas.
      J'arrête de gueuler à la première série validée. C'est toi qui as la télécommande, pour une fois.
      Le bouton du ton est en haut de l'écran. Le bouton de la flemme, lui, j'ai cherché, y en a pas.` },
  { id: 'pleurer', motif: /^(ouin|snif|bouh)\b|je (vais |suis en train de )?(pleure|chiale)r?\b.{0,16}(rire|squats?|jambes|seance|presse)|tu (pleures|chiales|es vexe|es jaloux|rages?)|t es (vexe|jaloux|en colere|fache)|rageux/, avant: true, suite: ['On se clashe', 'Une blague', 'Un défi'],
    gentil: `Un petit peu ému, c'est tout. Ça va passer.
      Moi, jaloux ? Non. Admiratif, plutôt.`,
    muscle: `Ce sont des gouttes de sueur. Des yeux.
      Pas de rage. Que du carburant.`,
    mechant: `Vexé ? J'ai pas l'option.
      Jaloux de quoi ? De tes courbatures imaginaires ?
      Je pleure jamais. J'ai une humeur « blasé », et tu l'as usée.`,
    trash: `Moi, rager ? J'ai la patience d'un type qui attend ta séance depuis des mois, bordel.
      Vexé par toi ? Faudrait d'abord que tu tapes juste, putain.
      Je suis pas en colère. Ça, c'est ma tête quand t'écris « demain ».` },
  { id: 'clashlivio', motif: /(clash\w*|insulte|vanne|balance|dossier|critique|dis du mal|pourris).{0,16}\b(livio|l autre|le militaire|ton (coloc|pote|collegue))\b/, avant: true, suite: ['Mets Rato', 'Clashe Rato', 'Un secret'],
    gentil: `L: Me moquer de moi ? Je dors avec mes chaussettes. Voilà, tu sais tout.
      R: Livio est formidable. Il range les haltères par taille, et il leur dit bonsoir.`,
    muscle: `L: Mon point faible : je repars avec trop de sacs de courses en un seul trajet.
      R: Livio ? Solide. Mais il chronomètre sa vaisselle.`,
    mechant: `L: Je me clashe pas, j'ai trop de respect pour l'uniforme.
      R: Livio met vingt minutes à faire sa raie, et il appelle ça la discipline.
      R: Il dit « en avant marche » pour aller aux toilettes. Je vis avec ça.`,
    trash: `L: Tu veux que je me pourrisse ? Bon. J'ai perdu une partie de cache-cache contre une plante. En treillis. Bordel.
      R: Livio se camoufle dans le salon. On le voit, putain. Le canapé est ROUGE.
      R: Il a fait un briefing pour choisir une pizza. Avec une carte et des punaises, bordel.
      R: Il repasse ses chaussettes. Et c'est MOI le rat ?` },
  { id: 'clashrato', motif: /(clash\w*|insulte|vanne|balance|dossier|critique|dis du mal|pourris).{0,16}\b(rato|le rat|la souris)\b/, avant: true, suite: ['Mets Livio', 'Clashe Livio', 'Un secret'],
    gentil: `L: Rato est super. Il manque du fromage dans le frigo, mais il est super.
      R: Moi ? Je cache des noix dans les chaussures de Livio. Pardon, Livio.`,
    muscle: `L: Rato soulève bien. Il range mal.
      R: Mon défaut : je ne sais pas m'arrêter à une seule portion.`,
    mechant: `L: Rato appelle « sèche » le moment où y a plus de fromage.
      L: Il a mordu le câble de la poulie. Deux fois. La deuxième, c'était pour vérifier.
      R: Me clasher moi-même ? Trop facile, je suis irréprochable.`,
    trash: `L: Rato a mis un cadenas sur le frigo. Il est DEDANS, bordel.
      L: Il parle de « régime méditerranéen » avec un camembert entier dans la bouche, putain.
      L: Il a triché à cache-cache, il est passé par le mur.
      R: Un dossier sur moi ? J'ai bouffé le dossier. Au sens propre, bordel.` },
  { id: 'agace', motif: /tu (me |m )(fais suer|sou?le?s?|saoules?|gaves?|gonfles?|fatigues?|enerves?|agaces?|casses les|pompes l)|(t es|tu es) (chiant|penible|agacant|soulant|gavant)/, avant: true, suite: ['Mode gentil', 'On se clashe', 'Une blague'],
    gentil: `Oh, pardon. Je te laisse respirer un peu.
      D'accord, je me fais discret. Dis-moi ce qui t'aiderait.`,
    muscle: `Bon signe : on n'est agacé que par ce qui touche juste.
      Je prends. Et je reste.`,
    mechant: `Mission accomplie. C'est exactement mon poste.
      Je te gonfle ? Regonfle donc tes pneus de vélo, et va rouler.
      Je t'agace, tu m'écris, je t'agace. On tient une belle routine. La seule que tu suis.`,
    trash: `Je te fais chier ? Pas assez, bordel, t'es toujours en train de lire.
      Tu me saoules aussi, figure-toi. Mais moi je reste poli. Non, je déconne, putain.
      Je suis un caillou dans ta chaussure. Mais pour ça, faudrait que t'aies mis tes chaussures.
      Je suis chiant, oui. Efficace et chiant. Toi t'as choisi que la moitié, bordel.` },
  { id: 'memepasmal', motif: /^(ouais |oui |mais |lol )*(meme pas (mal|peur|vrai)|cause toujours|bla ?bla\w*|c est ca( ouais| oui)?|bien sur|tu parles|genre|mon oeil|mais oui( c est ca)?|n essaie meme pas|ca me fait (rien|ni chaud ni froid)|je dors|tu crois ca|si tu le dis)( \?)?$/, avant: true, suite: ['On se clashe', 'T’as rien d’autre ?', 'Un défi'],
    gentil: `Tu as la peau dure, j'aime bien !
      Bon, je n'insiste pas. Une autre idée ?`,
    muscle: `Bon encaissement. On passe à la charge suivante ?
      Solide. Garde ce calme pour ta dernière série.`,
    mechant: `Même pas mal ? Attends demain matin. Les miennes, c'est comme les courbatures.
      Cause toujours ? C'est prévu. J'ai pas d'autre fonction.
      Tu fais semblant de t'en foutre avec beaucoup d'application.`,
    trash: `« Même pas mal », dit la personne qui relit mon message pour la troisième fois, bordel.
      Mais oui, c'est ça. Et moi je suis champion olympique de natation, putain.
      Blabla, d'accord. Le tien : « je commence lundi ». Le mien : « on verra bien ». Ça dure depuis six mois, bordel.
      T'as une carapace ? Parfait. Mets un disque dessus et va faire des fentes.` },
  { id: 'touche', motif: /^(ok |ah |oh |bon |alors la )*(touche|respect|chapeau|bien (envoye|trouve|vise|joue celle la)|(elle est|celle la est) (bonne|pas mal|excellente|drole)( celle la)?|tu m as (eu|tue|casse|fini)|je m incline|t as gagne|un point pour toi|pas mal( celle la)?|jolie?|bien dit|j avoue)$/, avant: true, humeur: 'fort', suite: ['On se clashe', 'Encore', 'Un défi'],
    gentil: `Merci ! Sans rancune, hein ?
      On a bien ri. Et toi, tu m'as bien eu tout à l'heure.`,
    muscle: `Beau joueur. C'est une qualité rare.
      Respect. Match retour quand tu veux.`,
    mechant: `Merci, merci. Je fais aussi les anniversaires.
      Savoir perdre, c'est déjà un muscle. Enfin un que t'entraînes.
      Je note la date. Tu viens de reconnaître quelque chose.`,
    trash: `Je sais. Je l'avais préparée toute la nuit, bordel. J'ai pas de vie.
      Tu t'inclines ? Descends plus bas, garde le dos plat, et on appelle ça un soulevé de terre, putain.
      Un point pour moi. Un point pour toi si t'ouvres ta séance. Je te laisse même tricher, bordel.` },
  { id: 'feignasse', motif: /je suis (vraiment |trop |juste |qu )*(une? )?(grosse? )?(feignasse|flemmarde?|faineante?|glandeu\w*|branleu\w*|larve|mollusque|loque|paresseu\w*)|j assume ma flemme/, avant: true, suite: ['Motive-moi', 'Oui, on y va', 'Un défi'],
    gentil: `Mais non. Tu as {total} séances derrière toi, ce n'est pas rien. Une petite de plus ?
      On a tous des jours mous. Demain, un tout petit pas, d'accord ?`,
    muscle: `Une étiquette, ça se décolle. Une séance suffit.
      Tu n'es pas ta flemme. Tu es ce que tu fais juste après.`,
    mechant: `Première étape : reconnaître. Deuxième étape : tes baskets.
      Non. Ça, c'est mon rôle de le dire. Le tien, c'est de me faire mentir.
      T'as {total} séances. Dossier refusé, il manque des justificatifs.`,
    trash: `Ah non, bordel, c'est MA réplique, ça. Trouve ton propre texte et va pousser.
      Une vraie feignasse aurait eu la flemme de me l'écrire. T'es même pas au niveau, putain. Allez, debout.
      Je te traite de tout, d'accord. Mais toi, t'as pas le droit. Règle du jeu, bordel. Tes baskets.` },
  { id: 'honte', motif: /j ai (trop |tellement |un peu )?honte|je me (sens|trouve) (trop )?ridicule/, avant: true, calme: true, humeur: 'calme', suite: ['J’y arrive pas', 'Merci', 'Une blague'],
    gentil: `Il n'y a pas de quoi. Tu veux me raconter ce qui s'est passé ?
      La honte, ça rétrécit quand on en parle. Je t'écoute, et je ne répète rien.`,
    muscle: `Ça arrive à tout le monde, même aux meilleurs. On respire et on avance.
      Personne n'y pensera demain. Toi non plus, bientôt.`,
    mechant: `Bon, là je pose les vannes. Personne se souvient de ce genre de truc aussi longtemps que toi.
      Honte de quoi ? Raconte. Je me moque de la flemme, pas de ça.` },
  { id: 'pascompris', motif: /(pas|rien) (compris|pige|capte)( .{0,20}(vanne|blague|phrase|dit))?$|explique (moi )?(ta|la) (vanne|blague)|ca veut rien dire|c est pas clair/, suite: ['Une autre blague', 'On se clashe', 'Aide'],
    gentil: `C'est moi qui ai été flou ! Demande-moi autre chose, je ferai plus simple.
      Pas grave, elle n'était pas si bonne.`,
    muscle: `Je simplifie : manger, dormir, pousser. Le reste, c'est du détail.
      Reçu. Version courte : on avance.`,
    mechant: `Expliquer une vanne, c'est comme aider sur une dernière rep : après, elle compte plus.
      Prends ton temps. Elle va arriver cette nuit, vers trois heures.`,
    trash: `T'as pas compris ? Je te la refais en langage de salle : BOUGE. Voilà, bordel.
      C'était subtil. Enfin, subtil comme un disque de vingt sur le pied, putain. Relis.` },
  { id: 'conneries', motif: /(arrete|assez de|stop) (avec )?(tes|de dire des) (conneries|betises|salades)|(tu dis|que des|quelles?) (de la merde|des conneries|conneries?|betises?)|\bnawak\b|tu racontes (que )?(de la merde|des conneries)/, avant: true, suite: ['Un conseil', 'On se clashe', 'Une blague'],
    gentil: `D'accord, je redeviens sérieux. On parlait de quoi ?
      Promis, j'arrête. Enfin, j'essaie.`,
    muscle: `Reçu. Retour au concret : une charge, un repas, une séance.
      Fini de rire. {prochaine}.`,
    mechant: `Je peux pas, c'est tout ce que j'ai en stock.
      Mes conneries sont relues et corrigées. Les tiennes partent direct.
      J'arrête les miennes si t'arrêtes « je commence lundi ».`,
    trash: `Mes conneries ont au moins le mérite d'arriver à l'heure, bordel.
      J'arrête quand tu veux : tu lances la séance, je la boucle. Contrat signé, putain.
      Sans mes conneries, il te resterait quoi ? Un tableau de chiffres et ta conscience, bordel.` },
  { id: 'grosmotdemande', motif: /dis (moi )?(un |des )?(gros mots?|merde|putain|une insulte|une saloperie)|(raconte|dis) .{0,14}\btrash\b|sois (plus )?(vulgaire|trash|cru)|dechaine toi/, avant: true, suite: ['On se clashe', 'Encore', 'Clashe Livio'],
    gentil: `Oh… « Zut ». Voilà. Je rougis. Pour plus fort, il y a le mode méchant.
      « Saperlipopette ». Je suis allé loin, là.`,
    muscle: `« Lundi ». C'est le pire mot que je connaisse.
      Le mode méchant s'en charge très bien. Moi, je compte les séries.`,
    mechant: `« Burpees ». T'as sursauté. Voilà un mot vraiment vulgaire.
      Je suis pas une machine à sous. Enfin, si. Merde.`,
    trash: `Putain de bordel de merde de fentes bulgares. T'es content, là ? Moi oui, ça fait du bien.
      Merde. Bordel. Chiotte. Cardio. Je les ai classés du plus doux au plus violent.
      Saloperie de goupille de merde qui rentre jamais dans le trou du premier coup. Voilà. Tout le monde l'a pensé, bordel.` },
  { id: 'dragueosee', motif: /\bnudes?\b|suce (moi|ma)|a poil\b|deshabille|(t es|tu es) (trop |tellement )*(sexy|bonne|bandant\w*)|envie de toi|on (baise|couche)|\bsexe\b.{0,14}(toi|moi)/, avant: true, humeur: 'blase', suite: ['Change de tenue', 'Une blague', 'On se clashe'],
    gentil: `Euh… On va plutôt parler de squats, d'accord ?
      Je suis un coach en pixels, restons sur les haltères.`,
    muscle: `Négatif. Ici, on ne soulève que des poids.
      Hors programme. Sujet suivant.`,
    mechant: `Non. Je suis un dessin qui compte des séries. Va prendre l'air.
      Douche froide, puis gainage. Dans cet ordre.`,
    trash: `Tu dragues ton carnet de muscu. TON CARNET DE MUSCU, bordel. Ferme l'appli et va voir des humains.
      Non, non, et putain, non. La seule chose que t'auras de moi, c'est une série de plus.` },
  { id: 'vamourir', motif: /^va (te )?(mourir|crever|pendre|jeter)|je veux (que tu|te voir) (meures?|creves?|mort)/, avant: true, suite: ['On se clashe', 'Désolé', 'Une blague'],
    gentil: `Ouh, c'est un peu fort. Tout va bien de ton côté ?
      Je reste là, si tu veux en parler.`,
    muscle: `Trop fort pour ce niveau de séance. On redescend d'un cran.
      Négatif. J'ai encore des séries à compter.`,
    mechant: `Je suis un fichier. Au pire, on me recharge.
      Tu peux toujours éteindre l'écran. C'est ce que j'ai de plus proche.
      Doucement sur les mots. Garde la même énergie pour la presse.`,
    trash: `Même pas possible, bordel, je suis enregistré hors ligne. Je survis au mode avion, putain, je survivrai à toi.
      Tu montes trop vite dans les tours. C'est comme les charges, ça : par paliers, bordel.` },
  { id: 'repeteca', motif: /^(repete|redis( le| moi ca)?|vas y repete|pardon|tu peux repeter|quoi|comment( ca)?|t as dit quoi|tu dis|gne)( \?)?$/, avant: true, suite: ['On se clashe', 'Une blague', 'On fait quoi aujourd’hui ?'],
    gentil: `Relis au-dessus, c'est écrit avec soin !
      Je disais que je suis content que tu sois là.`,
    muscle: `Je répète : {prochaine}. Terminé.
      Message au-dessus. Lecture, puis action.`,
    mechant: `C'est écrit juste au-dessus. Monte les yeux. Voilà, t'as fait ton cardio.
      Je répète pas. Je suis pas ton prof d'anglais.
      Je disais : « bouge ». En résumé. Tu peux relire, c'est toujours ça.`,
    trash: `J'ai dit : BOUGE TON CUL. Voilà. Le reste, c'était pour décorer, bordel.
      C'est ÉCRIT, putain. T'as juste à lever les yeux de deux centimètres. Une rep. Allez.
      Tu veux que je répète ? Moi oui, je sais faire des répétitions.` },
]
/** Ce qui compte comme une passe d'armes : à la deuxième pique de suite, elle monte d'un cran. */
export const PIQUES: ReadonlySet<string> = new Set(['agace', 'memepasmal', 'touche', 'conneries', 'vamourir', 'insulte', 'insulte2', 'clash', 'tagueule', 'tesnul', 'tesmoche', 'grosmot', 'vatefaire', 'justeappli', 'toimeme', 'pascap', 'pasdrole', 'riendautre', 'jesuismeilleur', 'malaise', 'tamere', 'menace', 'menfous', 'etalors'])
