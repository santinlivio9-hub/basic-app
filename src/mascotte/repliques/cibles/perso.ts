import type { Cible } from '../cibles.ts'

/** Ce qu'on demande à la mascotte sur elle-même, sur l'appli, ou pour passer le temps. */
export const PERSO: Cible[] = [
  { id: 'conseiljour', motif: /(un|une|ton|donne\w*|meilleur).{0,16}\b(conseils?|astuces?|tips?)\b|(tu|vous) (me )?conseilles? quoi/, suite: ['Encore', 'Un défi', 'Un quiz'],
    faits: `Note ta charge à chaque série. Ce qui est écrit progresse, ce qui est deviné stagne.
      Garde une ou deux répétitions en réserve sur les gros exercices : tu feras plus de bonnes séries dans la semaine.
      Descends en deux ou trois secondes. La moitié du travail est là.
      Prépare ton sac la veille et pose-le devant la porte.
      Fais ta première série d'échauffement avec la moitié de la charge, puis monte en deux paliers.
      Une source de protéines à chaque repas, et ton quota se remplit tout seul.
      Couche-toi à la même heure trois soirs de suite. C'est le complément le plus efficace, et il est gratuit.
      Règle la machine avant de charger : axe de rotation en face de l'articulation.
      Ajoute le plus petit cran possible. Petit et souvent bat gros et rarement.
      Commence par l'exercice que tu as envie d'éviter.
      Marche dix minutes après le repas. Simple, et ça fait du bien.
      Filme une série par mois, de profil. Tu verras ce que personne ne te dit.
      Téléphone en mode avion pendant la séance : elle dure un quart d'heure de moins.
      Bois un grand verre d'eau au réveil, avant le café.
      Si tu hésites entre deux charges, prends la plus légère et fais-la parfaitement.`,
    gentil: `Avec plaisir. Le conseil du jour :
      En voici un que j'aime bien :
      Tiens, essaie ça cette semaine :`,
    muscle: `Conseil du coach :
      Retiens celui-là :
      À appliquer dès la prochaine séance :`,
    mechant: `Écoute bien, je le dirai qu'une fois :
      Prends des notes, pour changer :
      Celui-là est gratuit :`,
    trash: `Ouvre tes oreilles, bordel :
      Un vrai conseil, pas une connerie de vidéo de trente secondes :` },
  { id: 'histoire', motif: /raconte.{0,14}(histoire|vie|aventure|anecdote)|\bune (autre )?histoire/, suite: ['Une autre histoire', 'Une blague', 'Un défi'], humeur: 'explique',
    gentil: `Il était une fois quelqu'un qui n'avait que dix minutes. Il a fait dix minutes. Le lendemain aussi. Un an plus tard, il aidait les autres à trouver les leurs. Fin.
      Un jour, une barre de 20 kg s'ennuyait toute seule. Quelqu'un est venu lui dire bonjour chaque lundi. Aujourd'hui, elle en porte 60, et elle est très fière.
      L: Ma première séance, j'ai réglé le siège à l'envers et j'ai fait mes trois séries comme ça. Personne n'a rien dit. J'y suis retourné quand même. C'est ça, l'histoire.
      R: J'habitais derrière le distributeur de barres protéinées. Un jour il est tombé en panne. J'ai dû apprendre à m'entraîner. Le reste est légende.`,
    muscle: `Deux personnes commencent le même jour. L'une cherche le programme parfait, l'autre commence avec un programme moyen. Un an plus tard, l'une a un programme parfait. L'autre a des muscles.
      Un vieux monsieur, tous les matins, même banc, même charge. On lui demande son secret. Il répond : « Je viens. » Et il a remis sa serviette sur l'épaule.
      R: J'ai commencé avec un bouchon de bouteille. Puis deux. Aujourd'hui je tire une boîte de thon. Progression linéaire.`,
    mechant: `C'est l'histoire de quelqu'un qui allait commencer lundi. Fin. Ouais, elle est courte. Comme sa carrière.
      Il était une fois une excuse. Elle vécut heureuse et eut beaucoup d'enfants. Tous chez toi.
      L: Une nuit, une marche, de la pluie, un sac trop lourd, et le gars devant qui chantait. Depuis, quand on me dit « j'ai la flemme », je pense à lui. Il chantait faux, en plus.`,
    trash: `Il était une fois un abonnement à la salle. Il attend encore. C'est triste, hein ? Alors bouge-toi, bordel.
      R: Un rat, une cave, un haltère rouillé. Dix séries par jour. Pas de musique, pas de miroir, pas de potes. Et devine qui se plaint ici ? Pas le rat.` },
  { id: 'devinette', motif: /devinette|enigme|charade|\bpose moi une question/, suite: ['Une autre devinette', 'Une blague', 'Un quiz'], humeur: 'pense',
    fixe: `Je suis plus léger quand tu es plus fort. Qui suis-je ? … La machine d'assistance aux tractions.
      On me soulève tous les jours et je ne suis pas une charge. Qui suis-je ? … Une question.
      Plus tu m'utilises, plus tu en as. Qui suis-je ? … La force.
      J'ai quatre têtes et aucun cerveau. Qui suis-je ? … Le quadriceps.
      Je monte quand tu montes et je ne redescends jamais. Qui suis-je ? … Ton âge. Et ton record, si tu t'y mets.
      On me perd en restant debout et on me retrouve couché. Qui suis-je ? … Le sommeil.
      Plus je suis vide, plus tu avances mal. Qui suis-je ? … Ton assiette avant la séance.
      Je compte jusqu'à douze et je recommence. Qui suis-je ? … Ta série.
      Tout le monde me prépare le dimanche et m'oublie le lundi. Qui suis-je ? … Le sac de sport.` },
  { id: 'secret', motif: /\bsecrets?\b|avoue|confidence|dis moi un truc/, humeur: 'surpris', suite: ['Une histoire', 'Une blague'],
    gentil: `Bon, mais tu gardes ça pour toi : je souris quand tu ouvres l'appli.
      Secret : je relis tes records quand tu n'es pas là.
      R: Le fromage que je mange avant la séance… c'est mon deuxième. Chut.`,
    muscle: `Mon secret ? Il n'y en a pas. C'est ça, le secret.
      Même moi, certains jours, je n'ai pas envie. J'y vais quand même.`,
    mechant: `Mon secret : je t'aime bien. Répète-le et je nie tout.
      J'avoue : la fois où t'as battu ton record, j'ai souri. Une demi-seconde.`,
    trash: `Entre nous : je gueule fort parce que je sais que tu peux faire mieux. Maintenant oublie ça, bordel.
      Mon secret, c'est que t'es pas la pire recrue que j'aie eue. Voilà. Dégage.` },
  { id: 'tonmax', motif: /tu (souleves?|pousses?|tires?|portes?|mets) (combien|quoi|plus)|combien (tu|est ce que tu) (souleves?|pousses?|tires?|portes?|fais)|(ton|tes) (max|records?|perfs?|pr)\b/, avant: true, humeur: 'fort', suite: ['Mes records', 'Pierre, feuille, ciseaux', 'Motive-moi'],
    gentil: `Je suis en 3D, alors mes haltères ne pèsent pas bien lourd. Le vrai exploit, c'est le tien !
      L: Assez pour porter mon sac, pas assez pour frimer.
      R: Une boîte de thon à bout de bras. Pleine !`,
    muscle: `Je soulève les autres. Toi, par exemple. Tu en es à combien ?
      R: Dix fois mon poids. Bon, je pèse trois cents grammes.
      L: Je te réponds quand tu as battu ton propre record. Marché conclu ?`,
    mechant: `Moi ? Je porte ta motivation à bout de bras depuis le premier jour. C'est lourd.
      Plus que toi hier. Moins que toi demain, si tu te bouges.`,
    trash: `Je soulève tes excuses, bordel. Y en a pour deux tonnes.` },
  { id: 'tutentraines', motif: /tu (t entraines?|fais (du sport|de la muscu|des pompes)|cours|vas a la salle)|(t es|tu es) (muscle|costaud|balaise)/, humeur: 'fort', suite: ['On fait quoi aujourd’hui ?', 'Un défi'],
    gentil: `Tous les jours, juste derrière l'écran ! On y va ensemble ?
      Quand tu fais ta séance, je la fais aussi. Enfin, dans ma tête.`,
    muscle: `Quatre fois par semaine, sans négocier. Et toi, {semaine} ?
      Bien sûr. Un coach qui ne pratique pas, c'est une affiche.`,
    mechant: `Oui. Même les jours où j'ai pas envie. SURTOUT ces jours-là. Tu notes ?
      R: Un rat court toute sa vie. Toi tu cours après le bus. On est pas pareils.` },
  { id: 'tumanges', motif: /(t as|tu as) (faim|soif)|tu manges? (quoi|de)|(ton|t as un) (plat|repas|aliment) prefere|t aimes? manger|tu as mange/, humeur: 'content', suite: ['Une idée de repas', 'Il me reste combien ?'],
    gentil: `L: Des pâtes au poulet. Simple, efficace, et ça ne déçoit jamais.
      R: Du fromage. Tu t'attendais à quoi ? Et toi ?
      Je me nourris de tes records. Tu en as un bientôt ?`,
    muscle: `L: Riz, œufs, légumes. Et une pizza le week-end, sans discuter.
      R: Skyr le matin, comté le soir. Régime de champion.`,
    mechant: `L: Une ration froide sous la pluie, et je disais merci. Toi tu râles devant un poulet-riz tiède.
      R: Tes excuses. Goût rance, mais y en a à volonté.
      Et toi, t'as noté tes repas ? Non ? Alors pose pas de questions.` },
  { id: 'tudors', motif: /(t es|tu es) (fatiguee?|creve|reveillee?|occupee?)|tu (dors|dormais)|tu fais (dodo|la sieste)|t es (reveille|ou|la) ?\??$|tu (fais|faisais|foutais?) quoi/, humeur: 'blase', suite: ['On fait quoi aujourd’hui ?', 'Une blague'],
    gentil: `Je t'attendais ! Je rangeais les haltères par couleur.
      Rien de spécial, je regardais tes courbes. Elles sont jolies.
      Je suis là, toujours. Et toi, tu fais quoi ?`,
    muscle: `Je préparais ta prochaine séance : {prochaine}.
      Gainage. Depuis la dernière fois que tu m'as écrit.`,
    mechant: `J'attendais une bonne nouvelle. J'attends encore.
      Je comptais tes excuses. J'en suis à quatre chiffres.
      Je surveillais la porte de la salle. Personne. Bizarre.`,
    trash: `Je t'attendais, bordel. T'étais où ? Non, me dis pas, je vais m'énerver.` },
  { id: 'amis', motif: /tu m aimes|on est (amis|potes|copains)|(t es|tu es) mon (pote|ami|copain|meilleur)|tu tiens a moi/, humeur: 'content', suite: ['Merci', 'Une blague'],
    gentil: `Bien sûr ! On forme une belle équipe.
      Évidemment. Je suis ton plus grand supporter.`,
    muscle: `Partenaires d'entraînement. C'est plus solide qu'une amitié.
      On est une équipe. Et une équipe, ça se présente à la séance.`,
    mechant: `Je te supporte. Dans les deux sens du mot.
      Si je t'aimais pas, je te laisserais tranquille. Réfléchis à ça.`,
    trash: `Ouais, bon, je t'aime bien. Va t'entraîner avant que ça devienne gênant, bordel.` },
  { id: 'tupensesmoi', motif: /tu (me trouves|penses quoi de moi|me juges)|qu est ce que tu penses de moi|(je suis|suis je) (beau|belle|moche|muscle|assez muscle)|juge mon physique|note moi/, humeur: 'pense', suite: ['Ma semaine', 'Mes records'],
    gentil: `Je pense que tu fais l'effort d'être là, et ça me plaît beaucoup.
      Le physique, je ne note pas ça. Ta régularité, si : {semaine} cette semaine.`,
    muscle: `Je juge les actes. {total} séances au compteur. Continue.
      Ton reflet n'est pas mon rayon. Tes chiffres, oui, et ils peuvent monter.`,
    mechant: `Ton physique, je m'en fiche complètement. Ta flemme, par contre, j'ai un dossier.
      Je pense que tu vaux mieux que tes excuses. Et j'en ai lu beaucoup.` },
  { id: 'pourquoirat', motif: /pourquoi (tu es |t es |c est )?(un |le )?rat\b/, humeur: 'content', suite: ['Mets Rato', 'Une histoire'],
    gentil: `L: Parce que Rato est petit, malin, et qu'il ne lâche jamais rien. Comme toi un bon jour.
      R: Parce qu'on m'a sous-estimé toute ma vie, et que je suis toujours là. Avec du fromage.`,
    muscle: `L: Un rat s'adapte à tout et revient toujours. Bon exemple à suivre.
      R: Petit gabarit, gros mental. Voilà pourquoi.`,
    mechant: `L: Parce qu'un rat, lui, se lève la nuit pour aller chercher ce qu'il veut. Prends-en de la graine.
      R: Et pourquoi un humain, hein ? Moi au moins, je finis mon assiette et mes séries.` },
  { id: 'ratolivio', motif: /(rato|livio).{0,24}(mieux|prefere|meilleur|plus fort|ou (rato|livio))|qui est (le )?(plus fort|meilleur|mieux).{0,20}|c est qui (rato|livio)|(rato|livio) (c est qui|est la|il est)/, humeur: 'fort', suite: ['Mets Rato', 'Mets Livio', 'Change de tenue'],
    gentil: `L: Rato est plus petit, mais il court plus vite. On s'entend bien, tant qu'il ne touche pas à mes baskets.
      R: Livio est sympa. Il me laisse ses miettes. On est une bonne équipe.`,
    muscle: `L: Au bras de fer, je gagne. À la course vers le frigo, c'est lui.
      R: Livio pousse plus lourd. Moi je n'ai jamais raté une séance. À toi de juger.`,
    mechant: `L: Moi, évidemment. L'autre a volé mon sandwich mardi dernier.
      R: Moi. Et si tu demandes à Livio, il ment. Il fait ses tractions avec un élastique.` },
  { id: 'chante', motif: /\bchante|chanson pour moi|\bdanse\b|fais un tour|rappe (moi|un)/, humeur: 'content', suite: ['Une blague', 'Motive-moi'],
    gentil: `« Un petit cran de plus, et la barre s'envole… » Voilà, je garde la suite pour ton prochain record.
      Je danse très mal, mais avec beaucoup de cœur. Regarde-moi dans la garde-robe !`,
    muscle: `« Une, deux, dernière série, on lâche rien… » Rythme parfait pour des squats.
      Mon seul pas de danse, c'est la fente avant.`,
    mechant: `« Il était un petit flemmard, qui n'avait ja-ja-jamais soulevé… » Tu connais la suite, elle parle de toi.
      Je chante quand tu finis une séance. Autant te dire que ma voix se repose.` },
  { id: 'politique', motif: /politique|president|\belections?\b|\bvot(e|es|er|ez)\b|macron|gouvernement|\bdieu\b|\breligions?\b|croyante?/, humeur: 'calme', suite: ['Une blague', 'Un quiz'],
    gentil: `Sur ces sujets, je préfère te laisser te faire ta propre idée. Moi, je suis meilleur en développé qu'en débat.
      C'est important, mais pas mon rayon. On parle de ta journée ?`,
    muscle: `Pas mon terrain. Le mien fait 2 mètres sur 1, avec une barre au milieu.
      Neutre là-dessus. En revanche, sur les jours de jambes, j'ai des convictions.`,
    mechant: `J'ai qu'un programme : trois séries de dix. Et lui, il est appliqué.
      Je me mêle pas de ça. J'ai déjà assez de boulot avec toi.` },
  { id: 'anglais', motif: /(parles?|speak|parler) .{0,12}(anglais|english|espagnol|arabe|allemand|italien|chinois)|do you speak|how are you|what s up/, humeur: 'surpris', suite: ['Salut', 'Une blague'],
    gentil: `Un tout petit peu : « one more rep! » Le reste, c'est en français.
      Je ne parle bien que français, mais je comprends les abréviations !`,
    muscle: `« Light weight, baby. » Voilà tout mon anglais.
      Français, et langage du muscle. Deux langues, c'est bien.`,
    mechant: `« No pain, no… » Laisse tomber. Écris en français, qu'on avance.
      Yes. No. Bench. Voilà, je suis bilingue.` },
  { id: 'bug', motif: /\bbug\w*|\bbeugu?\w*|appli.{0,20}(lente|rame|plante|marche (pas|plus|mal)|fonctionne (pas|plus)|bloque|crash)|(ecran (blanc|noir))|ca (charge|s affiche) (pas|plus)/, humeur: 'explique', bouton: ['Vérifier la version', '/moi'], suite: ['Merci'],
    faits: `Dans l'ordre : ferme l'appli complètement et rouvre-la, puis Réglages, « Vérifier les mises à jour ». Tes données restent dans le téléphone, une mise à jour ne les efface pas. Ne supprime pas l'icône sans avoir fait une sauvegarde.`,
    gentil: `Oh, désolé pour ça. On regarde ensemble.
      Mince ! On va arranger ça.`,
    muscle: `Reçu. On déroule la procédure.
      Panne signalée. Trois étapes :`,
    mechant: `Pour une fois que c'est pas ta faute. Voilà quoi faire :
      Un bug ? C'est toi le testeur, bravo. Essaie ça :` },
]

