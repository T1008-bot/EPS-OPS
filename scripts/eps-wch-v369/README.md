# EPS 369 — Référent PMR (candidate isolated; not deployable)
Remote branch baseline: d1cf004609cb0e359d0b21fd804de03f3b7a00f5 (published EPS 368 discipline). Exact d1cf source fetched read-only in clean isolated worktree; baseline build/135 tests/42 manifest hashes passed. The PMR explicit integrated draft build runs after all current v368 patches; 43 deterministic artifacts verified, 20 PMR static/unit tests and 37 SQL denies/ACL fixture passed.
No main changes, accounts, SQL or auth configuration applied.

## Integration boundary
The approved v10 prototype is a client-only simulation; all seed records,
sessionStorage, fake proof and static/mock date/countdown must be removed before
publishing. Its visual layout is the reference, not implementation authority.
Existing native operational sources:
- public.vols (uuid, numero, compagnie, sens, provenance_destination, heure_prevue,
  heure_estimee, heure_reelle, statut) and allocation_vol for actual position/door.
- messages_vol, type PSM, per vol_id, parse.ssr / raw passenger entries. Return
  counts only, not raw passenger identities. Distinct retransmissions may overlap:
  do not sum counts blindly. Nil explicitly confirmed is 0; unavailable is null.
- public.wch_rapports stores rotation and individual card-level assistance.
  Separate aggregate count reports are not fake cards; must expose to supervisors
  and reconcile original sources; no claim to be a native final until approved.
- Jotform connector verified both active forms: 263407095231554 (new detailed model, 41 questions, zero submissions) and 252936581138565 (historic Wheelchairs Report, 20 questions, 4,797 submissions, updated Jan 1, established PDF/email archive). User explicitly selected 252936581138565. Public input metadata and existing EPS prefill link verified; only compatible values: date19, airline, exact free-text flight number (dynamic rotation checkbox deliberately left for manual verification), Arrival/Départure, PSM time, direction-specific on/off block, declared/actual totals with category breakdown, original observations, and full reporter name + own uniquely active verified directory badge; exact known supervisor/team lead only. Limited archive aggregate read confirmed historical total-plus-R/S/C notation, without reading passenger/name values. Opposite direction, unknown PSM, unverified names, unavailable fields remain blank. Agents, assistance start/end, EPS internal reference remain in EPS; original observations preserved in EPS and copied unchanged only on explicit user action into authorized form, never in URL query. No boarding image, signature, seat/assist details or passenger names in URL. No auto-submit and no actual historical form submission. Root verified actual Jotform browser prefill twice on synthetic data without submit: correct date, airline, flight number, direction, declared/actual total+categories, PSM/off-block times, complete reporter Name, Badge N, synthetic query encoding including accents/spaces/literal plus. Operational free-text observations are now deliberately excluded from URL for privacy, with explicit copy control. Dynamic Flight(s) checkbox visually inconsistent despite query; deliberately omit it and ask to verify manually. No real Jotform form submission.
- Shift 08:00 UTC to 08:00 UTC, existing ROT [3,1,2] starting 2026-11-03.
  Relief referent requires explicit coverage; use no invented identity/team.
- Existing app login is phone alias last eight digits @eps-ops.mr or email.
  Existing start() may hydrate cached profiles, and existing pageChange() calls
  mdp_change RPC after auth update. Do not reuse cached privilege or unconditional
  mdp_change for restricted accounts.

