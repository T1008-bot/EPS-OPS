# EPS access matrix 371 — isolated review candidate, not deployed

Base: EPS 370.0.1, current main at audit `4f04eaa4790da21ec53271cb8100e3279c2342bf`.
No production account, migration, role, notification, file, hook or deployment
has been modified. Default build/main remain untouched.

## Authorized matrix
- Accounting: six named verified active EPS profiles only; identity registry,
  not a role-only allowlist. Existing accountant-only salary validation and
  narrower original permissions survive the additional ceiling.
- Planning/presence: direction, operations/coordination, all active supervisors
  of both services, one named RH exception; team chiefs respective service,
  existing site/ASECNA boundaries maintained. Own clock-in retained.
- Legacy Wheelchairs: operations/director/coordination, principal supervisors,
  handling supervisors/chiefs; owner writes or existing supervisors. New
  restricted referents must use their separately tested team-scoped PMR API.
  Mixed report archive predicates only exact PMR forms/services/categories.
- Full stores: approved operations/direction/coordination and principal
  supervisors plus three named exceptions (accountant, purchasing, RH).
  Outside list no general stock/movement, thresholds or quotas; own
  operational request/receipt and authorized distribution task remain.
  A genuine assigned open inventory task provides only its exact warehouse
  inventory and verification list. No generic inventory route.

The identity registry is private and is **not populated in this public repo**.
Provision exact verified UUIDs in the review transaction (6 accounting, 1
planning_extra, 3 stores_extra), enable only with counts and active-profile
checks. No real identities or passwords in fixtures. Missing registry is
fail-closed, not a valid live rollout.

## Files and review order
1. `eps_access_matrix_371.DRAFT.sql` private identity helpers, restrictive RLS,
   approved additional read permissions, presence views security_invoker.
2. `eps_access_mixed_371.DRAFT.sql` controlled projections of mixed leave/order
   columns, financial write triggers, preserved owner estimate and operational
   approval/rejection; private finance notes/validator; existing leave RPC
   finance flag bounded, accountant-only payment unchanged.
3. `eps_access_inventory_371.DRAFT.sql` exact stock view fingerprint and task
   inventory RPC. General stock not computed from partial RLS rows.
4. `eps_access_storage_371.DRAFT.sql` archive payroll, WCH card images, explicit
   financial procurement path classes. Other storage paths unchanged.
5. `eps_access_rpc_371.DRAFT.sql` function fingerprints from read-only catalogue.
   Existing function OID, original source/business logic and authorization
   retained; targeted explicit anonymous EXECUTE revoked only. General
   movement requires full store permission; the existing forced distribution
   function installs a transaction-local marker, checks actual open
   `n_materiel` task, exact store2, sortie/force/type/ref; no duplicate
   movement implementation. Catalog scan found only known literal
   set_config keys, no public generic setter/query RPC; HTTP spoof tests
   required. Accounting requester status notification remains useful, note
   private. Before deployment recheck all hashes and main baseline.
6. `frontend.cjs` fresh own capability query before rendering, fail-closed
   sensitive navigation/cache, mixed-column views, nonfinancial leave
   fields, WCH entry guard, explicit inventory task RPC. `build-draft.cjs`
   compiles exact baseline then modifies only 5 artifacts and checks all
   43 hashes. No production build script changed; cache tag draft only.
7. `edge-scope.DRAFT.ts` adapter, no deployment. Apply directly to the audited
   existing function sources with exact supported claims/user lookup:
   report PDF caller-RLS existence, WCH-card scope, fuel/accounting scope,
   financial-report interactive scope and preserved proven internal branch.
   Remaining gateway-only legacy routes need active-session guards per earlier
   PMR audit. Actual existing Edge source/runtime non-regression NOT verified.

## Tests and gates
- Native baseline `npm run build && npm test && npm run verify`: 160 tests,
  43 artifact checks passed.
- `node scripts/eps-access-v371/build-draft.cjs --refresh-draft-manifest`,
  43 draft hashes, 5 intentional artifact changes; frontend 3 synthetic tests.
- `node scripts/eps-access-v371/policy-fixture.mjs`: four synthetic blocks
  passed for identities, roles/site scopes, WCH vs unrelated archive,
  PL/pgSQL and both SQL body forms, mixed projections, own write/forbidden
  finance write, private storage, inventory full vs assigned task.
- Native real Auth/REST/Storage fixture `ci-local-http.sh` uses CLI 2.119.0,
  private temporary local home, valid migration names, `status --env
  --output-format text`, explicit migration up, loopback validation and
  direct psql ON_ERROR_STOP. Prepared successfully; actual HTTP run pending
  on marker-gated public-repo standard runner, 15 min timeout; no secrets.
  Test direct identity, same role unauthorized, inactive, anon, supervisor/
  chief site scopes, WCH exact form filter, mixed column, owner estimate,
  task spoof/header/arbitrary setter, missing/wrong task/store, real
  distribution call and Storage. Synthetic functions test the guard engine,
  not full production business data/functions. Real Auth hook/custom PMR role
  remains separate gate.

**Not a release.** Every SQL draft intentionally rolls back. No partial
migration allowed. Confirm actual HTTP acceptance, all targeted Edge wiring,
storage proof paths and existing PWA cached-version update behavior, native
task/receipt UI regression, separate ITGHANE service pathways remain intact,
and the remaining cross-module RPC callers. In particular shared stock task
metadata helpers and historical stock receipts need exact caller review;
do not infer that all legacy anon functions are covered by these targeted
changes. Existing broader public API audit and PMR custom role isolation
remain distinct gates. No global ACL revoke or secret rotation in this draft.

First real HTTP CI 53271224423: native startup/migration up succeeded, psql preflight attempted default Unix socket because PGDATABASE URI was not parsed as connection string. Corrected explicit host/port/username/dbname flags from validated loopback URI, password environment only, encoded usernames/passwords/databases tested, SELECT 1 connection preflight before explicit migration up. Single corrected run authorized; no production.

Second real HTTP CI 53271513713 (job 164972997585, SHA bb5491846899aca1b8fd276bc0d00999af973280) SUCCESS: actual synthetic Auth JWT, REST identity/row/column scope, forged task marker rejection, owner estimate, PMR and private Storage acceptance passed. Local frontend additionally fixes only the existing mag + EB-/numeric need reference: full access opens mag; scoped request access opens magb and the same exact besoinOuvrir reference, RLS enforces own/scoped data. Other stock and task notices unchanged; test verified. No backend SQL change since successful real HTTP run.

### Targeted existing Edge adapter (draft, no deployment)
Fresh source metadata for five existing deployed endpoints audited, exact version/hash
preconditions in `edge-patches.cjs`; all five source patches applied in memory and
validated for unique anchors, no provider secrets or original source committed.
- rapport-pdf: real caller RLS on exact submission/form; retains authorized
  balayeur fallback. No unknown SID reaches Jotform.
- wch-carte: PMR permission. bon-carburant: existing actual OCR consumer is
  monthly accounting fuel invoices (no independent driver/agent OCR caller found).
- ia-texte: fresh active ordinary account, not restricted referent/pending;
  existing authorized generic modes unchanged.
- rapport-financier: retain original scheduler secret branch and the original
  management gate; interactive scope checked against named finance registry.
  Existing finance summaries are hidden outside approved users; new notifications
  limited to exact approved members of original management recipient roles.
The new native CI fixture executes guard against synthetic real JWT/storage/REST
only; generic AI/PDF/OCR/cron responses are mocked, no provider or team notification.
Actual production source deployments must be individually reviewed/retested;
this branch alone does not publish any Edge function.
