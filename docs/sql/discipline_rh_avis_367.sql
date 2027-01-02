begin;
-- Fail closed if unexpected concurrent migrations changed the critical functions.
do $$ begin
 if md5(pg_get_functiondef('public.de_creer(text,text,date,text,text,text,text,uuid,text,boolean)'::regprocedure))<>'eaef8a0e52302e35a728a2af466b4eab'
 or md5(pg_get_functiondef('public.de_creer(text,text,date,text,text,text,text,uuid,text)'::regprocedure))<>'35f463a0e05abb98763095a6c6af780c'
 or md5(pg_get_functiondef('public.de_avis(bigint,text,integer,text,text)'::regprocedure))<>'df780220923b3da558c1a752cd17042f'
 or md5(pg_get_functiondef('public.eps_remise_286(bigint,integer,text,uuid,text)'::regprocedure))<>'4f746b8614e35fc83a441278ad5bb868'
 or md5(pg_get_functiondef('public.de_signer(bigint,text,text,boolean,text,text,text,boolean,text)'::regprocedure))<>'218400dc40d2f6eb586328c480415bdd'
 then raise exception 'Les fonctions disciplinaires ont changé; revue manuelle obligatoire.'; end if;
end $$;
alter table public.discipline add column avis_delegue_uid uuid references public.profiles(id), add column avis_delegue_par uuid references public.profiles(id), add column avis_delegue_le timestamptz, add column avis_delegue_revision integer;
create or replace function public.de_rh_membre367(p_uid uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.profiles p where p.id=p_uid and p.id=any(array['090b2a86-202d-473b-8152-00f4d86139a3'::uuid,'8fc7644f-059f-459f-bb90-62b214e05125'::uuid,'e81624e1-87dd-4123-9232-d62abb0bbb13'::uuid,'00eaae55-bb9a-486b-a0cf-6053897ccc20'::uuid]) and p.role in ('responsable_rh','assistante_rh','approvisionnement','responsable_comptabilite') and p.actif and p.sans_acces_app is not true)
$$;
create or replace function public.de_creer_autorise367() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.profiles p where p.id=auth.uid() and p.actif and p.sans_acces_app is not true and
 (p.role in ('direction','responsable_ops','coordinateur_ops','superviseur_principal','superviseur_nettoyage','superviseur_bagages') or p.id=any(array['090b2a86-202d-473b-8152-00f4d86139a3'::uuid,'8fc7644f-059f-459f-bb90-62b214e05125'::uuid]) and public.de_rh_membre367(p.id)))
$$;
create or replace function public.de_rh_notifier367(p_titre text,p_corps text,p_ref text) returns void language plpgsql security definer set search_path='' as $$
declare ids uuid[]:=array['090b2a86-202d-473b-8152-00f4d86139a3'::uuid,'8fc7644f-059f-459f-bb90-62b214e05125'::uuid,'e81624e1-87dd-4123-9232-d62abb0bbb13'::uuid,'00eaae55-bb9a-486b-a0cf-6053897ccc20'::uuid];
begin
 if (select count(*) from unnest(ids) as x(id) where public.de_rh_membre367(x.id))<>4 then raise exception 'Un des quatre comptes RH est indisponible; aucune remise envoyée.';end if;
 insert into public.notifications(user_id,categorie,titre,corps,lien,ref) select id,'discipline',p_titre,p_corps,'disc',p_ref from unnest(ids) as x(id);
end $$;
create or replace function public.de_avis_role367(p_id bigint) returns text language sql stable security definer set search_path='' as $$
 select case when coalesce(a.service,'') ilike '%manut%' or coalesce(a.equipe,'') ilike 'Manut%' then 'superviseur_bagages'
 when a.service in ('Bâtiment administratif et annexes','Devanture et Mosquée','Encadrement Nettoyage','Nettoyage','Parking, voiries, collecte et déchets','Pavillon présidentiel','Terminal','Unité CAFM','Unité désinfection','Vitreries, façades et nettoyage en hauteur') and (a.equipe ilike 'Équipe %' or a.equipe ilike '%Nettoyage%') then 'superviseur_nettoyage' end
 from public.discipline d join public.agents a on a.matricule=d.matricule where d.id=p_id and d.type='DE' and a.actif
