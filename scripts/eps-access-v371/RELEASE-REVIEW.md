# Access matrix release 372 · NOT RELEASED
Current main/production before this draft: `2e46f0aecefc003a662454be2726e18f84b638ea`, tree `282c76cd70508bf2df9663297e0e97d875a624b2` (EPS 371 signature parent-return), Vercel production READY `dpl_Bei3qaKeYC6g1kbf5kycgeiMUbQx`. Rebase preserves current main changes. New cache tag `372-access-draft` is review only. Internal SQL/API names retain suffix 371 to avoid unnecessary modification of tested exact backend, not same as unrelated EPS app 371 navigation release. No production migration/account change.

## Verified preflight
- Fresh live aggregate 53/53 RPC definitions match required MD5s (52 listed in RPC draft + conge_gestion); stock_actuel definition matches; no drift.
- Edge fresh live version, full source equality and deployment checksum all exact:
  - rapport-pdf v7 (verify_jwt=true): 3bff3b002c74aeca9cb31700190f8fe81eaef0bfb96f2503d556b168061a3bf1
  - wch-carte v4 (true): f83257239092589d0ad1dce8a46409ae5743baca27fcfee3028c11017c2c53c3
  - bon-carburant v3 (true): ea6ed6459c89de15426395052078d14b536e920f756150fdd46833c7a3c4de94
  - rapport-financier v5 (false, established authenticated-or-token branch): 9e5b3141340cc06249d0e3063bce73839fc1679c7550f6073b7feee24d16290a
  - ia-texte v15 (true): 4fcfd9cf77560722e61b3efb2dd74d25fdbef31fd4a785bf3588e0d78e7b4d66
  Fresh private source patches validated exact anchors by edge-patches.cjs; no original secret-bearing sources committed.
- Exact identity registry mapping independently rechecked. Seven unique active profiles. 6 accounting ready, 1 planning exception and 3 store exceptions existing; RH exception has must_change=true and will only gain effective access after genuine first-login password change; no bypass or account mutation. Private IDs not committed.
- Prior actual synthetic CI https://github.com/T1008-bot/EPS-OPS/actions/runs/53272350260, job 164975768786, commit 4786b1ee8bc2775d9340c72591418595f91c2fe3 and tree 8591cb02a8b6ba53f1af435058f1a57c0fe7060c. Real Auth JWT, REST/RLS, column masks, false marker denial, legitimate distribution task, private Storage, actual synthetic Edge verification, original sweeper fallback, generic AI path, service-only finance recipients and mock cron path all passed. No real provider or notification.
- Current rebase changes only draft build/cache and carries unchanged backend/HTTP fixture. Rebuild and baseline test current signature version, check manifest; do not infer actual live integration.

## Release order — root coordination required
1. Re-read remote main SHA, current Vercel production target, current Supabase fingerprint and live Edge metadata immediately before release. Fail on change. Preserve existing deployed functionality. Confirm no same-name new policies/functions/schemas already exist; no global ACL, auth hook, storage bucket, profile role or credentials changed by this release.
2. Prepare private rollback snapshot BEFORE any live changes: exact MD5 and pg_get_functiondef (private originals for 53), function ACL/init privilege/grantor details, relation/column ACL for conges and commandes, reloptions for rapports_detail / situation_staff / stock_actuel, existing policy list / triggers, and existing five Edge full source bundles incl imports/map/verification settings. Never expose secrets in output or public Git. Capture current production alias target. Record all fingerprints and snapshot integrity privately; verify restore script in disposable fixture. If not possible, no release.
3. Build release frontend from current exact main, integrate the draft transform in the normal build **after** the latest signature navigation build, replace draft tag with approved version, bump package/manifest and run all existing tests + new. Obtain approved preview READY; verify actual generated hashes and service-worker refresh. No main overwrite. Be aware that mixed table SELECT revocations may require a previously open PWA to reload; avoid promising uninterrupted old-cache operation. Prepare controlled short transition; never leave a partially published incompatible version.
4. Combine six reviewed SQL drafts into a single atomic transaction (each has exactly one outer BEGIN/ROLLBACK; remove only those wrappers in a private release assembler). Order:
   - docs/sql/eps_access_matrix_371.DRAFT.sql: include private named seed **immediately after private registry creation**, or before final commit; verify expected 6+1+3 exact identities/roles/active and deny stale disabled accounts.
   - docs/sql/eps_access_mixed_371.DRAFT.sql
   - docs/sql/eps_access_inventory_371.DRAFT.sql
   - docs/sql/eps_access_storage_371.DRAFT.sql
   - docs/sql/eps_access_rpc_371.DRAFT.sql
   - docs/sql/eps_access_edge_371.DRAFT.sql
   Recheck all fingerprints within transaction (draft guards), inspect all CREATE/ALTER responses, seed counts and no unintended ACL changes before COMMIT. Abort/Rollback on any mismatch. Never run files one-by-one with COMMIT. No PMR account or auth hook in this release.
