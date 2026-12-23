-- Premium, articles exclusifs, demandes, annonces et journal de l'administration.
-- Le téléphone lit ses droits ; il n'en écrit aucun. Seules les fonctions en ligne (`compte`, `paiement`) donnent ou retirent quelque chose.

create table public.droits (
  user_id uuid primary key references auth.users (id) on delete cascade,
  -- Offert par l'administrateur et payé sont suivis à part : arrêter l'un ne touche pas l'autre.
  offert_jusqua timestamptz,
  abo_jusqua timestamptz,
  a_vie boolean not null default false,
  a_vie_source text check (a_vie_source in ('offert', 'achat')),
  client text unique,
  abonnement text unique,
  maj_le timestamptz not null default now()
);

create table public.possessions (
  user_id uuid not null references auth.users (id) on delete cascade,
  objet text not null check (objet ~ '^[a-z]{2,20}/[a-z0-9-]{1,40}$'),
  source text not null check (source in ('offert', 'achat', 'mois')),
  le timestamptz not null default now(),
  primary key (user_id, objet)
);

-- Une seule ligne : prix, articles payants, limites, ordre des tenues du mois (de janvier à décembre). Ce qui n'y est pas suit les réglages d'origine de l'appli.
create table public.boutique (
  id boolean primary key default true check (id),
  config jsonb not null default '{}'::jsonb check (jsonb_typeof(config) = 'object' and octet_length(config::text) < 60000),
  maj_le timestamptz not null default now()
);
insert into public.boutique (config) values ('{"mois": ["x-glace", "x-royal", "x-samourai", "x-dragon", "x-cyborg", "x-gladiateur", "x-lave", "x-disco", "x-champion", "x-neon", "x-galaxie", "x-or"]}');

create table public.demandes (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  objet text not null check (objet ~ '^[a-z]{2,20}/[a-z0-9-]{1,40}$'),
  etat text not null default 'attente' check (etat in ('attente', 'acceptee', 'refusee')),
  le timestamptz not null default now(),
  traitee_le timestamptz
);
create unique index demandes_une on public.demandes (user_id, objet) where etat = 'attente';
create index demandes_personne on public.demandes (user_id);

create table public.annonces (
  id bigint generated always as identity primary key,
  titre text not null check (length(titre) between 1 and 60),
  texte text not null check (length(texte) between 1 and 400),
  pour text not null default 'tous' check (pour in ('tous', 'premium', 'gratuit')),
  le timestamptz not null default now(),
  fin timestamptz not null
);

create table public.journal_admin (
  id bigint generated always as identity primary key,
  qui uuid references auth.users (id) on delete set null,
  action text not null check (length(action) <= 40),
  -- Le nom est copié : le journal reste lisible après la suppression du compte, sans son adresse.
  cible text not null default '' check (length(cible) <= 120),
  detail text not null default '' check (length(detail) <= 300),
  le timestamptz not null default now()
);
create index journal_admin_qui on public.journal_admin (qui);
create index journal_admin_le on public.journal_admin (le desc);

-- Un événement de paiement ne compte qu'une fois, même renvoyé.
create table public.paiements (
  id text primary key check (length(id) <= 120),
  user_id uuid references auth.users (id) on delete set null,
  objet text not null default '',
  genre text not null,
  centimes integer not null default 0,
  reference text,
  le timestamptz not null default now()
);
create index paiements_personne on public.paiements (user_id);
create index paiements_reference on public.paiements (reference);

alter table public.droits enable row level security;
alter table public.possessions enable row level security;
alter table public.boutique enable row level security;
alter table public.demandes enable row level security;
alter table public.annonces enable row level security;
alter table public.journal_admin enable row level security;
alter table public.paiements enable row level security;
revoke all on public.droits, public.possessions, public.boutique, public.demandes, public.annonces, public.journal_admin, public.paiements from public, anon, authenticated;
grant all on public.droits, public.possessions, public.boutique, public.demandes, public.annonces, public.journal_admin, public.paiements to service_role;
grant select (user_id, offert_jusqua, abo_jusqua, a_vie, abonnement) on public.droits to authenticated;
grant select (user_id, objet) on public.possessions to authenticated;
grant select on public.boutique, public.annonces to authenticated;
grant select (user_id, objet, etat) on public.demandes to authenticated;

create policy "chacun lit ses droits" on public.droits for select to authenticated using (user_id = (select auth.uid()));
create policy "chacun lit ses articles" on public.possessions for select to authenticated using (user_id = (select auth.uid()));
create policy "chacun lit ses demandes" on public.demandes for select to authenticated using (user_id = (select auth.uid()));
create policy "les membres lisent la boutique" on public.boutique for select to authenticated using (exists (select 1 from public.membres m where m.user_id = (select auth.uid())));
create policy "les membres lisent les annonces" on public.annonces for select to authenticated using (fin > now() and exists (select 1 from public.membres m where m.user_id = (select auth.uid())));

