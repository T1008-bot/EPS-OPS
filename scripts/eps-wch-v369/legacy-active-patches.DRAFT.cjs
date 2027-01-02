'use strict';
// Exact prior live metadata; no raw original source, provider keys or user data.
const RULES={
 'domaine-ia':[3,'48c2f551eac55b168415cf76647a7362834d87140e39eb4481fd0a5e7eeae680'],
 'tache-ia':[4,'05799edec242b3cf5370c7859567363b2fd7fb4c790539193fee5a359e62f62b'],
 'ldm-ia':[4,'8d311f5bf11ffa1e2f88ff260605187bb8c8c60304d47c902a6e6fa5b79e13ad'],
 'ia-conditionnement':[3,'1dc1061270beb0939ce98ba9cb7609dd42978d8bd23a9007342e160532e0a833'],
 'occ-ia':[3,'475b35df6daddc068d9979491a440c47f2a9441f3fbf278d210c2c56836559af'],
 'msg-helpdesk':[3,'7ec5fefbeb41a19cabb3db524a2483999e5978ccfc3a7b107b34bd5f43083c89']
};
// Already hardened v372 endpoints; future PMR release updates only common
// guard to consult authoritative fresh app_metadata, no business code change.
const EXISTING={
 'rapport-pdf':[8,'0856441f20989a4cbaded13acd05fb2a4067f9a677beb006e3894e2efcdbc673'],
 'wch-carte':[5,'6a7079289d40f76abf28deabb97b2970b1342932572109636ed681bbb7b26631'],
 'bon-carburant':[4,'6ed99c1dc894a7c503e1397d07943ffc028f69aa3184b0062803682df13295d7'],
 'ia-texte':[16,'dd60a18ac2fb93b6fdcb40e4b4680b6e7f39ae3d089b9b01c80a61cb38e4bfcd']
};
function ensure(meta,rules){const n=meta.slug||meta.name,r=rules[n];if(!r||meta.version!==r[0]||meta.ezbr_sha256!==r[1]||meta.verify_jwt!==true||meta.import_map!==false||!meta.entrypoint_path?.endsWith('index.ts')||meta.files.filter(f=>f.name==='index.ts').length!==1)throw Error('Live metadata drift: re-audit');return n}
function freshGuard(source){
 const a='if(u.error||!u.data.user||u.data.user.id!==claims.data.claims.sub)';
 if(source.split(a).length!==2)throw Error('Guard freshness anchor drift');
 return source.replace(a,()=>a.slice(0,-1)+'||String(u.data.user.app_metadata?.eps_restricted_pending)==="true")');
}
function patchLegacy(meta,oldGuard,{allowLdmReview=false}={}){
 const name=ensure(meta,RULES);
 // No current client/cron/relay caller found. Hold actual publication pending
 // user confirmation of intended access; synthetic preparation only.
 if(name==='ldm-ia'&&!allowLdmReview)throw Error('LDM legacy caller scope unresolved');
 const a='if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });';
 let s=meta.files.find(f=>f.name==='index.ts').content;
 if(s.split(a).length!==2)throw Error('OPTIONS anchor drift');
 s='import { epsGuard } from "./eps-pmr-active-guard.ts";\n'+s.replace(a,()=>a+'\n  const gate=await epsGuard(req,"active",CORS); if(gate instanceof Response) return gate;');
 return {name,entrypoint_path:'index.ts',verify_jwt:true,files:[...meta.files.map(f=>f.name==='index.ts'?{name:f.name,content:s}:f),{name:'eps-pmr-active-guard.ts',content:freshGuard(oldGuard)}]};
}
function patchExisting(meta){
 const name=ensure(meta,EXISTING),g=meta.files.filter(f=>f.name==='eps-access371-guard.ts');if(g.length!==1)throw Error('Shared guard missing');
 return {name,entrypoint_path:'index.ts',verify_jwt:true,files:meta.files.map(f=>f.name===g[0].name?{name:f.name,content:freshGuard(f.content)}:f)};
}
module.exports={RULES,EXISTING,freshGuard,patchLegacy,patchExisting};
