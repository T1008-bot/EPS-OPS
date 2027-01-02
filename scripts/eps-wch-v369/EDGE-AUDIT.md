# Edge function isolation audit — draft, no deployment
Read-only inspection of 41 deployed functions. No source, tokens, identifiers,
or service-role credentials copied here. Static observations are not HTTP tests.
The custom SQL role cannot be activated until all independent endpoints are
either proven inaccessible to restricted/pending accounts or receive reviewed
server-side guards. PostgREST pre-request does not protect Edge/Storage/Realtime.

| Set | Endpoint(s) | Observed guard and next gate |
|---|---|---|
| Critical targeted | rapport-pdf | Gateway JWT only; service-role fetches report PDFs using a requested submission ID. Require signed actual user/non-PMR role and retain existing access rules; anonymous fallback must be denied. Review legitimate legacy report scope separately. |
| Targeted | ia-texte | Gateway JWT only; includes service-role directory lookup. Deny restricted/pending, verified anonymous fallback before any directory/API call. |
| Targeted | domaine-ia, tache-ia, ldm-ia, bon-carburant, ia-conditionnement, occ-ia, msg-helpdesk, wch-carte | Gateway JWT only; third-party AI consumption. Require verified actual active employee, no restricted/pending or anonymous caller. |
| Existing role/id guards | voir-comme, drive, eps-interventions | Fresh Auth identity plus fixed authorized owner or profile allowlist. Static non-PMR allowlist seen; exact regression with legitimate and PMR sessions needed. |
| Separate identity | itghane-annuaire, itghane-vols, itghane-modules | Separate identity and site/module/role checks; no assumption about same-project custom JWT acceptance. Verify exact issuer/project and denied PMR access. |
| Ticket/secret plus gateway | sre-mensuel, veille-ao | Separate scheduler ticket or configured token. Preserve existing schedules; verify PMR cannot obtain ticket through legacy RPC. |
| Secret or role | msg-ingest, rapport-financier | Secret path; alternative user identity+profile allowlist. Verify trusted-secret provenance and exact role regression. |
| Secret or owner | eps-bdm-relay, eps-sm-relay | Ticket worker or exact fixed owner ID after Auth request. Verify both allowed owner and PMR denial. |
| Secret or user RPC | fr24-live | Internal token or caller-bound Data API/RPC. Verify legacy RPC denied to PMR, no public anonymous bypass. |
| Secret/one-time ticket | jotform-webhook, itghane, jf-diag, alloc-ingest, fr24-probe, fr24-sync, eps-archives-306, eps-diffusion, eps-cabine-305, bdm-ingest, itghane-entrant, jf-form, balayeur-import, jotform-sync, push-send, compte-rendu, collecte-import | Independent header/query secret or server-issued ticket observed. Do not change unrelated secret-dependent integrations; verify no client-visible secret/ticket or bypass and expected legitimate schedule/webhook receipt. |
| Public recovery | mdp-email | Public password recovery flow plus technical token branch. Do not enable new route via PMR; alias recovery and initial required password flow need actual verification. Existing recovery behavior remains unchanged. Audit public recovery as separate security item if authorized. |

Total 41. Ten gateway-only routes require targeted changes. None modified.
Proposed Deno adapter legacy-edge-guard.DRAFT.ts and pure guard tests in edge-guard.cjs require trusted verified claims from
supported Supabase Auth getClaims, then fresh getUser and authoritative profile
read. Verify JWT issuer and signing keys for the actual project. Do not treat
a decoded token as verified. Trusted app_metadata is admin-controlled;
user_metadata is never authority. Service-role bypass is disabled by default,
and any enabled internal path needs explicit provenance and tests, not a
request-supplied flag. Anonymous fallback must not remain possible because PMR
users can obtain the app's publishable public key. Validate existing callers
using real active sessions; if a legitimate anonymous/scheduler path exists,
define an approved explicit internal path rather than weakening the guard.
Adapter is not deployed; actual SDK runtime and endpoint wiring remain to verify. No endpoint has been invoked for testing; no production data touched.

Supabase documentation:
- https://supabase.com/docs/reference/javascript/auth-getclaims
- https://supabase.com/docs/guides/api/securing-your-api
- https://supabase.com/docs/guides/api/using-custom-schemas

A last-24h aggregate of logged target requests showed explicit authenticated
JWT role for three requests (rapport-pdf, ia-texte, msg-helpdesk), eight POST
requests with missing role telemetry and one OPTIONS request. No role=anon
was explicitly logged. Missing telemetry is not evidence of authenticated
use; this short window is insufficient to authorize an anonymous behavior
change. Inspect actual app caller path and internal service schedules, then
validate with representative authorized real legacy sessions.

## Post-v372 update (read-only / draft)
Four v372 functions deployed guard and verified exact active source:
rapport-pdf v8, wch-carte v5, bon-carburant v4, ia-texte v16. PMR must
refresh only their shared guard (candidate in legacy-active-patches.DRAFT.cjs)
to reject fresh Auth admin pending marker even while JWT is stale. Ordinary
user ownership/active/must_change/capability enforcement unchanged.
Financial v5 still old scheduler gate while independent HMAC fix reviewed.

Six remaining exact version/hash sources prepared in memory, no deployment:
- domaine-ia v3: classification of title/category/description text.
- tache-ia v4: drafting task/briefing/training report; author/animator,
  attendance counts/objectives/notes.
- ia-conditionnement v3: article, catalog unit, quantity/unit, observations
  text formatting (no price/image input).
- occ-ia v3: festive occasion banner theme design; free-text request, current
  title/French/Arabic/color/icon/animation JSON, not business opportunities.
- msg-helpdesk v3: drafting message from location/incident/urgency/category/
  intervention/language.
These five existing OpenAI/Anthropic text routes are within informed existing
operational text scope including possible names; no new payload. Actual
frontend callers use authenticated sb.functions.invoke; no active cron refs.
- ldm-ia v4: raw airline LDM/CPM, flight/date/route/observations forwarded to
  external AI. No current built app invocation, active cron or inspected
  relay reference found. HOLD publication pending explicit user scope choice;
  preparation only. Cannot claim no external consumer from absence of refs.

Draft generator exact anchors and latest version/hash metadata; six synthetic
guard tests pass, including fresh admin metadata denial and old role support.
No change to existing business code or provider route. Actual real fresh
admin pending marker case planned in isolated CI fixture, real user untouched.
