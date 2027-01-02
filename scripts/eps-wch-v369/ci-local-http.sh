#!/usr/bin/env bash
set -euo pipefail
# Explicit synthetic acceptance only. Never execute against linked project.
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
WORK="$(mktemp -d "$RUNNER_TEMP/pmr369-http.XXXX")"
export SUPABASE_EXPERIMENTAL_STACK=0
export SUPABASE_HOME="$WORK/.supabase-test"
cd "$WORK"
CLI=(npx --yes supabase@2.119.0)
trap '"${CLI[@]}" stop >/dev/null 2>&1 || true' EXIT
"${CLI[@]}" init >/dev/null
mkdir -p supabase/migrations supabase/functions/pmr-legacy-fixture supabase/functions/pmr-active-fixture supabase/functions/pmr-proof
python - "$ROOT" <<'PY'
from pathlib import Path
import sys
root=Path(sys.argv[1])
cfg=Path('supabase/config.toml')
s=cfg.read_text()
assert 'schemas = ["public", "graphql_public"]' in s,'Default API exposed schemas anchor missing'
# Native runtime assigns isolated ports; leave legacy schemas until SQL migration exists.
import re
s=re.sub(r"(?m)^\s*(?:port|shadow_port|inspector_port|smtp_port|pop3_port) = \d+\s*$", "", s)
if "[experimental]" in s: s=s.replace("[experimental]", "[experimental]\nstack = true",1)
else: s+="\n[experimental]\nstack = true\n"
s+='\n[auth.hook.custom_access_token]\nenabled = true\nuri = "pg-functions://postgres/pmr_gateway/pmr369_token_hook"\n\n[functions.pmr-legacy-fixture]\nverify_jwt = true\n[functions.pmr-active-fixture]\nverify_jwt = true\n[functions.pmr-proof]\nverify_jwt = true\n'
# Local fixture only: explicit IPv4 rather than ambiguous IPv6 listener default.
rt=re.search(r'(?ms)^\[realtime\]\n.*?(?=^\[|\Z)',s)
assert rt,'Realtime config section absent'
block=re.sub(r'(?m)^\s*#?\s*ip_version\s*=.*$','',rt.group(0))
block=re.sub(r'(?m)^\s*enabled\s*=.*$','',block).rstrip()+"\nenabled = true\nip_version = \"IPv4\"\n\n"
s=s[:rt.start()]+block+s[rt.end():]
cfg.write_text(s)
# Reuse verified PGLite schema fixture only (no user rows, no production values).
# Use REAL local Auth schemas/functions and PostgreSQL pgcrypto instead of stubs.
raw=(root/'scripts/eps-wch-v369/sql-fixture.mjs').read_text()
fixture=raw.split('await db.exec('+chr(96),1)[1].split(chr(96)+');',1)[0]
fixture=fixture[fixture.index('create table public.profiles'):]
fixture="""create extension if not exists pgcrypto with schema extensions;
-- Fresh PG17 disables GraphQL; enable only in this throwaway fixture.
create extension if not exists pg_graphql;
create temporary table ci_old_usage as select r.rolname,n.nspname,has_schema_privilege(r.oid,n.oid,'USAGE') as had
 from pg_roles r cross join pg_namespace n where n.nspname in ('public','storage','auth','extensions','graphql','graphql_public','realtime');
do $$declare x record;begin
 for x in select distinct nspname from ci_old_usage loop execute format('revoke usage on schema %I from public',x.nspname);end loop;
 for x in select * from ci_old_usage where had and not has_schema_privilege(rolname,nspname,'USAGE') loop execute format('grant usage on schema %I to %I',x.nspname,x.rolname);end loop;
end $$;
drop table ci_old_usage;
"""+fixture
fixture+="\nalter table public.profiles enable row level security;grant select on public.profiles to authenticated;create policy fixture_profile_self on public.profiles for select to authenticated using(id=auth.uid());\nalter table public.agents add primary key(matricule);grant select on public.agents to authenticated;alter table public.agents enable row level security;create policy fixture_agents_read on public.agents for select to authenticated using(true);\n"
fixture+="\ninsert into public.agents values('LEGACY','SYNTHETIC',true);grant execute on function public.legacy_confidential() to authenticated;\n"
fixture+="\ncreate policy fixture_bucket_read on storage.objects for select to authenticated using(bucket_id in ('pmr-ci-private','pmr-proofs'));\n"
fixture+="""
create table public.alertes(id bigint);create table public.alertes_suivi(id bigint);create table public.renforts(id bigint);create table public.statuts_jour(id bigint);
do $$declare n text;begin foreach n in array array['alertes','alertes_suivi','allocation_vol','messages','notifications','rapports_staff','renforts','statuts_jour','vols'] loop
 execute format('alter table public.%I enable row level security',n);
 execute format('grant select on public.%I to authenticated',n);
 execute format('create policy fixture_legacy_read on public.%I for select to authenticated using(true)',n);
end loop;end $$;
alter publication supabase_realtime set table public.alertes,public.alertes_suivi,public.allocation_vol,public.messages,public.notifications,public.rapports_staff,public.renforts,public.statuts_jour,public.vols;
"""
# Rollback guard removed ONLY in temporary synthetic runner-generated migrations.
for n,f in [('01','wch_referent_369.DRAFT.sql'),('02','wch_referent_369_supervisor.DRAFT.sql'),('04','wch_referent_369_stale.DRAFT.sql'),('05','wch_referent_369_object.DRAFT.sql')]:
 s=(root/'docs/sql'/f).read_text().replace('rollback; -- hard guard','commit; -- local synthetic runner only')
 Path('supabase/migrations/202701020000'+n+'_pmr.sql').write_text(s)
