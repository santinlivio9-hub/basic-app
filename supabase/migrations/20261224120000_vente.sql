-- Vente à l'unité : achats d'essai avec une fausse carte, achats lisibles par la personne, rétractation.
-- Compatible avec l'appli déjà en ligne : rien n'est retiré, les fonctions acceptent encore les anciens appels.

-- Seul un compte d'essai peut payer tant que la clé de Stripe est une clé de test.
alter table public.membres add column testeur boolean not null default false;
grant select (testeur) on public.membres to authenticated;

-- Un achat d'essai se retire et ne compte pas dans l'argent reçu.
alter table public.possessions drop constraint possessions_source_check;
alter table public.possessions add constraint possessions_source_check check (source in ('offert', 'achat', 'mois', 'essai'));

alter table public.paiements add column essai boolean not null default false, add column rembourse_le timestamptz;
-- Chacun lit ses propres achats, sans les références de Stripe.
grant select (id, user_id, objet, genre, centimes, essai, le, rembourse_le) on public.paiements to authenticated;
create policy "chacun lit ses achats" on public.paiements for select to authenticated using (user_id = (select auth.uid()) and genre = 'achat');

-- Qui vend : nom, adresse, SIRET… Publié seulement quand la vente est ouverte ; avant, seul l'administrateur le lit.
create table public.vendeur (
  id boolean primary key default true check (id),
  fiche jsonb not null default '{}'::jsonb check (jsonb_typeof(fiche) = 'object' and octet_length(fiche::text) < 4000),
  publie boolean not null default false,
  maj_le timestamptz not null default now()
);
insert into public.vendeur default values;
alter table public.vendeur enable row level security;
revoke all on public.vendeur from public, anon, authenticated;
grant all on public.vendeur to service_role;
-- La loi demande ces mentions à la portée de tous, même sans compte : seule lecture ouverte à `anon`.
grant select (fiche) on public.vendeur to anon, authenticated;
create policy "mentions du vendeur une fois la vente ouverte" on public.vendeur for select to anon, authenticated using (publie);

create or replace function public.mes_droits() returns jsonb
language plpgsql volatile security invoker set search_path = '' as $$
declare moi uuid := (select auth.uid()); r jsonb;
begin
  perform prive.donner_mois();
  select jsonb_build_object(
    'hote', coalesce((select m.hote from public.membres m where m.user_id = moi), false),
    'testeur', coalesce((select m.testeur from public.membres m where m.user_id = moi), false),
    'jusqua', (select (extract(epoch from greatest(d.offert_jusqua, d.abo_jusqua)) * 1000)::bigint from public.droits d where d.user_id = moi),
    'vie', coalesce((select d.a_vie from public.droits d where d.user_id = moi), false),
    'abonne', coalesce((select d.abonnement is not null and d.abo_jusqua > now() from public.droits d where d.user_id = moi), false),
    'objets', coalesce((select jsonb_agg(p.objet order by p.objet) from public.possessions p where p.user_id = moi), '[]'::jsonb),
    'demandes', coalesce((select jsonb_agg(d.objet order by d.objet) from public.demandes d where d.user_id = moi and d.etat = 'attente'), '[]'::jsonb),
    'achats', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'objet', p.objet, 'centimes', p.centimes, 'essai', p.essai,
      'le', (extract(epoch from p.le) * 1000)::bigint, 'rembourse', (extract(epoch from p.rembourse_le) * 1000)::bigint) order by p.le desc) from public.paiements p where p.user_id = moi and p.genre = 'achat'), '[]'::jsonb),
    'config', (select b.config from public.boutique b),
    'annonces', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'titre', a.titre, 'texte', a.texte, 'pour', a.pour, 'fin', (extract(epoch from a.fin) * 1000)::bigint) order by a.id desc) from public.annonces a), '[]'::jsonb)
  ) into r;
  return r;
end $$;