-- Ce qui écrit pour la personne connectée vit dans un schéma que l'API ne montre pas.
create schema prive;
revoke all on schema prive from public, anon;
grant usage on schema prive to authenticated, service_role;

create function prive.est_premium(qui uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.membres m where m.user_id = qui and m.hote)
    or exists (select 1 from public.droits d where d.user_id = qui and (d.a_vie or greatest(d.offert_jusqua, d.abo_jusqua) > now()))
$$;

-- La tenue du mois d'un abonné, gardée ensuite pour toujours. L'ordre vient de la boutique.
create function prive.donner_mois() returns void
language plpgsql security definer set search_path = '' as $$
declare moi uuid := (select auth.uid()); tenue text;
begin
  if moi is null or not exists (select 1 from public.membres m where m.user_id = moi) or not prive.est_premium(moi) then return; end if;
  select b.config -> 'mois' ->> (extract(month from now() at time zone 'Europe/Paris')::integer - 1) into tenue from public.boutique b;
  if tenue is null or tenue !~ '^[a-z0-9-]{1,40}$' then return; end if;
  insert into public.possessions (user_id, objet, source) values (moi, 'collection/' || tenue, 'mois') on conflict do nothing;
end $$;

create function prive.demander(p_objet text) returns void
language plpgsql security definer set search_path = '' as $$
declare moi uuid := (select auth.uid());
begin
  if moi is null or not exists (select 1 from public.membres m where m.user_id = moi) then raise exception 'interdit' using errcode = '42501'; end if;
  if p_objet !~ '^(premium|collection|hauts|bas|chaussures|chapeaux|lunettes|cheveux|accessoires|mains)/[a-z0-9-]{1,40}$' then raise exception 'objet' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended('demandes' || moi::text, 0));
  if (select count(*) from public.demandes d where d.user_id = moi and d.le > now() - interval '1 day') >= 20 then raise exception 'trop de demandes' using errcode = '22023'; end if;
  insert into public.demandes (user_id, objet) values (moi, p_objet) on conflict do nothing;
end $$;
revoke all on all functions in schema prive from public, anon;
grant execute on function prive.donner_mois(), prive.demander(text) to authenticated;
grant execute on function prive.est_premium(uuid) to service_role;

-- Tout ce que le téléphone garde pour marcher hors ligne, en un seul appel.
create function public.mes_droits() returns jsonb
language plpgsql volatile security invoker set search_path = '' as $$
declare moi uuid := (select auth.uid()); r jsonb;
begin
  perform prive.donner_mois();
  select jsonb_build_object(
    'hote', coalesce((select m.hote from public.membres m where m.user_id = moi), false),
    'jusqua', (select (extract(epoch from greatest(d.offert_jusqua, d.abo_jusqua)) * 1000)::bigint from public.droits d where d.user_id = moi),
    'vie', coalesce((select d.a_vie from public.droits d where d.user_id = moi), false),
    'abonne', coalesce((select d.abonnement is not null and d.abo_jusqua > now() from public.droits d where d.user_id = moi), false),
    'objets', coalesce((select jsonb_agg(p.objet order by p.objet) from public.possessions p where p.user_id = moi), '[]'::jsonb),
    'demandes', coalesce((select jsonb_agg(d.objet order by d.objet) from public.demandes d where d.user_id = moi and d.etat = 'attente'), '[]'::jsonb),
    'config', (select b.config from public.boutique b),
    'annonces', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'titre', a.titre, 'texte', a.texte, 'pour', a.pour, 'fin', (extract(epoch from a.fin) * 1000)::bigint) order by a.id desc) from public.annonces a), '[]'::jsonb)
  ) into r;
  return r;
end $$;
create function public.demander(objet text) returns void
language sql security invoker set search_path = '' as $$ select prive.demander(demander.objet) $$;
revoke all on function public.mes_droits(), public.demander(text) from public, anon;
grant execute on function public.mes_droits(), public.demander(text) to authenticated;

-- Réservé aux fonctions en ligne -------------------------------------------------------------

create function public.nom_membre(qui uuid) returns text
language sql stable security invoker set search_path = '' as $$
  select left(coalesce((select nullif(trim(m.prenom || ' ' || m.nom), '') from public.membres m where m.user_id = qui), 'Sans nom'), 120)
$$;

