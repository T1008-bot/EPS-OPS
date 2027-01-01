-- Suivi individuel. Une ligne par action, sans écriture bancaire ni validation du mois.
create table eps_paie342.suivi362 (
  mois date not null check (extract(day from mois)=1),
  revision bigint not null check (revision>0),
  nature text not null check (nature in ('salaire','depense')),
  cle text not null check (length(cle) between 1 and 160),
  prevu numeric not null check (prevu>=0),
  realise numeric not null check (realise>=0 and realise<=prevu),
  observation text not null check (length(observation)<=500),
  auteur uuid not null,
  saisi_le timestamptz not null default clock_timestamp(),
  primary key(mois,revision),
  check (nature='depense' or realise in (0,prevu))
);
alter table eps_paie342.suivi362 enable row level security;
revoke all on eps_paie342.suivi362 from public,anon,authenticated;
create index suivi362_ligne on eps_paie342.suivi362(mois,nature,cle,revision desc);

create function public.paie_suivi_lire362(p_mois date)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare ferme boolean; etat jsonb; rev bigint;
begin
 if auth.uid() is null or not coalesce(public.mon_role() in
   ('direction','responsable_ops','responsable_comptabilite','coordinateur_ops','approvisionnement'),false)
 then raise exception 'Accès à la paie refusé.'; end if;
 if p_mois is null or p_mois not between date '2000-01-01' and date '2100-12-01' or extract(day from p_mois)<>1
 then raise exception 'Mois incorrect.'; end if;
 ferme:=exists(select from eps_paie342.validations346 where mois=p_mois);
 select coalesce(max(t.revision),0), coalesce(jsonb_agg(to_jsonb(t)-'revision'),'[]'::jsonb)
 into rev,etat from (
   select distinct on (nature,cle) nature,cle,prevu,realise,observation,revision
   from eps_paie342.suivi362 where mois=p_mois order by nature,cle,revision desc
 ) t;
 return jsonb_build_object('mois',p_mois,'version',rev::text,'ferme',ferme,
   'modifiable',not ferme and eps_paie342.autorise346(),'lignes',etat);
end $$;

