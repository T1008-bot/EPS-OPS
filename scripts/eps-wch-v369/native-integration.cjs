'use strict';
// Review-only generated native shell. Does not change existing root files, main
// or deployment. Exact anchors fail closed if the newest source has drifted.
const fs=require('node:fs'),path=require('node:path'),{build}=require('./build-ui.cjs');
function patchNative(index,sw){
 const once=(str,from,to)=>{if(str.split(from).length!==2)throw Error('Native integration anchor missing/ambiguous: '+from.slice(0,80));return str.replace(from,()=>to)};
 const old='  if (!session) return pageLogin();';
 index=once(index,old,old+'\n  if(pmrSessionRoute(session)){location.replace("/pmr.html"+location.search);return;}');
 const adapter=fs.readFileSync(path.join(__dirname,'supervisor-ui.cjs'),'utf8').replace('module.exports={renderDaily,missing,mountDaily};','');
 const hook='\nstart();\n';
 const wrapper='\n'+adapter+'\n'+`
// Cosmetic routing only: API authorization always performed on server.
function pmrSessionRoute(session){try{const token=session.access_token.split(".")[1],claims=JSON.parse(atob(token.replace(/-/g,"+").replace(/_/g,"/")));return claims.role==="wch_referent"||String(claims.app_metadata?.eps_restricted_pending)==="true"}catch{return false}}
async function pmrReviewAccess(){try{const {data,error}=await sb.schema("pmr_supervisor_api").rpc("pmr369_review_access");return !error&&data===true}catch{return false}}
function pmrPreviousDay(){return new Date(Date.now()-32*3600000).toISOString().slice(0,10)}
async function pmrReviewOpen(day){if(!await pmrReviewAccess())return toast("Accès PMR non autorisé");mdOpen('<h2>Assistance PMR · synthèse</h2><div id="pmrReviewMount">Chargement…</div>');try{await mountDaily(document.getElementById("pmrReviewMount"),sb,day||pmrPreviousDay())}catch(e){const x=document.getElementById("pmrReviewMount");if(x)x.textContent=e.message}}
ACT.pmrReview=()=>pmrReviewOpen();
const pmrLegacyRap=V.rap;
V.rap=async function(){let body=await pmrLegacyRap.apply(this,arguments);if(await pmrReviewAccess())body='<div class="card"><button type="button" class="btn" data-a="pmrReview">Synthèse assistance PMR</button></div>'+body;return body};
`;
 index=once(index,hook,wrapper+hook);
 const first='  try { if (/^msg:/i.test(r) && L != "msg") return msgRefOuvrir(r);';
 index=once(index,first,'  try { if(L==="pmr_supervisor"){const m=r.match(/^pmr:daily:(\\d{4}-\\d{2}-\\d{2}):[1-3]$/);if(m)return pmrReviewOpen(m[1]);return;}\n    if (/^msg:/i.test(r) && L != "msg") return msgRefOuvrir(r);');
 // Only show the category option to roles already entitled to the review,
 // native per-category opt-out remains authoritative. Server also checks it.
 index=once(index,'NT_CAT.map(([k, l]) =>','(await pmrReviewAccess()?[...NT_CAT,["compte_rendu","Comptes rendus"]]:NT_CAT).map(([k, l]) =>');
 sw=once(sw,'["/","/index.html"].includes(loc.pathname)','["/","/index.html","/pmr.html"].includes(loc.pathname)');
 return {index,sw,pmr:build()};
}
function writeCandidate(source,output){if(path.resolve(source)===path.resolve(output))throw Error('Never write into source app');const x=patchNative(fs.readFileSync(path.join(source,'index.html'),'utf8'),fs.readFileSync(path.join(source,'sw.js'),'utf8'));fs.mkdirSync(output,{recursive:true});for(const [name,body] of [['index.html',x.index],['sw.js',x.sw],['pmr.html',x.pmr]])fs.writeFileSync(path.join(output,name),body)}
if(require.main===module)writeCandidate(process.argv[2],process.argv[3]);
module.exports={patchNative,writeCandidate};
