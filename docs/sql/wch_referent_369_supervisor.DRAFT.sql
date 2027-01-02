-- REVIEW ONLY. Apply after restricted API migration in a disposable fixture.
-- Real EPS role, notification category/landing and push preference behavior
-- must be tested. No live scheduler is created. Default rollback.
begin;
create schema pmr_supervisor_api;
revoke all on schema pmr_supervisor_api from public,anon,wch_referent;
grant usage on schema pmr_supervisor_api to authenticated;
-- Only explicitly authorized responsible_ops (Tafa) in addition to all active
-- AINO principal/manutention supervisors. No production identities in source.
create table pmr369.ops_reviewers(user_id uuid primary key references public.profiles(id));
create table pmr369.review_receipts(
 report_ref text not null references pmr369.flights(report_ref),
 reviewed_by uuid not null references public.profiles(id),reviewed_at timestamptz not null default now(),
 primary key(report_ref,reviewed_by)
);
create table pmr369.daily_notices(
 shift_day date not null,team integer not null,user_id uuid not null references public.profiles(id),
 notification_id bigint,created_at timestamptz not null default now(),primary key(shift_day,team,user_id)
);
alter table pmr369.ops_reviewers enable row level security;
alter table pmr369.review_receipts enable row level security;
alter table pmr369.daily_notices enable row level security;
create function pmr369.can_review(p public.profiles) returns boolean language sql stable security definer set search_path='' as $$
 select coalesce(p.actif and not p.must_change and not p.sans_acces_app and coalesce(p.site,'aino')='aino'
 and (p.role in ('superviseur_principal','superviseur_bagages') or
 (p.role='responsable_ops' and exists(select 1 from pmr369.ops_reviewers x where x.user_id=p.id))),false)
$$;
create function pmr369.can_read(p public.profiles) returns boolean language sql stable security definer set search_path='' as $$
 select coalesce(p.actif and not p.must_change and not coalesce(p.sans_acces_app,false) and coalesce(p.site,'aino')='aino'
 and p.role in ('direction','responsable_ops','coordinateur_ops','superviseur_principal','superviseur_bagages','chef_bagages'),false)
$$;
create function pmr369.reader_identity() returns public.profiles language plpgsql stable security definer set search_path='' as $$
declare p public.profiles;
begin
 if coalesce(auth.jwt()->>'role','')<>'authenticated' or auth.uid() is null then raise exception using errcode='42501',message='Lecture PMR requise';end if;
 select * into p from public.profiles x where x.id=auth.uid();
 if not found or not pmr369.can_read(p) then raise exception using errcode='42501',message='Lecture PMR requise';end if;
 return p;
end $$;
create function pmr369.supervisor_identity() returns public.profiles language plpgsql stable security definer set search_path='' as $$
declare p public.profiles;
begin
 if coalesce(auth.jwt()->>'role','')<>'authenticated' or auth.uid() is null then raise exception using errcode='42501',message='Superviseur PMR requis';end if;
 select * into p from public.profiles x where x.id=auth.uid();
 if not found or not pmr369.can_review(p) then raise exception using errcode='42501',message='Superviseur PMR requis';end if;
 return p;
end $$;
create function pmr_supervisor_api.pmr369_review_access() returns boolean language plpgsql stable security definer set search_path='' as $$
begin perform pmr369.reader_identity();return true;exception when insufficient_privilege then return false;end $$;
create function pmr369.review_day(d date) returns integer language plpgsql stable security definer set search_path='' as $$
begin
 perform pmr369.reader_identity();
 if d is null or d>pmr369.shift_day() or d<pmr369.shift_day()-90 then raise exception using errcode='42501',message='Vacation indisponible';end if;
 return pmr369.team_on(d);
end $$;
create function pmr_supervisor_api.pmr369_daily_review(p_day date) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare t integer:=pmr369.review_day(p_day); result jsonb; shift_data jsonb;
begin
 select s.state into shift_data from pmr369.shifts s where s.shift_day=p_day and s.team=t;
 -- Scheduled movements without a documented PMR operation are not automatically
 -- an overdue/missing proof. Null remains unconfirmed, separate from false.
 select coalesce(jsonb_agg(jsonb_build_object(
 'id',v.id,'numero',v.numero,'airline',v.compagnie,'sens',v.sens,'scheduled',v.heure_prevue,'status',v.statut,
 'position',case when f.state->'position' is null then null else not coalesce((f.state->'position'->>'missingProof')::boolean,false) end,
 'zone',case when f.state->'zone' is null then null else not coalesce((f.state->'zone'->>'missingProof')::boolean,false) end,
 'boardingMissing',f.state->'final'->'boardingMissing','boardingCount',f.state->'final'->'boardingCount',
 'actual',f.state->'final'->'counts','agentsPlanned',f.state->'plan'->'agents','agentsActual',f.state->'final'->'agentsActual',
 'reportRef',f.report_ref,'internalStatus',case when f.state->'final' is not null then 'finalise_interne' when f.state->'draft' is not null then 'brouillon' when f.state->'plan' is not null then 'prepare' else 'non_documente' end,
 'receiptCount',(select count(*) from pmr369.review_receipts x where x.report_ref=f.report_ref),
 'myReceipt',exists(select 1 from pmr369.review_receipts x where x.report_ref=f.report_ref and x.reviewed_by=auth.uid()),'historicArchive',pmr369.archive_linked(v.id),
 'native',coalesce((select jsonb_agg(jsonb_build_object('ref',n.ref,'status',n.statut)) from public.wch_rapports n where n.vol_a=v.id or n.vol_d=v.id),'[]'::jsonb)
 ) order by v.heure_prevue),'[]'::jsonb) into result
 from public.vols v left join pmr369.flights f on f.shift_day=p_day and f.team=t and f.vol_id=v.id
 where v.sens in ('A','D') and v.heure_prevue>=(p_day::timestamp at time zone 'UTC')+interval '8 hours'
 and v.heure_prevue<((p_day+1)::timestamp at time zone 'UTC')+interval '8 hours';
 return jsonb_build_object('day',p_day,'team',t,'shift',coalesce(shift_data,'{}'::jsonb),'flights',result,'canReceipt',pmr369.can_review(pmr369.reader_identity()),'nativeSubmissionVerified',false);
