-- Amis : demandes acceptées, suggestions, séances des amis, bravos et commentaires.
-- Aucune table n'est lisible directement. Une seule porte, `public.amis(quoi, donnees)`, vérifie qui demande et ne rend que ce que cette personne a le droit de voir.
-- D'une séance, un ami voit les exercices, les charges et les répétitions. Jamais les notes, le ressenti (RIR), le club, le poids, les repas ni les mensurations.

create table public.amis_profils (
  user_id uuid primary key references auth.users (id) on delete cascade,
  -- Sans I, O, 0 ni 1 : un code se dicte et se recopie.
  code text not null unique check (code ~ '^[A-HJ-NP-Z2-9]{8}$'),
  pseudo text not null check (length(pseudo) between 1 and 30),
  -- Qui peut trouver cette personne dans les suggestions.
  visible text not null default 'tous' check (visible in ('tous', 'communs', 'personne')),
  -- Ses amis voient ses séances.
  partage boolean not null default true,
  perso text not null default 'rato' check (perso in ('livio', 'rato')),
  -- Vides : la mascotte porte sa tenue d'origine, déjà dans l'appli.
  tete text check (length(tete) <= 160000),
  pied text check (length(pied) <= 420000),
  photo text check (length(photo) <= 160000),
  images_le timestamptz not null default now(),
  -- Bravos et commentaires reçus : lus jusqu'ici.
  vu_le timestamptz not null default now(),
  cree_le timestamptz not null default now()
);

-- Une ligne par paire, toujours dans le même ordre : deux demandes croisées ne peuvent pas en faire deux.
create table public.amities (
  a uuid not null references public.amis_profils (user_id) on delete cascade,
  b uuid not null references public.amis_profils (user_id) on delete cascade,
  demandeur uuid not null,
  etat text not null default 'demande' check (etat in ('demande', 'amis', 'refusee')),
  le timestamptz not null default now(),
  primary key (a, b),
  check (a < b),
  check (demandeur in (a, b))
);
create index amities_b on public.amities (b);

create table public.amis_blocages (
  par uuid not null references auth.users (id) on delete cascade,
  qui uuid not null references auth.users (id) on delete cascade,
  le timestamptz not null default now(),
  primary key (par, qui),
  check (par <> qui)
);
create index amis_blocages_qui on public.amis_blocages (qui);

create table public.bravos (
  auteur uuid not null references public.amis_profils (user_id) on delete cascade,
  seance text not null check (length(seance) between 1 and 300),
  par uuid not null references public.amis_profils (user_id) on delete cascade,
  le timestamptz not null default now(),
  primary key (auteur, seance, par)
);
create index bravos_par on public.bravos (par);

create table public.commentaires (
  id bigint generated always as identity primary key,
  auteur uuid not null references public.amis_profils (user_id) on delete cascade,
  seance text not null check (length(seance) between 1 and 300),
  par uuid not null references public.amis_profils (user_id) on delete cascade,
  texte text not null check (length(texte) between 1 and 300),
  le timestamptz not null default now()
);
create index commentaires_seance on public.commentaires (auteur, seance);
create index commentaires_par on public.commentaires (par);

-- Le texte signalé est copié : l'effacer après coup n'empêche pas d'en juger.
create table public.signalements (
  id bigint generated always as identity primary key,
  par uuid references auth.users (id) on delete set null,
  cible uuid not null references auth.users (id) on delete cascade,
  commentaire bigint references public.commentaires (id) on delete set null,
  texte text not null default '' check (length(texte) <= 300),
  le timestamptz not null default now(),
  traite_le timestamptz
);
create index signalements_cible on public.signalements (cible);
create index signalements_par on public.signalements (par);
create index signalements_commentaire on public.signalements (commentaire);

alter table public.amis_profils enable row level security;
alter table public.amities enable row level security;
alter table public.amis_blocages enable row level security;
alter table public.bravos enable row level security;
alter table public.commentaires enable row level security;
alter table public.signalements enable row level security;
revoke all on public.amis_profils, public.amities, public.amis_blocages, public.bravos, public.commentaires, public.signalements from public, anon, authenticated;
grant all on public.amis_profils, public.amities, public.amis_blocages, public.bravos, public.commentaires, public.signalements to service_role;

-- Lecture prudente des séances ----------------------------------------------------------------
-- Une séance est écrite par le téléphone de quelqu'un d'autre : une valeur de travers ne doit pas casser l'écran de ses amis.

