# Sources de la nutrition

Consultées le 22/12/2026.

## Aliments

- **336 aliments : table Ciqual 2020**, Anses, Licence Ouverte. Fichier officiel en anglais déposé sur [Zenodo](https://zenodo.org/records/4770202), présenté sur [data.gouv.fr](https://www.data.gouv.fr/datasets/). L'identifiant d'un aliment est son code Ciqual ; les noms français sont courts et rédigés pour l'appli. Quand la table ne donne pas l'énergie, elle est calculée avec les facteurs du règlement UE 1169/2011 (4, 4 et 9 kcal/g, fibres 2, alcool 7).
- **Estimations de la discussion** : un aliment absent du catalogue, estimé par l'IA ou par l'appli Claude de la personne, porte « ≈ » et doit être validé avant d'être noté. Il n'entre jamais dans le catalogue.
- Énergie : valeur « règlement UE 1169/2011 ». Quand la table ne la donne pas, elle est recalculée avec les facteurs du même règlement : protéines et glucides 4, lipides 9, fibres 2, alcool 7, polyols 2,4, acides organiques 3 kcal/g.
- **Whey, skyr nature, galette de riz complet** ne sont pas dans Ciqual : médiane des étiquettes de produits vendus en France sur [Open Food Facts](https://fr.openfoodfacts.org) (licence ODbL). Marqués `aVerifier` et signalés dans l'appli.
- Portions (« 1 bol », « 1 pavé ») : ordres de grandeur ménagers choisis pour l'appli, modifiables à chaque saisie.

## Formules

| Quoi | Formule | Référence |
|---|---|---|
| Métabolisme de base | 10 × kg + 6,25 × cm − 5 × âge + 5 (homme) ou − 161 (femme) | Mifflin et St Jeor, 1990 |
| Avec la masse grasse | 370 + 21,6 × masse maigre | Katch et McArdle |
| Dépense | × 1,2 à 1,9 selon l'activité, sport compris | Facteurs d'usage courant associés à ces formules |
| Masse grasse au ruban | Tours de cou, de ventre (et de hanches), taille | Hodgdon et Beckett, 1984 (marine américaine) |
| 1 kg de poids | 7 700 kcal | Approximation usuelle (Wishnofsky, 1958) |
| Protéines | 1,8 g/kg, 2,2 en sèche | Dans la plage 1,4 à 2 g/kg de la Société internationale de nutrition du sport (2017), un peu plus en déficit |
| Lipides | 25 % de l'énergie, 0,8 g/kg au moins | Choix de l'appli |

Écarts choisis pour l'appli : sèche −10 ou −20 %, prise de masse +7 ou +14 %.

## Recalage sur le poids réel

Dépense observée = apport moyen noté − pente du poids (moindres carrés, 28 jours) × 7 700. Demande 4 pesées sur 14 jours et 10 jours notés ; un jour noté à moins de la moitié du métabolisme de base est ignoré. L'écart à la formule est borné à 25 %.
