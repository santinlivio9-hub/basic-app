---
name: rato-machines-3d
description: À utiliser pour ajouter, corriger ou contrôler une machine de musculation en 3D dans Rato Track - machine manquante, pièce qui traverse le corps, pieds dans le vide, disque devant le visage, câble qui s'allonge, vignette absente, fiche du catalogue ou référence de fabricant à vérifier.
---

# Machines 3D de Rato Track

**La pose d'abord, la machine autour.** On place le corps au départ et à l'arrivée, puis on pose coussins, poignées et bâti au contact. Repère : mètres, Y vers le haut, l'utilisateur regarde +Z, sol à Y = 0.

## Ajouter une machine

1. **Source.** Trouver la page du fabricant ou du club et la noter dans `docs/machines-sources.md`. Sans preuve de présence en club, `statut: 'a_verifier'`. Ne jamais inventer une référence ni un pas de charge.
2. **Modèle** dans `src/scene3d/machines/` avec l'atelier de `montage.ts` (partir de la machine la plus proche ; exemples récents dans `disques-plus.ts`), puis l'inscrire dans `machines/index.ts`.
3. **Catalogue** : fiche dans `src/catalogue/machines.ts`, exercice dans `exercices.ts`, muscles et niveaux dans `chefs.ts`.
4. **Tests** : `npx vitest run src/scene3d/machines` (mains sur une poignée, pieds sur un appui, rien ne traverse, rien sous le sol, câble constant).
5. **Mascottes et images** : `npm run tetes` (tête, dossier et assise calculés ; `src/mascotte/tetes.ts` ne se corrige pas à la main), puis `npm run vignettes`. Si `mannequin/` a changé, `npm run carte` avant.
6. **Regarder** départ et arrivée, trois quarts et profil, en écorché puis avec une mascotte :

```bash
echo '[{"id":"presse-cuisses","perso":"non","t":0},{"id":"presse-cuisses","perso":"non","t":1},{"id":"presse-cuisses","perso":"livio","t":0,"vue":"profil"},{"id":"presse-cuisses","perso":"rato","t":1}]' > captures/d.json
npm run planche -- captures/planche.jpg captures/d.json 4
```

Les tests ne voient pas tout : un test vert n'est pas une machine juste. Se demander si une vraie personne pourrait pousser, tirer et s'asseoir ainsi.

## Défauts déjà rencontrés

| On voit | Remède |
|---|---|
| Longeron à travers les pieds | deux longerons sur les côtés |
| Coussin enfoncé dans le corps | incliner l'appui et réduire son épaisseur molle |
| Rouleau qui décolle ou glisse pendant le mouvement | placer l'axe de rotation près de l'articulation |
| Disque devant le visage de la mascotte | `azimutVisage` dans `modele({ … })` |
| La vue trois quarts montre le dos | `azimut` de l'autre côté |

## Limites

58 000 triangles par machine, 95 000 avec le corps, 60 appels de dessin. Aucun logo ni habillage de marque, dessins originaux.
