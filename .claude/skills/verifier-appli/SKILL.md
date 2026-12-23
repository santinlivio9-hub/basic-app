---
name: verifier-appli
description: À utiliser avant de dire qu'une appli ou un site est fini, corrigé ou à jour, et quand il demande « vérifie ton travail », « règle les bugs visuels », « tout est cohérent ? » ou après un changement touchant plusieurs écrans.
---

# Vérifier une appli

**Une phrase « c'est bon » repose sur une sortie lue après la dernière modification.** Un test vert prouve ce qu'il teste, pas que l'écran est beau : il faut les deux.

## Dans l'ordre

1. **Reproduire** le défaut signalé et en garder l'image « avant ». S'il ne se reproduit pas, le dire.
2. **Corriger la cause**, puis chercher le même défaut ailleurs : un défaut trouvé sur un habit, un écran ou un thème existe souvent sur ses voisins.
3. **Tests** : types, lint, tests unitaires, puis navigateur **sur la version construite**. Un défaut corrigé gagne un test quand il est mesurable.
4. **Regarder** les écrans touchés : clair et sombre, 390 × 844, texte long, liste vide, hors ligne, animations réduites. Assembler les captures en planche pour comparer d'un coup d'œil, puis zoomer sur ce qui paraît douteux.
5. **Essayer en vrai** : appuyer sur chaque bouton ajouté. Un bouton visible fonctionne.
6. **Dire** ce qui est vérifié, comment, et ce qui ne l'est pas. Chromium n'est pas Safari : flou, clavier, encoche et installation restent à valider sur un vrai iPhone.

## Dans Rato Track

| But | Commande |
|---|---|
| Types, lint, tests | `npm run verifier` |
| Navigateur | `npm run build`, puis `npm run e2e` |
| Tous les écrans | `npm run apercu` dans un autre terminal, puis `npm run captures -- filtre` |
| Mascottes et machines | `npm run planche -- sortie.jpg demandes.json` (format en tête de `scripts/planche.mjs`) |

Un test d'« empreinte » en échec veut dire qu'une image générée est périmée : relancer la commande qu'il nomme, ne pas toucher au test.

## Erreurs à ne pas refaire

- Tester l'ancienne construction : refaire `build` avant `e2e`.
- Modifier des fichiers pendant une vérification longue : son résultat ne vaut plus rien.
- Désactiver ou assouplir un test pour qu'il passe.
- Vérifier un seul cas favorable (la tenue par défaut, le thème sombre).
