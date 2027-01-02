-- REVIEW ONLY. This migration intentionally rolls back. Private identity registry
-- is provisioned separately from confirmed UUIDs; no personal data in this file.
begin;
create schema eps_access371;
revoke all on schema eps_access371 from public,anon;
grant usage on schema eps_access371 to authenticated;
create table eps_access371.principals(user_id uuid references public.profiles(id) on delete cascade, capability text check(capability in ('accounting','planning_extra','stores_extra')), primary key(user_id,capability));
alter table eps_access371.principals enable row level security;
revoke all on table eps_access371.principals from public,anon,authenticated;
create function eps_access371.internal_call() returns boolean language sql stable security definer set search_path='' as $$
 select coalesce(auth.jwt()->>'role'='service_role',false) or
 (session_user in ('postgres','supabase_admin') and coalesce(current_setting('role',true),'none') in ('none','postgres','supabase_admin') and coalesce(auth.jwt()->>'role','')='')
$$;
create function eps_access371.active_role() returns text language sql stable security definer set search_path='' as $$
 select p.role from public.profiles p where p.id=auth.uid() and p.actif and not coalesce(p.sans_acces_app,false) and not coalesce(p.must_change,false)
$$;
create function eps_access371.named(c text) returns boolean language sql stable security definer set search_path='' as $$
 select eps_access371.active_role() is not null and exists(select 1 from eps_access371.principals x where x.user_id=auth.uid() and x.capability=c)
$$;
create function eps_access371.accounting() returns boolean language sql stable security definer set search_path='' as $$
 select eps_access371.internal_call() or eps_access371.named('accounting')
$$;
create function eps_access371.planning_global() returns boolean language sql stable security definer set search_path='' as $$
 select eps_access371.internal_call() or eps_access371.named('planning_extra') or coalesce(eps_access371.active_role() in ('direction','responsable_ops','coordinateur_ops','superviseur_principal','superviseur_nettoyage','superviseur_bagages'),false)
$$;
create function eps_access371.stores_full() returns boolean language sql stable security definer set search_path='' as $$
 select eps_access371.internal_call() or eps_access371.named('stores_extra') or coalesce(eps_access371.active_role() in ('direction','responsable_ops','coordinateur_ops','superviseur_principal'),false)
$$;
create function eps_access371.pmr_read() returns boolean language sql stable security definer set search_path='' as $$
 select eps_access371.internal_call() or coalesce(eps_access371.active_role() in ('direction','responsable_ops','coordinateur_ops','superviseur_principal','superviseur_bagages','chef_bagages'),false)
$$;
create function eps_access371.pmr_write(owner_id uuid) returns boolean language sql stable security definer set search_path='' as $$
 select eps_access371.internal_call() or (eps_access371.pmr_read() and (owner_id=auth.uid() or eps_access371.active_role() in ('direction','responsable_ops','coordinateur_ops','superviseur_principal','superviseur_bagages')))
$$;
-- Preserve special ASECNA/site boundaries; do not widen terrain access there.
create function eps_access371.site_allowed(p_site text) returns boolean language sql stable security definer set search_path='' as $$
 select eps_access371.internal_call() or case when eps_access371.active_role() in ('superviseur_principal','superviseur_nettoyage','superviseur_bagages','chef_nettoyage','chef_bagages') then
  case when coalesce(p_site,'aino')='asecna' then coalesce(public.eps_ismail_asecna(),false)
       else exists(select 1 from public.profiles p where p.id=auth.uid() and (coalesce(p.site,'aino')=coalesce(p_site,'aino') or (coalesce(p.site,'aino')='aino' and coalesce(p_site,'aino') like 'aino%'))) end
  else eps_access371.active_role() is not null end
$$;
create function eps_access371.plan_service(p_service text,p_site text default null) returns boolean language sql stable security definer set search_path='' as $$
 select eps_access371.internal_call() or (eps_access371.site_allowed(p_site) and
 (eps_access371.planning_global() or case eps_access371.active_role() when 'chef_bagages' then lower(coalesce(p_service,'')) in ('manutention','bagages') when 'chef_nettoyage' then lower(coalesce(p_service,'')) in ('nettoyage','cleaning') else false end))
