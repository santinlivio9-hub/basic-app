# Muscles travaillés : d'où viennent les couleurs

Les trois niveaux (fort, moyen, léger) sont des **estimations**, pas des mesures. Ils s'appuient sur :

1. **L'anatomie fonctionnelle** : l'action de chaque chef et l'articulation qu'il croise. Exemples : le chef long du triceps passe derrière l'épaule, il s'étire et travaille davantage bras levé ; les jumeaux croisent le genou, donc le soléaire domine genou plié ; le chef long du biceps est étiré bras en arrière.
2. **Les tendances admises en électromyographie de surface** : le haut des pectoraux ressort davantage banc incliné, le droit fémoral ressort davantage sur l'extension de jambes que sur le squat, le brachio-radial sur la prise marteau.

L'activité réelle dépend de la charge, de l'amplitude, de la prise et de la personne. Un muscle gris n'est pas forcément au repos.

Données : `src/catalogue/chefs.ts`. Règle générale : muscle principal = 3, secondaire = 2, puis nuances par exercice. Un test vérifie qu'elles ne contredisent pas la fiche.

Dessin : le mannequin et la carte face et dos sont originaux, construits par calcul (`src/scene3d/mannequin/`). Seuls les muscles superficiels sont montrés. Le vaste intermédiaire et le semi-membraneux, profonds, ne le sont pas.