$$;
create or replace function public.de_avis_autorise367(p_id bigint) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.discipline d join public.profiles p on p.id=auth.uid()
 where d.id=p_id and d.type='DE' and p.actif and p.sans_acces_app is not true and (
 p.role='superviseur_principal' or (p.id=d.etabli_par and p.id=any(array['090b2a86-202d-473b-8152-00f4d86139a3'::uuid,'8fc7644f-059f-459f-bb90-62b214e05125'::uuid]) and public.de_rh_membre367(p.id))
 or (p.id=d.avis_delegue_uid and d.avis_delegue_revision is not distinct from d.revision_282 and p.role=public.de_avis_role367(d.id)
 and exists(select 1 from public.profiles s where s.id=d.avis_delegue_par and s.role='superviseur_principal' and s.actif and s.sans_acces_app is not true))))
$$;
create or replace function public.de_avis_delegables367(p_id bigint) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not exists(select 1 from public.profiles where id=auth.uid() and role='superviseur_principal' and actif and sans_acces_app is not true) then raise insufficient_privilege;end if;
 if not exists(select 1 from public.discipline where id=p_id and type='DE' and de_etape in ('signee','refus') and avis_mesure is null and avis_le is null and coalesce(suite,'') not in ('decide','sans_suite')) then raise exception 'Dossier non disponible pour avis.';end if;
 return (select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'nom',p.nom) order by p.nom),'[]') from public.profiles p where p.role=public.de_avis_role367(p_id) and p.actif and p.sans_acces_app is not true);
end $$;
create or replace function public.de_avis_deleguer367(p_id bigint,p_dest uuid,p_revision integer) returns jsonb language plpgsql security definer set search_path='' as $$
declare d public.discipline; p public.profiles;
begin
 if not exists(select 1 from public.profiles where id=auth.uid() and role='superviseur_principal' and actif and sans_acces_app is not true) then raise insufficient_privilege;end if;
 select * into d from public.discipline where id=p_id for update;
 if not found or d.type<>'DE' or d.revision_282 is distinct from p_revision or coalesce(d.de_etape,'') not in ('signee','refus') or d.avis_mesure is not null or d.avis_le is not null or coalesce(d.suite,'') in ('decide','sans_suite') then raise exception 'Dossier non disponible pour avis.';end if;
 select * into p from public.profiles where id=p_dest and role=public.de_avis_role367(p_id) and actif and sans_acces_app is not true for share;
 if not found then raise exception 'Le superviseur doit relever du service concerné.';end if;
 if d.avis_delegue_uid=p_dest and d.avis_delegue_par=auth.uid() and d.avis_delegue_revision=p_revision then return jsonb_build_object('nom',p.nom,'already',true);end if;
 update public.discipline set avis_delegue_uid=p_dest,avis_delegue_par=auth.uid(),avis_delegue_le=now(),avis_delegue_revision=p_revision where id=d.id;
 perform public.notifier(null,array[p_dest],'discipline','Avis hiérarchique délégué',d.ref||' : un superviseur principal vous a confié l’avis hiérarchique.','disc','de-avis:'||d.id,null);
 return jsonb_build_object('nom',p.nom,'already',false);
end $$;
create or replace function public.de_avis_notification367(p_id bigint,p_auteur uuid,p_titre text,p_corps text) returns void language plpgsql security definer set search_path='' as $$
begin
 perform public.notifier(null,array[p_auteur],'discipline',p_titre,p_corps,'disc',case when exists(select 1 from public.discipline where id=p_id and remise_app_le is not null) then 'de-suivi:' else 'de-dossier:' end||p_id,null);
 perform public.notifier(array['superviseur_principal'],null,'discipline','Avis hiérarchique attendu',p_corps,'disc','de-avis:'||p_id,p_auteur);
