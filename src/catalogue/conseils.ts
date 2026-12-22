/**
 * Consignes et erreurs propres à un exercice, quand son matériel sert à plusieurs mouvements
 * (haltères, barre, poulies, Smith, sol). Pour une machine guidée, celles de la machine suffisent.
 */
export const CONSEILS: Record<string, [consignes: string[], erreurs: string[]]> = {
  // Machines à plusieurs usages
  'oiseau-machine': [['Assieds-toi face au dossier, poitrine contre le coussin.', 'Bras presque tendus, mains à hauteur des épaules.', 'Ouvre large, marque 1 s.'], ['Serrer les omoplates au lieu d’ouvrir les bras.']],
  'mollets-presse': [['Avant des pieds en bas de la plaque, talons libres.', 'Genoux tendus, sans les bloquer.', 'Étire en bas, pause 1 s.'], ['Plier les genoux.']],
  'mollets-presse-inclinee': [['Garde les sécurités enclenchées.', 'Avant des pieds en bas du plateau, talons libres.', 'Étire en bas, pause 1 s.'], ['Pieds posés trop bas : ils glissent.']],
  adducteurs: [['Coussins à l’intérieur des genoux.', 'Règle l’ouverture sur un étirement confortable.', 'Serre 1 s, puis freine l’ouverture.'], ['Départ trop ouvert avec une charge lourde.']],
  abducteurs: [['Coussins à l’extérieur des genoux.', 'Écarte sans à-coup, marque 1 s.', 'Buste un peu penché : plus de fessiers.'], ['Laisser la pile claquer au retour.']],
  'dips-assistes': [['Plus la pile est lourde, plus elle t’aide.', 'Buste un peu penché pour les pectoraux, droit pour les triceps.', 'Descends jusqu’à avoir les coudes à angle droit.'], ['Rebondir en bas.']],

  // Poulie haute
  'extension-triceps-corde': [['Coudes collés au corps.', 'Tends les bras et écarte la corde en bas.', 'Remonte jusqu’à avoir les avant-bras au-dessus de l’horizontale.'], ['Coudes qui partent devant.']],
  'extension-triceps-barre': [['Coudes collés au corps, poignets droits.', 'Tends complètement les bras.', 'Remonte lentement.'], ['Se pencher sur la barre pour la pousser.']],
  'extension-triceps-un-bras': [['Coude fixe contre le corps.', 'Tends le bras, paume vers le bas ou vers toi.', 'Même charge des deux côtés.'], ['Tourner le buste.']],
  'extension-triceps-nuque': [['Dos à la poulie, corde derrière la tête.', 'Coudes vers l’avant, près de la tête.', 'Laisse les mains descendre jusqu’à l’étirement.'], ['Écarter les coudes.', 'Cambrer.']],
  'pull-over-poulie': [['Bras presque tendus, buste un peu penché.', 'Descends la barre jusqu’aux cuisses.', 'Laisse remonter haut pour étirer le dos.'], ['Plier les coudes : ça devient un tirage.']],
  'face-pull': [['Poulie à hauteur du visage.', 'Tire la corde vers les yeux en écartant les mains.', 'Coudes hauts, marque 1 s.'], ['Charge trop lourde qui fait reculer le buste.']],
  'crunch-poulie': [['À genoux, corde de chaque côté de la tête.', 'Enroule le dos, coudes vers les cuisses.', 'Remonte sans tirer avec les bras.'], ['Plier les hanches au lieu d’enrouler le dos.']],

  // Poulie basse
  'curl-poulie': [['Coudes fixes le long du corps.', 'Monte sans reculer le buste.', 'Descends jusqu’à avoir les bras tendus.'], ['Avancer les coudes en haut.']],
  'curl-marteau-corde': [['Paumes face à face.', 'Coudes fixes.', 'Monte jusqu’aux épaules, redescends lentement.'], ['Prendre de l’élan.']],
  'rowing-poulie-basse': [['Pieds calés, genoux souples, dos droit.', 'Ramène la poignée vers le nombril.', 'Laisse les bras se tendre pour étirer le dos.'], ['Balancer le buste d’avant en arrière.']],
  'elevation-laterale-poulie': [['Poulie tout en bas, câble devant ou derrière toi.', 'Bras presque tendu, monte jusqu’à l’horizontale.', 'Freine la descente.'], ['Pencher le buste pour tricher.']],
  'pull-through': [['Dos à la poulie, corde entre les jambes.', 'Recule les fesses, dos plat.', 'Reviens debout en serrant les fessiers.'], ['Tirer avec les bras.', 'Arrondir le dos.']],
  'kickback-poulie': [['Sangle à la cheville, mains sur le montant.', 'Pousse le talon vers l’arrière.', 'Garde le bassin de face.'], ['Cambrer.']],
  'abduction-poulie': [['Sangle à la cheville la plus loin de la poulie.', 'Écarte la jambe sans pencher le buste.', 'Reviens lentement.'], ['Tourner le pied vers l’extérieur.']],
  'adduction-poulie': [['Sangle à la cheville la plus proche de la poulie.', 'Ramène la jambe devant l’autre.', 'Tiens-toi au montant.'], ['Prendre de l’élan.']],

  // Vis-à-vis
  'ecarte-poulie': [['Poulies à hauteur des épaules, un pas en avant.', 'Coudes à peine pliés, angle fixe.', 'Rapproche les mains devant toi.'], ['Bras qui partent trop loin en arrière.']],
  'ecarte-poulie-bas': [['Poulies en bas, paumes vers l’avant.', 'Monte en arc jusqu’à hauteur du menton.', 'Épaules basses.'], ['Hausser les épaules.']],
  'ecarte-poulie-haut': [['Poulies en haut, buste un peu penché.', 'Descends en arc vers le bassin.', 'Serre 1 s en bas.'], ['Plier les coudes : ça devient un développé.']],
  'curl-vis-a-vis': [['Poulies en haut, bras ouverts à l’horizontale.', 'Ramène les mains vers les oreilles.', 'Coudes immobiles.'], ['Coudes qui descendent.']],
  'triceps-vis-a-vis': [['Prends le câble gauche à droite, et l’inverse.', 'Coudes fixes, tends les bras sur les côtés.', 'Reviens lentement.'], ['Bouger les épaules.']],
  'oiseau-vis-a-vis': [['Câbles croisés, poulies à hauteur des épaules.', 'Ouvre les bras vers l’arrière.', 'Marque 1 s bras ouverts.'], ['Hausser les épaules.']],
  'rotation-buste': [['Bras presque tendus, mains devant toi.', 'Tourne avec le buste, bassin fixe.', 'Reviens lentement.'], ['Tirer avec les bras.']],
  pallof: [['De profil à la poulie, mains contre la poitrine.', 'Tends les bras devant toi, 2 s.', 'Empêche le buste de tourner.'], ['Se laisser tourner vers la poulie.']],
  'developpe-vis-a-vis': [['Poulies à hauteur de poitrine, un pied devant.', 'Pousse devant toi, mains qui se rapprochent.', 'Retiens la charge au retour.'], ['Se pencher trop en avant.']],
  'rowing-un-bras-poulie': [['Poulie à hauteur du nombril.', 'Tire le coude vers la hanche.', 'Laisse l’épaule avancer pour étirer.'], ['Tourner tout le buste.']],

  // Smith
  'squat-smith': [['Pieds un peu devant la barre.', 'Sécurités juste sous ta position basse.', 'Descends cuisses à l’horizontale ou plus bas.'], ['Pieds trop en arrière : les talons se lèvent.']],
  'developpe-couche-smith': [['Place le banc : la barre touche le bas des pectoraux.', 'Fais un essai à vide pour vérifier.', 'Coudes à environ 45° du buste.'], ['Barre qui descend vers le cou.']],
  'developpe-incline-smith': [['Banc à 30°.', 'La barre descend sur le haut des pectoraux.', 'Omoplates serrées.'], ['Banc trop redressé : les épaules prennent tout.']],
  'fentes-smith': [['Un pied devant, l’autre loin derrière.', 'Descends à la verticale.', 'Pousse avec la jambe avant.'], ['Genou avant qui rentre.']],
  'hip-thrust-smith': [['Haut du dos sur un banc, mousse sur la barre.', 'Tibias verticaux en haut.', 'Serre les fessiers 1 s, menton rentré.'], ['Barre posée sur le ventre.']],
  'mollets-smith': [['Avant du pied sur une marche ou un disque.', 'Genoux tendus.', 'Étire en bas, pause 1 s.'], ['Plier les genoux.']],

  // Barre et cage
  squat: [['Règle les sécurités juste sous ta position basse.', 'Inspire et gaine avant de descendre.', 'Genoux dans l’axe des pieds.', 'Descends cuisses à l’horizontale ou plus bas.'], ['Dos qui s’arrondit en bas.', 'Talons qui se lèvent.']],
  'squat-avant': [['Barre sur l’avant des épaules, coudes hauts.', 'Buste le plus droit possible.', 'Descends entre tes hanches.'], ['Coudes qui tombent : la barre roule.']],
  'developpe-militaire': [['Debout, fessiers et abdos serrés.', 'La barre passe près du visage.', 'Finis bras tendus, barre au-dessus de la tête.'], ['Cambrer pour pousser.']],
  'developpe-couche': [['Omoplates serrées, pieds ancrés au sol.', 'Descends sur le bas des pectoraux.', 'Coudes à environ 45° du buste.', 'Fais-toi parer ou règle des sécurités.'], ['Rebondir sur la poitrine.', 'Fesses qui décollent.']],
  'developpe-couche-serre': [['Mains à largeur d’épaules, pas plus serrées.', 'Coudes près du corps.', 'Descends sur le bas des pectoraux.'], ['Prise trop serrée : les poignets cassent.']],
  'souleve-de-terre': [['Barre au-dessus du milieu du pied.', 'Dos plat, épaules un peu devant la barre.', 'Pousse le sol, garde la barre contre les jambes.', 'Repose sous contrôle.'], ['Dos rond.', 'Tirer avec les bras pliés.']],
  'souleve-roumain': [['Genoux à peine pliés, angle fixe.', 'Recule les fesses, la barre longe les cuisses.', 'Arrête-toi quand le dos va s’arrondir.'], ['Dos rond.', 'Barre loin des jambes.']],
  'rowing-barre': [['Buste penché à environ 45°, dos plat.', 'Tire vers le nombril.', 'Freine la descente.'], ['Se redresser à chaque répétition.', 'Dos rond.']],
  'hip-thrust-barre': [['Haut du dos sur le banc, mousse sur la barre.', 'Tibias verticaux en haut.', 'Serre les fessiers 1 s, menton rentré.'], ['Cambrer en haut.']],
  'haussement-barre': [['Bras tendus, barre contre les cuisses.', 'Monte les épaules vers les oreilles, 1 s.', 'Redescends complètement.'], ['Rouler les épaules.']],
  'curl-barre-ez': [['Mains sur la partie inclinée de la barre.', 'Coudes fixes le long du corps.', 'Descends bras presque tendus.'], ['Balancer le buste.']],
  'barre-front': [['Allongé, bras un peu inclinés vers la tête.', 'Descends la barre derrière le front.', 'Seuls les avant-bras bougent.'], ['Écarter les coudes.']],
  'tirage-menton': [['Mains un peu plus larges que les épaules.', 'Monte les coudes, pas plus haut que les épaules.', 'Barre près du corps.'], ['Prise serrée : elle pince l’épaule.']],

  // Haltères
  'developpe-halteres': [['Monte les haltères avec les cuisses pour te placer.', 'Descends plus bas qu’à la barre, avant-bras verticaux.', 'Remonte en les rapprochant un peu.'], ['Laisser tomber les haltères sur les côtés.']],
  'developpe-incline-halteres': [['Banc entre 30 et 40°.', 'Coudes sous les poignets.', 'Descends jusqu’à l’étirement.'], ['Banc trop redressé : les épaules prennent tout.']],
  'developpe-decline-halteres': [['Cale les pieds avant de t’allonger.', 'Fais-toi passer les haltères si c’est lourd.', 'Descends vers le bas des pectoraux.'], ['Se relever avec les haltères en main.']],
  'ecarte-halteres': [['Coudes un peu pliés, angle fixe.', 'Ouvre jusqu’à l’étirement, pas plus loin.', 'Referme comme pour serrer un tronc d’arbre.'], ['Plier les coudes : ça devient un développé.']],
  'ecarte-incline-halteres': [['Banc à 30°, coudes un peu pliés.', 'Ouvre jusqu’à l’étirement.', 'Referme au-dessus du haut des pectoraux.'], ['Charge trop lourde qui raccourcit le mouvement.']],
  'pull-over-haltere': [['Un haltère à deux mains au-dessus de la poitrine.', 'Descends derrière la tête, bras presque tendus.', 'Arrête-toi à l’étirement.'], ['Cambrer pour descendre plus bas.']],
  'rowing-haltere': [['Un genou et une main sur le banc, dos plat.', 'Tire le coude vers la hanche.', 'Laisse descendre jusqu’à l’étirement.'], ['Tourner le buste pour tricher.']],
  'rowing-poitrine-halteres': [['Poitrine sur un banc à 30°.', 'Tire les coudes vers l’arrière.', 'Serre les omoplates 1 s.'], ['Décoller la poitrine.']],
  'developpe-epaules-halteres': [['Dossier presque vertical.', 'Coudes un peu devant le buste.', 'Descends jusqu’à hauteur des oreilles.'], ['Cambrer.']],
  'elevation-laterale': [['Buste à peine penché en avant.', 'Monte avec les coudes jusqu’à l’horizontale.', 'Freine la descente.'], ['Prendre de l’élan.', 'Hausser les épaules.']],
  'elevation-frontale': [['Bras presque tendus.', 'Monte jusqu’à hauteur des yeux.', 'Un bras après l’autre, c’est plus stable.'], ['Balancer le buste.']],
  'oiseau-halteres': [['Buste penché presque à l’horizontale, dos plat.', 'Ouvre les bras sur les côtés.', 'Marque 1 s en haut.'], ['Charge trop lourde.']],
  'haussement-epaules': [['Bras tendus le long du corps.', 'Monte les épaules vers les oreilles, 1 s.', 'Redescends complètement.'], ['Rouler les épaules.']],
  'curl-halteres': [['Coudes fixes le long du corps.', 'Tourne la paume vers le haut en montant.', 'Descends bras tendus.'], ['Balancer le buste.']],
  'curl-incline': [['Banc à environ 45°, bras pendants.', 'Coudes derrière le buste, immobiles.', 'Étire complètement en bas.'], ['Avancer les coudes.']],
  'curl-marteau': [['Paumes face à face.', 'Coudes fixes.', 'Monte jusqu’à l’épaule.'], ['Prendre de l’élan.']],
  'curl-concentre': [['Assis, coude calé contre la cuisse.', 'Monte sans bouger l’épaule.', 'Descends bras presque tendu.'], ['Décoller le coude.']],
  'triceps-haltere-nuque': [['Assis, dossier droit, un haltère à deux mains.', 'Coudes vers l’avant.', 'Descends derrière la nuque.'], ['Écarter les coudes.', 'Cambrer.']],
  'kickback-triceps': [['Buste penché, bras parallèle au sol.', 'Tends l’avant-bras vers l’arrière, 1 s.', 'Seul le coude bouge.'], ['Coude qui descend.']],
  'fentes-halteres': [['Grand pas, buste droit.', 'Le genou arrière frôle le sol.', 'Pousse avec le talon avant.'], ['Pas trop court.']],
  'fentes-bulgares': [['Cou-de-pied arrière sur le banc.', 'Pied avant assez loin pour garder le talon au sol.', 'Buste penché : fessiers. Buste droit : quadriceps.'], ['Pousser avec la jambe arrière.']],
  'goblet-squat': [['Haltère à la verticale contre la poitrine.', 'Descends les coudes entre les genoux.', 'Garde le buste droit.'], ['Talons qui se lèvent.']],
  'souleve-roumain-halteres': [['Haltères le long des cuisses.', 'Recule les fesses, genoux à peine pliés.', 'Remonte en serrant les fessiers.'], ['Dos rond.']],
  'flexion-poignets': [['Avant-bras posés sur les cuisses ou le banc.', 'Seuls les poignets bougent.', 'Laisse rouler jusqu’aux doigts, puis referme.'], ['Décoller les avant-bras.']],

  // Kettlebells et disques
  swing: [['Recule les hanches, dos plat.', 'Projette la charge avec les hanches, pas les bras.', 'Arrête-toi à hauteur de poitrine.'], ['En faire un squat.', 'Lever avec les épaules.']],
  'squat-kettlebell': [['Tiens l’anse à deux mains contre la poitrine.', 'Descends les coudes entre les genoux.', 'Talons au sol.'], ['Buste qui plonge en avant.']],
  'russian-twist': [['Assis, buste penché en arrière, dos droit.', 'Tourne les épaules, pas seulement les bras.', 'Pieds au sol si le dos s’arrondit.'], ['Aller trop vite.']],
  'elevation-disque': [['Tiens le disque à deux mains, à 3 h et 9 h.', 'Monte jusqu’à hauteur des yeux.', 'Freine la descente.'], ['Balancer le buste.']],

  // Poids du corps
  tractions: [['Pars bras tendus, épaules basses.', 'Tire la poitrine vers la barre.', 'Descends sous contrôle.'], ['Donner un élan avec les jambes.', 'Demi-répétitions.']],
  'tractions-supination': [['Paumes vers toi, mains à largeur d’épaules.', 'Monte le menton au-dessus de la barre.', 'Descends bras tendus.'], ['Balancer les jambes.']],
  'releve-jambes-barre': [['Suspendu, épaules basses.', 'Enroule le bassin vers le haut.', 'Redescends sans te balancer.'], ['Lever les cuisses sans enrouler le bassin.']],
  pompes: [['Corps droit des talons à la tête.', 'Coudes à environ 45° du buste.', 'La poitrine frôle le sol.'], ['Bassin qui tombe.']],
  'crunch-sol': [['Bas du dos au sol, genoux pliés.', 'Enroule les épaules vers le bassin.', 'Souffle en montant.'], ['Tirer sur la nuque.']],
  'pont-fessier': [['Talons près des fesses.', 'Monte le bassin, serre les fessiers 1 s.', 'Côtes basses.'], ['Cambrer en haut.']],
  gainage: [['Coudes sous les épaules.', 'Serre les fessiers et les abdos.', 'Respire normalement.'], ['Bassin trop haut ou qui tombe.']],
  'gainage-lateral': [['Coude sous l’épaule, corps aligné.', 'Monte le bassin.', 'Même durée des deux côtés.'], ['Bassin qui descend.']],
}
