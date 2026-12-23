-- Comptes sur invitation et copie en ligne du carnet.
-- Personne n'écrit dans `membres` ni `invitations` depuis l'appli : seule la fonction `compte` le fait.

create table public.membres (
  user_id uuid primary key references auth.users (id) on delete cascade,
  hote boolean not null default false,
  recuperation text not null unique,
  cree_le timestamptz not null default now()
);

create table public.invitations (
  code text primary key,
  hote boolean not null default false,
  cree_par uuid references auth.users (id) on delete cascade,
  cree_le timestamptz not null default now(),
  expire_le timestamptz not null default now() + interval '14 days',
  utilise_le timestamptz
);
create index invitations_cree_par on public.invitations (cree_par);

-- Une ligne du téléphone = un document. `version` donne l'ordre d'arrivée : un téléphone demande ce qui suit la dernière qu'il connaît.
create sequence public.documents_version;
create table public.documents (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nom_table text not null check (nom_table ~ '^[a-zA-Z]{1,40}$'),
  id text not null check (length(id) between 1 and 300),
  data jsonb check (octet_length(data::text) < 3000000),
  modifie_le bigint not null,
  appareil text not null check (length(appareil) <= 60),
  version bigint not null default nextval('public.documents_version'),
  primary key (user_id, nom_table, id)
);
create index documents_suite on public.documents (user_id, version);

alter table public.membres enable row level security;
alter table public.invitations enable row level security;
alter table public.documents enable row level security;

revoke all on public.membres, public.invitations, public.documents from anon, authenticated;
revoke all on sequence public.documents_version from anon, authenticated;
grant select (user_id, hote, cree_le) on public.membres to authenticated;
grant select, insert, update on public.documents to authenticated;
grant usage on sequence public.documents_version to authenticated;
grant all on public.membres, public.invitations, public.documents to service_role;
grant all on sequence public.documents_version to service_role;

create policy "chacun voit sa fiche" on public.membres for select to authenticated
  using (user_id = (select auth.uid()));

create policy "chacun lit son carnet" on public.documents for select to authenticated
  using (user_id = (select auth.uid()) and exists (select 1 from public.membres m where m.user_id = (select auth.uid())));
create policy "chacun ajoute à son carnet" on public.documents for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.membres m where m.user_id = (select auth.uid())));
create policy "chacun corrige son carnet" on public.documents for update to authenticated
  using (user_id = (select auth.uid()) and exists (select 1 from public.membres m where m.user_id = (select auth.uid())))
  with check (user_id = (select auth.uid()));

-- Le plus récent gagne. Une heure de téléphone en avance est ramenée à celle du serveur.
-- Le verrou met à la file les envois d'une même personne : aucune version ne peut arriver en retard.
create function public.pousser(docs jsonb, appareil text) returns integer
language plpgsql security invoker set search_path = '' as $$
declare n integer;
begin
  if jsonb_array_length(docs) > 500 then raise exception 'trop de lignes'; end if;
  perform pg_advisory_xact_lock(hashtextextended((select auth.uid())::text, 0));
  insert into public.documents as d (user_id, nom_table, id, data, modifie_le, appareil)
  select (select auth.uid()), x.nom_table, x.id, nullif(x.data, 'null'::jsonb), least(x.modifie_le, (extract(epoch from now()) * 1000)::bigint), pousser.appareil
  from jsonb_to_recordset(docs) as x (nom_table text, id text, data jsonb, modifie_le bigint)
  on conflict (user_id, nom_table, id) do update
    set data = excluded.data, modifie_le = excluded.modifie_le, appareil = excluded.appareil, version = nextval('public.documents_version')
    where excluded.modifie_le >= d.modifie_le;
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.pousser(jsonb, text) from public, anon;
grant execute on function public.pousser(jsonb, text) to authenticated;