create function prive.nombre(j jsonb) returns numeric
language sql immutable set search_path = '' as $$ select case when jsonb_typeof(j) = 'number' then (j #>> '{}')::numeric end $$;
create function prive.liste(j jsonb) returns jsonb
language sql immutable set search_path = '' as $$ select case when jsonb_typeof(j) = 'array' then j else '[]'::jsonb end $$;
create function prive.ms(t timestamptz) returns bigint
language sql immutable set search_path = '' as $$ select (extract(epoch from t) * 1000)::bigint $$;

create function prive.montrable(d jsonb) returns boolean
language sql stable set search_path = '' as $$
  select coalesce(d ->> 'etat' = 'terminee' and prive.nombre(d -> 'debut') between 0 and (extract(epoch from now()) * 1000 + 86400000), false)
$$;

-- Ce qu'un ami voit d'une séance : une liste fermée de champs, séries validées seulement.
create function prive.seance_amie(qui uuid, p_id text, d jsonb) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'id', p_id, 'nom', left(coalesce(d ->> 'nom', ''), 80), 'debut', prive.nombre(d -> 'debut'), 'fin', prive.nombre(d -> 'fin'),
    'exercices', coalesce((
      select jsonb_agg(jsonb_build_object(
        'exerciceId', left(x.e ->> 'exerciceId', 80), 'machineId', left(x.e ->> 'machineId', 80),
        'nom', (select left(p.data ->> 'nomFr', 80) from public.documents p where p.user_id = qui and p.nom_table = 'exercicesPerso' and p.id = x.e ->> 'exerciceId'),
        'sens', (select left(p.data ->> 'sens', 20) from public.documents p where p.user_id = qui and p.nom_table = 'machinesPerso' and p.id = x.e ->> 'machineId'),
        'series', x.series) order by x.n)
      from (
        select e, n, (
          select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
            'type', case when s ->> 'type' in ('echauffement', 'normale', 'degressive', 'echec') then s ->> 'type' else 'normale' end,
            'charge', case when prive.nombre(s #> '{charge,exact}') is not null then jsonb_build_object('exact', prive.nombre(s #> '{charge,exact}'), 'etiquette', left(s #>> '{charge,etiquette}', 12)) end,
            'reps', prive.nombre(s -> 'reps'), 'dureeS', prive.nombre(s -> 'dureeS'), 'distanceKm', prive.nombre(s -> 'distanceKm'),
            'cote', case when s ->> 'cote' in ('gauche', 'droite') then s ->> 'cote' end)) order by k)
          from jsonb_array_elements(prive.liste(e -> 'series')) with ordinality y (s, k)
          where prive.nombre(s -> 'valideeLe') is not null and k <= 60
        ) as series
        from jsonb_array_elements(prive.liste(d -> 'exercices')) with ordinality z (e, n) where n <= 60
      ) x where x.series is not null), '[]'::jsonb))
$$;

