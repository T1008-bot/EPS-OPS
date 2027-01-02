'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),{RULES,EXISTING,freshGuard,patchLegacy,patchExisting}=require('./legacy-active-patches.DRAFT.cjs');
const guard='if(u.error||!u.data.user||u.data.user.id!==claims.data.claims.sub)throw new Response("Accès refusé")';
const index='Deno.serve(async req=>{if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });\n const body=await req.json();/* EXISTING PAYLOAD */});';
const meta=(name,rules=RULES,files=[{name:'index.ts',content:index}])=>({slug:name,version:rules[name][0],ezbr_sha256:rules[name][1],verify_jwt:true,import_map:false,entrypoint_path:'/tmp/fixture/index.ts',files});
test('six exact legacy metadata guards before body/provider; LDM caller hold prevents accidental publication',()=>{
 for(const n of Object.keys(RULES)){
  if(n==='ldm-ia')a.throws(()=>patchLegacy(meta(n),guard),/scope unresolved/);
  const m=patchLegacy(meta(n),guard,{allowLdmReview:true}),code=m.files[0].content;
  a.equal(m.verify_jwt,true);a.equal(m.entrypoint_path,'index.ts');a.ok(code.indexOf('await epsGuard(req,"active"')<code.indexOf('await req.json()'));a.match(code,/EXISTING PAYLOAD/);
  a.match(m.files[1].content,/user.app_metadata\?\.eps_restricted_pending/);
 }
 a.throws(()=>patchLegacy({...meta('domaine-ia'),version:99},guard),/metadata drift/);
});
test('already deployed v372 scope refresh only alters shared guard',()=>{
 for(const n of Object.keys(EXISTING)){
  const old=meta(n,EXISTING,[{name:'index.ts',content:index},{name:'eps-access371-guard.ts',content:guard},{name:'other.ts',content:'fixture-only'}]);
  const p=patchExisting(old);a.equal(p.files[0].content,index);a.equal(p.files[2].content,'fixture-only');a.match(p.files[1].content,/app_metadata\?\.eps_restricted_pending/);
 }
 a.throws(()=>freshGuard('missing'),/anchor drift/);
});
