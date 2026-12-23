---
name: appli-pwa
description: À utiliser pour créer ou faire évoluer une appli web installable sur iPhone - carnet, suivi, outil perso, appli hors ligne, sauvegarde automatique, mise à jour qui n'arrive pas, icône d'écran d'accueil, données à ne pas perdre - même s'il dit seulement « fais-moi une appli ».
---

# Appli installable, hors ligne, sur iPhone

**Le téléphone est la source, le serveur une copie.** L'appli s'ouvre, enregistre et relit sans réseau ni compte. Le reste s'ajoute après.

## Base qui marche

React, TypeScript strict, Vite, Tailwind, Dexie (IndexedDB), `vite-plugin-pwa`, routes en `#/` (GitHub Pages ne sait pas rediriger). Gratuit, sans serveur.

```
src/domaine/     calculs purs, tous testés, sans React ni base
src/db/          seul endroit qui écrit
src/catalogue/   données fixes, avec leur source
src/ecrans/      un dossier par onglet
src/ui/          composants et icônes communs
```

## Ordre de travail

1. Une tranche qui sert vraiment (créer, enregistrer, relire) mise en ligne le premier jour.
2. Les calculs, avec leurs tests et leurs sources.
3. Le style, d'un bloc, par variables CSS (skill `liquid-glass`).
4. Sauvegardes, puis compte facultatif (skill `admin-supabase`).

Chaque étape finit par une mise en ligne (skill `mettre-en-ligne`).

## Ce qui fait perdre des données

- **Schéma** : ne jamais modifier une version de base publiée, en ajouter une avec sa migration et son test.
- **Identifiants techniques** (nom de la base, clés `localStorage`, format de sauvegarde) : figés même si l'appli change de nom.
- **Temps** : garder un horodatage et recalculer. Un compteur s'arrête quand iOS met l'appli en veille.
- **Passé** : copier dans la saisie les valeurs utilisées ce jour-là.
- **Sauvegarde automatique** : à l'ouverture du jour, après un changement, en quittant l'appli ; quelques jours et quelques semaines gardés, et une copie avant toute restauration. Supprimer l'appli efface tout : le dire à l'écran.
- **Suppression** : bouton « Annuler » plutôt qu'une question à chaque fois.

## Particularités de l'iPhone

| Sujet | À faire |
|---|---|
| Encoche, barre du bas | `viewport-fit=cover` et `env(safe-area-inset-*)` |
| Zoom à la saisie | champs en 16 px au moins |
| Mise à jour | service worker, bandeau « nouvelle version » que la personne accepte, jamais pendant une saisie ; version et commit visibles dans les réglages |
| Deux applis sur un site (admin) | un manifeste chacune, avec `id`, `scope` et `start_url` propres, sinon l'icône ouvre la mauvaise |
| Son, vibration | seulement après un appui ; ne pas compter sur la vibration |

## Honnêteté de l'interface

Un bouton visible fonctionne. Une donnée incertaine porte « à vérifier ». Jamais « À jour » sans échange réussi. Aucune valeur inventée : une source, ou rien.

Dans Rato Track, les règles détaillées sont dans `CLAUDE.md` et le plan dans `PLAN.md`.
