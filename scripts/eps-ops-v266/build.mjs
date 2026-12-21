import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const source=process.cwd(),out=path.join(source,'dist'),patch=path.join(source,'scripts','eps-ops-v266');
fs.rmSync(out,{recursive:true,force:true});
for(const name of fs.readdirSync(source)){if(['.git','.vercel','node_modules','dist','scripts'].includes(name))continue;fs.cpSync(path.join(source,name),path.join(out,name),{recursive:true})}
const brand=s=>s.replace(/(?<![\w-])EPS OPS(?![\w-])/gi,'EPS OPERTAIONS').replaceAll('EPS-OPS-','EPS-OPERTAIONS-').replaceAll('EPS-Ops-','EPS-OPERTAIONS-');
const subst=(s,a,b,label='replacement')=>{if(!s.includes(a))throw Error('Patch source absent: '+label);return s.split(a).join(b)};
let html=fs.readFileSync(path.join(source,'index.html'),'utf8');
html=subst(html,'</head>','<style>\n'+fs.readFileSync(path.join(patch,'style.css'),'utf8')+'\n</style></head>','style');
for(const [i,[a,b]] of JSON.parse(fs.readFileSync(path.join(patch,'replacements.json'),'utf8')).entries())html=subst(html,a,b,'application update '+(i+1));
const splice=(a,b,file)=>{const x=html.indexOf(a),y=html.indexOf(b,x+a.length);if(x<0||y<0)throw Error('Application section missing: '+a);html=html.slice(0,x)+fs.readFileSync(path.join(patch,file),'utf8')+'\n'+html.slice(y)};
splice('function epsBtns(t,prim,B,plus){','async function epsInvitation','tasks.js');
splice('async function distOuvrir(t)','/* retour au glissé','distribution.js');
// Une semaine sans relevés ne doit pas exclure tout le trafic commercial du shift.
function programmeShift(html) {
  function edit(from,to) {
    const start=html.indexOf(from);
    if(start<0 || start!==html.lastIndexOf(from)) throw Error('Repère du programme des vols absent ou ambigu : '+from.slice(0,50));
    html=html.slice(0,start)+to+html.slice(start+from.length);
  }
  edit('if (!R) return false; const n = vAlias(v.numero); return !R.regN.has(n)',
       'if (!R?.regN?.size) return false; const n = vAlias(v.numero); return !R.regN.has(n)');
  edit('3 semaines d\'observations avant ce lundi','3 dernières dates observées par jour de semaine, sur 6 semaines au plus');
  edit('since = new Date(lun.getTime() - 21 * 864e5);','since = new Date(lun.getTime() - 42 * 864e5);');
  edit('const [{ data, error }, { data: AL0 }] = await Promise.all([',
       'const [{ data: historiques, error }, { data: AL0 }] = await Promise.all([');
  edit('.lt("heure_prevue", lun.toISOString()).order("heure_prevue").limit(5000)',
       '.lt("heure_prevue", lun.toISOString()).order("heure_prevue", { ascending: false }).limit(1000)');
  edit('  /* heures prévues (STA / STD) issues des Flight Allocation importés : la plus récente l\'emporte */',
       `  const datesFR = Array.from({length:7}, () => new Set());
  const data = (historiques || []).filter(v => {
    const instant = new Date(v.heure_prevue), jour = ymd(instant);
    const dates = datesFR[instant.getUTCDay()];
    if (dates.size < 3) dates.add(jour);
    return dates.has(jour);
  }).reverse();
  if (data.length) since.setTime(Date.parse(ymd(data[0].heure_prevue) + "T00:00:00Z"));
  /* heures prévues (STA / STD) issues des Flight Allocation importés : la plus récente l'emporte */`);
  edit('const [{ data: vs }, { data: ov }] = await Promise.all([',
       'const [{ data: vs, error: volErreur }, { data: ov }] = await Promise.all([');
  edit('  let L = (vs || []).filter(v => t(v) >= d && t(v) < f);',
       '  if (volErreur) throw volErreur;\n  let L = (vs || []).filter(v => t(v) >= d && t(v) < f);');
  edit('toast("Informations réelles reprises (Flightradar)"); await draw();',
       'VRD = null; await draw(); toast("Rechargement du programme demandé");');
  // Même mouvement passé après minuit. Conserver la ligne réelle dans le shift.
  edit('  L = L.filter(v => v.source != "prevision" || !real.has(v.numero + v.sens + ymd(t(v)))).sort((a, b) => t(a) - t(b));',
       `  const releves = L.filter(v => v.source === "fr24" && v.heure_reelle);
  L = L.filter(v => v.source !== "prevision" || (!real.has(v.numero + v.sens + ymd(t(v))) &&
    !releves.some(r => r.numero === v.numero && r.sens === v.sens &&
      v.provenance_destination && v.provenance_destination === r.provenance_destination &&
      Math.abs(t(r) - t(v)) < 6 * H))).sort((a, b) => t(a) - t(b));`);
  // Un départ de rotation après minuit peut également exister en vol isolé le lendemain.
  edit('  /* vols spéciaux : privés, navettes, affrètements, et vols commerciaux vus une seule fois */',
       `  const legs = new Set();
  days.forEach((D,i) => D.it.filter(x => x.typ === "R").forEach(x => {
    const pair=x.num.split(" / ");
    legs.add("A|"+pair[0]+"|"+(1440*i+x.t1));
    legs.add("D|"+pair[pair.length-1]+"|"+(1440*i+x.t2));
  }));
  days.forEach((D,i) => {
    D.it=D.it.filter(x=>x.typ==="R" || !legs.has(x.typ+"|"+x.num+"|"+(1440*i+(x.t1??x.t2))));
    D.mv=D.it.reduce((total,x)=>total+(x.typ==="R"?2:1),0);
  });
  /* vols spéciaux : privés, navettes, affrètements, et vols commerciaux vus une seule fois */`);
  return html;
}
html=programmeShift(html);
// Les vues du shift et des vols partagent le même sélecteur et le même filtre.
function flightBoard(source) {
  const [pre, list, tabs, actions] = fs.readFileSync(path.join(patch,'flight-tasks.js'),'utf8').split('// ---- EPS VUE ----\n');
  if (!actions) throw Error('Sections du tableau des vols incomplètes');
  const start = source.indexOf('V.tach = async (tb)');
  const stop = source.indexOf('/* ---------- Technique : matériel',start);
  if(start<0||stop<0)throw Error('Vue des tâches manquante');
  let view = source.slice(start,stop);
  const cut = (a,b,v) => {
    const i=view.indexOf(a),j=view.indexOf(b,i+a.length);
    if(i<0||j<0)throw Error('Repère manquant : '+a);
    view=view.slice(0,i)+v+view.slice(j);
  };
  const change=(a,b)=>{view=subst(view,a,b,'tableau des vols '+a)};
  change('const d0 = dstr(-1), d1 = dstr(6), sel = dstr(TD),','const archiveDay = TC==="retard" && ftDate, d0 = archiveDay || dstr(-1), d1 = archiveDay || dstr(6), sel = archiveDay || dstr(TD),');
  change('o == TD ? "on" : ""','d === sel ? "on" : ""');
  change('statut,source,decolle_le,phase','statut,source,confirme,decolle_le,phase');
  change('if (tk.error) throw tk.error;', 'if (tk.error || vl.error) throw tk.error || vl.error;');
  change('v.source != "prevision" || v.confirme','v.source != "prevision" || v.confirme || v.phase==="live"');
  change('const cabById = TBL', 'if (ck.error || rp.error) throw ck.error || rp.error;\n  const cabById = TBL');
  change('!String(t.modele || "").startsWith("vol_fo:")','!ftModel(t)');
  change('const VOLM = t => /^(psm:|vol_fo:|vol_cc:)/.test(t.modele || "")','const VOLM = t => ftModel(t)');
  cut('  const fb = (v, l) =>','  const sb2 =','');
  cut('  const flight = v =>','  const nShift =',list);
  change('VL.length, 0)}','openFlights.length, overdue.length)}');
  cut('hd = head({ shift:', '`${evN ?', 'hd = head(TC==="miss"?"🎯 Missions assignées":"Tâches & planning",fd(sel)+" · Shift de 08 h à 08 h", ');
  cut('  /* statistiques du service : en bas', '  const srm =',tabs);
  change('return hd + sty + `<div class="dys">${dys}</div>` + svbar + (fsv','return common + (fsv');
  cut(' + `<div class="card row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap">${fb(', '${L.map(row)', '\n    + `<div class="card ftPanel">${filters}');
  source=source.slice(0,start)+pre+view+source.slice(stop);
  source=subst(source,'  tday(b) { TD =', actions+'  tday(b) { ftDate=""; TD =','actions des vols');
  source=subst(source,'if(TC==="shift"){TFL="a_faire";TD=0;epsN4=false;}','if(TC==="shift"||TC==="vol"){TFL="a_faire";if(NAV!=="tach")TD=0;epsN4=false;}','navigation des vols');
  return source;
}
html=flightBoard(html);
html=brand(html);
function safeCuts(code){
 const c=[],contexts=[{b:0,p:0,s:0,expr:false}];let mode='code',esc=false,inClass=false,lastSig='',lastWord='';
 for(let i=0;i<code.length;){const ch=code[i],next=code[i+1]||'';
  if(mode==='single'||mode==='double'){if(esc)esc=false;else if(ch==='\\')esc=true;else if((mode==='single'&&ch==="'")||(mode==='double'&&ch==='"'))mode='code';i++;continue}
  if(mode==='line'){if(ch==='\n')mode='code';i++;continue}
  if(mode==='block'){if(ch==='*'&&next==='/'){mode='code';i+=2;continue}i++;continue}
  if(mode==='regex'){if(esc)esc=false;else if(ch==='\\')esc=true;else if(ch==='[')inClass=true;else if(ch===']')inClass=false;else if(ch==='/'&&!inClass){mode='code';while(/[A-Za-z]/.test(code[i+1]||''))i++}i++;continue}
  if(mode==='template'){if(esc)esc=false;else if(ch==='\\')esc=true;else if(ch==='`'){mode='code';lastSig='value';lastWord=''}else if(ch==='$'&&next==='{'){contexts.push({b:1,p:0,s:0,expr:true});mode='code';i+=2;continue}i++;continue}
  const x=contexts.at(-1);
  if(ch==='/'&&next==='/'){mode='line';i+=2;continue}if(ch==='/'&&next==='*'){mode='block';i+=2;continue}
  if(ch==='/'){if('=(:,!&|?;+-%~*^<>['.includes(lastSig)||['return','throw','case','delete','void','typeof','instanceof','in','of','yield','await'].includes(lastWord)){mode='regex';inClass=false;i++;lastSig='value';lastWord='';continue}}
  if(ch==="'"){mode='single';i++;continue}if(ch==='"'){mode='double';i++;continue}if(ch==='`'){mode='template';i++;lastSig='value';lastWord='';continue}
  if(ch==='{')x.b++;else if(ch==='}'){x.b--;if(x.expr&&x.b===0){contexts.pop();mode='template'}}else if(ch==='(')x.p++;else if(ch===')')x.p--;else if(ch==='[')x.s++;else if(ch===']')x.s--;else if(ch===';'&&contexts.length===1&&x.b===0&&x.p===0&&x.s===0)c.push(i+1);
  if(/\s/.test(ch)){}else if(/[\w$]/.test(ch)){lastWord+=ch;lastSig='id'}else{lastSig=ch;lastWord=''}i++;
 }
 if(mode!=='code'||contexts.length!==1||Object.values(contexts[0]).some(v=>typeof v==='number'&&v!==0))throw Error('Unbalanced application script');
 const act=code.indexOf('const ACT = {');if(act<0)throw Error('Application action registry missing');
 const begins=[0];for(let i=0;i<code.length;i++)if(code[i]==='\n')begins.push(i+1);
 let li=0;for(let i=0;i<begins.length&&begins[i]<=act;i++)li=i;
 let close=-1;for(let i=li;i<begins.length-1;i++)if(['};','};\n'].includes(code.slice(begins[i],begins[i+1]).trim())){close=i;break}
 const firstFloor=begins[close+1],first=c.find(x=>x>=firstFloor);if(first==null)throw Error('Safe script boundary missing');
 let cuts=[first],start=first;while(code.length-start>620000){let opts=c.filter(x=>x>=start+400000&&x<=start+580000);if(!opts.length)opts=c.filter(x=>x>start&&x<=start+615000);if(!opts.length)throw Error('Safe split missing');cuts.push(opts.at(-1));start=cuts.at(-1)}
 return [0,...cuts,code.length].slice(0,-1).map((a,i,arr)=>code.slice(a,[...cuts,code.length][i]));
}
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).sort((a,b)=>b.length-a.length);
const code=scripts[0];if(!code||code.length<1000000)throw Error('Main app script not found');
const pieces=safeCuts(code);if(pieces.some(x=>x.length>900000))throw Error('Oversized script chunk');
pieces.forEach((x,i)=>{new Function(x);fs.writeFileSync(path.join(out,`eps-app-v266-${i+1}.js`),x)});
const tags=pieces.map((_,i)=>`<script src="/eps-app-v266-${i+1}.js?v=269"></script>`).join('\n');
html=subst(html,'<script>'+code+'</script>',tags,'script links');
fs.writeFileSync(path.join(out,'index.html'),html);
const vol=path.join(out,'vols.html');if(fs.existsSync(vol)){let s=brand(fs.readFileSync(vol,'utf8'));fs.writeFileSync(vol,s)}
const manifest=path.join(out,'manifest.webmanifest');if(fs.existsSync(manifest))fs.writeFileSync(manifest,brand(fs.readFileSync(manifest,'utf8')));
const sw=path.join(out,'sw.js');if(fs.existsSync(sw)){let s=brand(fs.readFileSync(sw,'utf8'));s=s.replace('const C=\"eps-ops-v266-vols-actualisation\";','const C=\"eps-ops-v269-tableau-vols\";').replace('/\\.(png|webmanifest)$/','/\\.(png|webmanifest|js)$/').replace('showNotification(d.titre||"EPS OPERTAIONS",{body:d.corps||""','showNotification(String(d.titre||"EPS OPERTAIONS").replace(/\\bEPS OPS\\b/gi,"EPS OPERTAIONS"),{body:String(d.corps||"").replace(/\\bEPS OPS\\b/gi,"EPS OPERTAIONS")');fs.writeFileSync(sw,s)}
function brandWebFiles(dir){for(const name of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,name.name);if(name.isDirectory()){brandWebFiles(p);continue}if(!/\.(html|js|webmanifest)$/i.test(p))continue;const raw=fs.readFileSync(p);if(raw.includes(0))continue;const text=raw.toString('utf8');if(Buffer.from(text,'utf8').equals(raw)){const next=brand(text);if(next!==text)fs.writeFileSync(p,next)}}}
brandWebFiles(out);
const ase=path.join(out,'asecna.html');if(fs.existsSync(ase)){let s=brand(fs.readFileSync(ase,'utf8'));s=s.replace('Ce lien fonctionne une seule fois et autorise cet appareil pour 30 jours.','Ce lien à usage unique expire après 24 h. Une fois activé, cet appareil reste autorisé sans limite de durée jusqu’à révocation.');const i=s.indexOf('<script>'),j=s.indexOf('</script>',i),script=s.slice(i+8,j);s=s.replace(/sha256-[^']+/,'sha256-'+crypto.createHash('sha256').update(script).digest('base64'));fs.writeFileSync(ase,s)}
console.log('EPS OPERTAIONS build complete',pieces.map(x=>x.length),out);