## Security contract — mandatory
Do not grant ordinary authenticated permissions to a new restricted profile.
Public tables and SECURITY DEFINER RPCs can bypass UI. Dedicated NOINHERIT JWT
database role wch_referent with explicit access only; custom auth hook maps by
authoritative profile (not user_metadata); first login password update required
by a server-side check against initial auth hash and initial phone credential.
Live ACL audit: public has 315 PUBLIC EXECUTE functions of 438 (269
SECURITY DEFINER), and PUBLIC schema USAGE. Legacy auth/storage/etc have no
PUBLIC schema USAGE. A blanket per-function revoke risks existing services.
Draft now separates API schema pmr_api (only wch_referent USAGE) and private
pmr_gateway (Auth hook and proposed PostgREST pre-request). The preflight
continues to fail closed until a separate reviewed migration removes legacy
PUBLIC schema USAGE while preserving every legitimate existing role's effective
permissions. No such migration is applied or included automatically. PostgreSQL
schema USAGE alone is not sufficient: cached lookups in existing sessions and
PostgREST pooled/prepared plans require actual tests. Gateway guard restricts
PMR to the named PMR POST RPCs and rejects legacy stale restricted/pending JWTs.
Audit existing db_pre_request before configuring; changes affect all routes.
Live user-verified Auth Hooks page was empty; no activation performed. The
trusted admin-only app_metadata pending marker is recognized by hook and
pre-request; user_metadata is never authority. Real onboarding requires
supported Auth admin create with a random secret inaccessible to candidate,
disabled membership and restricted profile, complete gates verified before
setting initial credential and capturing initial hash, activate last. Do not
copy raw passwords or hashes into files/reports. No native account creation RPC
was found; use supported Auth admin API, never raw password inserts.
Check actual schema exposure, Auth hook configuration, pgcrypto location,
Storage, Realtime, GraphQL, Edge routes and all existing roles. Public legacy
functions can be reachable via anonymous key or Edge service-role calls; all
41 deployed edge sources were reviewed read-only and ten gateway-only
endpoints need targeted guards before activation (see EDGE-AUDIT.md). No edge
endpoint has been modified. Synthetic tests do not establish production JWT
delivery, API header semantics, or pooled prepared-plan behavior. Preserve
existing account behavior, schedule/webhook access and exact permissions.

## Local candidate and verification
- build-ui.cjs generates a separate HTML from the version-locked approved prototype.
  Static tests verify removal of prototype data, no offline mutation/local fake state,
  integration actions and conservative unknown values.
- runtime.js calls only dedicated PMR RPCs. A real session is required, first
  password update calls a server-side unlock, push opt-in is voluntary. It includes
  basic profile identity, theme, password, push, logout and membership-scoped messaging.
- DRAFT SQL implements scoped reads, revisions, immutable final and limited proof
  files; no writes or privileges were applied in production. Synthetic PGLite fixture
  checks 36 denied actions (including MIME, wrong gate, wrong point type, wrong flight/team, empty departure desk, wrong chronology, final proof immutability). The three draft migrations deliberately roll back.
- Run `node --test scripts/eps-wch-v369/*.test.cjs`; SQL fixture requires `@electric-sql/pglite`.
- `node scripts/eps-wch-v369/ui-browser.mjs --serve` provides synthetic fixture at
  http://127.0.0.1:3690/ only. No production traffic; the mocked client is local.
  Automated browser test is not confirmed: executor Chromium launcher cannot find
  /usr/lib/chromium/chromium. The local mock is not a production acceptance test.
- Boarding photos are enabled on both movements in the report only: private scoped retrieval, no public URL, image decode/re-encode with generic titles to omit names/EXIF, MIME/size signature checks and final proof count/missing indicator. Only draft author can remove before final; post-final uploads/removals denied. Arrival gate and departure check-in desk/zone are distinct; only permitted directional gates; actual timestamps anchored to the 08–08 UTC shift, unknown remains null/blank; arrivals (on-block,start,end), departures (start,end,off-block). Full image decoder and photo retention/audit policy need production review. Theme preference is account-local; profile-photo provenance/storage remains unverified.
- Candidate generator uses exactly the existing pinned Supabase CDN policy (test fixture uses local mock). native-integration.cjs generates alternative index.html, pmr.html and sw.js into a separate output directory; source files untouched. Existing login redirects cosmetic JWT route before cached profile hydration; actual server controls every request. Supervisor report button/category visible only if server authorizes, notification ref opens the exact previous shift review, PMR warm/cold route resolves own notification IDs. Exact compiled d1cf anchors and JavaScript syntax tests passed. Real mobile browser and signed sessions remain release gates.

