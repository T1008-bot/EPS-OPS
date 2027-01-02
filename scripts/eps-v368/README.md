# EPS 368 — Référent PMR (candidate isolated; not deployable)
Base: 3ef5765fee2d6c57d466952b520de46d77e6c611, EPS 367.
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
- Jotform connector verified both active forms: 263407095231554 (Rapport Opération Wheelchairs, 41 questions, created Dec 7, zero submissions) and 252936581138565 (Wheelchairs Report, 20 questions, 4,797 submissions, updated Jan 1, established PDF/email archive). The existing operational circuit is the latter. The new aggregate prefill mapping in model.cjs targets the first, not the established one. The user requested preservation of the existing workflow: do not select a replacement without explicit confirmation of intended target, verified field compatibility, signatures and archive handling. Candidate does not open the unconfirmed destination or send any Jotform submission.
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
The role must not inherit PUBLIC grants. The DRAFT SQL raises if existing PUBLIC
ACLs exist, retains rollback, and does not enable hook or modify any existing
roles. Verify actual hook config before composing/integrating, and fail closed
if hook unavailable. No global revokes or unrelated configuration without a
separately audited migration preserving exact existing-role privileges.
Check profile role constraint, pgcrypto schema, auth JWT claim configuration,
PostgREST exposed schemas, storage and realtime ACL, all SECURITY DEFINER
functions callable by PUBLIC/role, privileged views/functions/table grants, and
use actual role cookies in synthetic tests. Do not activate accounts until
review verifies no payroll, personnel/RH, discipline, user administration,
raw PSM or other teams' operational data via direct endpoint. Test existing
accounts' login/actions before deployment. Database introspection was partial:
schema fetched successfully once, but full ACL/function audit timed out, so
this is not a validated migration.

## Local candidate and verification
- build-ui.cjs generates a separate HTML from the version-locked approved prototype.
  Static tests verify removal of prototype data, no offline mutation/local fake state,
  integration actions and conservative unknown values.
- runtime.js calls only dedicated PMR RPCs. A real session is required, first
  password update calls a server-side unlock, push opt-in is voluntary. It includes
  basic profile identity, theme, password, push, logout and membership-scoped messaging.
- DRAFT SQL implements scoped reads, revisions, immutable final and limited proof
  files; no writes or privileges were applied in production. Synthetic PGLite fixture
  checks 25 denied actions (including MIME, wrong gate, wrong point type, wrong flight/team, empty departure desk, wrong chronology, final proof immutability). The migration deliberately rolls back.
- Run `node --test scripts/eps-v368/*.test.cjs`; SQL fixture requires `@electric-sql/pglite`.
- `node scripts/eps-v368/ui-browser.mjs --serve` provides synthetic fixture at
  http://127.0.0.1:3680/ only. No production traffic; the mocked client is local.
  Automated browser test is not confirmed: executor Chromium launcher cannot find
  /usr/lib/chromium/chromium. The local mock is not a production acceptance test.
- Boarding photos are enabled on both movements in the report only: private scoped retrieval, no public URL, image decode/re-encode with generic titles to omit names/EXIF, MIME/size signature checks and final proof count/missing indicator. Only draft author can remove before final; post-final uploads/removals denied. Arrival gate and departure check-in desk/zone are distinct; only permitted directional gates; actual timestamps anchored to the 08–08 UTC shift, unknown remains null/blank; arrivals (on-block,start,end), departures (start,end,off-block). Full image decoder and photo retention/audit policy need production review. Theme preference is account-local; profile-photo provenance/storage remains unverified.
- Candidate generator currently loads the expected local Supabase script, absent
  from the base repository; release must explicitly bundle and verify pinned SDK
  or use existing pinned CDN policy. No native route or service-worker integration
  is activated in this isolated checkpoint.

## Remaining release gates (blocking)
1. Confirm actual schema, deployed authentication hook/configuration, role
   constraints and exposed schemas/ACLs. Preserve existing hook behavior and
   existing user roles. Production database aggregate audit timed out.
2. Confirm direct storage/Realtime/Edge Function authorization as well as SQL
   role isolation; do not provision restricted accounts while these are unknown.
3. Profile photo real mapping/storage, supervisor daily report/validation and
   missing-proof notification, immutable native final/Jotform linkage and actual
   submission receipt and selection of the established historical/new Jotform target are not verified/complete. Candidate aggregate field mapping
   does not establish a submitted Jotform. Reconcile multi-PSM requests and history
   with actual legacy/native Wheelchairs sources without fabricated totals.
4. Integrate route and warm/cold deep link with existing EPS service worker,
   proper SDK bundling, current source baseline, mobile tests and non-regression
   for existing authenticated roles. Real messaging, push, and profile preferences
   require schema and endpoint validation. No external push or group created.
5. Once secure, use exact confirmed team/account directory and scoped synthetic
   and real authorized acceptance sessions before publication. No account created,
   no branch pushed or main modified.