end $$;
revoke all on function public.de_rh_notifier367(text,text,text),public.de_avis_notification367(bigint,uuid,text,text),public.de_avis_role367(bigint),public.de_rh_membre367(uuid) from public,anon,authenticated;
revoke all on function public.de_creer_autorise367(),public.de_avis_autorise367(bigint),public.de_avis_delegables367(bigint),public.de_avis_deleguer367(bigint,uuid,integer) from public,anon;
grant execute on function public.de_creer_autorise367(),public.de_avis_autorise367(bigint),public.de_avis_delegables367(bigint),public.de_avis_deleguer367(bigint,uuid,integer) to authenticated;
create policy de_creation_limite367 on public.discipline as restrictive for insert to authenticated with check(type is distinct from 'DE' or public.de_creer_autorise367());
create policy de_avis_delegue_lecture367 on public.discipline for select to authenticated using(avis_delegue_uid=auth.uid() and public.de_avis_autorise367(id));

CREATE OR REPLACE FUNCTION public.de_creer(p_matricule text, p_civilite text, p_date date, p_objet text, p_faits text, p_qualif text, p_affect text, p_delegue uuid DEFAULT NULL::uuid, p_consigne text DEFAULT NULL::text, p_dir boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r text := mon_role(); me profiles; dl profiles; d discipline; tid bigint; an text;
begin
  if not public.de_creer_autorise367() then
    raise exception 'Seuls les superviseurs et les responsables peuvent établir une demande d’explication'; end if;
  if coalesce(trim(p_objet),'') = '' or coalesce(trim(p_faits),'') = '' or p_date is null then raise exception 'Date, objet et faits sont obligatoires'; end if;
  select * into me from profiles where id = auth.uid();
  select nom into an from agents where matricule = p_matricule;
  if an is null then raise exception 'Agent introuvable'; end if;
  if p_delegue is not null then
    select * into dl from profiles where id = p_delegue and actif;
    if not found or dl.role not in ('superviseur_principal','superviseur_nettoyage','superviseur_bagages','chef_nettoyage','chef_bagages','responsable_rh','assistante_rh','approvisionnement','responsable_comptabilite') then
      raise exception 'Le recueil peut être délégué aux ressources humaines, à un superviseur ou à un chef d’équipe'; end if;
  end if;
  insert into discipline(type, matricule, civilite, date_faits, objet, faits, qualification, affectation,
      de_etape, etabli_par, etabli_nom, etabli_fonction, delegue_uid, delegue_nom, consigne_delegation)
  values ('DE', p_matricule, coalesce(p_civilite,'M.'), p_date, trim(p_objet), p_faits, p_qualif, p_affect,
      'redigee', me.id, me.nom, role_libelle(me.role), p_delegue, dl.nom, p_consigne)
  returning * into d;
  if p_delegue is not null then
    insert into taches(titre, description, jour, statut, priorite, categorie, assigne_uid, assigne_nom, echeance)
    values ('Demande d’explication à remettre — ' || an,
      'Déléguée par ' || me.nom || ' (' || d.ref || '). ' || coalesce(p_consigne || ' ', '') ||
      'Convoquer l’agent, lui lire et faire comprendre les faits, recueillir sa réponse et sa signature (onglet Discipline).',
      current_date, 'a_faire', 'haute', 'Discipline', dl.id, dl.nom, now() + interval '24 hours')
    returning id into tid;
    update discipline set tache_id = tid where id = d.id;
    perform notifier(null, array[dl.id], 'taches', 'Demande d’explication à remettre',
      me.nom || ' vous confie la remise de la demande d’explication ' || d.ref || ' à ' || an || '.', 'disc', d.ref);
  end if;
  if p_dir and p_delegue is null then update discipline set delegue_dir = true, delegue_nom = 'Ressources humaines' where id = d.id; perform public.de_rh_notifier367('Demande d’explication à remettre : ' || an, me.nom || ' confie aux ressources humaines la remise de ' || d.ref || ' à ' || an || '.', 'remise:' || d.id || ':0'); end if; return jsonb_build_object('id', d.id, 'ref', d.ref);
end $function$
;

CREATE OR REPLACE FUNCTION public.de_creer(p_matricule text, p_civilite text, p_date date, p_objet text, p_faits text, p_qualif text, p_affect text, p_delegue uuid DEFAULT NULL::uuid, p_consigne text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  return public.de_creer(p_matricule,p_civilite,p_date,p_objet,p_faits,p_qualif,p_affect,p_delegue,p_consigne,false);
end $function$
;

CREATE OR REPLACE FUNCTION public.de_avis(p_id bigint, p_mesure text, p_jours integer, p_texte text, p_sig text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare d discipline; me profiles; an text; dest uuid[];
begin
  select * into d from discipline where id = p_id for update;
  if not found or d.type <> 'DE' then raise exception 'Demande introuvable'; end if;
  if not public.de_avis_autorise367(d.id) then raise insufficient_privilege; end if;
  if d.avis_mesure is not null or d.avis_le is not null then raise exception 'Avis déjà enregistré'; end if;
  if coalesce(d.de_etape,'') not in ('signee','refus') or coalesce(d.suite,'') in ('decide','sans_suite') then raise exception 'La réponse de l’agent doit d’abord être recueillie'; end if;
  if d.avis_delegue_uid=auth.uid() and mon_role() in ('superviseur_nettoyage','superviseur_bagages') and p_mesure in ('classement','convocation') then raise exception 'Cette mesure nécessite l’avis du superviseur principal.';end if;
  if p_mesure not in ('classement','avertissement','map','convocation','licenciement') then raise exception 'Mesure inconnue'; end if;
  if p_mesure = 'map' and coalesce(p_jours,0) < 1 then raise exception 'Précisez la durée de mise à pied proposée'; end if;
  select * into me from profiles where id = auth.uid(); select nom into an from agents where matricule = d.matricule;
  update discipline set avis_mesure = p_mesure, avis_jours = case when p_mesure = 'map' then p_jours end, avis_texte = p_texte,
    avis_par = me.id, avis_nom = me.nom, avis_fonction = role_libelle(me.role), avis_le = now(), sig_avis = p_sig,
    suite = case when p_mesure = 'classement' then 'sans_suite' else suite end where id = p_id;
  if p_mesure = 'classement' then
    perform notifier(array['responsable_rh','assistante_rh','approvisionnement'], null, 'discipline', 'Demande d’explication classée sans suite', d.ref || ' — ' || an || ' : classée sans suite par ' || me.nom || '.', 'disc', d.ref, auth.uid());
  elsif p_mesure = 'licenciement' then
    perform notifier(array['responsable_ops','direction','responsable_rh'], null, 'discipline', '⚠ Proposition de licenciement', d.ref || ' — ' || an || ' : ' || me.nom || ' propose un licenciement. Dossier à étudier.', 'disc', d.ref, auth.uid());
  elsif p_mesure = 'convocation' then
    update agents set interdit_service = true, interdit_motif = 'Convocation à l’administration — ne pas prendre service avant confirmation', interdit_ref = d.ref, interdit_depuis = now(), interdit_par = me.nom where matricule = d.matricule;
    insert into interdits_suivi(matricule, action, note, par, par_nom) values (d.matricule, 'interdiction', d.ref, me.id, me.nom);
    dest := encadrement_de(d.matricule) || array_remove(array[d.etabli_par], null);
    perform notifier(array['responsable_rh','assistante_rh','approvisionnement','responsable_ops'], dest, 'discipline', '⛔ ' || an || ' ne doit pas prendre service',
      an || ' (ID ' || d.matricule || ') est convoqué(e) à l’administration (' || d.ref || '). Ne pas le/la laisser prendre service avant confirmation. S’il/elle se présente, confirmez dans l’app.', 'shift', d.ref, auth.uid());
  end if;
end $function$
;

CREATE OR REPLACE FUNCTION public.eps_remise_286(p_id bigint, p_version integer, p_mode text, p_dest uuid DEFAULT NULL::uuid, p_note text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 u uuid:=auth.uid(); r text:=public.mon_role(); d public.discipline; a public.agents; dl public.profiles;
 t public.taches; tid bigint; lib text; details text; auteur text; eligibles jsonb; dest text;
 note text:=nullif(btrim(p_note),''); man boolean; rh boolean:=p_mode='rh';
begin
 if u is null or r is null or r not in ('direction','responsable_ops','coordinateur_ops',
    'responsable_rh','assistante_rh','approvisionnement','responsable_comptabilite',
    'superviseur_principal','superviseur_nettoyage','superviseur_bagages') then
    raise exception 'Remise non autorisée.'; end if;
 select * into d from public.discipline where id=p_id and etabli_par=u for update;
 if not found or d.type is null or d.type not in ('MAP','DE') then
    raise exception 'Seul l’émetteur peut organiser la remise.'; end if;
 if d.type='DE' and not public.de_creer_autorise367() then raise insufficient_privilege; end if;
 if d.revision_282 is distinct from p_version or coalesce(p_version,0)<1
    or d.a_signer_282 is not false or not exists (
      select 1 from public.discipline_revisions_282 h
      where h.dossier=d.id and h.revision=p_version and h.signe_le is not null
      and h.signataire=u and h.signature is not null) then
   raise exception 'Vérifiez la version et la signature de l’émetteur.'; end if;
 if d.de_etape is distinct from 'redigee' or d.statut is null or d.statut not in ('propose','valide')
   or (d.type='MAP' and d.statut<>'valide') or d.signe_le is not null or d.remise_app_le is not null
   or d.lecture_app_le is not null or d.sig_agent is not null or d.sig_temoin is not null
   or d.recueilli_par is not null or d.refus_motif is not null or d.reponse is not null or d.avis_le is not null
   or d.avis_mesure is not null or d.explication_attestee is true then
    raise exception 'Document déjà remis ou traité.'; end if;
 if p_mode is null or p_mode not in ('liste','moi','rh','sup','chef','autre')
   or ((p_mode in ('moi','rh','liste')) <> (p_dest is null)) or (p_mode='moi' and note is not null)
   or length(note)>500 then raise exception 'Choix de remise ou consigne invalide.'; end if;
 if d.remise_revision_286=p_version then
   if p_mode<>'liste' and d.delegue_uid is not distinct from p_dest and d.delegue_dir is not distinct from rh
      and d.consigne_remise_286 is not distinct from note then
     return jsonb_build_object('ok',true,'nom',d.delegue_nom);
   end if;
   raise exception 'Remise déjà organisée. Actualisez le dossier.';
 end if;

 select * into a from public.agents where matricule=d.matricule;
 if not found then raise exception 'Agent introuvable.'; end if;
 select nom into auteur from public.profiles where id=u;
 man:=coalesce(a.service,'') ilike '%manut%' or coalesce(a.equipe,'') ilike 'Manut%';
 if p_mode in ('liste','sup','chef','autre') then
   -- Pas de rapprochement approximatif des noms. Les comptes sont identifiés par leur id.
   select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'nom',p.nom,'role',p.role,
       'sup',p.role=case when man then 'superviseur_bagages' else 'superviseur_nettoyage' end,
       'chef',p.role like 'chef_%' and g.equipe=a.equipe,
       'equipe',g.equipe) order by (g.equipe=a.equipe) desc nulls last,p.nom,p.id),'[]'::jsonb)
     into eligibles from public.profiles p left join public.agents g on g.matricule=p.matricule
     where p.actif and p.sans_acces_app is not true and p.id<>u and p.matricule is distinct from d.matricule
     and coalesce(g.actif,true)
     and (p.role in ('superviseur_principal','superviseur_bagages','superviseur_nettoyage')
       or p.role=case when man then 'chef_bagages' else 'chef_nettoyage' end);
   if p_mode='liste' then return eligibles; end if;
   if not exists(select 1 from jsonb_array_elements(eligibles) e where e->>'id'=p_dest::text and
        (p_mode='autre' or (e->>p_mode)::boolean)) then
       raise exception 'Choisissez une personne habilitée pour cette remise.'; end if;
   select * into dl from public.profiles where id=p_dest and actif and sans_acces_app is not true for share;
   if not found then raise exception 'Compte indisponible.'; end if;
 end if;

 lib:=case when d.type='MAP' then 'Mise à pied' else 'Demande d’explication' end;
 dest:=case when rh then 'Ressources humaines' else dl.nom end;
 if d.tache_id is not null then
   select * into t from public.taches where id=d.tache_id for update;
   if not found or t.statut not in ('a_faire','en_cours') or t.categorie is distinct from 'Discipline'
      or t.assigne_uid is distinct from d.delegue_uid or coalesce(strpos(t.description,'('||d.ref||')'),0)=0 then
     raise exception 'La tâche de remise a changé. Vérifiez le dossier.'; end if;
 end if;
 if p_dest is not null then
   details:='Déléguée par '||auteur||' ('||d.ref||'). '||coalesce(d.consigne_delegation||' ','')||
    'Convoquer l’agent et ouvrir la version corrigée dans Discipline pour recueillir '||
    case when d.type='MAP' then 'son accusé de réception.' else 'sa réponse et sa signature.' end||
    coalesce(' Consigne de remise : '||note,'');
   if t.id is null then
     insert into public.taches(titre,description,jour,statut,priorite,categorie,assigne_uid,assigne_nom,echeance,test)
       values(lib||' à remettre — '||a.nom,details,current_date,'a_faire','haute','Discipline',
          dl.id,dl.nom,now()+interval '24 hours',coalesce(d.test,false)) returning id into tid;
   else
     update public.taches set assigne_uid=dl.id,assigne_nom=dl.nom,description=details,
       maj_nom=auteur,maj_le=now() where id=t.id returning id into tid;
     -- nt_tache notifie déjà lors d'une nouvelle attribution.
     if t.assigne_uid=dl.id or t.cree_par=dl.id then
       perform public.notifier(null,array[dl.id],'taches',lib||' à remettre',
         'La version corrigée de '||d.ref||' est prête à remettre.','disc','remise:'||d.id||':'||p_version,u);
     end if;
   end if;
 else
   if t.id is not null then
     update public.taches set statut='annule',maj_nom=auteur,maj_le=now(),
       commentaire='Attribution remplacée après correction de '||d.ref where id=t.id;
   end if;
   if rh then
     if d.type='DE' then perform public.de_rh_notifier367(lib||' à remettre',auteur||' confie aux ressources humaines la remise de '||d.ref||' à '||a.nom||'.','remise:'||d.id||':'||p_version); else
     perform public.notifier(array['responsable_rh','assistante_rh','approvisionnement','responsable_comptabilite'],null,'discipline',lib||' à remettre',auteur||' confie aux ressources humaines la remise de '||d.ref||' à '||a.nom||'.','disc','remise:'||d.id||':'||p_version,u);end if;
   end if;
 end if;
 update public.discipline set remise_revision_286=p_version,consigne_remise_286=note,
   delegue_uid=p_dest,delegue_nom=dest,delegue_dir=rh,tache_id=tid where id=d.id;
 return jsonb_build_object('ok',true,'nom',dest);
end $function$
;

CREATE OR REPLACE FUNCTION public.de_signer(p_id bigint, p_reponse text, p_sig_agent text, p_refus boolean, p_refus_motif text, p_temoin text, p_sig_temoin text, p_atteste boolean, p_hash text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare d discipline; me profiles;
begin
  select * into d from discipline where id = p_id for update;
  if not found or d.type not in ('DE','AVT','MAP') then raise exception 'Document introuvable'; end if;
  if auth.uid() is null or not coalesce((auth.uid() in (d.etabli_par, d.delegue_uid) or (d.type='DE' and d.delegue2_uid=auth.uid() and exists(select 1 from profiles p where p.id=auth.uid() and p.actif and not coalesce(p.sans_acces_app,false) and p.role in ('chef_nettoyage','chef_bagages'))) or (d.delegue_dir and mon_role() in ('direction','responsable_ops','coordinateur_ops','responsable_rh','assistante_rh','approvisionnement','responsable_comptabilite')) or mon_role() in ('direction','responsable_ops','coordinateur_ops','responsable_rh','assistante_rh','approvisionnement','responsable_comptabilite')),false) then raise exception 'Non autorisé'; end if;
  if d.type='DE' and not exists(select 1 from profiles p where p.id=auth.uid() and p.actif and p.sans_acces_app is not true) then raise insufficient_privilege;end if;
  if d.type='DE' and mon_role() in ('responsable_rh','assistante_rh','approvisionnement','responsable_comptabilite') and not coalesce(((d.delegue_dir is true and public.de_rh_membre367(auth.uid())) or (d.delegue_uid=auth.uid() and public.de_rh_membre367(auth.uid())) or (d.etabli_par=auth.uid() and public.de_creer_autorise367())),false) then raise insufficient_privilege;end if;
  if (d.type='DE' and (d.remise_app_le is not null or d.a_signer_282 is true)) or d.de_etape <> 'redigee' then raise exception 'Document déjà signé'; end if;
  if d.type = 'DE' and not coalesce(p_atteste, false) then raise exception 'Attestez avoir lu et fait comprendre les faits à l’agent'; end if;
  if p_refus then
    if coalesce(trim(p_temoin),'') = '' or p_sig_temoin is null then raise exception 'Témoin et signature du témoin requis'; end if;
  elsif p_sig_agent is null then raise exception 'Signature de l’agent requise'; end if;
  select * into me from profiles where id = auth.uid();
  update discipline set reponse = case when p_refus then null else p_reponse end, sig_agent = case when p_refus then null else p_sig_agent end,
    refus_motif = case when p_refus then p_refus_motif end, temoin_nom = case when p_refus then trim(p_temoin) end,
    sig_temoin = case when p_refus then p_sig_temoin end, explication_attestee = coalesce(p_atteste, false), signe_le = now(),
    recueilli_par = me.id, recueilli_nom = me.nom, recueilli_fonction = role_libelle(me.role),
    doc_hash = p_hash, de_etape = case when p_refus then 'refus' else 'signee' end, statut = 'notifie'
  where id = p_id;
  if d.tache_id is not null then
    update taches set statut = 'fait', maj_nom = me.nom, maj_le = now(), commentaire = 'Document ' || d.ref || ' remis' where id = d.tache_id;
  end if;
  if d.type = 'DE' and p_refus then update discipline set suite = 'transmis', transmis_a = array(select id from profiles where actif and role in ('direction','responsable_ops','coordinateur_ops','responsable_rh','assistante_rh','approvisionnement','responsable_comptabilite')), transmis_noms = array(select nom from profiles where actif and role in ('direction','responsable_ops','coordinateur_ops','responsable_rh','assistante_rh','approvisionnement','responsable_comptabilite')), transmis_le = now() where id = p_id; perform notifier(array['direction','responsable_ops','coordinateur_ops','responsable_rh','assistante_rh','approvisionnement','responsable_comptabilite'], null, 'discipline', 'Refus de répondre : ' || d.ref, 'L’agent a refusé de répondre à la demande d’explication ' || d.ref || '. Le dossier est transmis à la direction pour la suite.', 'disc', 'refus:' || p_id); end if; if d.type = 'DE' and d.etabli_par is not null then
    perform public.de_avis_notification367(d.id,d.etabli_par,'Réponse à la demande d’explication reçue',d.ref || ' : ' || case when p_refus then 'refus de l’agent constaté' else 'réponse et signature recueillies' end || ' par ' || me.nom || '.');
  end if;
end $function$
;

-- Preserve the current direct response implementation, only change its notification target/wording.
do $migration$ declare f text; old text:=$old$perform public.notifier(null,array[e.auteur],'discipline','Réponse signée reçue','Une réponse est disponible dans votre dossier pour avis.','disc','de-suivi:'||p_id);$old$; new text:=$new$perform public.de_avis_notification367(p_id,e.auteur,'Réponse signée reçue','Une réponse signée est disponible dans le dossier.');$new$;begin
 select pg_get_functiondef('public.de_app_repondre(bigint,text,boolean,text)'::regprocedure) into f;
 if length(f)-length(replace(f,old,''))<>length(old) then raise exception 'Notification de réponse directe modifiée; revue manuelle requise.';end if;
 execute replace(f,old,new);
end $migration$;
commit;