## Supervisor review and optional ACL transaction draft
- docs/sql/wch_referent_369_acl_preserve.DRAFT.sql simulates an exact
  PUBLIC-schema-USAGE revoke/regrant preserving all preexisting role effective
  USAGE/CREATE and membership. Local PGLite fixture passed including built-in
  roles; hosted system roles/dependencies and actual pooled PostgREST behavior
  remain unverified. This optional defense-in-depth change is not to be applied
  if actual dedicated API and gateway checks can prove isolation without a
  global ACL change. It rolls back by default.
- docs/sql/wch_referent_369_supervisor.DRAFT.sql adds a separately gated
  supervisor daily review and internal receipt. Authorized active principal and
  manutention supervisors at AINO (null site as actual), plus explicitly
  authorized responsable_ops in private registry; no direction/coordination
  grant. Native Wheelchairs statuses/refs are displayed independently of internal
  counts; no Jotform submission receipt is fabricated. Acknowledging an internal
  final does not decide validation or submit a report.
- The daily missing-proof notice draft uses only confirmed absent proofs (not
  undocumented movement assumptions), just-closed team/day at 08:05 UTC,
  idempotent per shift/team/recipient, native notifications with compte_rendu
  category, respecting category opt-out and existing global push trigger.
  No cron created and no notification sent. Synthetic test validates duplicate
  prevention, exact authorized recipient scope, opt-out and native landing
  reference. Existing UI must register the compte_rendu settings and exact
  pmr_supervisor landing route before scheduler activation.
- supervisor-ui.cjs render/adapter passed synthetic context tests. Additive native shell generator is prepared but must
  still be built and verified against current EPS main and tested with actual legitimate
  authorized sessions; no actual native supervisor page published.

## Remaining release gates (blocking)
1. Confirm actual schema, deployed authentication hook/pre-request configuration, role
   constraints and exposed schemas/ACLs. Preserve existing hook behavior and
   existing user roles. Production ACL audit succeeded (315/438 public EXECUTE functions; 269 SECURITY DEFINER); actual isolation and future grants still unverified.
2. Confirm direct Storage/Realtime/GraphQL/Edge Function authorization (including public anon-key fallback) as well as SQL
   role isolation; do not provision restricted accounts while these are unknown.
3. Initials/avatar fallback (native photo only when mapping verified), supervisor daily report/validation and
   missing-proof notification, immutable native final/Jotform linkage and actual
   actual submission receipt remains unverified. Historic target selection and synthetic browser input prefill confirmed; dynamic checkbox omitted by design. Candidate aggregate field mapping
   does not establish a submitted Jotform. Reconcile multi-PSM requests and history
   with actual legacy/native Wheelchairs sources without fabricated totals.
4. Integrate route and warm/cold deep link with existing EPS service worker,
   proper SDK bundling, current source baseline, mobile tests and non-regression
   for existing authenticated roles. Real messaging, push, and profile preferences
   require schema and endpoint validation. No external push or group created.
5. Once secure, use exact confirmed team/account directory and scoped synthetic
   and real authorized acceptance sessions before publication. No account created or main modified. The draft branch is pushed remotely solely for preservation.

## Exact integrated local build
- Default npm run build and npm run verify remain existing v368, not PMR.
- npm run build:pmr-draft compiles full v368 baseline and applies isolated PMR
  changes after all discipline/stock patches. Only index.html, sw.js, app chunks
  1/2/4 change; pmr.html added. All other published artifacts match exactly.
- npm run verify:pmr-draft verifies 43 deterministic checksums. Build checks
  the checked-in draft-release.json; refreshing it is an explicit draft operation,
  not a publication. npm run test:pmr-draft (21) and existing npm test (135)
  passed against d1cf. Synthetic SQL fixture (37 denials), ACL transaction
  fixture passed. Local headless Chromium executable unavailable; official browser download returned HTTP 403. Root verified synthetic Sites browser flow: key reception, inventory 30/25/3/2 and 28 physical distribution, flight without PSM, planned agents, mandatory departure desk, absent photo tracking, progressive actual staff/assistances/times and internal final. No actual production session. Synthetic mobile wrapper now supplies 360/390 px screen and mock messaging/alerts, verified by root in synthetic CUA: message group, sending and exact flight/message alert read badge at 360/390. Group title and nonshrinking stand/gate verified at both 360 and 390px. Actual camera/OS push and real sessions remain unverified.