Path('supabase/migrations/20270102000000_fixture.sql').write_text(fixture)
Path('supabase/migrations/20270102000003_gateway.sql').write_text("alter role authenticator set pgrst.db_schemas='public,graphql_public,pmr_api,pmr_supervisor_api';alter role authenticator set pgrst.db_pre_request='pmr_gateway.pmr369_pre_request';notify pgrst,'reload config';\n")
guard=(root/'scripts/eps-wch-v369/legacy-edge-guard.DRAFT.ts').read_text()
Path('supabase/functions/pmr-legacy-fixture/guard.ts').write_text(guard)
Path('supabase/functions/pmr-legacy-fixture/index.ts').write_text('import {legacyEdgeDenial} from "./guard.ts"; Deno.serve(async req=>{if(req.method==="OPTIONS")return new Response(null,{status:204});const deny=await legacyEdgeDenial(req);return new Response(deny?"denied":"SYNTHETIC ALLOW",{status:deny||200})});')
# Actual caller-scoped v372 shared guard with authoritative pending correction.
active=(root/'scripts/eps-access-v371/edge-scope.DRAFT.ts').read_text()
old='if(u.error||!u.data.user||u.data.user.id!==claims.data.claims.sub)'
new='if(u.error||!u.data.user||u.data.user.id!==claims.data.claims.sub||String(u.data.user.app_metadata?.eps_restricted_pending)==="true")'
assert active.count(old)==1
Path('supabase/functions/pmr-active-fixture/guard.ts').write_text(active.replace(old,new))
for f in ('index.ts','core.mjs'):
 Path('supabase/functions/pmr-proof/'+f).write_text((root/'scripts/eps-wch-v369/object-edge'/f).read_text())
Path('supabase/functions/pmr-active-fixture/index.ts').write_text('import {epsGuard} from "./guard.ts"; Deno.serve(async req=>{if(req.method==="OPTIONS")return new Response(null,{status:204});const result=await epsGuard(req,"active",{});return result instanceof Response?result:Response.json({mock:true})});')

PY
if [ "${PMR_CI_PREP_ONLY:-0}" = 1 ]; then echo "Prepared synthetic local fixture: $WORK"; trap - EXIT; exit 0; fi
export SUPABASE_EXPERIMENTAL_STACK=1
"${CLI[@]}" start --runtime native --preparation on-demand --eager --exclude studio,mail,analytics,pooler > "$WORK/start.log" 2>&1 || { echo "Local stack startup failed"; grep -Ei 'error|failed|denied' "$WORK/start.log" | sed -E 's/(sb_secret_|sb_publishable_)[A-Za-z0-9_-]+/[redacted]/g;s/eyJ[A-Za-z0-9_.-]+/[redacted-jwt]/g' | tail -15; exit 1; }
"${CLI[@]}" status --env --output-format text > "$WORK/local-status.env"
python - "$WORK" <<'PY_STATUS'
from pathlib import Path
import json,sys
p=Path(sys.argv[1]);allowed={"API_URL","DB_URL","ANON_KEY","SERVICE_ROLE_KEY"};out={}
for line in (p/"local-status.env").read_text().splitlines():
 if "=" not in line: continue
 k,v=line.split("=",1)
 if k in allowed: out[k]=v.strip().strip(chr(34)).strip(chr(39))
