# Rato Track : règles du projet

Appli de suivi de musculation, PWA iPhone, en français, hors ligne, avec un compte facultatif. Le plan est dans `PLAN.md`.

## Commandes
- `npm run dev` : développement
- `npm run verifier` : types, lint et tests unitaires
- `npm run build` : build de production
- `npm run e2e` : tests Playwright en 390 × 844 (sur le build)
- `npm run captures` : captures de tous les écrans, clair et sombre, dans `captures/` (ignoré par git)
- `npm run vignettes` : régénère les vignettes WebP depuis les modèles 3D. À relancer après toute modification de `src/scene3d/` (un test le vérifie)
- `npm run carte` : retrace la carte 2D des muscles depuis le mannequin 3D
- `npm run mascottes` : resculpte les pièces 3D des mascottes (`public/mascottes/*.bin`), puis `npm run mascottes:images` refait portraits et planches. À relancer après toute modification de `src/mascotte/forge`, `garderobe.ts`, `matieres.ts`, `poses.ts` (un test le vérifie)
- `npm run tetes` : replace la tête des mascottes sur chaque machine 3D (`src/mascotte/tetes.ts`). À relancer après toute modification d'une machine (un test le vérifie)
- `npm run icones` : refait les icônes (tête de Rato pour l'appli, tête de Livio et bandeau « ADMIN » pour l'administration) et la tête de l'animation d'ouverture (`npm run icones -- ouverture` : elle seule). À relancer si leurs têtes changent
- `npm run planche -- sortie.jpg demandes.json` : planche de mascottes ou de machines à contrôler à l'œil (format en tête du script)
- `npm run chrono` : temps d'ouverture de la 3D, processeur ralenti 4 fois (l'aperçu doit tourner)
- `npm run captures3d` : face, profil et trois quarts de chaque machine 3D, départ et arrivée, dans `captures/3d/`

## Publication
- Deux applis sur le même site : **Rato Track** (branche `main`, celle des potes de Livio) et **Rato Test** (`admin/test/`, celle où il essaie). Décision de Livio : rien n'arrive dans Rato Track sans son « oui » pour cette version.
- Étape terminée : `npm run mettre-en-test`. Il vérifie, construit, teste, pousse la branche, lance l'action GitHub « Vérifier et publier », lit la version de test et contrôle que Rato Track n'a pas bougé. Ne rien annoncer avant « EN TEST ».
- Après son « oui » : `npm run mettre-en-ligne -- --accord`. Il refuse un commit qui n'est pas celui de l'appli de test. Grouper les changements : une mise à jour de Rato Track dérange tout le monde. Ne rien annoncer avant « EN LIGNE ».
- `scripts/assembler.mjs` reconstruit Rato Track à chaque publication du test et s'arrête si un seul fichier diffère de ceux en ligne. La construction doit donc rester reproductible : ni date du jour ni hasard dans les fichiers produits.
- Rato Test : même code avec `ESSAI` (`src/essai.ts`), ses noms de stockage (`nomLocal`), ses icônes (`essai/icones/`, refaites par `npm run icones`). En ligne, elle lit et n'écrit jamais : tout nouvel appel est bloqué tant qu'il n'est pas dans `lectureSeule`. Elle partage la vraie base Supabase : une migration ou une fonction en ligne doit rester compatible avec le Rato Track en place.
- Méthodes détaillées dans `.claude/skills/` : personnages, machines, répliques, Liquid Glass, vérification, vitesse, publication, administration. Les tenir à jour quand une règle change.
- Push sur `main` seulement par `mettre-en-ligne`, avec l'accord de Livio et si `verifier`, `build` et `e2e` passent. Tout push sur `main` coupe le site une à deux minutes pour qui n'a pas l'appli.
- Jamais de force push.
- Dépôt public : jamais d'export Hevy, de sauvegarde, de photo, de nom de club ou d'autre donnée personnelle. Les exemples de test sont inventés.

