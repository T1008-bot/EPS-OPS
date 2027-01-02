'use strict';
// Exact audited deployed versions; never commit provider source or credentials.
// Run applyEdge in memory on a fresh get_edge_function result.
const RULES={
 'rapport-pdf':[7,'3bff3b002c74aeca9cb31700190f8fe81eaef0bfb96f2503d556b168061a3bf1',true],
 'wch-carte':[4,'f83257239092589d0ad1dce8a46409ae5743baca27fcfee3028c11017c2c53c3',true],
 'bon-carburant':[3,'ea6ed6459c89de15426395052078d14b536e920f756150fdd46833c7a3c4de94',true],
 'rapport-financier':[5,'9e5b3141340cc06249d0e3063bce73839fc1679c7550f6073b7feee24d16290a',false],
 'ia-texte':[15,'4fcfd9cf77560722e61b3efb2dd74d25fdbef31fd4a785bf3588e0d78e7b4d66',true],
};
const opts='  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });';
const g=(scope,sid='')=>'const gate=await epsGuard(req,"'+scope+'",CORS'+sid+'); if(gate instanceof Response) return gate;';
function once(s,a,b){if(s.split(a).length!==2)throw Error('Exact anchor mismatch');return s.replace(a,b)}
function applyEdge(meta,guard){
 const name=meta.slug||meta.name,r=RULES[name];
 if(!r||meta.version!==r[0]||meta.ezbr_sha256!==r[1]||meta.verify_jwt!==r[2]||meta.files.filter(f=>f.name==='index.ts').length!==1)throw Error('Live version mismatch; re-audit first');
 if(!(meta.entrypoint_path==='index.ts'||meta.entrypoint_path?.endsWith('/index.ts'))||meta.import_map!==false)throw Error('Entrypoint/import map drift');
 let s=meta.files.find(f=>f.name==='index.ts').content;
 if(name==='rapport-pdf'){
  const a='    const key = Deno.env.get("JOTFORM_API_KEY")!, sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);';
  const b='    const urls = [';
  if(s.split(a).length!==2||s.split(b).length!==2||s.indexOf(a)>s.indexOf(b))throw Error('PDF anchors changed');
  s=s.slice(0,s.indexOf(a))+'    '+g('report',',sid')+'\n    const key = Deno.env.get("JOTFORM_API_KEY")!; const f=gate.formId!;\n'+s.slice(s.indexOf(b));
 }else if(name==='rapport-financier'){
  let a='    if (req.headers.get("x-rf-token") !== TOKEN) {';
  s=once(s,a,a+'\n      '+g('accounting'));
  a='    if (body.notifier !== false) await sb.rpc("notifier", { p_roles: ["responsable_ops", "direction", "coordinateur_ops"], p_users: null, p_cat: "compte_rendu", p_titre: "💰 " + titre, p_corps: resume.slice(0, 900), p_lien: "prof", p_ref: "rf:" + rf.id, p_sauf: null });';
  s=once(s,a,'    let notification="not_requested";\n    if(body.notifier!==false){const recipients=await sb.rpc("eps_finance_recipients371"); if(recipients.error||!Array.isArray(recipients.data)) notification="unavailable"; else if(recipients.data.length===0) notification="no_recipient"; else { const n=await sb.rpc("notifier",{p_roles:null,p_users:recipients.data,p_cat:"compte_rendu",p_titre:"💰 "+titre,p_corps:resume.slice(0,900),p_lien:"prof",p_ref:"rf:"+rf.id,p_sauf:null}); notification=n.error?"unavailable":"requested"; }}');
  s=once(s,'return J({ ok: true, id: rf.id, titre });','return J({ ok: true, id: rf.id, titre, notification });');
 }else{
  const scope={'wch-carte':'pmr','bon-carburant':'accounting','ia-texte':'active'}[name];
  s=once(s,opts,opts+'\n  '+g(scope));
 }
 s='import { epsGuard } from "./eps-access371-guard.ts";\n'+s;
 return {name,entrypoint_path:"index.ts",verify_jwt:meta.verify_jwt,files:[...meta.files.map(f=>f.name==='index.ts'?{name:f.name,content:s}:f),{name:'eps-access371-guard.ts',content:guard}]};
}
// Verify a fresh POST-release source matches our exact candidate before
// returning private original bundle. Never redeploy a concurrent edit.
function restoreEdge(original,current,guard){
 const desired=applyEdge(original,guard),name=original.slug||original.name;
 if((current.slug||current.name)!==name||current.version!==original.version+1||current.verify_jwt!==original.verify_jwt||current.import_map!==false||!(current.entrypoint_path==='index.ts'||current.entrypoint_path?.endsWith('/index.ts')))throw Error('Edge rollback metadata drift');
 const sorted=f=>JSON.stringify(f.map(x=>({name:x.name,content:x.content})).sort((a,b)=>a.name.localeCompare(b.name)));
 if(sorted(current.files)!==sorted(desired.files))throw Error('Edge rollback source drift');
 return {name,entrypoint_path:'index.ts',verify_jwt:original.verify_jwt,files:original.files.map(x=>({name:x.name,content:x.content}))};
}
module.exports={RULES,applyEdge,restoreEdge};
