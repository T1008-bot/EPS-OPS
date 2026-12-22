-- Les consignes d'organisation ne font pas partie du texte signé.
alter table public.discipline
  add column remise_revision_286 integer,
  add column consigne_remise_286 text;

create function public.eps_remise_286(p_id bigint,p_version integer,p_mode text,
 p_dest uuid default null,p_note text default null)
returns jsonb language plpgsql security definer set search_path='' as $fn$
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
     perform public.notifier(array['responsable_rh','assistante_rh','approvisionnement','responsable_comptabilite'],
       null,'discipline',lib||' à remettre',auteur||' confie aux ressources humaines la remise de '||d.ref||
       ' à '||a.nom||'.','disc','remise:'||d.id||':'||p_version,u);
   end if;
 end if;
 update public.discipline set remise_revision_286=p_version,consigne_remise_286=note,
   delegue_uid=p_dest,delegue_nom=dest,delegue_dir=rh,tache_id=tid where id=d.id;
 return jsonb_build_object('ok',true,'nom',dest);
end $fn$;
revoke all on function public.eps_remise_286(bigint,integer,text,uuid,text) from public,anon;
grant execute on function public.eps_remise_286(bigint,integer,text,uuid,text) to authenticated;
notify pgrst,'reload schema';