$$;
create function eps_access371.plan_agent(p_mat text) returns boolean language sql stable security definer set search_path='' as $$
 select eps_access371.internal_call() or exists(select 1 from public.agents a where a.matricule=p_mat and eps_access371.plan_service(
 case when a.equipe ilike 'Manutention%' or a.service ilike '%Manutention%' then 'manutention'
 when a.equipe ilike 'Équipe%' or a.equipe ilike 'Groupe%' or a.equipe='ASECNA Nettoyage' or a.service='Nettoyage' then 'nettoyage'
 else a.service end,a.site))
$$;
create function eps_access371.plan_team(p_team text) returns boolean language sql stable security definer set search_path='' as $$
 select eps_access371.internal_call() or eps_access371.plan_service(case when p_team ilike 'Manutention%' or p_team ilike 'M%' then 'manutention' when p_team ilike 'Équipe%' or p_team ilike 'Groupe%' or p_team ilike 'Nettoyage%' or p_team ilike 'N%' or p_team='ASECNA Nettoyage' then 'nettoyage' else null end,case when p_team='ASECNA Nettoyage' then 'asecna' else null end)
$$;
create function eps_access371.pmr_category(p_form text,p_cat text,p_service text) returns boolean language sql immutable set search_path='' as $$
 select coalesce(p_form in ('250555949802566','252936180124555','252936581138565','253028430321040','263407095231554'),false) or lower(coalesce(p_cat,'')) in ('wheelchairs','pmr_shift') or lower(coalesce(p_service,'')) in ('wheelchairs','pmr_shift')
$$;
create function eps_access371.leave_read(p_mat text) returns boolean language sql stable security definer set search_path='' as $$
 select eps_access371.internal_call() or eps_access371.accounting() or eps_access371.plan_agent(p_mat)
 or coalesce(eps_access371.active_role() in ('responsable_rh','assistante_rh'),false)
 or exists(select 1 from public.profiles p where p.id=auth.uid() and eps_access371.active_role() is not null and p.matricule=p_mat)
$$;
revoke all on function eps_access371.leave_read(text) from public,anon;
grant execute on function eps_access371.leave_read(text) to authenticated;
-- Public capability response is for current verified user only; no names/members returned.
create function public.eps_access_matrix371() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('accounting',eps_access371.accounting(),'planningGlobal',eps_access371.planning_global(),'planningService',case eps_access371.active_role() when 'chef_bagages' then 'manutention' when 'chef_nettoyage' then 'nettoyage' end,'storesFull',eps_access371.stores_full(),'pmr',eps_access371.pmr_read())
$$;
revoke all on function public.eps_access_matrix371() from public,anon;
grant execute on function public.eps_access_matrix371() to authenticated;
revoke all on all functions in schema eps_access371 from public,anon;
grant execute on function eps_access371.active_role(),eps_access371.accounting(),eps_access371.planning_global(),eps_access371.stores_full(),eps_access371.pmr_read(),eps_access371.pmr_write(uuid),eps_access371.plan_service(text,text),eps_access371.plan_agent(text),eps_access371.plan_team(text),eps_access371.pmr_category(text,text,text) to authenticated;
-- A restrictive policy ANDs all existing permissive grants, preserving existing
-- role-specific writes/approval; service_role bypasses RLS as before.
do $$declare n text;begin
 foreach n in array array['bons_carburant','depenses_diverses','factures','fournisseurs','grille_salaire','paie_ajustements','personnel_admin','prets_avances','primes_mois','rapports_financiers'] loop
  execute format('create policy access371_accounting on public.%I as restrictive for all to authenticated using (eps_access371.accounting()) with check (eps_access371.accounting())',n);
  execute format('revoke all on public.%I from anon',n);
 end loop;
