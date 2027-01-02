// REVIEW ONLY. Integrate into individually audited existing Edge functions;
// do not deploy standalone. Existing trusted cron/secret branches remain
// explicitly separate, never inferred from body/header supplied by a user.
import { createClient } from "npm:@supabase/supabase-js@2.112.4";
type Scope = "active" | "accounting" | "pmr" | "report";
export async function requireEpsScope(req:Request,scope:Scope,submissionId?:string) {
  const bearer=req.headers.get("Authorization")||"";
  if(!/^Bearer [^\s]+$/.test(bearer))throw new Response("Accès refusé",{status:401});
  const token=bearer.slice(7),url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_ANON_KEY");
  if(!url||!key)throw new Response("Configuration indisponible",{status:503});
  const caller=createClient(url,key,{global:{headers:{Authorization:bearer}},auth:{persistSession:false,autoRefreshToken:false}});
  const claims=await caller.auth.getClaims(token);
  if(claims.error||claims.data?.claims?.role!=="authenticated"||claims.data?.claims?.app_metadata?.eps_restricted_pending===true)throw new Response("Accès refusé",{status:403});
  const u=await caller.auth.getUser(token);if(u.error||!u.data.user||u.data.user.id!==claims.data.claims.sub)throw new Response("Accès refusé",{status:403});
  const p=await caller.from("profiles").select("id,role,actif,sans_acces_app,must_change").eq("id",u.data.user.id).maybeSingle();
  if(p.error||!p.data?.actif||p.data.sans_acces_app||p.data.must_change||p.data.role==="referent_wheelchairs")throw new Response("Accès refusé",{status:403});
  if(scope==="accounting"||scope==="pmr"){
    const c=await caller.rpc("eps_access_matrix371");
    if(c.error||c.data?.[scope]!==true)throw new Response("Accès refusé",{status:403});
  }
  if(scope==="report"){
    if(typeof submissionId!=="string"||!submissionId.trim()||submissionId.length>100)throw new Response("Référence invalide",{status:400});
    // RLS under actual caller applies exact PMR category and other existing
    // rules. Read only existence, never private report body/PDF before approval.
    const r=await caller.from("rapports_staff").select("submission_id").eq("submission_id",submissionId).maybeSingle();
    if(r.error||!r.data)throw new Response("Rapport indisponible",{status:404});
  }
  return {userId:u.data.user.id,role:p.data.role};
}
// Wiring checklist:
// rapport-pdf -> requireEpsScope(req,"report", validated submission ID) BEFORE service read
// wch-carte -> "pmr" BEFORE processing image/provider
// bon-carburant -> "accounting" BEFORE provider/financial reads
// rapport-financier -> existing verified internal secret branch unchanged;
//   interactive branch "accounting" before actual data and existing role validation.
// ia-texte + remaining seven gateway-only legacy functions -> "active".
// Handle OPTIONS first, preserve original CORS and error shapes. Actual
// source review and real allowed/denied test sessions required before release.
