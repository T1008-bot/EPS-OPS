'use strict';
// Native page adapter candidate. Requires existing authenticated client and
// server-verified pmr_supervisor_api; caller must never pass role as authority.
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateRegex=/^\d{4}-\d{2}-\d{2}$/;
const missing=f=>[...(f.position===false?['Position']:[]),...(f.zone===false?['Zone départ']:[]),...(f.boardingMissing===true?['Carte d’embarquement']:[])];
const fmtCount=v=>Number.isInteger(v)?String(v):'Non renseigné';
const fmtTime=v=>v&&Number.isFinite(Date.parse(v))?new Date(v).toISOString().slice(11,16):'—';
function renderDaily(x){
 if(!x||!dateRegex.test(x.day)||!Array.isArray(x.flights))throw Error('Réponse superviseur invalide');
 const fs=x.flights, misses=fs.filter(f=>missing(f).length), documented=fs.filter(f=>f.internalStatus!=='non_documente');
 const reports=fs.map(f=>{
  const mr=missing(f), status=({finalise_interne:'Finalisé interne',brouillon:'Brouillon',prepare:'Préparation',non_documente:'Non documenté'})[f.internalStatus]||'Inconnu';
  const native=Array.isArray(f.native)?f.native.map(n=>esc(n.ref||'Référence non renseignée')+' · '+esc(n.status||'Statut non renseigné')).join('<br>'):'';
  const counts=Array.isArray(f.actual)&&f.actual.length===3?f.actual.map((n,i)=>['WCHR','WCHS','WCHC'][i]+': '+fmtCount(n)).join(' · '):'Non renseigné';
  return '<article class="card pmr-review-flight"><h3>'+esc(f.numero)+' · '+(f.sens==='A'?'Arrivée':'Départ')+' · '+fmtTime(f.scheduled)+'</h3><p>'+esc(status)+'</p><p>'+esc(counts)+'</p><p>Agents prévus : '+fmtCount(f.agentsPlanned)+' · Réels : '+fmtCount(f.agentsActual)+'</p><p>Justificatifs manquants confirmés : '+(mr.length?esc(mr.join(', ')):'Aucun signalé (non vérifié si données absentes)')+'</p><p>Cartes d’embarquement : '+fmtCount(f.boardingCount)+'</p><p>Rapport natif EPS : '+(native||'Non retrouvé dans les sources disponibles')+'</p><p>Archive Jotform historique : '+(f.historicArchive?.linkedCount?esc(f.historicArchive.linkedCount)+' liée(s), import EPS confirmé':'Non retrouvée liée')+' (pas une preuve de transmission PS Ops).</p>'+ (f.reportRef?'<p>Référence interne : '+esc(f.reportRef)+'</p><p>Prises de connaissance : '+fmtCount(f.receiptCount)+'</p>'+ (f.myReceipt?'<strong>Consultation confirmée</strong>':!x.canReceipt?'':'<button type="button" data-pmr-receipt="'+esc(f.id)+'" data-ref="'+esc(f.reportRef)+'">Confirmer la prise de connaissance</button>'):'')+(x.canReceipt&&Array.isArray(f.proofs)&&f.proofs.length?'<p>Justificatifs privés</p>'+f.proofs.map(y=>'<button type="button" data-pmr-proof="'+esc(y.id)+'" data-vol="'+esc(f.id)+'">'+esc(y.title||'Justificatif')+'</button>').join(''):'')+'</article>';
 });
 return '<section class="pmr-supervisor"><h2>Assistance PMR · synthèse de la vacation</h2><p>Équipe '+esc(x.team)+' · '+esc(x.day)+' · 08:00–08:00 UTC</p><label for="pmrReviewDay">Vacation</label><input id="pmrReviewDay" type="date" value="'+esc(x.day)+'"><button type="button" data-pmr-review-load>Consulter</button><p>'+documented.length+' mouvement(s) avec données internes, '+misses.length+' avec justificatifs manquants confirmés.</p><p>Les mouvements non documentés ne sont pas comptés comme des manquements confirmés.</p><p>Transmission Jotform : non vérifiée. Prise de connaissance interne distincte de la validation officielle.</p><div role="status" data-pmr-review-status></div>'+reports.join('')+'</section>';
}
async function mountDaily(container,client,initialDay){
 if(!dateRegex.test(initialDay))throw Error('Vacation invalide');
 const db=client.schema('pmr_supervisor_api');let day=initialDay,busy=false;
 const rpc=async(name,args)=>{const r=await db.rpc(name,args);if(r.error)throw Error('Accès ou enregistrement non confirmé');return r.data};
 async function load(next){if(!dateRegex.test(next))throw Error('Vacation invalide');const x=await rpc('pmr369_daily_review',{p_day:next});container.innerHTML=renderDaily(x);day=next}
 async function act(e){const b=e.target.closest('button');if(!b||busy)return;
  if(!b.hasAttribute('data-pmr-review-load')&&!b.hasAttribute('data-pmr-receipt')&&!b.hasAttribute('data-pmr-proof'))return;
  busy=true;b.disabled=true;try{if(b.hasAttribute('data-pmr-review-load'))await load(container.querySelector('#pmrReviewDay').value);else if(b.hasAttribute('data-pmr-proof')){const r=await client.functions.invoke('pmr-proof',{body:{action:'get',day,vol:b.dataset.vol,photo:b.dataset.pmrProof}});if(r.error||!['image/jpeg','image/png','image/webp'].includes(r.data?.mime))throw Error('Justificatif indisponible');const blob=new Blob([Uint8Array.from(atob(r.data.base64),c=>c.charCodeAt(0))],{type:r.data.mime}),url=URL.createObjectURL(blob),d=document.createElement('dialog'),img=document.createElement('img'),close=document.createElement('button');img.src=url;img.alt='Justificatif privé';img.style.cssText='max-width:100%;max-height:72vh';close.textContent='Fermer';close.onclick=()=>d.close();d.append(img,close);document.body.append(d);d.onclose=()=>{URL.revokeObjectURL(url);d.remove()};d.showModal()}else{await rpc('pmr369_review_receipt',{p_day:day,p_vol:b.dataset.pmrReceipt,p_ref:b.dataset.ref});await load(day)}}catch(e){const s=container.querySelector('[data-pmr-review-status]');if(s)s.textContent=e.message}finally{busy=false;b.disabled=false}}
 await load(day);container.addEventListener('click',act);return ()=>container.removeEventListener('click',act);
}
module.exports={renderDaily,missing,mountDaily};
