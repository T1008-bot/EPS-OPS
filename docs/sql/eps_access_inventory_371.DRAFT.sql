-- REVIEW ONLY. Full inventory is distinct from explicitly assigned tasks.
begin;
create function eps_access371.inventory_task(p_mid integer,p_tache bigint) returns boolean language sql stable security definer set search_path='' as $$
 select eps_access371.stores_full() or
 (eps_access371.store_scope(p_mid) and coalesce(eps_access371.active_role() in ('superviseur_nettoyage','superviseur_bagages'),false) and exists(
 select 1 from public.taches t where t.id=p_tache and t.modele in ('bilan_mag:'||p_mid,'bilan_mag:'||p_mid||':verif') and t.statut in ('a_faire','en_cours') and
 (t.assigne_uid=auth.uid() or (t.assigne_uid is null and auth.uid()=any(coalesce(public.tache_destinataires(t),'{}'::uuid[]))))))
$$;
create function eps_access371.require_inventory(p_mid integer,p_tache bigint) returns void language plpgsql stable security definer set search_path='' as $$
begin if not eps_access371.inventory_task(p_mid,p_tache) then raise exception using errcode='42501',message='Inventaire réservé à un responsable habilité ou à sa tâche attribuée.';end if;end $$;
create function public.eps_stock_task371(p_mid integer,p_tache bigint default null) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare j jsonb;v jsonb;
begin
 perform eps_access371.require_inventory(p_mid,p_tache);
 select coalesce(jsonb_object_agg(a.id,coalesce(m.stock,0)),'{}') into j from public.articles a
 left join (select article_id,sum(case when type='entree' then quantite else -quantite end) stock from public.mouvements_stock where magasin_id=p_mid group by article_id) m on m.article_id=a.id where a.actif;
 select coalesce(jsonb_agg(article_id),'[]') into v from public.stock_verifs where magasin_id=p_mid and not resolu;
 return jsonb_build_object('instant',statement_timestamp(),'stock',j,'verifs',v);
end $$;
revoke all on function eps_access371.inventory_task(integer,bigint),eps_access371.require_inventory(integer,bigint),public.eps_stock_task371(integer,bigint) from public,anon;
grant execute on function public.eps_stock_task371(integer,bigint) to authenticated;
-- Exact trusted task path: preserve previously allowed baggage supervisors in
-- cleaning-material distribution. No arbitrary inventory movement authority.
create function eps_access371.distribution_task(p_id bigint,p_mid integer) returns boolean language sql stable security definer set search_path='' as $$
 select eps_access371.stores_full() or (coalesce(eps_access371.active_role() in ('superviseur_nettoyage','superviseur_bagages','chef_nettoyage','chef_bagages'),false) and p_mid in (1,2) and eps_access371.store_scope(p_mid) and exists(
 select 1 from public.taches t where t.id=p_id and t.modele='n_materiel' and not coalesce(t.speciale,false) and t.statut in ('a_faire','en_cours') and (t.assigne_uid is null or t.assigne_uid=auth.uid()) and not coalesce(t.fiche_val?'sortie',false)))
$$;
create function eps_access371.require_distribution(p_id bigint,p_mid integer) returns void language plpgsql stable security definer set search_path='' as $$
begin if not eps_access371.distribution_task(p_id,p_mid) then raise exception using errcode='42501',message='Distribution hors tâche autorisée.';end if;end $$;
-- Marker is transaction-local and installed only in existing checked server
-- distribution function. Also check all actual task/warehouse/type attributes.
-- Never accept a body-supplied marker or allow another stock operation.
create function eps_access371.require_movement(p jsonb) returns void language plpgsql stable security definer set search_path='' as $$
declare marker text:=coalesce(current_setting('eps_access371.distribution_id',true),'');
begin
 if eps_access371.stores_full() then return;end if;
 if marker!~'^[0-9]+$' or p->>'ref' is distinct from 'distrib:'||marker or p->>'magasin_id' is distinct from '2' or p->>'sens' is distinct from 'sortie' or p->>'nature' is distinct from 'Distribution quotidienne' or p->>'force' is distinct from 'true' then raise exception using errcode='42501',message='Mouvement général réservé aux responsables habilités.';end if;
 perform eps_access371.require_distribution(marker::bigint,2);
end $$;
revoke all on function eps_access371.distribution_task(bigint,integer),eps_access371.require_distribution(bigint,integer),eps_access371.require_movement(jsonb) from public,anon,authenticated;
-- Trusted definer routines retain exact stock calculations, end-user direct
-- stock overview requires full permission. No false partial totals.
do $$begin if md5(pg_get_viewdef('public.stock_actuel'::regclass,true))<>'32397debdeb1c989c9b0eb42f107ea3f' then raise exception 'EPS371 stock view drift';end if;end $$;
create or replace view public.stock_actuel with (security_invoker=true) as
select m.id as magasin_id,m.nom as magasin,a.id as article_id,a.nom as article,a.unite,a.seuil,
coalesce(sum(case when s.type='entree' then s.quantite else -s.quantite end),0::numeric) stock
from public.magasins m cross join public.articles a
left join public.mouvements_stock s on s.magasin_id=m.id and s.article_id=a.id
where a.actif and (current_user in ('postgres','service_role','supabase_admin') or eps_access371.stores_full())
group by m.id,m.nom,a.id,a.nom,a.unite,a.seuil;
rollback; -- hard guard