-- La série la plus lourde de chaque exercice, séance par séance, et le record d'avant.
-- Les contrôles de type sont écrits sur place : appeler `nombre` sur des dizaines de milliers de séries prend des secondes.
create function prive.charges(qui uuid) returns table (id text, debut numeric, exercice text, machine text, exact numeric, etiquette text, reps numeric, avant numeric)
language sql stable set search_path = '' as $$
  with e as materialized (
    select d.id, (d.data ->> 'debut')::numeric as debut, x ->> 'exerciceId' as exercice, x ->> 'machineId' as machine, case when jsonb_typeof(x -> 'series') = 'array' then x -> 'series' else '[]'::jsonb end as series
    from public.documents d, jsonb_array_elements(prive.liste(d.data -> 'exercices')) x
    where d.user_id = qui and d.nom_table = 'seances' and prive.montrable(d.data)
  ), s as (
    select e.id, e.debut, left(e.exercice, 80) as exercice, left(e.machine, 80) as machine, left(y #>> '{charge,etiquette}', 12) as etiquette,
      case when jsonb_typeof(y #> '{charge,exact}') = 'number' then (y #>> '{charge,exact}')::numeric end as exact, case when jsonb_typeof(y -> 'reps') = 'number' then (y ->> 'reps')::numeric end as reps
    from e, jsonb_array_elements(e.series) y
    where jsonb_typeof(y -> 'valideeLe') = 'number' and y ->> 'type' is distinct from 'echauffement'
  ), h as (
    select distinct on (s.id, s.exercice) s.* from s where s.exact > 0 and s.reps > 0 and s.exercice is not null order by s.id, s.exercice, s.exact desc, s.reps desc
  )
  select h.id, h.debut, h.exercice, h.machine, h.exact, h.etiquette, h.reps, max(h.exact) over (partition by h.exercice order by h.debut, h.id rows between unbounded preceding and 1 preceding) from h
$$;

-- Qui voit quoi -------------------------------------------------------------------------------

create function prive.ses_amis(qui uuid) returns setof uuid
language sql stable set search_path = '' as $$
  select x.b from public.amities x where x.a = qui and x.etat = 'amis' union all select x.a from public.amities x where x.b = qui and x.etat = 'amis'
$$;
create function prive.bloques(x uuid, y uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (select 1 from public.amis_blocages k where (k.par = x and k.qui = y) or (k.par = y and k.qui = x))
$$;
create function prive.sont_amis(x uuid, y uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (select 1 from public.amities l where l.a = least(x, y) and l.b = greatest(x, y) and l.etat = 'amis')
$$;
-- Sa photo se montre à ses amis, et à la personne à qui il a envoyé une demande. Les autres voient sa mascotte.
create function prive.voit_photo(moi uuid, qui uuid) returns boolean
language sql stable set search_path = '' as $$
  select moi = qui or exists (select 1 from public.amities l where l.a = least(moi, qui) and l.b = greatest(moi, qui) and (l.etat = 'amis' or (l.etat = 'demande' and l.demandeur = qui)))
$$;
-- Une personne telle que `moi` la voit. `v` change avec son image : le téléphone ne la redemande pas pour rien. Vide, c'est la mascotte d'origine.
create function prive.personne(moi uuid, p public.amis_profils) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object('id', p.user_id, 'pseudo', p.pseudo, 'perso', p.perso,
    'v', case when p.photo is not null and prive.voit_photo(moi, p.user_id) then 'p' || prive.ms(p.images_le) when p.tete is not null then 't' || prive.ms(p.images_le) else '' end)
$$;
create function prive.communs(x uuid, y uuid) returns integer
language sql stable set search_path = '' as $$ select count(*)::integer from (select prive.ses_amis(x) intersect select prive.ses_amis(y)) c $$;

-- La séance existe, et `moi` a le droit de la voir.
create function prive.seance_vue(moi uuid, qui uuid, p_id text) returns jsonb
language sql stable set search_path = '' as $$
  select prive.seance_amie(qui, d.id, d.data) from public.documents d join public.amis_profils p on p.user_id = d.user_id
  where d.user_id = qui and d.nom_table = 'seances' and d.id = p_id and prive.montrable(d.data) and (moi = qui or (p.partage and prive.sont_amis(moi, qui)))
$$;

-- Les écrans ----------------------------------------------------------------------------------

create function prive.amis_accueil(moi uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare p public.amis_profils; r jsonb; fil jsonb; records jsonb; depuis bigint := prive.ms(now() - interval '60 days');
begin
  select * into p from public.amis_profils x where x.user_id = moi;
  if p.user_id is null then return jsonb_build_object('moi', null); end if;

  -- Les 25 dernières séances des amis, sur 60 jours. `modifie_le` d'abord : il évite d'ouvrir tout l'historique.
  select coalesce(jsonb_agg(l.x order by l.debut desc), '[]'::jsonb) into fil from (
    select prive.nombre(d.data -> 'debut') as debut, prive.seance_amie(d.user_id, d.id, d.data) || jsonb_build_object('qui', d.user_id,
      'bravos', (select count(*) from public.bravos v where v.auteur = d.user_id and v.seance = d.id),
      'moi', exists (select 1 from public.bravos v where v.auteur = d.user_id and v.seance = d.id and v.par = moi),
      'commentaires', (select count(*) from public.commentaires c where c.auteur = d.user_id and c.seance = d.id and not prive.bloques(moi, c.par))) as x
    from public.documents d join public.amis_profils q on q.user_id = d.user_id and q.partage
    where d.user_id in (select prive.ses_amis(moi)) and d.nom_table = 'seances' and d.modifie_le > depuis and prive.montrable(d.data) and prive.nombre(d.data -> 'debut') > depuis
    order by 1 desc limit 25
  ) l;
  -- Les charges records de ces séances-là.
  select coalesce(jsonb_agg(jsonb_build_object('qui', q.qui, 'seance', c.id, 'exerciceId', c.exercice, 'machineId', c.machine, 'charge', c.etiquette, 'reps', c.reps, 'avant', c.avant)), '[]'::jsonb) into records
  from (select (f ->> 'qui')::uuid as qui, array_agg(f ->> 'id') as ids from jsonb_array_elements(fil) f group by 1) q, lateral prive.charges(q.qui) c
  where c.exact > c.avant + 0.05 and c.id = any (q.ids);

  select jsonb_build_object(
    'moi', prive.personne(moi, p) || jsonb_build_object('code', p.code, 'visible', p.visible, 'partage', p.partage, 'photo', p.photo is not null, 'vu', prive.ms(p.vu_le)),
    'amis', coalesce((select jsonb_agg(prive.personne(moi, q) || jsonb_build_object('partage', q.partage, 'depuis', prive.ms(l.le), 'demande', l.demandeur = moi) order by lower(q.pseudo))
      from public.amities l join public.amis_profils q on q.user_id = case when l.a = moi then l.b else l.a end where moi in (l.a, l.b) and l.etat = 'amis'), '[]'::jsonb),
    'recues', coalesce((select jsonb_agg(prive.personne(moi, q) || jsonb_build_object('le', prive.ms(l.le), 'communs', prive.communs(moi, q.user_id)) order by l.le desc)
      from public.amities l join public.amis_profils q on q.user_id = l.demandeur where moi in (l.a, l.b) and l.etat = 'demande' and l.demandeur <> moi), '[]'::jsonb),
    -- Un refus ne se dit pas : la demande reste « envoyée ».
    'envoyees', coalesce((select jsonb_agg(prive.personne(moi, q) || jsonb_build_object('le', prive.ms(l.le)) order by l.le desc)
      from public.amities l join public.amis_profils q on q.user_id = case when l.a = moi then l.b else l.a end where l.demandeur = moi and l.etat in ('demande', 'refusee')), '[]'::jsonb),
    'suggestions', coalesce((select jsonb_agg(prive.personne(moi, s.q) || jsonb_build_object('communs', s.communs) order by s.communs desc, (s.q).cree_le desc) from (
        select q, prive.communs(moi, q.user_id) as communs from public.amis_profils q
        where q.user_id <> moi and q.visible <> 'personne' and not prive.bloques(moi, q.user_id)
          and not exists (select 1 from public.amities l where l.a = least(moi, q.user_id) and l.b = greatest(moi, q.user_id))
        order by 2 desc, q.cree_le desc limit 60) s where (s.q).visible = 'tous' or s.communs > 0), '[]'::jsonb),
    'bloques', coalesce((select jsonb_agg(jsonb_build_object('id', q.user_id, 'pseudo', q.pseudo) order by lower(q.pseudo)) from public.amis_blocages k join public.amis_profils q on q.user_id = k.qui where k.par = moi), '[]'::jsonb),
    'fil', fil, 'records', records,
    'nouvelles', coalesce((select jsonb_agg(n.x order by n.le desc) from (
        select v.le, prive.personne(moi, q) || jsonb_build_object('genre', 'bravo', 'seance', v.seance, 'nom', left(d.data ->> 'nom', 80), 'le', prive.ms(v.le), 'neuf', v.le > p.vu_le) as x
        from public.bravos v join public.amis_profils q on q.user_id = v.par join public.documents d on d.user_id = moi and d.nom_table = 'seances' and d.id = v.seance and d.data is not null
        where v.auteur = moi and v.par <> moi and not prive.bloques(moi, v.par)
        union all
        select c.le, prive.personne(moi, q) || jsonb_build_object('genre', 'commentaire', 'seance', c.seance, 'nom', left(d.data ->> 'nom', 80), 'texte', c.texte, 'le', prive.ms(c.le), 'neuf', c.le > p.vu_le)
        from public.commentaires c join public.amis_profils q on q.user_id = c.par join public.documents d on d.user_id = moi and d.nom_table = 'seances' and d.id = c.seance and d.data is not null
        where c.auteur = moi and c.par <> moi and not prive.bloques(moi, c.par)
        order by 1 desc limit 30) n), '[]'::jsonb)
  ) into r;
  return r;
end $$;

-- La page de quelqu'un. Sans amitié : son nom, sa mascotte et les amis en commun, rien d'autre.
create function prive.amis_profil(moi uuid, qui uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare p public.amis_profils; l public.amities; r jsonb;
begin
  select * into p from public.amis_profils x where x.user_id = qui;
  if p.user_id is null or prive.bloques(moi, qui) then raise exception 'inconnu' using errcode = 'P0001'; end if;
  select * into l from public.amities x where x.a = least(moi, qui) and x.b = greatest(moi, qui);
  r := prive.personne(moi, p) || jsonb_build_object('communs', prive.communs(moi, qui), 'lien',
    case when moi = qui then 'moi' when l.etat = 'amis' then 'amis' when l.demandeur = moi then 'envoyee' when l.etat = 'demande' then 'recue' else '' end);
  if moi <> qui and l.etat is distinct from 'amis' then
    -- Ni trouvable ni en lien : on ne confirme pas que cette personne existe.
    if l.a is null and (p.visible = 'personne' or (p.visible = 'communs' and (r ->> 'communs')::integer = 0)) then raise exception 'inconnu' using errcode = 'P0001'; end if;
    return r;
  end if;
  r := r || jsonb_build_object('depuis', prive.ms(l.le), 'partage', p.partage or moi = qui);
  if not (p.partage or moi = qui) then return r; end if;
  return r || jsonb_build_object(
    'total', (select count(*) from public.documents d where d.user_id = qui and d.nom_table = 'seances' and prive.montrable(d.data)),
    'jours', coalesce((select jsonb_agg(jsonb_build_array(prive.nombre(d.data -> 'debut'), greatest(0, least(coalesce(prive.nombre(d.data -> 'fin') - prive.nombre(d.data -> 'debut'), 0), 21600000)))) from public.documents d
      where d.user_id = qui and d.nom_table = 'seances' and prive.montrable(d.data) and prive.nombre(d.data -> 'debut') > prive.ms(now() - interval '91 days')), '[]'::jsonb),
    'seances', coalesce((select jsonb_agg(x.s order by x.debut desc) from (select prive.nombre(d.data -> 'debut') as debut, prive.seance_amie(qui, d.id, d.data) as s from public.documents d
      where d.user_id = qui and d.nom_table = 'seances' and prive.montrable(d.data) order by 1 desc limit 10) x), '[]'::jsonb),
    'meilleurs', coalesce((select jsonb_agg(to_jsonb(m) - 'exact' order by m.fois desc, m.exact desc) from (
        select distinct on (c.exercice) c.exercice as "exerciceId", c.machine as "machineId", c.exact, c.etiquette as charge, c.reps, c.debut as le, count(*) over (partition by c.exercice) as fois,
          (select left(e.data ->> 'nomFr', 80) from public.documents e where e.user_id = qui and e.nom_table = 'exercicesPerso' and e.id = c.exercice) as nom
        from prive.charges(qui) c order by c.exercice, c.exact desc, c.reps desc, c.debut) m), '[]'::jsonb));
end $$;

create function prive.amis_seance(moi uuid, qui uuid, p_id text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare s jsonb := prive.seance_vue(moi, qui, p_id); p public.amis_profils;
begin
  if s is null then raise exception 'seance' using errcode = 'P0001'; end if;
  select * into p from public.amis_profils x where x.user_id = qui;
  return s || jsonb_build_object('auteur', prive.personne(moi, p),
    'records', coalesce((select jsonb_agg(jsonb_build_object('exerciceId', c.exercice, 'machineId', c.machine, 'charge', c.etiquette, 'reps', c.reps, 'avant', c.avant)) from prive.charges(qui) c where c.id = p_id and c.exact > c.avant + 0.05), '[]'::jsonb),
    'bravos', coalesce((select jsonb_agg(prive.personne(moi, q) order by v.le) from public.bravos v join public.amis_profils q on q.user_id = v.par where v.auteur = qui and v.seance = p_id and not prive.bloques(moi, v.par)), '[]'::jsonb),
    'commentaires', coalesce((select jsonb_agg(prive.personne(moi, q) || jsonb_build_object('numero', c.id, 'texte', c.texte, 'le', prive.ms(c.le)) order by c.id) from public.commentaires c join public.amis_profils q on q.user_id = c.par
      where c.auteur = qui and c.seance = p_id and not prive.bloques(moi, c.par)), '[]'::jsonb));
end $$;

-- Les gestes ----------------------------------------------------------------------------------

create function prive.amis_code() returns text
language plpgsql volatile set search_path = '' as $$
declare lettres constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; c text;
begin
  loop
    -- Tirage du noyau, pas `random()` : un code ne se devine pas. 32 lettres, donc aucun biais.
    select string_agg(substr(lettres, 1 + get_byte(o.t, i) % 32, 1), '') into c from (select decode(replace(gen_random_uuid()::text, '-', ''), 'hex') as t) o, unnest(array[0, 1, 2, 3, 10, 11, 12, 13]) i;
    exit when not exists (select 1 from public.amis_profils p where p.code = c);
  end loop;
  return c;
end $$;

-- Trop d'un coup : on attend. Le compteur est celui des connexions (`tenter`).
create function prive.freiner(moi uuid, quoi text, maxi integer, fenetre interval) returns void
language plpgsql volatile set search_path = '' as $$
begin
  if public.tenter('amis:' || quoi || ':' || moi, maxi, fenetre, fenetre) > 0 then raise exception 'trop' using errcode = 'P0001'; end if;
end $$;

create function prive.amis_agir(moi uuid, quoi text, d jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  p public.amis_profils; q public.amis_profils; l public.amities; qui uuid; t text; n bigint;
begin
  if quoi = 'rejoindre' then
    t := left(trim(regexp_replace(coalesce(nullif(trim(d ->> 'pseudo'), ''), (select m.prenom from public.membres m where m.user_id = moi), ''), '\s+', ' ', 'g')), 30);
    insert into public.amis_profils (user_id, code, pseudo, visible, partage, perso)
    values (moi, prive.amis_code(), coalesce(nullif(t, ''), 'Sans nom'), coalesce(d ->> 'visible', 'tous'), coalesce((d ->> 'partage')::boolean, true), coalesce(d ->> 'perso', 'rato')) on conflict (user_id) do nothing;
    return null;
  end if;

  select * into p from public.amis_profils x where x.user_id = moi;
  if p.user_id is null then raise exception 'absent' using errcode = 'P0001'; end if;

  -- Les réglages et l'image, qui ne touchent que soi.
  if quoi = 'regler' then
    t := left(trim(regexp_replace(coalesce(d ->> 'pseudo', p.pseudo), '\s+', ' ', 'g')), 30);
    update public.amis_profils set pseudo = coalesce(nullif(t, ''), pseudo), visible = coalesce(d ->> 'visible', visible), partage = coalesce((d ->> 'partage')::boolean, partage) where user_id = moi;
    return null;
  elsif quoi = 'mascotte' then
    perform prive.freiner(moi, 'image', 60, '1 hour');
    if (d ->> 'tete' is not null and not public.image_valable(d ->> 'tete')) or (d ->> 'pied' is not null and not public.image_valable(d ->> 'pied')) then raise exception 'image' using errcode = 'P0001'; end if;
    update public.amis_profils set perso = coalesce(d ->> 'perso', perso), tete = d ->> 'tete', pied = d ->> 'pied', images_le = clock_timestamp() where user_id = moi;
    return null;
  elsif quoi = 'photo' then
    perform prive.freiner(moi, 'image', 60, '1 hour');
    if d ->> 'photo' is not null and not public.image_valable(d ->> 'photo') then raise exception 'image' using errcode = 'P0001'; end if;
    update public.amis_profils set photo = d ->> 'photo', images_le = clock_timestamp() where user_id = moi;
    return null;
  elsif quoi = 'vu' then
    update public.amis_profils set vu_le = now() where user_id = moi;
    return null;
  -- Quitter : tout ce qui concerne les amis disparaît, le compte et le carnet restent.
  elsif quoi = 'quitter' then
    delete from public.amis_profils where user_id = moi;
    return null;
  elsif quoi = 'effacer' then
    delete from public.commentaires c where c.id = (d ->> 'numero')::bigint and moi in (c.par, c.auteur);
    return null;
  end if;

  -- Un code désigne quelqu'un sans passer par les suggestions.
  if d ->> 'code' is not null then
    perform prive.freiner(moi, 'code', 40, '1 hour');
    select * into q from public.amis_profils x where x.code = upper(regexp_replace(d ->> 'code', '[^A-Za-z0-9]', '', 'g'));
    -- Rendu, pas levé : une erreur levée annulerait aussi le compte des essais.
    if q.user_id is null then return jsonb_build_object('erreur', 'code'); end if;
  else
    select * into q from public.amis_profils x where x.user_id = (d ->> 'qui')::uuid;
  end if;
  qui := q.user_id;
  if qui is null then
    -- Débloquer quelqu'un qui a quitté les amis reste possible.
    if quoi = 'bloquer' and d ->> 'oui' = 'false' then delete from public.amis_blocages k where k.par = moi and k.qui = (d ->> 'qui')::uuid; return null; end if;
    raise exception 'inconnu' using errcode = 'P0001';
  end if;
  if qui = moi and quoi not in ('commenter') then raise exception 'soi' using errcode = 'P0001'; end if;
  if quoi <> 'bloquer' and prive.bloques(moi, qui) then raise exception 'inconnu' using errcode = 'P0001'; end if;

  -- Une paire se modifie à un seul à la fois : deux demandes croisées deviennent une amitié.
  perform pg_advisory_xact_lock(hashtextextended('amis' || least(moi, qui) || greatest(moi, qui), 0));
  select * into l from public.amities x where x.a = least(moi, qui) and x.b = greatest(moi, qui);

  if quoi = 'chercher' then
    return prive.personne(moi, q) || jsonb_build_object('communs', prive.communs(moi, qui), 'lien', case when l.etat = 'amis' then 'amis' when l.demandeur = moi then 'envoyee' when l.etat = 'demande' then 'recue' else '' end);
  elsif quoi = 'demander' then
    if l.a is null then
      -- Sans code, on ne demande qu'à quelqu'un qu'on peut trouver.
      if d ->> 'code' is null and (q.visible = 'personne' or (q.visible = 'communs' and prive.communs(moi, qui) = 0)) then raise exception 'inconnu' using errcode = 'P0001'; end if;
      perform prive.freiner(moi, 'demande', 60, '1 day');
      insert into public.amities (a, b, demandeur) values (least(moi, qui), greatest(moi, qui), moi);
      return jsonb_build_object('lien', 'envoyee', 'pseudo', q.pseudo);
    elsif l.etat = 'amis' or l.demandeur <> moi then
      -- L'autre avait déjà demandé, même si je l'avais refusé : c'est d'accord des deux côtés.
      update public.amities set etat = 'amis', le = case when l.etat = 'amis' then le else now() end where a = l.a and b = l.b;
      return jsonb_build_object('lien', 'amis', 'pseudo', q.pseudo);
    elsif l.etat = 'refusee' and l.le < now() - interval '30 days' then
      update public.amities set etat = 'demande', le = now() where a = l.a and b = l.b;
    end if;
    return jsonb_build_object('lien', 'envoyee', 'pseudo', q.pseudo);
  elsif quoi = 'repondre' then
    if l.a is null or l.etat = 'amis' or l.demandeur = moi then raise exception 'inconnu' using errcode = 'P0001'; end if;
    update public.amities set etat = case when (d ->> 'oui')::boolean then 'amis' else 'refusee' end, le = now() where a = l.a and b = l.b;
    return null;
  elsif quoi = 'retirer' then
    -- Une demande refusée garde sa trace : l'annuler ne permet pas de redemander tout de suite.
    delete from public.amities where a = l.a and b = l.b and etat <> 'refusee';
    return null;
  elsif quoi = 'bloquer' then
    if (d ->> 'oui')::boolean then
      insert into public.amis_blocages (par, qui) values (moi, qui) on conflict do nothing;
      delete from public.amities where a = l.a and b = l.b;
      delete from public.bravos v where (v.auteur = moi and v.par = qui) or (v.auteur = qui and v.par = moi);
      delete from public.commentaires c where (c.auteur = moi and c.par = qui) or (c.auteur = qui and c.par = moi);
    else
      delete from public.amis_blocages k where k.par = moi and k.qui = q.user_id;
    end if;
    return null;
  elsif quoi = 'signaler' then
    perform prive.freiner(moi, 'signaler', 20, '1 day');
    if d ->> 'numero' is not null then
      select c.id, c.texte into n, t from public.commentaires c where c.id = (d ->> 'numero')::bigint and c.par = q.user_id and prive.seance_vue(moi, c.auteur, c.seance) is not null;
      if n is null then raise exception 'inconnu' using errcode = 'P0001'; end if;
    elsif l.a is null and q.visible = 'personne' then raise exception 'inconnu' using errcode = 'P0001';
    end if;
    if not exists (select 1 from public.signalements g where g.par = moi and g.cible = q.user_id and g.commentaire is not distinct from n and g.traite_le is null) then
      insert into public.signalements (par, cible, commentaire, texte) values (moi, qui, n, coalesce(t, ''));
    end if;
    return null;
  elsif quoi in ('bravo', 'commenter') then
    if prive.seance_vue(moi, qui, d ->> 'seance') is null then raise exception 'seance' using errcode = 'P0001'; end if;
    if quoi = 'bravo' then
      if (d ->> 'oui')::boolean then insert into public.bravos (auteur, seance, par) values (qui, d ->> 'seance', moi) on conflict do nothing;
      else delete from public.bravos v where v.auteur = q.user_id and v.seance = d ->> 'seance' and v.par = moi; end if;
      return null;
    end if;
    t := left(trim(regexp_replace(coalesce(d ->> 'texte', ''), '\s+', ' ', 'g')), 300);
    if t = '' then raise exception 'texte' using errcode = 'P0001'; end if;
    perform prive.freiner(moi, 'commenter', 40, '1 hour');
    insert into public.commentaires (auteur, seance, par, texte) values (qui, d ->> 'seance', moi, t) returning commentaires.id into n;
    return jsonb_build_object('numero', n);
  end if;
  raise exception 'action' using errcode = 'P0001';
end $$;

-- Images demandées par le téléphone : 40 au plus par appel. `grand` : la mascotte en pied, pour une page de profil.
create function prive.amis_images(moi uuid, ids jsonb, grand boolean) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', p.user_id, 'v', prive.personne(moi, p) ->> 'v',
    'image', case when grand then p.pied when p.photo is not null and prive.voit_photo(moi, p.user_id) then p.photo else p.tete end)), '[]'::jsonb)
  from public.amis_profils p
  where p.user_id::text in (select x from jsonb_array_elements_text(prive.liste(ids)) with ordinality y (x, n) where n <= 40) and not prive.bloques(moi, p.user_id)
    and (p.user_id = moi or p.visible <> 'personne' or exists (select 1 from public.amities l where l.a = least(moi, p.user_id) and l.b = greatest(moi, p.user_id))
      or exists (select 1 from public.commentaires c where c.par = p.user_id and (c.auteur = moi or prive.sont_amis(moi, c.auteur))) or exists (select 1 from public.bravos v where v.par = p.user_id and (v.auteur = moi or prive.sont_amis(moi, v.auteur))))
$$;

-- La porte. Elle dit qui parle d'après la session, jamais d'après ce que le téléphone envoie.
create function prive.amis(quoi text, d jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare moi uuid := (select auth.uid()); r jsonb;
begin
  if moi is null or not exists (select 1 from public.membres m where m.user_id = moi) then raise exception 'interdit' using errcode = '42501'; end if;
  if jsonb_typeof(d) is distinct from 'object' or octet_length(d::text) > 700000 then raise exception 'action' using errcode = 'P0001'; end if;
  if quoi = 'accueil' then return prive.amis_accueil(moi); end if;
  if quoi = 'profil' then return prive.amis_profil(moi, (d ->> 'qui')::uuid); end if;
  if quoi = 'seance' then return prive.amis_seance(moi, (d ->> 'qui')::uuid, d ->> 'seance'); end if;
  if quoi = 'images' then return prive.amis_images(moi, d -> 'ids', coalesce((d ->> 'grand')::boolean, false)); end if;
  r := prive.amis_agir(moi, quoi, d);
  return coalesce(r, '{}'::jsonb);
exception
  -- Une valeur de travers (identifiant, choix inconnu, image trop lourde) : une réponse simple, sans détail de la base.
  when invalid_text_representation or check_violation or not_null_violation or numeric_value_out_of_range or untranslatable_character then raise exception 'action' using errcode = 'P0001';
end $$;

revoke all on all functions in schema prive from public, anon;
grant execute on function prive.amis(text, jsonb) to authenticated;

create function public.amis(quoi text, donnees jsonb default '{}'::jsonb) returns jsonb
language sql volatile security invoker set search_path = '' as $$ select prive.amis(amis.quoi, amis.donnees) $$;
revoke all on function public.amis(text, jsonb) from public, anon;
grant execute on function public.amis(text, jsonb) to authenticated;

-- L'administration ----------------------------------------------------------------------------

create function public.signalements_admin() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'cible', s.cible, 'nom', public.nom_membre(s.cible), 'pseudo', p.pseudo, 'par', case when s.par is null then '' else public.nom_membre(s.par) end,
    'genre', case when s.commentaire is null and s.texte = '' then 'profil' else 'commentaire' end, 'texte', s.texte, 'present', s.commentaire is not null,
    'photo', case when s.texte = '' then p.photo end, 'le', s.le) order by s.id desc), '[]'::jsonb)
  from public.signalements s left join public.amis_profils p on p.user_id = s.cible where s.traite_le is null
$$;

-- `retirer` : efface ce qui est en cause (le commentaire, ou la photo et le nom affiché). Sinon, classé sans suite.
create function public.moderer(par uuid, numero bigint, retirer boolean) returns void
language plpgsql security invoker set search_path = '' as $$
declare s public.signalements;
begin
  select * into s from public.signalements x where x.id = numero and x.traite_le is null for update;
  if s.id is null then raise exception 'traitee'; end if;
  if retirer then
    if s.texte <> '' then delete from public.commentaires c where c.id = s.commentaire;
    else update public.amis_profils x set photo = null, images_le = clock_timestamp(), pseudo = coalesce((select nullif(left(trim(m.prenom), 30), '') from public.membres m where m.user_id = s.cible), 'Sans nom') where x.user_id = s.cible; end if;
  end if;
  update public.signalements x set traite_le = now() where x.id = numero;
  insert into public.journal_admin (qui, action, cible, detail) values (par, 'moderer', public.nom_membre(s.cible), case when not retirer then 'signalement classé' when s.texte <> '' then 'commentaire retiré' else 'photo et nom remis à zéro' end);
end $$;
revoke all on function public.signalements_admin(), public.moderer(uuid, bigint, boolean) from public, anon, authenticated;
grant execute on function public.signalements_admin(), public.moderer(uuid, bigint, boolean) to service_role;
