begin;
alter table public.discipline add column if not exists delegue2_uid uuid references public.profiles(id), add column if not exists delegue2_nom text, add column if not exists tache2_id bigint references public.taches(id);
alter table public.discipline add constraint discipline_delegue2_distinct_366 check(delegue2_uid is null or (type='DE' and delegue_uid is not null and delegue_uid<>delegue2_uid and tache2_id is not null));
create policy disc_second_delegate_366 on public.discipline for select to authenticated using (delegue2_uid=auth.uid() and mon_role() in ('chef_nettoyage','chef_bagages') and exists(select 1 from public.profiles p where p.id=auth.uid() and p.actif and not coalesce(p.sans_acces_app,false)));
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
    perform notifier(null, array[d.etabli_par], 'discipline', 'Avis à donner : demande d’explication remise',
      d.ref || ' : ' || case when p_refus then 'refus de l’agent constaté' else 'réponse et signature recueillies' end || ' par ' || me.nom || '. Donnez votre avis et la suite à donner.', 'disc', d.ref);
  end if;
end $function$
;
create or replace function public.de_add_delegate_366(p_id bigint,p_ref text,p_revision integer,p_dest uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare d public.discipline; t public.taches; p public.profiles; q public.profiles; ag public.agents; newtask bigint;
begin
 select * into d from public.discipline where id=p_id for update;
 if not found or auth.uid() is null or d.etabli_par is distinct from auth.uid() or d.type<>'DE'
 or d.ref is distinct from p_ref or d.revision_282 is distinct from p_revision
 or d.test is true or d.a_signer_282 is true or d.remise_app_le is not null or d.de_etape<>'redigee' or d.statut not in ('propose','valide') or d.signe_le is not null
 or (d.revision_282>0 and d.remise_revision_286 is distinct from d.revision_282)
 or d.delegue_uid is null or d.delegue_dir is true or d.tache_id is null then raise exception 'Dossier non éligible à une deuxième délégation.'; end if;
 if not exists(select 1 from public.profiles where id=auth.uid() and actif and not coalesce(sans_acces_app,false) and role in ('direction','responsable_ops','coordinateur_ops','responsable_rh','assistante_rh','approvisionnement','responsable_comptabilite','superviseur_principal','superviseur_nettoyage','superviseur_bagages')) then raise insufficient_privilege;end if;
 if d.delegue2_uid=p_dest then return jsonb_build_object('id',d.tache2_id,'nom',d.delegue2_nom,'already',true);end if;
 if d.delegue2_uid is not null or p_dest is null or p_dest=d.delegue_uid then raise exception 'Une deuxième personne distincte est requise.'; end if;
 select * into p from public.profiles where id=d.delegue_uid and actif and not coalesce(sans_acces_app,false);
 select * into q from public.profiles where id=p_dest and actif and not coalesce(sans_acces_app,false);
 select * into ag from public.agents where matricule=d.matricule and actif;
 if p.id is null or q.id is null or ag.matricule is null or p.role not in ('chef_nettoyage','chef_bagages') or q.role is distinct from p.role or q.matricule is null or q.matricule=d.matricule or p.matricule=d.matricule
 or not exists (select 1 from public.agents a join public.agents b on b.matricule=q.matricule where a.matricule=p.matricule and a.actif and b.actif and a.equipe=ag.equipe and b.equipe=ag.equipe and a.service=ag.service and b.service=ag.service) then raise exception 'Choisissez deux chefs actifs du même groupe et service que l’agent.'; end if;
 select * into t from public.taches where id=d.tache_id for update;
 if not found or t.categorie is distinct from 'Discipline' or t.assigne_uid is distinct from p.id or t.statut not in ('a_faire','en_cours') then raise exception 'La tâche principale a changé.';end if;
 insert into public.taches(titre,description,jour,statut,priorite,categorie,assigne_uid,assigne_nom,echeance,cree_par,cree_nom,service,domaine,cible,individuelle,speciale,test)
 values(t.titre,t.description,t.jour,'a_faire',t.priorite,t.categorie,q.id,q.nom,t.echeance,t.cree_par,t.cree_nom,t.service,t.domaine,t.cible,t.individuelle,t.speciale,false) returning id into newtask;
 update public.discipline set delegue2_uid=q.id,delegue2_nom=q.nom,tache2_id=newtask where id=d.id;
 return jsonb_build_object('id',newtask,'nom',q.nom,'already',false);
end $$;
revoke all on function public.de_add_delegate_366(bigint,text,integer,uuid) from public,anon;
grant execute on function public.de_add_delegate_366(bigint,text,integer,uuid) to authenticated;
create or replace function public.de_close_second_366() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if old.tache2_id is null then return new;end if;
 if new.de_etape in ('signee','refus') and old.de_etape='redigee' then
 update public.taches set statut='fait',maj_nom=new.recueilli_nom,maj_le=now(),commentaire='Document '||new.ref||' remis (délégation partagée)' where id=old.tache2_id and statut in ('a_faire','en_cours');
 elsif new.remise_app_le is distinct from old.remise_app_le or new.revision_282 is distinct from old.revision_282 or new.delegue_uid is distinct from old.delegue_uid or new.statut in ('annule','refuse') then
 update public.taches set statut='annule',maj_nom=new.etabli_nom,maj_le=now(),commentaire='Remise remplacée : '||new.ref where id=old.tache2_id and statut in ('a_faire','en_cours');
 new.delegue2_uid=null;new.delegue2_nom=null;new.tache2_id=null;
 end if;return new;
end $$;
revoke all on function public.de_close_second_366() from public,anon,authenticated;
create trigger de_close_second_366 before update on public.discipline for each row execute function public.de_close_second_366();
commit;