end $$;
-- No addition to accounting validation privileges; existing permissive policies
-- and role-specific RPCs remain the separate decision authority.
create policy access371_appels on public.appels as restrictive for select to authenticated using(eps_access371.plan_service(service,case when equipe='ASECNA Nettoyage' then 'asecna' end));
create policy access371_statuts on public.statuts_jour as restrictive for all to authenticated using(eps_access371.plan_agent(matricule)) with check(eps_access371.plan_agent(matricule));
create policy access371_horaires on public.horaires_individuels as restrictive for select to authenticated using(eps_access371.plan_agent(matricule));
create policy access371_renforts on public.renforts as restrictive for all to authenticated using(eps_access371.plan_service(service,case when equipe='ASECNA Nettoyage' then 'asecna' end)) with check(eps_access371.plan_service(service,case when equipe='ASECNA Nettoyage' then 'asecna' end));
create policy access371_prise on public.prises_service as restrictive for select to authenticated using(user_id=auth.uid() or eps_access371.plan_service(service,case when equipe='ASECNA Nettoyage' then 'asecna' end));
-- Anna's named planning grant adds read permission, not administrative writes.
create policy access371_anna_appels on public.appels for select to authenticated using(eps_access371.named('planning_extra'));
create policy access371_anna_statuts on public.statuts_jour for select to authenticated using(eps_access371.named('planning_extra'));
create policy access371_anna_horaires on public.horaires_individuels for select to authenticated using(eps_access371.named('planning_extra'));
create policy access371_anna_renforts on public.renforts for select to authenticated using(eps_access371.named('planning_extra'));
create policy access371_anna_prise on public.prises_service for select to authenticated using(eps_access371.named('planning_extra'));
grant execute on function eps_access371.named(text) to authenticated;
-- Existing raw shift report access preserved outside exact PMR forms/categories.
create policy access371_pmr_archive on public.rapports_staff as restrictive for select to authenticated using(not eps_access371.pmr_category(form_id,categorie,service) or eps_access371.pmr_read());
create policy access371_wch_read on public.wch_rapports as restrictive for select to authenticated using(eps_access371.pmr_read());
create policy access371_wch_create on public.wch_rapports as restrictive for insert to authenticated with check(eps_access371.pmr_read() and redacteur=auth.uid());
create policy access371_wch_update on public.wch_rapports as restrictive for update to authenticated using(eps_access371.pmr_write(redacteur)) with check(eps_access371.pmr_write(redacteur));
create policy access371_fauteuils on public.fauteuils_situations as restrictive for select to authenticated using(eps_access371.pmr_read());
-- Store task datasets remain scoped by existing magasin_visible and service/own
-- policies. Named full-store readers receive all-store read access, not write
-- authority. Broader UI is controlled separately by the capability response.
do $$declare n text;begin
 foreach n in array array['articles','magasins','mouvements_stock','magasin_seuils','bilans_magasin','dotation_quotas','dotations','besoins','besoin_receptions','besoins_historique','stock_verifs'] loop
  execute format('create policy access371_stores_read on public.%I for select to authenticated using(eps_access371.stores_full())',n);
 end loop;
end $$;
-- Full warehouse oversight is distinct from existing scoped task operations.
-- Current active sites have shared aino_nett warehouses (not a separate
-- aino_manut store); baggage task users receive only eligible article stock.
create function eps_access371.store_scope(p_id integer) returns boolean language sql stable security definer set search_path='' as $$
 select eps_access371.stores_full() or (coalesce(eps_access371.active_role() in ('superviseur_nettoyage','superviseur_bagages','chef_nettoyage','chef_bagages'),false) and coalesce(public.magasin_visible(p_id),false))
$$;
create function eps_access371.store_article(p_id integer) returns boolean language sql stable security definer set search_path='' as $$
 select eps_access371.stores_full() or case when eps_access371.active_role() in ('superviseur_bagages','chef_bagages') then exists(select 1 from public.articles a where a.id=p_id and a.pour_manutention) else eps_access371.active_role() is not null end
