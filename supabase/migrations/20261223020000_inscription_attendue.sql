-- L'authentification crée la ligne avant d'y poser ses marques : le verrou ne peut pas les lire.
-- La fonction `compte` annonce donc l'adresse juste avant, et l'annonce ne sert qu'une fois, dans la minute.
create table public.attendus (email text primary key, annonce_le timestamptz not null default now());
alter table public.attendus enable row level security;
revoke all on public.attendus from anon, authenticated;
grant all on public.attendus to service_role;

create or replace function public.inscription_fermee() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.attendus where email = lower(new.email) and annonce_le > now() - interval '1 minute';
  if not found then raise exception 'inscription sur invitation'; end if;
  return new;
end $$;
revoke all on function public.inscription_fermee() from public, anon, authenticated;
grant execute on function public.inscription_fermee() to supabase_auth_admin;