-- Offre du Premium (`jours`, ou 0 = à vie) ou un objet, à une ou plusieurs personnes. Clôt leurs demandes et écrit le journal, le tout ou rien.
create function public.offrir(par uuid, cibles uuid[], p_objet text, p_jours integer) returns integer
language plpgsql security invoker set search_path = '' as $$
declare qui uuid; n integer := 0;
begin
  if cardinality(cibles) > 300 then raise exception 'trop de personnes'; end if;
  for qui in select m.user_id from public.membres m where m.user_id = any (cibles) order by m.user_id loop
    if p_objet = 'premium' then
      insert into public.droits as d (user_id, offert_jusqua, a_vie, a_vie_source) values (qui, case when p_jours > 0 then now() + make_interval(days => p_jours) end, p_jours = 0, case when p_jours = 0 then 'offert' end)
      on conflict (user_id) do update set
        offert_jusqua = case when p_jours > 0 then greatest(d.offert_jusqua, now()) + make_interval(days => p_jours) else d.offert_jusqua end,
        a_vie = d.a_vie or p_jours = 0, a_vie_source = coalesce(d.a_vie_source, excluded.a_vie_source), maj_le = now();
      update public.demandes set etat = 'acceptee', traitee_le = now() where user_id = qui and etat = 'attente' and objet like 'premium/%';
    else
      insert into public.possessions (user_id, objet, source) values (qui, p_objet, 'offert') on conflict do nothing;
      update public.demandes set etat = 'acceptee', traitee_le = now() where user_id = qui and etat = 'attente' and objet = p_objet;
    end if;
    n := n + 1;
  end loop;
  insert into public.journal_admin (qui, action, cible, detail)
  select par, 'offrir', case when n = 1 then public.nom_membre((select m.user_id from public.membres m where m.user_id = any (cibles) limit 1)) else n || ' personnes' end,
    case when p_objet <> 'premium' then p_objet when p_jours = 0 then 'Premium à vie' else 'Premium, ' || p_jours || ' jours' end where n > 0;
  return n;
end $$;

-- Retire ce qui a été offert. Ce qui est payé reste : ça se rembourse, ça ne se confisque pas.
create function public.retirer(par uuid, cible uuid, p_objet text) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if p_objet = 'premium' then
    update public.droits set offert_jusqua = null, a_vie = a_vie and a_vie_source = 'achat', a_vie_source = case when a_vie_source = 'achat' then 'achat' end, maj_le = now() where user_id = cible;
  else
    delete from public.possessions where user_id = cible and objet = p_objet and source <> 'achat';
  end if;
  insert into public.journal_admin (qui, action, cible, detail) values (par, 'retirer', public.nom_membre(cible), case when p_objet = 'premium' then 'Premium' else p_objet end);
end $$;

create function public.droits_admin(qui uuid) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'offert_jusqua', d.offert_jusqua, 'abo_jusqua', d.abo_jusqua, 'a_vie', coalesce(d.a_vie, false), 'a_vie_source', d.a_vie_source,
    'objets', coalesce((select jsonb_agg(jsonb_build_object('objet', p.objet, 'source', p.source, 'le', p.le) order by p.le desc) from public.possessions p where p.user_id = qui), '[]'::jsonb))
  from (select 1) u left join public.droits d on d.user_id = qui
$$;

-- Des nombres seulement, jamais le contenu d'un carnet. Les semaines commencent le lundi, à l'heure de Paris.
create function public.chiffres_admin() returns jsonb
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
    'encaisse_mois', (select coalesce(sum(centimes), 0) from public.paiements where le >= date_trunc('month', now() at time zone 'Europe/Paris') at time zone 'Europe/Paris'),
    'articles', (select coalesce(jsonb_agg(jsonb_build_object('objet', t.objet, 'nombre', t.nombre)), '[]'::jsonb) from (select p.objet, count(*) as nombre from public.possessions p group by p.objet order by count(*) desc, p.objet limit 8) t))
$$;

create function public.demandes_admin() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', d.id, 'qui', d.user_id, 'nom', public.nom_membre(d.user_id), 'objet', d.objet, 'le', d.le) order by d.le), '[]'::jsonb) from public.demandes d where d.etat = 'attente'
$$;

