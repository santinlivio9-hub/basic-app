-- Inscription libre : une fiche par personne, et de quoi la gérer depuis la page d'administration.
alter table public.membres
  add column prenom text not null default '' check (length(prenom) <= 40),
  add column nom text not null default '' check (length(nom) <= 60),
  add column naissance date,
  -- A accepté de recevoir les nouvelles de l'appli par e-mail.
  add column nouvelles boolean not null default false,
  -- Mot de passe donné par l'administrateur : à changer à la première connexion, et valable 7 jours.
  add column provisoire_le timestamptz,
  add column demande_mdp timestamptz,
  alter column recuperation drop not null;
grant select (prenom, nom, naissance, nouvelles, provisoire_le) on public.membres to authenticated;

-- Tout ce qui suit est réservé à la fonction `compte`, qui vérifie d'abord que l'appelant est administrateur.
-- Ni poids, ni repas, ni mensurations : la page d'administration n'en a pas besoin.
create function public.tableau_admin() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(l) order by l.cree_le desc), '[]'::jsonb) from (
    select m.user_id as id, u.email, coalesce(nullif(m.prenom, ''), p.data ->> 'prenom', '') as prenom, m.nom,
      coalesce(m.naissance::text, p.data ->> 'naissance') as naissance, m.nouvelles, m.hote, m.cree_le, m.provisoire_le, m.demande_mdp,
      p.data ->> 'objectif' as objectif, p.data ->> 'activite' as activite,
      s.nombre as seances, s.derniere, a.vu
    from public.membres m
    join auth.users u on u.id = m.user_id
    left join public.documents p on p.user_id = m.user_id and p.nom_table = 'profil' and p.id = 'profil'
    left join lateral (
      select count(*) as nombre, max((d.data ->> 'debut')::bigint) as derniere from public.documents d
      where d.user_id = m.user_id and d.nom_table = 'seances' and d.data ->> 'etat' = 'terminee'
    ) s on true
    left join lateral (select max(d.modifie_le) as vu from public.documents d where d.user_id = m.user_id and d.appareil <> 'admin') a on true
  ) l
$$;

create function public.seances_admin(qui uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(l) order by l.debut desc), '[]'::jsonb) from (
    select d.data ->> 'nom' as nom, (d.data ->> 'debut')::bigint as debut, (d.data ->> 'fin')::bigint as fin, jsonb_array_length(d.data -> 'exercices') as exercices
    from public.documents d where d.user_id = qui and d.nom_table = 'seances' and d.data ->> 'etat' = 'terminee'
    order by (d.data ->> 'debut')::bigint desc limit 10
  ) l
$$;

-- Dépose des routines dans plusieurs carnets. Même verrou que `pousser` : le téléphone ne peut pas en sauter une.
create function public.deposer(cibles uuid[], docs jsonb) returns integer
language plpgsql security definer set search_path = '' as $$
declare qui uuid; n integer := 0; k integer;
begin
  if jsonb_array_length(docs) > 60 or cardinality(cibles) > 300 then raise exception 'trop de lignes'; end if;
  if exists (select 1 from jsonb_array_elements(docs) x where x ->> 'nom_table' not in ('routines', 'dossiers', 'exercicesPerso', 'machinesPerso')) then raise exception 'table interdite'; end if;
  for qui in select m.user_id from public.membres m where m.user_id = any (cibles) order by m.user_id loop
    perform pg_advisory_xact_lock(hashtextextended(qui::text, 0));
    insert into public.documents (user_id, nom_table, id, data, modifie_le, appareil)
    select qui, x.nom_table, x.id, x.data, (extract(epoch from now()) * 1000)::bigint, 'admin'
    from jsonb_to_recordset(docs) as x (nom_table text, id text, data jsonb)
    on conflict (user_id, nom_table, id) do nothing;
    get diagnostics k = row_count;
    if k > 0 then n := n + 1; end if;
  end loop;
  return n;
end $$;

-- Un nouveau mot de passe coupe les sessions ouvertes ailleurs.
create function public.fermer_sessions(qui uuid) returns void
language sql security definer set search_path = '' as $$ delete from auth.sessions where user_id = qui $$;

revoke all on function public.tableau_admin(), public.seances_admin(uuid), public.deposer(uuid[], jsonb), public.fermer_sessions(uuid) from public, anon, authenticated;
grant execute on function public.tableau_admin(), public.seances_admin(uuid), public.deposer(uuid[], jsonb), public.fermer_sessions(uuid) to service_role;