create function public.paie_suivi_sauver362(p_mois date,p_version text,p_nature text,p_cle text,
  p_libelle text,p_prevu numeric,p_realise numeric,p_motif text,p_revision_depenses integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  courant jsonb; ligne jsonb; montant numeric; lib text; rev bigint; motif text:=btrim(coalesce(p_motif,''));
  original eps_paie342.mois;
begin
 if auth.uid() is null or not eps_paie342.autorise346() then raise exception 'Compte non habilité au pointage de la paie.'; end if;
 if p_mois is null or p_mois not between date '2000-01-01' and date '2100-12-01' or extract(day from p_mois)<>1
 then raise exception 'Mois incorrect.'; end if;
 if p_nature is null or p_nature not in ('salaire','depense') or coalesce(length(p_cle),0) not between 1 and 160
   or length(motif)>500 or p_realise is null or not (p_realise between 0 and 999999999999.99) or p_realise<>round(p_realise,2)
 then raise exception 'Ligne, observation ou montant incorrect.'; end if;
 perform pg_advisory_xact_lock(346,p_mois-date '2000-01-01');
 if exists(select from eps_paie342.validations346 where mois=p_mois) then raise exception 'Mois déjà validé. Le suivi est clôturé.'; end if;
 select coalesce(max(revision),0) into rev from eps_paie342.suivi362 where mois=p_mois;
 if p_version is distinct from rev::text then raise exception 'Le suivi a changé. Rouvrez le mois.'; end if;
 if p_nature='salaire' then
   select l into strict ligne from jsonb_array_elements(eps_paie342.lignes346(extract(year from p_mois)::int,extract(month from p_mois)::int)) l
     where l->>'cle'=p_cle;
   montant:=round((ligne->>'net')::numeric,2);
   lib:=ligne->>'nom';
   if p_realise>0 and p_realise<>montant then raise exception 'Confirmez le net exact de ce salaire.'; end if;
   if p_realise>0 and motif<>'' then raise exception 'Retirez le motif de blocage avant de confirmer le salaire.'; end if;
 else
   select * into original from eps_paie342.mois where mois=p_mois for update;
   courant:=public.paie_depenses_lire342(p_mois);
   if p_revision_depenses is distinct from (courant->>'revision')::integer then raise exception 'Dépenses modifiées. Rouvrez le suivi.'; end if;
   select l into strict ligne from jsonb_array_elements(courant->'lignes') l where l->>'code'=p_cle;
   if ligne->>'statut' in ('annulee','payee') then raise exception 'Facture déjà payée ou annulée.'; end if;
   montant:=(ligne->>'montant')::numeric;
   lib:=ligne->>'libelle';
 end if;
 montant:=greatest(0,coalesce(montant,0));
 if p_prevu is distinct from montant or lib is distinct from p_libelle or p_realise>montant
 then raise exception 'La ligne a changé. Rechargez la paie et vérifiez le montant.'; end if;
 if montant=0 and not exists(select from eps_paie342.suivi362 where mois=p_mois and nature=p_nature and cle=p_cle)
 then raise exception 'Aucun versement dû.'; end if;
 insert into eps_paie342.suivi362(mois,revision,nature,cle,prevu,realise,observation,auteur)
 values(p_mois,rev+1,p_nature,p_cle,montant,p_realise,motif,auth.uid());
 -- La rubrique historique « autres » possédait déjà une colonne de réalisé.
 -- Maintenir la compatibilité du journal et des lecteurs précédents.
 if p_nature='depense' and ligne->>'rubrique'='autres' and coalesce((ligne->>'realise')::numeric,0)<>p_realise then
   if original.lignes->p_cle is null then raise exception 'Dépense absente. Rouvrez le suivi.'; end if;
   update eps_paie342.mois set lignes=jsonb_set(lignes,array[p_cle,'realise'],to_jsonb(p_realise)),
      revision=revision+1,modifie_par=auth.uid(),modifie_le=now()
      where mois=p_mois returning * into strict original;
   insert into eps_paie342.journal(mois,revision,donnees,auteur) values(p_mois,original.revision,to_jsonb(original),auth.uid());
 end if;
 return public.paie_suivi_lire362(p_mois)||jsonb_build_object('revision_depenses',original.revision);
exception when no_data_found or too_many_rows then raise exception 'Ligne absente ou ambiguë. Rouvrez le suivi.';
end $$;

-- Un ancien client et un import modifient le budget, jamais le pointage.
create function eps_paie342.proteger_realise362() returns trigger
language plpgsql security definer set search_path='' as $$
declare v record;
begin
 for v in
   select coalesce(n.key,a.key) code,coalesce((n.value->>'realise')::numeric,0) montant
   from jsonb_each(new.lignes) n full join jsonb_each(old.lignes) a using(key)
   where coalesce((n.value->>'realise')::numeric,0)<>coalesce((a.value->>'realise')::numeric,0)
 loop
   if not eps_paie342.autorise346() or exists(select from eps_paie342.validations346 where mois=new.mois)
     or (select realise from eps_paie342.suivi362 where mois=new.mois and nature='depense'
       and cle=v.code order by revision desc limit 1) is distinct from v.montant
   then raise exception 'Utilisez Suivi de paie pour modifier le réalisé.'; end if;
 end loop;
 return new;
end $$;
revoke all on function eps_paie342.proteger_realise362() from public,anon,authenticated;
create trigger proteger_realise362 before update of lignes on eps_paie342.mois
for each row execute function eps_paie342.proteger_realise362();

-- Vérifier le suivi et le classeur sous le même verrou. La procédure historique
-- reste responsable de toutes les vérifications de fin de mois et de l’archive.
create function public.paie_valider362(p_mois date,p_lignes jsonb,p_depenses jsonb,p_classeur text,
 p_virements boolean,p_version_suivi text) returns jsonb
 language plpgsql security invoker set search_path='' as $$
declare etat jsonb;
begin
 etat:=public.paie_suivi_lire362(p_mois);
 if (etat->>'modifiable')::boolean is not true then raise exception 'Validation non autorisée.';end if;
 perform pg_advisory_xact_lock(346,(p_mois-interval '1 month')::date-date '2000-01-01');
 perform pg_advisory_xact_lock(346,p_mois-date '2000-01-01');
 etat:=public.paie_suivi_lire362(p_mois);
 if p_version_suivi is distinct from etat->>'version' then raise exception 'Suivi modifié. Rechargez avant la validation.';end if;
 return public.paie_valider346(p_mois,p_lignes,p_depenses,p_classeur,p_virements);
end $$;
revoke all on function public.paie_suivi_lire362(date),public.paie_suivi_sauver362(date,text,text,text,text,numeric,numeric,text,integer),public.paie_valider362(date,jsonb,jsonb,text,boolean,text) from public,anon,authenticated;
grant execute on function public.paie_suivi_lire362(date),public.paie_suivi_sauver362(date,text,text,text,text,numeric,numeric,text,integer),public.paie_valider362(date,jsonb,jsonb,text,boolean,text) to authenticated;
notify pgrst,'reload schema';
