---
name: liquid-glass
description: À utiliser pour donner à une appli ou une page web le style Liquid Glass d'iOS - boutons en verre, barre d'onglets flottante avec loupe, cartes en relief, vraies images à la place des icônes - ou quand il trouve un écran « trop IA » ou demande « comme Hevy », « style iPhone », « notre design » ou le style Braise de Rato Track.
---

# Liquid Glass

Le verre se voit par **ses bords**, pas par sa transparence : une arête vive en haut à gauche, un retour de lumière en bas à droite, un contour fin, une ombre dessous. Feuille prête à copier : [verre.css](verre.css), exemple complet : [exemple.html](exemple.html).

## Trois niveaux, jamais plus

| Niveau | Classe | Flou |
|---|---|---|
| Page et cartes | `.carte` | non |
| Ce qu'on touche | `.touche`, `.touche-accent` | non |
| Ce qui flotte sur la page (barre, bandeau) | `.verre` | oui, lui seul |

Flouter partout rend tout laiteux et ralentit l'iPhone. Du verre sur du verre devient illisible.

## Règles

- Boutons en pilule, 48 px au moins, action principale en bas. Sous le doigt : réponse en 60 ms, le bouton gonfle un peu et s'éclaire, retour en ressort.
- Une seule carte vedette par écran.
- Écran dense (séance, saisie) : boutons dessinés à 40 ou 44 px, zone tactile étendue à 48 px, une seule couleur pleine (l'action principale), les autres en texte coloré sur leur propre ton à 15 %. Une couleur par rôle : valeur 1, valeur 2, fait, en attente.
- Une couleur par univers de l'appli, posée par une variable `--accent` sur le conteneur. Texte sombre sur les aplats d'accent clairs.
- **De vraies images, pas des icônes.** Une ligne montre la chose dont elle parle (photo, vignette, personnage), sinon elle reste en texte seul. Une pastille teintée avec un pictogramme fin devant chaque ligne fait « trop IA » : Livio l'a refusée. Mettre en avant une ou deux grandes cartes avec leur image coupée par le bord, puis une liste de texte.
- Icônes réservées aux boutons, aux onglets et aux états : formes pleines pour les objets, trait épais pour les gestes (plus, retour, fermer). Jamais d'emoji. La couleur ne porte jamais seule une information.
- Contraste AA mesuré sur le fond réel, en clair **et** en sombre. Le mode clair demande ses propres arêtes et ombres, pas une inversion.
- `-webkit-backdrop-filter` en plus de `backdrop-filter`. Couper les animations avec `prefers-reduced-motion`.

## Barre d'onglets à loupe

Safari ne sait pas déformer ce qui est derrière un élément (`backdrop-filter: url()` est ignoré). La loupe montre donc une **copie agrandie des onglets**, découpée à sa forme, `aria-hidden`, au-dessus des vrais liens. Sa position est un petit ressort calculé en JavaScript : elle suit le doigt et s'ouvre là où on la lâche.

Dans Rato Track : `src/ui/BarreOnglets.tsx`, classes `.loupe*` de `src/styles.css`, contrastes testés par `src/ui/contrastes.test.ts`. Là-bas, prendre les classes et couleurs existantes, pas `verre.css`.

## Contrôle

Regarder sur un fond clair, un fond sombre et une photo. Si les boutons ne se distinguent plus sans leur texte, renforcer l'arête, pas l'opacité. Le rendu final se juge sur un vrai iPhone.
