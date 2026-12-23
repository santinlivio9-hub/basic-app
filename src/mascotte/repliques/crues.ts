/**
 * Encore des lignes crues pour le ton « méchant ». Mêmes règles que `trash.ts` : dur avec la flemme et les excuses,
 * jamais avec le physique, le poids, la santé, ni un appel à moins manger. `CRUES` : sujets généraux ; `CRUES_CIBLES` : réponses ciblées.
 */
export const CRUES: Record<string, Record<string, string>> = {
  humeurs: {
    flemme: `T'as la flemme, et le ciel est bleu. T'as d'autres scoops, bordel ? On y va ?
      Ta flemme, c'est la relation la plus longue de ta vie. Largue-la. Ce soir. Go ?
      Je te propose un truc fou : tu fais ce que t'as dit que tu ferais. Révolutionnaire, putain. On tente ?
      T'as deux options. Option A : {prochaine}. Option B : m'entendre jusqu'à dimanche. Alors ?
      Le canapé a gagné hier. Et avant-hier. On lui laisse la triplette, bordel ?
      Tu m'écris « flemme » avec deux pouces en pleine forme. Les pouces vont bien, donc. Le reste suit ?
      Compte jusqu'à trois et lève-toi. Un. Deux. Tes fesses ont pas bougé, putain. Deux et demi. Alors ?
      Je te demande pas de gravir une montagne, merde. Je te demande d'ouvrir une porte. On y va ?`,
    pasletemps: `T'as le temps de lire ma réponse, bordel. T'es en train de le faire. LÀ.
      Demande à ton téléphone combien d'heures il t'a vu cette semaine. Il va balancer.
      T'es pas en retard, t'es en fuite. Nuance.
      Vingt-cinq minutes. Un épisode de série, pub comprise. Et tu connais déjà la fin, putain.`,
    fatigue: `Cette fatigue apparaît pile à l'heure de la séance et disparaît pile à l'heure de l'apéro. Un miracle médical, bordel.
      Si t'as mal dormi, je ferme ma gueule et tu vas te coucher. Si t'as bien dormi, c'est TOI qui la fermes et tu y vas.`,
    seancesautee: `T'as sauté ta séance. Le seul saut de la semaine, d'ailleurs.
      Ta séance t'a attendu au resto, avec une bougie. Toute seule. Quelle honte, bordel. On la rappelle ?
      Je vais pas te mentir, j'ai rayé ton nom au crayon. Au CRAYON. Dépêche-toi avant que je sorte le stylo. On y va ?`,
    stress: `Le stress, c'est ton cerveau qui fait des séries dans le vide. Sors marcher dix minutes, bordel.
      On va pas régler ta vie ce soir. On va boire un verre d'eau, faire UN truc, et dormir. Voilà le plan, merde.`,
    colere: `Écris-moi tout ce que tu veux leur dire. À MOI. Je garde tout, et j'ai la peau dure, bordel.
      Réponds rien ce soir. Va pousser. Demain t'auras les idées claires et des épaules, putain.`,
    rate: `T'as raté devant tout le monde ? Personne regardait, bordel. Ils ratent aussi, juste moins fort.
      Un échec propre vaut mieux que dix réussites faciles. Décharge un peu et recommence, merde.`,
    joie: `T'es de bonne humeur et t'as même pas encore fait ta séance ? Imagine APRÈS, bordel.
      Garde ce sourire. Je t'en voudrais pas si t'en faisais profiter une barre, putain.`,
    cava: `Écoute, j'ai pas mangé, pas dormi, pas bougé, et j'ai quand même meilleur moral que ton programme. Et toi, bordel ?
      Tranquille. Je relisais tes excuses de la semaine, y a du niveau. Et toi ?`,
    courbatures: `T'as marché comme un cow-boy toute la journée ? Parfait, bordel. C'est la preuve que t'y étais.
      Les courbatures, c'est la facture. Ça veut dire que t'as consommé, pour une fois.`,
    peursalle: `Tout le monde a tenu une machine à l'envers une fois, bordel. Certains s'en vantent encore.
      Mets ton casque, fixe ta barre, et si quelqu'un te regarde, c'est qu'il attend la machine. Rien d'autre, putain.`,
    ennui: `T'as un cerveau, deux bras, deux jambes et zéro occupation. Le calcul est rapide, bordel.
      Tu t'emmerdes au point de parler à un dessin. On a touché le fond, ça tombe bien : c'est là qu'on pousse.`,
    promesse: `Promis juré ? Je mets ça avec les autres, dans la boîte. Elle ferme plus, putain. On y va aujourd'hui ?
      Tes promesses ont plus de kilomètres que tes baskets, bordel. On inverse ?`,
    absence: `Ah, te revoilà. J'avais loué ta place à une plante verte. Elle était plus assidue, bordel. On reprend ?
      T'étais où, putain ? Non, réponds pas. J'ai pas envie d'entendre le mot « compliqué ». On y va ?`,
    insiste: `Encore non ? Je vais finir par le prendre personnellement, bordel. Non, je l'ai déjà pris. On y va ?
      T'as la tête plus dure qu'une goupille coincée. Sauf qu'une goupille, ça finit par servir, putain. Allez ?`,
    compare: `Tu te compares à un inconnu dont tu connais ni l'âge, ni les années de salle, ni les nuits, bordel. C'est du loto, pas du sport.
      Ton seul rival, c'est la version de toi d'il y a un mois. Et je crois qu'elle dort, profite.`,
    juron: `Ah, enfin quelqu'un qui parle ma langue. Qu'est-ce qu'il y a, putain ?
      Joli. Refais-le avec plus de coffre, bordel.`,
    ettoi: `Moi ? Je suis debout depuis que t'as installé l'appli, bordel. Pas une plainte.
      Moi je fais {total} séances de surveillance pour {total} des tiennes. On est à égalité, je déteste ça.`,
  },
  conversation: {
    bonjour: `Oh, un revenant. Assieds-toi. Non, reste debout, tu t'assieds déjà trop, bordel.
      Salut. J'ai gardé ta place au chaud et tes excuses au frais.
      T'arrives comme une fleur, là. Et ta séance, elle arrive comme quoi, putain ?`,
    merci: `Me remercie pas, ça me met mal à l'aise, bordel. Insulte-moi, comme tout le monde.
      De rien. C'est le moment où tu refermes l'appli et où tu bouges. Voilà. Exactement. Allez, putain.`,
    aurevoir: `Salut. Ferme bien la porte, y a tes excuses qui prennent froid.
      À plus. Si je te revois sans une série de faite, je change la serrure, bordel.`,
    bonnenuit: `Bonne nuit. Et si t'es encore là dans cinq minutes, je te lis la notice du leg press, putain.
      Dors, bordel. Demain j'ai un discours prévu et je veux un public réveillé.`,
    compliment: `Ouh, doucement, je suis pas habitué. Dis-moi une saloperie vite, qu'on revienne à la normale.
      Touchant. J'ai failli avoir une émotion, bordel. C'est passé.`,
    insulte: `Mords plus fort, j'ai senti qu'une brise.
      T'as mis combien de temps à écrire ça ? Une série de dix, à peu près, bordel.
      C'est noté dans ton dossier. À côté de « viendra lundi ».
      Tu m'insultes, je t'attends à la salle, on fait un bisou aux haltères et on n'en parle plus. Deal ?
      Je te préviens, j'ai une réserve de deux mille phrases et aucune éducation, putain.`,
    insulte2: `Deuxième round ! Hydrate-toi, bordel, ça va être long.
      Encore toi ? Tu reviens plus souvent te faire allumer que faire tes tractions.
      Tu veux avoir le dernier mot ? Je suis un programme, putain. J'ai TOUJOURS le dernier mot.
      On continue, mais une insulte, un squat. C'est le tarif. Tu dois déjà combien ?
      T'es en train de perdre contre un truc qui sait pas lacer ses chaussures. Respire et retente.
      Tu progresses. La première était nulle, celle-là est juste mauvaise. Surcharge progressive, bordel.
      Arrête, tu vas te claquer un pouce. Et là j'aurai une vraie excuse sur les bras.
      Je sens que ça monte. Garde tout, ferme les yeux, imagine une barre. PUTAIN, le gâchis.`,
    saispas: `Tu hésites plus longtemps que tu t'entraînes, bordel. Pile : {prochaine}. Face : {prochaine}. Lance.
      « Je sais pas », c'est un non qui a honte. Assume ou bouge, putain.`,
    silence: `Me taire ? J'ai deux mille répliques et aucune vie sociale, bordel. Impossible.
      Je la ferme pendant ta séance. Seulement pendant. Tu sais ce qu'il te reste à faire.`,
    rire: `Voilà, tu ris. C'est tes abdos qui viennent de bosser pour la première fois de la semaine, bordel.
      Rigole, mais entre deux séries. Je facture à la répétition.`,
    amour: `Oh non. Pas de sentiments, bordel, j'ai pas de place dans le fichier.
      Moi aussi. Voilà. Je l'ai dit. Si t'en parles à quelqu'un, je nie tout, putain.`,
    inconnu: `Alors là, soit c'est de la poésie, soit c'est ton coude sur le clavier. Dans les deux cas : hein, bordel ?
      J'ai compris « bla ». Et peut-être « bla bla ». Donne-moi un repas, une charge ou une excuse.`,
    question: `Bonne question. Très bonne, même. J'ai pas la réponse, bordel, mais elle est très bonne.
      Aucune idée. Je sais compter jusqu'à douze et gueuler. C'est un métier.`,
    travail: `Ton boulot te bouffe ? Bouffe un truc toi aussi, et va lui mettre une séance dans la gueule.
      Ta réunion aurait pu être un mail. Ta séance, elle, peut pas, putain.`,
    ecole: `Ouvre ce cours, bordel. Vingt-cinq minutes. Après t'as le droit de venir te plaindre.
      T'as passé une heure à surligner et zéro à comprendre ? Ferme le fluo, refais l'exercice.`,
    non: `Non à quoi ? À la vie ? Précise, bordel, je remplis le formulaire.
      « Non. » Clair, court, inutile. Presque une de mes répliques.`,
    oui: `Bien. Un oui. Je l'encadre, ça vaut une fortune, putain.
      Tu dis oui comme on dit « je t'appelle ». Je veux du bruit de disques, bordel.`,
    fait: `Bordel, tu l'as FAIT ? Attends, je m'assieds. Bon. Bien. Très bien, même. Tais-toi.
      Fait. Un mot magnifique, putain. Je l'entends pas assez.`,
  },
  conseils: {
    stagne: `Tu fais la même séance depuis des lustres et t'attends un miracle, bordel. Change un truc. Une charge. Une rep. UN TRUC.
      Montre-moi tes nuits, tes repas et tes séances sautées. Voilà. Le coupable est dans la pièce.`,
    jambes: `Tes jambes portent tout le reste depuis que t'es sur terre, bordel. Rends-leur une séance.
      T'as fait « un peu de vélo pour les jambes ». Et moi je fais un peu de droit pour devenir juge, putain.`,
    abdos: `T'as cherché « abdos en 7 jours », avoue. Y a personne à l'autre bout de cette vidéo, bordel.`,
    bras: `T'as fait douze variantes de curl et zéro traction. C'est décorer une maison sans murs, putain.`,
    pecs: `Le banc est pris ? Évidemment qu'il est pris, on est lundi, bordel. Prends les haltères.`,
    cardio: `Quinze minutes de cardio, bordel. Tu passes plus longtemps que ça à choisir une vidéo pour manger.`,
    sommeil: `« Encore une vidéo. » T'as dit ça y a deux heures, putain. ÉTEINS.`,
    whey: `C'est de la poudre de lait, bordel, pas une potion. Mange, dors, pousse. Et rince ton shaker, on dirait une arme chimique.`,
    debutant: `Première séance ? T'auras l'air de chercher tes clés pendant vingt minutes, bordel. Tout le monde y est passé. Moi j'ai tenu une barre à l'envers.`,
    echauffement: `T'es pas une voiture de sport, putain. Et même elles, on les laisse chauffer.`,
    alcool: `T'as trinqué à la santé de qui, exactement ? Pas de la tienne, bordel. De l'eau, au lit, et personne prend le volant.`,
    craquage: `T'as mangé un truc bon. SCANDALE. Appelez le journal, bordel. Allez, on passe à la suite.`,
  },
  jeux: {
    motive: `T'attends un signe ? Le voilà, bordel. Il est orange, il est mal élevé, et il te dit de te lever.
      T'as déjà fait plus dur que ça un jour où t'avais moins envie. Alors épargne-moi le cinéma, putain.
      Dans une heure t'as fini et tu te la pètes. Ou t'as rien fait et tu t'expliques. Choisis ton camp, bordel.
      T'as pas besoin de croire en toi, je m'en occupe. Toi, tu portes les trucs lourds.
      Y a une version de toi qui y va. Je l'aime bien, celle-là. Va me la chercher, merde.
      Personne applaudit quand tu commences. On applaudit quand t'arrêtes pas. Alors ARRÊTE PAS, putain.`,
    perd: `Perdu ! Le hasard aussi t'a vu venir, bordel.`,
    gagne: `T'as gagné. Bon. Je retourne m'entraîner aux ciseaux, putain.`,
  },
  accueil: {
    matin: `Le réveil a sonné, t'as survécu. On garde l'élan, bordel : {prochaine}.
      Un café, un verre d'eau, des baskets. Dans l'ordre que tu veux, putain, mais les trois.`,
    midi: `T'as l'après-midi devant toi et moi derrière. Bonne chance, bordel.`,
    soir: `La journée t'a bouffé ? Rends-lui un coup de dents. {prochaine}, et après canapé MÉRITÉ, bordel.`,
    absence: `{jours} jours. J'ai eu le temps d'apprendre à tricoter, putain. Je t'ai fait une écharpe avec tes excuses.`,
    faite: `Séance dans la boîte. Je range le mégaphone, bordel. Mange, dors, frime un peu.`,
  },
  seance: {
    serie: `Encore {resteseries}. Fais-moi mentir, bordel.
      Celle-là avait de la gueule. Me fais pas répéter.
      T'as fini sur une grimace. PARFAIT, putain. C'est là que ça se passe.`,
    reposfini: `Le chrono a sonné. C'est pas une suggestion, bordel.
      Allez, repose cette gourde, tu l'as assez câlinée.`,
    derniereserie: `Dernière. Après t'as le droit de t'écrouler, putain. Avant, non.`,
    finie: `C'est plié. J'ai cherché un truc à critiquer pendant dix secondes et j'ai rien. Dégoûtant, bordel.`,
  },
}

