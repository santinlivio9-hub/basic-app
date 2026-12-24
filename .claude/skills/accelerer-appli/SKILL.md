---
name: accelerer-appli
description: À utiliser quand une appli web est lente à s'ouvrir, à changer d'écran ou à afficher de la 3D, quand il demande de réduire les temps de chargement, quand un écran saccade ou chauffe le téléphone, ou quand les fichiers JavaScript grossissent.
---

# Accélérer une appli

**Mesurer, corriger le plus gros poste, remesurer pareil.** Donner à la fin un tableau avant/après, avec les conditions de mesure.

## Mesurer

- Processeur ralenti 4 fois dans Chromium, même machine, même parcours, avant et après.
- Séparer : téléchargement, exécution du code, préparation des données, premier affichage.
- Poids : lire les tailles données par la construction. Chercher la bibliothèque chargée pour une seule fonction.
- Sans carte graphique, les temps 3D sont pessimistes : comparer entre eux, ne pas les annoncer comme ceux d'un téléphone. Pour isoler le code, remesurer avec `drawElements` et `drawArrays` neutralisés, sur les deux versions.

Dans Rato Track : `npm run build`, `npm run apercu`, puis `npm run chrono` (`npm run chrono -- profil` montre les fonctions les plus longues).

## Leviers, du plus rentable au moins rentable

1. **Ne pas refaire.** Garder en mémoire ce qui vient de servir (moteur 3D, dernières scènes, personnage habillé) et le libérer après un délai.
2. **Ne pas charger.** Code séparé par écran, à la demande. Retirer une surcouche si on n'en utilise qu'un dixième.
3. **Précharger au bon moment** : le code de l'écran probable, une fois la page posée. Jamais au démarrage.
4. **Montrer tout de suite** une image au même cadrage, puis la remplacer sans saut.
5. **Découper le travail long** en tranches de moins de 50 ms pour que le doigt réponde toujours.
6. **Alléger les données** : formats binaires compressés, WebP, polices réduites aux caractères utiles.
7. **Préparer les shaders** (`compileAsync`) avant de montrer la scène, et partager les matières entre objets. `compileAsync` ne suffit pas : le pilote finit au premier dessin. Dessiner l'objet une fois hors de vue, puis l'échanger d'un coup avec celui qui est affiché.
8. **Baisser la définition** seulement si l'image ralentit.

## 3D sur téléphone

- Un seul moteur WebGL pour toute l'appli : Safari en refuse vite plusieurs.
- Dessiner seulement si quelque chose bouge, et couper quand la page est cachée.
- Libérer géométries, matières et textures ; prévoir l'image de secours si WebGL échoue.
- Le budget en triangles et en appels de dessin est un test, pas une intention.

## À ne pas échanger contre de la vitesse

Le hors-ligne, l'accessibilité, les données de la personne et la qualité visible au repos.