5. Deploy five Edge updates from fresh source + shared guard only, individually exact expected version/checksum, preserve old files/dependencies/verify_jwt/entrypoint. Each version is changed separately by provider; there is no cross-service atomic commit. Keep private prior version bundle ready, verify newly deployed code and checksum after each. Existing cron auth remains intact; do not run cron/AI/Jotform just to test. Switch frontend production using exact verified commit/alias promptly after backend and Edge guard readiness. Controlled reload check for existing PWA.
6. Read-only smoke: current PWA app/version/asset hashes; anonymous requests to specific access-matrix RPC and protected report reference synthetic nonexistent SID rejected (no provider call). With **genuine authorized own sessions only**, inspect capability flags (not confidential rows), planning presence menu, accounting/menu roles, ordinary task navigation and prior signature back route, approved legacy PDF route without opening real passenger data. No impersonating real users; no write, send, payroll validation, synthetic live user, real Jotform/AI/notification. Ordinary actual non-regression can only be confirmed with supported sessions; otherwise report unverified. Watch aggregate HTTP errors and verify no degradation.

## Rollback
- Before commit: PostgreSQL transaction rolls back all draft SQL; no partial SQL release.
- After DB commit, if frontend/Edge failure: stop release; preserve security ceiling by preferring fix-forward or temporary verified compatible frontend. Any rollback removing protection must be coordinated explicitly; do not silently re-open sensitive access.
- Restore Edge changed functions from exact private snapshot only for the ones changed, using fresh version guards; preserve concurrent unrelated changes and no token rotation. Restore previous Vercel alias only if still this release.
- Coordinated DB rollback, after exact post-release fingerprints: reapply original 53 existing function definitions (same OIDs); restore exact previous func/table/column grants incl grant options and reloptions, remove only release-named policies/triggers/new views/RPC/private helpers (dependency order, no CASCADE), restore previous stock view definition if changed. Drop empty private registry/schema only after all new dependencies removed. Existing business rows, auth, storage and messages remain unchanged; never delete reports or stock rows. Compare effective old ACL and function/view hashes with before snapshot; no broad GRANT or generic rollback over concurrent migration.

### Offline atomic SQL / rollback tooling
- `assemble-release.cjs PRIVATE_SEED_JSON PRIVATE_SQL_OUTPUT [--commit]`
  validates exact role/capability counts and inserts 10 private registry rows
  at the matrix registry anchor, within the single guard transaction. The
  output path must be outside the repository, exclusively created mode 0600.
  Default ROLLBACK, no DB call. Private seed is an array of [uuid, capability,
  current role]. The root supplies previously verified UUIDs privately.
- `rollback-catalog.cjs snapshot` prints a **query**, not confidential data.
  Run that read-only query via authorized private connector before and
  immediately after SQL release. Save the returned `snapshot` JSON object
  in mode-0600 external files, never into public repository/console. Fresh
  before query validated on live metadata: 53 functions, 15 affected
  ACL relations, 80 existing policies, 9 existing triggers, no new objects
  or schema yet; all grantors are postgres. Revalidate exact preflight
  if main or DB changes.
- `rollback-catalog.cjs rollback PRIVATE_BEFORE_JSON PRIVATE_AFTER_JSON PRIVATE_SQL_OUTPUT [--commit]`
  assembles a single reverse transaction: exact post-catalog precondition,
  drop only newly introduced access371 policies/triggers, restore original
  functions (same OIDs), exact per-grantor relation/column/function ACL
  differences, view definitions/invoker settings, drop only named new
  views/functions/private table/schema with RESTRICT, compare restored
  catalog to exact before snapshot. Any mismatch/failure rolls back.
  Default ROLLBACK; explicit --commit only after root review and coordinated
  permission. No CASCADE or broad re-grant. Synthetic generation tests pass;
  actual full rollback SQL execution against real live definitions is not
  asserted; test first in a disposable permitted fixture.

### Executed rollback acceptance
The disposable PGlite fixture `rollback-fixture.mjs` executed the complete
six-file atomic forward + 10 synthetic identities/seed and actual reverse
SQL (all 53 real signatures represented by synthetic bodies with the
guard's textual anchors and synthetic fingerprints; no live source/data).
Compared all 53 original function definitions, all 15 relation and column
ACLs, previous policies/triggers/view definitions/options, and synthetic
business rows after rollback. Exact catalog restored, row preservation
verified. Deliberately changing a view option before rollback triggered
catalog-drift denial and rolled back; correcting drift allowed exact restore.
Discovered and corrected literal dollar-quote interpolation in assembler
and original stock view reloptions during replacement in test, not production.
All five existing Edge private originals and patch candidates separately
compared in memory: restore returns exact original files and verify_jwt,
including ia-texte auxiliary file. Deployment payload uses relative
`index.ts` (remote metadata's transient /tmp path is not deployable).
Restore requires exact next version and all patched source bytes; rejects
concurrent drift. No deployment or real provider call was made.