assert all(out.get(k) for k in allowed),"Native status omitted required local legacy API credentials"
from urllib.parse import urlsplit
u=urlsplit(out["DB_URL"])
assert u.scheme in ("postgres","postgresql") and u.hostname in ("127.0.0.1","localhost") and u.port,"Not a local synthetic database URL"
(p/"local-status.json").write_text(json.dumps(out))
PY_STATUS
# Confirm the actual local DB, not only startup return status.
"${CLI[@]}" migration up --local > "$WORK/migrations.log" 2>&1 || {
 echo "Local fixture migration failed"; grep -Ei 'error|failed|denied|SQLSTATE' "$WORK/migrations.log" | sed -E 's/(sb_secret_|sb_publishable_)[A-Za-z0-9_-]+/[redacted]/g;s/eyJ[A-Za-z0-9_.-]+/[redacted-jwt]/g' | tail -15; exit 1;
}
cat > "$WORK/preflight.sql" <<'SQL_PREFLIGHT'
do $$begin
 if not exists(select 1 from pg_extension where extname='pg_graphql') then raise exception 'GraphQL fixture extension missing';end if;
 if not exists(select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='graphql_public' and p.proname='graphql' and position('extension is not enabled' in pg_get_functiondef(p.oid))=0) then raise exception 'GraphQL wrapper placeholder';end if;
 if to_regprocedure('pmr_gateway.pmr369_token_hook(jsonb)') is null then raise exception 'Fixture hook missing'; end if;
 if to_regnamespace('pmr_api') is null or to_regnamespace('pmr_supervisor_api') is null then raise exception 'Fixture API schema missing'; end if;
 if to_regrole('wch_referent') is null then raise exception 'Fixture role missing'; end if;
 if not has_schema_privilege('supabase_auth_admin','pmr_gateway','USAGE') or not has_function_privilege('supabase_auth_admin','pmr_gateway.pmr369_token_hook(jsonb)','EXECUTE') then raise exception 'Fixture Auth hook permission missing'; end if;
 if has_schema_privilege('wch_referent','public','USAGE') then raise exception 'Fixture restricted legacy schema USAGE'; end if;
 if not exists(select 1 from pg_db_role_setting s join pg_roles r on r.oid=s.setrole cross join lateral unnest(s.setconfig) c where r.rolname='authenticator' and c='pgrst.db_pre_request=pmr_gateway.pmr369_pre_request') then raise exception 'Fixture pre-request setting absent';end if;
end $$;
begin;
-- Do not grant or simulate Auth service role; native DB owner cannot SET ROLE
-- supabase_auth_admin. Catalogue permissions above, actual Auth password grant below.
do $$declare x jsonb;begin
 x:=pmr_gateway.pmr369_token_hook('{"user_id":"00000000-0000-4000-8000-000000009999","claims":{"role":"authenticated","app_metadata":{"eps_restricted_pending":true}}}');
 if x#>>'{claims,role}' is distinct from 'wch_referent' then raise exception 'Fixture Auth hook SQL failed';end if;
end $$;
rollback;
select 'Synthetic local catalogue and Auth hook invocation checked' as result;
SQL_PREFLIGHT
command -v psql >/dev/null || { echo "Local PostgreSQL client psql unavailable"; exit 1; }
node "$ROOT/scripts/eps-access-v371/psql-local.cjs" "$WORK/local-status.json" -c "select 1" || { echo "Synthetic loopback psql connection preflight failed"; exit 1; }
node "$ROOT/scripts/eps-access-v371/psql-local.cjs" "$WORK/local-status.json" -f "$WORK/preflight.sql" > "$WORK/preflight.log" 2>&1 || {
 echo "Local PMR catalogue preflight failed"; grep -Ei 'error|failed|missing|absent|denied|SQLSTATE' "$WORK/preflight.log" | sed -E 's/(sb_secret_|sb_publishable_)[A-Za-z0-9_-]+/[redacted]/g;s/eyJ[A-Za-z0-9_.-]+/[redacted-jwt]/g' | tail -15; exit 1;
}
echo "Synthetic catalogue and Auth hook SQL preflight passed."
# CLI's native logs retain no history: stream only the Auth service while
# running actual fixture requests; do not print raw log bodies or credentials.
"${CLI[@]}" stack logs --service auth --service realtime --service gateway --follow --output-format stream-json > "$WORK/auth-live.log" 2>&1 &
LOG_PID=$!
set +e
npm install --prefix "$WORK/sdk" --ignore-scripts --no-audit --no-fund --package-lock=false @supabase/supabase-js@2.112.4 ws@8.18.3 >/dev/null 2>&1 || { echo "Local fixture SDK install failed"; exit 1; }
node "$ROOT/scripts/eps-wch-v369/ci-http-test.cjs" "$WORK"
RC=$?
kill "$LOG_PID" >/dev/null 2>&1 || true
wait "$LOG_PID" 2>/dev/null || true
set -e
if [ "$RC" != 0 ]; then
 python - "$WORK/auth-live.log" <<'PY_LOG'
from pathlib import Path
import re,sys
# Only error classification fields, no request bodies, URLs, tokens or user metadata.
for l in Path(sys.argv[1]).read_text(errors="replace").splitlines()[-100:]:
 if not re.search(r'error|failed|permission|SQLSTATE|hook|websocket|upgrade|realtime|timeout',l,re.I): continue
 tags=re.findall(r'SQLSTATE[ :]+[0-9A-Z]{5}|(?:function|schema|relation) [a-z_.]+ does not exist|permission denied for (?:schema|function|relation) [a-z_.]+|custom access token hook|hook (?:execution|validation) (?:failed|error)|invalid claims|invalid role|invalid token|timeout|connection refused|ECONNREFUSED|websocket (?:upgrade|handshake)|HTTP (?:101|401|403|404|502|503)|realtime (?:startup|unavailable)',l,re.I)
 if tags: print("Auth diagnostic:",", ".join(dict.fromkeys(tags)))
PY_LOG
fi
exit "$RC"
