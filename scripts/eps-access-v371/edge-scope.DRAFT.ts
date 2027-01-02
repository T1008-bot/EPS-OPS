// REVIEW ONLY. Integrate into individually audited existing Edge functions.
// Existing proven cron/secret branches remain explicitly separate.
import { createClient } from "npm:@supabase/supabase-js@2.112.4";
type Scope = "active" | "accounting" | "pmr" | "report";
type Access = {userId:string;role:string;formId?:string};
export async function requireEpsScope(req:Request,scope:Scope,submissionId?:string):Promise<Access> {
  const bearer=req.headers.get("Authorization")||"";
  if(!/^Bearer [^\s]+$/i.test(bearer))throw new Response("Accès refusé",{status:401});
  const token=bearer.slice(7),url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_ANON_KEY");
  if(!url||!key)throw new Response("Configuration indisponible",{status:503});
  const caller=createClient(url,key,{global:{headers:{Authorization:bearer}},auth:{persistSession:false,autoRefreshToken:false}});
  const claims=await caller.auth.getClaims(token);
  if(claims.error||claims.data?.claims?.role!=="authenticated"||String(claims.data?.claims?.app_metadata?.eps_restricted_pending)==="true")throw new Response("Accès refusé",{status:403});
  const u=await caller.auth.getUser(token);if(u.error||!u.data.user||u.data.user.id!==claims.data.claims.sub)throw new Response("Accès refusé",{status:403});
  const p=await caller.from("profiles").select("id,role,actif,sans_acces_app,must_change").eq("id",u.data.user.id).maybeSingle();
  if(p.error||!p.data?.actif||p.data.sans_acces_app||p.data.must_change||p.data.role==="referent_wheelchairs")throw new Response("Accès refusé",{status:403});
  if(scope==="accounting"||scope==="pmr"){
    const c=await caller.rpc("eps_access_matrix371");
    if(c.error||c.data?.[scope]!==true)throw new Response("Accès refusé",{status:403});
  }
  let formId:string|undefined;
  if(scope==="report"){
    if(typeof submissionId!=="string"||!/^\d{1,40}$/.test(submissionId))throw new Response("Référence invalide",{status:400});
    // Actual caller RLS checks exact form categories before any service/provider.
    const r=await caller.from("rapports_staff").select("submission_id,form_id").eq("submission_id",submissionId).maybeSingle();
    if(r.error)throw new Response("Rapport indisponible",{status:404});
    if(r.data&&/^\d{1,40}$/.test(String(r.data.form_id||"")))formId=String(r.data.form_id);
    if(!formId){
      // Preserve existing authorized sweeper PDF fallback (no service lookup).
      const b=await caller.from("balayeur_interventions").select("submission_id").eq("submission_id",submissionId).maybeSingle();
      if(!b.error&&b.data)formId="251694254803056";
    }
    if(!formId)throw new Response("Rapport indisponible",{status:404});
  }
  return {userId:u.data.user.id,role:p.data.role,...(formId?{formId}:{})};
}
// Use before existing provider/service data call. Never include token, data,
// exception text or credentials in denial. Preserve original endpoint CORS.
export async function epsGuard(req:Request,scope:Scope,cors:HeadersInit,submissionId?:string):Promise<Access|Response>{
 try{return await requireEpsScope(req,scope,submissionId)}catch(e){
  const status=e instanceof Response?e.status:503;
  return new Response(JSON.stringify({erreur:status===404?"Rapport indisponible":"Accès refusé"}),{status,headers:{...Object.fromEntries(new Headers(cors)),"content-type":"application/json"}});
 }
}