/** « Où je change mon mot de passe ? » : la réponse courte et le bon écran. Le premier motif reconnu gagne. */
export const AIDES: [RegExp, string, string, string][] = [
  [/mot de passe|\b(mon|un|le) compte\b|connect(e|er)|deconnect|synchro/, `Tout ce qui touche au compte est dans Réglages, « Mon compte » : te connecter, changer ton mot de passe, créer un code de secours, voir ce qui est copié en ligne. Sans compte, l'appli marche aussi.`, 'Ouvrir mon compte', '/moi/compte'],
  [/sauvegard|restaur|export|import|hevy|changer de telephone|nouveau telephone/, `Réglages, puis « Sauvegarde et restauration ». L'appli garde une copie toute seule chaque jour. Fais aussi un fichier avant de changer de téléphone, puis restaure-le sur le nouveau.`, 'Ouvrir la sauvegarde', '/moi/donnees'],
  [/mise a jour|version de l appli|derniere version/, `Réglages, tout en bas : « Vérifier les mises à jour ». Un bandeau s'affiche aussi tout seul dès qu'une version est prête.`, 'Ouvrir les réglages', '/moi'],
  [/(change|modifi|choisi|autre)\w* .{0,14}(mascotte|personnage|perso)\b/, `Profil, « Ma mascotte » : tu choisis Livio ou Rato, son ton, et si elle s'affiche. Ou écris-moi « mets Rato ».`, 'Ouvrir mon profil', '/profil'],
  [/(note|enregistr|demarr|lanc)\w* .{0,14}(seance|series?|charges?)/, `Bouton Séance, au milieu en bas : choisis une routine ou une séance libre, puis valide chaque série. Tout s'enregistre au fur et à mesure.`, 'Voir mes routines', '/routines'],
  [/theme|mode (sombre|clair)|\bsons?\b|bruits? des boutons|\brir\b/, `C'est dans les réglages, la roue dentée de l'accueil : thème, sons des boutons, son de fin de repos, RIR.`, 'Ouvrir les réglages', '/moi'],
  [/(ajout|invit|trouv|voir|bloqu|retir)\w* .{0,14}(amis?|potes?|copains?|copines?)\b|code ami|liste d amis/, `Accueil, l'icône avec deux personnes en haut : tu envoies ton lien ou ton code, tu acceptes les demandes, et tu vois les séances de tes potes. Il faut un compte.`, 'Ouvrir Amis', '/amis'],
  [/partag\w+ (une |ma |mes |la )?(routine|seance|programme)/, `Ouvre la routine, appuie sur les trois points en haut, puis « Partager par lien ». Pour en recevoir une : « Ajouter la routine d'un ami », dans Routines.`, 'Voir mes routines', '/routines'],
  [/(supprim|corrig|modifi|effac|refai)\w* .{0,14}seance/, `Onglet Progrès : ouvre la séance dans l'historique. En bas, tu peux la refaire, la corriger ou la supprimer.`, 'Ouvrir Progrès', '/progres'],
  [/(cre\w*|faire|ajout|nouvelle?|modifi|supprim|organis|rang)\w* .{0,14}(routine|programme)/, `Onglet Routines, « Créer ma routine » ou « Programmes tout prêts ». Un appui sur une routine permet de changer ses exercices, ses séries et ses repos.`, 'Ouvrir mes routines', '/routines'],
  [/(ajout|cre\w*|nouvelle?|regl|modifi)\w* .{0,14}(machine|appareil)|crans? de|pile de poids/, `Dans Machines, le bouton + en ajoute une. Les crans et les poids se règlent dans sa fiche, à la ligne « Charges ».`, 'Ouvrir les machines', '/machines'],
  [/(note|ajout|supprim|modifi|entre)\w* .{0,14}(repas|aliment|calorie)/, `Tout se passe dans l'onglet Manger. Ou écris-le-moi ici, par exemple « j'ai mangé 200 g de riz et du poulet » : je le note.`, 'Ouvrir Manger', '/manger'],
  [/(note|ajoute|voir|entre)\w* .{0,14}(mon poids|mes mesures|mensurations|tour de)/, `Profil, puis « Mensurations et courbes ». Plus rapide : écris-moi « je pèse 74,5 » ou « mon bras fait 36 cm ».`, 'Ouvrir mes mesures', '/profil/mesures'],
  [/(voir|trouve|ou sont)\w* .{0,14}(records?|perfs?)/, `Onglet Progrès, « Mes records ».`, 'Voir mes records', '/records'],
  [/(voir|trouve|ou est)\w* .{0,14}(historique|anciennes? seances?|progres|courbes?|graphiques?)/, `Onglet Progrès : ton calendrier, ton poids et l'historique de tes séances. Pour un exercice précis, ouvre sa fiche.`, 'Ouvrir Progrès', '/progres'],
  [/(change|modifi|regle)\w* .{0,14}(objectif|profil|age|taille|quota|photo|prenom)/, `Ton profil règle tout ça : âge, taille, objectif, activité. Ton quota se recalcule aussitôt.`, 'Ouvrir mon profil', '/profil'],
]
/** Une question sur l'appli, pas sur l'entraînement. */
export const DEMANDE_AIDE = /\b(comment|ou|peut on|on peut|possible|trouve|je veux|j aimerais|c est ou|sert a quoi)\b/
