-- REVIEW ONLY; depends on EPS access matrix v371 (same transaction/approved release).
-- Exact live function fingerprints prevent stale source overwrite. This adds
-- precondition only; original business rules and accountant validation retained.
begin;
create function eps_access371.require_scope(c text,p_value text default null) returns void language plpgsql stable security definer set search_path='' as $$
declare ok boolean;
begin
 ok:=case c
 when 'accounting' then eps_access371.accounting()
 when 'plan_agent' then eps_access371.plan_agent(p_value) or exists(select 1 from public.profiles p where p.id=auth.uid() and p.actif and not coalesce(p.sans_acces_app,false) and not coalesce(p.must_change,false) and p.matricule=p_value)
 when 'plan_agent_or_accounting' then eps_access371.plan_agent(p_value) or eps_access371.accounting() or exists(select 1 from public.profiles p where p.id=auth.uid() and p.actif and not coalesce(p.sans_acces_app,false) and not coalesce(p.must_change,false) and p.matricule=p_value)
 when 'plan_team' then eps_access371.plan_team(p_value)
 when 'planning_any' then eps_access371.planning_global() or eps_access371.accounting() or coalesce(eps_access371.active_role() in ('chef_nettoyage','chef_bagages'),false)
 when 'planning_global' then eps_access371.planning_global()
 when 'leave' then eps_access371.leave_read(p_value)
 when 'active' then eps_access371.internal_call() or eps_access371.active_role() is not null
 when 'receipt' then eps_access371.receipt_scope(p_value::bigint)
 when 'wch_report' then exists(select 1 from public.wch_rapports r where r.id=p_value::bigint and eps_access371.pmr_write(r.redacteur))
 when 'pmr' then eps_access371.pmr_read()
 when 'stores_full' then eps_access371.stores_full()
 when 'internal' then eps_access371.internal_call()
 else false end;
 if not coalesce(ok,false) then raise exception using errcode='42501',message='Accès non autorisé pour ce périmètre.';end if;
