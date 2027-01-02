'use strict';
const fs=require('node:fs'),path=require('node:path');
const helper=`
let epsAccess371State=null;
function epsAccess371Ready(){return !!epsAccess371State&&epsAccess371State.uid===UID&&ME?.id===UID&&!VUE}
function epsAccessFinance371(){return epsAccess371Ready()&&epsAccess371State.accounting===true}
function epsAccessStores371(){return epsAccess371Ready()&&epsAccess371State.storesFull===true}
function epsAccessPmr371(){return epsAccess371Ready()&&epsAccess371State.pmr===true}
function epsAccessNav371(){
 const base=[...(ACC[ME?.role]||[])], s=epsAccess371Ready()?epsAccess371State:{};
 const drop=new Set();
 if(!s.accounting)drop.add('compta');
 if(!s.planningGlobal&&!s.planningService)drop.add('pres');
 if(!s.storesFull)for(const k of ['mag','mags','magc','maga'])drop.add(k);
 const out=base.filter(k=>!drop.has(k));
 if(s.accounting&&!out.includes('compta'))out.push('compta');
 if((s.planningGlobal||s.planningService)&&!out.includes('pres'))out.push('pres');
 if(s.storesFull)for(const k of ['mag','magb','mags','magc','maga'])if(!out.includes(k))out.push(k);
 return out;
}
function epsNeedNoticeTarget371(n,hasRoute){
 if(n?.lien!=='mag'||!/^(?:EB-|[0-9]+$)/i.test(String(n.ref||'')))return null;
 if(hasRoute('mag'))return 'mag';
 return hasRoute('magb')?'magb':null;
}
async function epsAccessLoad371(){
 const uid=UID;epsAccess371State=null;
 try{const r=await sb.rpc('eps_access_matrix371');if(r.error||UID!==uid||ME?.id!==uid||!r.data)throw Error('Accès indisponible');
  epsAccess371State={uid,...r.data};
 }catch{epsAccess371State={uid,accounting:false,planningGlobal:false,planningService:null,storesFull:false,pmr:false};}
 if(!epsAccessFinance371()){try{localStorage.removeItem('vc_compta_'+uid);delete VC.compta}catch{}}
}
`;
function one(s,anchor,repl,label){const x=s.indexOf(anchor);if(x<0||s.indexOf(anchor,x+anchor.length)>=0)throw Error('Access371 anchor drift: '+label);return s.slice(0,x)+repl+s.slice(x+anchor.length)}
function transform(n,s){
 s=s.replaceAll('ACC[ME.role]','epsAccessNav371()');
 s=s.replaceAll('PAIER.includes(ME.role)','epsAccessFinance371()');
 for(const q of ['"',"'"]){for(const table of ['conges','commandes']){
  const a='sb.from('+q+table+q+').select('+q+'*'+q+')';
  const b='sb.from('+q+'eps_'+table+'_read371'+q+').select('+q+'*'+q+')';
  s=s.replaceAll(a,b);
 }}
 if(n.endsWith('-1.js')){
  s=one(s,'seeStock = DOT_REC.includes(ME.role) && !MAN','seeStock = epsAccessStores371() && DOT_REC.includes(ME.role) && !MAN','warehouse overview');
  s=one(s,'${btn("wchopen","Wheelchairs")}','${epsAccessPmr371()?btn("wchopen","Wheelchairs"):""}','flight action');
  s=one(s,'report("vol_wc","wheelchairs","Rapport Wheelchairs","M",10,"wchopen");','if(epsAccessPmr371())report("vol_wc","wheelchairs","Rapport Wheelchairs","M",10,"wchopen");','flight task');
  s+='\n'+helper;
 }
 if(n.endsWith('-2.js')){
  s=one(s,'if(L==="mag"&&ok&&/^(?:EB-|[0-9]+$)/i.test(r)){\n   if(!await page(L))return no();return modal(besoinOuvrir(r));\n }','const needTarget371=epsNeedNoticeTarget371(n,ntRouteOk);\n if(needTarget371){\n   if(!await page(needTarget371))return no();return modal(besoinOuvrir(r));\n }','exact need notification to permitted request route');
  s=one(s,'async function supplyOpen366(mid,orderId=null){','async function supplyOpen366(mid,orderId=null){ if(!epsAccessStores371())return toast("Entrée générale réservée. Utilisez la réception de la tâche attribuée.");','supplier receipt general stock');
  s=one(s,'async function wchOuvrir(vid,partenaire) {','async function wchOuvrir(vid,partenaire) { if(!epsAccessPmr371())return toast("Accès Wheelchairs non autorisé.");','WCH editor');
  s=one(s,'async function mvSaisir(mid, sens) {','async function mvSaisir(mid, sens) { if(!epsAccessStores371())return toast("Mouvement général réservé. Utilisez la tâche attribuée.");','general warehouse movements');
  s=one(s,'const [{ data: st }, { data: sv }] = await Promise.all([sb.rpc("eps_instant_stock",{p_mid:+mid}), sb.from("stock_verifs").select("article_id").eq("magasin_id", mid).eq("resolu", false)]), SK = st?.stock||{}, VF = new Set((sv || []).map(x => x.article_id));','const {data:st}=await sb.rpc("eps_stock_task371",{p_mid:+mid,p_tache:tache||null}), SK=st?.stock||{}, VF=new Set(st?.verifs||[]);','task specific inventory read');
 }
 if(n.endsWith('-3.js')){
  s=one(s,'async function shell() {','async function shell() { await epsAccessLoad371();','fresh access before shell');
  s=one(s,"const cpRead339=()=>['direction','responsable_ops','coordinateur_ops','responsable_comptabilite','approvisionnement'].includes(ME?.role);","const cpRead339=()=>epsAccessFinance371();",'payroll read');
  s=one(s,'if (k == "paie") return ["direction", "responsable_ops", "responsable_rh", "responsable_comptabilite"].includes(r) || (r == "coordinateur_ops" && /ressources humaines/i.test(ME.poste || ""));','if (k == "paie") return epsAccessFinance371() && (["direction", "responsable_ops", "responsable_rh", "responsable_comptabilite"].includes(r) || (r == "coordinateur_ops" && /ressources humaines/i.test(ME.poste || "")));','archive payroll');
  s=one(s,'paiement.disabled=montant.disabled=!!mois;','paiement.disabled=montant.disabled=!!mois;if(!epsAccessFinance371()){montant.value="";montant.disabled=true;montant.parentElement.hidden=true;$("#cgmx").textContent="";}','leave mask');
  s=one(s,'if(auto349 || regleConges349())return; if (sal == null','if(!epsAccessFinance371() || auto349 || regleConges349())return; if (sal == null','leave no unauthorized salary');
  s=one(s,'montant: moisAvance349(d,$("#cgt").value) || $("#cgm").value === "" ? null : +$("#cgm").value','montant: !epsAccessFinance371() || moisAvance349(d,$("#cgt").value) || $("#cgm").value === "" ? null : +$("#cgm").value','leave nonfinancial write');
 }
 new Function(s);
 return s;
}
function apply(dir){for(const n of ['eps-app-v266-1.js','eps-app-v266-2.js','eps-app-v266-3.js','eps-app-v266-4.js']){const f=path.join(dir,n),src=fs.readFileSync(f,'utf8'),out=transform(n,src);if(src!==out)fs.writeFileSync(f,out)}}
module.exports={helper,transform,apply};
if(require.main===module)apply(process.argv[2]||'dist');
