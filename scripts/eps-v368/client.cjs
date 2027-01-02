'use strict';
// Browser adapter pure data merge; no authority supplied by browser.
// All operational authority derives from server bootstrap and versioned RPCs.
function hydrate(x){
 if(!x||!x.profile||!Array.isArray(x.flights))throw Error('Réponse PMR invalide');
 const dt=s=>s?new Date(s).toISOString().slice(11,16):'';
 const zz=x.shift?.state||{}, S={flights:[],tasks:[],chairs:{total:'',ready:'',hs:'',repair:'',cabin:'',distribution:Array(7).fill(''),cabinLoc:'Porte 1',note:'',validated:false},reports:[],alerts:[],handover:false,key:{received:false,time:null,note:''},drafts:{},evidence:{},zones:{},profile:x.profile,day:x.day,team:x.team,shiftRevision:x.shift?.revision??0,readOnly:!!x.readOnly};
 if(zz.inventory)S.chairs={...zz.inventory,validated:true,time:zz.inventory.at};
 if(zz.key)S.key={received:true,time:zz.key.at,note:zz.key.note||''};
 if(zz.handover){S.handover=true;S.handoffNote=zz.handover.note||''}
 for(const r of x.flights){
  const q=r.state||{},p=q.plan||{},z=q.position||{},f=q.final||{},d=q.draft||null,zone=q.zone||null;
  const v={...r,time:dt(r.scheduled),stand:r.stand||'—',gate:r.gate||'',req:r.request??null,agents:p.agents??null,pointMode:p.pointMode,point:p.point,positionAt:z.at,positionMissing:z.missingProof,boardingMissing:f.boardingMissing??null,boardingCount:f.boardingCount??null,checkinDesk:z.checkinDesk,ops:q.timing||{},actual:f.counts??null,agentsActual:f.agentsActual??null,obs:f.obs,block:f.block,start:f.start,end:f.end,completedAt:f.at,ref:f.ref||r.ref,past:!!r.actualTime||['arrive','depart','atterri','decolle','termine','annule'].includes(String(r.status||'').toLowerCase()),status:f.at?'Rapport finalisé':z.at?'En position':p.at?'Planifié':r.request===null?'PSM attendu':'À anticiper'};
  S.flights.push(v);if(d&&!v.actual)S.drafts[r.id]={...d,updated:d.at,counts:d.counts||['','','']};if(v.actual)S.reports.push(r.id);
  if(zone)S.zones[r.id]={...zone,confirmed:true,time:zone.at};
  for(const ph of r.photos||[]){const k=ph.kind+':'+r.id;(S.evidence[k]||=[]).push({id:ph.id,name:ph.title,added:ph.at,source:'serveur'})}
 }
 S.tasks=[{id:8,title:'Réceptionner la clé du magasin PMR',desc:'Prise de shift · dès 08:00',done:S.key.received,action:'key'},{id:1,title:'Vérifier la situation des fauteuils',desc:'Relève · avant la première opération',done:S.chairs.validated,action:'chairs'},...S.flights.flatMap(f=>[{id:'p'+f.id,title:'Préparer l’assistance '+f.num,desc:(f.dir==='A'?'Arrivée':'Départ')+' · '+f.time,done:!!f.positionAt||!!f.actual,action:'flight:'+f.id},...(f.dir==='D'?[{id:'z'+f.id,title:'Préparer la zone d’embarquement '+f.num,desc:'Départ · '+f.time,done:!!S.zones[f.id]?.confirmed,action:'zone:'+f.id}]:[])]),{id:4,title:'Transmettre les rapports au superviseur',desc:'Après chaque opération · à suivre',done:S.flights.length>0&&S.flights.every(f=>f.actual),action:'reports'},{id:5,title:'Relève PMR : actions en cours',desc:'08:00 · équipe entrante',done:S.handover,action:'handover'}];
 return S;
}
function delta(before,after){
 const a=[];
 if(!before.key.received&&after.key.received)a.push({kind:'shift',action:'key',data:{note:after.key.note||''}});
 if(after.chairs.validated&&JSON.stringify(before.chairs)!==JSON.stringify(after.chairs)){const {total,ready,hs,repair,cabin,distribution,cabinLoc,note}=after.chairs;a.push({kind:'shift',action:'inventory',data:{total,ready,hs,repair,cabin,distribution,cabinLoc,note}})}
 if(!before.handover&&after.handover)a.push({kind:'shift',action:'handover',data:{note:after.handoffNote||''}});
 for(const f of after.flights){const b=before.flights.find(x=>x.id===f.id);if(!b)continue;
  if(b.agents!==f.agents||b.point!==f.point||b.pointMode!==f.pointMode){a.push({kind:'flight',id:f.id,action:'plan',data:{agents:f.agents,point:f.point,pointMode:f.pointMode}})}
  if(!b.positionAt&&f.positionAt)a.push({kind:'flight',id:f.id,action:'position',data:{checkinDesk:f.checkinDesk||'',withoutProof:!!f.positionMissing}});
  const z=after.zones[f.id],bz=before.zones[f.id];if(z?.confirmed&&JSON.stringify(z)!==JSON.stringify(bz)){a.push({kind:'flight',id:f.id,action:'zone',data:{gate:z.gate,note:z.note||'',withoutProof:!after.evidence['zone:'+f.id]?.length}})}
  if(JSON.stringify(b.ops)!==JSON.stringify(f.ops))a.push({kind:'flight',id:f.id,action:'timing',data:f.ops||{}});
  const d=after.drafts[f.id],bd=before.drafts[f.id],report=d=>({counts:d.counts,agentsActual:d.agentsActual,obs:d.obs||'',block:d.block||'',start:d.start||'',end:d.end||''});
  if(!b.actual&&f.actual){a.push({kind:'flight',id:f.id,action:'final',data:report({...f,counts:f.actual})})}
  else if(d&&JSON.stringify(d)!==JSON.stringify(bd)){a.push({kind:'flight',id:f.id,action:'draft',data:report(d)})}
 }
 return a;
}
module.exports={hydrate,delta};
