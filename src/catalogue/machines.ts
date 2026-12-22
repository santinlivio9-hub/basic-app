import type { Muscle } from './muscles.ts'
import type { Machine, ReglesCharge } from './types.ts'

// Crans déduits de charges relevées en salle, tous à vérifier : voir docs/machines-sources.md.
// Les piles vont exprès plus haut que les plus lourdes connues : mieux vaut un cran en trop qu'une saisie bloquée.
const PILE: ReglesCharge = { mode: 'pile', regles: { unite: 'lb', premier: 10, pas: 15, nombre: 20 } }
const PILE_PRESSE: ReglesCharge = { mode: 'pile', regles: { unite: 'lb', premier: 10, pas: 15, nombre: 34 } }
const PILE_FINE: ReglesCharge = { mode: 'pile', regles: { unite: 'lb', premier: 10, pas: 10, nombre: 30 } }
const disques = (vide: number | null, pas = 2.5, max = 300): ReglesCharge => ({ mode: 'disques', vide, pas, max })
const m = (principaux: Muscle[], secondaires: Muscle[] = []) => ({ principaux, secondaires })
const VERSA = { marque: 'Matrix', zone: 'guidees', type: 'pile', charges: PILE } as const

export const MACHINES: Machine[] = [
  // ——— Machines guidées ———
  {
    ...VERSA, id: 'developpe-assis', autresReferences: ['VS-S131', 'G3-S10', 'G3-S13', 'G7-S13'], nomFr: 'Développé assis convergent', nomEn: 'Converging chest press', reference: 'VS-S13', statut: 'confirme',
    alias: ['chest press', 'presse à pectoraux', 'presse pec', 'développé machine', 'développé couché machine'],
    muscles: m(['pectoraux'], ['triceps', 'epaules_avant']), reglages: ['Siège', 'Départ'],
    consignes: ['Règle le siège : poignées à mi-hauteur des pectoraux.', 'Omoplates serrées contre le dossier, pieds à plat.', 'Pousse sans verrouiller les coudes.', 'Reviens en 2 à 3 s, sans laisser la pile claquer.'],
    erreurs: ['Siège trop bas : les épaules montent et prennent la charge.', 'Dos décollé du dossier pour finir la série.', 'Retour trop rapide.'], modele3d: 'developpe-assis',
  },
  {
    ...VERSA, id: 'ecarte', autresReferences: ['G3-S12', 'G3-S22', 'G7-S22'], nomFr: 'Écarté pectoraux / deltoïde postérieur', nomEn: 'Pec fly / rear delt', reference: 'VS-S22', statut: 'confirme',
    alias: ['pec deck', 'butterfly', 'papillon', 'pec fly', 'oiseau machine', 'rear delt', 'écarté machine'],
    muscles: m(['pectoraux'], ['epaules_avant']), reglages: ['Siège', 'Bras'],
    consignes: ['Règle le siège : mains à hauteur des épaules.', 'Garde un léger angle fixe aux coudes.', 'Rapproche les mains en serrant les pectoraux.', 'Ouvre jusqu’à sentir l’étirement, pas plus loin.'],
    erreurs: ['Plier et tendre les coudes : le mouvement devient un développé.', 'Ouvrir trop loin avec une charge lourde.'], modele3d: 'ecarte',
  },
  {
    ...VERSA, id: 'developpe-epaules', autresReferences: ['G3-S20', 'G3-S23', 'G7-S23'], nomFr: 'Développé épaules convergent', nomEn: 'Converging shoulder press', reference: 'VS-S23', statut: 'confirme',
    alias: ['shoulder press', 'développé militaire machine', 'presse épaules', 'overhead press machine'],
    muscles: m(['epaules_avant', 'epaules_cote'], ['triceps']), reglages: ['Siège'],
    consignes: ['Règle le siège : poignées à hauteur du menton.', 'Dos plaqué, abdos serrés.', 'Pousse vers le haut sans hausser les épaules.', 'Redescends jusqu’aux oreilles, sous contrôle.'],
    erreurs: ['Cambrer le bas du dos.', 'Descendre trop bas si les épaules tirent.'], modele3d: 'developpe-epaules',
  },
  {
    ...VERSA, id: 'tirage-vertical', autresReferences: ['VS-S331', 'G3-S30', 'G3-S33', 'G7-S33'], nomFr: 'Tirage vertical', nomEn: 'Lat pulldown', reference: 'VS-S33', statut: 'confirme',
    alias: ['lat pulldown', 'tirage poitrine', 'tirage haut', 'poulie haute dos', 'pulldown'],
    muscles: m(['dorsaux'], ['biceps', 'milieu_dos', 'epaules_arriere']), reglages: ['Siège', 'Boudins'],
    consignes: ['Cale les cuisses sous les boudins, pieds à plat.', 'Prends les poignées, ou la barre un peu plus large que les épaules.', 'Tire les coudes vers les côtes, mains à hauteur du haut de la poitrine.', 'Remonte bras presque tendus, sans décoller du siège.'],
    erreurs: ['Se balancer en arrière pour lancer la charge.', 'Tirer derrière la nuque.', 'Plier seulement les bras sans descendre les épaules.'], modele3d: 'tirage-vertical',
  },
  {
    ...VERSA, id: 'tirage-horizontal', autresReferences: ['VS-S331', 'G3-S31', 'G3-S34', 'G7-S34'], nomFr: 'Tirage horizontal assis', nomEn: 'Seated row', reference: 'VS-S34', statut: 'confirme',
    alias: ['seated row', 'rowing assis', 'rowing machine dos', 'tirage assis', 'low row'],
    muscles: m(['milieu_dos', 'dorsaux'], ['biceps', 'epaules_arriere']), reglages: ['Siège', 'Appui poitrine'],
    consignes: ['Règle l’appui pour attraper les poignées bras tendus.', 'Poitrine collée à l’appui, dos droit.', 'Tire les coudes en arrière, omoplates serrées.', 'Reviens lentement, bras tendus.'],
    erreurs: ['Décoller la poitrine de l’appui.', 'Hausser les épaules pendant la traction.'], modele3d: 'tirage-horizontal',
  },
  {
    ...VERSA, id: 'presse-cuisses', autresReferences: ['G3-S70', 'G7-S70'], nomFr: 'Presse à cuisses / mollets', nomEn: 'Leg press / calf press', reference: 'VS-S70', statut: 'confirme', charges: PILE_PRESSE,
    alias: ['leg press', 'presse jambes', 'presse à jambes', 'calf press', 'presse assise'],
    muscles: m(['quadriceps', 'fessiers'], ['ischios', 'adducteurs', 'mollets']), reglages: ['Plateau', 'Siège', 'Dossier'],
    consignes: ['Règle le plateau ou le siège : genoux à 90° environ au départ.', 'Pieds à plat, largeur du bassin.', 'Pousse avec tout le pied, genoux dans l’axe des orteils.', 'Arrête juste avant de verrouiller les genoux.'],
    erreurs: ['Bas du dos qui se décolle en bas du mouvement.', 'Genoux qui rentrent vers l’intérieur.', 'Verrouiller les genoux en fin de poussée.'], modele3d: 'presse-cuisses',
  },
  {
    ...VERSA, id: 'extension-jambes', autresReferences: ['VS-S711', 'G3-S71', 'G7-S71'], nomFr: 'Extension de jambes', nomEn: 'Leg extension', reference: 'VS-S71', statut: 'confirme',
    alias: ['leg extension', 'extension des jambes', 'quadriceps machine'],
    muscles: m(['quadriceps']), reglages: ['Dossier', 'Boudin', 'Départ'],
    consignes: ['Aligne le genou avec l’axe de rotation de la machine.', 'Place le boudin juste au-dessus du pied.', 'Tends les jambes et marque un temps en haut.', 'Redescends en 2 à 3 s.'],
    erreurs: ['Genou en avant ou en arrière de l’axe.', 'Décoller les fesses pour finir.'], modele3d: 'extension-jambes',
  },
  {
    ...VERSA, id: 'leg-curl-allonge', autresReferences: ['G3-S73', 'G7-S73'], nomFr: 'Leg curl allongé', nomEn: 'Prone leg curl', statut: 'confirme',
    alias: ['prone leg curl', 'lying leg curl', 'ischio allongé', 'leg curl couché'],
    muscles: m(['ischios'], ['mollets']), reglages: ['Boudin', 'Départ'],
    consignes: ['Allonge-toi, genoux alignés avec l’axe.', 'Boudin juste au-dessus des talons.', 'Ramène les talons vers les fesses.', 'Garde le bassin collé au banc.'],
    erreurs: ['Bassin qui se soulève.', 'Retour trop rapide.'], modele3d: 'leg-curl-allonge',
  },
  {
    ...VERSA, id: 'leg-curl-assis', autresReferences: ['VS-S711', 'G3-S72', 'G7-S72'], nomFr: 'Leg curl assis', nomEn: 'Seated leg curl', reference: 'VS-S72', statut: 'a_verifier',
    alias: ['seated leg curl', 'ischio assis', 'flexion de jambes'],
    muscles: m(['ischios'], ['mollets']), reglages: ['Dossier', 'Boudin', 'Cale-cuisses'],
    consignes: ['Aligne le genou avec l’axe de rotation.', 'Bloque les cuisses avec le boudin du haut.', 'Tire les talons sous le siège.', 'Reviens jambes presque tendues.'],
    erreurs: ['Cuisses mal bloquées : le bassin glisse.', 'Amplitude trop courte.'], modele3d: 'leg-curl-assis',
  },
  {
    ...VERSA, id: 'adducteurs-abducteurs', autresReferences: ['G3-S74', 'G3-S75', 'G7-S74', 'G7-S75'], nomFr: 'Adducteurs / abducteurs', nomEn: 'Hip adductor / abductor', reference: 'VS-S74', statut: 'confirme',
    alias: ['adductor', 'abductor', 'machine intérieur cuisses', 'machine extérieur cuisses', 'adduction', 'abduction'],
    muscles: m(['adducteurs', 'abducteurs'], ['fessiers']), reglages: ['Écartement', 'Sens des coussins'],
    consignes: ['Tourne les coussins : intérieur pour serrer, extérieur pour écarter.', 'Règle l’écartement de départ sans forcer.', 'Dos contre le dossier.', 'Bouge lentement dans les deux sens.'],
    erreurs: ['Partir trop écarté à froid.', 'Donner des à-coups.'], modele3d: 'adducteurs-abducteurs',
  },
  {
    ...VERSA, id: 'abdominaux', autresReferences: ['VS-S531', 'G3-S51', 'G7-S51'], nomFr: 'Abdominaux', nomEn: 'Abdominal crunch', reference: 'VS-S53', statut: 'confirme',
    alias: ['abdominal crunch', 'machine à abdominaux', 'crunch machine', 'abdos machine'],
    muscles: m(['abdominaux'], ['obliques']), reglages: ['Siège', 'Appui'],
    consignes: ['Aligne l’axe de la machine avec ton ventre.', 'Enroule le buste : les côtes vont vers le bassin.', 'Souffle en descendant.', 'Remonte sans relâcher les abdos.'],
    erreurs: ['Tirer avec les bras.', 'Plier les hanches au lieu d’enrouler le dos.'], modele3d: 'abdominaux',
  },
  {
    ...VERSA, id: 'tractions-assistees', autresReferences: ['VS-S601', 'G3-S60'], nomFr: 'Tractions / dips assistés', nomEn: 'Assisted chin / dip', statut: 'confirme', sens: 'assistance',
    alias: ['assisted chin up', 'assisted dip', 'traction assistée', 'dips assistés', 'gravitron'],
    muscles: m(['dorsaux', 'triceps'], ['biceps', 'pectoraux', 'milieu_dos']), reglages: ['Plateforme', 'Poignées'],
    consignes: ['La pile t’aide : plus c’est lourd, plus c’est facile.', 'Monte d’abord sur les marches, puis pose les genoux.', 'Garde le corps droit.', 'Descends jusqu’à avoir les bras presque tendus.'],
    erreurs: ['Quitter la plateforme d’un coup : elle remonte vite.', 'Faire des demi-répétitions.'], modele3d: 'tractions-assistees',
  },
  {
    ...VERSA, id: 'extension-lombaire', autresReferences: ['VS-S531', 'G3-S52', 'G7-S52'], nomFr: 'Extension lombaire', nomEn: 'Back extension', reference: 'VS-S52', statut: 'a_verifier',
    alias: ['back extension', 'lombaires machine', 'lower back'],
    muscles: m(['lombaires'], ['fessiers']), reglages: ['Siège', 'Départ', 'Repose-pieds'],
    consignes: ['Bassin au fond du siège, pieds calés.', 'Pousse avec le haut du dos contre l’appui.', 'Arrête-toi quand le buste est aligné.', 'Reviens lentement.'],
    erreurs: ['Partir en hyperextension.', 'Prendre trop lourd et donner un à-coup.'], modele3d: 'extension-lombaire',
  },
  {
    ...VERSA, id: 'fessiers', autresReferences: ['G7-S78'], nomFr: 'Fessiers', nomEn: 'Glute', reference: 'VS-S78', statut: 'a_verifier',
    alias: ['glute machine', 'glute kickback', 'kickback machine', 'extension de hanche'],
    muscles: m(['fessiers'], ['ischios']), reglages: ['Appui poitrine', 'Plateforme'],
    consignes: ['Appuie le buste, un pied sur la plateforme mobile.', 'Pousse vers l’arrière avec le talon.', 'Serre la fesse en fin de mouvement.', 'Garde le bassin de face.'],
    erreurs: ['Cambrer pour aller plus loin.', 'Tourner le bassin.'], modele3d: 'fessiers',
  },
  {
    ...VERSA, id: 'curl-biceps', autresReferences: ['VS-S401', 'G3-S40', 'G7-S40'], nomFr: 'Curl biceps', nomEn: 'Biceps curl', reference: 'VS-S40', statut: 'confirme',
    alias: ['arm curl', 'biceps machine', 'biceps curl', 'curl machine'],
    muscles: m(['biceps'], ['avant_bras']), reglages: ['Siège'],
    consignes: ['Aligne le coude avec l’axe de rotation.', 'Bras bien posés sur le pupitre.', 'Monte sans décoller les coudes.', 'Redescends presque bras tendus.'],
    erreurs: ['Décoller les coudes.', 'Lâcher la descente.'], modele3d: 'curl-biceps',
  },
  {
    ...VERSA, id: 'triceps-assis', autresReferences: ['G3-S42', 'G7-S42'], nomFr: 'Triceps assis', nomEn: 'Triceps press', reference: 'VS-S42', statut: 'a_verifier',
    alias: ['triceps press', 'dips machine', 'seated dip', 'triceps machine'],
    muscles: m(['triceps'], ['pectoraux', 'epaules_avant']), reglages: ['Siège', 'Poignées'],
    consignes: ['Règle le siège : coudes à 90° au départ.', 'Coudes près du corps.', 'Pousse vers le bas jusqu’à tendre les bras.', 'Remonte lentement.'],
    erreurs: ['Hausser les épaules.', 'Écarter les coudes.'], modele3d: 'triceps-assis',
  },

  {
    id: 'elevation-laterale-machine', nomFr: 'Élévation latérale assise', nomEn: 'Lateral raise', autresReferences: ['G3-S21', 'G7-S21', 'MG-PL21'], marque: 'Matrix', zone: 'guidees', type: 'pile', statut: 'a_verifier', charges: PILE,
    alias: ['lateral raise machine', 'machine épaules côté', 'élévations latérales machine'],
    muscles: m(['epaules_cote'], ['trapezes']), reglages: ['Siège'],
    consignes: ['Règle le siège : épaules à hauteur des axes.', 'Avant-bras contre les coussins.', 'Monte avec les coudes, jusqu’à l’horizontale.', 'Redescends en 2 à 3 s.'],
    erreurs: ['Hausser les épaules.', 'Tirer avec les mains.'], modele3d: 'elevation-laterale-machine',
  },
  {
    id: 'extension-triceps', nomFr: 'Extension triceps au pupitre', nomEn: 'Triceps extension', autresReferences: ['G3-S45', 'G7-S45', 'VS-S401'], marque: 'Matrix', zone: 'guidees', type: 'pile', statut: 'a_verifier', charges: PILE,
    alias: ['triceps extension machine', 'machine triceps pupitre'],
    muscles: m(['triceps']), reglages: ['Siège'],
    consignes: ['Coudes alignés avec l’axe de la machine.', 'Bras posés sur le pupitre, épaules basses.', 'Tends les bras sans claquer.', 'Laisse remonter jusqu’à l’étirement.'],
    erreurs: ['Coudes qui décollent du pupitre.', 'Épaules qui montent.'], modele3d: 'extension-triceps',
  },
  {
    id: 'presse-mollets', nomFr: 'Presse à mollets', nomEn: 'Calf press', autresReferences: ['G3-S77', 'G7-S77'], marque: 'Matrix', zone: 'guidees', type: 'pile', statut: 'a_verifier', charges: PILE,
    alias: ['calf press', 'calf extension', 'mollets machine'],
    muscles: m(['mollets']), reglages: ['Dossier'],
    consignes: ['Avant des pieds sur la plaque, talons libres.', 'Genoux tendus, sans les bloquer.', 'Pousse sur la pointe, 1 s en haut.', 'Laisse revenir jusqu’à l’étirement.'],
    erreurs: ['Plier les genoux.', 'Rebondir.'], modele3d: 'presse-mollets',
  },
  {
    id: 'rotation-buste-machine', nomFr: 'Rotation du buste assise', nomEn: 'Rotary torso', autresReferences: ['G3-S55', 'G7-S55'], marque: 'Matrix', zone: 'guidees', type: 'pile', statut: 'a_verifier', charges: PILE,
    alias: ['rotary torso', 'torso rotation', 'machine obliques'],
    muscles: m(['obliques'], ['abdominaux']), reglages: ['Départ'],
    consignes: ['Règle l’angle de départ, sans douleur au dos.', 'Bassin et genoux fixes.', 'Tourne avec le buste, lentement.', 'Fais autant de séries de chaque côté.'],
    erreurs: ['Prendre de l’élan.', 'Départ réglé trop loin.'], modele3d: 'rotation-buste-machine',
  },
  {
    id: 'multi-hanche', nomFr: 'Multi-hanche debout', nomEn: 'Rotary hip', autresReferences: ['G3-S76'], marque: 'Matrix', zone: 'guidees', type: 'pile', statut: 'a_verifier', charges: PILE,
    alias: ['multi hip', 'rotary hip', 'hanche debout'],
    muscles: m(['fessiers'], ['ischios', 'abducteurs']), reglages: ['Plateforme', 'Bras'],
    consignes: ['Règle la plateforme : hanche en face de l’axe.', 'Coussin contre la cuisse, juste au-dessus du genou.', 'Bouge la jambe, pas le buste.', 'Même charge des deux côtés.'],
    erreurs: ['Cambrer.', 'Balancer la jambe.'], modele3d: 'multi-hanche',
  },

  // ——— Poulies ———
  {
    id: 'poulie-haute', autresReferences: ['G3-MS40P'], nomFr: 'Poulie haute', nomEn: 'High pulley', zone: 'poulies', type: 'poulie', statut: 'a_verifier', charges: PILE_FINE,
    alias: ['high pulley', 'poulie triceps', 'cable haut', 'pushdown'],
    muscles: m(['triceps'], ['dorsaux', 'abdominaux']), reglages: ['Hauteur', 'Accessoire'],
    consignes: ['Accroche l’accessoire et vérifie le mousqueton.', 'Recule d’un pas pour tendre le câble.', 'Garde le buste fixe, abdos serrés.', 'Contrôle la remontée.'],
    erreurs: ['Accompagner avec tout le corps.', 'Laisser la pile claquer.'], modele3d: 'poulie-haute',
  },
  {
    id: 'poulie-basse', autresReferences: ['G3-MS40P'], nomFr: 'Poulie basse', nomEn: 'Low pulley', zone: 'poulies', type: 'poulie', statut: 'a_verifier', charges: PILE_FINE,
    alias: ['low pulley', 'cable bas', 'poulie du bas'],
    muscles: m(['biceps'], ['milieu_dos', 'fessiers']), reglages: ['Accessoire'],
    consignes: ['Règle la poulie tout en bas.', 'Recule assez pour garder le câble tendu.', 'Buste gainé, genoux déverrouillés.', 'Reviens sans poser la pile.'],
    erreurs: ['Se pencher en arrière.', 'Prendre un accessoire mal verrouillé.'], modele3d: 'poulie-basse',
  },
  {
    id: 'vis-a-vis', autresReferences: ['VS-VFT', 'G3-MS20', 'G3-MSFT3'], nomFr: 'Poulie réglable (vis-à-vis)', nomEn: 'Adjustable cable / functional trainer', marque: 'Matrix', zone: 'poulies', type: 'poulie', statut: 'confirme', charges: PILE_FINE,
    alias: ['vis à vis', 'functional trainer', 'cable crossover', 'poulie versa', 'cable station', 'double poulie'],
    muscles: m(['pectoraux'], ['epaules_avant', 'triceps', 'biceps']), reglages: ['Hauteur', 'Accessoire'],
    consignes: ['Règle les deux poulies à la même hauteur.', 'Un pied devant pour rester stable.', 'Bouge les bras, pas le buste.', 'Retiens la charge au retour.'],
    erreurs: ['Hauteurs différentes à gauche et à droite.', 'Goupille mal enclenchée.'], modele3d: 'vis-a-vis',
  },

  // ——— Charges à disques ———
  {
    id: 'rowing-iso', autresReferences: ['MG-PL34', 'MG-PL36', 'MG-PL38'], nomFr: 'Rowing iso-latéral', nomEn: 'Iso-lateral row', zone: 'disques', type: 'disques', statut: 'a_verifier', charges: disques(null),
    alias: ['iso lateral row', 'rowing à disques', 'plate loaded row', 'tirage à disques'],
    muscles: m(['milieu_dos', 'dorsaux'], ['biceps', 'epaules_arriere']), reglages: ['Siège', 'Appui poitrine'],
    consignes: ['Charge le même poids de chaque côté.', 'Poitrine contre l’appui.', 'Tire les coudes vers l’arrière.', 'Contrôle le retour.'],
    erreurs: ['Décoller la poitrine.', 'Charges différentes à gauche et à droite.'], modele3d: 'rowing-iso',
  },
  {
    id: 'developpe-iso', autresReferences: ['MG-PL12', 'MG-PL13'], nomFr: 'Développé iso-latéral', nomEn: 'Iso-lateral chest press', zone: 'disques', type: 'disques', statut: 'a_verifier', charges: disques(null),
    alias: ['iso lateral press', 'plate loaded chest press', 'développé à disques', 'hammer press'],
    muscles: m(['pectoraux'], ['triceps', 'epaules_avant']), reglages: ['Siège'],
    consignes: ['Poignées à mi-hauteur des pectoraux.', 'Omoplates serrées.', 'Pousse les deux bras ensemble.', 'Freine la descente.'],
    erreurs: ['Pousser plus fort d’un côté.', 'Décoller les épaules du dossier.'], modele3d: 'developpe-iso',
  },
  {
    id: 'developpe-incline-disques', autresReferences: ['MG-PL14'], nomFr: 'Développé incliné à disques', nomEn: 'Incline chest press', zone: 'disques', type: 'disques', statut: 'a_verifier', charges: disques(null),
    alias: ['incline press', 'développé incliné machine', 'plate loaded incline press'],
    muscles: m(['pectoraux', 'epaules_avant'], ['triceps']), reglages: ['Siège'],
    consignes: ['Poignées à hauteur du haut des pectoraux.', 'Dos plaqué au dossier.', 'Pousse vers le haut et l’avant.', 'Redescends sans rebond.'],
    erreurs: ['Siège trop haut.', 'Cambrer pour pousser.'], modele3d: 'developpe-incline-disques',
  },
  {
    id: 'presse-inclinee', autresReferences: ['MG-PL70'], nomFr: 'Presse inclinée à disques', nomEn: 'Plate-loaded leg press', zone: 'disques', type: 'disques', statut: 'confirme', charges: disques(null, 5, 500),
    alias: ['leg press 45', 'presse 45', 'presse à disques', 'presse jambes à charges libres', 'incline leg press'],
    muscles: m(['quadriceps', 'fessiers'], ['ischios', 'adducteurs']), reglages: ['Dossier', 'Sécurités'],
    consignes: ['Vérifie les sécurités avant de charger.', 'Pieds à plat au milieu du plateau.', 'Descends jusqu’à 90° aux genoux.', 'Remonte sans verrouiller.', 'Remets les sécurités avant de sortir.'],
    erreurs: ['Fesses qui se décollent en bas.', 'Mains posées sur les genoux.', 'Amplitude trop courte.'], modele3d: 'presse-inclinee',
  },
  {
    id: 'hack-squat', autresReferences: ['MG-PL71'], nomFr: 'Hack squat', nomEn: 'Hack squat', zone: 'disques', type: 'disques', statut: 'a_verifier', charges: disques(null, 5, 400),
    alias: ['hack', 'squat guidé incliné'],
    muscles: m(['quadriceps'], ['fessiers', 'adducteurs']), reglages: ['Épaulières', 'Sécurités'],
    consignes: ['Épaules sous les coussins, dos plaqué.', 'Pieds un peu en avant.', 'Descends jusqu’aux cuisses parallèles au plateau.', 'Pousse avec tout le pied.'],
    erreurs: ['Talons qui se lèvent.', 'Genoux qui rentrent.'], modele3d: 'hack-squat',
  },
  {
    id: 'hip-thrust', autresReferences: ['MG-PL78', 'MG-PL82', 'G7-S79'], nomFr: 'Hip thrust', nomEn: 'Hip thrust machine', zone: 'disques', type: 'disques', statut: 'a_verifier', charges: disques(null, 5, 400),
    alias: ['glute bridge machine', 'poussée de hanches', 'glute drive'],
    muscles: m(['fessiers'], ['ischios', 'quadriceps']), reglages: ['Plateforme', 'Ceinture'],
    consignes: ['Haut du dos sur l’appui, ceinture sur le bassin.', 'Tibias verticaux en haut du mouvement.', 'Monte le bassin et serre les fessiers 1 s.', 'Garde le menton rentré.'],
    erreurs: ['Cambrer en haut.', 'Pousser sur la pointe des pieds.'], modele3d: 'hip-thrust',
  },
  {
    id: 'mollets-assis', autresReferences: ['MG-PL77'], nomFr: 'Mollets assis', nomEn: 'Seated calf raise', zone: 'disques', type: 'disques', statut: 'a_verifier', charges: disques(null),
    alias: ['seated calf', 'calf raise', 'machine mollets'],
    muscles: m(['mollets']), reglages: ['Appui cuisses'],
    consignes: ['Avant du pied sur la barre, talons dans le vide.', 'Appui posé juste au-dessus des genoux.', 'Monte le plus haut possible, 1 s en haut.', 'Descends pour étirer.'],
    erreurs: ['Rebondir en bas.', 'Amplitude trop courte.'], modele3d: 'mollets-assis',
  },

  {
    id: 'developpe-decline-disques', nomFr: 'Développé décliné à disques', nomEn: 'Decline chest press', autresReferences: ['MG-PL15'], zone: 'disques', type: 'disques', statut: 'a_verifier', charges: disques(null, 2.5, 300),
    alias: ['decline press', 'développé décliné machine'],
    muscles: m(['pectoraux'], ['triceps', 'epaules_avant']), reglages: ['Siège'],
    consignes: ['Même poids de chaque côté.', 'Omoplates serrées, poitrine sortie.', 'Pousse devant toi et un peu vers le bas.', 'Freine le retour.'],
    erreurs: ['Hausser les épaules.', 'Dos décollé du dossier.'], modele3d: 'developpe-decline-disques',
  },
  {
    id: 'developpe-epaules-disques', nomFr: 'Développé épaules à disques', nomEn: 'Plate-loaded shoulder press', autresReferences: ['MG-PL23'], zone: 'disques', type: 'disques', statut: 'a_verifier', charges: disques(null, 2.5, 300),
    alias: ['plate loaded shoulder press', 'presse épaules à disques'],
    muscles: m(['epaules_avant', 'epaules_cote'], ['triceps']), reglages: ['Siège'],
    consignes: ['Poignées à hauteur du menton.', 'Dos plaqué, abdos serrés.', 'Coudes un peu devant le buste.', 'Freine la descente.'],
    erreurs: ['Cambrer le bas du dos.', 'Charges différentes à gauche et à droite.'], modele3d: 'developpe-epaules-disques',
  },
  {
    id: 'tirage-vertical-disques', nomFr: 'Tirage vertical à disques', nomEn: 'Plate-loaded lat pulldown', autresReferences: ['MG-PL33', 'MG-PL37'], zone: 'disques', type: 'disques', statut: 'a_verifier', charges: disques(null, 2.5, 300),
    alias: ['plate loaded pulldown', 'high row', 'tirage haut à disques'],
    muscles: m(['dorsaux'], ['milieu_dos', 'biceps', 'epaules_arriere']), reglages: ['Siège', 'Boudins'],
    consignes: ['Cale les cuisses sous les boudins.', 'Tire les coudes vers les hanches.', 'Garde la poitrine sortie.', 'Laisse remonter jusqu’à l’étirement.'],
    erreurs: ['Arrondir le dos.', 'Se pencher en arrière pour tricher.'], modele3d: 'tirage-vertical-disques',
  },
  {
    id: 'rowing-t', nomFr: 'Rowing en T', nomEn: 'T-bar row', autresReferences: ['MG-PL35'], zone: 'disques', type: 'disques', statut: 'a_verifier', charges: disques(null, 5, 300),
    alias: ['t bar row', 't-bar', 'tirage en t'],
    muscles: m(['milieu_dos', 'dorsaux'], ['biceps', 'epaules_arriere', 'lombaires']), reglages: ['Prise'],
    consignes: ['Genoux souples, buste penché, dos plat.', 'Tire vers le bas des pectoraux.', 'Serre les omoplates 1 s.', 'Descends bras presque tendus.'],
    erreurs: ['Arrondir le bas du dos.', 'Se redresser à chaque répétition.'], modele3d: 'rowing-t',
  },
  {
    id: 'pendulum-squat', nomFr: 'Squat pendulaire', nomEn: 'Pendulum squat', autresReferences: ['MG-PL80'], zone: 'disques', type: 'disques', statut: 'a_verifier', charges: disques(null, 5, 400),
    alias: ['pendulum squat', 'squat pendule'],
    muscles: m(['quadriceps'], ['fessiers', 'adducteurs']), reglages: ['Butée'],
    consignes: ['Dos plaqué, épaules sous les coussins.', 'Règle la butée avant de charger.', 'Descends aussi bas que ton dos reste collé.', 'Pousse avec tout le pied.'],
    erreurs: ['Bas du dos qui décolle.', 'Talons qui se lèvent.'], modele3d: 'pendulum-squat',
  },
  {
    id: 'belt-squat', nomFr: 'Squat à la ceinture', nomEn: 'Belt squat', autresReferences: ['MG-PL81'], zone: 'disques', type: 'disques', statut: 'a_verifier', charges: disques(null, 5, 400),
    alias: ['belt squat', 'squat ceinture'],
    muscles: m(['quadriceps', 'fessiers'], ['adducteurs']), reglages: ['Ceinture'],
    consignes: ['Ceinture sur le bassin, pas sur la taille.', 'Buste droit, mains juste pour l’équilibre.', 'Descends sous l’horizontale si tu peux.', 'Raccroche la charge avant d’enlever la ceinture.'],
    erreurs: ['Se pencher en avant.', 'Tirer sur les poignées.'], modele3d: 'belt-squat',
  },
  {
    id: 'squat-levier', nomFr: 'Squat à levier', nomEn: 'Squat / lunge', autresReferences: ['MG-PL79'], zone: 'disques', type: 'disques', statut: 'a_verifier', charges: disques(null, 5, 400),
    alias: ['squat lunge', 'lever squat', 'v squat'],
    muscles: m(['quadriceps', 'fessiers'], ['adducteurs', 'ischios']), reglages: ['Épaulières'],
    consignes: ['Épaules sous les coussins, pieds sous les hanches.', 'Déverrouille une fois debout.', 'Descends dos gainé.', 'Verrouille avant de sortir.'],
    erreurs: ['Genoux qui rentrent.', 'Descente trop courte.'], modele3d: 'squat-levier',
  },
  {
    id: 'leg-curl-genoux', nomFr: 'Leg curl à genoux', nomEn: 'Kneeling leg curl', autresReferences: ['MG-PL72'], zone: 'disques', type: 'disques', statut: 'a_verifier', charges: disques(null, 1.25, 100),
    alias: ['kneeling leg curl', 'leg curl une jambe'],
    muscles: m(['ischios'], ['mollets']), reglages: ['Boudin'],
    consignes: ['Un genou sur le coussin, avant-bras sur l’appui.', 'Boudin juste au-dessus du talon.', 'Ramène le talon vers la fesse.', 'Même charge des deux côtés.'],
    erreurs: ['Cambrer pour finir la répétition.', 'Bassin qui tourne.'], modele3d: 'leg-curl-genoux',
  },
  {
    id: 'mollets-debout', nomFr: 'Mollets debout', nomEn: 'Standing calf raise', autresReferences: ['MG-PL76'], zone: 'disques', type: 'disques', statut: 'a_verifier', charges: disques(null, 5, 300),
    alias: ['standing calf raise', 'machine mollets debout'],
    muscles: m(['mollets']), reglages: ['Épaulières'],
    consignes: ['Avant des pieds sur la marche, talons dans le vide.', 'Genoux tendus.', 'Monte sur la pointe, 1 s en haut.', 'Descends jusqu’à l’étirement, 1 à 2 s.'],
    erreurs: ['Rebondir en bas.', 'Plier les genoux.'], modele3d: 'mollets-debout',
  },
  {
    id: 'reverse-hyper', nomFr: 'Extension de hanche inversée', nomEn: 'Reverse back extension', autresReferences: ['MG-405'], zone: 'disques', type: 'disques', statut: 'a_verifier', charges: disques(null, 2.5, 150),
    alias: ['reverse hyper', 'reverse hyperextension'],
    muscles: m(['fessiers', 'lombaires'], ['ischios']), reglages: ['Boudin'],
    consignes: ['Bassin au bord du coussin, mains sur les poignées.', 'Monte les jambes avec les fessiers.', 'Arrête-toi à l’horizontale.', 'Freine la descente.'],
    erreurs: ['Balancer les jambes.', 'Monter trop haut et cambrer.'], modele3d: 'reverse-hyper',
  },

  // ——— Barres et bancs ———
  {
    id: 'smith', autresReferences: ['MG-PL62'], nomFr: 'Smith machine', nomEn: 'Smith machine', zone: 'bancs', type: 'disques', statut: 'a_verifier', charges: disques(null),
    alias: ['barre guidée', 'cadre guidé', 'multipower', 'smith'],
    muscles: m(['quadriceps', 'pectoraux'], ['fessiers', 'triceps', 'epaules_avant']), reglages: ['Hauteur de barre', 'Sécurités'],
    consignes: ['Règle les sécurités juste sous le point le plus bas.', 'Tourne la barre pour la décrocher.', 'Garde la barre au-dessus du milieu du pied.', 'Raccroche des deux côtés avant de lâcher.'],
    erreurs: ['Oublier les sécurités.', 'Poids de la barre non compté.'], modele3d: 'smith',
  },
  {
    id: 'cage-squat', autresReferences: ['MG-MX690'], nomFr: 'Cage à squat (demi-rack)', nomEn: 'Half rack', zone: 'bancs', type: 'disques', statut: 'confirme', charges: disques(20),
    alias: ['squat rack', 'power rack', 'rack', 'demi rack', 'half rack', 'cage'],
    muscles: m(['quadriceps', 'fessiers'], ['ischios', 'lombaires', 'adducteurs']), reglages: ['Hauteur des supports', 'Sécurités'],
    consignes: ['Supports à hauteur du milieu de la poitrine.', 'Sécurités juste sous le point le plus bas.', 'Teste d’abord avec la barre à vide.', 'Mets des bagues de serrage.'],
    erreurs: ['Supports trop hauts : on décroche sur la pointe des pieds.', 'S’entraîner lourd sans sécurités.'], modele3d: 'cage-squat',
  },
  {
    id: 'banc-developpe', autresReferences: ['MG-A78'], nomFr: 'Banc de développé couché', nomEn: 'Bench press station', zone: 'bancs', type: 'disques', statut: 'confirme', charges: disques(20),
    alias: ['bench press', 'développé couché', 'banc avec supports', 'bench'],
    muscles: m(['pectoraux'], ['triceps', 'epaules_avant']), reglages: ['Hauteur des supports'],
    consignes: ['Yeux sous la barre, pieds à plat.', 'Omoplates serrées et basses.', 'Descends la barre au milieu des pectoraux.', 'Pousse vers le haut et légèrement vers les épaules.'],
    erreurs: ['Faire rebondir la barre.', 'Écarter les coudes à 90°.', 'Aller à l’échec seul sans sécurité.'], modele3d: 'banc-developpe',
  },
  {
    id: 'banc-plat', nomFr: 'Banc plat', nomEn: 'Flat bench', zone: 'bancs', type: 'libre', statut: 'a_verifier', charges: { mode: 'corps', pas: 2.5, max: 60 },
    alias: ['flat bench', 'banc'], muscles: m(['pectoraux'], ['triceps']), reglages: [],
    consignes: ['Pose le banc sur un sol plat et stable.', 'Laisse de la place autour pour les haltères.', 'Garde les deux pieds au sol.'],
    erreurs: ['Banc bancal ou mal placé.', 'Haltères posés dans le passage.'], modele3d: 'banc-plat',
  },
  {
    id: 'banc-incline', nomFr: 'Banc incliné', nomEn: 'Incline bench', zone: 'bancs', type: 'libre', statut: 'a_verifier', charges: { mode: 'corps', pas: 2.5, max: 60 },
    alias: ['incline bench', 'banc réglable', 'adjustable bench'], muscles: m(['pectoraux', 'epaules_avant'], ['triceps']), reglages: ['Dossier', 'Assise'],
    consignes: ['Dossier à 30° pour le haut des pectoraux.', 'Relève l’assise pour ne pas glisser.', 'Vérifie que le cran est bien enclenché.'],
    erreurs: ['Dossier trop droit : les épaules font tout.', 'Cran mal enclenché.'], modele3d: 'banc-incline',
  },
  {
    id: 'banc-decline', nomFr: 'Banc décliné', nomEn: 'Decline bench', zone: 'bancs', type: 'libre', statut: 'a_verifier', charges: { mode: 'corps', pas: 2.5, max: 60 },
    alias: ['decline bench'], muscles: m(['pectoraux'], ['triceps']), reglages: ['Inclinaison', 'Cale-pieds'],
    consignes: ['Bloque les pieds avant de t’allonger.', 'Fais-toi passer la charge si elle est lourde.', 'Relève-toi lentement à la fin.'],
    erreurs: ['Pieds mal bloqués.', 'Se relever trop vite.'], modele3d: 'banc-decline',
  },
  {
    id: 'pupitre', autresReferences: ['MG-A62'], nomFr: 'Pupitre à biceps', nomEn: 'Preacher curl bench', zone: 'bancs', type: 'libre', statut: 'a_verifier', charges: disques(10),
    alias: ['preacher curl', 'larry scott', 'banc à biceps', 'pupitre larry scott'], muscles: m(['biceps'], ['avant_bras']), reglages: ['Siège'],
    consignes: ['Aisselles calées en haut du pupitre.', 'Bras posés sur toute leur longueur.', 'Monte sans décoller les coudes.', 'Descends jusqu’à bras presque tendus.'],
    erreurs: ['Lâcher la descente : le tendon encaisse.', 'Se pencher en arrière.'], modele3d: 'pupitre',
  },
  {
    id: 'banc-lombaires', autresReferences: ['MG-A52'], nomFr: 'Banc à lombaires', nomEn: 'Hyperextension bench', zone: 'bancs', type: 'corps', statut: 'confirme', charges: { mode: 'corps', pas: 1.25, max: 60 },
    alias: ['hyperextension', 'roman chair', 'chaise lombaires', 'back extension bench', '45 degrés'], muscles: m(['lombaires', 'fessiers'], ['ischios']), reglages: ['Hauteur d’appui'],
    consignes: ['Appui sous le pli de la hanche, pour pouvoir plier.', 'Descends dos droit.', 'Remonte jusqu’à l’alignement, pas plus haut.', 'Serre les fessiers en haut.'],
    erreurs: ['Appui trop haut : le dos s’arrondit.', 'Hyperextension en haut.'], modele3d: 'banc-lombaires',
  },
  {
    id: 'banc-ghd', nomFr: 'Banc à ischios (GHD)', nomEn: 'Glute ham bench', autresReferences: ['MG-A96'], zone: 'bancs', type: 'corps', statut: 'a_verifier', charges: { mode: 'corps', pas: 1.25, max: 50 },
    alias: ['ghd', 'glute ham raise', 'banc ischios'],
    muscles: m(['ischios'], ['fessiers', 'mollets']), reglages: ['Repose-pieds'],
    consignes: ['Chevilles bloquées, genoux juste derrière le coussin.', 'Corps droit des genoux à la tête.', 'Descends le plus lentement possible.', 'Remonte avec les ischios.'],
    erreurs: ['Plier aux hanches.', 'Se laisser tomber.'], modele3d: 'banc-ghd',
  },
  {
    id: 'banc-abdos', autresReferences: ['MG-A77'], nomFr: 'Banc à abdominaux', nomEn: 'Ab bench', zone: 'bancs', type: 'corps', statut: 'confirme', charges: { mode: 'corps', pas: 1.25, max: 40 },
    alias: ['ab bench', 'sit up bench', 'banc abdos', 'planche à abdos'], muscles: m(['abdominaux'], ['obliques']), reglages: ['Inclinaison', 'Boudins'],
    consignes: ['Bloque les pieds sous les boudins.', 'Enroule le buste, sans tirer sur la nuque.', 'Redescends sans te poser complètement.'],
    erreurs: ['Tirer sur la nuque.', 'Se lancer avec les bras.'], modele3d: 'banc-abdos',
  },

  // ——— Poids libres ———
  {
    id: 'halteres', nomFr: 'Haltères', nomEn: 'Dumbbells', zone: 'libres', type: 'libre', statut: 'confirme',
    charges: { mode: 'liste', valeurs: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50] },
    alias: ['dumbbell', 'dumbbells', 'haltere', 'rack à haltères'], muscles: m(['biceps', 'epaules_cote', 'pectoraux'], ['triceps', 'avant_bras']), reglages: [],
    consignes: ['Note la charge d’un seul haltère.', 'Ramasse-les dos droit.', 'Repose-les sur le rack, au bon poids.'],
    erreurs: ['Lâcher les haltères au sol.', 'Compter le total des deux.'], modele3d: 'halteres',
  },
  {
    id: 'barre-olympique', nomFr: 'Barre olympique', nomEn: 'Olympic barbell', zone: 'libres', type: 'libre', statut: 'confirme', charges: disques(20),
    alias: ['barbell', 'barre', 'barre longue', 'barre 20 kg'], muscles: m(['ischios', 'fessiers', 'lombaires'], ['trapezes', 'avant_bras']), reglages: [],
    consignes: ['Charge le même poids de chaque côté.', 'Mets toujours les bagues.', 'Garde la barre près du corps.', 'Retire les disques en alternant les côtés.'],
    erreurs: ['Oublier le poids de la barre.', 'Dos rond en la ramassant.'], modele3d: 'barre-olympique',
  },
  {
    id: 'barre-ez', nomFr: 'Barre EZ', nomEn: 'EZ bar', zone: 'libres', type: 'libre', statut: 'a_verifier', charges: disques(null, 2.5, 100),
    alias: ['ez bar', 'curl bar', 'barre coudée', 'barre zig zag'], muscles: m(['biceps', 'triceps'], ['avant_bras']), reglages: [],
    consignes: ['Prends les parties inclinées : les poignets forcent moins.', 'Coudes fixes le long du corps.', 'Mets des bagues.'],
    erreurs: ['Se balancer.', 'Oublier le poids de la barre.'], modele3d: 'barre-ez',
  },
  {
    id: 'kettlebells', nomFr: 'Kettlebells', nomEn: 'Kettlebells', zone: 'libres', type: 'libre', statut: 'a_verifier', charges: { mode: 'liste', valeurs: [4, 6, 8, 10, 12, 16, 20, 24, 28, 32] },
    alias: ['kettlebell', 'kb', 'girya'], muscles: m(['fessiers', 'ischios'], ['lombaires', 'quadriceps', 'epaules_avant']), reglages: [],
    consignes: ['Dégage l’espace devant et derrière toi.', 'Le mouvement vient des hanches.', 'Dos droit du début à la fin.'],
    erreurs: ['Monter la charge avec les bras.', 'Arrondir le dos.'], modele3d: 'kettlebells',
  },
  {
    id: 'disques', nomFr: 'Disques', nomEn: 'Weight plates', zone: 'libres', type: 'libre', statut: 'a_verifier', charges: { mode: 'liste', valeurs: [1.25, 2.5, 5, 10, 15, 20, 25] },
    alias: ['weight plate', 'plate', 'poids', 'galettes'], muscles: m(['abdominaux', 'epaules_avant'], ['obliques']), reglages: [],
    consignes: ['Tiens le disque à deux mains.', 'Choisis un poids que tu maîtrises bras tendus.', 'Range-le après la série.'],
    erreurs: ['Prendre trop lourd.', 'Laisser les disques au sol.'], modele3d: 'disques',
  },

  // ——— Poids du corps ———
  {
    id: 'barre-traction', nomFr: 'Barre de traction', nomEn: 'Pull-up bar', zone: 'corps', type: 'corps', statut: 'a_verifier', charges: { mode: 'corps', pas: 2.5, max: 80 },
    alias: ['pull up bar', 'chin up bar', 'barre fixe', 'tractions'], muscles: m(['dorsaux'], ['biceps', 'milieu_dos', 'avant_bras']), reglages: [],
    consignes: ['Pars bras tendus, épaules engagées.', 'Tire les coudes vers le bas.', 'Menton au-dessus de la barre.', 'Redescends lentement.'],
    erreurs: ['Se balancer.', 'Demi-amplitude.'], modele3d: 'barre-traction',
  },
  {
    id: 'barres-dips', nomFr: 'Barres à dips', nomEn: 'Dip bars', zone: 'corps', type: 'corps', statut: 'a_verifier', charges: { mode: 'corps', pas: 2.5, max: 80 },
    alias: ['dips', 'dip station', 'barres parallèles'], muscles: m(['triceps', 'pectoraux'], ['epaules_avant']), reglages: [],
    consignes: ['Épaules basses, loin des oreilles.', 'Descends jusqu’à 90° aux coudes.', 'Penche-toi en avant pour les pectoraux.', 'Remonte sans à-coup.'],
    erreurs: ['Descendre trop bas.', 'Hausser les épaules.'], modele3d: 'barres-dips',
  },
  {
    id: 'chaise-romaine', autresReferences: ['MG-A63C'], nomFr: 'Chaise romaine', nomEn: 'Captain’s chair', zone: 'corps', type: 'corps', statut: 'a_verifier', charges: { mode: 'corps', pas: 1.25, max: 30 },
    alias: ['captains chair', 'vertical knee raise', 'relevé de jambes', 'power tower'], muscles: m(['abdominaux'], ['obliques', 'quadriceps']), reglages: [],
    consignes: ['Avant-bras sur les appuis, dos plaqué.', 'Monte les genoux en enroulant le bassin.', 'Redescends sans élan.'],
    erreurs: ['Balancer les jambes.', 'Monter sans enrouler le bassin.'], modele3d: 'chaise-romaine',
  },
  {
    id: 'tapis-sol', nomFr: 'Tapis de sol', nomEn: 'Exercise mat', zone: 'corps', type: 'corps', statut: 'confirme', charges: { mode: 'corps', pas: 1.25, max: 60 },
    alias: ['mat', 'sol', 'gainage', 'tapis étirements'], muscles: m(['abdominaux'], ['obliques', 'pectoraux']), reglages: [],
    consignes: ['Pose le tapis loin du passage.', 'Garde le bas du dos contrôlé.', 'Respire pendant l’effort.'],
    erreurs: ['Creuser le bas du dos.', 'Bloquer la respiration.'], modele3d: 'tapis-sol',
  },

  // ——— Cardio ———
  {
    id: 'tapis-course', nomFr: 'Tapis de course', nomEn: 'Treadmill', zone: 'cardio', type: 'cardio', statut: 'confirme', charges: { mode: 'aucune' },
    alias: ['treadmill', 'course', 'marche', 'tapis'], muscles: m(['quadriceps', 'mollets'], ['ischios', 'fessiers']), reglages: ['Vitesse', 'Pente'],
    consignes: ['Attache la clé de sécurité.', 'Commence par 3 à 5 min de marche.', 'Regarde devant toi.', 'Ralentis avant de descendre.'],
    erreurs: ['Se tenir aux barres.', 'Sauter du tapis en marche.'], modele3d: 'tapis-course',
  },
  {
    id: 'velo-droit', nomFr: 'Vélo droit', nomEn: 'Upright bike', zone: 'cardio', type: 'cardio', statut: 'confirme', charges: { mode: 'aucune' },
    alias: ['upright bike', 'vélo classique', 'vélo'], muscles: m(['quadriceps'], ['mollets', 'fessiers', 'ischios']), reglages: ['Selle', 'Résistance'],
    consignes: ['Selle à hauteur de hanche.', 'Genou légèrement plié en bas.', 'Pédale rond, sans à-coups.'],
    erreurs: ['Selle trop basse.', 'S’appuyer lourdement sur le guidon.'], modele3d: 'velo-droit',
  },
  {
    id: 'velo-semi-allonge', nomFr: 'Vélo semi-allongé', nomEn: 'Recumbent bike', zone: 'cardio', type: 'cardio', statut: 'confirme', charges: { mode: 'aucune' },
    alias: ['recumbent bike', 'vélo assis', 'vélo couché'], muscles: m(['quadriceps'], ['fessiers', 'ischios', 'mollets']), reglages: ['Siège', 'Résistance'],
    consignes: ['Avance le siège : genou un peu plié jambe tendue.', 'Dos contre le dossier.', 'Garde un rythme régulier.'],
    erreurs: ['Siège trop loin.', 'Résistance trop forte dès le départ.'], modele3d: 'velo-semi-allonge',
  },
  {
    id: 'elliptique', nomFr: 'Vélo elliptique', nomEn: 'Elliptical', zone: 'cardio', type: 'cardio', statut: 'confirme', charges: { mode: 'aucune' },
    alias: ['elliptical', 'cross trainer', 'crosstrainer'], muscles: m(['quadriceps', 'fessiers'], ['ischios', 'dorsaux', 'pectoraux']), reglages: ['Résistance', 'Pente'],
    consignes: ['Pieds à plat sur les pédales.', 'Pousse et tire avec les bras.', 'Buste droit.'],
    erreurs: ['Se pencher sur la console.', 'Rester sur la pointe des pieds.'], modele3d: 'elliptique',
  },
  {
    id: 'rameur', nomFr: 'Rameur', nomEn: 'Rowing machine', zone: 'cardio', type: 'cardio', statut: 'a_verifier', charges: { mode: 'aucune' },
    alias: ['rower', 'rowing', 'ergometer', 'aviron'], muscles: m(['milieu_dos', 'quadriceps'], ['dorsaux', 'fessiers', 'biceps']), reglages: ['Résistance', 'Cale-pieds'],
    consignes: ['Pousse d’abord avec les jambes.', 'Puis bascule le buste, puis tire les bras.', 'Reviens dans l’ordre inverse.', 'Dos droit.'],
    erreurs: ['Tirer avec les bras en premier.', 'Arrondir le dos.'], modele3d: 'rameur',
  },
  {
    id: 'escalier', nomFr: 'Escalier', nomEn: 'Stair climber', zone: 'cardio', type: 'cardio', statut: 'confirme', charges: { mode: 'aucune' },
    alias: ['stairmaster', 'stair climber', 'climbmill', 'marches'], muscles: m(['fessiers', 'quadriceps'], ['mollets', 'ischios']), reglages: ['Vitesse'],
    consignes: ['Monte en te tenant aux rampes.', 'Pose tout le pied sur la marche.', 'Buste droit, mains légères.', 'Arrête la machine avant de descendre.'],
    erreurs: ['Porter son poids sur les bras.', 'Marcher sur la pointe des pieds.'], modele3d: 'escalier',
  },
]
