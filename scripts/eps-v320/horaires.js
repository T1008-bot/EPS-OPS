// Les heures de piste et les heures au poste sont indépendantes.
function bloc319(v){
 const base=Date.parse(v.heure_prevue);
 for(const x of [v.heure_bloc_eps,v.fr24_reperes?.bloc]){
  const heure=volHeureConnue(x),instant=volInstant(x,base);
  if(!heure||!Number.isFinite(instant)||instant>Date.now()+60000)continue;
  return {heure,instant,label:v.sens==="A"?"On Block":"Off Block"};
 }
 return null;
}
function indicateur320(v,a){
 const reel=volHeureConnue(volMesure(v))||volHeureConnue(a?.heure_reelle);
 const b=bloc319(v);
 if(reel)return [(v.sens==="A"?"ATA":"ATD"),reel];
 if(b)return [b.label,b.heure];
 return ["réelle",null];
}
// Les rapports terminés peuvent être enregistrés par une autre équipe sans événement radar.
let veille320=null, attente320=false;
function memoriser320(vols){
 veille320={uid:UID,jour:VD,refs:new Map(vols.map(v=>[v.id,etat320(v)]))};
}
function etat320(v){
 return JSON.stringify([v.heure_bloc_eps,v.heure_reelle,v.heure_estimee,v.phase,v.statut,v.fr24_reperes?.bloc]);
}
function visible320(m){
 return ME&&NAV==="vols"&&VM==="prog"&&!document.hidden&&navigator.onLine!==false&&
 m===veille320&&m?.uid===UID&&m?.jour===VD&&m?.refs.size;
}
async function verifier320(){
 const m=veille320;
 if(attente320||!visible320(m))return;
 attente320=true;
 try{
  const {data,error}=await sb.from("vols_horaires_319")
   .select("id,heure_bloc_eps,heure_reelle,heure_estimee,phase,statut,fr24_reperes")
   .in("id",[...m.refs.keys()]);
  if(error||!data||!visible320(m))return;
  if(data.some(v=>m.refs.get(v.id)!==etat320(v)))faRefresh317();
 }catch{/* conserver la fiche en cas de perte de connexion */}
 finally{attente320=false}
}
setInterval(verifier320,60000);

