---
name: mettre-en-ligne
description: À utiliser pour publier une appli ou un site sur GitHub Pages, pousser sur main, envoyer le lien, savoir si le site est à jour, mettre une version de test, comprendre une action GitHub rouge ou une ancienne version qui reste affichée. À charger à la fin de chaque étape terminée de Rato Track.
---

# Mettre en ligne et envoyer le lien

**« En ligne » veut dire : la nouvelle version a été lue sur le vrai site.** Pousser ne suffit pas, une action verte non plus.

## Rato Track : le test d'abord

Des gens utilisent Rato Track. Une mise à jour toutes les dix minutes les dérange : tout passe par **Rato Test**, et Livio décide.

1. Relire ce qui part : `git status` et `git diff --stat`. Dépôt public : pas d'export, de sauvegarde, de photo, de nom de club, d'e-mail ni de clé secrète.
2. Commit clair, en français, un par étape.
3. Quelque chose de visible a changé : le dire en tête de `src/ui/nouveautes.ts` (« Quoi de neuf »). Une entrée par version de Rato Track ; tant qu'elle n'est pas en ligne, on complète la même.
4. `npm run mettre-en-test` (environ 10 min). **Ne rien modifier avant la ligne « OK : git push -u origin HEAD ».**
5. Envoyer le message seulement si la sortie finit par `EN TEST : …`. Branche déjà poussée et vérifiée : `npm run mettre-en-test -- --pousse`.
6. Livio répond « oui » pour cette version : `npm run mettre-en-ligne -- --accord`. Sans réponse claire, ne pas le lancer. Un « oui » vaut pour ce qu'il a essayé, pas pour la suite.

Message de fin :

```
À essayer, version de test du <date, heure · commit>.
- ce qui change (3 à 5 lignes)
- vérifié : …
- à valider sur ton iPhone : …
Test : <lien>/admin/test/
Appli (inchangée) : <lien>
Admin : <lien>/admin/

Je mets cette version sur Rato Track ?
```

## Si ça bloque

| Signe | Faire |
|---|---|
| « Rien n'est poussé » | lire l'échec, corriger la cause, relancer en entier |
| Action rouge mais tests verts ici | lire le journal ; relancer les tâches échouées seulement si la panne vient de GitHub |
| Action verte, ancienne version | attendre 1 à 2 min (cache), puis vérifier le commit déployé |
| Ancienne version sur le téléphone | fermer et rouvrir l'appli, puis accepter le bandeau |
| « ARRÊT : … fichiers diffèrent » | la construction n'est plus reproductible : trouver la date ou le hasard ajouté. Ne pas contourner : tout le monde aurait une mise à jour |
| Push refusé | `git fetch`, fusionner, revérifier. Jamais de force |

## Nouveau dépôt

- Vite : `base` = `/<nom-du-dépôt>/`, lu dans une variable pour survivre à un renommage.
- Action : installer, vérifier, construire, tester, puis `upload-pages-artifact` et `deploy-pages`, avec les droits `pages: write` et `id-token: write`. Modèle : `.github/workflows/` de Rato Track.
- Réglages du dépôt, Pages, source « GitHub Actions » : une seule fois, par son propriétaire.
- Afficher la date et le commit du code dans les réglages de l'appli : sans cela, personne ne sait quelle version tourne.

- Dès que d'autres personnes utilisent l'appli : une version de test à part, avec son nom, son icône et son stockage. Modèle : `scripts/assembler.mjs` et `src/essai.ts`.

Pousser sur `main` demande un accord : pour Rato Track, un « oui » à chaque version.
