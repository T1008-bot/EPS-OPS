-- REVIEW CANDIDATE ONLY. Never apply to production without the ACL/Auth hook audit
-- documented in scripts/eps-wch-v369/README.md. Intentionally fails on PUBLIC grants.
begin;
-- No global legacy ACL edits here. Separately audit and remove public schema
-- USAGE from PUBLIC only after preserving all legitimate roles' access.
do $$begin
 if exists(select 1 from pg_namespace n where n.nspname in ('public','storage','auth','extensions','graphql','graphql_public','realtime') and exists(select 1 from aclexplode(coalesce(n.nspacl,acldefault('n',n.nspowner))) a where a.grantee=0 and a.privilege_type='USAGE')) then raise exception 'PMR369 blocked: legacy PUBLIC schema USAGE remains';end if;
 if exists(select 1 from pg_roles where rolname='wch_referent') then raise exception 'PMR369 blocked: role already exists'; end if;
end $$;
create role wch_referent nologin noinherit nosuperuser nocreatedb nocreaterole nobypassrls;
grant wch_referent to authenticator;
do $$begin
 if exists(select 1 from pg_namespace n where n.nspname in ('public','storage','auth','extensions','graphql','graphql_public','realtime') and has_schema_privilege('wch_referent',n.oid,'USAGE')) then raise exception 'PMR369 blocked: restricted role sees legacy schema';end if;