end $$;
revoke all on function eps_access371.require_scope(text,text) from public,anon;
grant execute on function eps_access371.require_scope(text,text) to authenticated,service_role;
-- Add a guard to existing function definitions without changing function OIDs,
-- result shape, grants for authenticated/service_role, original source, or
-- original security/volatility. SQL-standard bodies remain BEGIN ATOMIC.
-- No live source is stored here. Exact catalog fingerprint + parser anchors
-- are mandatory. Any mismatch aborts all target guards.
create function eps_access371.apply_guard(p_oid oid,p_scope text) returns void language plpgsql security definer set search_path='' as $$
declare r record;def text; changed text; body text; guard text; arg text; sig text;
begin
 select p.proname, p.prosrc, p.prosqlbody, l.lanname into strict r from pg_catalog.pg_proc p join pg_catalog.pg_language l on l.oid=p.prolang where p.oid=p_oid;
 def:=pg_catalog.pg_get_functiondef(p_oid);
 arg:=case p_scope when 'plan_agent' then 'p_mat' when 'plan_agent_or_accounting' then 'p_mat' when 'plan_team' then 'p_equipe' when 'leave' then 'p_mat' when 'wch_report' then 'p_id::text' when 'receipt' then 'p_id::text' else 'null' end;
 guard:=case p_scope when 'inventory' then 'eps_access371.require_inventory(p_magasin,p_tache)' when 'distribution' then 'eps_access371.require_distribution(p_id,p_magasin)' when 'movement' then 'eps_access371.require_movement(p)' else format('eps_access371.require_scope(%L,%s)',p_scope,arg) end;
 if r.lanname='plpgsql' then
  body:=regexp_replace(r.prosrc,'(?im)(^[[:space:]]*begin[[:>:]])',E'\\1'||chr(10)||'  perform '||guard||';');
  if body=r.prosrc or position(r.prosrc in def)=0 then raise exception 'Unrecognized PL/pgSQL guard anchor: %',r.proname;end if;
  changed:=replace(def,r.prosrc,body);
 elsif r.lanname='sql' and r.prosrc<>'' and r.prosqlbody is null then
  if position(r.prosrc in def)=0 then raise exception 'Unrecognized SQL guard anchor: %',r.proname;end if;
  body:='select '||guard||';'||chr(10)||r.prosrc;
  changed:=replace(def,r.prosrc,body);
 elsif r.lanname='sql' and r.prosqlbody is not null then
  if position('BEGIN ATOMIC' in def)=0 then raise exception 'Unrecognized SQL atomic guard anchor: %',r.proname;end if;
  changed:=replace(def,'BEGIN ATOMIC','BEGIN ATOMIC'||chr(10)||' SELECT '||guard||';');
 else raise exception 'Unsupported function form: %',r.proname;end if;
 if r.proname='distribution_sortie' then
  if position('perform mouvement_saisir(jsonb_build_object(' in changed)=0 or position('''force'', true, ''lignes'', mvt));' in changed)=0 then raise exception 'EPS371 distribution marker anchor drift';end if;
  changed:=replace(changed,'perform mouvement_saisir(jsonb_build_object(', 'perform set_config(''eps_access371.distribution_id'',p_id::text,true); perform mouvement_saisir(jsonb_build_object(');
  changed:=replace(changed,'''force'', true, ''lignes'', mvt));','''force'', true, ''lignes'', mvt)); perform set_config(''eps_access371.distribution_id'','''',true);');
 elsif r.proname='appro_ouverts367' then
  if position('select eps_appro367.ouverts()' in changed)=0 then raise exception 'EPS371 receipt-list anchor drift';end if;
  changed:=replace(changed,'select eps_appro367.ouverts()', E'select coalesce(jsonb_agg(x),''[]''::jsonb) from jsonb_array_elements(eps_appro367.ouverts()) x where eps_access371.receipt_scope((x->>''id'')::bigint)');
 elsif r.proname='rs_vol' then
  if position('where v.id = p_vol and rs.categorie = p_cat' in changed)=0 then raise exception 'EPS371 report category anchor drift';end if;
  changed:=replace(changed,'where v.id = p_vol and rs.categorie = p_cat','where v.id = p_vol and rs.categorie = p_cat and (not eps_access371.pmr_category(rs.form_id,rs.categorie,rs.service) or eps_access371.pmr_read())');
 elsif r.proname='cr_donnees_jour' then
  if position('from rapports_staff rs where coalesce(rs.envoye_le, rs.recu_le)' in changed)=0 then raise exception 'EPS371 daily report anchor drift';end if;
  changed:=replace(changed,'from rapports_staff rs where coalesce(rs.envoye_le, rs.recu_le)','from rapports_staff rs where (not eps_access371.pmr_category(rs.form_id,rs.categorie,rs.service) or eps_access371.pmr_read()) and coalesce(rs.envoye_le, rs.recu_le)');
 elsif r.proname='renforts_shifts' then
  if position($old$where acces_ok(array['direction','responsable_ops','coordinateur_ops','responsable_comptabilite','approvisionnement'])$old$ in changed)=0 then raise exception 'EPS371 renfort scope anchor drift';end if;
  changed:=replace(changed,$old$where acces_ok(array['direction','responsable_ops','coordinateur_ops','responsable_comptabilite','approvisionnement'])$old$,'where (eps_access371.plan_agent(x.m) or eps_access371.accounting())');
 end if;
 if r.proname='commande_compta' then
  -- Keep decision/action status in requester notification, omit finance note.
  if position($before$coalesce(nullif(trim(p_note),''), ''), 'cmd', 'cpt:' || p_id || ':' || p_statut$before$ in changed)=0 then raise exception 'EPS371 accounting notification anchor drift';end if;
  changed:=replace(changed,$before$coalesce(nullif(trim(p_note),''), ''), 'cmd', 'cpt:' || p_id || ':' || p_statut$before$,$after$'', 'cmd', 'cpt:' || p_id || ':' || p_statut$after$);
 end if;
 if changed=def or position(guard in changed)=0 then raise exception 'Failed to install guard: %',r.proname;end if;
 execute changed;
 sig:=format('public.%I(%s)',r.proname,pg_catalog.pg_get_function_identity_arguments(p_oid));
 execute 'revoke execute on function '||sig||' from public,anon';
end $$;
revoke all on function eps_access371.apply_guard(oid,text) from public,anon,authenticated,service_role;
do $$declare x record; f oid; h text;begin
 for x in select * from (values
('appel_enregistrer','p_jour date, p_equipe text, p_lignes jsonb, p_renforts jsonb, p_lat double precision, p_lon double precision, p_prec double precision, p_sup text[], p_chefs text[]','51604d1dbc8b63f1c7e0578e1357cc52','plan_team'),
('appel_soir_enregistrer','p_jour date, p_equipe text, p_lignes jsonb, p_renforts jsonb, p_lat double precision, p_lon double precision, p_prec double precision, p_sup text[], p_chefs text[]','1ed936fca9bc0e409bb6a7d414b46ee0','plan_team'),
('commande_compta','p_id bigint, p_statut text, p_montant numeric, p_fournisseur bigint, p_note text','2445c3dd63d1e5bdff9c830929f28f7a','accounting'),
('conso_alertes','','7ddca86a7804abb8c205f3708068f434','internal'),
('conso_analyse','p_magasin integer, p_jours integer','9212886a6dea79206c85fcc30bf8ecbe','stores_full'),
('demande_versement','p_id bigint, p_date date, p_debut_periode date, p_note text','38bd362c6e153a245e54a72aefcf8ae5','accounting'),
('fauteuils_enregistrer','p jsonb','83dc2a5b8df76e04feb794eb42c833c7','pmr'),
('fin_donnees','p_annee integer, p_mois integer','72d3e1d0420f9edb3bb3cb0f8113098b','accounting'),
('horaire_shift','p_mat text, p_jour date','17fd819a14e9bf407aba36f2d287dcff','plan_agent'),
('paie_ajuster','p_periode date, p_lignes jsonb','d0863778d3aa9011cd9d8ef1efda3897','accounting'),
('paie_anomalies','p_annee integer, p_mois integer','5e95f099c7670d27e25aa53ff6fcd835','accounting'),
('paie_arbitrer','p_matricule text, p_jour date, p_statut text, p_note text, p_revision text','7c23962e69e88dbbfd29e6bd0192f1f1','accounting'),
('paie_caisse_lire350','p_mois date','1dd0a8269b0be5f3e5895b449fed55c1','accounting'),
('paie_caisse_sauver350','p_mois date, p_version text, p_lignes jsonb','ff869aea6d1c4406399ce91b771927c9','accounting'),
('paie_depenses_lire342','p_mois date','7efe47e1d74b66d987aeb00d56dd9fd2','accounting'),
('paie_depenses_sauver342','p_mois date, p_revision integer, p_titre text, p_lignes jsonb, p_provision numeric, p_paie jsonb','d16e994ea5889a3ff8de021e6515c916','accounting'),
('paie_fichier346','p_mois date','344725b8cb88e658f45d11e69f69fdcf','accounting'),
('paie_lire346','p_annee integer, p_mois integer','981cf1c9f155a7a5ec33647ca398e81c','accounting'),
('paie_periode','p_annee integer, p_mois integer','ec55c8bbd5629ccbca0bf6dbe216127a','accounting'),
('paie_site','p_annee integer, p_mois integer','75602b55905161172994f58c95f6b8b2','accounting'),
('paie_suivi_lire362','p_mois date','ba071f87deaf7fbbf45999f114f5f589','accounting'),
('paie_suivi_sauver362','p_mois date, p_version text, p_nature text, p_cle text, p_libelle text, p_prevu numeric, p_realise numeric, p_motif text, p_revision_depenses integer','58dbd1f52ca1697370e68ecac71441cf','accounting'),
('paie_valider346','p_mois date, p_lignes jsonb, p_depenses jsonb, p_classeur text, p_virements boolean','e53abb285f5cca1c8264626db1dbe9cf','accounting'),
('paie_valider362','p_mois date, p_lignes jsonb, p_depenses jsonb, p_classeur text, p_virements boolean, p_version_suivi text','9601d2e1ee03dd1b3b3f345c4a087dfc','accounting'),
('recap_paie','p_annee integer, p_mois integer','e5bb5c215bf5e25d805c773b4c892e07','accounting'),
('renforts_agent','p_mat text, p_debut date, p_fin date','10f4582b888fa62dc1f68e16f0a0fce5','plan_agent_or_accounting'),
('salaire_base','p_mat text, p_date date','9de9414e514c98cc9d9f88a94f25e6f8','accounting'),
('situation_paie','p_annee integer, p_mois integer','7efdf932036aaac8eb038107f8427da9','accounting'),
('wch_envoyer','p_id bigint','a174d94d37b9c5e94b75f309ab49624f','wch_report'),
('recap_paie_mois','p_annee integer, p_mois integer','91c277fce98b8c6ff2219151034c53e4','accounting'),
('appro_soldes366','','3de748de43b02ae7e1cbd4731a42234b','stores_full'),
('dem_chevauchement','p_mat text, p_deb date, p_fin date','522d476505eb786e345fda88ee77bfba','leave'),
('dem_jour_travaille','p_mat text, p_jour date','672bfb635e3fea27794ef41a005f926c','leave'),
('renforts_shifts','p_debut date, p_fin date','e8284ce952e2f93cb75431afaf2dfd49','planning_any'),
('rs_vol','p_vol uuid, p_cat text','d9ed0a883c6714330cb30f2974d92edd','active'),
('cr_donnees_jour','d date','c5fe2f23c991ef0171a74e6da4ad27f4','planning_global'),
('cr_donnees_periode','a date, b date','2c6c46205f6f08467223ef175e5ae74c','planning_global'),
('bilan_enregistrer','p_magasin integer, p_lignes jsonb, p_obs text, p_sig text, p_tache bigint','b9e0b43e3ed94e8bc6f7389e7fc92f1f','inventory'),
('eps_instant_stock','p_mid integer','526840bafc30f45c559f0f999b9b2dda','stores_full'),
('mouvement_saisir','p jsonb','b8c01b0959a17ed434c32f142328396f','movement'),
('distribution_sortie','p_id bigint, p_magasin integer, p_lignes jsonb, p_obs text, p_force boolean','0f2b5c0d3366812d91018b55bee9d9ed','distribution'),
('supply366_etat','p_magasin integer','57caefadbd1a02f774b981b9e6229bd6','stores_full'),
('supply366_credit','p jsonb','8ef6ea84fb4836ebb34029573467ac8d','stores_full'),
('dotation_enregistrer','p_id bigint, p jsonb, p_soumettre boolean','3f4ab663efc8e50ad3675059639f1ab9','stores_full'),
('dotation_expedier','p_id bigint, p_le timestamp with time zone, p_vehicule text, p_chauffeur text, p_sig text','b2e57ac6c39672eed53219d1a6866de8','stores_full'),
('dotation_valider','p_id bigint, p_ok boolean, p_comm text, p_sig text','cbe9561fb96e57c4bd5b5024ed91344d','stores_full'),
('dotation_recevoir','p_id bigint, p_recus jsonb, p_le timestamp with time zone, p_nom text, p_etat text, p_obs text, p_photo text, p_sig text','e26afcf3a7de14f13dbe766efdf2bcc5','receipt'),
('appro_ouverts367','','af11fecbca29100eb57fcac65a1d1ee7','active'),
('appro_bon367','p_id bigint','62690d18c61bdb15e66da1fbfd126d7f','receipt'),
('appro_preparer366','p_id bigint, p jsonb, p_soumettre boolean','ee1989cddf98a418a003c5356da305c8','stores_full'),
('appro_decider367','p_id bigint, p_rang integer, p_article integer, p_action text, p_motif text','4c0e40b0016a840cca3ac127e1b453fb','stores_full'),
('tache_bilan_magasin','','aad0a6df4fbd07e85ebb61530fa55984','internal')
 ) as t(name,args,digest,scope) loop
  select p.oid,md5(pg_get_functiondef(p.oid)) into f,h from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname=x.name and pg_get_function_identity_arguments(p.oid)=x.args;
  if f is null or h is distinct from x.digest then raise exception 'EPS371 function drift: %',x.name;end if;
  perform eps_access371.apply_guard(f,x.scope);
 end loop;
end $$;
drop function eps_access371.apply_guard(oid,text);
rollback; -- hard guard
