begin;
CREATE OR REPLACE FUNCTION public.distribution_sortie(p_id bigint, p_magasin integer, p_lignes jsonb, p_obs text, p_force boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare t taches; r text; nm text; l jsonb; tx text := ''; a articles; aid int; q numeric; f numeric; ul text; u uuid[]; mvt jsonb := '[]'::jsonb; note_ligne text;
begin
  select * into t from taches where id = p_id for update; if not found then raise exception 'Tâche introuvable'; end if;
  if auth.uid() is null then raise exception 'Accès refusé'; end if;
  if t.statut = 'fait' or (t.fiche_val ? 'sortie') then raise exception 'Sortie déjà validée'; end if;
  select role::text, nom into r, nm from profiles where id = auth.uid();
  if not (auth.uid() = any(coalesce(tache_destinataires(t), '{}')) or coalesce(r,'') in ('direction','responsable_ops','coordinateur_ops','superviseur_principal','superviseur_nettoyage','superviseur_bagages','chef_nettoyage','chef_bagages','approvisionnement')) then raise exception 'Accès refusé'; end if;
  if p_force is true and (p_magasin is distinct from 2 or t.modele is distinct from 'n_materiel' or t.statut = 'annule') then
    raise exception 'Validation exceptionnelle réservée à la distribution du magasin intérieur';
  end if;
  for l in select * from jsonb_array_elements(coalesce(p_lignes,'[]')) loop
    q := coalesce((l->>'q')::numeric, 0); continue when q <= 0;
    if l->>'a' = 'sac' then
      select ar.id into aid from articles ar left join stock_actuel s on s.article_id = ar.id and s.magasin_id = p_magasin
       where ar.actif and ar.nom ilike 'Sacs poubelle%' order by coalesce(s.stock,0) desc, ar.id limit 1;
    else aid := (l->>'a')::int; end if;
    select * into a from articles where id = aid; if not found then raise exception 'Article inconnu'; end if;
    f := coalesce(nullif(l->>'f','')::numeric, 1); ul := coalesce(nullif(l->>'u',''), a.unite);
    note_ligne := trim(both ' · ' from coalesce(nullif(l->>'d',''),'') || ' · ' || trim(to_char(q,'FM999990.##')) || ' × ' || ul);
    if p_force is true then
      mvt := mvt || jsonb_build_array(jsonb_build_object('a', a.id, 'q', q * f, 'obs', note_ligne));
    else
      insert into mouvements_stock(magasin_id, article_id, type, quantite, jour, tiers, note, saisi_par, saisi_nom, nature, destination, ref)
      values (p_magasin, a.id, 'sortie', q * f, t.jour, coalesce(t.cible,''), note_ligne, auth.uid(), nm, 'Distribution quotidienne', coalesce(t.cible,''), 'distrib:' || p_id);
    end if;
    tx := tx || case when tx = '' then '' else ' · ' end || coalesce(nullif(l->>'l',''), a.nom) || ' : ' || trim(to_char(q, 'FM999990.##')) || ' ' || lower(ul);
  end loop;
  if tx = '' then raise exception 'Aucune quantité sortie'; end if;
  if p_force is true then
    perform mouvement_saisir(jsonb_build_object(
      'magasin_id', p_magasin, 'sens', 'sortie', 'destination', coalesce(nullif(t.cible,''), 'Distribution Nettoyage'),
      'nature', 'Distribution quotidienne', 'jour', t.jour, 'ref', 'distrib:' || p_id,
      'force', true, 'lignes', mvt));
  end if;
  tx := 'Sorties du ' || (select nom from magasins where id = p_magasin) || ' — ' || tx || coalesce('. Observation : ' || nullif(trim(p_obs),''), '');
  update taches set statut = 'en_cours', fiche_val = jsonb_build_object('magasin', p_magasin, 'lignes', p_lignes, 'obs', p_obs, 'texte', tx,
      'sortie', jsonb_build_object('uid', auth.uid(), 'nom', nm, 'le', now())),
    demarre_le = coalesce(demarre_le, now()), demarre_nom = coalesce(demarre_nom, nm), maj_le = now(), maj_nom = nm where id = p_id;
  select array_agg(x) into u from unnest(coalesce(tache_destinataires(t), '{}')) x where x <> auth.uid();
  if u is not null then perform notifier(null, u, 'tache', '📦 Distribution à confirmer · ' || coalesce(t.cible,''), 'Sortie validée par ' || coalesce(nm,'') || '. Confirmez la réception depuis votre compte.', 'tach', p_id::text, auth.uid()); end if;
end $function$;

revoke all on function public.distribution_sortie(bigint,integer,jsonb,text,boolean) from public, anon;
grant execute on function public.distribution_sortie(bigint,integer,jsonb,text,boolean) to authenticated;

create or replace function public.distribution_sortie(p_id bigint, p_magasin integer, p_lignes jsonb, p_obs text)
returns void language sql security definer set search_path = public
as $$ select public.distribution_sortie(p_id, p_magasin, p_lignes, p_obs, false); $$;
commit;
