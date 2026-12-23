-- « Mot de passe oublié » : note la demande sur la fiche, si l'adresse existe. Ne renvoie rien, pour ne pas dire quelles adresses sont inscrites.
create function public.demander_mdp(adresse text) returns void
language sql security definer set search_path = '' as $$
  update public.membres m set demande_mdp = now() from auth.users u where u.id = m.user_id and u.email = lower(adresse)
$$;
revoke all on function public.demander_mdp(text) from public, anon, authenticated;
grant execute on function public.demander_mdp(text) to service_role;
