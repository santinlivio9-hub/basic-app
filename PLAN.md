# PLAN : Rato Track

Carnet de musculation personnel, en français, pour iPhone, hors ligne, utilisable d'une main.

## Décisions prises (22/12/2026)

| Sujet | Décision |
|---|---|
| Couleurs | Orange `#FF7300`, noir, blanc. Texte noir sur orange, texte orange `#B84A00` en thème clair. Muscles en framboise `#FF2D55`, erreurs en rouge avec icône |
| Navigation | 5 onglets, « Séance » au centre, mini-lecteur pendant une séance, réglages par la roue dentée |
| Images des machines | Modèles 3D partout : fiche animée, vignettes tirées du modèle. Pas de dessin 2D |
| Gamme de référence | Matrix Versa, crans `a_verifier`, modifiables machine par machine dans l'appli |
| Charges | Valeur exacte stockée (79,4 kg), étiquette de la pile affichée (79) |
| Appoint | Facultatif, réglé machine par machine (2,3 kg sur les fiches Versa) |
| Progression | On monte quand la charge suivante permet environ le bas de la fourchette. Plafond 15. Au plafond, on propose quand même de monter en prévenant |
| 1RM | Masqué au-delà de 12 répétitions, mais utilisé pour le calcul ci-dessus |
| Nom | Rato Track (FONTE jusqu'au 23 décembre 2026) |
| Publication | Chaque étape dans l'appli de test (`admin/test/`) ; l'appli elle-même (`main`) seulement après l'accord de Livio, si build et tests passent |

## Étapes

### Phase 1 : socle
| Étape | Fichiers | Fini quand |
|---|---|---|
| 1.1 Projet et thème | `vite.config.ts`, `src/styles.css`, `src/ui/` | Build strict sans erreur, thèmes sombre et clair |
| 1.2 Navigation | `src/App.tsx`, `src/ecrans/` | 5 onglets, retour, safe-area |
| 1.3 Base de données | `src/db/` | Schéma versionné, migrations testées, stockage persistant demandé |
| 1.4 PWA | `vite.config.ts`, `public/`, `scripts/icones.mjs` | Installable, s'ouvre sans réseau (test Playwright) |
| 1.5 Déploiement | `.github/workflows/deployer.yml` | Le site répond et l'appli s'ouvre |

### Phase 2 : séance et routines
| Étape | Fichiers | Fini quand |
|---|---|---|
| 2.1 Calculs | `src/domaine/` | 1RM, volume, crans, progression, records, chrono, disques et recherche testés |
| 2.2 Catalogue | `src/catalogue/` | Toutes les machines du cahier des charges, 100 exercices ou plus, contrôle automatique des liens |
| 2.3 Machines et club | `src/ecrans/machines/` | Recherche tolérante, filtres, club, réglages, crans modifiables, machine perso |
| 2.4 Séance | `src/ecrans/seance/` | Validation en 1 appui, chrono, supersérie, remplacement, disques, reprise après fermeture |
| 2.5 Routines | `src/ecrans/routines/` | Dossiers, duplication, ordre, modèles, partage par lien ou fichier |
| 2.6 Historique et sauvegarde | `src/ecrans/progres/`, `src/ecrans/moi/` | Séances passées, « refaire », export et restauration JSON |

### Phase 3 : 3D pilote
| Étape | Fichiers | Fini quand |
|---|---|---|
| 3.1 Kit de pièces | `src/scene3d/kit/` | Pièces paramétriques, une matière par appel de dessin |
| 3.2 Mannequin | `src/scene3d/mannequin/` | Articulé, contacts calculés, muscles colorés |
| 3.3 Trois machines | `src/scene3d/machines/` | Développé assis, tirage vertical, presse à cuisses : contacts, axes et câbles testés |
| 3.4 Fiche et vignettes | `src/scene3d/Visionneuse.tsx`, `scripts/vignettes.mjs` | Vues, pause, réglages surlignés, WebP au build, budget respecté |

| 3.5 Nouvelle direction visuelle | `src/styles.css`, `src/ui/`, `src/ecrans/`, `src/scene3d/kit/matieres.ts` | Style iOS noir et orange sur tous les écrans, clair et sombre, AA testé, 3 pilotes recolorés |

**Accord donné par Livio le 22 décembre 2026 : pilotes à refaire au plus détaillé, puis toutes les autres machines.**

### Phase 4 : reste des machines
Fait le 22 décembre 2026 : les 66 entrées du catalogue ont leur modèle 3D, en quatre lots (guidées, poulies et disques, bancs et charges libres, cardio). Fluidité à mesurer sur l'iPhone, proportions à comparer en salle.

Méthode : par lots, les `confirme` d'abord. Contrôle visuel de chaque lot (face, profil, trois quarts, départ et arrivée).

### Demande du 22 décembre 2026
| Étape | Fini quand |
|---|---|
| A. Style Braise | Fait. Une couleur par univers, relief, clair et sombre |
| B. Records et 1RM | Fait. Annonce dès la série validée, 1RM en direct, page des records |
| C. Profil et calories | Fait. Profil, mensurations et courbes, quota selon l'objectif et recalé sur le poids réel, 260 aliments hors ligne, idées de repas ajustées |
| D. Écorché | Fait. Mannequin aux fibres visibles, muscles par chefs, trois niveaux de couleur |

### Demande du 23 décembre 2026
| Étape | Fini quand |
|---|---|
| E. Mascottes | Fait. Livio et Rato en 3D, garde-robe, décors, avatar en haut des onglets |
| F. Discussion | Fait. On écrit à la mascotte, elle comprend, répond dans son ton et agit (repas, poids, séance), hors ligne. Bulles dans Manger et pendant la séance |
| G. Interface | Fait. Appuis francs, sons, feuilles qu'on tire, choix qui glissent, « Annuler » après une suppression, mascotte sur le bilan de séance |
| H. Compte | Fait. Avec Supabase : carnet copié en ligne et retrouvé sur un autre téléphone ; l'appli marche toujours sans réseau ni compte |
| I. Sécurité | Fait. Essais limités, inscription seulement par l'appli, images contrôlées par la base, aucune clé secrète dans le code |
| J. Première ouverture et administration | Fait. Accueil unique, inscription libre avec fiche (15 ans au moins), informations du corps et objectif, mot de passe provisoire ; page `/admin/` séparée : inscrits, fiches, séances types, e-mails |
| K. Mascottes plus précises | Fait. Corps et visages resculptés, environ 225 articles contre 110, barbes, couleurs de cheveux, objets en main ; image immédiate, puis 3D |
| L. Réponses précises et crues | Fait. Reprend les mots du message, comprend abréviations et fautes, suit la conversation, compare aux vrais records ; mode méchant avec gros mots |
| M. Habits cohérents et mises à jour | Fait. Aucune pièce ne traverse l'autre (testé sur toutes les formes de hauts) ; nouvelle version cherchée en continu, annoncée dès le téléchargement, version visible dans les réglages |
| O. Nom, logo et répartie | Fait. Rato Track, tête de Rato pour l'appli et de Livio pour l'administration ; 47 situations de répartie (clash, insultes, provocations), relances, message répété relevé, plus de lignes crues partout |
| P. Mascottes sur les machines | Livio ou Rato, avec leur tenue, sur toutes les machines 3D ; choix gardé ; mains, pieds et tête vérifiés par test ; tenues contrôlées assises, couchées et bras levés |
| Q. Verre et repères | Barre d'onglets flottante en verre avec une loupe qui suit le doigt, boutons en verre ; les icônes de couleur de cette étape ont été remplacées à l'étape AD |
| R. Sauvegarde automatique | Copies datées dans le téléphone (7 jours, puis une par semaine), restauration avec retour en arrière, état de la copie en ligne sur le même écran |
| S. Retouches, vitesse et effort | Habits qui ne se déforment plus (bassin, manches, aisselles, cape), un seul moteur 3D gardé d'un écran à l'autre, réponses avec trois petits points, sueur et visages qui s'épuisent, 10 fonds et 15 qamis de foot de plus |
| T. Machines ajoutées | 6 machines à disques, dont le développé couché guidé allongé : 72 en tout. Présence en club à vérifier |
| U. Skills | 9 méthodes dans `.claude/skills/` |
| V. Repas compris et IA | Plats de fast-food et restaurant, poids total, carte à vérifier avant de noter, photo, « Demander à mon Claude » sans clé, IA en ligne prête (attend la clé de Livio) |
| W. Premium et boutique | 12 tenues exclusives, 8 décors, 6 gestes, page Premium, limites façon Hevy, demandes à Livio ; paiement Stripe prêt mais fermé |
| X. Coach et statistiques | Programme de 4 à 12 semaines avec charges qui montent, séries par muscle, équilibre, comparaison des mois, image du mois à partager |
| Y. Administration | Offrir Premium ou une tenue, demandes, prix et limites, chiffres, messages dans l'appli, journal |
| AA. Vente à l'unité | Acheter une tenue ou un article, « Mes achats », rétractation de 14 jours, conditions de vente, essai avec une fausse carte pour le compte de Livio ; vente réelle verrouillée tant qu'il manque la clé réelle, le webhook ou la fiche du vendeur (SIRET) |
| AB. Amis | Demandes acceptées, suggestions, lien et code, séances des amis en détail, bravos et commentaires, photo ou mascotte, bloquer et signaler, tout se coupe |
| AC. Ouverture et nouveautés | Rato surgit et « Rato Track » sort de derrière lui ; « Quoi de neuf » après chaque mise à jour, en pages présentées par Rato |
| AD. Vraies images | Style choisi par Livio parmi cinq : machines, mascottes et tenues à la place des pastilles d'icônes, grandes cartes Coach et Machines, listes en texte simple, icônes pleines pour les onglets et les boutons |
| N. Réponses ciblées | Fait. 166 situations précises en plus (santé, études, travail, repas, technique, réactions courtes), aide de l'appli, calculs, muscles négligés, repas du jour, avis chiffré sur un aliment |

### Phase 5 : progression, statistiques, import
Volume par muscle, courbes de 1RM, import Hevy (après lecture des vraies colonnes), export CSV.

### Phase 6 : finitions
Première ouverture, accessibilité, performances, README en français.

## En attente de Livio
- Export CSV Hevy, avant la phase 5. Il ne sera jamais mis dans le dépôt.

## Réglé sans lui
- Dépôt : il garde le nom `basic-app`. L'appli s'appelle Rato Track, et changer l'adresse casserait l'icône déjà installée.
- Piles : pas de photos. Crans par défaut avec de la marge en haut, modifiables dans l'appli.
- Pages : reste sur « Deploy from a branch ». GitHub sert le code brut jusqu’à 1 min 40 à chaque publication (mesuré, cache compris) ; `index.html` affiche alors un message et se recharge.
