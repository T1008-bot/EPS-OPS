// Le jour de service d'une allocation peut précéder celui du relevé après minuit.
const faCode317=n=>nvol(vAlias(n));
function volAllocation(v,l){
 if(!v||!Array.isArray(l))return null;
 const num=faCode317(v.numero),ref=Date.parse(v.heure_prevue);
 if(!num||!Number.isFinite(ref))return null;
 let best=null,rank=Infinity;
 for(const x of l){
   if(x.sens!==v.sens||faCode317(x.numero_brut||x.numero)!==num)continue;
   const raw=String(x.heure_prevue||'').trim(),match=raw.match(/^([01]?\d|2[0-3]):([0-5]\d)$/);
   const plan=match?Date.parse(x.jour+'T'+match[1].padStart(2,'0')+':'+match[2]+':00Z'):NaN;
   const delta=Math.abs(plan-ref);
   if(Number.isFinite(delta)?delta>6*H:x.jour!==ymd(v.heure_prevue))continue;
   const score=(v.id&&x.vol_id===v.id?0:10*H)+(Number.isFinite(delta)?delta:7*H);
   if(score<rank||(score===rank&&String(x.importe_le||'')>String(best?.importe_le||''))){best=x;rank=score}
 }
 return best;
}
function faLire317(v){
 const t=Date.parse(v.heure_prevue);
 const q=sb.from('allocation_vol').select('*');
 if(!Number.isFinite(t))return q.eq('vol_id',v.id);
 return q.or('vol_id.eq.'+v.id+',and(jour.gte.'+ymd(t-864e5)+',jour.lte.'+ymd(t+864e5)+')');
}
function programme317(vs,al,d,f){
 const instant=v=>new Date(volMesure(v)||v.heure_estimee||v.heure_prevue);
 const mesures=vs.filter(v=>v.source!=='prevision');
 return vs.filter(v=>{
   const t=instant(v);
   if(t<d||t>=f||!Number.isFinite(+t))return false;
   if(v.source!=='prevision')return true;
   const a=volAllocation(v,al);
   return !mesures.some(r=>r.sens===v.sens&&faCode317(r.numero)===faCode317(v.numero)&&
     ((a&&a.vol_id===r.id)||Math.abs(Date.parse(r.heure_prevue)-Date.parse(v.heure_prevue))<=6*H));
 }).sort((a,b)=>instant(a)-instant(b));
}
let faTimer317=null, faGeneration317=0;
function faRefresh317(){
 VRD=null;delete VC.vols;
 volActualiserVue();
 clearTimeout(faTimer317);
 const g=++faGeneration317;
 faTimer317=setTimeout(async()=>{
  if(!ME||document.hidden||navigator.onLine===false)return;
  const cards=[...document.querySelectorAll('#md.on [data-fa317]')];
  if(!cards.length)return;
  try{
   const {data:vs,error}=await sb.from('vols').select('*').in('id',cards.map(c=>c.dataset.fa317));
   if(error||g!==faGeneration317)return;
   await Promise.all(cards.map(async card=>{
     const v=vs?.find(r=>r.id===card.dataset.fa317);if(!v)return;
     const result=await faLire317(v);
     if(!card.isConnected||!card.closest('#md.on')||g!==faGeneration317)return;
     if(result.error){
       if(!card.querySelector('.faErr317'))card.insertAdjacentHTML('beforeend','<div class="al faErr317">Actualisation des affectations impossible. Vérifiez la connexion.</div>');
       return;
     }
     const a=volAllocation(v,result.data);
     card.outerHTML=faCarte317(v,a,null);
   }));
  }catch{if(g===faGeneration317)toast('Lecture des affectations interrompue.')}
 },550);
}
