-- EPS 370 · Demandes RH, déploiement atomique avant le client.
-- Les lignes historiques sont inchangées. Le type générique « autre » garde
-- sa contrainte et son sens pour les anciens documents. Pour les nouvelles
-- demandes uniquement, coalesce(sous_type_rh,type) donne le type métier.
-- Aucun calcul de retenue ni changement d'affectation implicite.
set local lock_timeout='4s';
alter table public.demandes_agent
  add column regime_solde text,
  add column sous_type_rh text,
  add column site_origine text,
  add column service_origine text,
  add column site_cible text,
  add column service_cible text,
  add column nom_site_origine text,
  add column nom_site_cible text,
  add constraint demande_370_regime check (regime_solde is null or
   (type in ('permission_depart','permission_jours') and regime_solde in ('avec_solde','sans_solde')) or
   (sous_type_rh is not distinct from 'conge_sans_solde' and regime_solde='sans_solde')),
  add constraint demande_370_nature check (sous_type_rh is null or
    (nature='demande' and type='autre' and date_debut is not null and
     ((sous_type_rh='transfert' and site_origine is not null and service_origine is not null and
       site_cible is not null and service_cible is not null and
       (site_cible<>site_origine or service_cible<>service_origine) and regime_solde is null)
      or (sous_type_rh='conge_sans_solde' and regime_solde is not distinct from 'sans_solde' and
       date_fin is not null and date_fin>=date_debut))));