end $$;
create schema pmr_api;
revoke all on schema pmr_api from public,anon,authenticated,service_role;
grant usage on schema pmr_api to wch_referent;
create schema pmr_gateway;
revoke all on schema pmr_gateway from public;
grant usage on schema pmr_gateway to supabase_auth_admin,anon,authenticated,service_role,wch_referent;
create schema pmr369;
revoke all on schema pmr369 from public;
create table pmr369.members(
 user_id uuid primary key references public.profiles(id),
 team integer check(team between 1 and 3), -- relief-only account can be null; explicit assignment required
 initial_password_hash text, -- provisioning copies hash; no reader except guarded unlock function
 active_from date not null default ((current_timestamp at time zone 'UTC')-interval '8 hours')::date, enabled boolean not null default false
);
create table pmr369.coverage(
 user_id uuid references pmr369.members(user_id), shift_day date not null,
 team integer not null check(team between 1 and 3), primary key(user_id,shift_day)
);
create table pmr369.shifts(
 shift_day date not null,team integer not null check(team between 1 and 3),
 revision bigint not null default 0,state jsonb not null default '{}'::jsonb,
 author uuid references pmr369.members(user_id), updated_at timestamptz not null default now(),
 primary key(shift_day,team)
);
create table pmr369.flights(
 shift_day date not null,team integer not null,vol_id uuid not null references public.vols(id),
 revision bigint not null default 0,state jsonb not null default '{}'::jsonb,
 author uuid references pmr369.members(user_id), updated_at timestamptz not null default now(),
 report_ref text unique,
 primary key(shift_day,team,vol_id)
);
-- candidate photo store scoped to one shift/flight; no public storage URL
create table pmr369.photos(
 id uuid primary key default gen_random_uuid(),shift_day date not null,team integer not null,
 vol_id uuid not null references public.vols(id),kind text not null check(kind in ('position','zone','boarding')),
 title text not null,mime text not null check(mime in ('image/jpeg','image/png','image/webp')),
 bytes bytea not null check(octet_length(bytes)<=2097152),
 author uuid references pmr369.members(user_id),created_at timestamptz not null default now()
);
alter table pmr369.members enable row level security;
alter table pmr369.coverage enable row level security;
alter table pmr369.shifts enable row level security;
alter table pmr369.flights enable row level security;
alter table pmr369.photos enable row level security;
-- Auth hook is not enabled by this migration. Deployment remains blocked until
-- existing hook config has been audited and a controlled activation is approved.
-- No grant to authenticated. The claim role is never sourced from user_metadata.
create function pmr_gateway.pmr369_token_hook(event jsonb) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare who uuid:=(event->>'user_id')::uuid; target text; claims jsonb:=event->'claims';
begin
 select p.role into target from public.profiles p where p.id=who;
 if target='referent_wheelchairs' or coalesce(claims#>>'{app_metadata,eps_restricted_pending}','false')='true' then claims:=jsonb_set(claims,'{role}','"wch_referent"'::jsonb); end if;
 return jsonb_set(event,'{claims}',claims);
end $$;
revoke all on function pmr_gateway.pmr369_token_hook(jsonb) from public,anon,authenticated;
grant execute on function pmr_gateway.pmr369_token_hook(jsonb) to supabase_auth_admin;
-- Authoritative stale-session denial for REST, publication RLS and Storage.
-- Normal existing users are unchanged. Read trusted metadata only, never user_metadata.
create function pmr_gateway.pmr369_legacy_safe() returns boolean language sql stable security definer set search_path='' as $$
 select not (coalesce(auth.jwt()#>>'{app_metadata,eps_restricted_pending}','false')='true'
 or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='referent_wheelchairs')
 or exists(select 1 from pmr369.members m where m.user_id=auth.uid())
 or exists(select 1 from auth.users u where u.id=auth.uid() and coalesce(u.raw_app_meta_data->>'eps_restricted_pending','false')='true'))
$$;
revoke all on function pmr_gateway.pmr369_legacy_safe() from public,anon,wch_referent;
grant execute on function pmr_gateway.pmr369_legacy_safe() to authenticated;
-- Proposed defense-in-depth PostgREST pre-request, NOT configured here.
create function pmr_gateway.pmr369_pre_request() returns void language plpgsql stable security definer set search_path='' as $$
declare claims jsonb:=coalesce(auth.jwt(),'{}'::jsonb); r text:=claims->>'role'; h jsonb:=coalesce(nullif(current_setting('request.headers',true),'')::jsonb,'{}'::jsonb); path text:=ltrim(coalesce(current_setting('request.path',true),''),'/'); method text:=upper(coalesce(current_setting('request.method',true),''));
begin
 if r='authenticated' and not pmr_gateway.pmr369_legacy_safe() then raise exception using errcode='42501',message='Session PMR à renouveler';end if;
 if r='wch_referent' then
  if method<>'POST' or coalesce(h->>'content-profile','')<>'pmr_api' or coalesce(h->>'accept-profile','pmr_api')<>'pmr_api' or path not in ('rpc/pmr369_me','rpc/pmr369_unlock','rpc/pmr369_bootstrap','rpc/pmr369_archive_status','rpc/pmr369_shift_save','rpc/pmr369_flight_save','rpc/pmr369_photo_add','rpc/pmr369_photo_get','rpc/pmr369_photo_remove','rpc/pmr369_history','rpc/pmr369_conversations','rpc/pmr369_messages','rpc/pmr369_message_send','rpc/pmr369_notifications','rpc/pmr369_notification_read','rpc/pmr369_vapid','rpc/pmr369_push') then raise exception using errcode='42501',message='Route PMR non autorisée';end if;
 end if;
end $$;
revoke all on function pmr_gateway.pmr369_pre_request() from public;
grant execute on function pmr_gateway.pmr369_pre_request() to anon,authenticated,service_role,wch_referent;
-- PostgREST pre-request applies only to Data API. Storage/Realtime/Edge
-- Functions require independent access audit. Validate actual headers/path and
-- existing pre-request configuration before activating this callback.
create function pmr369.shift_day() returns date language sql stable set search_path='' as $$
 select ((now() at time zone 'UTC')-interval '8 hours')::date
$$;
create function pmr369.team_on(d date) returns integer language sql immutable set search_path='' as $$
 select (array[3,1,2])[1+mod(mod(d-date '2026-11-03',3)+3,3)]
$$;
create function pmr369.identity(require_unlocked boolean default true) returns public.profiles language plpgsql stable security definer set search_path='' as $$
declare p public.profiles%rowtype;
begin
 if auth.uid() is null or coalesce(auth.jwt()->>'role','')<>'wch_referent' then raise exception using errcode='42501',message='Compte PMR requis'; end if;
 select x.* into p from public.profiles x join pmr369.members m on m.user_id=x.id
 where x.id=auth.uid() and x.actif and not coalesce(x.sans_acces_app,true) and x.role='referent_wheelchairs' and m.enabled;
 if not found or (require_unlocked and coalesce(p.must_change,true)) then raise exception using errcode='42501',message='Accès PMR indisponible'; end if;
 return p;
end $$;
create function pmr369.scope(d date, write_access boolean default false) returns integer language plpgsql stable security definer set search_path='' as $$
declare p public.profiles:=pmr369.identity(); t integer;
begin
 if d>pmr369.shift_day() or (write_access and d<>pmr369.shift_day()) then raise exception using errcode='42501',message='Vacation non accessible'; end if;
 select coalesce(c.team,m.team) into t from pmr369.members m left join pmr369.coverage c
 on c.user_id=m.user_id and c.shift_day=d where m.user_id=p.id and m.enabled and d>=m.active_from;
 if t is null or t<>pmr369.team_on(d) then raise exception using errcode='42501',message='Vacation hors affectation'; end if;
 return t;
end $$;
-- Only the caller's own confirmed active directory badge; never return
-- another employee's record or guess from an ambiguous matricule.
create function pmr369.own_badge(p_matricule text) returns text language sql stable security definer set search_path='' as $$
 select case when count(*)=1 then max(nullif(trim(a.badge),'')) else null end
 from public.agents a where a.matricule=p_matricule and a.actif
$$;
create function pmr_api.pmr369_me() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare p public.profiles:=pmr369.identity(false); t integer;
begin
 if coalesce(p.must_change,true) then return jsonb_build_object('id',p.id,'must_change',true);end if;
 select m.team into t from pmr369.members m where m.user_id=p.id;
 return jsonb_build_object('id',p.id,'nom',p.nom,'matricule',p.matricule,'badge',pmr369.own_badge(p.matricule),'must_change',p.must_change,'team',t,'shift_day',pmr369.shift_day());
end $$;
-- Provisioning must set initial_password_hash from auth.users.encrypted_password
-- at account creation, never send it to UI. New hash must differ and must not
-- match phone alias. Requires pgcrypto extensions.crypt location verification.
create function pmr_api.pmr369_unlock() returns boolean language plpgsql security definer set search_path='' as $$
declare p public.profiles:=pmr369.identity(false); current_hash text; first_hash text;
begin
 select u.encrypted_password,m.initial_password_hash into current_hash,first_hash
 from auth.users u join pmr369.members m on m.user_id=u.id where u.id=p.id;
 if not p.must_change then return true; end if;
 if first_hash is null or current_hash is null or first_hash=current_hash
 or current_hash=extensions.crypt(regexp_replace(coalesce(p.tel,''),'[^0-9]','','g'),current_hash)
 or current_hash=extensions.crypt(right(regexp_replace(coalesce(p.tel,''),'[^0-9]','','g'),8),current_hash)
 then raise exception using errcode='42501',message='Nouveau mot de passe requis'; end if;
 update public.profiles set must_change=false where id=p.id;
 return true;
end $$;
-- Existing historical Jotform archive: exact form and exact flight UUID only.
-- No submission IDs, PDF URLs, raw answers, passenger or seat details exposed.
create function pmr369.archive_linked(p_vol uuid) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('linkedCount',count(*),'lastImported',max(r.recu_le))
 from public.rapports_staff r where r.form_id='252936581138565' and r.vol_id=p_vol
$$;
create function pmr_api.pmr369_bootstrap(p_day date) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare p public.profiles:=pmr369.identity(); d date:=coalesce(p_day,pmr369.shift_day()); t integer:=pmr369.scope(d); f jsonb; s jsonb;
begin
 select jsonb_build_object('state',x.state,'revision',x.revision,'updated',x.updated_at) into s from pmr369.shifts x where x.shift_day=d and x.team=t;
 select coalesce(jsonb_agg(jsonb_build_object('id',v.id,'num',v.numero,'air',v.compagnie,'dir',v.sens,'city',v.provenance_destination,'scheduled',v.heure_prevue,'eta',v.heure_estimee,'actualTime',v.heure_reelle,'status',v.statut,'stand',a.poste,'gate',a.gate,'state',r.state,'revision',coalesce(r.revision,0),'ref',r.report_ref,
 -- The latest single unique parsed body is conservative: complex multisource PSM remains unavailable,
 -- rather than summing duplicate retransmissions. Only normalized counts; never raw names.
 'request',ps.req,'psmReceived',ps.recu,'archive',pmr369.archive_linked(v.id),'photos',coalesce((select jsonb_agg(jsonb_build_object('id',y.id,'kind',y.kind,'title',y.title,'at',y.created_at)) from pmr369.photos y where y.shift_day=d and y.team=t and y.vol_id=v.id),'[]'::jsonb))
 order by v.heure_prevue),'[]'::jsonb) into f
 from public.vols v
 left join lateral(select to_jsonb(x)->>'poste' poste,coalesce(to_jsonb(x)->>'porte',to_jsonb(x)->>'gate') gate from public.allocation_vol x where x.vol_id=v.id limit 1) a on true
 left join pmr369.flights r on r.shift_day=d and r.team=t and r.vol_id=v.id
 left join lateral(
   select case when count(*)=1 and bool_and((z.parse->'ssr') is not null or z.parse->>'aucun'='true') then
   jsonb_build_array(coalesce(max((z.parse->'ssr'->>'WCHR')::integer),0),coalesce(max((z.parse->'ssr'->>'WCHS')::integer),0),coalesce(max((z.parse->'ssr'->>'WCHC')::integer),0)) else null end req,max(z.recu_le) recu
   from (select distinct on (m.brut) m.parse,m.recu_le from public.messages_vol m where m.vol_id=v.id and m.type='PSM' order by m.brut,m.recu_le desc) z
 ) ps on true
 where v.heure_prevue>=(d::timestamp at time zone 'UTC')+interval '8 hours' and v.heure_prevue<((d+1)::timestamp at time zone 'UTC')+interval '8 hours';
 return jsonb_build_object('profile',jsonb_build_object('id',p.id,'nom',p.nom,'matricule',p.matricule,'badge',pmr369.own_badge(p.matricule)),'day',d,'team',t,'shift',coalesce(s,'{"state":{},"revision":0}'::jsonb),'flights',f,'readOnly',d<>pmr369.shift_day());
end $$;
create function pmr369.require_flight(d date,v uuid) returns public.vols language plpgsql stable security definer set search_path='' as $$
declare f public.vols;
begin
 perform pmr369.scope(d);
 select * into f from public.vols x where x.id=v
 and x.heure_prevue>=(d::timestamp at time zone 'UTC')+interval '8 hours'
 and x.heure_prevue<((d+1)::timestamp at time zone 'UTC')+interval '8 hours';
 if not found then raise exception using errcode='42501',message='Vol hors vacation';end if;
 return f;
end $$;
create function pmr_api.pmr369_archive_status(p_day date,p_vol uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin perform pmr369.require_flight(p_day,p_vol);return pmr369.archive_linked(p_vol);end $$;
create function pmr369.valid_num(n jsonb,max_num integer) returns boolean language sql immutable set search_path='' as $$
 select coalesce(case when jsonb_typeof(n)='number' then (n#>>'{}') ~ '^[0-9]+$' and (n#>>'{}')::numeric between 0 and max_num else false end,false)
$$;
create function pmr369.keys(j jsonb, allowed text[]) returns boolean language sql immutable set search_path='' as $$
 select coalesce(jsonb_typeof(j)='object' and not exists(select 1 from jsonb_object_keys(j) k where not k=any(allowed)),false)
$$;
create function pmr_api.pmr369_shift_save(p_day date,p_revision bigint,p_action text,p_data jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.profiles:=pmr369.identity(); t integer:=pmr369.scope(p_day,true); x pmr369.shifts; j jsonb;
begin
 if octet_length(p_data::text)>12000 then raise exception 'Données excessives';end if;
 insert into pmr369.shifts(shift_day,team,author) values(p_day,t,p.id) on conflict do nothing;
 select * into x from pmr369.shifts where shift_day=p_day and team=t for update;
 if x.revision<>p_revision then raise exception 'Version modifiée, actualisez'; end if;
 if x.state->'handover'->>'at' is not null then raise exception 'Relève déjà enregistrée';end if;
 if p_action='key' then
   if not pmr369.keys(p_data,array['note']) or x.state->'key'->>'at' is not null then raise exception 'Réception déjà enregistrée ou données invalides';end if;
   j:=jsonb_build_object('at',now(),'by',p.nom,'note',left(coalesce(p_data->>'note',''),3000));
   x.state:=jsonb_set(x.state,'{key}',j);
 elsif p_action='inventory' then
   if x.state->'key'->>'at' is null then raise exception 'Réception de la clé requise';end if;
   if not pmr369.keys(p_data,array['total','ready','hs','repair','cabin','distribution','cabinLoc','note'])
     or not pmr369.valid_num(p_data->'total',999) or not pmr369.valid_num(p_data->'ready',999)
     or not pmr369.valid_num(p_data->'hs',999) or not pmr369.valid_num(p_data->'repair',999)
     or not pmr369.valid_num(p_data->'cabin',999) or jsonb_typeof(p_data->'distribution')<>'array'
     or jsonb_array_length(p_data->'distribution')<>7
     or exists(select 1 from jsonb_array_elements(p_data->'distribution') e where not pmr369.valid_num(e,999))
     or (p_data->>'ready')::integer+(p_data->>'hs')::integer+(p_data->>'repair')::integer<>(p_data->>'total')::integer
     or (select sum((e#>>'{}')::integer) from jsonb_array_elements(p_data->'distribution') e)<>(p_data->>'total')::integer-(p_data->>'repair')::integer
     or ((p_data->>'cabin')::integer>0 and trim(coalesce(p_data->>'cabinLoc',''))='') then raise exception 'Inventaire incohérent';end if;
   x.state:=jsonb_set(x.state,'{inventory}',p_data||jsonb_build_object('at',now(),'by',p.nom));
 elsif p_action='handover' then
   if not pmr369.keys(p_data,array['note']) then raise exception 'Relève invalide';end if;
   x.state:=jsonb_set(x.state,'{handover}',p_data||jsonb_build_object('at',now(),'by',p.nom));
 else raise exception 'Action invalide';end if;
 update pmr369.shifts set state=x.state,revision=revision+1,author=p.id,updated_at=now() where shift_day=p_day and team=t returning * into x;
 return jsonb_build_object('state',x.state,'revision',x.revision);
end $$;
-- The approved gates are direction-specific. Parking modes remain distinct.
create function pmr369.valid_gate(direction text, gate text) returns boolean language sql immutable set search_path='' as $$
 select coalesce((direction='A' and gate ~ '^Porte ([1-6]|10)$') or (direction='D' and gate ~ '^Porte [1-7]$'),false)
$$;
create function pmr369.valid_point(direction text, mode text, point text) returns boolean language sql immutable set search_path='' as $$
 select coalesce(case mode when 'Porte' then pmr369.valid_gate(direction,point)
 when 'Passerelle' then point='Passerelle' or (left(point,13)='Passerelle · ' and pmr369.valid_gate(direction,substring(point from 14)))
 when 'Parking · Ambulift' then point ~ '^Position [A-Za-z0-9][A-Za-z0-9 -]{0,19}$'
 when 'Parking · Escaliers' then point ~ '^Position [A-Za-z0-9][A-Za-z0-9 -]{0,19}$'
 else false end,false)
$$;
-- Canonical actual time maps to the 08:00–08:00 vacation date. Empty is
-- explicitly unknown; reject future and chronologically reversed entries.
create function pmr369.actual_time(d date,v text) returns timestamptz language plpgsql stable set search_path='' as $$
declare t time; z timestamptz;
begin
 if coalesce(v,'')='' then return null;end if;
 if v !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then raise exception 'Heure invalide';end if;
 t:=v::time;z:=((d+case when t<time '08:00' then 1 else 0 end)+t) at time zone 'UTC';
 if z>now()+interval '2 minutes' then raise exception 'Heure réelle future';end if;
 return z;
end $$;
create function pmr369.actual_order(d date,j jsonb,first text,second text,third text) returns boolean language plpgsql stable set search_path='' as $$
declare a timestamptz:=pmr369.actual_time(d,j->>first);b timestamptz:=pmr369.actual_time(d,j->>second);c timestamptz:=pmr369.actual_time(d,j->>third);
begin
 if (a>b) or (b>c) or (a>c) then raise exception 'Ordre des horaires réels invalide';end if;return true;
end $$;
-- No SVG, HTML or executable MIME. Validate binary signature, bounded size and
-- terminal signature when available. Browser also decodes/re-encodes raster.
create function pmr369.raster_ok(m text,b bytea) returns boolean language sql immutable set search_path='' as $$
 select coalesce(octet_length(b) between 12 and 2097152 and case m
 when 'image/jpeg' then substring(b from 1 for 3)=decode('ffd8ff','hex') and substring(b from octet_length(b)-1 for 2)=decode('ffd9','hex')
 when 'image/png' then substring(b from 1 for 8)=decode('89504e470d0a1a0a','hex') and substring(b from octet_length(b)-7 for 8)=decode('49454e44ae426082','hex')
 when 'image/webp' then substring(b from 1 for 4)=decode('52494646','hex') and substring(b from 9 for 4)=decode('57454250','hex')
 else false end,false)
$$;
create function pmr_api.pmr369_flight_save(p_day date,p_vol uuid,p_revision bigint,p_action text,p_data jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.profiles:=pmr369.identity(); t integer:=pmr369.scope(p_day,true); f public.vols:=pmr369.require_flight(p_day,p_vol); x pmr369.flights; j jsonb; has_photo boolean; boarding_count integer;
begin
 if octet_length(p_data::text)>24000 then raise exception 'Données excessives';end if;
 insert into pmr369.flights(shift_day,team,vol_id,author) values(p_day,t,p_vol,p.id) on conflict do nothing;
 select * into x from pmr369.flights where shift_day=p_day and team=t and vol_id=p_vol for update;
 if x.revision<>p_revision then raise exception 'Version modifiée, actualisez';end if;
 if x.state->'final' is not null then raise exception 'Rapport finalisé, modification refusée';end if;
 if p_action='plan' then
  if not pmr369.keys(p_data,array['agents','pointMode','point']) or not pmr369.valid_num(p_data->'agents',99) or not pmr369.valid_point(f.sens,p_data->>'pointMode',p_data->>'point') then raise exception 'Planification invalide';end if;
  x.state:=jsonb_set(x.state,'{plan}',p_data||jsonb_build_object('at',now(),'by',p.nom));
 elsif p_action='position' then
  if not pmr369.keys(p_data,array['checkinDesk','withoutProof']) or x.state->'plan' is null
     or (x.state->'plan'->>'agents')::integer=0 or (f.sens='D' and trim(coalesce(p_data->>'checkinDesk',''))='') then raise exception 'Planification requise';end if;
  select exists(select 1 from pmr369.photos y where y.shift_day=p_day and y.team=t and y.vol_id=p_vol and y.kind='position') into has_photo;
  if not has_photo and not coalesce((p_data->>'withoutProof')::boolean,false) then raise exception 'Photo ou confirmation sans justificatif requise';end if;
  x.state:=jsonb_set(x.state,'{position}',jsonb_build_object('at',now(),'by',p.nom,'checkinDesk',left(coalesce(p_data->>'checkinDesk',''),250),'missingProof',not has_photo));
 elsif p_action='zone' then
  if f.sens<>'D' or not pmr369.keys(p_data,array['gate','note','withoutProof']) or not pmr369.valid_gate(f.sens,p_data->>'gate') then raise exception 'Zone départ invalide';end if;
  select exists(select 1 from pmr369.photos y where y.shift_day=p_day and y.team=t and y.vol_id=p_vol and y.kind='zone') into has_photo;
  if not has_photo and not coalesce((p_data->>'withoutProof')::boolean,false) then raise exception 'Photo ou confirmation sans justificatif requise';end if;
  x.state:=jsonb_set(x.state,'{zone}',(p_data-'withoutProof')||jsonb_build_object('at',now(),'by',p.nom,'missingProof',not has_photo));
 elsif p_action='timing' then
  if not pmr369.keys(p_data,array['checkin','start','end']) or exists(select 1 from jsonb_each_text(p_data) q where q.value<>'' and q.value !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$') then raise exception 'Heure invalide';end if;
  j:=coalesce(x.state->'timing','{}'::jsonb)||p_data; perform pmr369.actual_order(p_day,j,'checkin','start','end');
  x.state:=jsonb_set(x.state,'{timing}',j);
 elsif p_action in ('draft','final') then
  if not pmr369.keys(p_data,array['counts','agentsActual','obs','block','start','end']) then raise exception 'Brouillon invalide';end if;
  if f.sens='A' then perform pmr369.actual_order(p_day,p_data,'block','start','end');else perform pmr369.actual_order(p_day,p_data,'start','end','block');end if;
  if p_action='final' then
   if not pmr369.valid_num(p_data->'agentsActual',99) or jsonb_typeof(p_data->'counts')<>'array' or jsonb_array_length(p_data->'counts')<>3 or exists(select 1 from jsonb_array_elements(p_data->'counts') e where not pmr369.valid_num(e,999)) then raise exception 'Rapport réel incomplet';end if;
   -- Existing native card-level reports remain separate. Prevent two aggregate
   -- finals including where a prior native report exists, pending reconciliation.
   if exists(select 1 from public.wch_rapports y where y.statut='envoye' and (y.vol_a=p_vol or y.vol_d=p_vol)) then raise exception 'Rapport Wheelchairs existant à rapprocher';end if;
   select count(*) into boarding_count from pmr369.photos y where y.shift_day=p_day and y.team=t and y.vol_id=p_vol and y.kind='boarding';
   x.report_ref:='PMR-'||replace(p_day::text,'-','')||'-'||p_vol::text;
   x.state:=jsonb_set(x.state,'{final}',p_data||jsonb_build_object('at',now(),'by',p.nom,'ref',x.report_ref,'validation','en_attente','boardingCount',boarding_count,'boardingMissing',boarding_count=0 and exists(select 1 from jsonb_array_elements_text(p_data->'counts') a where a::integer>0)));
  else x.state:=jsonb_set(x.state,'{draft}',p_data||jsonb_build_object('at',now(),'by',p.nom)); end if;
 else raise exception 'Action invalide';end if;
 update pmr369.flights set state=x.state,report_ref=x.report_ref,revision=revision+1,author=p.id,updated_at=now() where shift_day=p_day and team=t and vol_id=p_vol returning * into x;
 return jsonb_build_object('state',x.state,'revision',x.revision,'ref',x.report_ref);
end $$;
create function pmr_api.pmr369_photo_add(p_day date,p_vol uuid,p_kind text,p_title text,p_mime text,p_base64 text) returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.profiles:=pmr369.identity(); t integer:=pmr369.scope(p_day,true); f public.vols:=pmr369.require_flight(p_day,p_vol); x pmr369.photos; b bytea;
begin
 if p_kind not in ('position','zone','boarding') or (p_kind='zone' and f.sens<>'D') or p_mime not in ('image/jpeg','image/png','image/webp') or length(p_base64)>2800000 then raise exception 'Justificatif invalide';end if;
 insert into pmr369.flights(shift_day,team,vol_id,author) values(p_day,t,p_vol,p.id) on conflict do nothing;
 perform 1 from pmr369.flights y where y.shift_day=p_day and y.team=t and y.vol_id=p_vol for update;
 if exists(select 1 from pmr369.flights y where y.shift_day=p_day and y.team=t and y.vol_id=p_vol and y.state->'final' is not null) then raise exception 'Rapport finalisé';end if;
 b:=decode(p_base64,'base64');if not pmr369.raster_ok(p_mime,b) then raise exception 'Image invalide';end if;
 insert into pmr369.photos(shift_day,team,vol_id,kind,title,mime,bytes,author) values(p_day,t,p_vol,p_kind,case when p_kind='boarding' then 'Carte d’embarquement' else 'Justificatif' end,p_mime,b,p.id) returning * into x;
 return jsonb_build_object('id',x.id,'kind',x.kind,'title',x.title,'at',x.created_at);
end $$;
create function pmr_api.pmr369_photo_remove(p_day date,p_vol uuid,p_photo uuid) returns boolean language plpgsql security definer set search_path='' as $$
declare p public.profiles:=pmr369.identity(); t integer:=pmr369.scope(p_day,true); f public.vols:=pmr369.require_flight(p_day,p_vol);
begin
 perform 1 from pmr369.flights y where y.shift_day=p_day and y.team=t and y.vol_id=p_vol for update;
 if exists(select 1 from pmr369.flights y where y.shift_day=p_day and y.team=t and y.vol_id=p_vol and (y.state->'final' is not null or exists(select 1 from pmr369.photos z where z.id=p_photo and ((z.kind='position' and y.state->'position' is not null) or (z.kind='zone' and y.state->'zone' is not null))))) then raise exception 'Justificatif confirmé, suppression refusée';end if;
 delete from pmr369.photos y where y.shift_day=p_day and y.team=t and y.vol_id=p_vol and y.id=p_photo and y.author=p.id;
 if not found then raise exception using errcode='42501',message='Justificatif indisponible';end if;
 return true;
end $$;
create function pmr_api.pmr369_photo_get(p_day date,p_vol uuid,p_photo uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare t integer:=pmr369.scope(p_day); f public.vols:=pmr369.require_flight(p_day,p_vol); x pmr369.photos;
begin
 select * into x from pmr369.photos y where y.shift_day=p_day and y.team=t and y.vol_id=p_vol and y.id=p_photo;
 if not found then raise exception using errcode='42501',message='Justificatif indisponible';end if;
 return jsonb_build_object('mime',x.mime,'base64',encode(x.bytes,'base64'));
end $$;
create function pmr_api.pmr369_history() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare p public.profiles:=pmr369.identity();
begin
 return coalesce((select jsonb_agg(to_jsonb(x) order by x.shift_day desc)
 from(select distinct f.shift_day,f.team from pmr369.flights f join pmr369.members m on m.user_id=p.id left join pmr369.coverage c on c.user_id=p.id and c.shift_day=f.shift_day
 where f.shift_day between m.active_from and pmr369.shift_day() and f.team=coalesce(c.team,m.team) and f.team=pmr369.team_on(f.shift_day) order by f.shift_day desc limit 90)x),'[]'::jsonb);
end $$;
-- Messaging source name confirmed from repo history. Inspect actual membership
-- column shape before deployment. Fail closed unless recognized active marker.
create function pmr369.active_member(p_conv bigint) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.conv_membres m
 where to_jsonb(m)->>'conv_id'=p_conv::text and to_jsonb(m)->>'user_id'=auth.uid()::text
 and ((to_jsonb(m)?'retire' and to_jsonb(m)->>'retire'='false')
 or (not to_jsonb(m)?'retire' and to_jsonb(m)?'retire_le' and to_jsonb(m)->>'retire_le' is null)))
$$;
create function pmr_api.pmr369_conversations() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare p public.profiles:=pmr369.identity();
begin
 return coalesce((select jsonb_agg(jsonb_build_object('id',c.id,'nom',c.nom,'type',c.type,'dernier_le',c.dernier_le) order by c.dernier_le desc)
 from public.conversations c where not coalesce(c.archive,false) and pmr369.active_member(c.id)),'[]'::jsonb);
end $$;
create function pmr_api.pmr369_messages(p_conv bigint) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare p public.profiles:=pmr369.identity();
begin
 if not pmr369.active_member(p_conv) or not exists(select 1 from public.conversations c where c.id=p_conv and not coalesce(c.archive,false)) then raise exception using errcode='42501',message='Discussion indisponible';end if;
 return coalesce((select jsonb_agg(to_jsonb(x) order by x.id) from(select m.id,m.auteur_nom,m.texte,m.created_at from public.messages m where m.conv_id=p_conv and m.supprime_le is null order by m.id desc limit 80)x),'[]'::jsonb);
end $$;
create function pmr_api.pmr369_message_send(p_conv bigint,p_text text) returns boolean language plpgsql security definer set search_path='' as $$
declare p public.profiles:=pmr369.identity(); c public.conversations;
begin
 select * into c from public.conversations x where x.id=p_conv and not coalesce(x.archive,false);
 if not found or not pmr369.active_member(p_conv) or coalesce(c.ecriture_admins,false) or length(trim(coalesce(p_text,''))) not between 1 and 8000 then raise exception using errcode='42501',message='Écriture indisponible';end if;
 -- Existing RPC retains original notification logic; check exact signature/role
 -- guard in production before relying on this wrapper. No direct message insert.
 perform public.msg_envoyer_v2(p_conv=>p_conv,p_texte=>trim(p_text),p_pj_chemin=>null,p_pj_type=>null,p_pj_nom=>null,p_reponse=>null,p_mentions=>array[]::uuid[]);
 return true;
end $$;
create function pmr_api.pmr369_notifications() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare p public.profiles:=pmr369.identity();
begin
 return coalesce((select jsonb_agg(to_jsonb(x) order by x.id desc) from(select n.id,n.titre,n.corps,n.categorie,n.ref,n.lu,n.created_at from public.notifications n where n.user_id=p.id and (n.ref like 'pmr:%' or (n.categorie='messages' and n.ref ~ '^msg:[0-9]+:[0-9]+$' and pmr369.active_member(split_part(n.ref,':',2)::bigint))) order by n.id desc limit 100)x),'[]'::jsonb);
end $$;
create function pmr_api.pmr369_notification_read(p_id bigint) returns boolean language plpgsql security definer set search_path='' as $$
declare p public.profiles:=pmr369.identity();
begin
 update public.notifications n set lu=true where n.id=p_id and n.user_id=p.id and (n.ref like 'pmr:%' or (n.categorie='messages' and n.ref ~ '^msg:[0-9]+:[0-9]+$' and pmr369.active_member(split_part(n.ref,':',2)::bigint)));
 if not found then raise exception using errcode='42501',message='Alerte indisponible';end if;return true;
end $$;
create function pmr_api.pmr369_vapid() returns text language plpgsql stable security definer set search_path='' as $$
begin perform pmr369.identity();return public.vapid_public()::text;end $$;
create function pmr_api.pmr369_push(p_endpoint text,p_p256dh text,p_auth text,p_device text,p_enable boolean) returns boolean language plpgsql security definer set search_path='' as $$
declare p public.profiles:=pmr369.identity();
begin
 if p_endpoint not like 'https://%' or length(p_endpoint)>2500 then raise exception 'Abonnement invalide';end if;
 if p_enable then
  if length(coalesce(p_p256dh,'')) not between 1 and 500 or length(coalesce(p_auth,'')) not between 1 and 500 then raise exception 'Clés invalides';end if;
  insert into public.push_abonnements(user_id,endpoint,p256dh,auth,appareil) values(p.id,p_endpoint,p_p256dh,p_auth,left(p_device,110))
  on conflict(endpoint) do update set p256dh=excluded.p256dh,auth=excluded.auth,appareil=excluded.appareil where push_abonnements.user_id=p.id;
  if not found then raise exception 'Abonnement détenu par un autre compte';end if;
  insert into public.notif_prefs(user_id,push) values(p.id,true) on conflict(user_id) do update set push=true;
 else
  delete from public.push_abonnements where user_id=p.id and endpoint=p_endpoint;
 end if;
 return true;
end $$;
-- Supervisor validation/messaging need existing production RPC+ACL audit before use.
-- Keep the migration non-applying until then.
revoke all on all functions in schema pmr369 from public,anon,authenticated,wch_referent;
revoke all on function pmr_api.pmr369_me(),pmr_api.pmr369_unlock(),pmr_api.pmr369_bootstrap(date),pmr_api.pmr369_archive_status(date,uuid),pmr_api.pmr369_shift_save(date,bigint,text,jsonb),pmr_api.pmr369_flight_save(date,uuid,bigint,text,jsonb),pmr_api.pmr369_photo_add(date,uuid,text,text,text,text),pmr_api.pmr369_photo_get(date,uuid,uuid),pmr_api.pmr369_photo_remove(date,uuid,uuid),pmr_api.pmr369_history(),pmr_api.pmr369_conversations(),pmr_api.pmr369_messages(bigint),pmr_api.pmr369_message_send(bigint,text),pmr_api.pmr369_notifications(),pmr_api.pmr369_notification_read(bigint),pmr_api.pmr369_vapid(),pmr_api.pmr369_push(text,text,text,text,boolean) from public,anon,authenticated;
grant execute on function pmr_api.pmr369_me(),pmr_api.pmr369_unlock(),pmr_api.pmr369_bootstrap(date),pmr_api.pmr369_archive_status(date,uuid),pmr_api.pmr369_shift_save(date,bigint,text,jsonb),pmr_api.pmr369_flight_save(date,uuid,bigint,text,jsonb),pmr_api.pmr369_photo_add(date,uuid,text,text,text,text),pmr_api.pmr369_photo_get(date,uuid,uuid),pmr_api.pmr369_photo_remove(date,uuid,uuid),pmr_api.pmr369_history(),pmr_api.pmr369_conversations(),pmr_api.pmr369_messages(bigint),pmr_api.pmr369_message_send(bigint,text),pmr_api.pmr369_notifications(),pmr_api.pmr369_notification_read(bigint),pmr_api.pmr369_vapid(),pmr_api.pmr369_push(text,text,text,text,boolean) to wch_referent;
rollback; -- hard guard: review version cannot be accidentally applied.
