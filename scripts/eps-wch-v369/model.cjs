'use strict';
// A single aggregate assistance record is a separate operational source from
// the barcode/passenger-card report. Never invent individual passenger rows.
const categories=['WCHR','WCHS','WCHC'];
const integer=(x,max=999)=>Number.isInteger(x)&&x>=0&&x<=max;
function shiftDay(instant=new Date()){const d=new Date(instant);d.setUTCHours(d.getUTCHours()-8);return d.toISOString().slice(0,10)}
function teamFor(day){const n=Math.round((Date.parse(day+'T00:00:00Z')-Date.parse('2026-11-03T00:00:00Z'))/864e5);return [3,1,2][((n%3)+3)%3]}
function validateInventory(c){if(!c||![c.total,c.ready,c.hs,c.repair,c.cabin].every(v=>integer(v)))throw Error('Inventaire incomplet');if(c.ready+c.hs+c.repair!==c.total)throw Error('Total incohérent');if(!Array.isArray(c.distribution)||c.distribution.length!==7||!c.distribution.every(v=>integer(v))||c.distribution.reduce((a,b)=>a+b,0)!==c.total-c.repair)throw Error('Répartition physique incohérente');if(c.cabin>0&&!(c.cabinLoc||'').trim())throw Error('Emplacement chaise cabine requis');return true}
function validCount(a){return Array.isArray(a)&&a.length===3&&a.every(v=>integer(v,999))}
function actualReport(d){if(!d||!validCount(d.actual)||!integer(d.agentsActual,99))throw Error('Rapport réel incomplet');return true}
function total(a){return validCount(a)?a.reduce((x,y)=>x+y,0):null}
// Reuses the old native raw PSM extraction semantics but deduplicates identical
// passenger/seat combinations across retransmissions and exposes only counts.
function rawPsm(text){const rows=[];let cur=null;for(const l of String(text??'').split(/\r?\n/)){const m=l.match(/^\s*\d+([A-Z][A-Z\/ \-']+?)\s+(\d{1,3}[A-Z])\s*$/);if(m){cur={n:m[1].trim().replace(/\s+/g,' '),s:m[2].replace(/^0+/,''),c:null};rows.push(cur);continue}if(cur&&/^\s+\S/.test(l)&&!cur.c){const c=l.match(/\bWCH([RSC])\b/);if(c)cur.c=c[1]}else if(!/^\s/.test(l))cur=null;}return rows.filter(r=>r.c)}
function summarizePsm(messages){if(!messages?.length)return null;const rows=new Map();let readable=false;for(const m of messages){if(m?.parse?.aucun===true){readable=true;continue}const raw=m?.brut;if(typeof raw!=='string'||!raw.trim())continue;const extracted=rawPsm(raw);if(extracted.length)readable=true;for(const r of extracted){const key=r.n+'|'+r.s;const old=rows.get(key);if(old&&old!==r.c)return null;rows.set(key,r.c)}}if(!readable)return null;return ['R','S','C'].map(c=>[...rows.values()].filter(x=>x===c).length)}
// Historic operational Wheelchairs Report, confirmed by user. Exact public
// field names and option strings verified Jan 2, 2027; no form edits/submits.
const airline={L6:'MAURITANIA AIRLINES INTERNATIONAL (MAI)',MAI:'MAURITANIA AIRLINES INTERNATIONAL (MAI)',AT:'ROYAL AIR MAROC',RAM:'ROYAL AIR MAROC',TK:'TURKISH AIRLINES',THY:'TURKISH AIRLINES',AF:'AIR FRANCE',AFR:'AIR FRANCE',AH:'AIR ALGERIE',DAH:'AIR ALGERIE',KP:'ASKY',ASY:'ASKY',NT:'BINTER CANARIAS',IBB:'BINTER CANARIAS',TU:'TUNISAIR',TAR:'TUNISAIR',HC:'AIR SENEGAL',SZN:'AIR SENEGAL',XY:'FLYNAS',KNE:'FLYNAS'};
const historicFlightChoices=['TK583/TK584','TK585/TK586','TK597','TK571','TK6897','AT510/AT511','AT520/AT521','NT1804/NT1805','AH4014/AH4015','AH4514/AH4515','TU563/TU564','KP014','KP015','KP080','KP081','AF740','AF741','AF530','AF598','AF594','HC205','HC206','L6010','L6011','L6014','L6020','L6021','L6104','L6105','L6112','L6114','L6115','L6116','L6117','L6120','L6121','L6212','L6213','L6221','L6300','L6301','L6312','L6313','XY8891','XY8892','AF537','AF594/AF537'];
const historicSupervisors=['M. El Moustapha Ahmed Dedda','M. Sidi Mohamed Bouna Issa','M. Cheikh Melaynine Boukhreys','M. El Houssein Ibrahima Ba','M. Moulay Mohamed Boukhreiss'];
const historicTeamLeads=['M. El Housseinou Hamady Sene','M. Mohamed Mohamedou Boibacar','M. Sidi Mohamed Koné','M. Alpha Amadou Koné','M. Mamadou Amadou Sy (Fret)','Aucun'];
const canonFlight=x=>String(x||'').toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/^([A-Z]{2}|[A-Z][0-9]|[0-9][A-Z])0+(?=[0-9])/,'$1');
function historicalFlightChoice(num){const n=canonFlight(num),direct=historicFlightChoices.find(x=>!x.includes('/')&&canonFlight(x)===n);if(direct)return direct;const p=historicFlightChoices.filter(x=>x.includes('/')&&x.split('/').some(k=>canonFlight(k)===n));return p.length===1?p[0]:null}
function historicalCount(counts){if(!validCount(counts))return null;const t=total(counts);return t===0?'0':t+' ('+counts.map((n,i)=>n?String(n)+['R','S','C'][i]:'').filter(Boolean).join(', ')+')'}
function historicalTime(o,k,time){if(!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(time||''))return;o[k+'[timeInput]']=time;o[k+'[hourSelect]']=time.slice(0,2);o[k+'[minuteSelect]']=time.slice(3)}
function chooseIdentity(x,choices){return typeof x==='string'&&choices.includes(x)?x:''}
function reportDate(f,day){let d=new Date(f.actualTime||f.scheduled);if(/^\d{4}-\d{2}-\d{2}$/.test(day||'')&&/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(f.block||'')){d=new Date(day+'T00:00:00Z');if(f.block<'08:00')d.setUTCDate(d.getUTCDate()+1)}return d}
function jotformLink(f,profile={},day){actualReport(f);if(!['A','D'].includes(f.dir)||!f.ref)throw Error('Vol ou référence indisponible');const d=reportDate(f,day),pad=n=>String(n).padStart(2,'0'),num=String(f.num||'').toUpperCase().replace(/\s/g,'');if(!Number.isFinite(+d)||!num)throw Error('Date ou vol indisponible');
 const a=f.dir==='A',actual=historicalCount(f.actual),declared=historicalCount(f.req),o={'date19[day]':pad(d.getUTCDate()),'date19[month]':pad(d.getUTCMonth()+1),'date19[year]':d.getUTCFullYear(),airlinespan:airline[f.code]||airline[num.slice(0,2)]||'',flightNumber:num,arrivalAndor:a?'Arrival':'Départure',epsSupervisor:chooseIdentity(profile.supervisor,historicSupervisors),teamLead:chooseIdentity(profile.teamLead,historicTeamLeads)};
 // The dynamic checkbox is deliberately not preselected: actual browser
 // test showed inconsistent checked/label state. Exact flightNumber remains.
 if(declared!==null)o[a?'wchsDeclared':'nombreDe11']=declared;
 o[a?'actualWchs12':'actualWchs13']=actual;
 historicalTime(o,a?'onBlock':'offBlock',f.block);
 if(f.psmReceived&&Number.isFinite(Date.parse(f.psmReceived)))historicalTime(o,'psmReceived34',new Date(f.psmReceived).toISOString().slice(11,16));
 if(typeof profile.nom==='string'&&profile.nom.trim())o['reportDone[first]']=profile.nom;if(typeof profile.badge==='string'&&profile.badge.trim()||Number.isInteger(profile.badge))o['reportDone[last]']=String(profile.badge)
 // No free-text observations, boarding images, signature or passenger details
 // in URL queries. Observations remain unchanged and operator may copy/paste.
 // No native fields for actual/planned agents, start/end assistance or EPS ref.
 return 'https://form.jotform.com/252936581138565?'+Object.entries(o).filter(([,v])=>v!==''&&v!=null).map(([k,v])=>encodeURIComponent(k)+'='+encodeURIComponent(String(v))).join('&')
}
module.exports={shiftDay,teamFor,validateInventory,actualReport,total,rawPsm,summarizePsm,jotformLink,historicalCount,historicalFlightChoice};