- Actual login route only cosmetic, native RPCs still gated by reviewed backend;
  no production accounts, hooks, ACL changes, edge guards, scheduler, messages or
  notifications have been created for this PMR role. Historic Jotform target selected and confirmed by the user.

## One-shot synthetic HTTP acceptance (isolated branch)
Native Supabase CLI 2.119.0 installed successfully but local stack could not
download PostgreSQL 17.11 artifact manifests: DNS ETIMEOUT github.com and S3
fallback. No database started. The marker-gated GitHub Actions workflow is
restricted to dot/wch-referent-369, 15 minutes, standard Ubuntu runner, no
production secrets or deployments. It compiles a temporary throwaway local
Supabase project and real Auth test identities, never links to the EPS project.
The fixture tests own-badge unlock, default/explicit profile denial, stale and
pending JWT, ordinary legacy behavior, Edge guard, private Storage and
GraphQL. Existing anonymous legacy exposure is reported separately from
restricted-role access; no global anonymous allowlist or production change.
Realtime/actual iPhone push and live production non-regression remain separate.

Archive linkage is read-only and exact form ID 252936581138565 plus exact flight UUID; count and last import only. A linked report is not evidence of PS Ops transmission; missing linkage does not prove absence of submission. Refresh on return and explicit refresh, warn before duplicate new entry; correction is not blocked. Supervisor daily view includes the same metadata.

First isolated GitHub Actions run (53264618993) failed before HTTP checks: public ECR postgres-meta pull returned HTTP 429, and PostgREST initially saw the uncreated pmr_api schema. One corrected native run uses an isolated temporary SUPABASE_HOME and creates schemas via local fixture migrations before exposing through PostgREST role configuration. No production changes.

Second isolated run (53265254118) started the native local stack, then failed on the legacy status -o option, before HTTP checks. Native status --env parser corrected in the candidate without further execution. Actual Auth/PostgREST/Edge/Storage/GraphQL acceptance remains pending.

CLI v2.119.0 executable help verified native status --env --output-format text example, db query --local --file, start --runtime native --preparation on-demand --eager --exclude and managed stop. Third run approved, uses eager required capabilities only (no studio/mail/analytics/pooler), with local credential parsing and no secret logging.

Third isolated run 53265504317 successfully started local native runtime and created four synthetic Auth identities, then returned HTTP 500 on first pending-user password login. No actual private API tests reached. Generator used invalid migration filenames (missing required _name suffix); exact runtime cause cannot be recovered from destroyed runner logs. Corrected valid names, explicit migration up, mandatory real catalog/permission/hook invocation preflight before any login, sanitized live Auth diagnostics. Fourth run approved, no production changes.

Fourth isolated run 53265856459 passed native startup and explicit migration up, but the CLI db query prepared statement rejected multiple SQL commands in the mandatory preflight. No HTTP login tested. Offline harness now uses psql with validated loopback DB URL for both preflight and seed queries; no additional run triggered. Actual role isolation remains unverified. Alternative: separate PMR auth project + strictly scoped backend, no change to existing Auth hooks or public schema ACL; requires explicit approval and full separate implementation.

