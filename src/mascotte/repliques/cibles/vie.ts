import type { Cible } from '../cibles.ts'

const PROCHE = 'pere|mere|papa|maman|grand pere|grand mere|papy|papi|mamie|frere|soeur|oncle|tante|cousine?|ami|amie|pote|chien|chat|chienne|chatte'

/** Ce qui se passe hors de la salle. `calme` : on ne pousse pas à s'entraîner. */
export const VIE: Cible[] = [
  { id: 'deuil', motif: new RegExp(`(mort|deces|decede\\w*|enterrement|enterre|obseques).{0,20}\\b(${PROCHE})\\b|perdu (mon|ma|un|une) (${PROCHE})\\b|\\b(${PROCHE})\\b .{0,14}(est |vient de |a )?(mort|morte|decede\\w*|mourir|parti pour toujours)\\b|un deuil|en deuil`), calme: true, avant: true, humeur: 'calme', suite: ['Merci'],
    fixe: `Je suis désolé. Vraiment. Prends tout le temps qu'il te faut, les séances attendront. Entoure-toi de gens que tu aimes, mange un peu, dors quand tu peux. Et si c'est trop lourd à porter, le 3114 répond jour et nuit, gratuitement.` },
  { id: 'seul', motif: /(me sens|suis|reste) (tres |trop |si |tout |toujours )*(seule?s?|isolee?)\b(?! a la salle)|personne (a qui|avec qui|ne m|m)|(pas|plus) d amis?\b/, calme: true, humeur: 'calme', suite: ['Une blague', 'Merci'],
    gentil: `C'est dur à dire, merci de me l'avoir écrit. Il y a quelqu'un à qui tu pourrais envoyer un message, là, tout de suite ?
      Je suis là pour discuter, mais tu mérites aussi de vraies personnes. Un message à un proche ce soir, même court ?`,
    muscle: `Ça pèse, je comprends. Un petit pas aujourd'hui : un appel, un message, une marche là où il y a du monde.
      Les mêmes têtes à la même heure à la salle, un « salut », puis deux. C'est souvent comme ça que ça commence.`,
    mechant: `Là j'arrête mon numéro deux minutes. Appelle quelqu'un. N'importe qui que t'aimes bien. Ce soir.
      Je suis grande gueule, mais je suis pas un remplaçant pour de vrais potes. Écris à quelqu'un, d'accord ?`,
    faits: `Et si ça devient trop lourd, le 3114 écoute jour et nuit, gratuitement.` },
  { id: 'rupture', motif: /(m a|on s est|on a|vient de|je l ai).{0,12}(quitte\w*|largue\w*|trompe\w*|plaque\w*|separe\w*|rompu)|\brupture\b|\b(mon|ma) ex\b|chagrin d amour|coeur brise/, calme: true, humeur: 'calme', suite: ['Motive-moi', 'Une blague', 'Merci'],
    gentil: `Aïe. Ça fait vraiment mal, et c'est normal. Entoure-toi ces jours-ci.
      Prends soin de toi : manger, dormir, voir des gens. Le reste reviendra.
      Tu as le droit d'être mal quelques jours. Je reste là.`,
    muscle: `Un jour après l'autre. Bouger un peu aide à vider la tête, quand tu le sentiras.
      Coup dur. On garde les bases : sommeil, repas, un ami au téléphone.`,
    mechant: `Merde. Bon. Va voir tes potes, mange un truc correct et supprime pas ton téléphone, juste le numéro.
      Ça craint, je vais pas te mentir. Mais tu vas t'en remettre, et je serai toujours aussi pénible.`,
    trash: `Putain, désolé. Pas de message à deux heures du mat', c'est ma seule règle. Va dormir chez un pote.
      Relis pas les vieilles conversations. Pose ce téléphone, sors, prends l'air. Ça, c'est un ordre.` },
  { id: 'dispute', motif: /disput|embrouill|engueul|(suis|s est|on est) fache|prise? de tete avec|me prend la tete/, humeur: 'calme', suite: ['Motive-moi', 'Une blague', 'On fait quoi aujourd’hui ?'],
    gentil: `Laisse redescendre avant de répondre. Tu veux en parler ou te changer les idées ?
      Pas facile. Une marche de dix minutes, et les mots viennent mieux après.
      Avec {qui}, vous avez sûrement tous les deux un bout de raison. Laisse passer une nuit.`,
    muscle: `Première règle : on n'envoie aucun message en colère. Deuxième règle : on bouge.
      {qui}, la séance, puis la discussion. Dans quel ordre ? Séance d'abord.`,
    mechant: `Écris ton message de douze lignes. Relis-le. Efface-le. Va pousser. Reviens lui parler après.
      {qui} t'a mis dans cet état ? Parfait, la presse à cuisses a besoin de quelqu'un comme toi.`,
    trash: `Garde ta rage pour la barre, elle, elle répond pas par « vu ».
      Vous vous engueulez pour quoi, encore ? Laisse tomber deux heures. Fais tes séries, puis règle ça comme les grands.` },
  { id: 'reussite', motif: /(j ai |on a |je l ai |ai enfin )(enfin |bien |trop )?(eu|reussi|valide|obtenu|decroche|gagne)\b(?!.{0,8}(sale|mauvaise)).{0,34}(exam\w*|partiels?|permis|diplome|bac|bts|\bbut\b|annee|semestre|stage|alternance|entretien|concours|notes?|moyenne|\bds\b|boulot|job|match|1[2-9]|20)|\b(suis|ete) (admise?|prise?|acceptee?|recue?)\b.{0,20}|(exam\w*|partiels?|oral|entretien|\bds\b|permis) .{0,14}bien passee?/, avant: true, humeur: 'fete', suite: ['Une idée de repas', 'Mes records', 'Motive-moi'],
    gentil: `BRAVO ! Tu l'as mérité. Tu vas fêter ça comment ?
      Quelle bonne nouvelle ! Je suis super content pour toi.
      Yes ! Tu vois que le travail paie. Savoure bien.`,
    muscle: `Objectif atteint. Même recette que la salle : du travail, encore du travail, et ça tombe.
      Validé ! Énorme. On note la date et on vise la suite.
      Ça, c'est un record qui ne rentre pas dans l'appli, mais il compte double.`,
    mechant: `Attends… t'as réussi un truc ET tu viens me le dire sans excuse derrière ? Bravo. Vraiment.
      Pas mal. Voilà. C'est mon maximum en compliment, encadre-le.`,
    trash: `Putain, BRAVO ! Voilà. Je l'ai dit. Maintenant file fêter ça avant que je redevienne moi-même.
      T'as géré, bordel. Ce soir t'as le droit de frimer. Demain, séance.` },
  { id: 'echecexam', motif: /(rate|foire|plante|loupe|pas eu|echoue)\w*.{0,24}(exam\w*|partiels?|\bds\b|permis|oral|controle|interro|annee|semestre|concours|entretien|bac\b)|(sale|mauvaise|pire) note|rattrapages?|\bredouble/, avant: true, humeur: 'calme', suite: ['Motive-moi', 'Une blague'],
    gentil: `C'est décevant, je comprends. Une note ne dit pas ce que tu vaux.
      Respire ce soir, et demain regarde une seule chose : ce qui a coincé.
      Beaucoup de gens que tu admires ont raté la même chose.`,
    muscle: `Raté aujourd'hui, réussi au prochain essai. Comme une charge : on analyse et on recommence.
      Reprends la copie, note trois erreurs, travaille celles-là. Pas tout le cours.`,
    mechant: `Bon. C'est fait. Tu pleures ce soir, tu bosses demain. Ça marche pour la muscu et pour le reste.
      T'as raté. Bienvenue au club de tous les gens qui ont essayé un truc.`,
    trash: `Ça fait chier, ouais. Mais une note, c'est un bout de papier, bordel, pas ton avenir. On s'y remet demain.
      T'avais révisé ou t'avais « regardé le cours » ? Voilà. La prochaine fois, tu fais les exos.` },
  { id: 'reviser', motif: /\brevis\w*|memoris\w*|me concentrer|concentration|(apprendre|bosser) (mes|le|un) cours|j ai (un |des )?(controle|interro|devoirs?|exam\w*|partiels?|\bds\b)/, humeur: 'explique', suite: ['Une blague', 'Un défi', 'On fait quoi aujourd’hui ?'],
    faits: `Ce qui marche le mieux : te poser des questions sans regarder le cours, refaire des exercices, et étaler sur plusieurs jours. Relire et surligner donne surtout l'impression de savoir.
      Vingt-cinq minutes sans téléphone, cinq minutes debout, et on recommence quatre fois. Le sommeil de la veille compte plus que la dernière heure de révision.`,
    gentil: `Commence par la matière qui te fait le plus peur, juste vingt-cinq minutes.
      Pour {matiere}, fais d'abord les exercices déjà corrigés, sans regarder la correction.
      Tu vas y arriver, un chapitre après l'autre.`,
    muscle: `{matiere} : trois blocs de 25 minutes, téléphone dans une autre pièce. Go.
      Réviser, c'est comme la salle : des séries courtes, intenses, avec du repos.
      Une séance légère entre deux blocs, et le cerveau repart.`,
    mechant: `Tu m'écris. Donc tu révises pas. Je te vois.
      Pour {matiere}, les notifications vont pas t'aider. Éteins ça.
      Ouvre le cours. Pas « bientôt ». Là.`,
    trash: `Lâche ce téléphone et va bosser {matiere}, bordel. Je serai encore là après, malheureusement pour toi.
      Surligner tout le cours en jaune, c'est du coloriage, pas des révisions. Fais des exos.
      T'as ouvert quatre onglets et zéro cahier. Au boulot. Vingt-cinq minutes, je chronomètre dans ma tête.` },
  { id: 'entretien', motif: /entretien(?! (du|des|de la|de l)\b)|\bstages?\b|alternance|\bcv\b|embauch|premier jour (de |au )(boulot|travail|taf)/, humeur: 'explique', suite: ['Motive-moi', 'Une blague'],
    faits: `Pour un entretien : trois exemples concrets de choses que tu as faites, deux questions à poser sur le poste, le trajet vérifié la veille. Réponses d'une minute, pas plus.`,
    gentil: `Tu as des choses à raconter, crois-moi. Respire et sois toi-même.
      Répète à voix haute une fois ou deux, ça change tout.
      La régularité à la salle, c'est une vraie qualité à raconter.`,
    muscle: `Épaules ouvertes, regard droit, phrases courtes. Comme avant une grosse série.
      Préparation, exécution, relance par mail le lendemain. On déroule.`,
    mechant: `Dis pas « je suis perfectionniste » comme défaut. Personne y croit. Personne.
      Arrive dix minutes en avance, et laisse les excuses que tu me sors à la maison.` },
  { id: 'reveil', motif: /(arrive (pas|jamais|plus)|du mal|dur|galere|horrible) .{0,14}(me (re)?lever|me reveiller|se lever|sortir du lit)|(je viens de|viens juste de) me (lever|reveiller)|me leve a \d|il est (trop |encore |super |hyper )?tot\b|encore au lit|\breveil\b|(pas|mal) reveille/, humeur: 'dort', suite: ['Le café, bonne idée ?', 'On fait quoi aujourd’hui ?', 'Mal dormi'],
    faits: `Pour un réveil moins dur : la même heure tous les jours, le téléphone loin du lit, les volets ouverts tout de suite, un verre d'eau. La lumière du matin aide à s'endormir le soir.`,
    gentil: `Doucement. Un pied, puis l'autre. Un verre d'eau, et le reste suivra.
      Bonjour quand même ! Tu veux commencer par quelque chose de facile ?`,
    muscle: `Debout, volets, eau. Trois actions, zéro réflexion.
      Le sac prêt la veille, et la moitié du combat est gagnée.`,
    mechant: `« Cinq minutes. » T'as déjà dit ça il y a cinq minutes.
      Le bouton répéter, c'est se réveiller mal quatre fois au lieu d'une.`,
    trash: `Le réveil a sonné six fois et t'as gagné quoi ? Six fois la même souffrance, bordel. Debout.
      L: J'ai connu des réveils à quatre heures dans le froid. Toi t'as une couette et un croissant qui t'attend. Lève-toi.
      Pose tes pieds par terre. Voilà, c'était l'exercice le plus dur de la journée.` },
  { id: 'sieste', motif: /\bsiestes?\b/, humeur: 'dort',
    faits: `Repère : 10 à 20 minutes, avant 16 h. Assez pour repartir, pas assez pour te réveiller dans le brouillard ni gâcher la nuit.`,
    gentil: `Excellente idée, fais-toi ce cadeau.
      Mets un réveil, ferme les yeux, même sans dormir ça repose.`,
    muscle: `Sieste courte, séance longue. Combo gagnant.
      Vingt minutes, réveil réglé, et on repart à plein.`,
    mechant: `Vingt minutes. Pas trois heures avec la trace de l'oreiller sur la joue.
      Je te réveille dans vingt minutes. Et je suis pas doux.` },
  { id: 'lundi', motif: /(c est|encore|deja|un) lundi|(deteste|aime pas|hais) (le |les )?lundis?|lundi de merde/, humeur: 'blase', suite: ['Oui, on y va', 'Une blague', 'Motive-moi'],
    gentil: `Courage pour ce début de semaine ! Une petite chose sympa prévue aujourd'hui ?
      Le lundi passe mieux avec un bon petit-déj et une séance.`,
    muscle: `Lundi, compteur à zéro. C'est le meilleur jour pour prendre de l'avance.
      La semaine se gagne le lundi. {prochaine} ?`,
    mechant: `Le lundi t'a rien fait. C'est toi qui l'as regardé de travers.
      Lundi, jour officiel des bonnes résolutions de la semaine. T'en es à la combien ?`,
    trash: `Ouais, c'est lundi. Tout le monde a remarqué, bordel. Fais ta séance et il sera utile.
      Le lundi, la salle est pleine de gens qui veulent changer de vie. Vendredi y a plus personne. Sois encore là vendredi.` },
  { id: 'vendredi', motif: /(vivement|enfin|c est|presque) (le |les )?(vendredi|samedi|week ?end)|\btgif\b/, humeur: 'content', suite: ['Oui, on y va', 'Une idée de repas', 'Une blague'],
    gentil: `Le week-end arrive ! Tu as prévu quelque chose qui te fait plaisir ?
      Belle fin de semaine à toi. Repose-toi un peu aussi.`,
    muscle: `Finis la semaine avec une séance, le week-end sera deux fois meilleur.
      {semaine} cette semaine. On en ajoute une avant de souffler ?`,
    mechant: `Le week-end, ça se mérite. {semaine} cette semaine. Alors, mérité ou pas ?
      Vendredi soir, la salle est vide. Aucune queue, aucune excuse.`,
    trash: `Week-end, mon œil. T'as deux jours entiers devant toi et pas une seule excuse valable, bordel.
      Fais ta séance maintenant et après je te lâche jusqu'à lundi. Promis. Enfin presque.` },
  { id: 'dimanche', motif: /c est dimanche|(blues|deprime|cafard) du dimanche|dimanche soir/, humeur: 'calme',
    gentil: `Dimanche tranquille ? Prépare deux repas et ton sac, et demain sera plus doux.
      Repose-toi pour de vrai aujourd'hui, ça fait partie du plan.`,
    muscle: `Dimanche : on cuisine, on range le sac, on choisit les jours de la semaine. Dix minutes.
      La semaine prochaine se prépare maintenant.`,
    mechant: `Le blues du dimanche, c'est le lundi qui frappe à la porte. Prépare ton sac, il fera moins peur.
      T'as passé la journée en pyjama ? Je juge pas. Si, un peu.` },
  { id: 'cannabis', motif: /\b(joints?|weed|shit|beuh|cannabis|bedos?|cocaine|\bcoke\b|ecstasy|\bmdma\b|drogues?)\b/, calme: true, humeur: 'calme', suite: ['Merci'],
    fixe: `Je ne te fais pas la morale, mais je ne suis pas la bonne personne pour ça. Pas d'entraînement ni de volant dans cet état. Pour poser tes questions sans jugement : Drogues info service, 0 800 23 13 13, tous les jours de 8 h à 2 h, gratuit et anonyme. Si quelqu'un se sent mal maintenant : le 15 ou le 112.` },
  { id: 'tabac', motif: /\b(fume|fumes|fumer|fumeuse?s?|clopes?|cigarettes?|vapot\w*|vaper?|puffs?|nicotine|tabac)\b/, calme: true, humeur: 'explique', suite: ['Merci', 'On fait quoi aujourd’hui ?'],
    faits: `Pour arrêter ou réduire : Tabac info service, le 39 89, du lundi au samedi de 8 h à 20 h, avec un vrai suivi gratuit par un tabacologue. Le souffle s'améliore dès les premières semaines sans tabac.`,
    gentil: `Aucun jugement. Tu as envie d'arrêter, de réduire, ou juste d'en parler ?
      Chaque cigarette en moins compte. Et on peut s'y reprendre plusieurs fois.`,
    muscle: `Ton cardio te dira merci au bout de quelques semaines. Un appel, et tu as un plan.
      Une envie dure quelques minutes. Marche, bois un verre d'eau, et elle passe.`,
    mechant: `Tes poumons bossent en heures sup. Appelle le 39 89, ils sont bien plus doués que moi et ils gueulent moins.
      Je vais pas te faire la morale, tu la connais par cœur. Le jour où tu veux arrêter, y a des gens pour ça.` },
  { id: 'chaleur', motif: /j ai (trop |super |tres )?chaud|canicule|(trop|super|tellement|hyper) chaud|\b(3[0-9]|4[0-5]) ?(degres|c)\b|creve de chaud/, humeur: 'explique',
    faits: `Par forte chaleur : séance tôt le matin ou tard le soir, un peu moins de séries, des repos plus longs, une grande gourde. Maux de tête, frissons ou nausées : on arrête et on se met au frais.`,
    gentil: `Vas-y mollo aujourd'hui, et bois avant d'avoir soif.
      Une salle climatisée ou un jour de repos, les deux sont de bons choix.`,
    muscle: `On garde l'intensité, on baisse le volume. Et de l'eau à chaque repos.
      Serviette mouillée sur la nuque, gourde pleine, séance courte.`,
    mechant: `Il fait chaud, oui. C'est le seul jour où je te laisse baisser les séries. Bois.
      Joue pas au héros par 38 degrés. Le malaise, c'est pas un record.` },
  { id: 'froid', motif: /(trop|super|tellement|hyper|il fait) froid|verglas|il gele|\bneige|ca caille|me les (gele|caille)/, humeur: 'explique', suite: ['Oui, on y va', 'Motive-moi'],
    faits: `Quand il fait froid, double l'échauffement : dix minutes de cardio, puis deux séries légères de plus. Garde un haut à manches longues jusqu'à ce que tu aies chaud. Sur le verglas, la course attendra.`,
    gentil: `Une bonne couche, un thé avant, et tu seras au chaud en dix minutes.
      Le plus dur, c'est la porte d'entrée. Après, ça va tout seul.`,
    muscle: `Le froid s'arrête à la porte de la salle. Entre vite.
      Échauffement long, muscles prêts, et tu oublies la météo.`,
    mechant: `T'as un manteau, des jambes et zéro excuse. En route.
      Il fait froid, alors bouge. C'est littéralement le remède.`,
    trash: `Tu sais ce qui réchauffe ? Dix séries de squats. Ta couette, elle fait que te conserver au frais.
      Il caille pour tout le monde, bordel. Y en a qui sont déjà au rack.` },
  { id: 'transport', motif: /\b(bus|tram|metro|rer|tgv|embouteillages?|bouchons|greve)\b|(mon|le|un|dans le) train\b(?! de)/, avant: true, humeur: 'blase',
    gentil: `Les transports, quelle patience il faut ! Profites-en pour noter tes repas ou choisir ta séance.
      Un trajet, c'est du temps pour une bonne playlist.`,
    muscle: `Descends un arrêt plus tôt, marche le reste. Dix minutes gagnées.
      Trajet mort ? Prépare ta séance, tu gagneras du temps sur place.`,
    mechant: `Reste debout sans te tenir. Voilà, du gainage gratuit.
      Le bus est en retard. Toi aussi, sur ta séance.` },
  { id: 'menage', motif: /\bmenage\b|vaisselle|(faire|fais|fait|une) (la |de |ma )?lessive|ranger (ma|la) (chambre|cuisine|maison|piece)|aspirateur|repassage/, humeur: 'content',
    gentil: `Musique à fond, vingt minutes, et tout paraît plus léger ensuite.
      C'est de l'activité aussi, ça compte pour bouger.`,
    muscle: `Gainage devant l'évier, fentes avec l'aspirateur. Séance validée.
      Vingt minutes chrono. On attaque la pièce la plus sale.`,
    mechant: `Tu fais le ménage pour éviter la séance ou la séance pour éviter le ménage ? Fais les deux.
      La vaisselle de trois jours, c'est plus de la vaisselle, c'est de l'archéologie. Au travail.` },
  { id: 'tenirmotivation', motif: /(rester|garder|tenir|trouver).{0,14}(motive|motivation|sur la duree|dans le temps|le rythme)|regularite|(etre|rester) reguli\w+|\bdiscipline|(prendre|garder|creer) (une |l |des )?habitudes?|perdu (la|ma) motivation/, humeur: 'explique', suite: ['Un défi', 'Combien de séances par semaine ?', 'Motive-moi'],
    faits: `Ce qui tient dans le temps : des jours fixes, un sac prêt la veille, et une version courte de la séance pour les mauvais jours. La motivation va et vient, l'horaire, lui, reste.
      Règle simple : ne jamais manquer deux fois de suite. Une séance ratée, c'est un accident. Deux, c'est une nouvelle habitude.`,
    gentil: `Vise petit et tiens-le. {semaine} cette semaine, c'est déjà du concret.
      Associe la séance à quelque chose que tu aimes : une playlist, un ami, un bon repas.
      Les jours sans envie comptent double. Même quinze minutes.`,
    muscle: `Décide une fois, le dimanche. Après, on exécute.
      {total} séances faites. C'est ta preuve que tu sais le faire.
      La discipline, c'est arrêter de négocier avec soi-même.`,
    mechant: `La motivation, c'est une amie qui vient quand il fait beau. Compte pas dessus.
      T'attends l'envie ? Moi j'attends toujours que tu arrêtes de l'attendre.`,
    trash: `Motivation mes couilles. Tu te brosses les dents par passion, toi ? Non. Tu le fais. Pareil pour la séance.
      Arrête de chercher LE déclic. Le déclic, c'est tes lacets, bordel. Tu les fais et tu pars.` },
  { id: 'objectif', motif: /(mon|mes|un|quel|des|atteindre) (objectif|but)s?\b(?! de la vie)|me fixer/, humeur: 'explique', bouton: ['Mon profil', '/profil'], suite: ['Mes records', 'Un défi', 'Combien de séances par semaine ?'],
    faits: `Un bon objectif tient en une ligne : un chiffre et une date. Par exemple « presse à 100 kg pour 8 répétitions fin mars ». Puis une action par semaine qui y mène.`,
    gentil: `Choisis quelque chose qui te fait sourire quand tu y penses.
      Un petit objectif atteint vaut mieux qu'un grand abandonné.`,
    muscle: `Chiffre, date, plan. Le reste, c'est du vent.
      Un objectif de force, un objectif d'habitude. Deux, pas dix.`,
    mechant: `« Être en forme », c'est pas un objectif, c'est un horoscope. Donne-moi un chiffre.
      Écris-le. Un objectif que personne connaît, c'est pratique : personne voit quand tu l'abandonnes.` },
  { id: 'resolution', motif: /resolutions?/, humeur: 'pense', suite: ['Oui, on y va', 'Me fixer un objectif', 'Motive-moi'],
    faits: `Une résolution qui tient : une seule, minuscule, à jour fixe. « Lundi et jeudi, 18 h, trente minutes » bat « je me remets au sport ».`,
    gentil: `Belle idée ! On commence par la plus petite version possible ?
      Pas besoin d'attendre une date, mais si elle t'aide, prends-la.`,
    muscle: `Commence avant tout le monde. En janvier, tu auras déjà de l'avance.
      Une résolution, un horaire, un sac prêt. On lance.`,
    mechant: `En janvier la salle déborde, en février elle respire. Tu seras dans quelle équipe ?
      Pourquoi attendre le 1er ? T'as peur que l'année soit pas au courant ?`,
    trash: `« Nouvelle année, nouveau moi. » Même canapé, bordel. Commence aujourd'hui, ça changera.
      Je te donne jusqu'au 12 janvier. Prouve-moi que je suis juste pessimiste.` },
  { id: 'miroir', motif: /miroir|selfie/, humeur: 'surpris',
    gentil: `Fais-toi un sourire, tu le mérites. Et regarde surtout tes progrès dans les chiffres.
      Le miroir sert à vérifier ta technique. Pour le reste, sois gentil avec la personne en face.`,
    muscle: `Le miroir contrôle la posture. Le carnet contrôle les progrès.
      Une photo par mois, même endroit, même lumière. Le reste, c'est du bruit.`,
    mechant: `Il a pas bougé depuis tout à l'heure, ton reflet. Continue tes séries.
      Trois minutes de miroir, une minute de travail. Inverse.` },
  { id: 'crushsalle', motif: /(fille|meuf|mec|gars|crush|quelqu un|nana).{0,34}(a la salle|a la muscu|me plait|aborder|draguer|mignon\w*)|(aborder|draguer|parler a).{0,24}(fille|mec|quelqu un|meuf|nana|crush)|j ai un crush/, humeur: 'surpris', suite: ['Une blague', 'Change de tenue'],
    faits: `À la salle : jamais pendant une série, jamais avec les écouteurs sur les oreilles. Un « salut » plusieurs fois, une question simple, et si les réponses sont courtes, on laisse tranquille.`,
    gentil: `Oh, c'est mignon ! Un sourire et un bonjour, sans pression, c'est un très bon début.
      Reste toi-même, et accepte aussi que ce soit non.`,
    muscle: `Bonjour, sourire, respect. La suite ne dépend pas que de toi.
      Va-y simple. Et ne change pas ta séance pour impressionner.`,
    mechant: `Et surtout, mets pas 20 kg de trop pour frimer. On a tous vu comment ça finit.
      « Salut. » Voilà. Cinq lettres. Tu soulèves plus lourd que ça.` },
  { id: 'exploit', motif: /(j ai |enfin |je viens de )(enfin |bien |quand meme )?(reussi|passe|fait|sorti|reussie?)\b.{0,16}(ma premiere|mon premier|la premiere|une) (traction|pompe|muscle up|dip|barre|\d+ ?kg)|(premiere|1ere) traction (faite|reussie)/, avant: true, humeur: 'fete', suite: ['Mes records', 'Motive-moi'],
    gentil: `ENFIN ! Souviens-toi de cette sensation, tu viens de la gagner toi-même.
      Bravo ! Et tu te rappelles quand tu pensais que c'était impossible ?`,
    muscle: `La première est la plus dure. Elle est derrière toi. On vise deux.
      Énorme ! Note-la dans l'appli, c'est une date à garder.`,
    mechant: `Bon. Ça, c'est du travail. J'ai rien à redire et ça m'énerve.
      Une ? Bien. Demain je veux… non, vas-y, savoure. Dix secondes.`,
    trash: `PUTAIN OUI ! Voilà ! C'est pour ça que je te gueule dessus depuis des semaines !
      T'as réussi, bordel. Je suis presque ému. Presque. Remets-en une.` },
]
