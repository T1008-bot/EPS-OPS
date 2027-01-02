-- REVIEW ONLY. Apply in same controlled release as compatible frontend, not
-- separately from version bump. Existing direct read('*') must be migrated.
begin;
-- Explicit projections. Definer views implement the original row authorization
-- manually; no unfiltered owner-context view and no SELECT * from base table.
create view public.eps_conges_read371 with (security_barrier=true) as
select c.id,
 c.matricule,
 c.date_debut,
 c.date_fin,
 c.type,
 c.statut,
 c.motif,
 c.cree_par,
 c.cree_nom,
 c.cree_le,
 c.valide_par,
 c.valide_nom,
 c.valide_le,
 c.date_fin_initiale,
 c.retour_nom,
 c.retour_motif,
 c.paiement_le,
 c.nom_libre,
 c.fonction_libelle,
 c.section,
 c.jours,
 c.anticipe,
 case when eps_access371.accounting() then c.montant end as montant from public.conges c
where eps_access371.active_role() is not null and eps_access371.leave_read(c.matricule);
create view public.eps_commandes_read371 with (security_barrier=true) as
select c.id,
 c.ref,
 c.categorie,
 c.sous_categorie,
 c.sous_categorie_autre,
 c.motif,
 c.objet,
 c.description,
 c.references_txt,
 c.quantite,
 c.equipement_id,
 c.urgence,
 c.destinataire,
 c.statut,
 c.vue_le,
 c.vue_par,
 c.decide_le,
 c.decide_par,
 c.decision_comm,
 c.commande_le,
 c.commande_par,
 c.commande_comm,
 c.recue_le,
 c.recue_par,
 c.recue_comm,
 c.preuve_chemin,
 c.cree_par,
 c.cree_nom,
 c.cree_role,
 c.created_at,
 case when eps_access371.accounting() or c.cree_par=auth.uid() then c.montant_estime end as montant_estime,
 case when eps_access371.accounting() then c.fournisseur_id end as fournisseur_id,
 c.compta_statut, -- operational agreement/rejection, no accounting details
 case when eps_access371.accounting() then c.compta_note end as compta_note,
 case when eps_access371.accounting() then c.compta_par end as compta_par,
 case when eps_access371.accounting() then c.compta_nom end as compta_nom,
 case when eps_access371.accounting() then c.compta_le end as compta_le,
 c.site,
 c.seuil_ref,
 c.magasin_id,
 c.article_id,
 c.planifie_le,
 c.planifie_par from public.commandes c
where eps_access371.active_role() is not null and coalesce(public.cmd_voit(c),false);
revoke all on public.eps_conges_read371,public.eps_commandes_read371 from public,anon;
grant select on public.eps_conges_read371,public.eps_commandes_read371 to authenticated;
-- All authenticated sessions share DB role; sensitive columns cannot be granted
-- conditionally by identity. Use only the filtered views above for those fields.
revoke select on public.conges,public.commandes from public,anon,authenticated;
revoke select (montant) on public.conges from public,anon,authenticated;
revoke select (montant_estime,fournisseur_id,compta_note,compta_par,compta_nom,compta_le) on public.commandes from public,anon,authenticated;
grant select (id,matricule,date_debut,date_fin,type,statut,motif,cree_par,cree_nom,cree_le,valide_par,valide_nom,valide_le,date_fin_initiale,retour_nom,retour_motif,paiement_le,nom_libre,fonction_libelle,section,jours,anticipe) on public.conges to authenticated;
grant select (id,ref,categorie,sous_categorie,sous_categorie_autre,motif,objet,description,references_txt,quantite,equipement_id,urgence,destinataire,statut,vue_le,vue_par,decide_le,decide_par,decision_comm,commande_le,commande_par,commande_comm,recue_le,recue_par,recue_comm,preuve_chemin,cree_par,cree_nom,cree_role,created_at,site,seuil_ref,magasin_id,article_id,planifie_le,planifie_par,compta_statut) on public.commandes to authenticated;
create policy access371_conges on public.conges as restrictive for select to authenticated using(eps_access371.leave_read(matricule));
-- Retain existing operational writes. Reject unauthorized financial changes
-- with a BEFORE trigger (including direct REST calls bypassing the UI).
create function eps_access371.conges_amount_guard() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if not eps_access371.accounting() and (case when tg_op='INSERT' then new.montant is not null else new.montant is distinct from old.montant end) then raise exception using errcode='42501',message='Montant du congé réservé à la comptabilité.';end if;
 return new;
end $$;
create trigger access371_conges_amount before insert or update on public.conges for each row execute function eps_access371.conges_amount_guard();
create function eps_access371.commandes_amount_guard() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if not eps_access371.accounting() then
  if tg_op='INSERT' then
   if new.compta_statut is not null or new.compta_note is not null or new.compta_par is not null or new.compta_nom is not null or new.compta_le is not null or new.fournisseur_id is not null or (new.montant_estime is not null and new.cree_par is distinct from auth.uid()) then raise exception using errcode='42501',message='Données comptables réservées.';end if;
  else
   if row(new.compta_statut,new.compta_note,new.compta_par,new.compta_nom,new.compta_le,new.fournisseur_id) is distinct from row(old.compta_statut,old.compta_note,old.compta_par,old.compta_nom,old.compta_le,old.fournisseur_id) or (new.montant_estime is distinct from old.montant_estime and old.cree_par is distinct from auth.uid()) then raise exception using errcode='42501',message='Données comptables réservées.';end if;
  end if;
 end if;
 return new;
end $$;
revoke all on function eps_access371.conges_amount_guard(),eps_access371.commandes_amount_guard() from public,anon,authenticated;
create trigger access371_commandes_amount before insert or update on public.commandes for each row execute function eps_access371.commandes_amount_guard();
-- Existing operational order lifecycle events remain visible; financial event
-- comments and historic accounting notifications are private.
create policy access371_cmd_events on public.commande_events as restrictive for select to authenticated using(coalesce(commentaire,'') not like 'Comptabilité : %' or eps_access371.accounting());
create policy access371_compta_notifs on public.notifications as restrictive for select to authenticated using(coalesce(ref,'') not like 'cpt:%' or coalesce(corps,'')='' or eps_access371.accounting());
-- Shared leave service explicitly separates financial privilege from HR edit.
do $$declare f oid; d text; old text; new text;begin
 select p.oid,pg_get_functiondef(p.oid) into strict f,d from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='conge_gestion' and pg_get_function_identity_arguments(p.oid)='p_action text, p jsonb';
 if md5(d)<>'745e3a8433aa3d4a5dea058ddbc5ff01' then raise exception 'EPS371 conge_gestion drift';end if;
 old:=$old$'finance',a.role in ('direction','responsable_ops','coordinateur_ops','responsable_comptabilite','approvisionnement')$old$;
 new:=$new$'finance',eps_access371.accounting()$new$;
 if position(old in d)=0 then raise exception 'EPS371 leave finance anchor missing';end if;
 d:=replace(d,old,new);
 d:=replace(d,$old$'pay',a.role='responsable_comptabilite','confirm',a.role='responsable_comptabilite'$old$,$new$'pay',a.role='responsable_comptabilite' and eps_access371.accounting(),'confirm',a.role='responsable_comptabilite' and eps_access371.accounting()$new$);
 execute d;
end $$;
-- The existing compta RPC also sends a payment-decision note to the requester.
-- Keep a generic operational update but don't transmit private accounting note.
-- Applied BEFORE the fingerprint guard migration (which must use the new
-- digest or be combined with a single precondition). This separate candidate
-- intentionally does not patch the original RPC until merged/reviewed.
rollback; -- hard guard