## v373 integration candidate — isolated fixture only
Rebased on locally integrated EPS ACL v372 (latest existing production EPS
371 signature return preserved). 44 hashes, 22 module/UI tests and 39 SQL
denials plus ACL preservation/rollback fixture passed. No account created.
Historical ordinary PMR readers (direction/Ops/coordinateurs, SP, Manutention
supervisors and chiefs) can consult daily report; authorization to acknowledge
receipt or receive daily exception alerts remains limited to Tafa, SP and
Manutention supervisors. Referents remain team/shift scoped.
Nine exact live Realtime publication tables all RLS enabled: alertes,
alertes_suivi, allocation_vol, messages, notifications, rapports_staff,
renforts, statuts_jour, vols. Stale authenticated PMR/member/pending profile
is denied via authoritative restrictive RLS and private Storage; ordinary
policies unchanged. Existing realtime.messages RLS has zero permissive
policies; not changed. Pending metadata checked from trusted current Auth
record as well as signed claim. CI tests real baseline and stale existing
channel/reconnect/custom-role denial, plus forced password/REST/Edge/Storage/
GraphQL. This is a new acceptance gate, not yet passed. Approved historic
Wheelchairs Report unchanged: prefill only, no submission or delivery claim.
Vercel Git deployment explicitly disabled **only** for this CI branch so
the test cannot publish a preview or production site. No actual auth hook,
legacy Edge, database schema/data, cron or account activated in production.

Native CI 53274039885 reached real catalogue preflight, failed solely
because the native DB owner cannot SET ROLE supabase_auth_admin. Corrected
owner-only synthetic function invocation; existing role grants untouched.
Actual Auth service password grant is required to demonstrate real hook.

CI 53274452343 passed actual catalogue, real Auth custom token/pending,
first-login password change/unlock and restricted REST before failing on
ordinary Realtime gateway WebSocket handshake timeout (12s). No evidence of
Realtime authorization failure; transport baseline was never established.
Next fixture runs independent stale REST, Edge, private Storage and normal/
restricted/stale GraphQL before Realtime; adds real other-team referent deny,
normal GraphQL fixture PK, official pinned Supabase JS transport + ws handshake
status diagnostic (45s), explicit local IPv4 Realtime enable, sanitized
gateway/realtime/Auth logs. No permission weakening. Legacy anon fixture
surface remains a distinct pre-existing public access risk requiring audit
before activation; custom-role success does not establish overall production
safety. All network URLs are validated loopback fixture, no provider.

CI 53276909720 / job 164990396234 (93cf04af): real Auth/password/team
scope, stale REST, real synthetic Edge, and private Storage baseline +
negative controls all passed. Ordinary GraphQL /graphql/v1 HTTP 404.
Root cause confirmed in official v2.119.0 CLI source
https://raw.githubusercontent.com/supabase/cli/v2.119.0/packages/stack/src/host/Endpoints.ts
(apiRoute only REST/Auth/storage/functions/realtime; no hosted GraphQL alias).
Official mapping https://github.com/supabase/supabase/blob/master/apps/docs/content/guides/self-hosting/self-hosted-envoy.mdx
maps /graphql/v1 to PostgREST /rpc/graphql with Content-Profile graphql_public.
Next fixture uses actual local PostgREST /rest/v1/rpc/graphql with exact profile
and genuine JWT; ordinary positive baseline required. No raw DB impersonation
or relaxing role checks. Realtime stays same bounded real transport gate.

CI 53278010077 / job 164993958281 (13f2ac2a) passed the same real Auth,
team scope, stale REST, Edge and Storage gates. Local GraphQL equivalent
responded HTTP200 but ordinary baseline lacked data. Fresh PG17 installs
disable pg_graphql by default (official Supabase PostgreSQL 17 upgrade docs);
fixture now explicitly enables actual extension before ACL snapshot, asserts
installed and non-placeholder wrapper, logs only safe error classifications.
GraphQL and Realtime independent gates both run even if one fails.

CI 53278308539 (640ab122) achieved real ordinary GraphQL positive,
restricted/stale GraphQL deny, and genuine Realtime websocket 101 + normal
channels SUBSCRIBED. Published INSERT ordinary baseline absent within 20s,
so Realtime row-level denial NOT proved. Official protocol distinguishes
channel join from `system` postgres_changes status=ok (subscription live).
Next local-only diagnostic waits for this exact readiness message, records
WAL level / active slots / publication count on baseline failure, and tests
fresh admin-controlled pending metadata with ordinary stale JWT through both
REST and refreshed caller-scoped Edge guard. No push until coordinated.