## Stack
React, TypeScript strict, Vite, Tailwind CSS 4, Dexie (IndexedDB), React Router en `HashRouter`, Three.js seul (React Three Fiber retiré : trop lourd pour ce qu'on en faisait). Compte facultatif sur Supabase (gratuit, Paris) : l'appli marche toujours sans compte et sans réseau.

## Conventions
- Code, noms de fichiers et textes en français, sans accents dans les identifiants.
- `src/domaine/` : fonctions pures, sans React ni base. Toute règle de calcul est là, avec son test.
- Écran neuf souvent ouvert : le déclarer avec `bientot` dans `App.tsx`, son code se charge une fois l'accueil posé.
- `src/catalogue/` : données des machines et exercices. `src/db/` : seul endroit qui écrit dans Dexie.
- Le schéma Dexie ne se modifie jamais en place : on ajoute une `version(n)` avec sa migration et son test.
- Une charge = `{ exact, etiquette }`. On calcule avec `exact`, on affiche `etiquette`.
- Un temps = un horodatage. Jamais de compteur incrémenté.
- Un bouton visible fonctionne. Pas de bouton « bientôt ».

## Catalogue
- `statut` : `confirme` (cité par Basic-Fit) ou `a_verifier`. Ne jamais inventer une référence, un pas de charge ou une présence en club. Toute source va dans `docs/machines-sources.md`.
- Une machine n'est pas un exercice : l'historique est par exercice.

## Nutrition
- Calculs dans `src/domaine/nutrition.ts` et `menus.ts`, testés. Toute formule ou valeur a sa source dans `docs/nutrition-sources.md`. Aucune valeur d'aliment inventée : Ciqual, sinon moyenne d'étiquettes avec `aVerifier`.
- Garde-fous à garder : pas de déficit avant 18 ans ni sous un IMC de 18,5, jamais sous le métabolisme de base. Pas de rouge ni de reproche quand le quota est dépassé.
- Une prise copie les valeurs de l'aliment : le passé ne change pas. Rien ne sort du téléphone sans compte.

## Mise à jour de l'appli
- `src/ui/nouveaute.ts` enregistre le service worker et cherche une version : à l'ouverture, au retour dans l'appli, au changement d'écran, au retour du réseau, toutes les 3 min. Le bandeau s'affiche dès le téléchargement, jamais pendant la séance ; rien ne s'installe sans appui.
- « Quoi de neuf » (choix de Livio : pages façon histoires, présentées par Rato) : une entrée en tête de `src/ui/nouveautes.ts` pour chaque version de Rato Track, `mettre-en-ligne` la réclame. Chaque nouveauté se montre par une vraie image (machine, personnage, tenue ou morceau d'écran), jamais par une icône. Affiché une fois, à l'accueil, après l'animation, jamais pendant une séance ni à la première ouverture ; à relire dans les réglages. Un identifiant publié ne change plus.
- Animation d'ouverture : `src/ui/ouverture.html`, posée dans `index.html` par `vite.config.ts` avec son image. L'appli se construit dessous sans attendre. Coupée si « réduire les animations » est actif ou si une séance est en cours (`fonte-encours`) ; un appui la passe. `fonte-accueil` la saute dans les tests.
- La version (date et commit du code) est dans les réglages : la donner avec le lien à chaque publication.

## Compte et synchronisation
- Seul `src/compte/serveur.ts` parle au réseau. `src/db/suivi.ts` note chaque écriture dans `attente`, dans la même transaction ; `src/db/synchro.ts` reçoit puis envoie. La ligne la plus récente gagne.
- Nouvelle table à copier en ligne : l'ajouter à `SUIVIES`. Jamais `messages`, `portraits`, `amis`, `compte` ni `attente`, ni en ligne ni dans la sauvegarde.
- Copies automatiques : `src/db/copies.ts`, dans une base à part (`fonte-copies`) que ni la restauration ni la synchronisation ne touchent. À l'ouverture du jour, après un changement (5 min d'écart au moins) et en quittant l'appli ; tri dans `src/domaine/copies.ts` (7 jours, 4 semaines, 3 d'avant restauration). Toute restauration passe par `restaurerAvecFilet`. Elles ne survivent pas à la suppression de l'appli : le dire.
- Ne jamais afficher « À jour » sans échange réussi. Une panne ne déconnecte pas et ne perd rien ; la séance en cours part une fois terminée.
- Inscription libre (15 ans au moins) par la fonction `supabase/functions/compte` ; l'accès au carnet exige une fiche dans `membres`. Codes gardés en empreinte. Aucun e-mail automatique : « mot de passe oublié » prévient l'administrateur, qui donne un mot de passe provisoire (7 jours, à changer à la connexion) ; le code de secours est facultatif.
- Première ouverture : `ecrans/compte/Bienvenue.tsx`, une seule fois (`prefs.accueilVu`, faux seulement dans une base neuve). Les tests et captures la sautent avec `localStorage['fonte-accueil']`.
- Page d'administration : `admin/index.html` et `src/admin/`, servie sous `/admin/`, jamais liée depuis l'appli ni gardée hors ligne. Elle a son propre manifeste (`public/admin/admin.webmanifest`) : avec celui de l'appli, son icône d'écran d'accueil ouvrirait l'appli. Le droit (`membres.hote`, connexion de moins de 12 h) est vérifié par la fonction à chaque appel. Elle montre les tenues de Livio et Rato de chacun (`Mascottes.tsx`, photographiées en 3D dans le navigateur, seulement si elles ont été changées). Quatre rubriques : inscrits, boutique, chiffres, messages. Elle ne montre ni poids, ni repas, ni mensurations : tout ajout doit être annoncé dans l'inscription et « Mon compte ».
- E-mails groupés seulement à ceux qui ont coché la case (`nouvelles`), en copie cachée.
- Connexion, inscription et code de secours passent par la fonction, jamais par l'authentification directe : 5 essais par minute et par adresse puis 5 minutes d'attente, 10 par compte puis 15 minutes. Le mot de passe y est mélangé à un secret de la table `coffre` : ne jamais effacer ni changer ce secret, plus personne ne pourrait se connecter.
- Toute nouvelle table en ligne a sa RLS et ses droits retirés à `anon`. Une nouvelle table de `SUIVIES` s'ajoute aussi à `verifier_document`, sinon l'envoi est refusé.
- Images : JPEG, PNG ou WebP, 2 Mo au plus, vrai contenu contrôlé par la base (`image_valable`) et par l'appli (`domaine/images.ts`) : mêmes règles des deux côtés.
- Base : `supabase/migrations/`, jamais modifiée en place. Dans le code, seulement la clé publique ; la clé secrète ne quitte pas Supabase.
- Les tests utilisent un faux serveur, jamais la vraie base.

