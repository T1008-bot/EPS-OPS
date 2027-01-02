-- REVIEW ONLY. Apply atomically with initial PMR release before any accounts
-- or evidence exist. Never convert or drop real evidence.
begin;
do $$begin
 if exists(select 1 from pmr369.photos) then raise exception 'Existing proof data: stop';end if;
 if exists(select 1 from storage.buckets where id='pmr-proofs') then raise exception 'Bucket already exists: stop';end if;
 if not exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='storage' and c.relname='objects' and c.relrowsecurity) or not exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='storage' and c.relname='buckets' and c.relrowsecurity) then raise exception 'Storage RLS required';end if;
end $$;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('pmr-proofs','pmr-proofs',false,2097152,array['image/jpeg','image/png','image/webp']);
create policy pmr_proof_private_object on storage.objects as restrictive for all to anon,authenticated,wch_referent using(bucket_id<>'pmr-proofs') with check(bucket_id<>'pmr-proofs');
create policy pmr_proof_private_bucket on storage.buckets as restrictive for all to anon,authenticated,wch_referent using(id<>'pmr-proofs') with check(id<>'pmr-proofs');
alter table pmr369.photos drop column bytes,
 add column object_key text not null unique,
 add column size_bytes integer not null check(size_bytes between 1 and 2097152),
 add column sha256 text not null check(sha256~'^[0-9a-f]{64}$'),
 add column state text not null default 'pending' check(state in ('pending','ready','failed','orphaned','removed')),
 add column updated_at timestamptz not null default now();
-- Hard boundary: author, flight, shift and photo kind are checked at reservation
-- and again at commit, using the current authoritative account.
create function pmr369.proof_writable(p_day date,p_team integer,p_vol uuid,p_kind text) returns void language plpgsql security definer set search_path='' as $$
declare x pmr369.flights;
begin
 select * into x from pmr369.flights where shift_day=p_day and team=p_team and vol_id=p_vol for update;
 if not found or x.state->'final' is not null or (p_kind in ('position','zone') and x.state->p_kind is not null) then raise exception using errcode='42501',message='Justificatif confirmé ou rapport finalisé';end if;
end $$;
create function pmr_api.pmr369_photo_prepare(p_day date,p_vol uuid,p_kind text,p_mime text,p_size integer,p_sha256 text) returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.profiles:=pmr369.identity();t integer:=pmr369.scope(p_day,true);f public.vols:=pmr369.require_flight(p_day,p_vol);x pmr369.photos; k uuid:=gen_random_uuid();
begin
 if p_kind is null or p_kind not in ('position','zone','boarding') or (p_kind='zone' and f.sens<>'D') or p_mime is null or p_mime not in ('image/jpeg','image/png','image/webp') or p_size is null or p_size not between 1 and 2097152 or p_sha256 is null or p_sha256 !~ '^[0-9a-f]{64}$' then raise exception 'Justificatif invalide';end if;
 if exists(select 1 from auth.users u where u.id=p.id and coalesce(u.raw_app_meta_data->>'eps_restricted_pending','false')='true') then raise exception using errcode='42501',message='Compte en attente';end if;
 insert into pmr369.flights(shift_day,team,vol_id,author) values(p_day,t,p_vol,p.id) on conflict do nothing;
 perform pmr369.proof_writable(p_day,t,p_vol,p_kind);
 if (select count(*) from pmr369.photos y where y.author=p.id and y.shift_day=p_day and y.state='pending' and y.created_at>now()-interval '10 minutes')>=10 then raise exception 'Trop de justificatifs en cours';end if;
 if (select count(*) from pmr369.photos y where y.author=p.id and y.shift_day=p_day)>=500 then raise exception 'Limite de justificatifs de la vacation atteinte';end if;
 insert into pmr369.photos(id,shift_day,team,vol_id,kind,title,mime,object_key,size_bytes,sha256,author) values(k,p_day,t,p_vol,p_kind,case when p_kind='boarding' then 'Carte d’embarquement' else 'Justificatif' end,p_mime,'team/'||t||'/'||p_day||'/'||p_vol||'/'||k||case p_mime when 'image/png' then '.png' when 'image/webp' then '.webp' else '.jpg' end,p_size,p_sha256,p.id) returning * into x;
 return jsonb_build_object('id',x.id,'key',x.object_key);
