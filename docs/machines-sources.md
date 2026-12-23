# Sources du catalogue

Consultées le 22/12/2026. `confirme` veut dire « cité sur le site de Basic-Fit », pas « présent dans tous les clubs ».

## Citées par Basic-Fit

| Machine | Mot employé | Page |
|---|---|---|
| Développé assis convergent | Presse à pectoraux | [Musculation assistée](https://www.basic-fit.com/fr-fr/zones-dentrainement/musculation-assistee) |
| Développé épaules convergent | Développé épaules | idem |
| Tirage vertical | Tirage vertical | idem |
| Presse à cuisses | Presse jambes | idem |
| Extension de jambes | Extension des jambes | idem |
| Abdominaux | Machine à abdominaux | idem |
| Tirage horizontal assis | Seated row | [Guide to using gym machines](https://www.basic-fit.com/en-nl/blog/fitness-machines-101) |
| Leg curl allongé | Prone leg curl | [Accueil chaleureux](https://www.basic-fit.com/fr-fr/accueil-chaleureux) |
| Curl biceps | Curl biceps | idem. **Passe de `a_verifier` à `confirme`** |
| Poulie réglable | Poulie (Versa) | [Ensemble du corps](https://www.basic-fit.com/fr-fr/zones-dentrainement/ensemble-du-corps) |
| Haltères | Rack à haltères | idem |
| Presse à disques | Machines à charges libres (presse jambes) | [Level up your strength](https://www.basic-fit.com/fr-fr/zones-dentrainement/level-up-your-strength) |
| Cage à squat | Demi-racks avec plateforme | idem |
| Banc de développé couché | Banc plat avec des supports de barre | idem |
| Barre olympique | Haltères et barres | idem |
| Banc à lombaires | Banc à lombaires | [Abdos et étirements](https://www.basic-fit.com/fr-fr/zones-dentrainement/abdos-et-etirements) |
| Banc à abdominaux (ajout) | Banc à abdominaux | idem |
| Tapis, escalier, elliptique, vélo semi-allongé, vélo droit | Tapis de course, Escalier, Vélos elliptiques, Vélos semi-allongés, Vélo classique | [Cardio](https://www.basic-fit.com/fr-fr/zones-dentrainement/cardio) |

## Confirmées par le cahier des charges, page non retrouvée

Écarté pectoraux, adducteurs, tractions assistées : gardées en `confirme` comme demandé, mais je n'ai pas retrouvé la page Basic-Fit qui les cite.

## Marques

- « All Basic-Fit clubs are equiped with machines from the top brand Matrix » : [newest equipment](https://www.basic-fit.com/en-nl/newestequipment).
- La page espagnole cite aussi Technogym : [why Basic-Fit](https://www.basic-fit.com/en-es/why-basic-fit).

## Données Matrix Versa utilisées

| Donnée | Valeur | Source |
|---|---|---|
| Pile VS-S13, VS-S23, VS-S71 | 160 lb (72 kg) standard ou 230 lb (104 kg) lourde | fiches [VS-S13](https://cdn.shopify.com/s/files/1/0549/5000/2877/files/Versa_Converging_Chest_Press.pdf), [VS-S23](https://cdn.shopify.com/s/files/1/0549/5000/2877/files/Versa_Converging_Shoulder_Press.pdf), [VS-S71](https://cdn.shopify.com/s/files/1/0549/5000/2877/files/Versa_Leg_Extension.pdf) |
| Plaques | 10 lb (standard), 15 lb et 10 lb (lourde) | idem |
| Appoint | 5 lb (2,3 kg) | idem |
| VS-S13, encombrement | 139 × 135 × 167 cm | fiche VS-S13 |
| VS-S33, encombrement et réglage | 155 × 150 × 188 cm, boudins de cuisses réglables | page VS-S33 |
| VS-S70, encombrement et réglage | 232 × 102 × 167 cm, siège fixe, départ réglé sur le plateau | page VS-S70 |
| VS-S70, pile lourde | 415 lb (188 kg) par plaques de 25 lb, appoint de 5 lb. Les crans relevés en salle (107 et 113 kg) collent mieux à un pas de 15 lb : les crans par défaut suivent le relevé, à vérifier sur la pile | page VS-S70 |

Les modèles 3D de `src/scene3d/machines/` sont dessinés pour l'appli. Ils reprennent l'encombrement et le principe du mouvement publiés, pas les formes ni l'habillage du fabricant.
| VS-S23, encombrement | 171 × 144 × 204 cm | fiche VS-S23 |
| VS-S71, encombrement | 184 × 129 × 167 cm | fiche VS-S71 |

## Crans par défaut

Les charges relevées en salle (52, 59, 66, 73) tombent sur 115, 130, 145 et 160 lb, soit un pas de 15 lb. Les crans par défaut prolongent cette suite : 10, 25, 40 lb, etc. **C'est une déduction, pas une donnée fabricant** : tous ces crans restent `a_verifier`, et se corrigent machine par machine dans l'appli.

Marge en haut, choisie faute de relevé : 134 kg pour les machines guidées (pile lourde Versa : 104 kg), 229 kg pour la presse (pile lourde : 188 kg), 136 kg pour les poulies. Le dernier cran affiché peut donc ne pas exister sur la machine.

## Références Matrix équivalentes

Point de départ : la liste de machines d'un prototype fourni par l'auteur du projet. Chaque page ci-dessous a été ouverte le 22/12/2026 et existe (une référence inventée renvoie une erreur 404). Elles prouvent que **le modèle existe chez Matrix**, pas qu'il est présent dans un club : les machines ajoutées ainsi restent `a_verifier`. Les noms français, consignes et réglages sont les nôtres.

| Référence | Machine dans Rato Track | Page Matrix |
|---|---|---|
| G3-S10 | Développé assis convergent | [g3-s10-chest-press](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s10-chest-press) |
| G3-S12 | Écarté pectoraux / deltoïde postérieur | [g3-s12-pectoral-fly](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s12-pectoral-fly) |
| G3-S13 | Développé assis convergent | [g3-s13-converging-chest-press](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s13-converging-chest-press) |
| G3-S20 | Développé épaules convergent | [g3-s20-shoulder-press](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s20-shoulder-press) |
| G3-S21 | Élévation latérale assise | [g3-s21-lateral-raise](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s21-lateral-raise) |
| G3-S22 | Écarté pectoraux / deltoïde postérieur | [g3-s22-rear-delt-fly](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s22-rear-delt-fly) |
| G3-S23 | Développé épaules convergent | [g3-s23-converging-shoulder-press](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s23-converging-shoulder-press) |
| G3-S30 | Tirage vertical | [g3-s30-lat-pulldown](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s30-lat-pulldown) |
| G3-S31 | Tirage horizontal assis | [g3-s31-seated-row](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s31-seated-row) |
| G3-S33 | Tirage vertical | [g3-s33-diverging-lat-pulldown](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s33-diverging-lat-pulldown) |
| G3-S34 | Tirage horizontal assis | [g3-s34-diverging-seated-row](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s34-diverging-seated-row) |
| G3-S40 | Curl biceps | [g3-s40-arm-curl](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s40-arm-curl) |
| G3-S42 | Triceps assis | [g3-s42-triceps-press](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s42-triceps-press) |
| G3-S45 | Extension triceps au pupitre | [g3-s45-triceps-extension](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s45-triceps-extension) |
| G3-S51 | Abdominaux | [g3-s51-abdominal-crunch](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s51-abdominal-crunch) |
| G3-S52 | Extension lombaire | [g3-s52-back-extension](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s52-back-extension) |
| G3-S55 | Rotation du buste assise | [g3-s55-rotary-torso](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s55-rotary-torso) |
| G3-S60 | Tractions / dips assistés | [g3-s60-dip-chin-assist](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s60-dip-chin-assist) |
| G3-S70 | Presse à cuisses / mollets | [g3-s70-leg-press](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s70-leg-press) |
| G3-S71 | Extension de jambes | [g3-s71-leg-extension](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s71-leg-extension) |
| G3-S72 | Leg curl assis | [g3-s72-seated-leg-curl](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s72-seated-leg-curl) |
| G3-S73 | Leg curl allongé | [g3-s73-prone-leg-curl](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s73-prone-leg-curl) |
| G3-S74 | Adducteurs / abducteurs | [g3-s74-hip-adductor](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s74-hip-adductor) |
| G3-S75 | Adducteurs / abducteurs | [g3-s75-hip-abductor](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s75-hip-abductor) |
| G3-S76 | Multi-hanche debout | [g3-s76-rotary-hip](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s76-rotary-hip) |
| G3-S77 | Presse à mollets | [g3-s77-calf-press](https://us.matrixfitness.com/eng/strength/single-station/us-g3-s77-calf-press) |
| G7-S13 | Développé assis convergent | [g7-s13-converging-chest-press](https://us.matrixfitness.com/eng/strength/single-station/us-g7-s13-converging-chest-press) |
| G7-S21 | Élévation latérale assise | [g7-s21-lateral-raise](https://us.matrixfitness.com/eng/strength/single-station/us-g7-s21-lateral-raise) |
| G7-S22 | Écarté pectoraux / deltoïde postérieur | [g7-s22-pectoral-fly](https://us.matrixfitness.com/eng/strength/single-station/us-g7-s22-pectoral-fly) |
| G7-S23 | Développé épaules convergent | [g7-s23-converging-shoulder-press](https://us.matrixfitness.com/eng/strength/single-station/us-g7-s23-converging-shoulder-press) |
| G7-S33 | Tirage vertical | [g7-s33-diverging-lat-pulldown](https://us.matrixfitness.com/eng/strength/single-station/us-g7-s33-diverging-lat-pulldown) |
| G7-S34 | Tirage horizontal assis | [g7-s34-diverging-seated-row](https://us.matrixfitness.com/eng/strength/single-station/us-g7-s34-diverging-seated-row) |
| G7-S40 | Curl biceps | [g7-s40-independent-biceps-curl](https://us.matrixfitness.com/eng/strength/single-station/us-g7-s40-independent-biceps-curl) |
| G7-S42 | Triceps assis | [g7-s42-triceps-press](https://us.matrixfitness.com/eng/strength/single-station/us-g7-s42-triceps-press) |
| G7-S45 | Extension triceps au pupitre | [g7-s45-triceps-extension](https://us.matrixfitness.com/eng/strength/single-station/us-g7-s45-triceps-extension) |
| G7-S51 | Abdominaux | [g7-s51-abdominal-crunch](https://us.matrixfitness.com/eng/strength/single-station/us-g7-s51-abdominal-crunch) |
| G7-S52 | Extension lombaire | [g7-s52-back-extension](https://us.matrixfitness.com/eng/strength/single-station/us-g7-s52-back-extension) |
| G7-S55 | Rotation du buste assise | [g7-s55-rotary-torso](https://us.matrixfitness.com/eng/strength/single-station/us-g7-s55-rotary-torso) |
| G7-S70 | Presse à cuisses / mollets | [g7-s70-leg-press](https://us.matrixfitness.com/eng/strength/single-station/us-g7-s70-leg-press) |
| G7-S71 | Extension de jambes | [g7-s71-leg-extension](https://us.matrixfitness.com/eng/strength/single-station/us-g7-s71-leg-extension) |
| G7-S72 | Leg curl assis | [g7-s72-seated-leg-curl](https://us.matrixfitness.com/eng/strength/single-station/us-g7-s72-seated-leg-curl) |
| G7-S73 | Leg curl allongé | [g7-s73-prone-leg-curl](https://us.matrixfitness.com/eng/strength/single-station/us-g7-s73-prone-leg-curl) |
| G7-S74 | Adducteurs / abducteurs | [g7-s74-hip-adduction](https://us.matrixfitness.com/eng/strength/single-station/us-g7-s74-hip-adduction) |
| G7-S75 | Adducteurs / abducteurs | [g7-s75-hip-abduction](https://us.matrixfitness.com/eng/strength/single-station/us-g7-s75-hip-abduction) |
| G7-S77 | Presse à mollets | [g7-s77-calf-extension](https://us.matrixfitness.com/eng/strength/single-station/us-g7-s77-calf-extension) |
| G7-S78 | Fessiers | [g7-s78-glute](https://us.matrixfitness.com/eng/strength/single-station/us-g7-s78-glute) |
| G7-S79 | Hip thrust | [g7-s79-hip-thrust](https://us.matrixfitness.com/eng/strength/single-station/us-g7-s79-hip-thrust) |
| VS-S13 | Développé assis convergent | [vs-s13-converging-chest-press](https://us.matrixfitness.com/eng/strength/single-station/us-vs-s13-converging-chest-press) |
| VS-S131 | Développé assis convergent | [vs-s131-multi-press](https://us.matrixfitness.com/eng/strength/single-station/us-vs-s131-multi-press) |
| VS-S22 | Écarté pectoraux / deltoïde postérieur | [vs-s22-pectoral-fly-rear-delt](https://us.matrixfitness.com/eng/strength/single-station/us-vs-s22-pectoral-fly-rear-delt) |
| VS-S23 | Développé épaules convergent | [vs-s23-converging-shoulder-press](https://us.matrixfitness.com/eng/strength/single-station/us-vs-s23-converging-shoulder-press) |
| VS-S33 | Tirage vertical | [vs-s33-diverging-lat-pulldown](https://us.matrixfitness.com/eng/strength/single-station/us-vs-s33-diverging-lat-pulldown) |
| VS-S331 | Tirage vertical, Tirage horizontal assis | [vs-s331-lat-pulldown-seated-row](https://us.matrixfitness.com/eng/strength/single-station/us-vs-s331-lat-pulldown-seated-row) |
| VS-S34 | Tirage horizontal assis | [vs-s34-diverging-seated-row](https://us.matrixfitness.com/eng/strength/single-station/us-vs-s34-diverging-seated-row) |
| VS-S40 | Curl biceps | [vs-s40-biceps-curl](https://us.matrixfitness.com/eng/strength/single-station/us-vs-s40-biceps-curl) |
| VS-S401 | Curl biceps, Extension triceps au pupitre | [vs-s401-bicep-tricep](https://us.matrixfitness.com/eng/strength/single-station/us-vs-s401-bicep-tricep) |
| VS-S42 | Triceps assis | [vs-s42-triceps-press](https://us.matrixfitness.com/eng/strength/single-station/us-vs-s42-triceps-press) |
| VS-S52 | Extension lombaire | [vs-s52-back-extension](https://us.matrixfitness.com/eng/strength/single-station/us-vs-s52-back-extension) |
| VS-S53 | Abdominaux | [vs-s53-abdominal](https://us.matrixfitness.com/eng/strength/single-station/us-vs-s53-abdominal) |
| VS-S531 | Abdominaux, Extension lombaire | [vs-s531-abdominal-back-extension](https://us.matrixfitness.com/eng/strength/single-station/us-vs-s531-abdominal-back-extension) |
| VS-S601 | Tractions / dips assistés | [vs-s601-chin-dip-assist](https://us.matrixfitness.com/eng/strength/single-station/us-vs-s601-chin-dip-assist) |
| VS-S70 | Presse à cuisses / mollets | [vs-s70-leg-press-calf-press](https://us.matrixfitness.com/eng/strength/single-station/us-vs-s70-leg-press-calf-press) |
| VS-S71 | Extension de jambes | [vs-s71-leg-extension](https://us.matrixfitness.com/eng/strength/single-station/us-vs-s71-leg-extension) |
| VS-S711 | Extension de jambes, Leg curl assis | [vs-s711-leg-extension-seated-leg-curl](https://us.matrixfitness.com/eng/strength/single-station/us-vs-s711-leg-extension-seated-leg-curl) |
| VS-S72 | Leg curl assis | [vs-s72-seated-leg-curl](https://us.matrixfitness.com/eng/strength/single-station/us-vs-s72-seated-leg-curl) |
| VS-S74 | Adducteurs / abducteurs | [vs-s74-hip-abductor-adductor](https://us.matrixfitness.com/eng/strength/single-station/us-vs-s74-hip-abductor-adductor) |
| VS-S78 | Fessiers | [vs-s78-glute](https://us.matrixfitness.com/eng/strength/single-station/us-vs-s78-glute) |
| MG-PL12 | Développé iso-latéral | [mg-pl12-vertical-bench-press](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl12-vertical-bench-press) |
| MG-PL13 | Développé couché guidé | [mg-pl13-supine-bench-press](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl13-supine-bench-press) |
| MG-PL14 | Développé incliné à disques | [mg-pl14-incline-bench-press](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl14-incline-bench-press) |
| MG-PL15 | Développé décliné à disques | [mg-pl15-vertical-decline-bench-press](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl15-vertical-decline-bench-press) |
| MG-PL21 | Élévation latérale assise | [mg-pl21-seated-lateral-raise](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl21-seated-lateral-raise) |
| MG-PL22 | Écarté assis | [mg-pl22-decline-pec-fly](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl22-decline-pec-fly) |
| MG-PL23 | Développé épaules à disques | [mg-pl23-shoulder-press](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl23-shoulder-press) |
| MG-PL33 | Tirage vertical à disques | [mg-pl33-lat-pulldown](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl33-lat-pulldown) |
| MG-PL34 | Rowing iso-latéral | [mg-pl34-seated-row](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl34-seated-row) |
| MG-PL35 | Rowing en T | [mg-pl35-tbar-row](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl35-tbar-row) |
| MG-PL36 | Rowing iso-latéral | [mg-pl36-lever-row](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl36-lever-row) |
| MG-PL37 | Tirage haut à disques (high row) | [mg-pl37-high-row](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl37-high-row) |
| MG-PL38 | Rowing bas à disques (low row) | [mg-pl38-low-row](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl38-low-row) |
| MG-PL41 | Curl biceps surélevé à disques | [mg-pl41-elevated-biceps-curl](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl41-elevated-biceps-curl) |
| MG-PL62 | Smith machine | [mg-pl62-smith-machine](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl62-smith-machine) |
| MG-PL70 | Presse inclinée à disques | [mg-pl70-45-degree-leg-press](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl70-45-degree-leg-press) |
| MG-PL71 | Hack squat | [mg-pl71-hack-squat](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl71-hack-squat) |
| MG-PL72 | Leg curl à genoux | [mg-pl72-kneeling-leg-curl](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl72-kneeling-leg-curl) |
| MG-PL73 | Extension de jambes inclinée | [mg-pl73-reclining-leg-extension](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl73-reclining-leg-extension) |
| MG-PL75 | Multi-hanche | [mg-pl75-standing-hip-abductor](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl75-standing-hip-abductor) |
| MG-PL76 | Mollets debout | [mg-pl76-standing-calf](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl76-standing-calf) |
| MG-PL77 | Mollets assis | [mg-pl77-seated-calf](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl77-seated-calf) |
| MG-PL78 | Hip thrust | [mg-pl78-glute-trainer](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl78-glute-trainer) |
| MG-PL79 | Squat à levier | [mg-pl79-squat-lunge](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl79-squat-lunge) |
| MG-PL80 | Squat pendulaire | [mg-pl80-pendulum-squat](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl80-pendulum-squat) |
| MG-PL81 | Squat à la ceinture | [mg-pl81-belt-squat](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl81-belt-squat) |
| MG-PL82 | Hip thrust debout | [mg-pl82-standing-hip-thrust](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-pl82-standing-hip-thrust) |
| MG-405 | Extension de hanche inversée | [mg-405-reverse-back-extension](https://us.matrixfitness.com/eng/strength/plate-loaded/us-mg-405-reverse-back-extension) |
| G3-MS20 | Poulie réglable (vis-à-vis) | [g3-ms20-adjustable-cable-crossover](https://us.matrixfitness.com/eng/strength/multi-station/us-g3-ms20-adjustable-cable-crossover) |
| G3-MSFT3 | Poulie réglable (vis-à-vis) | [g3-msft3-functional-trainer](https://us.matrixfitness.com/eng/strength/multi-station/us-g3-msft3-functional-trainer) |
| G3-MS40P | Poulie haute, Poulie basse | [g3-ms40p-4-stack](https://us.matrixfitness.com/eng/strength/multi-station/us-g3-ms40p-4-stack) |
| VS-VFT | Poulie réglable (vis-à-vis) | [vs-vft-functional-trainer-30](https://us.matrixfitness.com/eng/strength/multi-station/us-vs-vft-functional-trainer-30) |
| MG-A96 | Banc à ischios (GHD) | [mg-a96-glute-ham-bench](https://us.matrixfitness.com/eng/strength/free-weights/us-mg-a96-glute-ham-bench) |
| MG-A62 | Pupitre à biceps | [mg-a62-preacher-curl](https://us.matrixfitness.com/eng/strength/free-weights/us-mg-a62-preacher-curl) |
| MG-A52 | Banc à lombaires | [mg-a52-back-extension-bench](https://us.matrixfitness.com/eng/strength/free-weights/us-mg-a52-back-extension-bench) |
| MG-A77 | Banc à abdominaux | [mg-a77-adjustable-ab-bench](https://us.matrixfitness.com/eng/strength/free-weights/us-mg-a77-adjustable-ab-bench) |
| MG-A63C | Chaise romaine | [mg-a63c-vkr-with-chin](https://us.matrixfitness.com/eng/strength/free-weights/us-mg-a63c-vkr-with-chin) |
| MG-A78 | Banc de développé couché | [mg-a78-olympic-flat-bench](https://us.matrixfitness.com/eng/strength/free-weights/us-mg-a78-olympic-flat-bench) |
| MG-MX690 | Cage à squat (demi-rack) | [mg-mx690-half-rack](https://us.matrixfitness.com/eng/strength/racks-and-platforms/us-mg-mx690-half-rack) |
