-- Limite d'essais, inscription fermée, contrôle des images.

-- Secret du serveur, tiré ici : personne ne le voit. La fonction `compte` y mêle le mot de passe avant de le confier à l'authentification,
-- donc deviner un mot de passe en s'adressant directement à l'authentification ne peut pas marcher : il faut passer par la fonction, qui compte les essais.
create table public.coffre (nom text primary key, valeur text not null);
insert into public.coffre values ('poivre', encode(extensions.gen_random_bytes(32), 'hex'));

create table public.essais (
  cle text primary key,
  debut timestamptz not null default now(),
  nombre integer not null default 0,
  bloque_jusqua timestamptz
);

alter table public.coffre enable row level security;
alter table public.essais enable row level security;
revoke all on public.coffre, public.essais from anon, authenticated;
grant select on public.coffre to service_role;
grant all on public.essais to service_role;

-- Compte un essai. Renvoie 0 s'il est permis, sinon les secondes à attendre. La ligne est verrouillée : des essais simultanés comptent tous.
create function public.tenter(p_cle text, p_maxi integer, p_fenetre interval, p_blocage interval) returns integer
language plpgsql security invoker set search_path = '' as $$
declare e public.essais;
begin
  delete from public.essais where debut < now() - interval '1 day' and coalesce(bloque_jusqua, debut) < now() and cle <> p_cle;
  insert into public.essais (cle) values (p_cle) on conflict (cle) do nothing;
  select * into e from public.essais where cle = p_cle for update;
  if e.bloque_jusqua > now() then return ceil(extract(epoch from e.bloque_jusqua - now())); end if;
  if e.bloque_jusqua is not null or e.debut < now() - p_fenetre then e.nombre := 0; e.debut := now(); end if;
  e.nombre := e.nombre + 1;
  e.bloque_jusqua := case when e.nombre > p_maxi then now() + p_blocage end;
  update public.essais set debut = e.debut, nombre = e.nombre, bloque_jusqua = e.bloque_jusqua where cle = p_cle;
  return case when e.nombre > p_maxi then ceil(extract(epoch from p_blocage)) else 0 end;
end $$;
revoke all on function public.tenter(text, integer, interval, interval) from public, anon, authenticated;
grant execute on function public.tenter(text, integer, interval, interval) to service_role;

-- Un compte ne naît que par la fonction `compte` : elle seule peut poser cette marque.
create function public.inscription_fermee() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if coalesce(new.raw_app_meta_data ->> 'invite', '') <> 'oui' then raise exception 'inscription sur invitation'; end if;
  return new;
end $$;
revoke all on function public.inscription_fermee() from public, anon, authenticated;
grant execute on function public.inscription_fermee() to supabase_auth_admin;
create trigger inscription_fermee before insert on auth.users for each row execute function public.inscription_fermee();

-- JPEG, PNG ou WebP, 2 Mo au plus, et les premiers octets doivent être ceux du type annoncé.
create function public.image_valable(t text) returns boolean
language plpgsql immutable security invoker set search_path = '' as $$
declare genre text; o bytea;
begin
  if length(t) > 2796250 or t !~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/]{16,}={0,2}$' then return false; end if;
  genre := substring(t from '^data:image/([a-z]+);');
  o := decode(substring(split_part(t, ',', 2) from 1 for 16), 'base64');
  return case genre
    when 'jpeg' then substring(o from 1 for 3) = '\xffd8ff'::bytea
    when 'png' then substring(o from 1 for 8) = '\x89504e470d0a1a0a'::bytea
    else substring(o from 1 for 4) = '\x52494646'::bytea and substring(o from 9 for 4) = '\x57454250'::bytea
  end;
end $$;

create function public.verifier_document() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare champ text;
begin
  if new.nom_table not in ('prefs', 'clubs', 'machinesPerso', 'exercicesPerso', 'reglagesMachine', 'reglagesExercice', 'dossiers', 'routines', 'seances', 'profil', 'mesures', 'prises', 'alimentsPerso', 'repasPerso', 'mascotte', 'tenues')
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
revoke all on function public.verifier_document() from public, anon;
revoke all on function public.image_valable(text) from public, anon;
grant execute on function public.verifier_document(), public.image_valable(text) to authenticated, service_role;
create trigger verifier_document before insert or update on public.documents for each row execute function public.verifier_document();