## Amis
- Décisions de Livio : l'autre doit accepter ; les amis voient les séances en détail (exercices, charges, records), la régularité et la tenue ; « Bravo » et commentaires ; mascotte par défaut, photo possible ; compte obligatoire ; lien et code ; pour l'instant on propose tout le monde (`tous` par défaut), plus tard seulement les amis d'amis.
- Jamais montrés : poids, mensurations, repas, notes, club, nom de famille. `prive.seance_amie` recopie champ par champ : tout champ nouveau reste caché tant qu'on ne l'y ajoute pas. Personne n'apparaît avant d'avoir activé les amis.
- Base : migration `20261224200000_amis.sql`, une seule porte, `public.amis(quoi, donnees)` ; aucune table lisible directement. Photo visible par les amis et par qui reçoit une demande. Limites par jour dans la base. Signalements lus et réglés dans l'administration (Messages), au journal.
- Appli : `src/amis/` (`amis.ts` appelle et garde dans la table `amis`, jamais synchronisée ni sauvegardée), écrans dans `src/ecrans/amis/`, calculs dans `domaine/amis.ts`. Sans réseau, on relit la dernière copie et on le dit.
- `src/amis/demo.ts` imite la base avec des amis inventés : il sert Rato Test et les tests. Le garder identique à la fonction SQL. Il n'est pas dans la vraie construction.
- Phrases sans accord : « Tu as bloqué Nora », « Amis depuis 5 j », jamais « ton ami(e) » pour quelqu'un.

