---
name: admin-supabase
description: À utiliser pour ajouter des comptes, une synchronisation, une base Supabase ou une page d'administration à une appli, modifier une table, une règle d'accès ou une fonction en ligne, voir ou aider un compte, gérer un mot de passe oublié, ou contrôler la sécurité avant publication.
---

# Comptes, base et administration

**Le navigateur est public.** Tout ce qui protège est vérifié dans la base ou dans la fonction en ligne ; cacher un bouton ne protège rien.

## Règles de sécurité

1. RLS sur chaque table, dès sa création, et droits retirés à `anon` (puis à `authenticated` sauf besoin).
2. Dans le code et le dépôt : la clé publiable seulement. La clé secrète reste dans Supabase.
3. Droit d'administrateur relu dans la base à chaque appel, avec une connexion récente.
4. Mots de passe et codes en empreinte. Personne ne peut les relire, l'administrateur non plus : il donne un mot de passe provisoire, à changer à la connexion.
5. Essais limités par adresse et par compte. Même réponse que le compte existe ou non.
6. Tailles, types et contenu contrôlés côté serveur, avec les mêmes règles que dans l'appli.
7. Une fonction SQL `security definer` fixe `search_path = ''` et retire `execute` à `public`.

```sql
create table public.notes (
  id uuid primary key default gen_random_uuid(),
  proprietaire uuid not null default auth.uid() references auth.users on delete cascade,
  texte text not null check (length(texte) <= 2000)
);
alter table public.notes enable row level security;
revoke all on public.notes from anon, authenticated;
grant select, insert, update, delete on public.notes to authenticated;
create policy "chacun ses notes" on public.notes for all to authenticated
  using (proprietaire = (select auth.uid())) with check (proprietaire = (select auth.uid()));
create index on public.notes (proprietaire);
```

## Changer la base

1. Lire l'état réel : tables, migrations, règles.
2. Écrire une **nouvelle** migration ; ne jamais modifier une ancienne.
3. L'appliquer, puis lire les alertes de sécurité et de performance de Supabase.
4. Essayer l'attaque : sans connexion, puis avec un autre compte d'essai. Les deux doivent être refusés.
5. Effacer uniquement les comptes d'essai créés pour l'occasion.

Demander avant tout `delete`, `drop` ou changement touchant de vraies personnes.

## Synchroniser

Chaque écriture locale note dans la même transaction ce qui reste à envoyer. On reçoit, puis on envoie ; la ligne la plus récente gagne. Une panne ne déconnecte pas et ne perd rien.

## Page d'administration

- À part : son adresse, son manifeste, son icône, jamais liée depuis l'appli ni gardée hors ligne.
- Elle montre ce que l'inscription annonce, rien de plus. Une donnée ajoutée s'annonce d'abord.
- Une suppression passe par un écran de confirmation qui nomme le compte et dit ce qui sera perdu.

## Rato Track

- Projet Supabase `fonte`. Table `coffre` : contient le secret mêlé aux mots de passe. **Ne jamais la vider, la changer ni l'afficher : plus personne ne pourrait se connecter.**
- Ne jamais supprimer un compte `hote` ni ses documents.
- Nouvelle table synchronisée : `SUIVIES` dans `src/db/suivi.ts` **et** `verifier_document` dans une migration.
- Seul `src/compte/serveur.ts` parle au réseau ; fonction en ligne dans `supabase/functions/compte`, page dans `admin/` et `src/admin/`.
- Amis : tout passe par `public.amis(quoi, donnees)`, sans aucune lecture directe des tables. Changer une forme de réponse = nouvelle migration, `src/amis/types.ts` et `src/amis/demo.ts` ensemble. Essayer à deux comptes jetables, invisibles (`personne`), puis les supprimer.
- Tests sur le faux serveur, jamais sur la vraie base.
- Fonction `compte` : 4 fichiers à renvoyer en entier à chaque déploiement (`index.ts`, `admin.ts`, `outils.ts`, `reglages.ts`), `verify_jwt: false`. Fonction `paiement` : `index.ts` et `noyau.ts`, `verify_jwt: false`.
- Droits Premium et articles : `droits`, `possessions`, `demandes`, lus par `mes_droits()`. Personne ne les écrit depuis le navigateur ; tout passe par `offrir`, `retirer`, `encaisser`.
- Vente : `sk_test_` = essai pour le compte de Livio seulement ; `sk_live_`, webhook et fiche du vendeur complète = vente réelle. Après un changement de `compte` ou `paiement`, `src/domaine/*.fonction.test.ts` rejoue la vraie fonction devant une fausse base, puis essayer en ligne : sans compte, avec un compte d'essai ordinaire, et une connexion.
- Avant d'effacer un compte d'essai rendu administrateur, lui retirer `hote`. Le journal garde les lignes : les relire avant de les effacer.
