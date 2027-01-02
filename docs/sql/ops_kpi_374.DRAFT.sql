-- Candidate only, explicitly not deployed. Existing RLS applies to every table.
-- Restrict to roles already allowed PMR reports. No passenger-identifying fields are returned.
begin;
create or replace function public.ops_kpi_sources(p_day date) returns jsonb
language plpgsql stable security invoker set search_path='' as $$
declare s timestamptz:=p_day::timestamp at time zone 'UTC' + interval '8 hours'; e timestamptz:=s+interval '24 hours'; out jsonb;
begin
 if not eps_access371.pmr_read() or auth.uid() is null then raise exception 'Accès aux statistiques opérationnelles refusé' using errcode='42501'; end if;
 if p_day is null or p_day<current_date-interval '370 days' or p_day>current_date+1 then raise exception 'Période hors limites' using errcode='22023'; end if;
 with v as materialized(
  select id,numero,sens,compagnie,source,provenance_destination,heure_reelle,statut from public.vols
   where heure_reelle>=s-interval '30 minutes' and heure_reelle<least(e+interval '30 minutes',now()) and statut<>'annule' and sens in('A','D')
 ), l as materialized (
  select m.vol_id,m.type,m.station,m.part,m.recu_le,m.parse,v.sens,labeled.*, 
     case when m.type='LDM' then (select count(*) from regexp_matches(m.brut,'\mBAG[[:space:]]+([0-9]+)[[:space:]]*/[[:space:]]*([0-9]+)','gi')) else 0 end pair_count,
     case when m.type='LDM' then regexp_match(m.brut,'\mBAG[[:space:]]+([0-9]+)[[:space:]]*/[[:space:]]*([0-9]+)','i') else null end pair,
     case when m.type='LDM' then (select count(*) from regexp_matches(m.brut,'^-\s*[A-Z]{3}\.','gim')) else 0 end dest_count
  from public.messages_vol m join v on v.id=m.vol_id
  left join lateral (select count(*) labeled_n,count(distinct z[1]) labeled_destinations,
    count(*) filter(where upper(z[1])='NKC') nkc_n, max(z[2]) filter(where upper(z[1])='NKC') nkc_count,max(z[3]) filter(where upper(z[1])='NKC') nkc_kg,
    sum(case when length(z[2])<=7 then z[2]::int end) sum_count,sum(case when length(z[3])<=7 then z[3]::int end) sum_kg,
    bool_and(length(z[2])<=7 and length(z[3])<=7) sizes_ok
    from regexp_matches(case when m.type='LDM' then m.brut else '' end,'^([A-Z]{3})[ \t]+[^\n]*?\mBAG[ \t]+([0-9]+)[ \t]*/[ \t]*([0-9]+)','gim') z) labeled on true
  where m.type in('LDM','PSM')
 ), checked as materialized (
  select *, case when type<>'LDM' then true when sens='A' then coalesce(parse->>'destination','NKC')='NKC' or nkc_n=1 else coalesce(parse->>'destination','')<>'NKC' and coalesce(nullif(station,''),'NKC')='NKC' end scope_ok,
  case when sens='A' and nkc_n=1 and sizes_ok then nkc_count::int
       when sens='D' and station='NKC' and nkc_n=0 and labeled_n=pair_count and labeled_n=labeled_destinations and labeled_n>0 and sizes_ok then sum_count
       when pair_count=1 and dest_count<=1 and not coalesce(parse->'escale'='true'::jsonb,false) and length(pair[1])<=7 and length(pair[2])<=7 then pair[1]::int end corrected_count,
  case when sens='A' and nkc_n=1 and sizes_ok then nkc_kg::int
       when sens='D' and station='NKC' and nkc_n=0 and labeled_n=pair_count and labeled_n=labeled_destinations and labeled_n>0 and sizes_ok then sum_kg
       when pair_count=1 and dest_count<=1 and not coalesce(parse->'escale'='true'::jsonb,false) and length(pair[1])<=7 and length(pair[2])<=7 then pair[2]::int end corrected_kg
  from l
 ), w as materialized (
  select vol_id,numero_vol,numeros_vol,jour_vol,recu_le,envoye_le,
    brut#>>'{answers,12,answer}' a_count,brut#>>'{answers,13,answer}' d_count,
    brut#>>'{answers,32,answer,timeInput}' a_time,brut#>>'{answers,33,answer,timeInput}' d_time,
    brut#>>'{answers,31,answer,timeInput}' time_start,brut#>>'{answers,31,answer,timeInputRange}' time_end
  from public.rapports_staff where categorie='wheelchairs' and form_id='252936581138565'
    and jour_vol in(p_day-1,p_day,p_day+1)
 ), pr as materialized (
 select distinct on (r.service,r.groupe) r.service,r.groupe,r.present,r.effectif,r.renforts,r.cree_le
 from public.rapports_detail r where r.cree_le>=s at time zone 'UTC' and r.cree_le<least(e,now()) at time zone 'UTC'
 and r.service in('bagages','nettoyage') and eps_access371.plan_service(r.service,'aino')
 order by r.service,r.groupe,r.cree_le desc
 ), absn as materialized (
 select a.equipe, count(*) filter(where j.statut in('nj','j')) as absences, count(*) filter(where j.statut='nj') as non_justifiees, count(*) as nb_statuts
 from public.statuts_jour j join public.agents a on a.matricule=j.matricule where j.jour=p_day and a.actif
 and a.equipe ~ '^(Manutention|Équipe) [1-4]$' and eps_access371.plan_service(case when a.equipe like 'Manutention%' then 'bagages' else 'nettoyage' end,a.site)
 group by a.equipe
 ), d as materialized (
 select x.service,x.sens,x.jour,x.vol,x.t_block,x.t_offb,x.t_debut,x.delai_c1,x.dechargement,x.delai_debut,x.duree,x.retard,rs.vol_id,rs.numeros_vol,rs.numero_vol,coalesce(rs.envoye_le,rs.recu_le) sent
 from public.stats_vols(p_day-1,p_day+1) x join public.rapports_staff rs on rs.submission_id=x.submission_id
 where (x.service='M' and eps_access371.plan_service('bagages','aino')) or (x.service='N' and eps_access371.plan_service('nettoyage','aino'))
 ) select jsonb_build_object(
  'flights',coalesce((select jsonb_agg(to_jsonb(v)) from v),'[]'::jsonb),
  'messages',coalesce((select jsonb_agg(jsonb_build_object('vol_id',vol_id,'type',type,'station',station,'part',part,'recu_le',recu_le,
   'aucun',coalesce(parse->'aucun'='true'::jsonb,false),'scope_ok',scope_ok,
   'pax',case when scope_ok and not(sens='A' and coalesce(parse->>'destination','NKC')<>'NKC') and jsonb_typeof(parse->'pax')='number' then parse->'pax' end,
   'bagages_pieces',case when scope_ok and corrected_count is not null then to_jsonb(corrected_count) when not scope_ok or pair_count>0 then null when jsonb_typeof(parse->'bagages_pieces')='number' then parse->'bagages_pieces' end,
   'bagages_kg',case when scope_ok and corrected_kg is not null then to_jsonb(corrected_kg) when not scope_ok or pair_count>0 then null when jsonb_typeof(parse->'bagages_kg')='number' then parse->'bagages_kg' end,
   'fret_kg',case when scope_ok and not(sens='A' and coalesce(parse->>'destination','NKC')<>'NKC') and jsonb_typeof(parse->'fret_kg')='number' then parse->'fret_kg' end,
   'pair_corrected',scope_ok and corrected_count is not null and corrected_kg is not null,
   'pair_to_review',type='LDM' and (not scope_ok or (pair_count>0 and (corrected_count is null or corrected_kg is null))))) from checked),'[]'::jsonb),
  'wheelchairs',coalesce((select jsonb_agg(to_jsonb(w)) from w),'[]'::jsonb),
 'presence',coalesce((select jsonb_agg(to_jsonb(pr)) from pr),'[]'::jsonb),'absences',coalesce((select jsonb_agg(to_jsonb(absn)) from absn),'[]'::jsonb),
 'delays',coalesce((select jsonb_agg(to_jsonb(d)) from d),'[]'::jsonb),
  'start',s,'end',e,'as_of',now()) into out;
 return out;
end $$;
revoke all on function public.ops_kpi_sources(date) from public,anon;
grant execute on function public.ops_kpi_sources(date) to authenticated;
rollback;
