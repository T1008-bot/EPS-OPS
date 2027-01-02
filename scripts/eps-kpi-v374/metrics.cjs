'use strict';
// Operational statistics: explicit actual movements, no guessed counts or private fields.
function opsKpi({flights=[],messages=[],reports=[],wheelchairs=[],presence=[],absences=[],delays=[],expectedTeams=[],start,end,now=end,errors={}}){
 const ms=x=>Date.parse(x||''); const num=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0?x:null;
 const normalize=x=>String(x||'').toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/^([A-Z0-9]{2})0+(?=\d)/,'$1').replace(/^SIV(\d+)$/,'D0$1');
 const a=ms(start),b=Math.min(ms(end),ms(now)), key=f=>normalize(f.numero)+'|'+f.sens;
 const actual=flights.filter(f=>f.id&&['A','D'].includes(f.sens)&&f.statut!=='annule'&&Number.isFinite(ms(f.heure_reelle))&&ms(f.heure_reelle)>=a-30*60000&&ms(f.heure_reelle)<Math.min(ms(end)+30*60000,ms(now)));
 const used=new Set(), groups=[], quality={duplicates:0,routeConflicts:0,ambiguous:0,orphanReports:0,invalidDelays:0,correctedLdm:messages.filter(m=>m.type==='LDM'&&m.pair_corrected).length,flaggedLdm:messages.filter(m=>m.type==='LDM'&&m.pair_to_review).length};
 for(const f of actual){if(used.has(f.id))continue; const pairs=actual.filter(g=>g.id!==f.id&&!used.has(g.id)&&key(g)===key(f)&&['fr24','prevision'].includes(g.source)&&['fr24','prevision'].includes(f.source)&&g.source!==f.source&&Math.abs(ms(f.heure_reelle)-ms(g.heure_reelle))<=30*60000);
   if(pairs.length===1){const p=pairs[0], reverse=actual.filter(g=>g.id!==p.id&&!used.has(g.id)&&key(g)===key(p)&&g.source===f.source&&Math.abs(ms(p.heure_reelle)-ms(g.heure_reelle))<=30*60000);if(reverse.length===1){const primary=f.source==='fr24'?f:p;groups.push({f:primary,ids:[f.id,p.id]});used.add(f.id);used.add(p.id);quality.duplicates++;if(f.provenance_destination&&p.provenance_destination&&f.provenance_destination!==p.provenance_destination)quality.routeConflicts++;continue;}}
   if(pairs.length)quality.ambiguous++; groups.push({f,ids:[f.id]});used.add(f.id);
 }
 const relevant=groups.filter(g=>ms(g.f.heure_reelle)>=a&&ms(g.f.heure_reelle)<b);
 const isCargo=f=>/^(D0|WT)/.test(normalize(f.numero))||['SET','SIV','SWT','DHK','DHX','BCS','FDX','UPS'].includes(f.compagnie);
 const metric=(rows,k)=>{const l=rows.filter(r=>r[k]!==null);return{value:l.length?l.reduce((s,r)=>s+r[k],0):null,covered:l.length,total:rows.length};};
 const latest=(gs,type)=>{const m=new Map();messages.filter(q=>gs.ids.includes(q.vol_id)&&q.type===type&&q.aucun!==true&&q.scope_ok!==false&&(gs.f.sens!=='D'||!q.station||q.station==='NKC')).sort((x,y)=>ms(x.recu_le)-ms(y.recu_le)).forEach(q=>m.set(String(q.part||'1'),q));return [...m.values()];};
 const parts=(l,k)=>l.length&&l.every(q=>num(q[k])!==null)?l.reduce((s,q)=>s+q[k],0):null;
 const reportBy=new Map(); // One validated report per movement, most recent valid report wins.
 const dateOnly=x=>String(x||'').slice(0,10);const readCount=x=>{if(typeof x==='number')return Number.isInteger(x)&&x>=0?x:null;const t=String(x??'').trim();if(/^(nil|nul|aucun(?:e)?)[.!]?$/i.test(t))return 0;const match=t.match(/^(\d+)(?=\s|[()CcsrRWS]|$)/i);return match?Number(match[1]):null;};
 const validTime=x=>/^([01]\d|2[0-3]):[0-5]\d$/.test(String(x||''));
 const jt=[];for(const raw of wheelchairs){const names=[...new Set([...(raw.numeros_vol||[]),raw.numero_vol].filter(Boolean).map(normalize))];const date=dateOnly(raw.jour_vol);if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!names.length)continue;
   for(const sens of ['A','D']){const pmr=readCount(sens==='A'?raw.a_count:raw.d_count);if(pmr===null)continue;const h=sens==='A'?(raw.a_time||raw.time_start):(raw.d_time||raw.time_end);let candidates=relevant.filter(g=>g.f.sens===sens&&names.includes(normalize(g.f.numero))&&Math.abs(ms(g.f.heure_reelle)-ms(date+'T12:00:00Z'))<=36*3600000);
     const direct=candidates.filter(g=>g.ids.includes(raw.vol_id));if(direct.length===1)candidates=direct;
     const cross=validTime(raw.time_start)&&validTime(raw.time_end)&&raw.time_end<raw.time_start;
     const eventOptions=validTime(h)?(t=>direct.length===1?[t-864e5,t,t+864e5]:cross?(sens==='A'?[t-864e5,t]:[t,t+864e5]):[t])(ms(date+'T'+h+':00Z')):[];
     if(validTime(h)){candidates=candidates.filter(g=>eventOptions.some(z=>Math.abs(ms(g.f.heure_reelle)-z)<=90*60000));}else if(direct.length!==1)candidates=candidates.filter(g=>dateOnly(g.f.heure_reelle)===date);
     if(candidates.length!==1){if(candidates.length>1)quality.orphanReports++;continue;}const event=validTime(h)?eventOptions.sort((a,b)=>Math.abs(a-ms(candidates[0].f.heure_reelle))-Math.abs(b-ms(candidates[0].f.heure_reelle)))[0]:null;
     const sent=ms(raw.envoye_le),lag=event!==null&&Number.isFinite(sent)&&(sent-event)>=0&&(sent-event)<=24*3600000?Math.round((sent-event)/60000):null;
     jt.push({vol_id:candidates[0].f.id,sens,pmr,status:'validated',sent:raw.envoye_le||raw.recu_le,pmrLag:lag});
   }
 }
 reports=[...reports,...jt];
 for(const r of reports.slice().sort((x,y)=>ms(x.sent)-ms(y.sent))){if(!['A','D'].includes(r.sens)||r.status!=='validated'||num(r.pmr)===null)continue;let candidates=relevant.filter(g=>g.f.sens===r.sens&&g.ids.includes(r.vol_id));
   if(!candidates.length&&r.numero&&r.time){candidates=relevant.filter(g=>g.f.sens===r.sens&&normalize(g.f.numero)===normalize(r.numero)&&Math.abs(ms(r.time)-ms(g.f.heure_reelle))<=90*60000);}
   if(candidates.length!==1){quality.orphanReports++;continue;} reportBy.set(candidates[0].f.id,r);
 }
 const rows=relevant.map(g=>{const l=latest(g,'LDM'),p=latest(g,'PSM');return {sens:g.f.sens,cargo:isCargo(g.f),pax:errors.messages?null:parts(l,'pax'),bags:errors.messages?null:parts(l,'bagages_pieces'),kg:errors.messages?null:parts(l,'bagages_kg'),freight:errors.messages?null:parts(l,'fret_kg'),pmr:errors.reports?null:(reportBy.get(g.f.id)?.pmr??null),ldm:errors.messages?false:l.length>0,psm:errors.messages?false:p.length>0};});
 const dir={};for(const d of ['A','D']){const all=rows.filter(r=>r.sens===d),pax=all.filter(r=>!r.cargo);dir[d]={movements:errors.flights?null:all.length,cargo:errors.flights?null:all.filter(r=>r.cargo).length,pax:metric(pax,'pax'),bags:metric(pax,'bags'),kg:metric(pax,'kg'),pmr:metric(pax,'pmr'),freight:metric(all,'freight'),ldm:{covered:all.filter(r=>r.ldm).length,total:all.length},psm:{covered:pax.filter(r=>r.psm).length,total:pax.length}};}
 const staff=[];for(const t of expectedTeams){const matching=presence.filter(p=>p.service===t.service&&String(p.groupe||'').match(/(\d+)\s*$/)?.[1]===String(t.group)).sort((x,y)=>ms(y.cree_le+'Z')-ms(x.cree_le+'Z'));const p=matching[0];const a=absences.find(x=>x.equipe===t.equipe);staff.push({label:t.label,present:num(p?.present),effectif:num(p?.effectif),renforts:num(p?.renforts),absences:a&&Number(a.nb_statuts)>0&&Number.isFinite(Number(a.absences))?Number(a.absences):null,nonJustifiees:a&&Number(a.nb_statuts)>0&&Number.isFinite(Number(a.non_justifiees))?Number(a.non_justifiees):null,at:p?.cree_le??null});}
 const detailDelay=new Map(), select=(r,sens,time)=>{const names=[...new Set([...(r.numeros_vol||[]),r.numero_vol,r.vol].filter(Boolean).map(normalize))];const t=ms(time);if(!Number.isFinite(t))return null;const matches=relevant.filter(g=>g.f.sens===sens&&(names.includes(normalize(g.f.numero))||g.ids.includes(r.vol_id))&&Math.abs(ms(g.f.heure_reelle)-t)<=90*60000);const direct=matches.filter(g=>g.ids.includes(r.vol_id));return direct.length===1?direct[0]:matches.length===1?matches[0]:null;};
 for(const r of delays.slice().sort((x,y)=>ms(x.sent)-ms(y.sent))){if(!['M','N'].includes(r.service))continue;const sA=select(r,'A',r.t_block),sD=select(r,'D',r.t_offb);const set=(g,k,v,allowNeg=false)=>{if(!g||v===null||v===undefined)return;const n=Number(v);if(!Number.isFinite(n)||(!allowNeg&&n<0)||Math.abs(n)>24*60){quality.invalidDelays++;return;}const d=detailDelay.get(g.f.id)||{};d[k]=n;detailDelay.set(g.f.id,d);};
   if(r.service==='M'){set(sA,'first',r.delai_c1);set(sA,'unload',r.dechargement);set(sD,'delay',r.retard,true);}else{set(sA,'cabinStart',r.delai_debut);set(sA,'cabinDuration',r.duree);}}
 const avg=(values,total)=>({value:values.length?Math.round(values.reduce((s,v)=>s+v,0)/values.length):null,covered:values.length,total});
 const arr=relevant.filter(g=>g.f.sens==='A'&&!isCargo(g.f)),dep=relevant.filter(g=>g.f.sens==='D'&&!isCargo(g.f));const vals=(gs,k)=>gs.map(g=>detailDelay.get(g.f.id)?.[k]).filter(Number.isFinite);const rt=vals(dep,'delay');const lags=relevant.map(g=>reportBy.get(g.f.id)?.pmrLag).filter(Number.isFinite);
 const timing={first:avg(vals(arr,'first'),arr.length),unload:avg(vals(arr,'unload'),arr.length),punctuality:{value:rt.length?Math.round(rt.filter(n=>n<=5).length*100/rt.length):null,covered:rt.length,total:dep.length},cabinStart:avg(vals(arr,'cabinStart'),arr.length),cabinDuration:avg(vals(arr,'cabinDuration'),arr.length),pmrLag:avg(lags,reportBy.size)};
 return {dir,quality,errors,staff,timing,details:rows.map((r,i)=>({numero:relevant[i].f.numero,heure_reelle:relevant[i].f.heure_reelle,...r}))};
}
module.exports={opsKpi};