## Premium, boutique et Coach
- Décisions de Livio : l'essentiel reste gratuit, limites calquées sur Hevy (4 routines, 7 machines ajoutées, 3 mois de courbes, 5 mensurations sur 11), séances toujours illimitées. Premium : Coach, statistiques, image du mois, décors, gestes, tenue du mois. 1,99 € par mois, 14,99 € par an, 39,99 € à vie.
- On ne retire ni ne cache jamais ce qui existe déjà quand quelqu'un repasse en gratuit : seule la création au-delà de la limite s'arrête. Une routine envoyée par l'administrateur ne compte pas. Un programme du Coach commencé se termine.
- Règles dans `domaine/premium.ts`, articles dans `catalogue/boutique.ts`, droits lus par `useAcces()` (`db/acces.tsx`), gardés sur le téléphone pour marcher sans réseau. Limites par `useLimite()`, verrou par `CartePremium`. Tout ce qui était gratuit dans la garde-robe le reste ; seul un nouvel article peut devenir payant.
- Identifiants d'objets, à ne jamais changer : `rayon/id`, `collection/x-…`, `premium/mois|an|vie`. Droits et objets vivent dans des tables à part (`droits`, `possessions`, `demandes`, `boutique`, `annonces`, `journal_admin`, `paiements`, `vendeur`), écrites seulement par les fonctions en ligne.
- Paiement éteint par défaut : on demande, Livio offre. Décision du 24 décembre 2026 : seuls les tenues et articles se vendront, pas le Premium (`VENTE_PREMIUM`, des deux côtés), et « Demander à Livio » reste à côté d'« Acheter ». `supabase/functions/paiement` : `noyau.ts` pur, `index.ts` testé devant une fausse base (`domaine/*.fonction.test.ts`, `domaine/fausseBase.ts`).
- Essai : avec une clé `sk_test_`, seul un compte `membres.testeur` (celui de Livio, interrupteur de l'admin) peut payer, avec une fausse carte ; ses articles payants se referment, son Premium reste ; fermer l'essai efface ses achats d'essai. Rato Test envoie `essai: true` et le serveur refuse alors toute clé réelle.
- Vente réelle : clé réelle, `STRIPE_WEBHOOK_SECRET` et fiche du vendeur complète (table `vendeur`, saisie dans l'admin, publique seulement à l'ouverture, jamais dans le dépôt). Vendre ses créations demande un SIRET : ne pas l'ouvrir sans.
- Un achat est vérifié auprès de Stripe au retour (`boutique/achat.ts`) et par son message : même identifiant `cs_…`, compté une fois. Rétractation de 14 jours pour tous, remboursée depuis « Mes achats ». Changer `Conditions.tsx` oblige à changer sa date et `CONDITIONS` (testé) ; ne pas reformuler l'encadré de garantie. Prix lus sur le serveur, jamais sur le téléphone. Page de Stripe : carte et euros seulement (`allowed_payment_method_types`). Stripe y bloque les robots : le dernier geste se vérifie à la main. Aucun numéro de carte dans l'appli. GitHub Pages interdit un site fait surtout pour vendre : changer d'hébergeur avant d'encaisser.
- Supprimer un compte arrête d'abord son abonnement.
- Coach : `domaine/coach.ts` (charges, cycles), `catalogue/coach.ts` (séances), `db/coach.ts`. Statistiques et bilan : `domaine/stats.ts`. Sources dans `docs/conseils-sources.md` ; ce qui n'est qu'un usage y est dit comme tel.
- Une nouvelle action d'administration s'écrit au journal (`noter`).

## Nom
- Nom affiché : « Rato Track » (« Rato Admin » pour l'administration). Les identifiants techniques restent `fonte` (base Dexie, `localStorage`, `format` des sauvegardes, partages, verrou, id d'habit, projet Supabase) : les renommer ferait perdre les carnets.

## Interface
- Style « Braise » : sombre et chaud, lumière venue du haut, relief. Couleurs uniquement par les variables de `src/styles.css` ; `src/ui/contrastes.test.ts` vérifie l'AA.
- Une couleur par univers, posée par `data-univers` : orange muscu, vert nutrition, bleu suivi, or records, violet amis. `accent` suit l'univers ; `orange`, `vert`, `bleu`, `or` teintent un titre ou un chiffre hors de leur univers.
- Texte sombre (`sur-accent`) sur les aplats d'accent, jamais blanc.
- Rouge : erreurs et suppressions, toujours avec une icône. Rouge framboisé : muscles travaillés, et rien d'autre. Une donnée « à vérifier » n'est pas une erreur : composant `AVerifier`.
- Verre (« Liquid Glass ») par les classes de `styles.css` : `.carte` et `.groupe`, `.heros` (une seule carte vedette par écran), `.touche`, `.touche-accent`, `.touche-sombre` (boutons en pilule, translucides, arête vive en haut à gauche ; ils gonflent et s'éclairent sous le doigt), `.verre` (ce qui flotte sur la page : lui seul floute), `.plein` (pastille d'accent), `.creux` (champs), `.barre`. Un bouton ne prend pas de fond `bg-surface-*` par-dessus `.touche`. Police Figtree, chiffres en `.chiffres`.
- L'avatar en haut à droite des onglets ouvre le profil.
- Vraies images, pas d'icônes (choix de Livio, 24 décembre 2026 : les pastilles d'icônes faisaient « trop IA »). Une ligne montre une machine, une mascotte ou une tenue quand elle parle d'elle, sinon du texte seul : jamais d'icône devant un titre, une ligne ou une section. Composants dans `ui/Images.tsx` : `CarteImage` (grande carte, image coupée par le bas), `CarteCoach`, `CarteMachines`, `VignetteExercice`, `VignetteSeance`, `TroisTetes`. Les icônes de `ui/icones.tsx` ne servent qu'aux boutons, aux onglets et aux états : objets en formes pleines (`PLEINS`), gestes au trait (`TRAITS`), noms vérifiés par le type `NomIcone`.
- 5 onglets dans une barre de verre flottante (`ui/BarreOnglets.tsx`) : Accueil, Routines, Séance (bouton central), Manger, Progrès. La loupe est un ressort calculé en JavaScript, qui suit le doigt ; Safari ne sait pas déformer l'arrière-plan, donc elle montre une copie grossie des onglets. Les machines s'ouvrent depuis Routines. Réglages par la roue dentée de l'accueil. Mini-lecteur au-dessus des onglets quand une séance est en cours.
- Séance en plein écran : repos en haut, commandes et clavier intégré en bas, feuilles qui montent du bas. Style « Compact coloré », choisi par Livio le 24 décembre 2026 parce que l'écran était trop gros et trop orange : charge (ou durée) en orange, répétitions (ou distance) en violet, dans le tableau comme en bas (`TONS`, `seance/Reglette.tsx`) ; série faite en vert (`data-univers="valide"`), record en or ; repos en bleu (`"repos"`). La lueur du haut suit l'état (`data-lueur`, posé par `Lueur`) : orange à l'effort, bleue au repos, verte quand tout est fait. L'orange plein reste au bouton du bas et au numéro de la série en cours.
- Zones tactiles de 48 px minimum (un bouton dessiné plus petit prend `.cible`, qui étend sa zone), action principale en bas de l'écran, contraste AA.
- Pas d'information donnée par la couleur seule. Pas d'emoji. Flou réservé à ce qui flotte au-dessus de la page.
- Animations de 150 à 250 ms, coupées si « réduire les animations » est actif. Un bouton répond tout de suite (60 ms) et remonte en souplesse ; une carte ou une image cliquable prend `.appuyable`.
- Sons dans `ui/son.ts`, coupables dans les réglages. Un clic général est posé sur tous les boutons ; `data-son="autre"` quand le bouton a le sien.
- Une suppression sans confirmation se rattrape : `annoncer(texte, defaire)` (`ui/Annonces.tsx`). Les feuilles se ferment en les tirant vers le bas.
- Aucun logo ni habillage de marque. Mention d'indépendance dans « À propos ».
- Dessins et code originaux, y compris quand Livio donne une référence visuelle.