end $$;
create function public.pmr369_photo_commit(p_photo uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare x pmr369.photos;
begin
 if coalesce(auth.jwt()->>'role','')<>'service_role' then raise exception using errcode='42501',message='Service requis';end if;
 select * into x from pmr369.photos where id=p_photo;
 if not found then raise exception 'Réservation absente';end if;
 perform pmr369.proof_writable(x.shift_day,x.team,x.vol_id,x.kind);
 select * into x from pmr369.photos where id=p_photo for update;
 if x.state<>'pending' or x.created_at<now()-interval '10 minutes' or x.shift_day<>pmr369.shift_day() or not exists(select 1 from public.profiles p join pmr369.members m on m.user_id=p.id left join pmr369.coverage c on c.user_id=p.id and c.shift_day=x.shift_day join auth.users u on u.id=p.id where p.id=x.author and p.role='referent_wheelchairs' and p.actif and not coalesce(p.must_change,true) and not coalesce(p.sans_acces_app,true) and m.enabled and m.active_from<=x.shift_day and coalesce(c.team,m.team)=x.team and x.team=pmr369.team_on(x.shift_day) and coalesce(u.raw_app_meta_data->>'eps_restricted_pending','false')<>'true') then raise exception using errcode='42501',message='Réservation invalide';end if;
 if not exists(select 1 from storage.objects o where o.bucket_id='pmr-proofs' and o.name=x.object_key and o.metadata->>'size'=x.size_bytes::text and o.metadata->>'mimetype'=x.mime) then raise exception 'Objet non confirmé';end if;
 update pmr369.photos set state='ready',updated_at=now() where id=x.id;
 return jsonb_build_object('id',x.id,'kind',x.kind,'title',x.title,'at',x.created_at);
end $$;
create function public.pmr369_photo_fail(p_photo uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if coalesce(auth.jwt()->>'role','')<>'service_role' then raise exception using errcode='42501',message='Service requis';end if;
 update pmr369.photos x set state=case when exists(select 1 from storage.objects o where o.bucket_id='pmr-proofs' and o.name=x.object_key) then 'orphaned' else 'failed' end,updated_at=now() where x.id=p_photo and x.state='pending';
end $$;
create function pmr369.proof_meta(p_day date,p_team integer,p_vol uuid,p_photo uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare x pmr369.photos;
begin
 select * into x from pmr369.photos where shift_day=p_day and team=p_team and vol_id=p_vol and id=p_photo and state='ready';
 if not found then raise exception using errcode='42501',message='Justificatif indisponible';end if;
 return jsonb_build_object('key',x.object_key,'mime',x.mime,'size',x.size_bytes,'sha256',x.sha256);
end $$;
create function pmr_api.pmr369_photo_getmeta(p_day date,p_vol uuid,p_photo uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare p public.profiles:=pmr369.identity();t integer:=pmr369.scope(p_day);f public.vols:=pmr369.require_flight(p_day,p_vol);
begin
 if exists(select 1 from auth.users u where u.id=p.id and coalesce(u.raw_app_meta_data->>'eps_restricted_pending','false')='true') then raise exception using errcode='42501',message='Compte en attente';end if;
 return pmr369.proof_meta(p_day,t,p_vol,p_photo);
end $$;
create function pmr_supervisor_api.pmr369_photo_getmeta(p_day date,p_vol uuid,p_photo uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare p public.profiles:=pmr369.supervisor_identity();t integer:=pmr369.review_day(p_day);
begin
 if not pmr_gateway.pmr369_legacy_safe() then raise exception using errcode='42501',message='Session invalide';end if;
 return pmr369.proof_meta(p_day,t,p_vol,p_photo);
end $$;
create or replace function pmr_api.pmr369_photo_remove(p_day date,p_vol uuid,p_photo uuid) returns boolean language plpgsql security definer set search_path='' as $$
declare p public.profiles:=pmr369.identity();t integer:=pmr369.scope(p_day,true);f public.vols:=pmr369.require_flight(p_day,p_vol);x pmr369.photos;
begin
 select * into x from pmr369.photos where shift_day=p_day and team=t and vol_id=p_vol and id=p_photo and author=p.id and state='ready';
 if not found then raise exception using errcode='42501',message='Justificatif indisponible';end if;
 perform pmr369.proof_writable(p_day,t,p_vol,x.kind);
 if exists(select 1 from auth.users u where u.id=p.id and coalesce(u.raw_app_meta_data->>'eps_restricted_pending','false')='true') then raise exception using errcode='42501',message='Compte en attente';end if;
 update pmr369.photos set state='removed',updated_at=now() where id=x.id and state='ready';
 return found;
end $$;
-- Recompile exact previously reviewed definitions with ready-only predicates.
do $$declare f text;n text;begin
 f:=pg_get_functiondef('pmr_api.pmr369_bootstrap(date)'::regprocedure);
 n:=replace(f,'y.shift_day=d and y.team=t and y.vol_id=v.id','y.shift_day=d and y.team=t and y.vol_id=v.id and y.state=''ready''');
 if n=f then raise exception 'Bootstrap definition drift';end if;execute n;
 f:=pg_get_functiondef('pmr_api.pmr369_flight_save(date,uuid,bigint,text,jsonb)'::regprocedure);
 n:=replace(f,'y.vol_id=p_vol and y.kind=','y.vol_id=p_vol and y.state=''ready'' and y.kind=');
 if length(n)-length(f)<>3*length(' and y.state=''ready''') then raise exception 'Save definition drift';end if;execute n;
 f:=pg_get_functiondef('pmr_gateway.pmr369_pre_request()'::regprocedure);
 n:=replace(f,'''rpc/pmr369_photo_add'',''rpc/pmr369_photo_get''','''rpc/pmr369_photo_prepare'',''rpc/pmr369_photo_getmeta''');
 if n=f then raise exception 'Gateway definition drift';end if;execute n;
 f:=pg_get_functiondef('pmr_supervisor_api.pmr369_daily_review(date)'::regprocedure);
 n:=replace(f,'''native'',coalesce','''proofs'',case when pmr369.can_review(pmr369.reader_identity()) then coalesce((select jsonb_agg(jsonb_build_object(''id'',y.id,''kind'',y.kind,''title'',y.title,''at'',y.created_at)) from pmr369.photos y where y.shift_day=p_day and y.team=t and y.vol_id=v.id and y.state=''ready''),''[]''::jsonb) else ''[]''::jsonb end,''native'',coalesce');
 if n=f then raise exception 'Supervisor definition drift';end if;execute n;
end $$;
drop function pmr_api.pmr369_photo_add(date,uuid,text,text,text,text);
drop function pmr_api.pmr369_photo_get(date,uuid,uuid);
revoke all on function pmr369.proof_writable(date,integer,uuid,text),pmr369.proof_meta(date,integer,uuid,uuid) from public,anon,authenticated,wch_referent;
revoke all on function pmr_api.pmr369_photo_prepare(date,uuid,text,text,integer,text),pmr_api.pmr369_photo_getmeta(date,uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function pmr_api.pmr369_photo_prepare(date,uuid,text,text,integer,text),pmr_api.pmr369_photo_getmeta(date,uuid,uuid) to wch_referent;
revoke all on function pmr_supervisor_api.pmr369_photo_getmeta(date,uuid,uuid) from public,anon,wch_referent,service_role;
grant execute on function pmr_supervisor_api.pmr369_photo_getmeta(date,uuid,uuid) to authenticated;
revoke all on function public.pmr369_photo_commit(uuid),public.pmr369_photo_fail(uuid) from public,anon,authenticated,wch_referent;
grant execute on function public.pmr369_photo_commit(uuid),public.pmr369_photo_fail(uuid) to service_role;
rollback; -- hard guard
