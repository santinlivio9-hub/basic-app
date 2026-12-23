import type { Banque } from '../../domaine/repliques.ts'

/**
 * Réponses qui reprennent ce que la personne vient d'écrire. Chaque ligne contient au moins un détail (`domaine/details.ts`) :
 * sans ce détail dans le message, la ligne ne sort pas et la réponse habituelle prend le relais.
 */
export const PRECISES: Record<string, Banque> = {
  sommeil: {
    gentil: `{peudormi} de sommeil, c'est court. Séance légère ou repos aujourd'hui, et ce soir on vise 7 h.
      {peudormi} seulement ? Pas étonnant si tout paraît lourd. Couche-toi plus tôt ce soir, tu verras la différence.
      {biendormi} de sommeil, c'est parfait. Ton corps a fait son travail, à toi de jouer.`,
    muscle: `{peudormi}, c'est pas une nuit, c'est une sieste. Baisse tes charges d'un cran et vise 7 h ce soir.
      {peudormi} de sommeil : on garde les exercices, on enlève une série partout. Et ce soir, extinction des feux tôt.
      {biendormi} au compteur. Batterie pleine. Aucune raison de ne pas pousser fort.`,
    mechant: `{peudormi} de sommeil. {peudormi} ! Tu foutais quoi, le tour du monde sur ton téléphone ?
      {peudormi}, putain. Et après tu vas me dire « je comprends pas, j'ai pas de force ». Au lit ce soir. 7 h minimum.
      {biendormi} ? T'as dormi comme un ours. Donc zéro excuse, et je te veux en feu.`,
  },
  douleur: {
    gentil: `On met {zone} au repos. Ça fait mal en bougeant, ou même sans rien faire ?
      Je note : {zone}. Laisse tomber les exercices qui réveillent la douleur, et travaille autre chose.`,
    muscle: `{zone} d'abord, la charge ensuite. On coupe tout ce qui fait mal et on garde le reste de la séance.
      Reçu : {zone}. On contourne : il reste plein d'exercices qui n'y touchent pas.`,
    mechant: `{zone} ? Là je déconne plus. Tu forces pas dessus, tu bosses autre chose, et tu joues pas au héros.
      Donc c'est {zone}. T'arrêtes l'exercice qui fait mal. C'est pas de la flemme, c'est d'avoir un cerveau.`,
  },
  courbatures: {
    gentil: `Alors comme ça, ça tire côté {zone} ? Bouge doucement, ça passe en deux ou trois jours.
      On laisse {zone} tranquille aujourd'hui, et on travaille un autre muscle.`,
    muscle: `Côté courbatures : {zone}. Normal après du nouveau travail. On fait un autre groupe aujourd'hui.
      Signal reçu pour {zone}. Marche, eau, sommeil, et on y retourne dans deux jours.`,
    mechant: `Oh non, {zone} ! Appelez les secours ! C'est des courbatures, bordel. Entraîne autre chose.
      Tiens, tu découvres {zone}. Contente-toi de marcher un peu et de bosser un autre muscle, on va pas en faire un film.`,
  },
  craquage: {
    gentil: `Et alors ? Un repas comme {plaisir}, ça ne change rien à tes progrès. Note-le et profite.
      J'espère que c'était bon, {plaisir} ! Prochain repas normal, et on n'en parle plus.`,
    muscle: `Allez, {plaisir}, c'est du carburant. On le note, et on s'en sert à la prochaine séance.
      Un repas sur vingt et un dans la semaine : {plaisir}, ça pèse pas lourd. On avance.`,
    mechant: `Mmh, {plaisir}. Tu veux l'absolution ? Je suis pas curé. Note-le et va pousser avec.
      Quoi, {plaisir} ? Et tu viens te confesser ? C'est de la bouffe, bordel, pas un braquage. Prochain repas normal.
      T'as pris du plaisir avec {plaisir} et tu culpabilises ? C'est ça qui est con, pas le repas.`,
  },
  alcool: {
    gentil: `Après {verres}, bois de l'eau et dors bien. Séance légère demain, ou repos.
      {verres}, ça se récupère : de l'eau, un vrai repas, une bonne nuit. Et surtout, on ne prend pas le volant.`,
    muscle: `{verres} : la récup va tourner au ralenti. Eau, repas, sommeil. On reprend quand la tête est claire.
      Bilan : {verres}. Pas de grosse séance derrière. Et pas de volant.`,
    mechant: `{verres}. Et tes séries, elles sont à combien cette semaine ? {semaine}. Voilà. Bois de l'eau.
      {verres} ? T'as fait ton cardio du coude. Pas de volant, un litre d'eau et au lit, champion du monde.`,
  },
  absence: {
    gentil: `{ecart}, ça arrive. L'important, c'est de revenir. On reprend avec des charges un peu plus légères ?
      Après {ecart}, le corps se souvient vite. Une petite séance pour relancer la machine ?`,
    muscle: `{ecart} d'arrêt : reprends à 80 ou 90 % de tes charges, et remonte en deux ou trois séances. On lance {prochaine} ?
      {ecart} sans barre. On ne rattrape rien, on repart. On lance ?`,
    mechant: `{ecart}. Sans rien foutre. T'as pas honte ? Non, sérieux, un petit peu ? On y va ?
      {ecart}, putain. Ta carte de club a porté plainte pour abandon. On la sort du tiroir ?
      Après {ecart}, enlève deux crans partout et ravale ta fierté. Mais tu y vas. On lance ?`,
  },
  promesse: {
    gentil: `D'accord pour {quand}. On choisit une heure tout de suite, pour que ce soit un vrai rendez-vous ?
      Va pour {quand} ! Prépare ton sac la veille, tu n'auras plus qu'à partir.`,
    muscle: `{quand}, c'est noté. Mais un créneau sans heure, c'est un souhait. Quelle heure ?
      Pourquoi attendre {quand} ? Vingt minutes aujourd'hui, et {quand} tu auras déjà de l'avance. On lance ?`,
    mechant: `« {quand} ». Mais oui. Et {quand}, tu me diras quoi ? Aujourd'hui, bordel. On y va ?
      « {quand} », c'est le nom de code de « jamais ». Je connais la musique. Maintenant ?
      T'as un calendrier rempli de « {quand} » et zéro séance dedans. Bouge-toi. Alors ?
      Je note : {quand}. Et si t'y es pas, je te le ressors jusqu'à ta retraite.`,
  },
  effort: {
    gentil: `{effort} ! Bravo, ça compte vraiment. Comment tu te sens ?
      {effort}, c'est du beau travail. Pense à boire et à bien manger derrière.`,
    muscle: `{effort}. Solide. Refais-le dans deux jours et ajoute un petit peu.
      {effort} au compteur. Voilà comment on construit une habitude.`,
    mechant: `{effort}. Et tu veux quoi, une statue ? Refais-le demain et on en reparle.
      {effort} ? … Ouais. Bon. C'est pas dégueu. Répète ça à personne.
      {effort}. Putain, tu fous quelque chose maintenant ? J'ai failli tomber de ma chaise.
      {effort}, propres ou façon cheval qui tousse ? Bon, je te crois. Pour cette fois.`,
  },
  pasletemps: {
    gentil: `{dispo}, ça suffit ! Deux exercices, trois séries chacun, repos d'une minute. On y va ?
      Avec {dispo}, on fait juste le début de {prochaine}. C'est déjà une séance.`,
    muscle: `{dispo} ? Large. Deux exercices enchaînés sans pause, trois tours. Top chrono, on lance ?
      {dispo} bien remplies battent une heure à traîner. Deux gros exercices et tu files. Go ?`,
    mechant: `T'as {dispo} et tu me dis que t'as pas le temps ? {dispo}, c'est deux exos, bordel. Go ?
      {dispo}. Tu viens d'en gâcher une à m'écrire. Dépêche. On lance ?`,
  },
  stress: {
    gentil: `{matiere}, ça impressionne toujours un peu. Une heure ce soir, sans téléphone, et une bonne nuit : tu auras fait le principal.
      Tu as plus travaillé {matiere} que tu ne le penses. Relis tes erreurs, pas tout le cours.`,
    muscle: `{matiere} : on révise par blocs de 25 minutes, on dort, on y va. Même méthode que pour une grosse barre.
      Plan de match pour {matiere} : trois exercices types, une fiche, extinction des feux tôt.`,
    mechant: `{matiere} ? Ouvre le cahier au lieu de trembler dessus. Vingt-cinq minutes. Je te lâche après.
      Le problème, c'est {matiere}, et tu viens me parler, à moi. Je sais compter jusqu'à douze, pas plus. File réviser, bordel.`,
  },
  compare: {
    gentil: `{qui} a son histoire, toi la tienne. La seule comparaison utile, c'est toi le mois dernier.
      Et si tu demandais à {qui} de s'entraîner avec toi ? On progresse souvent mieux à deux.`,
    muscle: `{qui} a commencé quand ? Mange quoi ? Dort combien ? Tu compares deux chiffres sans leur histoire. Regarde ta courbe.
      Sers-toi de {qui} comme lièvre, pas comme juge. Un cran de plus à la prochaine séance.`,
    mechant: `{qui} soulève plus que toi ? Super, une médaille en chocolat. Occupe-toi de TA barre.
      Pendant que tu regardes {qui}, qui fait tes séries ? Personne. Voilà.`,
  },
  inconnu: {
    gentil: `« {mot} », je ne connais pas encore. Dis-le-moi autrement ? Je suis bon en repas, en charges et en encouragements.
      Je n'ai pas compris « {mot} ». Tu parles d'un exercice, d'un repas, ou de ta journée ?`,
    muscle: `« {mot} » ? Pas dans mon vocabulaire. Exercice, repas ou charge : donne-moi un indice.
      Je bloque sur « {mot} ». Reformule court, je réponds court.`,
    mechant: `« {mot} » ? C'est quoi ce truc ? Parle-moi bouffe, muscu ou excuses, le reste j'en ai rien à carrer.
      « {mot} ». Ok. T'as fait tomber ton téléphone sur ton visage ou c'est voulu ? Reformule.
      Je sais pas ce que c'est, « {mot} », et je vais pas faire semblant. Recommence avec des mots de salle.`,
  },
}
/** Une excuse précise a sa propre réponse. Le premier motif reconnu gagne. */
export const EXCUSES: [RegExp, Banque][] = [
  [/\b(pluie|pleut|froid|neige|chaud|meteo|orage|vent)\b/, {
    gentil: `La météo n'aide pas, c'est vrai. Mais dans la salle il fait toujours le même temps. On y va ?`,
    muscle: `Le temps dehors ne change rien au temps dedans. Une veste, et en route ?`,
    mechant: `La météo ? T'es en papier ? La salle a un toit, bordel. Mets une veste. On y va ?
      Ah oui, le climat. La planète entière complote pour que tu fasses pas tes séries. Bouge ?`,
  }],
  [/\b(monde|blinde|bonde|bondee|pleine|queue)\b/, {
    gentil: `Trop de monde ? Passe plutôt en milieu de matinée ou après 20 h, c'est souvent plus calme. On tente ?`,
    muscle: `Salle pleine : prends ce qui est libre. Dis-moi quelle machine est occupée, je te donne une remplaçante.`,
    mechant: `Y a du monde ? Évidemment, eux ils y vont. Dis-moi quelle machine est prise, je t'en trouve une autre. Suivante, comme excuse ?`,
  }],
  [/\b(jeux?|jouer|console|playstation|ps5|xbox|fortnite|fifa|lol|valorant|manette|netflix|serie|film|tiktok|insta|youtube|scroll\w*)\b/, {
    gentil: `L'écran sera encore là dans une heure. On y va d'abord, et la détente après ?`,
    muscle: `Séance d'abord, écran ensuite. Dans cet ordre, les deux sont meilleurs. On lance ?`,
    mechant: `Donc t'as le choix entre ton écran et {prochaine}, et t'hésites ? Ton perso progresse plus que toi, bordel. On y va ?
      Lâche-moi cet écran. Tes pouces sont surentraînés, le reste attend toujours. Go ?`,
  }],
  [/\b(pote|potes|copain|copine|ami|amis|partenaire|tout seul|toute seule|personne)\b/, {
    gentil: `Y aller en solo, c'est aussi un moment à toi. Je te tiens compagnie. On y va ?`,
    muscle: `Ton pote ne vient pas ? Tu feras la séance pour deux. On lance ?`,
    mechant: `T'attends qu'on te tienne la main ? Ton pote fera pas tes séries, bordel. En route ?`,
  }],
  [/\b(cours|devoirs?|exam\w*|partiels?|ds|revis\w*|ecole|fac|iut|lycee)\b/, {
    gentil: `Des cours à gérer ? Une séance courte avant de réviser aide à se concentrer. Trente minutes, ça te va ?`,
    muscle: `Cours et séance, ça tient dans une journée. Trente minutes de barre, puis tu révises la tête claire. On lance ?`,
    mechant: `T'as cours ? Comme des millions de gens. Et eux, ils trouvent trente minutes, bordel. On y va ?
      Tu vas me faire croire que tu révisais, là ? Tu m'écrivais, à moi. Une séance courte, et après tu bosses. Go ?`,
  }],
  [/\b(boulot|travail|taf|bosse|reunion)\b/, {
    gentil: `Grosse journée ? Alors une séance courte, juste pour couper. Trente minutes, ça te va ?`,
    muscle: `Après une journée comme ça, la barre remet les idées en place. Trente minutes, on lance ?`,
    mechant: `T'as donné huit heures à quelqu'un d'autre et t'en trouves pas une demie pour toi ? Sérieux ? Allez. Go ?
      Tout le monde bosse, putain. La salle est pleine de gens qui bossent. On y va ?`,
  }],
  [/\b(tard|nuit|sombre|deja \d+ ?h)\b/, {
    gentil: `Il est tard, d'accord. Une version courte ce soir, ou on fixe une heure pour demain ? Tu choisis.`,
    muscle: `Tard, c'est calme : aucune queue, aucune machine prise. Trois exercices et au lit. On lance ?`,
    mechant: `Trop tard ? À cette heure-là, la salle est vide. C'est un argument POUR. On y va ?
      Il est tard parce que t'as attendu toute la journée. Classique. Vingt minutes, go ?`,
  }],
  [/\b(lessive|linge|sale|tenue|affaires|sac|baskets|chaussures|chaussettes)\b/, {
    gentil: `Un vieux t-shirt et un short suffisent, personne ne regarde. On y va ?`,
    muscle: `N'importe quel t-shirt fait l'affaire. La barre ne juge pas la tenue. On lance ?`,
    mechant: `T'as pas de tenue propre ? Un vieux t-shirt et ferme les yeux. On va pas à un mariage. Go ?
      La lessive. L'excuse c'est LA LESSIVE. J'aurai tout entendu, bordel. Prends un pyjama s'il le faut. On y va ?`,
  }],
  [/\b(famille|parents|mere|pere|maman|papa|frere|soeur|enfants?|bebe|belle mere)\b/, {
    gentil: `La famille, c'est précieux, profites-en. On cale la séance avant ou demain matin ?`,
    muscle: `Famille d'abord, ça se respecte. Vingt minutes de poids du corps avant de partir ? On lance ?`,
    mechant: `La famille, je respecte. Mais elle est là de telle heure à telle heure, non ? Le reste est à toi. On y va ?
      Emmène-les. Ta grand-mère pousse sûrement plus lourd que ton excuse. Alors ?`,
  }],
  [/\b(voiture|bus|train|tram|metro|loin|trajet|route|essence|permis|velo)\b/, {
    gentil: `Pas simple d'y aller ? Alors on fait une séance à la maison : pompes, squats, gainage. Ça te dit ?`,
    muscle: `Pas de transport, pas de souci : quatre tours au poids du corps, dans ton salon. On y va ?`,
    mechant: `Trop loin ? Ton salon est à trois mètres. Pompes, squats, gainage. Suivante ?
      Tu ferais le même trajet pour un tacos. Me mens pas. En route ?`,
  }],
  [/\b(fermee?|ferie|vacances|noel|reveillon|jour de l an|pont)\b/, {
    gentil: `Un jour comme ça, tu peux aussi souffler. Une marche ou dix minutes à la maison, si l'envie est là ?`,
    muscle: `Salle fermée ne veut pas dire corps fermé. Quatre tours de pompes et de squats ? On y va ?`,
    mechant: `La salle est fermée ? Ton sol, il est ouvert. Dix pompes. J'attends.
      Jour férié pour toi, pas pour tes muscles. Un quart d'heure chez toi, et je te lâche. Deal ?`,
  }],
  [/\b(argent|cher|abonnement|fauche)\b/, {
    gentil: `Tu peux t'entraîner gratuitement à la maison ou dehors, je te guide. On essaie ?`,
    muscle: `Zéro budget, zéro problème : une barre dans un parc, le sol, ton poids. On lance ?`,
    mechant: `Les pompes sont gratuites. Depuis toujours. Descends. Alors ?`,
  }],
  [/\b(manger|mange|faim|repas|digere\w*|ventre plein)\b/, {
    gentil: `Une banane, un verre d'eau, et dans une demi-heure tu te sentiras prêt. On se retrouve là ?`,
    muscle: `Collation maintenant, séance dans une heure. C'est même l'ordre idéal. On fait comme ça ?`,
    mechant: `T'as faim ? Mange, et APRÈS on y va. C'est pas l'un ou l'autre. Dans une heure ?
      T'as trop mangé ? Parfait, t'as du carburant pour trois séances. On en prend une ?`,
  }],
  [/\b(coiffure|cheveux|douche|maquillage|barbe|transpir\w*)\b/, {
    gentil: `Une casquette, et le tour est joué ! On y va ?`,
    muscle: `Douche après, pas avant. Une seule suffit. On lance ?`,
    mechant: `Tes cheveux vont survivre à trois séries, bordel. Casquette. On y va ?`,
  }],
]
