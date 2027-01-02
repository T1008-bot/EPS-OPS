// DRAFT deployment: verify_jwt=true; same project private object storage only.
// No external provider, no public/signed URL, no user payload in logs.
import { createClient } from "npm:@supabase/supabase-js@2.112.4";
import { handler } from "./core.mjs";
const url=Deno.env.get("SUPABASE_URL")!;
const anon=Deno.env.get("SUPABASE_ANON_KEY")!;
const serviceKey=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const bucket="pmr-proofs";
const opts={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
const service=createClient(url,serviceKey,opts);
async function checked(p:PromiseLike<{data:any,error:any}>){const r=await p;if(r.error)throw Error("Opération non confirmée");return r.data}
Deno.serve(handler({
 authorize:async(req:Request)=>{
  const token=req.headers.get("Authorization")?.match(/^Bearer ([^ ]+)$/i)?.[1];if(!token)return null;
  const client=createClient(url,anon,{...opts,global:{headers:{Authorization:"Bearer "+token}}});
  const c=await client.auth.getClaims(token);const u=await client.auth.getUser(token);
  if(c.error||u.error||!c.data?.claims||!u.data?.user||c.data.claims.sub!==u.data.user.id)return null;
  const claims=c.data.claims as any;return {client,role:claims.role,pending:claims.app_metadata?.eps_restricted_pending===true||u.data.user.app_metadata?.eps_restricted_pending===true};
 },
 prepare:(a:any,q:any)=>checked(a.client.schema("pmr_api").rpc("pmr369_photo_prepare",q)),
 meta:(a:any,q:any)=>checked(a.client.schema(a.role==="wch_referent"?"pmr_api":"pmr_supervisor_api").rpc("pmr369_photo_getmeta",q)),
 upload:(key:string,b:Uint8Array,mime:string)=>checked(service.storage.from(bucket).upload(key,b,{contentType:mime,upsert:false,cacheControl:"0"})),
 download:async(key:string)=>{const data=await checked(service.storage.from(bucket).download(key));if(!data||data.size>2097152)throw Error("Objet invalide");return new Uint8Array(await data.arrayBuffer())},
 commit:(id:string)=>checked(service.rpc("pmr369_photo_commit",{p_photo:id})),
 fail:(id:string)=>checked(service.rpc("pmr369_photo_fail",{p_photo:id})),
}));