-- Un paiement reçu. Renvoie faux si l'événement est déjà passé.
create function public.encaisser(p_id text, p_genre text, p_qui uuid, p_objet text, p_centimes integer, p_reference text, p_client text, p_abonnement text, p_jusqua timestamptz) returns boolean
language plpgsql security invoker set search_path = '' as $$
declare n integer;
begin
  insert into public.paiements (id, user_id, objet, genre, centimes, reference) values (p_id, (select m.user_id from public.membres m where m.user_id = p_qui), coalesce(p_objet, ''), p_genre, coalesce(p_centimes, 0), p_reference) on conflict (id) do nothing;
  get diagnostics n = row_count;
  if n = 0 then return false; end if;
  if not exists (select 1 from public.membres m where m.user_id = p_qui) then return true; end if;
  if p_genre in ('achat', 'abonnement') then
    insert into public.droits as d (user_id, client) values (p_qui, p_client) on conflict (user_id) do update set client = coalesce(excluded.client, d.client), maj_le = now();
  end if;
  if p_genre = 'abonnement' then
    update public.droits set abo_jusqua = greatest(abo_jusqua, p_jusqua), abonnement = coalesce(p_abonnement, abonnement), maj_le = now() where user_id = p_qui;
  elsif p_genre = 'achat' and p_objet = 'premium/vie' then
    update public.droits set a_vie = true, a_vie_source = 'achat', maj_le = now() where user_id = p_qui;
  elsif p_genre = 'achat' then
    insert into public.possessions (user_id, objet, source) values (p_qui, p_objet, 'achat') on conflict (user_id, objet) do update set source = 'achat';
  elsif p_genre = 'fin' then
    update public.droits set abonnement = null, abo_jusqua = least(abo_jusqua, coalesce(p_jusqua, now())), maj_le = now() where user_id = p_qui and abonnement = p_abonnement;
  elsif p_genre = 'rembourse' and p_objet = 'premium/vie' then
    update public.droits set a_vie = false, a_vie_source = null, maj_le = now() where user_id = p_qui and a_vie_source = 'achat';
  elsif p_genre = 'rembourse' and p_objet not like 'premium/%' then
    delete from public.possessions where user_id = p_qui and objet = p_objet and source = 'achat';
  elsif p_genre = 'rembourse' then
    update public.droits set abo_jusqua = now(), maj_le = now() where user_id = p_qui;
  end if;
  return true;
end $$;

do $$ declare f text; begin
  foreach f in array array['nom_membre(uuid)', 'offrir(uuid, uuid[], text, integer)', 'retirer(uuid, uuid, text)', 'droits_admin(uuid)', 'chiffres_admin()', 'demandes_admin()', 'encaisser(text, text, uuid, text, integer, text, text, text, timestamptz)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end $$;

-- Le tableau des inscrits dit aussi qui a le Premium.
create or replace function public.tableau_admin() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(l) order by l.cree_le desc), '[]'::jsonb) from (
    select m.user_id as id, u.email, coalesce(nullif(m.prenom, ''), p.data ->> 'prenom', '') as prenom, m.nom,
      coalesce(m.naissance::text, p.data ->> 'naissance') as naissance, m.nouvelles, m.hote, m.cree_le, m.provisoire_le, m.demande_mdp,
      p.data ->> 'objectif' as objectif, s.nombre as seances, s.derniere,
      prive.est_premium(m.user_id) as premium,
      greatest(u.last_sign_in_at, e.vu, to_timestamp(nullif(a.vu, 0) / 1000.0)) as vu
    from public.membres m
    join auth.users u on u.id = m.user_id
    left join public.documents p on p.user_id = m.user_id and p.nom_table = 'profil' and p.id = 'profil'
    left join lateral (
      select count(*) as nombre, max((d.data ->> 'debut')::bigint) as derniere from public.documents d
      where d.user_id = m.user_id and d.nom_table = 'seances' and d.data ->> 'etat' = 'terminee'
    ) s on true
    left join lateral (select max(d.modifie_le) as vu from public.documents d where d.user_id = m.user_id and d.appareil <> 'admin') a on true
    left join lateral (select max(x.updated_at) as vu from auth.sessions x where x.user_id = m.user_id) e on true
  ) l
$$;

-- Programmes de Coach Rato : une table de plus dans la copie en ligne.
create or replace function public.verifier_document() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare champ text;
begin
  if new.nom_table not in ('prefs', 'clubs', 'machinesPerso', 'exercicesPerso', 'reglagesMachine', 'reglagesExercice', 'dossiers', 'routines', 'seances', 'profil', 'mesures', 'prises', 'alimentsPerso', 'repasPerso', 'mascotte', 'tenues', 'programmes')
    then raise exception 'table inconnue' using errcode = '22023'; end if;
  if new.data is null then return new; end if;
  if jsonb_typeof(new.data) <> 'object' then raise exception 'ligne invalide' using errcode = '22023'; end if;
  champ := case new.nom_table when 'machinesPerso' then 'photo' when 'tenues' then 'image' end;
  if champ is not null and new.data ? champ then
    if jsonb_typeof(new.data -> champ) <> 'string' or not public.image_valable(new.data ->> champ) then raise exception 'image refusée' using errcode = '22023'; end if;
  end if;
  -- Un fichier n'a sa place dans aucun autre champ.
  if (case when champ is null then new.data else new.data - champ end)::text ~* 'data:[a-z]+/[a-z0-9.+-]+;base64,' then raise exception 'fichier refusé' using errcode = '22023'; end if;
  return new;
end $$;
