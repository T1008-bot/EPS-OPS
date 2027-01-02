#!/usr/bin/env bash
set -euo pipefail
# Native throwaway synthetic project only. No linked project and no production credentials.
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
WORK="$(mktemp -d "$RUNNER_TEMP/access371-http.XXXX")"
export SUPABASE_HOME="$WORK/.supabase-test" SUPABASE_EXPERIMENTAL_STACK=0
cd "$WORK"
CLI=(npx --yes supabase@2.119.0)
trap '"${CLI[@]}" stop >/dev/null 2>&1 || true' EXIT
"${CLI[@]}" init >/dev/null
mkdir -p supabase/migrations supabase/functions/eps-scope-fixture supabase/functions/eps-cron-fixture
cp "$ROOT/scripts/eps-access-v371/edge-scope.DRAFT.ts" supabase/functions/eps-scope-fixture/guard.ts
cp "$ROOT/scripts/eps-access-v371/edge-fixture.ts" supabase/functions/eps-scope-fixture/index.ts
cp "$ROOT/scripts/eps-access-v371/edge-scope.DRAFT.ts" supabase/functions/eps-cron-fixture/guard.ts
cp "$ROOT/scripts/eps-access-v371/edge-cron-fixture.ts" supabase/functions/eps-cron-fixture/index.ts
python - "$ROOT" <<'PY'
from pathlib import Path
import re,sys
root=Path(sys.argv[1]);c=Path('supabase/config.toml');s=c.read_text()
s=re.sub(r"(?m)^\s*(?:port|shadow_port|inspector_port|smtp_port|pop3_port) = \d+\s*$","",s)
if "[experimental]" in s:s=s.replace("[experimental]","[experimental]\nstack = true",1)
else:s+="\n[experimental]\nstack = true\n"
s+="\n[functions.eps-scope-fixture]\nverify_jwt = true\n[functions.eps-cron-fixture]\nverify_jwt = false\n"
c.write_text(s)
def put(n,s):Path("supabase/migrations/2027010201"+n+".sql").write_text(s.replace('rollback; -- hard guard','commit; -- synthetic only'))
put("0000_fixture",(root/'scripts/eps-access-v371/ci-schema.sql').read_text())
put("0001_matrix",(root/'docs/sql/eps_access_matrix_371.DRAFT.sql').read_text())
m=(root/'docs/sql/eps_access_mixed_371.DRAFT.sql').read_text().split('-- Shared leave service explicitly separates financial privilege from HR edit.')[0]+"\ncommit;"
put("0002_mixed",m)
inv=(root/'docs/sql/eps_access_inventory_371.DRAFT.sql').read_text()
inv=re.sub(r"(?m)^do \$\$begin if md5\(pg_get_viewdef.*$", "", inv)
put("0003_inventory",inv)
put("0006_edge",(root/'docs/sql/eps_access_edge_371.DRAFT.sql').read_text())
put("0004_storage",(root/'docs/sql/eps_access_storage_371.DRAFT.sql').read_text())
r=(root/'docs/sql/eps_access_rpc_371.DRAFT.sql').read_text().split('do $$declare x record; f oid; h text;begin')[0]
r+="""
create function public.f_pl() returns integer language plpgsql security definer as $$begin return 42;end$$;
create function public.f_sql() returns integer language sql security definer as $$select 43$$;
create function public.f_atomic() returns integer language sql BEGIN ATOMIC SELECT 44; END;
create function public.mouvement_saisir(p jsonb) returns integer language plpgsql security definer as $$begin return 45;end$$;
create function public.distribution_sortie(p_id bigint,p_magasin integer,p_lignes jsonb,p_obs text,p_force boolean) returns void language plpgsql security definer as $$
declare mvt jsonb:='[]';
begin
 if p_force then
  perform mouvement_saisir(jsonb_build_object('magasin_id',p_magasin,'sens','sortie','nature','Distribution quotidienne','ref','distrib:'||p_id,'force', true, 'lignes', mvt));
 end if;
end $$;
grant execute on function public.f_pl(),public.f_sql(),public.f_atomic(),public.mouvement_saisir(jsonb),public.distribution_sortie(bigint,integer,jsonb,text,boolean) to authenticated,anon;
select eps_access371.apply_guard('public.f_pl()'::regprocedure,'accounting');
select eps_access371.apply_guard('public.f_sql()'::regprocedure,'accounting');
select eps_access371.apply_guard('public.f_atomic()'::regprocedure,'accounting');
select eps_access371.apply_guard('public.mouvement_saisir(jsonb)'::regprocedure,'movement');
select eps_access371.apply_guard('public.distribution_sortie(bigint,integer,jsonb,text,boolean)'::regprocedure,'distribution');
drop function eps_access371.apply_guard(oid,text);
commit;
"""
put("0005_rpc",r)
PY
if [ "${ACCESS_CI_PREP_ONLY:-0}" = 1 ]; then echo "Prepared synthetic fixture"; trap - EXIT; exit 0; fi
export SUPABASE_EXPERIMENTAL_STACK=1
"${CLI[@]}" start --runtime native --preparation on-demand --eager --exclude studio,mail,analytics,pooler,realtime > "$WORK/start.log" 2>&1 || { echo "Native synthetic startup failed"; grep -Ei 'error|failed|denied' "$WORK/start.log" | sed -E 's/(sb_secret_|sb_publishable_)[A-Za-z0-9_-]+/[redacted]/g;s/eyJ[A-Za-z0-9_.-]+/[redacted-jwt]/g' | tail -12; exit 1; }
"${CLI[@]}" status --env --output-format text > "$WORK/local-status.env"
python - "$WORK" <<'PY'
from pathlib import Path
from urllib.parse import urlsplit
import json,sys
p=Path(sys.argv[1]);allowed={"API_URL","DB_URL","ANON_KEY","SERVICE_ROLE_KEY"};out={}
for l in (p/"local-status.env").read_text().splitlines():
 if "=" not in l:continue
 k,v=l.split("=",1)
 if k in allowed:out[k]=v.strip().strip(chr(34)).strip(chr(39))
assert all(out.get(k) for k in allowed),"Local credentials unavailable"
for k,schemes in [("API_URL",("http","https")),("DB_URL",("postgres","postgresql"))]:
 u=urlsplit(out[k]);assert u.scheme in schemes and u.hostname in ("127.0.0.1","localhost") and u.port,"Not a loopback fixture"
(p/"local-status.json").write_text(json.dumps(out))
PY
command -v psql >/dev/null || { echo "psql unavailable"; exit 1; }
node "$ROOT/scripts/eps-access-v371/psql-local.cjs" "$WORK/local-status.json" -c "select 1" || { echo "Synthetic loopback psql connection preflight failed"; exit 1; }
"${CLI[@]}" migration up --local > "$WORK/migrations.log" 2>&1 || { echo "Synthetic migrations failed"; grep -Ei 'error|failed|denied|SQLSTATE' "$WORK/migrations.log" | tail -12; exit 1; }
node "$ROOT/scripts/eps-access-v371/psql-local.cjs" "$WORK/local-status.json" -c "do \$\$begin if to_regprocedure('public.eps_access_matrix371()') is null or to_regprocedure('public.eps_stock_task371(integer,bigint)') is null or to_regclass('public.eps_commandes_read371') is null then raise exception 'Local fixture missing';end if;end\$\$" > "$WORK/preflight.log" 2>&1 || { echo "Synthetic catalogue preflight failed"; grep -Ei 'error|failed|missing' "$WORK/preflight.log"; exit 1; }
node "$ROOT/scripts/eps-access-v371/ci-http-test.cjs" "$WORK"
