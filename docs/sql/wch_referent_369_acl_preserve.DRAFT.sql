-- REVIEW ONLY. Deliberately rolls back. This is not an approved migration.
-- Preserve each existing role's exact effective public USAGE and CREATE.
-- No legacy function/table ACL is changed. Confirm all role/dependency usage,
-- actual pooled PostgREST behavior and maintenance schedule before approving.
begin;
create temporary table pmr_acl_before on commit drop as
 select r.oid,r.rolname,r.rolinherit,r.rolcanlogin,r.rolsuper,r.rolbypassrls,
 has_schema_privilege(r.oid,'public','USAGE') as use_public,
 has_schema_privilege(r.oid,'public','CREATE') as create_public
 from pg_catalog.pg_roles r;
create temporary table pmr_members_before on commit drop as
 select to_jsonb(m) as row from pg_catalog.pg_auth_members m;
do $$
declare r record;
begin
 if exists(select 1 from pg_catalog.pg_roles where rolname in ('wch_referent','wch_referent_acl_probe'))
 then raise exception 'PMR ACL preflight: dedicated or probe role exists';end if;
 if not exists(select 1 from pg_catalog.pg_namespace n where n.nspname='public' and exists(select 1 from aclexplode(coalesce(n.nspacl,acldefault('n',n.nspowner))) a where a.grantee=0 and a.privilege_type='USAGE'))
 then raise exception 'PMR ACL preflight: PUBLIC USAGE unexpectedly absent';end if;
 -- Known live project role inventory. An unfamiliar non-system role requires
 -- an explicit review; do not dynamically broaden a previously unknown role.
 if exists(select 1 from pmr_acl_before b where b.use_public and b.rolname !~ '^pg_' and b.rolname not in (
  'anon','authenticated','authenticator','dashboard_user','pgbouncer','postgres','service_role','supabase_admin',
  'supabase_auth_admin','supabase_etl_admin','supabase_functions_admin','supabase_privileged_role',
  'supabase_read_only_user','supabase_realtime_admin','supabase_replication_admin','supabase_storage_admin'))
 then raise exception 'PMR ACL preflight: unknown effective legacy role';end if;
end $$;
-- Regrant ONLY where effective use was present before but lost after revoke.
-- Includes pg_* builtins if necessary to preserve exact pre-existing access;
-- every such grant is a review item. No CREATE, table or function grant.
revoke usage on schema public from public;
do $$
declare r record;
begin
 for r in select b.rolname from pmr_acl_before b
   where b.use_public and not has_schema_privilege(b.oid,'public','USAGE')
   order by b.rolname
 loop
  execute format('grant usage on schema public to %I',r.rolname);
 end loop;
 if exists(select 1 from pmr_acl_before b where
   b.use_public is distinct from has_schema_privilege(b.oid,'public','USAGE') or
   b.create_public is distinct from has_schema_privilege(b.oid,'public','CREATE'))
 then raise exception 'PMR ACL verification: legacy privilege changed';end if;
end $$;
-- A one-time role probe: no effective USAGE or CREATE and no inherited role.
-- The probe is removed before the final catalog comparison; actual
-- wch_referent creation remains in the separate guarded operational draft.
create role wch_referent_acl_probe nologin noinherit nosuperuser nocreatedb nocreaterole nobypassrls;
grant wch_referent_acl_probe to authenticator;
do $$
begin
 if has_schema_privilege('wch_referent_acl_probe','public','USAGE') or has_schema_privilege('wch_referent_acl_probe','public','CREATE')
 or exists(select 1 from pg_catalog.pg_roles r where r.rolname<>'wch_referent_acl_probe' and pg_has_role('wch_referent_acl_probe',r.oid,'MEMBER'))
 then raise exception 'PMR ACL verification: probe can see legacy role/schema';end if;
end $$;
revoke wch_referent_acl_probe from authenticator;
drop role wch_referent_acl_probe;
do $$begin
 if exists((select row from pmr_members_before except select to_jsonb(m) from pg_catalog.pg_auth_members m)
 union all (select to_jsonb(m) from pg_catalog.pg_auth_members m except select row from pmr_members_before))
 then raise exception 'PMR ACL verification: membership changed';end if;
 if exists(select 1 from pmr_acl_before b left join pg_catalog.pg_roles r on r.oid=b.oid where r.oid is null or
 b.rolinherit is distinct from r.rolinherit or b.rolcanlogin is distinct from r.rolcanlogin or
 b.rolsuper is distinct from r.rolsuper or b.rolbypassrls is distinct from r.rolbypassrls or
 b.use_public is distinct from has_schema_privilege(b.oid,'public','USAGE') or
 b.create_public is distinct from has_schema_privilege(b.oid,'public','CREATE'))
 then raise exception 'PMR ACL verification: existing role or effective access changed';end if;
end $$;
rollback; -- hard guard; no ACL or roles persisted