-- Un paiement reçu ou rendu. Renvoie faux s'il est déjà passé : le retour dans l'appli et le message de Stripe portent le même identifiant.
drop function public.encaisser(text, text, uuid, text, integer, text, text, text, timestamptz);
create function public.encaisser(p_id text, p_genre text, p_qui uuid, p_objet text, p_centimes integer, p_reference text, p_client text, p_abonnement text, p_jusqua timestamptz, p_essai boolean default false) returns boolean
language plpgsql security invoker set search_path = '' as $$
declare n integer; membre boolean := exists (select 1 from public.membres m where m.user_id = p_qui);
begin
  insert into public.paiements (id, user_id, objet, genre, centimes, reference, essai) values (p_id, case when membre then p_qui end, coalesce(p_objet, ''), p_genre, coalesce(p_centimes, 0), p_reference, p_essai) on conflict (id) do nothing;
  get diagnostics n = row_count;
  if n = 0 then return false; end if;
  if p_genre = 'rembourse' and p_reference is not null then
    update public.paiements set rembourse_le = now() where reference = p_reference and genre = 'achat' and rembourse_le is null;
  end if;
  if not membre then return true; end if;
  -- Un client créé avec une clé de test n'existe pas pour la vraie : on ne le garde pas.
  if p_genre in ('achat', 'abonnement') and not p_essai then
    insert into public.droits as d (user_id, client) values (p_qui, p_client) on conflict (user_id) do update set client = coalesce(excluded.client, d.client), maj_le = now();
  end if;
  if p_genre = 'abonnement' then
    update public.droits set abo_jusqua = greatest(abo_jusqua, p_jusqua), abonnement = coalesce(p_abonnement, abonnement), maj_le = now() where user_id = p_qui;
  elsif p_genre = 'achat' and p_objet = 'premium/vie' then
    update public.droits set a_vie = true, a_vie_source = 'achat', maj_le = now() where user_id = p_qui;
  elsif p_genre = 'achat' and p_essai then
    insert into public.possessions (user_id, objet, source) values (p_qui, p_objet, 'essai') on conflict do nothing;
  elsif p_genre = 'achat' then
    insert into public.possessions (user_id, objet, source) values (p_qui, p_objet, 'achat') on conflict (user_id, objet) do update set source = 'achat';
    update public.demandes set etat = 'acceptee', traitee_le = now() where user_id = p_qui and etat = 'attente' and objet = p_objet;
  elsif p_genre = 'fin' then
    update public.droits set abonnement = null, abo_jusqua = least(abo_jusqua, coalesce(p_jusqua, now())), maj_le = now() where user_id = p_qui and abonnement = p_abonnement;
  elsif p_genre = 'rembourse' and p_objet = 'premium/vie' then
    update public.droits set a_vie = false, a_vie_source = null, maj_le = now() where user_id = p_qui and a_vie_source = 'achat';
  elsif p_genre = 'rembourse' and p_objet not like 'premium/%' then
    delete from public.possessions where user_id = p_qui and objet = p_objet and source = case when p_essai then 'essai' else 'achat' end;
  elsif p_genre = 'rembourse' then
    update public.droits set abo_jusqua = now(), maj_le = now() where user_id = p_qui;
  end if;
  return true;
end $$;

-- Ouvre ou ferme l'essai pour un compte. Fermer efface ses achats d'essai : rien de faux ne reste.
create function public.regler_testeur(par uuid, cible uuid, oui boolean) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  update public.membres set testeur = oui where user_id = cible;
  if not found then raise exception 'inconnu'; end if;
  if not oui then
    delete from public.possessions where user_id = cible and source = 'essai';
    delete from public.paiements where user_id = cible and essai;
  end if;
  insert into public.journal_admin (qui, action, cible, detail) values (par, 'testeur', public.nom_membre(cible), case when oui then 'essai du paiement ouvert' else 'essai du paiement fermé' end);
end $$;

do $$ declare f text; begin
  foreach f in array array['encaisser(text, text, uuid, text, integer, text, text, text, timestamptz, boolean)', 'regler_testeur(uuid, uuid, boolean)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end $$;

-- Mêmes chiffres, sans l'argent des essais.
create or replace function public.chiffres_admin() returns jsonb
language sql stable security definer set search_path = '' as $$
  with sem as (select g::date as lundi from generate_series(date_trunc('week', now() at time zone 'Europe/Paris') - interval '11 weeks', date_trunc('week', now() at time zone 'Europe/Paris'), interval '1 week') g),
  s as (select d.user_id, date_trunc('week', to_timestamp((d.data ->> 'debut')::bigint / 1000.0) at time zone 'Europe/Paris')::date as lundi, (d.data ->> 'debut')::bigint as debut
    from public.documents d where d.nom_table = 'seances' and d.data ->> 'etat' = 'terminee'),
  vus as (select m.user_id, m.hote, m.cree_le, greatest(u.last_sign_in_at, (select max(x.updated_at) from auth.sessions x where x.user_id = m.user_id), to_timestamp(nullif((select max(d.modifie_le) from public.documents d where d.user_id = m.user_id and d.appareil <> 'admin'), 0) / 1000.0)) as vu
    from public.membres m join auth.users u on u.id = m.user_id)
  select jsonb_build_object(
    'inscrits', (select count(*) from vus),
    'actifs7', (select count(*) from vus where vu > now() - interval '7 days'),
    'actifs30', (select count(*) from vus where vu > now() - interval '30 days'),
    'premium', (select count(*) from vus where not hote and prive.est_premium(user_id)),
    'semaines', (select jsonb_agg(jsonb_build_object('lundi', sem.lundi, 'seances', (select count(*) from s where s.lundi = sem.lundi), 'personnes', (select count(distinct s.user_id) from s where s.lundi = sem.lundi),
      'inscrits', (select count(*) from vus where date_trunc('week', cree_le at time zone 'Europe/Paris')::date = sem.lundi)) order by sem.lundi) from sem),
    'ia_mois', (select coalesce(sum(demandes), 0) from public.ia_usage where jour >= date_trunc('month', now() at time zone 'Europe/Paris')::date),
    'ia_entree', (select coalesce(sum(entree), 0) from public.ia_usage where jour >= date_trunc('month', now() at time zone 'Europe/Paris')::date),
    'ia_sortie', (select coalesce(sum(sortie), 0) from public.ia_usage where jour >= date_trunc('month', now() at time zone 'Europe/Paris')::date),
    'encaisse_mois', (select coalesce(sum(centimes), 0) from public.paiements where not essai and le >= date_trunc('month', now() at time zone 'Europe/Paris') at time zone 'Europe/Paris'),
    'articles', (select coalesce(jsonb_agg(jsonb_build_object('objet', t.objet, 'nombre', t.nombre)), '[]'::jsonb) from (select p.objet, count(*) as nombre from public.possessions p group by p.objet order by count(*) desc, p.objet limit 8) t))
$$;