-- Réutiliser les fonctions en place avec leurs signatures, propriétaires et droits.
-- Si une procédure a évolué depuis la vérification, toute l'opération est annulée.
do $eps370$
declare src text; old text; h text;
begin

 select pg_get_functiondef(oid),md5(prosrc) into strict src,h from pg_proc where oid='public.dem_libelle(text)'::regprocedure;
 if h<>'d219f51f3b371e609a7f9ad885b47419' then raise exception 'La procédure dem_libelle a changé';end if;
 old:=$a$select case t when 'permission_depart'$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu dem_libelle';end if;
 src:=replace(src,old,$b$select case t when 'transfert' then 'Demande de transfert' when 'conge_sans_solde' then 'Demande de congé sans solde' when 'permission_depart'$b$);
 execute src;

 select pg_get_functiondef(oid),md5(prosrc) into strict src,h from pg_proc where oid='public.demande_creer(jsonb)'::regprocedure;
 if h<>'eeaed768a37e00234520536ddacde525' then raise exception 'La procédure demande_creer a changé';end if;
 old:=$a$pre text; ch text;$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu demande_creer';end if;
 src:=replace(src,old,$b$pre text; ch text;
  rs text; sub text; origine text; cible text; nom0 text; nom1 text; service0 text; service1 text; ag370 public.agents;$b$);
 old:=$a$  if t in ('permission_depart','permission_jours','anticipation_conge') then$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu demande_creer';end if;
 src:=replace(src,old,$b$  if t in ('permission_depart','permission_jours','conge_sans_solde','transfert') then
    if auth.uid() is null or not exists (select 1 from public.profiles where id=auth.uid() and actif and not coalesce(sans_acces_app,false))
      then raise exception 'Compte inactif ou non connecté'; end if;
    if nullif(p->>'date_debut','') is null then raise exception 'Date obligatoire'; end if;
    if nullif(p->>'date_fin','')::date < (p->>'date_debut')::date then raise exception 'Fin antérieure au début'; end if;
    perform pg_advisory_xact_lock(370,hashtext(p->>'matricule'));
  end if;
  if t in ('permission_depart','permission_jours') then
    rs:=p->>'regime_solde';
    if rs is null or rs not in ('avec_solde','sans_solde') then raise exception 'Choisissez avec solde ou sans solde. Actualisez EPS si ce choix est absent.';end if;
    if t='permission_depart' then
      if nullif(p->>'heure_depart','') is null then raise exception 'Heure de départ obligatoire';end if;
      p:=p-array['date_fin','nb_jours'];
    else
      if nullif(p->>'date_fin','') is null then p:=p||jsonb_build_object('date_fin',p->>'date_debut');end if;
      if nullif(p->>'nb_jours','') is not null and (not ((p->>'nb_jours')::numeric between 0.5 and ((p->>'date_fin')::date-(p->>'date_debut')::date+1))
         or mod((p->>'nb_jours')::numeric,0.5)<>0) then raise exception 'Nombre de jours invalide';end if;
    end if;
  elsif t in ('conge_sans_solde','transfert') then
    sub:=t;
    if nullif(trim(p->>'motif'),'') is null then raise exception 'Motif obligatoire';end if;
    p:=p-array['montant','nb_echeances','heure_depart','heure_retour'];
    if t='conge_sans_solde' then
      if nullif(p->>'date_fin','') is null or coalesce(p->>'regime_solde','sans_solde')<>'sans_solde' then raise exception 'Période ou régime du congé sans solde invalide';end if;
      rs:='sans_solde';
      p:=p||jsonb_build_object('nb_jours',(p->>'date_fin')::date-(p->>'date_debut')::date+1,'objet','Congé sans solde');
    else
      select * into strict ag370 from public.agents where matricule=p->>'matricule' for share;
      origine:=coalesce(nullif(trim(ag370.site),''),'aino_nett');
      if origine ~ '^aino(_|$)' then origine:=case when ag370.equipe ~* '^ASECNA' then 'asecna' else 'aino_nett' end;end if;
      service0:=case when origine='direction' then 'Administration' when origine<>'aino_nett' then 'Nettoyage'
        when ag370.equipe ~* '^Manut' or ag370.site='aino_manut' or ag370.service ~* 'manut' then 'Manutention bagages'
        when ag370.equipe ~* '^Chauff' or ag370.service ~* '^(Chauff|Transport)' then 'Transport'
        when ag370.equipe ~* '^Cuisine' or ag370.service ~* '^Cuisine' then 'Cuisine / restauration'
        when concat(ag370.equipe,' ',ag370.service) ~* 'sinfection' then 'Désinfection'
        else 'Nettoyage' end;
      cible:=nullif(trim(p->>'site_cible'),''); service1:=nullif(trim(p->>'service_cible'),'');
      select case when code='aino_nett' then 'Aéroport AINO' else nom end into nom0 from public.sites where code=origine;
      select case when code='aino_nett' then 'Aéroport AINO' else nom end into nom1 from public.sites where code=cible and actif for share;
      if not found or cible in ('aino','aino_manut','aino_cabine','global') or service1 is null or
       not (case cible when 'aino_nett' then service1 in ('Nettoyage','Manutention bagages','Transport','Cuisine / restauration','Désinfection')
                 when 'direction' then service1='Administration' else service1='Nettoyage' end)
       then raise exception 'Choisissez un site actif et un service de destination valide';end if;
      if origine=cible and service0=service1 then raise exception 'La destination correspond déjà à l’affectation actuelle';end if;
      if exists(select 1 from public.demandes_agent where matricule=p->>'matricule' and sous_type_rh='transfert'
        and statut='en_attente' and site_cible=cible and service_cible=service1) then raise exception 'Un transfert vers cette destination est déjà en attente';end if;
      p:=(p-array['date_fin','nb_jours','prolonge_de'])||jsonb_build_object('objet','Transfert vers '||nom1||' · '||service1);
    end if;
  end if;
  if t in ('permission_jours','conge_sans_solde') and nullif(p->>'prolonge_de','') is not null and not exists(
     select 1 from public.demandes_agent d where d.id=(p->>'prolonge_de')::bigint and d.matricule=p->>'matricule'
     and coalesce(d.sous_type_rh,d.type)=t and d.statut='validee' and coalesce(d.date_fin,d.date_debut)+1=(p->>'date_debut')::date)
    then raise exception 'La demande à prolonger ne correspond pas à la période et à l’agent'; end if;
  if t in ('permission_depart','permission_jours','anticipation_conge','conge_sans_solde') then$b$);
 old:=$a$  select count(*) + 1 into n$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu demande_creer';end if;
 src:=replace(src,old,$b$  perform pg_advisory_xact_lock(370,hashtext(pre||to_char(now(),'YYYY')));
  select count(*) + 1 into n$b$);
 old:=$a$lance_role, prolonge_de)$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu demande_creer';end if;
 src:=replace(src,old,$b$lance_role, prolonge_de,
    regime_solde,sous_type_rh,site_origine,service_origine,site_cible,service_cible,nom_site_origine,nom_site_cible)$b$);
 old:=$a$matricule'), nat, t,$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu demande_creer';end if;
 src:=replace(src,old,$b$matricule'), nat, case when sub is not null then 'autre' else t end,$b$);
 old:=$a$mon_role(), nullif(p->>'prolonge_de','')::bigint)$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu demande_creer';end if;
 src:=replace(src,old,$b$mon_role(), nullif(p->>'prolonge_de','')::bigint,rs,sub,origine,service0,cible,service1,coalesce(nom0,origine),nom1)$b$);
 execute src;

 select pg_get_functiondef(oid),md5(prosrc) into strict src,h from pg_proc where oid='public.dem_chevauchement(text,date,date)'::regprocedure;
 if h<>'eb1a97494ef42cd32bb2bd566000a17f' then raise exception 'La procédure dem_chevauchement a changé';end if;
 old:=$a$dem_libelle(d.type)$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu dem_chevauchement';end if;
 src:=replace(src,old,$b$dem_libelle(coalesce(d.sous_type_rh,d.type))$b$);
 old:=$a$d.type in ('permission_depart','permission_jours','anticipation_conge')$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu dem_chevauchement';end if;
 src:=replace(src,old,$b$coalesce(d.sous_type_rh,d.type) in ('permission_depart','permission_jours','anticipation_conge','conge_sans_solde')$b$);
 execute src;

 select pg_get_functiondef(oid),md5(prosrc) into strict src,h from pg_proc where oid='public.dem_integrer(bigint)'::regprocedure;
 if h<>'aacd3827925e74046b87080bc4684df9' then raise exception 'La procédure dem_integrer a changé';end if;
 old:=$a$  if r.statut <> 'validee' or r.type not in ('permission_jours','anticipation_conge')$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu dem_integrer';end if;
 src:=replace(src,old,$b$  r.type:=coalesce(r.sous_type_rh,r.type);
  if r.integre_le is not null or r.statut <> 'validee' or r.type not in ('permission_jours','anticipation_conge','conge_sans_solde')$b$);
 old:=$a$dem_libelle(r.type) || ' validée — '$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu dem_integrer';end if;
 src:=replace(src,old,$b$dem_libelle(r.type)||case when r.type='permission_jours' and r.regime_solde is not null then case r.regime_solde when 'avec_solde' then ' avec solde' else ' sans solde' end else '' end || ' validée — '$b$);
 old:=$a$if r.type = 'anticipation_conge' then$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu dem_integrer';end if;
 src:=replace(src,old,$b$if r.type in ('anticipation_conge','conge_sans_solde') then$b$);
 old:=$a$'annuel', 'valide', 'Anticipation de congé — '$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu dem_integrer';end if;
 src:=replace(src,old,$b$case r.type when 'conge_sans_solde' then 'sans_solde' else 'annuel' end, 'valide', case r.type when 'conge_sans_solde' then 'Congé sans solde — ' else 'Anticipation de congé — ' end$b$);
 execute src;

 select pg_get_functiondef(oid),md5(prosrc) into strict src,h from pg_proc where oid='public.dem_priorite()'::regprocedure;
 if h<>'8bc426cf5381a1674a428cb18198de0b' then raise exception 'La procédure dem_priorite a changé';end if;
 old:=$a$type in ('permission_jours','anticipation_conge')$a$;
 if cardinality(string_to_array(src,old))<>3 then raise exception 'Repère inattendu dem_priorite';end if;
 src:=replace(src,old,$b$coalesce(sous_type_rh,type) in ('permission_jours','anticipation_conge','conge_sans_solde')$b$);
 old:=$a$x := case d.type when 'permission_jours' then 'j' when 'anticipation_conge' then 'c' end;$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu dem_priorite';end if;
 src:=replace(src,old,$b$d.type:=coalesce(d.sous_type_rh,d.type);
  x := case d.type when 'permission_jours' then 'j' when 'anticipation_conge' then 'c' when 'conge_sans_solde' then 'c' end;$b$);
 old:=$a$dem_libelle(d.type) || ' validée — '$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu dem_priorite';end if;
 src:=replace(src,old,$b$dem_libelle(d.type)||case when d.type='permission_jours' and d.regime_solde is not null then case d.regime_solde when 'avec_solde' then ' avec solde' else ' sans solde' end else '' end || ' validée — '$b$);
 execute src;

 select pg_get_functiondef(oid),md5(prosrc) into strict src,h from pg_proc where oid='public.appel_absences(date)'::regprocedure;
 if h<>'dae2f58d22c7ac99e5804ddb866273c6' then raise exception 'La procédure appel_absences a changé';end if;
 old:=$a$d.matricule::text, d.type::text,$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu appel_absences';end if;
 src:=replace(src,old,$b$d.matricule::text, coalesce(d.sous_type_rh,d.type)::text,$b$);
 old:=$a$d.type in ('permission_jours','anticipation_conge')$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu appel_absences';end if;
 src:=replace(src,old,$b$coalesce(d.sous_type_rh,d.type) in ('permission_jours','anticipation_conge','conge_sans_solde')$b$);
 execute src;

 select pg_get_functiondef(oid),md5(prosrc) into strict src,h from pg_proc where oid='public.retour_anticipe(text,date,text)'::regprocedure;
 if h<>'6bf0fe39a80591ba7539c68d3ac49b70' then raise exception 'La procédure retour_anticipe a changé';end if;
 old:=$a$type in ('permission_jours','anticipation_conge')$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu retour_anticipe';end if;
 src:=replace(src,old,$b$coalesce(sous_type_rh,type) in ('permission_jours','anticipation_conge','conge_sans_solde')$b$);
 old:=$a$dem_libelle(d.type)$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu retour_anticipe';end if;
 src:=replace(src,old,$b$dem_libelle(coalesce(d.sous_type_rh,d.type))$b$);
 execute src;

 select pg_get_functiondef(oid),md5(prosrc) into strict src,h from pg_proc where oid='public.demande_decider(bigint,text,text,text)'::regprocedure;
 if h<>'a0d36f0d1881462f91849cb875e574b8' then raise exception 'La procédure demande_decider a changé';end if;
 old:=$a$if p_decision not in ('valide','refuse')$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu demande_decider';end if;
 src:=replace(src,old,$b$if p_decision='valide' and r.sous_type_rh='conge_sans_solde' then
    perform pg_advisory_xact_lock(370,hashtext(r.matricule));
    if exists(select from public.conges where matricule=r.matricule and statut<>'annule'
       and daterange(date_debut,date_fin,'[]') && daterange(r.date_debut,r.date_fin,'[]'))
      then raise exception 'Un congé est déjà planifié sur cette période. Vérifiez le dossier.';end if;
  end if;
  if p_decision='valide' and r.sous_type_rh='transfert' and not exists(select from public.sites where code=r.site_cible and actif) then raise exception 'Le site demandé n’est plus actif';end if;
  if p_decision is null or p_decision not in ('valide','refuse')$b$);
 old:=$a$case when r.statut = 'validee' and r.type not in ('pret','avance') then 'Intégrée à la situation et à la paie. ' else '' end$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu demande_decider';end if;
 src:=replace(src,old,$b$case when r.statut<>'validee' then '' when r.sous_type_rh='transfert' then 'Transmise aux RH. Affectation inchangée. '
      when r.sous_type_rh='conge_sans_solde' then 'Inscrite au planning des congés sans solde. '
      when r.type in ('permission_jours','permission_depart') then 'Permission enregistrée. '
      when r.type='anticipation_conge' then 'Intégrée au planning. ' else '' end$b$);
 old:=$a$dem_libelle(r.type)$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu demande_decider';end if;
 src:=replace(src,old,$b$dem_libelle(coalesce(r.sous_type_rh,r.type)) || case when r.type in ('permission_depart','permission_jours') then case r.regime_solde when 'avec_solde' then ' avec solde' when 'sans_solde' then ' sans solde' else ' (régime non précisé)' end else '' end$b$);
 execute src;

 select pg_get_functiondef(oid),md5(prosrc) into strict src,h from pg_proc where oid='public.demande_notifier_creation(bigint)'::regprocedure;
 if h<>'1852270dc61884bc78c77be52ace5328' then raise exception 'La procédure demande_notifier_creation a changé';end if;
 old:=$a$dem_libelle(r.type)$a$;
 if cardinality(string_to_array(src,old))<>3 then raise exception 'Repère inattendu demande_notifier_creation';end if;
 src:=replace(src,old,$b$dem_libelle(coalesce(r.sous_type_rh,r.type)) || case when r.type in ('permission_depart','permission_jours') then case r.regime_solde when 'avec_solde' then ' avec solde' when 'sans_solde' then ' sans solde' else ' (régime non précisé)' end else '' end$b$);
 execute src;

 select pg_get_functiondef(oid),md5(prosrc) into strict src,h from pg_proc where oid='public.demande_rh(bigint,text,text)'::regprocedure;
 if h<>'f8c6c3ae59a8fccc59b02d37404e3626' then raise exception 'La procédure demande_rh a changé';end if;
 old:=$a$dem_libelle(r.type)$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu demande_rh';end if;
 src:=replace(src,old,$b$dem_libelle(coalesce(r.sous_type_rh,r.type)) || case when r.type in ('permission_depart','permission_jours') then case r.regime_solde when 'avec_solde' then ' avec solde' when 'sans_solde' then ' sans solde' else ' (régime non précisé)' end else '' end$b$);
 execute src;

 select pg_get_functiondef(oid),md5(prosrc) into strict src,h from pg_proc where oid='public.discipline_jours_282(public.discipline,date,date)'::regprocedure;
 if h<>'dca5f7a4587ab582d394bcb510be29f4' then raise exception 'La procédure discipline_jours_282 a changé';end if;
 old:=$a$x.type in ('permission_jours','anticipation_conge')$a$;
 if cardinality(string_to_array(src,old))<>2 then raise exception 'Repère inattendu discipline_jours_282';end if;
 src:=replace(src,old,$b$coalesce(x.sous_type_rh,x.type) in ('permission_jours','anticipation_conge','conge_sans_solde')$b$);
 execute src;

 select pg_get_functiondef(oid),md5(prosrc) into strict src,h from pg_proc where oid='public.dem_ecart(bigint,date,text)'::regprocedure;
 if h<>'a1b9164434961050619b493f5f9eb0a9' then raise exception 'La procédure dem_ecart a changé';end if;
 old:=$a$dem_libelle(r.type)$a$;
 if cardinality(string_to_array(src,old))<>3 then raise exception 'Repère inattendu dem_ecart';end if;
 src:=replace(src,old,$b$dem_libelle(coalesce(r.sous_type_rh,r.type))$b$);
 execute src;
end $eps370$;
notify pgrst,'reload schema';