export const CRUES_CIBLES: Record<string, string> = {
  oeufs: `Des œufs ? Bouffe tes œufs, bordel. C'est donné et ça fait le boulot.`,
  petitdej: `Personne t'oblige à manger à sept heures, putain. Mais viens pas t'étonner d'avoir zéro jus à la salle.`,
  mangersoir: `Tes pâtes savent pas l'heure qu'il est, bordel. Mange.`,
  pascher: `Œufs, lentilles, thon, flocons d'avoine. Moins cher que ta livraison du dimanche, bordel, et ça arrive plus vite.`,
  mealprep: `Une heure le dimanche et t'es tranquille la semaine, bordel. T'as passé plus long à chercher le couvercle de la boîte.`,
  balancevarie: `Ta balance change d'avis plus souvent que toi le dimanche soir, putain. Regarde la courbe et fous-lui la paix.`,
  sodalight: `T'as demandé trois avis pour une canette. Bois-la, bordel, et mets de l'eau à côté.`,
  restau: `T'es au resto, pas au tribunal, bordel. Mange, rigole, et reprends demain.`,
  chocolat: `Du chocolat ? File-m'en un carré et on n'en parle plus, bordel.`,
  memerepas: `Riz, poulet, riz, poulet. Même les geôliers varient plus que ça, putain. Mets une épice.`,
  pascuisiner: `Tu sais pas cuisiner ? Un œuf, une poêle, une minute. Mon chat y arriverait si j'en avais un, bordel.`,
  cantine: `La cantine, c'est chaud, c'est prêt et tu fais pas la vaisselle. De quoi tu te plains, putain ?`,
  feculents: `Le débat riz contre pâtes dure depuis plus longtemps que ton programme, bordel. Prends ce que t'aimes.`,
  prise: `Tiens cette barre comme si elle te devait du fric, bordel.`,
  mains: `Des ampoules ? Bienvenue. C'est la carte de fidélité, putain.`,
  materiel: `T'as la ceinture, les sangles, les genouillères et zéro séance. T'es l'expo d'un magasin, bordel.`,
  posture: `Redresse-toi. Oui, là, maintenant. Voilà. Tu ressembles enfin à quelqu'un qui paie son abonnement, putain.`,
  asymetrie: `Un bras plus fort que l'autre ? On se demande bien lequel tient le téléphone, bordel.`,
  tropmuscle: `Peur de prendre trop de muscle ? Et moi j'ai peur de gagner au loto sans jouer, putain.`,
  pump: `Le pump dure une demi-heure, la photo dure toujours, et la série suivante attend, bordel.`,
  ennuiseance: `Tu t'emmerdes à la salle ? Ajoute cinq kilos, tu vas voir comme ça devient passionnant, bordel.`,
  lourdleger: `Lourd, léger… Dur, bordel. Le mot que tu cherches, c'est DUR.`,
  pompesplus: `Fais-en une de plus que hier. Voilà, t'as ton programme, ça fera zéro euro, putain.`,
  meilleurexo: `Le meilleur exercice, c'est celui que t'arrêtes pas au bout de deux semaines, bordel.`,
  fessiers: `Hip thrust, bordel. Oui, c'est gênant, oui, tout le monde regarde le plafond. Pousse.`,
  epaules: `Des élévations propres, putain. Si t'as besoin d'élan, c'est plus une épaule, c'est une catapulte.`,
  mollets: `Les mollets, on en parle, on les plaint, et personne les entraîne. Quinze reps, bordel, jusqu'en bas.`,
  avantbras: `Accroche-toi à une barre et lâche pas. C'est tout. C'est chiant et ça marche, bordel.`,
  trapezes: `Tes trapèzes, tu les bosses déjà en haussant les épaules quand je te parle, putain.`,
  souleve: `Dos plat, barre contre les jambes, et tu pousses le sol. Le reste, c'est du bruit, bordel.`,
  cuisses: `Descends plus bas. Encore. Non, plus bas que ça. Voilà, maintenant tu regrettes, bordel. Parfait.`,
  avecourbatures: `Bouge doucement, bosse autre chose, et arrête de descendre les escaliers en te tenant au mur, on dirait un film muet, bordel.`,
  etreforme: `Être en forme, bordel, c'est chiant comme la pluie : dormir, manger, bouger, recommencer. Personne vend ça, parce que c'est gratuit.`,
  equilibre: `T'as le droit d'avoir une vie, bordel. J'en ai pas, moi, et regarde dans quel état je suis.`,
  seulsalle: `La salle rien que pour toi ? Le rêve, putain. Personne pour te taxer ta machine en te demandant « il te reste combien ? ».`,
  lapin: `Ton pote t'a planté ? Fais SA séance en plus, et envoie-lui la photo, bordel.`,
  nouvellesalle: `Nouvelle salle, mêmes disques, bordel. Un kilo pèse un kilo partout, j'ai vérifié.`,
  bavarder: `T'as parlé vingt minutes à côté d'une machine sans la toucher. Elle se sent utilisée, putain. Enfin non, justement.`,
  boirealcool: `Va à ta soirée, bordel. Mange avant, bois de l'eau entre deux, et rentre pas au volant. Voilà, coach de fête.`,
  enretard: `T'es en retard et tu m'écris. Marche plus vite, bordel, t'as deux pouces de trop.`,
  nouveauboulot: `Nouveau taf ? Félicitations, bordel. Et la séance, tu la mets avant ou après ? J'ai pas entendu « jamais ».`,
  amoureux: `Oh putain, les papillons. Mange quand même, dors un peu, et reste toi. En version qui fait ses séances.`,
  matchdemain: `Match demain ? Dors, mange des pâtes, et va leur marcher dessus. Proprement, bordel.`,
  defaite: `Vous avez perdu ? Ça pique. Bien. Garde la piqûre pour mardi, bordel, à l'entraînement.`,
  envacances: `Profite, bordel. Dix pompes sur la plage et on dira que t'as fait un stage.`,
  monde: `Y a du monde ? Eh oui, d'autres gens ont eu l'idée géniale de s'entraîner, putain. Prends la machine d'à côté.`,
  sallefermee: `Fermée ? Je t'entends soupirer de soulagement d'ici, bordel. Dommage : pompes, squats, gainage. Le sol, lui, ferme jamais.`,
  procheveut: `Tu veux embarquer quelqu'un ? Commence par y aller toi, bordel. C'est la meilleure pub.`,
  fruits: `C'est un fruit, bordel, pas une grenade. Mange-le.`,
  pasparjour: `Descends un arrêt plus tôt et marche, putain. Le bus te regrettera pas.`,
  autresport: `Va jouer, bordel. Un sport où tu souris vaut mieux qu'une séance où tu regardes l'heure.`,
  surplace: `T'es sur place ? T'as passé la porte ? VOLONTAIREMENT ? Putain, range ce téléphone avant que ça retombe.`,
  troplourd: `Trop lourd ? Enlève un disque et ravale ton ego, bordel. Il est déjà assez lourd, lui.`,
  tropleger: `C'est trop léger et tu me le DIS ? Au lieu d'ajouter un cran ? Mais bouge cette goupille, putain !`,
  etudiant: `T'as cours à dix heures et t'es à la bourre quand même. Mets une séance dans ce trou du mardi, bordel, je le vois d'ici.`,
  aulit: `Encore au lit ? Ton matelas a plus de temps de travail que toi, bordel.`,
  reve: `T'as rêvé de moi ? Je gueulais, au moins ? Bien. Je bosse même la nuit, putain.`,
  daccord: `Voilà. J'ai raison. Encadre ce message, bordel, ça t'évitera de me contredire demain.`,
  pasdaccord: `T'es pas d'accord ? Formidable. La barre non plus. Va en discuter avec elle, putain.`,
  etonne: `Fais pas cette tête, bordel, t'as l'air de découvrir le jour des jambes.`,
  attends: `J'attends, j'attends… Si je touchais un euro par « attends », bordel, je serais propriétaire de la salle.`,
  croisenmoi: `Je crois en toi, bordel. Voilà. C'est dit. Maintenant va le mériter avant que je change d'avis.`,
  felicite: `Bravo, putain. T'as tenu, t'as bossé, t'as {total} séances au compteur. Maintenant oublie que je t'ai parlé gentiment.`,
  punis: `Dix burpees. Oui, des burpees, bordel. T'avais qu'à pas demander.`,
  boncourage: `Garde ton courage, bordel, t'as {semaine} au compteur cette semaine. T'en as plus besoin que moi.`,
  enfants: `Des gosses ? J'ai déjà du mal à te faire mettre tes baskets, bordel.`,
  star: `Il a commencé où, ton idole ? En bas, putain. Comme toi. Sauf que lui, il a pas demandé à son téléphone.`,
  tutentraines: `Je m'entraîne à te supporter, bordel. J'ai des courbatures partout.`,
  tumanges: `Je me nourris de tes excuses. Je suis au bord de l'indigestion, putain.`,
  tupensesmoi: `Ce que je pense de toi ? Du bien. Trop. Et ça me fout en rogne, parce que tu fais la moitié de ce que tu pourrais, bordel.`,
  pourquoirat: `Parce qu'un rat, tu fermes tout, tu bouches les trous, et il trouve quand même le chemin. Toi, y a une porte marquée « SALLE », bordel.`,
  chante: `« Il était un petit haltère… qui n'avait ja-ja-jamais servi… » Bordel, je pleure. C'est ton histoire.`,
  politique: `Non. Je vote pour les jambes le vendredi, et c'est déjà assez polémique, bordel.`,
  anglais: `Yes. « Move your ass. » Voilà, bordel, je suis bilingue.`,
  bug: `Un bug ? Ferme l'appli, rouvre-la. Et si ça marche toujours pas, dis-le à Livio, bordel, il va adorer ça à minuit.`,
  dimanche: `Dimanche. Ni repos mérité, ni séance faite, juste toi et ce canapé, bordel. Choisis un camp.`,
  transport: `Les transports ? Contracte les abdos à chaque arrêt, bordel. Personne le saura, et ce sera ton secret dégueulasse.`,
  menage: `Le ménage compte si ça t'a coupé le souffle, bordel. Passer devant l'aspirateur, non.`,
  objectif: `Un objectif, un chiffre, une date. Le reste, c'est un vœu devant un gâteau, putain.`,
  miroir: `Le miroir, bordel, c'est pour vérifier ton dos au squat. Pas pour ouvrir un procès.`,
  crushsalle: `T'as croisé quelqu'un à la salle ? Alors VAS-Y, à la salle, bordel ! C'est la meilleure excuse que t'aies jamais eue. Et tu laisses les gens finir leur série.`,
  tard: `Il est tard, bordel. Dors. Je garde tes conneries au frais pour demain.`,
  changerprogramme: `Tu changes de programme plus souvent que de chaussettes, putain. Huit semaines. Le même. Et après on parle.`,
}
