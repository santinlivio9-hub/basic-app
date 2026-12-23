---
name: mettre-en-ligne
description: À utiliser pour publier une appli ou un site sur GitHub Pages, pousser sur main, envoyer le lien, savoir si le site est à jour, comprendre une action GitHub rouge ou une ancienne version qui reste affichée. À charger à la fin de chaque étape terminée de Rato Track.
---

# Mettre en ligne et envoyer le lien

**« En ligne » veut dire : la nouvelle version a été lue sur le vrai site.** Pousser ne suffit pas, une action verte non plus.

## Rato Track

1. Relire ce qui part : `git status` et `git diff --stat`. Dépôt public : pas d'export, de sauvegarde, de photo, de nom de club, d'e-mail ni de clé secrète.
2. Commit clair, en français, un par étape.
3. `npm run mettre-en-ligne` (8 à 10 min) : vérifications, construction, tests navigateur, push, attente de l'action, lecture de la version sur le site. **Ne rien modifier avant la ligne « OK : git push origin HEAD:main ».**
4. Envoyer le message seulement si la sortie finit par `EN LIGNE : Version du …`. Si l'étape était coupée après le push : `npm run mettre-en-ligne -- --verifier`.

Message de fin, toujours avec **les deux liens**, même si l'administration n'a pas changé :

```
En ligne, version du <date, heure · commit>.
- ce qui change (3 à 5 lignes)
- vérifié : …
- à valider sur ton iPhone : …
Appli : <lien>
Admin : <lien>/admin/
```

## Si ça bloque

| Signe | Faire |
|---|---|
| « Rien n'est publié » | lire l'échec, corriger la cause, relancer en entier |
| Action rouge mais tests verts ici | lire le journal ; relancer les tâches échouées seulement si la panne vient de GitHub |
| Action verte, ancienne version | attendre 1 à 2 min (cache), puis vérifier le commit déployé |
| Ancienne version sur le téléphone | fermer et rouvrir l'appli, puis accepter le bandeau |
| Push refusé | `git fetch`, fusionner, revérifier. Jamais de force |

## Nouveau dépôt

- Vite : `base` = `/<nom-du-dépôt>/`, lu dans une variable pour survivre à un renommage.
- Action : installer, vérifier, construire, tester, puis `upload-pages-artifact` et `deploy-pages`, avec les droits `pages: write` et `id-token: write`. Modèle : `.github/workflows/` de Rato Track.
- Réglages du dépôt, Pages, source « GitHub Actions » : une seule fois, par son propriétaire.
- Afficher la date de construction et le commit dans les réglages de l'appli : sans cela, personne ne sait quelle version tourne.

Pousser sur `main` demande un accord donné pour ce projet. Rato Track l'a, si tout est vert ; un nouveau projet, non.