## Mascottes
- Deux personnages au choix, Livio et Rato, même corps et même garde-robe. Tout est dans `src/mascotte/` ; les habits sont des données (`garderobe.ts`), les répliques aussi (`repliques/`, une par ligne, trois tons).
- Réponses toutes prêtes d'abord, hors ligne et gratuites. L'IA (demandée par Livio) ne complète que ce que la base rate : repas à moitié compris, photo, message inconnu ou de 15 mots et plus (`vautIA`). Jamais pour `sansIA` : urgence, douleur, dopage, trouble alimentaire, réponses `fixe` ou `calme`. Échec, limite ou hors ligne : la base répond.
- IA : `supabase/functions/ia` (`noyau.ts` pur et testé, `index.ts`), appelée par `ecrans/mascotte/ia.ts`. Clé `ANTHROPIC_API_KEY` dans les secrets Supabase, jamais ailleurs ; sans elle, rien ne s'affiche. Accord demandé avant le premier envoi (`prefs.ia`), 18 ans au moins, 150 demandes par jour et par personne, 400 pour l'hôte. Ni nom, ni poids, ni mensurations envoyés. `ia_usage` compte, sans contenu. Toute réponse passe par `domaine/ia.ts` : aliment connu = valeurs du catalogue, sinon « ≈ ».
- Un repas pas entièrement compris n'est jamais noté d'office : `CarteRepas` le montre, on corrige, on valide.
- Sans clé : « Demander à mon Claude » ouvre l'appli Claude de la personne, et `lireCollage` relit sa réponse. Un abonnement ne peut pas servir de moteur à l'appli.
- Discussion : `domaine/comprendre.ts` trouve le sujet (liste ordonnée, le premier gagne), `mascotte/discussion.ts` répond, `db/messages.ts` écrit. Nouveau sujet : un motif, une banque de répliques, une phrase dans `discussion.test.ts`. Un aliment inconnu se dit, il ne se devine pas.
- Précision : `domaine/details.ts` relève ce qui est dit (douleur où, heures de sommeil, « lundi », « le McDo »…) et `repliques/precises.ts` le redit ; ces lignes passent avant les générales. `SMS` déplie les abréviations. Une phrase à deux sujets reçoit deux réponses (`avecSuite`), une excuse répétée est relevée.
- Réponses ciblées : `repliques/cibles.ts` et `cibles/*.ts`. Une cible = un motif précis, ses répliques dans les trois tons, au besoin un conseil (`faits`), des suggestions et un écran. Elles passent avant les sujets généraux, jamais avant une urgence, une action ou un chiffre demandé (`FERMES`), sauf `avant`. `fixe` : même texte sérieux dans tous les tons. `calme` : permise à quelqu'un qui a mal ou qui va mal. `faible` : mot isolé. Chaque cible a au moins une phrase dans `mascotte/phrases.ts` (testé). `AIDES` (`cibles/perso.ts`) envoie vers le bon écran : n'y citer que des boutons qui existent.
- Répartie : `cibles/repartie.ts` (insultes, provocations, clash) et `crues.ts` (lignes crues en plus). `PIQUES` : à la deuxième pique sans réponse visée, elle monte d'un cran (`insulte2`). `relances.ts` : message répété relevé, et parfois une pique de plus en « méchant », seulement après un bavardage (`RELANCABLES`). Propos haineux, personne blessée, insultée, frappée ou qui se déteste : réponse fixe et sérieuse.
- Les conseils ont leur source dans `docs/conseils-sources.md`. Détresse, malaise et trouble alimentaire : réponse fixe et sérieuse, même en « méchant ».
- La table `messages` (photos comprises, 12 gardées) est privée : ni dans la sauvegarde, ni synchronisée.
- Ton « méchant » : dur avec la flemme et les excuses, jamais avec le physique ou le poids, et ne pousse jamais à moins manger. Gros mots permis, dans `repliques/trash.ts` (tirés trois fois sur quatre) ; ni insulte qui vise un groupe, ni « crève ». Mal, malade, triste ou nuit trop courte : on ne pousse pas à s'entraîner. Pas d'accord au féminin ou au masculin en s'adressant à la personne.
- Tenues exclusives : `mascotte/exclusifs.ts` et `forge/exclusifs.ts`, préfixe `x-`. Matières animées par `HORLOGE` (`matieres.ts`), coupées si « réduire les animations » est actif. Gestes dans `gestes.ts`.
- Uniforme sans nom, grade ni insigne. Aucune marque sur les habits.
- 3D seulement dans la garde-robe, la discussion et sur les machines ; partout ailleurs, des images (`Portrait`, `Tete`), refaites après un changement de tenue (`images.ts`). Si la 3D échoue, l'image la remplace. Elle s'affiche d'abord en image au même cadrage (`Attente`), et un seul moteur 3D sert toute l'appli (`scene3d/moteur.ts`), gardé 90 s après la fermeture avec les dernières machines et mascottes : ne pas en recréer un par écran.
- Tenue = un article par rayon (`RAYONS` : dont `couleurs`, `barbe`, `mains`). Un nouveau rayon passe par `completer`, qui répare les tenues déjà gardées : ne jamais retirer un identifiant sans l'y traduire. Un grand chapeau donne son `sommet`, pour rester dans le cadre.
- Ne jamais rendre d'image pendant que `npm run mascottes` tourne. Regarder col, ourlets et cheveux sous les chapeaux après tout nouvel habit, tête penchée comprise (pose `dort`).
- Changer d'habits (`plateau.ts`) : la nouvelle tenue s'enfile sur une doublure hors de vue, ses tissus neufs se dessinent une fois en coulisse, puis l'échange se fait d'un coup. `ajusterEnDouceur` découpe le calcul en tranches et garde les 6 derniers. Les portraits se refont avec le moteur commun, la tête d'abord ; l'image d'avant reste en attendant. Ne pas revenir à un habillage direct sur la mascotte affichée, ni à un second moteur pour les photos.
- Superpositions : `ajuster.ts` écarte ou rentre les pièces à l'habillage (peau, collant, chaussures, pantalon, haut, salopette, accessoire, puis cheveux sous couronne et casque audio). Tout nouvel habit passe par lui, avec `ajuster.test.ts` ; regarder aussi le dos.
- Sur les machines : choix Écorché, Livio ou Rato dans la visionneuse (`prefs.corps3d`). `machine.ts` pose chaque os sur les articulations du mannequin (contacts testés à moins de 1 cm), `surMachine.ts` habille et range la queue, `vestiaire.ts` dit ce qui reste à côté (haltère, sac et ailes contre un dossier, cape), et l'écran l'annonce. Tout nouvel habit se regarde aussi assis, couché et bras levés.
- Effort : sur une machine, le visage se crispe puis s'épuise et la sueur tombe au fil de la série (`scene3d/cycle.ts`, `sueur.ts`) ; coupé si « réduire les animations » est actif.
- Rythme de la discussion : lu, trois points, puis la réponse, une bulle à la fois ; la durée suit la longueur du texte.
- Pièces longues (qamis, robes) : liste `ROBES` dans `lecture.ts`, poids de peau dans `os.ts`. Couleur d'une manche par `vBras`, jamais par position. Qamis de foot : couleurs et nom de ville, ni blason ni marque.
- Un repas noté, une séance : la mascotte lit les données, elle ne les invente pas.

