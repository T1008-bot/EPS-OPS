-- EPS 365 · La date du service est celle de la fiche en UTC.
-- Les horaires restent dans leurs sources actuelles. Seule une dérogation
-- explicite à l'ouverture proposée est enregistrée sur le départ.
alter table public.allocation_vol
  add column revision uuid not null default gen_random_uuid(),
  add column ouverture_manuelle text,
  add column saisie_le timestamptz,
  add column saisie_par uuid,
  add column affectation_saisie jsonb not null default '{}'::jsonb,
  add column ecarts_import jsonb not null default '{}'::jsonb,
  add constraint allocation_saisie365 check (jsonb_typeof(affectation_saisie)='object' and jsonb_typeof(ecarts_import)='object'),
  add constraint allocation_ouverture365 check
    (ouverture_manuelle is null or (sens='D' and ouverture_manuelle ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'));

-- Les clés du relais et de l'import Excel restent (jour,sens,numero).
-- Reprendre aussi la clé d'une carte existante pour les variantes SIV/D0 et les zéros.
create unique index allocation_service365 on public.allocation_vol
  (jour,sens,public.norm_vol(regexp_replace(public.norm_vol(numero),'^SIV([0-9]+)$','D0\1')));
create index allocation_lien365 on public.allocation_vol(vol_id) where vol_id is not null;

create function eps_fa317.cle365() returns trigger language plpgsql
security definer set search_path='' as $$
declare cle text:=eps_fa317.code(new.numero); existant text;
begin
 if cle='' then raise exception 'FA365_NUMERO'; end if;
 select a.numero into existant from public.allocation_vol a
 where a.jour=new.jour and a.sens=new.sens and eps_fa317.code(a.numero)=cle;
 new.numero:=coalesce(existant,cle);
 return new;
end $$;
revoke all on function eps_fa317.cle365() from public,anon,authenticated;
create trigger aa_cle365 before insert on public.allocation_vol
 for each row execute function eps_fa317.cle365();

-- Une correction de poste ne doit pas rejouer un ancien programme sur le vol.
-- Conserver les fonctions de liaison pour les imports et les mises à jour du radar.
create or replace trigger al_lier before insert or update of jour,sens,numero,numero_brut,vol_id,station,heure_prevue,heure_estimee,heure_reelle,statut
 on public.allocation_vol for each row execute function public.alloc_lier();
create or replace trigger al_confirmer after insert or update of jour,sens,numero,numero_brut,vol_id,station,heure_prevue,heure_estimee,heure_reelle,statut
 on public.allocation_vol for each row execute function public.alloc_confirmer();

create function eps_fa317.garder365() returns trigger language plpgsql
security definer set search_path='' as $$
declare
 champ text; valeur text; recu text; ecarts jsonb; saisie jsonb;
begin
 new.revision:=gen_random_uuid();
 -- Un horaire à cheval sur deux jours ne justifie pas une deuxième
 -- affectation manuelle du même mouvement. Les anciens historiques restent intacts.
 if new.vol_id is not null and (tg_op='INSERT' or new.vol_id is distinct from old.vol_id) then
   if exists(select 1 from public.allocation_vol x where x.vol_id=new.vol_id
     and (x.jour,x.sens,x.numero)<>(new.jour,new.sens,new.numero)
     and (x.saisie_le is not null or x.statut='Affectation manuelle' or new.saisie_le is not null))
   then raise exception 'FA365_DOUBLON'; end if;
 end if;
 if tg_op='INSERT' then return new; end if;
 if new.importe_le is distinct from old.importe_le or new.importe_par is distinct from old.importe_par then
   -- Même ligne réimportée. Les horaires suivent le fichier, les saisies explicites
   -- restent prioritaires. Les différences sont présentées dans la fiche.
   -- Limiter aussi les anciennes données JSON aux cinq champs d'affectation.
   select coalesce(jsonb_object_agg(k,v),'{}'::jsonb) into saisie
   from jsonb_each(old.affectation_saisie) as p(k,v)
   where k in ('poste','pbb','porte','tapis','comptoirs') and jsonb_typeof(v)='string';
   if old.statut='Affectation manuelle' and old.saisie_le is null then
     saisie:=jsonb_strip_nulls(jsonb_build_object('poste',old.poste,'pbb',old.pbb,'porte',old.porte,'tapis',old.tapis,'comptoirs',old.comptoirs));
   end if;
   if old.saisie_le is not null or old.statut='Affectation manuelle' then
     if old.vol_id is not null and new.vol_id is distinct from old.vol_id then
       raise exception 'FA365_LIAISON';
     end if;
     ecarts:='{}';
     foreach champ in array array['poste','pbb','porte','tapis','comptoirs'] loop
       valeur:=saisie->>champ; recu:=nullif(btrim(to_jsonb(new)->>champ),'');
       if valeur is null then continue; end if;
       if recu=valeur then
         saisie:=saisie-champ;
       elsif recu is not null then
         ecarts:=ecarts||jsonb_build_object(champ,recu);
       end if;
     end loop;
     new:=jsonb_populate_record(new,saisie);
     new.affectation_saisie:=saisie;
     new.ecarts_import:=ecarts;
     new.saisie_le:=coalesce(old.saisie_le,old.importe_le);
     new.saisie_par:=old.saisie_par;
     new.ouverture_manuelle:=old.ouverture_manuelle;
   end if;
 end if;
 return new;
end $$;
revoke all on function eps_fa317.garder365() from public,anon,authenticated;
create trigger zz_garder365 before insert or update on public.allocation_vol
 for each row execute function eps_fa317.garder365();

-- Verrouillage et comparaison de version pour les deux mouvements dans une
-- seule transaction. Aucun droit en plus de ceux des politiques RLS existantes.
create function public.enregistrer_carte_fa365(p_lignes jsonb) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare
 ligne jsonb; v public.vols; a public.allocation_vol; existante boolean;
 cible uuid; cle text; j date; champ text; valeur text; champs jsonb;
 saisie jsonb; ecarts jsonb; ouverture text; premier public.vols;
 resultat jsonb:='[]'; n integer;
begin
 if auth.uid() is null or coalesce(public.mon_role(),'') not in
  ('direction','responsable_ops','coordinateur_ops','superviseur_principal','superviseur_nettoyage','superviseur_bagages')
 then raise exception 'FA365_DROITS'; end if;
 if jsonb_typeof(p_lignes) is distinct from 'array' or jsonb_array_length(p_lignes) not between 1 and 2 then
   raise exception 'FA365_INVALIDE';
 end if;
 for ligne in select value from jsonb_array_elements(p_lignes) order by value->>'vol_id' loop
   select * into strict v from public.vols where id=(ligne->>'vol_id')::uuid for update;
   j:=(v.heure_prevue at time zone 'UTC')::date;
   cle:=public.norm_vol(regexp_replace(public.norm_vol(v.numero),'^SIV([0-9]+)$','D0\1'));
   if j is null or cle='' or v.statut='annule' or v.sens not in ('A','D')
     or v.sens is distinct from ligne->>'sens' or v.numero is distinct from ligne->>'numero'
     or j is distinct from (ligne->>'jour')::date then raise exception 'FA365_VOL'; end if;
   if premier.id is not null and (v.sens=premier.sens or
       (case when v.sens='D' then v.heure_prevue-premier.heure_prevue else premier.heure_prevue-v.heure_prevue end)
       not between interval '0 hours' and interval '24 hours') then raise exception 'FA365_ROTATION'; end if;
   premier:=v;
   cible:=v.id;
   -- Une prévision fusionnée peut avoir un second identifiant radar.
   if ligne->>'alias' is not null then
     select id into strict cible from public.vols r where r.id=(ligne->>'alias')::uuid
       and v.source='prevision' and r.source='fr24' and r.sens=v.sens and r.statut<>'annule'
       and public.norm_vol(regexp_replace(public.norm_vol(r.numero),'^SIV([0-9]+)$','D0\1'))=cle
       and abs(extract(epoch from r.heure_prevue-v.heure_prevue))<=21600;
   end if;
   select count(*) into n from public.allocation_vol x where x.vol_id in (v.id,cible)
     or (x.jour=j and x.sens=v.sens and public.norm_vol(regexp_replace(public.norm_vol(x.numero),'^SIV([0-9]+)$','D0\1'))=cle);
   if n>1 then raise exception 'FA365_DOUBLON'; end if;
   existante:=(ligne->>'allocation_id') is not null;
   if existante then
     select * into a from public.allocation_vol where id=(ligne->>'allocation_id')::uuid for update;
     if not found or a.revision is distinct from (ligne->>'revision')::uuid or a.vol_id is null or a.vol_id not in (v.id,cible)
       or a.sens<>v.sens or abs(a.jour-j)>1 or coalesce(a.statut,'') ~* 'CANC|ANNUL|^CNL'
       or public.norm_vol(regexp_replace(public.norm_vol(a.numero),'^SIV([0-9]+)$','D0\1'))<>cle
     then raise exception 'FA365_CONFLIT'; end if;
   elsif n>0 or ligne->>'revision' is not null then raise exception 'FA365_CONFLIT';
   else a:=null;
   end if;
   saisie:=coalesce(a.affectation_saisie,'{}');ecarts:=coalesce(a.ecarts_import,'{}');
   champs:='{}';
   foreach champ in array array['poste','pbb','porte','tapis','comptoirs','ouverture_manuelle'] loop
     if not (ligne ? champ) or jsonb_typeof(ligne->champ) not in ('null','string') then raise exception 'FA365_INVALIDE'; end if;
     valeur:=nullif(btrim(ligne->>champ),'');
     if length(valeur)>40 or valeur ~ '[[:cntrl:]<>]' then raise exception 'FA365_CHAMP'; end if;
     if (v.sens='A' and champ in ('porte','comptoirs','ouverture_manuelle')) or (v.sens='D' and champ='tapis') then
       if valeur is not null then raise exception 'FA365_SENS'; end if;
       continue;
     end if;
     if champ='ouverture_manuelle' then
       if valeur is not null and valeur !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then raise exception 'FA365_HEURE'; end if;
       continue;
     end if;
     if valeur is not null then champs:=champs||jsonb_build_object(champ,valeur); end if;
     if valeur is distinct from nullif(btrim(to_jsonb(a)->>champ),'') or (a.statut='Affectation manuelle' and a.saisie_le is null) then
       saisie:=saisie-champ;
       if valeur is not null and valeur is distinct from ecarts->>champ then saisie:=saisie||jsonb_build_object(champ,valeur);end if;
       ecarts:=ecarts-champ;
     end if;
   end loop;
   ouverture:=nullif(btrim(ligne->>'ouverture_manuelle'),'');
   if champs='{}' and not existante then raise exception 'FA365_VIDE'; end if;
   if existante then
     update public.allocation_vol set poste=champs->>'poste',pbb=champs->>'pbb',
       porte=case when v.sens='D' then champs->>'porte' else porte end,
       comptoirs=case when v.sens='D' then champs->>'comptoirs' else comptoirs end,
       tapis=case when v.sens='A' then champs->>'tapis' else tapis end,ouverture_manuelle=ouverture,
       saisie_le=clock_timestamp(),saisie_par=auth.uid(),affectation_saisie=saisie,ecarts_import=ecarts
     where id=a.id and revision=a.revision returning * into strict a;
   else
     insert into public.allocation_vol(jour,numero,numero_brut,sens,station,statut,importe_par,vol_id,
       poste,pbb,porte,tapis,comptoirs,ouverture_manuelle,saisie_le,saisie_par,affectation_saisie)
     values(j,cle,v.numero,v.sens,v.provenance_destination,'Affectation manuelle','EPS OPERATIONS',v.id,
       champs->>'poste',champs->>'pbb',champs->>'porte',champs->>'tapis',champs->>'comptoirs',ouverture,clock_timestamp(),auth.uid(),champs)
     returning * into strict a;
   end if;
   if a.vol_id is null or a.vol_id not in (v.id,cible) then raise exception 'FA365_LIAISON'; end if;
   resultat:=resultat||jsonb_build_array(jsonb_build_object('id',a.id,'vol_id',a.vol_id,'revision',a.revision));
 end loop;
 return resultat;
exception when unique_violation or no_data_found or too_many_rows then
 raise exception 'FA365_CONFLIT';
end $$;
revoke all on function public.enregistrer_carte_fa365(jsonb) from public,anon;
grant execute on function public.enregistrer_carte_fa365(jsonb) to authenticated;
notify pgrst,'reload schema';
