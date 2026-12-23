---
name: rato-repliques
description: À utiliser pour enrichir ou corriger la discussion de Livio et Rato dans Rato Track - nouvelle réponse, sujet mal compris, répartie, ton méchant ou trash, message répété, trois petits points avant la réponse, conseil à sourcer.
---

# Répliques des mascottes

Tout est écrit d'avance, hors ligne ; l'IA ne prend que ce que la base rate (`vautIA`), jamais les sujets graves (`sansIA`). Une nouvelle réponse sérieuse se déclare `fixe` ou `calme`, sinon un long message pourrait partir à l'IA. Une bonne réponse **redit un détail du message** (le muscle, le jour, le chiffre) avant de répondre.

## Où écrire

| Besoin | Fichier |
|---|---|
| Thème précis (« j'ai raté mon examen ») | une cible dans `src/mascotte/repliques/cibles/*.ts` |
| Reprendre un détail du message | `repliques/precises.ts`, détail relevé par `src/domaine/details.ts` |
| Insulte, provocation, clash | `cibles/repartie.ts`, `crues.ts` |
| Gros mots du ton « méchant » | `repliques/trash.ts` |
| Message répété | `relances.ts` |
| Sujet général | motif dans `src/domaine/comprendre.ts` et sa banque |

Une cible = `id`, `motif` (écrit sur un texte sans accents ni ponctuation : `j ai la flemme`), les trois tons `gentil`, `muscle`, `mechant`, au besoin `trash`, `faits` (conseils), `suite` (suggestions), un écran à ouvrir.

## Méthode

1. Écrire d'abord dans `src/mascotte/phrases.ts` cinq façons réelles de le dire, dont une en SMS et une avec faute.
2. Écrire le motif, puis au moins six répliques par ton, de formes différentes.
3. `npx vitest run src/mascotte/discussion.test.ts` : chaque phrase doit tomber sur sa cible, sans voler celles des autres.
4. Lire dix échanges à voix haute. Une réplique qui irait à n'importe quel message est à refaire.

## Garde-fous, dans tous les tons

- Détresse, malaise, trouble alimentaire, violence, propos haineux : réponse `fixe`, sérieuse, avec un numéro ou une aide.
- Mal, malade, triste, peu dormi : ne pas pousser à s'entraîner.
- « Méchant » vise la flemme et les excuses. Jamais le physique, le poids, un groupe, ni manger moins.
- Pas d'accord au masculin ou au féminin envers la personne.
- Un conseil de santé ou d'entraînement a sa source dans `docs/conseils-sources.md`.
- Ne citer que des boutons qui existent. Un aliment inconnu se dit, il ne se devine pas.

La réponse arrive après « lu », puis trois points dont la durée suit la longueur du texte : ne pas retirer ce rythme, et le garder court si « réduire les animations » est actif.