$$;
revoke all on function eps_access371.store_scope(integer),eps_access371.store_article(integer) from public,anon;
grant execute on function eps_access371.store_scope(integer),eps_access371.store_article(integer) to authenticated;
create policy access371_mag_scope on public.magasins as restrictive for select to authenticated using(eps_access371.store_scope(id));
create policy access371_mvt_scope on public.mouvements_stock as restrictive for select to authenticated using(eps_access371.stores_full() or (saisi_par=auth.uid() and eps_access371.store_scope(magasin_id) and eps_access371.store_article(article_id)));
create policy access371_seuil_scope on public.magasin_seuils as restrictive for select to authenticated using(eps_access371.stores_full());
create policy access371_quota_scope on public.dotation_quotas as restrictive for select to authenticated using(eps_access371.stores_full());
create policy access371_verif_scope on public.stock_verifs as restrictive for select to authenticated using(eps_access371.stores_full() or (par=auth.uid() and eps_access371.store_scope(magasin_id) and eps_access371.store_article(article_id)));
create policy access371_bilan_scope on public.bilans_magasin as restrictive for select to authenticated using(eps_access371.stores_full() or (fait_par=auth.uid() and eps_access371.store_scope(magasin_id)));
create policy access371_dotations_scope on public.dotations as restrictive for select to authenticated using(eps_access371.stores_full() or (eps_access371.store_scope(dest_id) and (cree_par=auth.uid() or recu_par=auth.uid() or statut='en_transit')));
create policy access371_besoins_scope on public.besoins as restrictive for select to authenticated using(eps_access371.stores_full() or demandeur=auth.uid() or coalesce(public.eps_besoin_asecna(demandeur),false));
create function eps_access371.receipt_scope(p_id bigint) returns boolean language sql stable security definer set search_path='' as $$
 select eps_access371.stores_full() or exists(select 1 from public.dotations d where d.id=p_id and eps_access371.store_scope(d.dest_id) and (d.statut='en_transit' or d.recu_par=auth.uid() or d.cree_par=auth.uid()))
$$;
revoke all on function eps_access371.receipt_scope(bigint) from public,anon;
grant execute on function eps_access371.receipt_scope(bigint) to authenticated;
-- Direct general-stock writes restricted to full-store principals; task RPCs
-- still perform verified server-side writes under their own business rules.
create policy access371_articles_insert on public.articles as restrictive for insert to authenticated with check(eps_access371.stores_full());
create policy access371_articles_update on public.articles as restrictive for update to authenticated using(eps_access371.stores_full()) with check(eps_access371.stores_full());
create policy access371_articles_delete on public.articles as restrictive for delete to authenticated using(eps_access371.stores_full());
create policy access371_mvt_insert on public.mouvements_stock as restrictive for insert to authenticated with check(eps_access371.stores_full());
create policy access371_mvt_update on public.mouvements_stock as restrictive for update to authenticated using(eps_access371.stores_full()) with check(eps_access371.stores_full());
create policy access371_mvt_delete on public.mouvements_stock as restrictive for delete to authenticated using(eps_access371.stores_full());
do $$declare n text;begin foreach n in array array['magasin_seuils','dotation_quotas'] loop
 execute format('create policy access371_full_insert on public.%I as restrictive for insert to authenticated with check(eps_access371.stores_full())',n);
 execute format('create policy access371_full_update on public.%I as restrictive for update to authenticated using(eps_access371.stores_full()) with check(eps_access371.stores_full())',n);
 execute format('create policy access371_full_delete on public.%I as restrictive for delete to authenticated using(eps_access371.stores_full())',n);
end loop;end $$;
-- Never expose hidden row data via the two legacy owner-context views.
-- Keep native view definitions unchanged; underlying situation_cache scope.
create policy access371_situation on public.situation_cache as restrictive for select to authenticated using(eps_access371.plan_service(service,case when groupe='ASECNA Nettoyage' then 'asecna' end));
alter view public.rapports_detail set (security_invoker=true);
alter view public.situation_staff set (security_invoker=true);
revoke all on public.rapports_detail,public.situation_staff,public.stock_actuel from anon;
-- Mixed columns (conges.montant, commandes.compta_*) require a compatible
-- projected read model and client migration. Do not publish this partial
-- candidate or revoke their existing access before implementing those paths.
rollback; -- hard guard
