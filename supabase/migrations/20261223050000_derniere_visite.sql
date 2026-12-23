-- « Vu » : dernière connexion, prolongation de session ou écriture. Les lignes du premier envoi sont datées de 0, elles ne suffisent pas.
create or replace function public.tableau_admin() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(l) order by l.cree_le desc), '[]'::jsonb) from (
    select m.user_id as id, u.email, coalesce(nullif(m.prenom, ''), p.data ->> 'prenom', '') as prenom, m.nom,
      coalesce(m.naissance::text, p.data ->> 'naissance') as naissance, m.nouvelles, m.hote, m.cree_le, m.provisoire_le, m.demande_mdp,
      p.data ->> 'objectif' as objectif, s.nombre as seances, s.derniere,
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
