-- Réponses de l'IA : on compte les demandes et les jetons, jamais ce qui est écrit.
create table public.ia_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  jour date not null,
  demandes integer not null default 0,
  entree bigint not null default 0,
  sortie bigint not null default 0,
  primary key (user_id, jour)
);
alter table public.ia_usage enable row level security;
revoke all on public.ia_usage from public, anon, authenticated;
grant select, insert, update, delete on public.ia_usage to service_role;
create index ia_usage_jour on public.ia_usage (jour);

-- Une demande de plus : ce qu'il reste après elle, -1 si la personne est au bout, -2 si l'appli entière l'est. L'hôte ne compte pas dans le total.
create function public.compter_ia(p_qui uuid, p_maxi integer, p_total integer, p_hote boolean) returns integer
language plpgsql security invoker set search_path = '' as $$
declare j date := (now() at time zone 'Europe/Paris')::date; n integer;
begin
  -- Deux demandes au même instant passent l'une après l'autre.
  perform pg_advisory_xact_lock(hashtext('ia_usage'));
  if not p_hote and (select coalesce(sum(u.demandes), 0) from public.ia_usage u join public.membres m on m.user_id = u.user_id where u.jour = j and not m.hote) >= p_total then return -2; end if;
  insert into public.ia_usage (user_id, jour) values (p_qui, j) on conflict do nothing;
  update public.ia_usage set demandes = demandes + 1 where user_id = p_qui and jour = j and demandes < p_maxi returning demandes into n;
  return case when n is null then -1 else p_maxi - n end;
end $$;
-- Après la réponse : les jetons utilisés. Une demande qui a échoué (`p_rendre`) ne compte pas.
create function public.payer_ia(p_qui uuid, p_entree bigint, p_sortie bigint, p_rendre boolean) returns void
language sql security invoker set search_path = '' as $$
  update public.ia_usage set entree = entree + p_entree, sortie = sortie + p_sortie, demandes = greatest(0, demandes - case when p_rendre then 1 else 0 end)
  where user_id = p_qui and jour = (now() at time zone 'Europe/Paris')::date
$$;
revoke all on function public.compter_ia(uuid, integer, integer, boolean) from public, anon, authenticated;
revoke all on function public.payer_ia(uuid, bigint, bigint, boolean) from public, anon, authenticated;
grant execute on function public.compter_ia(uuid, integer, integer, boolean) to service_role;
grant execute on function public.payer_ia(uuid, bigint, bigint, boolean) to service_role;
