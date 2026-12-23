---
name: rato-mascottes
description: À utiliser pour tout ce qui touche aux personnages 3D Livio et Rato - nouvel habit, tenue, accessoire, coiffure, fond, pose, visage, image d'un personnage, habit qui se traverse ou se déforme, personnage mal posé sur une machine. Aussi quand il demande « mes personnages », « la garde-robe » ou « Rato » pour une autre appli.
---

# Livio et Rato en 3D

Deux personnages, un seul corps et une seule garde-robe. **Un habit est une donnée** (`src/mascotte/garderobe.ts`), jamais un cas particulier dans le code. Liste complète des habits, tenues, fonds, poses et visages : [garde-robe.md](garde-robe.md) (à refaire par `node .claude/skills/rato-mascottes/scripts/lister.mts` après un ajout).

## Où est quoi (`src/mascotte/`)

| Fichier | Rôle |
|---|---|
| `garderobe.ts` | rayons, articles, tenues prêtes |
| `forge/` | sculpture des pièces, donne `public/mascottes/*.bin` |
| `os.ts`, `lecture.ts` | squelette et poids de peau (`ROBES` : pièces longues) |
| `matieres.ts` | tissus et motifs dessinés au pixel |
| `ajuster.ts` | écarte ou rentre les pièces superposées |
| `poses.ts` | poses, visages, humeurs |
| `Fond.tsx` | décors, liste `FONDS` |
| `surMachine.ts`, `vestiaire.ts` | personnage sur une machine, objets laissés à côté |
| `exclusifs.ts`, `forge/exclusifs.ts` | tenues exclusives de la boutique, préfixe `x-` ; prix de départ dans `catalogue/boutique.ts` |
| `gestes.ts` | poses animées du Premium |
| `sueur.ts` | gouttes ; l'effort monte avec la série |

## Ajouter un habit

1. Chercher une pièce existante à recolorer : une couleur ou un motif de plus ne coûte rien à charger. Ne sculpter que si la forme est nouvelle.
2. Ajouter l'article dans son rayon, puis au besoin une ligne dans `TENUES`. Ne jamais retirer un identifiant sans le traduire dans `completer` : des tenues gardées sur des téléphones l'utilisent.
3. Régénérer **dans cet ordre** : `npm run mascottes` (si `forge/` ou `os.ts` a changé, environ 15 min ; aucun rendu d'image pendant ce temps), `npm run mascottes:images`, `npm run icones`.
4. Regarder : seul de face, de profil et de dos, puis sur quatre machines (bras levés `tirage-vertical`, assis `presse-cuisses`, couché `developpe-couche-machine`, penché `barre-olympique`), avec les deux personnages.

```bash
echo '[{"perso":"rato","habits":{"hauts":"qamis-paris"},"azimut":180},{"id":"tirage-vertical","perso":"rato","habits":{"hauts":"qamis-paris"}}]' > captures/d.json
npm run planche -- captures/planche.jpg captures/d.json 2
```

## Défauts déjà rencontrés

| On voit | Cause | Où corriger |
|---|---|---|
| Un pan de tissu suit la main ou pointe sous le bassin | poids de peau | `os.ts` |
| La couleur de la manche bave sur le buste | motif choisi par position | utiliser `vBras` dans `matieres.ts` |
| Rayures ou coutures étirées sous l'aisselle | texture étirée | facteur `tendu` dans `matieres.ts` |
| La peau ou une couche dessous perce | épaisseurs trop proches | `ajuster.ts`, avec son test |
| Queue de Rato à travers la cape ou le dossier | queue non rangée | `QUEUE` dans `mascotte.ts` |
| Chapeau coupé dans l'image | hauteur inconnue | `sommet` de l'article |

GLSL de `matieres.ts` : pas d'accent grave dans les commentaires, `long` est un mot réservé.

## Règles

- Aucune marque, aucun blason : pour un club, les couleurs et le nom de la ville. Uniforme sans nom, grade ni insigne. Aucune arme pointée vers quelqu'un.
- La 3D reste dans la garde-robe, la discussion et les machines ; ailleurs, des images.
- Une mascotte sur une machine : 150 000 triangles au plus.

## Pour une autre appli

Copier `src/mascotte/`, `public/mascottes/` et `src/scene3d/moteur.ts`, garder `three`. Sans 3D, prendre les images de `public/mascottes/`. Pour une vidéo ou un dessin en 2D, c'est le skill `mascotte-livio`.
