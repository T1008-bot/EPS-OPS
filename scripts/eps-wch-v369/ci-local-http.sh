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
mkdir -p supabase/migrations supabase/functions/pmr-legacy-fixture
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
s+='\n[auth.hook.custom_access_token]\nenabled = true\nuri = "pg-functions://postgres/pmr_gateway/pmr369_token_hook"\n\n[functions.pmr-legacy-fixture]\nverify_jwt = true\n'
cfg.write_text(s)
# Reuse verified PGLite schema fixture only (no user rows, no production values).
# Use REAL local Auth schemas/functions and PostgreSQL pgcrypto instead of stubs.
raw=(root/'scripts/eps-wch-v369/sql-fixture.mjs').read_text()
fixture=raw.split('await db.exec('+chr(96),1)[1].split(chr(96)+');',1)[0]
fixture=fixture[fixture.index('create table public.profiles'):]
fixture="""create extension if not exists pgcrypto with schema extensions;
create temporary table ci_old_usage as select r.rolname,n.nspname,has_schema_privilege(r.oid,n.oid,'USAGE') as had
 from pg_roles r cross join pg_namespace n where n.nspname in ('public','storage','auth','extensions','graphql','graphql_public','realtime');
do $$declare x record;begin
 for x in select distinct nspname from ci_old_usage loop execute format('revoke usage on schema %I from public',x.nspname);end loop;
 for x in select * from ci_old_usage where had and not has_schema_privilege(rolname,nspname,'USAGE') loop execute format('grant usage on schema %I to %I',x.nspname,x.rolname);end loop;
end $$;
drop table ci_old_usage;
"""+fixture
fixture+="\ngrant select on public.agents to authenticated;alter table public.agents enable row level security;create policy fixture_agents_read on public.agents for select to authenticated using(true);\n"
fixture+="\ninsert into public.agents values('LEGACY','SYNTHETIC',true);grant execute on function public.legacy_confidential() to authenticated;\n"
fixture+="\ncreate policy fixture_bucket_read on storage.objects for select to authenticated using(bucket_id='pmr-ci-private');\n"
# Rollback guard removed ONLY in temporary synthetic runner-generated migrations.
for n,f in [('01','wch_referent_369.DRAFT.sql'),('02','wch_referent_369_supervisor.DRAFT.sql')]:
 s=(root/'docs/sql'/f).read_text().replace('rollback; -- hard guard','commit; -- local synthetic runner only')
 Path('supabase/migrations/202701020000'+n+'.sql').write_text(s)
Path('supabase/migrations/20270102000000.sql').write_text(fixture)
Path('supabase/migrations/20270102000003.sql').write_text("alter role authenticator set pgrst.db_schemas='public,graphql_public,pmr_api,pmr_supervisor_api';alter role authenticator set pgrst.db_pre_request='pmr_gateway.pmr369_pre_request';notify pgrst,'reload config';\n")
guard=(root/'scripts/eps-wch-v369/legacy-edge-guard.DRAFT.ts').read_text()
Path('supabase/functions/pmr-legacy-fixture/guard.ts').write_text(guard)
Path('supabase/functions/pmr-legacy-fixture/index.ts').write_text('import {legacyEdgeDenial} from "./guard.ts"; Deno.serve(async req=>{if(req.method==="OPTIONS")return new Response(null,{status:204});const deny=await legacyEdgeDenial(req);return new Response(deny?"denied":"SYNTHETIC ALLOW",{status:deny||200})});')
PY
if [ "${PMR_CI_PREP_ONLY:-0}" = 1 ]; then echo "Prepared synthetic local fixture: $WORK"; trap - EXIT; exit 0; fi
export SUPABASE_EXPERIMENTAL_STACK=1
"${CLI[@]}" start --runtime native --preparation on-demand --eager --exclude studio,mail,analytics,pooler > "$WORK/start.log" 2>&1 || { echo "Local stack startup failed"; grep -Ei 'error|failed|denied' "$WORK/start.log" | sed -E 's/(sb_secret_|sb_publishable_)[A-Za-z0-9_-]+/[redacted]/g;s/eyJ[A-Za-z0-9_.-]+/[redacted-jwt]/g' | tail -15; exit 1; }
"${CLI[@]}" status --env --output-format text > "$WORK/local-status.env"
python - "$WORK" <<'PY_STATUS'
from pathlib import Path
import json,sys
p=Path(sys.argv[1]);allowed={"API_URL","ANON_KEY","SERVICE_ROLE_KEY"};out={}
for line in (p/"local-status.env").read_text().splitlines():
 if "=" not in line: continue
 k,v=line.split("=",1)
 if k in allowed: out[k]=v.strip().strip(chr(34)).strip(chr(39))
assert all(out.get(k) for k in allowed),"Native status omitted required local legacy API credentials"
(p/"local-status.json").write_text(json.dumps(out))
PY_STATUS
node "$ROOT/scripts/eps-wch-v369/ci-http-test.cjs" "$WORK"
