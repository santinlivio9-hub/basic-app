# FONTE : règles du projet

Appli de suivi de musculation, PWA iPhone, en français, hors ligne. Le plan est dans `PLAN.md`.

## Commandes
- `npm run dev` : développement
- `npm run verifier` : types, lint et tests unitaires
- `npm run build` : build de production
- `npm run e2e` : tests Playwright en 390 × 844 (sur le build)
- `npm run captures` : captures de tous les écrans, clair et sombre, dans `captures/` (ignoré par git)
- `npm run vignettes` : régénère les vignettes WebP depuis les modèles 3D. À relancer après toute modification de `src/scene3d/` (un test le vérifie)
- `npm run captures3d` : face, profil et trois quarts de chaque machine 3D, départ et arrivée, dans `captures/3d/`

## Publication
- Toujours par `npm run publier` : il vérifie, construit, teste, puis pousse seulement si tout passe.
- Push sur `main` autorisé à chaque étape terminée, uniquement si `verifier`, `build` et `e2e` passent.
- Jamais de force push.
- Dépôt public : jamais d'export Hevy, de sauvegarde, de photo, de nom de club ou d'autre donnée personnelle. Les exemples de test sont inventés.

## Stack
React, TypeScript strict, Vite, Tailwind CSS 4, Dexie (IndexedDB), React Router en `HashRouter`, Three.js avec React Three Fiber. Pas de serveur, pas de compte.

## Conventions
- Code, noms de fichiers et textes en français, sans accents dans les identifiants.
- `src/domaine/` : fonctions pures, sans React ni base. Toute règle de calcul est là, avec son test.
- `src/catalogue/` : données des machines et exercices. `src/db/` : seul endroit qui écrit dans Dexie.
- Le schéma Dexie ne se modifie jamais en place : on ajoute une `version(n)` avec sa migration et son test.
- Une charge = `{ exact, etiquette }`. On calcule avec `exact`, on affiche `etiquette`.
- Un temps = un horodatage. Jamais de compteur incrémenté.
- Un bouton visible fonctionne. Pas de bouton « bientôt ».

## Catalogue
- `statut` : `confirme` (cité par Basic-Fit) ou `a_verifier`. Ne jamais inventer une référence, un pas de charge ou une présence en club. Toute source va dans `docs/machines-sources.md`.
- Une machine n'est pas un exercice : l'historique est par exercice.

## Interface
- Un seul accent, le laiton. Couleurs uniquement par les variables de `src/styles.css`.
- Zones tactiles de 48 px minimum, action principale en bas de l'écran, contraste AA.
- Pas d'information donnée par la couleur seule. Pas d'emoji, de dégradé ou de flou décoratif.
- Animations de 150 à 250 ms, coupées si « réduire les animations » est actif.
- Aucun logo ni habillage de marque. Mention d'indépendance dans « À propos ».

## Règles 3D
- Mètres, Y vers le haut, utilisateur tourné vers +Z, sol à Y = 0.
- Géométrie uniquement par le kit (`src/scene3d/kit/`). Une machine = des paramètres et une fonction de pose.
- Un seul canvas actif, chargé à la demande, détruit en quittant la fiche. Jamais de 3D au démarrage ni dans la saisie.
- Moins de 40 000 triangles et 60 appels de dessin par scène.
- Contacts des mains et des pieds calculés (cinématique inverse) et testés à moins de 1 cm.
- Longueur de câble constante pendant le mouvement, testée.
- Budget compté sur la géométrie de la scène ; l'ombre la redessine une seconde fois.
- Les listes n'affichent que des images WebP.