## Règles 3D
- Mètres, Y vers le haut, utilisateur tourné vers +Z, sol à Y = 0.
- Châssis orange, sellerie anthracite, pile noire, câbles gris, réglages blancs (`kit/matieres.ts`). Bouton « Réglages » : machine en gris, pièces à régler en orange.
- Géométrie uniquement par le kit (`src/scene3d/kit/`). Une machine = une pose, puis des pièces assemblées autour du corps avec `machines/montage.ts` (coussins et boudins se posent au contact, câbles et pile se calculent).
- Mannequin « écorché » : gris, seuls les muscles travaillés sont colorés, sur trois niveaux. Parties de muscles et niveaux dans `src/catalogue/chefs.ts`, volumes dans `mannequin/formes.ts`, fibres et sillons calculés au pixel dans `mannequin/ecorche.ts`. Après modification de `src/scene3d/mannequin/` : `npm run carte`, puis `npm run vignettes`.
- Un seul canvas, montré à l'appui. Le code 3D se précharge une fois la fiche posée. Jamais de 3D au démarrage ni dans la saisie.
- `azimutVisage` : autre angle avec une mascotte, quand un disque cacherait son visage.
- Moins de 95 000 triangles (corps 37 000, machine 58 000 au plus) et 60 appels de dessin par scène ; avec une mascotte, 150 000 triangles au plus. La visionneuse baisse seule la définition si l'image ralentit.
- Contacts des mains et des pieds calculés (cinématique inverse) et testés à moins de 1 cm.
- Longueur de câble constante pendant le mouvement, testée.
- `machines/controles.ts` vérifie chaque modèle : mains sur une poignée, pieds sur un appui, rien ne traverse le corps, rien sous le sol. Regarder aussi chaque machine au départ et à l'arrivée.
- Budget compté sur la géométrie de la scène ; l'ombre la redessine une seconde fois.
- Les listes n'affichent que des images WebP.