end $$;
create function pmr_supervisor_api.pmr369_review_receipt(p_day date,p_vol uuid,p_ref text) returns boolean language plpgsql security definer set search_path='' as $$
declare p public.profiles:=pmr369.supervisor_identity();t integer:=pmr369.review_day(p_day);
begin
 if not exists(select 1 from pmr369.flights f where f.shift_day=p_day and f.team=t and f.vol_id=p_vol and f.report_ref=p_ref and f.state->'final' is not null)
 then raise exception using errcode='42501',message='Rapport interne non disponible';end if;
 insert into pmr369.review_receipts(report_ref,reviewed_by) values(p_ref,p.id) on conflict do nothing;
 return true;
end $$;
-- Native notifications insertion: existing notif_ai handles push; no direct
-- push bypass, no personal passenger evidence, proven missing flags only.
-- Schedule only after review: 08:05 UTC for immediately completed shift.
-- This internal procedure is NOT exposed to Data API and no cron is created.
create function pmr369.daily_notice_enqueue_at(p_day date,p_now timestamptz) returns integer language plpgsql security definer set search_path='' as $$
declare t integer:=pmr369.team_on(p_day); body text; cnt integer; p record; nid bigint; added integer:=0;
begin
 if p_day is null or p_day<>(((p_now at time zone 'UTC')-interval '8 hours')::date)-1 or (p_now at time zone 'UTC')::time<time '08:05' then raise exception 'Vacation précédente clôturée requise';end if;
 select count(*),string_agg(v.numero||' ('||v.sens||') : '||concat_ws(', ',
 case when f.state->'position'->>'missingProof'='true' then 'position' end,
 case when f.state->'zone'->>'missingProof'='true' then 'zone départ' end,
 case when f.state->'final'->>'boardingMissing'='true' then 'carte d’embarquement' end),'; ' order by v.heure_prevue)
 into cnt,body from pmr369.flights f join public.vols v on v.id=f.vol_id
 where f.shift_day=p_day and f.team=t and (f.state->'position'->>'missingProof'='true' or f.state->'zone'->>'missingProof'='true' or f.state->'final'->>'boardingMissing'='true');
 if cnt=0 then return 0;end if;
 for p in select x.id from public.profiles x where pmr369.can_review(x) and not exists(select 1 from public.notif_prefs n where n.user_id=x.id and n.categories->>'compte_rendu'='false') loop
  insert into pmr369.daily_notices(shift_day,team,user_id) values(p_day,t,p.id) on conflict do nothing;
  if found then
   insert into public.notifications(user_id,categorie,titre,corps,lien,ref)
   values(p.id,'compte_rendu','Justificatifs PMR · équipe '||t, 'Vacation '||p_day||' : '||cnt||' vol(s). '||left(body,800),
   'pmr_supervisor','pmr:daily:'||p_day||':'||t) returning id into nid;
   update pmr369.daily_notices set notification_id=nid where shift_day=p_day and team=t and user_id=p.id;
   added:=added+1;
  end if;
 end loop;
 return added;
end $$;
create function pmr369.daily_notice_enqueue(p_day date) returns integer language sql security definer set search_path='' as $$
 select pmr369.daily_notice_enqueue_at(p_day,now())
$$;
revoke all on function pmr369.can_read(public.profiles),pmr369.reader_identity(),pmr369.can_review(public.profiles),pmr369.supervisor_identity(),pmr369.review_day(date),pmr369.daily_notice_enqueue(date),pmr369.daily_notice_enqueue_at(date,timestamptz) from public,anon,authenticated,wch_referent;
revoke all on function pmr_supervisor_api.pmr369_review_access(),pmr_supervisor_api.pmr369_daily_review(date),pmr_supervisor_api.pmr369_review_receipt(date,uuid,text) from public,anon,wch_referent;
grant execute on function pmr_supervisor_api.pmr369_review_access(),pmr_supervisor_api.pmr369_daily_review(date),pmr_supervisor_api.pmr369_review_receipt(date,uuid,text) to authenticated;
rollback; -- hard guard: no supervisor schema, notices or receipts persisted
