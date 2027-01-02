// Shared by ITGHANE and the EPS shell. Only the host-provided call() can read or write data.
(function(global){
'use strict';
const S=x=>String(x??''), clean=x=>S(x).normalize('NFC').trim().replace(/\s+/g,' '),
  nameKey=x=>clean(x).toLocaleLowerCase('fr-FR'),
  norm=x=>nameKey(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim(),
  esc=x=>S(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;'),
  pad=n=>S(n).padStart(2,'0'), monthKey=({year,month})=>year+'-'+pad(month),
  fmtDay=x=>validDate(x)?x.split('-').reverse().join('/'):'—',
  money=n=>typeof n==='number'&&Number.isFinite(n)?n.toLocaleString('fr-FR',{maximumFractionDigits:2})+' MRU':'—',
  days=n=>n==null?'—':S(n)+' j', has=x=>clean(x)!=='',
  dateStamp=x=>Date.parse(x+'T00:00:00Z'), day=86400000;
function need(ok,msg){if(!ok)throw Error(msg);}
function validDate(x){
 return typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(dateStamp(x))&&new Date(dateStamp(x)).toISOString().slice(0,10)===x;
}
function asDate(value,epoch1904=false){
 if(typeof value==='number'){
  need(Number.isSafeInteger(value)&&value>60&&value<100000,'Date Excel incorrecte.');
  return new Date(Date.UTC(epoch1904?1904:1899,epoch1904?0:11,epoch1904?1:30)+day*value).toISOString().slice(0,10);
 }
 const s=clean(value),m=s.match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})$/);
 const result=m?m[3]+'-'+pad(m[2])+'-'+pad(m[1]):s;
 need(validDate(result),'Date incorrecte. Utilisez le format JJ/MM/AAAA.');
 return result;
}
function number(value,integer=false){
 const s=clean(value).replace(/^(?=\d{1,3}(?: \d{3})+(?:[,.]\d{1,2})?$).+$/,x=>x.replaceAll(' ','')).replace(',','.');
 const n=Number(s);
 need((integer?/^\d+$/:/^\d+(?:\.\d{1,2})?$/).test(s)&&Number.isSafeInteger(Math.round(n*100))&&n<=(integer?31:999999999999.99),
  integer?'Nombre de jours incorrect.':'Montant incorrect. Deux décimales maximum.');
 return n;
}
function periodDays(from,to){
 const next=new Date(dateStamp(to)+day).toISOString().slice(0,10);
 if(from.endsWith('-01')&&next.endsWith('-01')&&from.slice(0,7)===to.slice(0,7))return 30;
 return Math.min(30,1+(dateStamp(to)-dateStamp(from))/day);
}
function schedule(start,end,span,period,epoch1904=false){
 const from=asDate(start,epoch1904),duration=has(span)?number(span,true):null;
 if(duration!==null)need(duration>0,'La durée doit être positive.');
 need(has(end)||duration,'Fin ou durée manquante.');
 const to=has(end)?asDate(end,epoch1904):duration===30&&from.endsWith('-01')?
  new Date(Date.UTC(period.year,period.month,0)).toISOString().slice(0,10):
  new Date(dateStamp(from)+(duration-1)*day).toISOString().slice(0,10);
 need(from<=to,'La fin précède le début.');
 need([from,to].every(d=>d.startsWith(monthKey(period)+'-')),'Les dates doivent appartenir au mois sélectionné.');
 need(duration===null||duration===1+(dateStamp(to)-dateStamp(from))/day||duration===periodDays(from,to),'La durée contredit les dates.');
 return {start:from,end:to};
}
const uniqueRows=rows=>{
 const map=new Map();
 for(const r of rows){const mat=clean(r.mat);if(mat)map.set(mat,map.has(mat)?null:r);}
 return map;
};
function available(r){
 return !!(r&&has(r.name)&&has(r.mat)&&has(r.version)&&validDate(r.cycle)&&validDate(r.anniversary)&&
  (!Object.hasOwn(r,'hire_date')||validDate(r.hire_date)));
}
function controls(r,mode){
 return available(r)&&(mode==='planning'?r.can_edit:r.can_pay)===true;
}
function identity(r){return {mat:r.mat,name:r.name,version:r.version};}
function changes(r,fields){
 const changed={};
 for(const [k,v] of Object.entries(fields))if(r[k]!==v)changed[k]=v;
 return changed;
}
const headers={
 mat:['mat','matricule','matricule eps','n matricule'],name:['nom','nom complet','nom et prenom','nom et prenoms','nom prenom','nom prenoms','nom de l agent'],
 start:['du','debut','date debut','date de debut','date de depart','date depart','date de debut du conge','date de debut conge','date debut conge','debut conge','debut du conge'],
 end:['fin','au','date fin','date de fin','date de fin du conge','date de fin conge','date fin conge','fin conge','fin du conge'],
 duration:['duree','duree jours','duree en jours','jours','nb jours','nombre de jours'],
 advance:['avance','avance mru','montant','montant mru','montant du conge','montant conge','montant du conge mru','montant conge mru','avance conge mru'],
 note:['note','motif','observation']
};
function preview(matrix,rows,mode,period,epoch1904=false){
 need(mode==='planning'||mode==='amount','Import inconnu.');
 const keys=mode==='planning'?['mat','name','start','end','duration','note']:['mat','name','advance','note'];
 let head,first;
 for(let n=0;n<Math.min(20,matrix.length);n++){
  const values=matrix[n].map(norm);
  if(!values.some(v=>headers.mat.includes(v))||!values.some(v=>headers.name.includes(v)))continue;
  const found={};
  for(const k of keys){
   const hits=values.flatMap((v,i)=>headers[k].includes(v)?[i]:[]);
   need(hits.length<=1,'Plusieurs colonnes correspondent à « '+headers[k][0]+' ».');
   if(hits.length)found[k]=hits[0];
  }
  if(mode==='planning'?('start' in found&&('end' in found||'duration' in found)):'advance' in found){head=found; first=n;break;}
 }
 need(head,mode==='planning'?'Colonnes requises · Matricule, Nom, Début et Fin ou Durée.':'Colonnes requises · Matricule, Nom et Montant.');
 const index=uniqueRows(rows),counts=new Map();
 const lines=matrix.slice(first+1).map((arr,i)=>{
  const field=k=>arr[head[k]],mat=clean(field('mat')),name=clean(field('name'));
  const relevant=keys.slice(2).some(k=>has(field(k)));if(!relevant)return null;
  if(mat)counts.set(mat,(counts.get(mat)||0)+1);
  return {no:first+i+2,mat,name,field};
 }).filter(Boolean);
 need(lines.length,'La feuille ne contient aucune donnée.');
 need(lines.length<=1000,'Importez au maximum 1 000 lignes à la fois.');
 return lines.map(({no,mat,name,field})=>{
  const base={no,mat,name};
  try{
   need(mat&&name,'Matricule et nom obligatoires.');
   need(counts.get(mat)===1,'Matricule répété dans le fichier.');
   need(index.has(mat),'Matricule absent du périmètre.');
   const r=index.get(mat);
   need(r,'Plusieurs dossiers pour ce matricule.');
   need(nameKey(r.name)===nameKey(name),'Nom différent du dossier.');
   need(available(r),'Cycle ou date d’embauche à vérifier.');
   need(controls(r,mode),'Dossier en lecture seule.');
   let fields,detail;
   if(mode==='planning'){
    const next=schedule(field('start'),field('end'),field('duration'),period,epoch1904);
    need(!(r.start||r.end)||(r.start===next.start&&r.end===next.end),'Congé déjà prévu. Corrigez la fiche séparément.');
    fields=changes(r,next);detail=fmtDay(next.start)+' → '+fmtDay(next.end);
   }else{
    need(r.start&&r.end,'Enregistrez le planning du mois avant de modifier son avance.');
    const advance=number(field('advance'));
    fields=changes(r,{advance});detail=money(r.advance)+' → '+money(advance);
   }
   const note=clean(field('note'));
   need(note.length<=400,'Note trop longue.');
   if(!Object.keys(fields).length)return {...base,detail,skip:'Aucun changement.'};
   return {...base,detail,item:{...identity(r),...fields,...(note?{note}:{})}};
  }catch(err){return {...base,error:err.message};}
 });
}


// The two import templates use only values. Read their OOXML parts locally.
// No remote loader, external links, macros, embedded objects or formula execution.
function crc32(bytes){
 let x=0xffffffff;
 for(const b of bytes){x^=b;for(let i=0;i<8;i++)x=(x>>>1)^((x&1)?0xedb88320:0);}
 return (x^0xffffffff)>>>0;
}
const encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true});
function zip(files){
 const local=[],central=[];
 let offset=0,directory=0;
 for(const [name,value] of Object.entries(files)){
  const key=encoder.encode(name),bytes=encoder.encode(value),crc=crc32(bytes);
  const parts=[new Uint8Array(30+key.length),new Uint8Array(46+key.length)];
  parts.forEach((p,i)=>{
   const v=new DataView(p.buffer),n=i?6:4;
   v.setUint32(0,i?0x02014b50:0x04034b50,true);
   v.setUint16(4,20,true);v.setUint16(n,20,true);v.setUint16(n+8,33,true);
   v.setUint32(n+10,crc,true);v.setUint32(n+14,bytes.length,true);v.setUint32(n+18,bytes.length,true);
   v.setUint16(n+22,key.length,true);if(i)v.setUint32(42,offset,true);p.set(key,i?46:30);
  });
  local.push(parts[0],bytes);central.push(parts[1]);offset+=parts[0].length+bytes.length;directory+=parts[1].length;
 }
 const e=new DataView(new ArrayBuffer(22));
 e.setUint32(0,0x06054b50,true);for(const n of [8,10])e.setUint16(n,central.length,true);
 e.setUint32(12,directory,true);e.setUint32(16,offset,true);
 return new Blob([...local,...central,e],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
function template(mode,rows){
 const planning=mode==='planning';
 const data=[planning?['Matricule','Nom','Début','Fin','Durée','Note']:['Matricule','Nom','Montant MRU','Note']];
 const index=uniqueRows(rows);
 for(const r of rows)if(controls(r,mode)&&index.get(clean(r.mat))===r){
  if(planning&&!r.start&&!r.end)data.push([r.mat,r.name]);
  if(!planning&&r.start&&r.end)data.push([r.mat,r.name,r.advance??'']);
 }
 const ns='http://schemas.openxmlformats.org/',rels=ns+'package/2006/relationships',doc=ns+'officeDocument/2006/relationships',
   book=ns+'spreadsheetml/2006/main',type='application/vnd.openxmlformats-officedocument.spreadsheetml.';
 const cells=data.map((row,n)=>'<row r="'+(n+1)+'">'+row.map((x,i)=>{
  const id=String.fromCharCode(i+65)+(n+1);
  return typeof x==='number'&&i!==0?'<c r="'+id+'"><v>'+x+'</v></c>':'<c r="'+id+'" t="inlineStr"><is><t>'+esc(x)+'</t></is></c>';
 }).join('')+'</row>').join('');
 return zip({
  '[Content_Types].xml':'<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="'+type+'sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="'+type+'worksheet+xml"/></Types>',
  '_rels/.rels':'<Relationships xmlns="'+rels+'"><Relationship Id="rId1" Type="'+doc+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
  'xl/workbook.xml':'<workbook xmlns="'+book+'" xmlns:r="'+doc+'"><sheets><sheet name="'+(planning?'Planning':'Avances')+'" sheetId="1" r:id="rId1"/></sheets></workbook>',
  'xl/_rels/workbook.xml.rels':'<Relationships xmlns="'+rels+'"><Relationship Id="rId1" Type="'+doc+'/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
  'xl/worksheets/sheet1.xml':'<worksheet xmlns="'+book+'"><cols><col min="1" max="1" width="18" customWidth="1"/><col min="2" max="2" width="40" customWidth="1"/><col min="3" max="6" width="22" customWidth="1"/></cols><sheetData>'+cells+'</sheetData></worksheet>'
 });
}
function archive(input){
 need(input.byteLength>=22&&input.byteLength<=8*1024*1024,'Classeur vide ou supérieur à 8 Mo.');
 const raw=new Uint8Array(input),view=new DataView(input),u16=p=>view.getUint16(p,true),u32=p=>view.getUint32(p,true);
 let end=raw.length-22;
 while(end>=Math.max(0,raw.length-65557)&&u32(end)!==0x06054b50)end--;
 need(end>=0&&u32(end)===0x06054b50&&u16(end+10)<=1024,'Classeur XLSX incorrect ou protégé.');
 let at=u32(end+16);const files=new Map();
 for(let n=0;n<u16(end+10);n++){
  need(u32(at)===0x02014b50&&!(u16(at+8)&1),'Seuls les fichiers XLSX non chiffrés sont acceptés.');
  const k=u16(at+28),name=decoder.decode(raw.slice(at+46,at+46+k));
  need(!files.has(name),'Entrée répétée dans le classeur.');
  files.set(name,{method:u16(at+10),crc:u32(at+16),size:u32(at+24),stored:u32(at+20),entry:u32(at+42)});
  at+=46+k+u16(at+30)+u16(at+32);
 }
 return async name=>{
  const f=files.get(name);
  need(f&&u32(f.entry)===0x04034b50&&f.size<=6*1024*1024&&[0,8].includes(f.method),'Feuille absente, excessive ou protégée.');
  const start=f.entry+30+u16(f.entry+26)+u16(f.entry+28);
  need(start+f.stored<=raw.length,'Classeur tronqué.');
  let bytes=raw.subarray(start,start+f.stored);
  if(f.method===8){
   need(typeof DecompressionStream==='function','Ce navigateur ne peut pas décompresser les classeurs XLSX.');
   const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
   bytes=new Uint8Array(f.size);let used=0;
   while(true){
    const {done,value}=await reader.read();if(done)break;
    if(used+value.length>bytes.length){await reader.cancel();throw Error('Taille de feuille incorrecte.');}
    bytes.set(value,used);used+=value.length;
   }
   need(used===f.size,'Classeur incomplet.');
  }
  need(bytes.length===f.size&&crc32(bytes)===f.crc,'Le classeur est endommagé.');
  const text=decoder.decode(bytes);
  need(!/<!DOCTYPE|<!ENTITY/i.test(text),'Déclarations XML interdites.');
  return text;
 };
}
const nodes=(root,tag)=>Array.from(root.getElementsByTagNameNS('*',tag));
async function workbook(input){
 const read=archive(input),xml=async path=>{
  const doc=new DOMParser().parseFromString(await read(path),'application/xml');
  need(!nodes(doc,'parsererror').length,'Feuille XML illisible.');return doc;
 };
 const book=await xml('xl/workbook.xml'),links=nodes(await xml('xl/_rels/workbook.xml.rels'),'Relationship');
 const epoch1904=['true','1'].includes(nodes(book,'workbookPr')[0]?.getAttribute('date1904'));
 const sheets=nodes(book,'sheet').filter(el=>!['hidden','veryHidden'].includes(el.getAttribute('state'))).map(el=>{
  const id=el.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')||el.getAttribute('r:id');
  const link=links.find(l=>l.getAttribute('Id')===id&&l.getAttribute('TargetMode')!=='External');
  const path=link?.getAttribute('Target')?.replace(/^\/?xl\//,'');
  return {name:el.getAttribute('name'),path:path&&/^worksheets\/[\w.-]+\.xml$/.test(path)?'xl/'+path:null};
 }).filter(s=>s.path);
 need(sheets.length,'Aucune feuille visible compatible.');
 const strings=links.some(l=>/\/sharedStrings$/.test(l.getAttribute('Type')))?nodes(await xml('xl/sharedStrings.xml'),'si').map(el=>nodes(el,'t').map(t=>t.textContent).join('')):[];
 return {sheets,epoch1904,async matrix(which){
  const sheet=await xml(sheets[which].path),result=[];
  for(const row of nodes(sheet,'row')){
   const at=Number(row.getAttribute('r')||result.length+1);
   const cells=nodes(row,'c');if(!cells.some(c=>c.textContent.trim()||nodes(c,'f').length))continue;
   need(Number.isInteger(at)&&at>0&&at<=5000&&!result[at-1],'Numéro de ligne absent, répété ou excessif.');
   const values=[];
   for(const cell of cells){
    const col=cell.getAttribute('r')?.match(/^([A-Z]+)\d+$/)?.[1];
    const i=col?[...col].reduce((a,c)=>a*26+c.charCodeAt(0)-64,0)-1:values.length;
    if(i>=128)continue;
    need(!Object.hasOwn(values,i),'Cellule en double.');
    const t=cell.getAttribute('t'),v=nodes(cell,'v')[0]?.textContent;
    need(!nodes(cell,'f').length&&t!=='e','Ligne '+at+' · remplacez les formules et erreurs par des valeurs.');
    values[i]=t==='s'?strings[Number(v)]:t==='inlineStr'?nodes(cell,'t').map(a=>a.textContent).join(''):
      t==='d'&&v?v.slice(0,10):(!t||t==='n')&&has(v)?Number(v):v??'';
   }
   result[at-1]=values;
  }
  return Array.from(result,x=>x||[]);
 }};
}


const css=`
:host{all:initial;color-scheme:light dark}
*{box-sizing:border-box}dialog{--bg:#fff;--ink:#152e48;--sub:#526981;--line:#dae3ed;--soft:#f3f7fa;--accent:#105e9e;--accentInk:#fff;--ok:#096755;--okBg:#e5f5ee;--warn:#8f4908;--warnBg:#fff1da;--danger:#a72c36;
 color-scheme:light;background:var(--bg);color:var(--ink);font:14px/1.4 system-ui,sans-serif;border:none;border-radius:18px;box-shadow:0 12px 60px #0019342b;width:min(1050px,96vw);max-width:none;height:min(790px,94dvh);max-height:none;padding:0;margin:auto;overflow:hidden}
dialog[open]{display:flex;flex-direction:column}dialog::backdrop{background:#061b34a8}
dialog.dark{color-scheme:dark;--bg:#102237;--ink:#e9f1f8;--line:#32465b;--sub:#b5c7d9;--soft:#192f46;--accent:#9fd1ff;--accentInk:#082848;--ok:#80e0bb;--okBg:#123733;--warn:#ffd499;--warnBg:#452e1c;--danger:#ffb6b8}
h1,h2,h3,p{margin:0}h1{font-size:20px;letter-spacing:-.03em}h2{font-size:18px;letter-spacing:-.02em}h3{font-weight:650;font-size:15px}small,.hint{color:var(--sub);font-size:13px}
button,input,select,textarea{font:inherit;background:var(--bg);border:1px solid var(--line);border-radius:9px;min-width:0;color:inherit;min-height:42px;padding:9px 12px}
button{font-weight:600;cursor:pointer;transition:background .12s}button:hover:not(:disabled){background:var(--soft)}
button:disabled{opacity:.55;cursor:default}button.primary{background:var(--accent);color:var(--accentInk);border-color:transparent}button.primary:hover:not(:disabled){filter:brightness(1.09);background:var(--accent)}
button.link{color:var(--accent);border-color:transparent;background:transparent}button.square{width:42px;font-size:18px;padding:0}button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,summary:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
[hidden]{display:none!important}.bar,.row,.split,.tools,footer{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.bar,.split,footer{justify-content:space-between}.bar{padding:14px 20px;border-bottom:1px solid var(--line)}
.bar .row{gap:6px}.title{flex:1;min-width:130px}input[type=month]{width:178px;max-width:100%}
main{overflow-wrap:anywhere;padding:16px 20px 26px;overflow-y:auto;overscroll-behavior:contain;min-height:0;flex:1;scrollbar-gutter:stable}
.tools{margin:0 0 14px}.tools input{flex:1 1 180px}.tools select{max-width:100%}
#msg:not(:empty){margin:10px 18px 0;background:var(--okBg);color:var(--ok);border-radius:8px;padding:9px 12px}#msg.error:not(:empty){background:var(--warnBg);color:var(--danger)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(168px,100%),1fr));gap:12px}
.block{padding:16px 0;border-top:1px solid var(--line);display:grid;gap:12px}
.totals{display:flex;flex-wrap:wrap;gap:10px 24px;padding:14px 16px;background:var(--soft);border-radius:12px;margin:12px 0 16px;align-items:center}
.stat{display:grid;gap:3px}.stat b{font-size:16px;font-variant-numeric:tabular-nums}
.tag{border-radius:20px;font-size:12px;font-weight:600;padding:4px 9px;display:inline-block;background:var(--okBg);color:var(--ok);width:max-content;max-width:100%}
.warn{background:var(--warnBg);color:var(--warn)}.notice{padding:12px;border-radius:10px}
.person{border:0;border-radius:0;border-bottom:1px solid var(--line);width:100%;display:grid;grid-template-columns:minmax(175px,1.5fr) minmax(145px,1fr) 100px 130px minmax(130px,1fr) 14px;gap:10px;align-items:center;text-align:left;font-weight:400;padding:12px 6px}
.person span{display:grid;gap:2px;overflow-wrap:anywhere}.person b{font-weight:620}.person i{font-style:normal;color:var(--sub);font-size:18px}
label{display:grid;min-width:0;gap:5px;color:var(--sub);font-size:13px;font-weight:560}label input,label textarea{font-size:15px;color:var(--ink);font-weight:400;width:100%}
label.check{display:flex;align-items:center;gap:9px}input[type=checkbox]{width:20px;height:20px;min-height:20px;accent-color:var(--accent);flex-shrink:0}
textarea{resize:vertical;min-height:64px}.fieldwide{grid-column:1/-1}
.record{padding:10px 3px;border-bottom:1px solid var(--line);overflow-wrap:anywhere}.record p{margin-top:2px}
footer{padding:12px 18px;border-top:1px solid var(--line);background:var(--bg);padding-bottom:max(12px,env(safe-area-inset-bottom))}footer:empty{display:none}
details summary{cursor:pointer;font-weight:620;padding:8px 0}
.empty{padding:40px 10px;text-align:center;color:var(--sub)}.empty button{margin-top:15px}
@media(max-width:850px){.person{grid-template-columns:1fr 1fr;gap:6px 14px}.person span:first-child{grid-column:1/-1}.person i{display:none}.person .tag{justify-self:start}.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:640px){dialog{width:100vw;height:100dvh;border-radius:0}.bar{padding:max(10px,env(safe-area-inset-top)) 12px 10px;gap:8px}.bar .dates{order:3;flex:1 0 100%}.dates input{flex:1;width:auto}main{padding:12px 14px}.tools{gap:7px}.tools input{flex-basis:100%}.tools select{flex:1}.totals{display:grid;grid-template-columns:1fr 1fr;gap:12px}.grid{gap:9px}input,select,textarea,label input,label textarea{max-width:100%;font-size:16px;padding:9px 7px;min-height:44px}button{min-height:44px}footer{padding-inline:12px;gap:6px}footer button{flex:1;padding-inline:6px}footer small{flex:1 0 100%}h1{font-size:18px}.bar button.link{padding-inline:5px}}
@media(max-width:365px){.grid{grid-template-columns:minmax(0,1fr)}.tools button{flex:1}}
@media(prefers-reduced-motion:reduce){button{transition:none}}
`;
let config,active;
const periods=(p,n=0)=>{const date=new Date(Date.UTC(+p.year,+p.month-1+n,1));return {year:date.getUTCFullYear(),month:date.getUTCMonth()+1};};
const monthLabel=p=>new Date(monthKey(p)+'-01T12:00Z').toLocaleDateString('fr-FR',{month:'long',year:'numeric',timeZone:'UTC'});
const isAnniv=(r,p)=>validDate(r.anniversary)&&r.anniversary.startsWith(monthKey(p)+'-');
const checkRow=(r,p)=>!available(r)||Boolean(r.reason)||r.status==='pending'||(isAnniv(r,p)&&(!r.reviewed||r.due==null))||Boolean(r.start&&r.days==null);
const statusName={ok:'À jour',pending:'À vérifier',confirmed:'Confirmé',settled:'Soldé'};
const button=(action,text,kind='',attrs='')=>'<button type="button" data-action="'+action+'" class="'+kind+'" '+attrs+'>'+esc(text)+'</button>';
const field=(name,label,val,attrs='')=>'<label>'+esc(label)+'<input name="'+name+'" value="'+esc(val)+'" '+attrs+'></label>';
const stat=(key,val)=>'<span class="stat"><small>'+esc(key)+'</small><b>'+esc(val)+'</b></span>';
const tone=(r,p)=>'<span class="tag '+(checkRow(r,p)?'warn':'')+'">'+esc(!available(r)?'À compléter':checkRow(r,p)?'À vérifier':statusName[r.status]||'À vérifier')+'</span>';
function formChanges(r,values,p){
 need(available(r),'Date d’embauche ou cycle absent.');
 const updates={};
 const hasKey=k=>Object.hasOwn(values,k);
 if(['start','end','days','worked'].some(hasKey)){
  need(r.can_edit===true,'Modification du planning non autorisée.');
  if(has(values.start)||has(values.end)){
   if(values.start!==r.start||values.end!==r.end)Object.assign(updates,schedule(values.start,values.end,null,p));
  }else if((r.start||r.end)&&(hasKey('start')||hasKey('end')))throw Error('Les dates existantes ne peuvent pas être effacées.');
  for(const k of ['days','worked'])if(hasKey(k)){
   if(has(values[k]))updates[k]=number(values[k],true);
   else need(r[k]==null,'Conservez les jours déjà renseignés ou indiquez zéro.');
  }
  const from=updates.start||r.start,to=updates.end||r.end;
  if(updates.days!=null&&from&&to)need(updates.days<=periodDays(from,to),'Le nombre de jours dépasse la période.');
  const nb=updates.days??r.days,worked=updates.worked??r.worked;
  if(worked!=null&&from&&to)need(worked<=periodDays(from,to),'Le travail déclaré dépasse la période.');
  need((nb??0)+(worked??0)<=30,'Le cumul dépasse les 30 jours de paie.');
 }
 for(const k of ['advance','sent','paid'])if(hasKey(k)){
  need(r.can_pay===true,'Modification des montants non autorisée.');
  if(has(values[k]))updates[k]=number(values[k]);
  else need(r[k]==null,'Renseignez un montant ou zéro.');
 }
 if(values.reviewed){
  need(r.can_pay===true&&isAnniv(r,p)&&!r.reviewed,'Reprise indisponible.');
  updates.reviewed=true;
 }
 const delta=changes(r,updates),note=clean(values.note);
 need(Object.keys(delta).length,'Aucune valeur modifiée.');
 need(note.length<=400,'Note trop longue.');
 if('advance' in delta||delta.reviewed)need(note,'Précisez le motif de la modification ou de la reprise.');
 return {...identity(r),...delta,...(note?{note}:{})};
}
function close(){
 const state=active;if(!state)return;
 active=null;state.rev++;state.dialog.close();state.host.remove();
 if(state.focus?.isConnected)state.focus.focus({preventScroll:true});
}
function open(options={}){
 need(typeof config?.call==='function','Service des congés indisponible.');
 if(active?.busy)return;
 const ctx={...config.context?.(),...options};
 need(ctx.mode!=='rh'||has(ctx.mat),'Matricule requis.');
 need(Number.isInteger(+ctx.year)&&+ctx.year>=2000&&+ctx.year<=2099&&Number.isInteger(+ctx.month)&&+ctx.month>0&&+ctx.month<13,'Mois invalide.');
 close();
 const focus=document.activeElement;
 const host=document.createElement('div'),shadow=host.attachShadow({mode:'open'});
 const dark=document.documentElement.dataset.theme==='dark'||document.body.classList.contains('dark')||getComputedStyle(document.documentElement).colorScheme==='dark';
 shadow.innerHTML='<style>'+css+'</style><dialog class="'+(dark?'dark':'')+'" aria-labelledby="title"><div class="bar"></div><div id="msg" aria-live="polite"></div><main tabindex="-1"></main><footer></footer></dialog>';
 document.body.append(host);
 const $=q=>shadow.querySelector(q),dialog=$('dialog'),main=$('main'),foot=$('footer'),bar=$('.bar'),msg=$('#msg');
 const s=active={focus,host,dialog,rev:0,busy:false,period:periods(ctx),mat:clean(ctx.mat),rows:[],query:'',filter:ctx.mode==='checks'?'checks':'all',mode:'loading'};
 const {call,onSaved}=config;
 function note(text='',err=false){msg.className=err?'error':'';msg.setAttribute('role',err?'alert':'status');msg.textContent=text;}
 const error=e=>{if(active===s)note(e?.message||'Action indisponible. Réessayez.',true);};
 function lock(on){s.busy=on;dialog.setAttribute('aria-busy',S(on));for(const el of shadow.querySelectorAll('button,input,select,textarea')){
   if(on&&!el.disabled){el.disabled=true;el.dataset.wasEnabled='1';}
   if(!on&&el.dataset.wasEnabled){el.disabled=false;delete el.dataset.wasEnabled;}
 }}
 function shell(mode,title,html,actions=''){
  s.mode=mode;note();
  bar.innerHTML=(!s.mat&&['detail','import'].includes(mode)?button('back','‹ Liste','link'):'')+
   '<div class="title"><h1 id="title">'+esc(title)+'</h1><small>'+esc(monthLabel(s.period))+'</small></div>'+
   '<div class="row dates">'+button('prev','‹','square','aria-label="Mois précédent"')+
   '<input type="month" min="2000-01" max="2099-12" aria-label="Mois du congé" value="'+monthKey(s.period)+'">'+
   button('next','›','square','aria-label="Mois suivant"')+'</div>'+button('close','×','square','aria-label="Fermer"');
  main.innerHTML=html;foot.innerHTML=actions;main.scrollTop=0;main.focus({preventScroll:true});
 }
 async function load(mat=s.mat,message=''){
  const seq=++s.rev;s.excel=null;
  shell('loading','Congés','<p role="status" class="empty">Lecture du mois…</p>');
  try{
   const result=await call('list',{...s.period,...(s.mat?{mat:s.mat}:{})});
   if(active!==s||s.rev!==seq)return;
   need(Array.isArray(result?.rows)&&+result.year===s.period.year&&+result.month===s.period.month,'Période ou réponse incorrecte.');
   s.rows=s.mat?result.rows.filter(r=>clean(r.mat)===s.mat):result.rows;
   s.index=uniqueRows(s.rows);
   if(mat){
    const record=s.index.get(mat);
    need(record,'Aucune fiche unique disponible pour ce matricule ce mois.');
    detail(record);
   }else list();
   if(message)note(message);
  }catch(e){
   if(active!==s||s.rev!==seq)return;
   shell('error','Congés','<div class="empty"><p>'+esc(e?.message||'Lecture impossible.')+'</p>'+button('reload','Réessayer')+'</div>');
   if(message)note('Enregistrement accepté. La nouvelle lecture est indisponible.',true);
  }
 }
 function list(){
  ++s.rev;s.excel=null;
  const count=s.rows.filter(r=>checkRow(r,s.period)).length;
  const filters='<div class="tools"><input aria-label="Rechercher un agent" type="search" placeholder="Nom, matricule, équipe" value="'+esc(s.query)+'">'+
   '<select aria-label="État du dossier" id="filter">'+[['all','Tous · '+s.rows.length],['checks','À vérifier · '+count],['planned','Planifiés'],['anniv','Anniversaires']].map(([v,l])=>'<option value="'+v+'" '+(s.filter===v?'selected':'')+'>'+l+'</option>').join('')+'</select>'+
   button('reload','↻','square','aria-label="Actualiser"')+'</div>';
  const may=mode=>s.rows.some(r=>controls(r,mode));
  shell('list','Congés',filters+'<div id="people"></div>',(may('planning')?button('planning','Importer le planning'):'')+(may('amount')?button('amount','Ajuster les avances · Excel','primary'):''));
  draw();
 }
 function draw(){
  const visible=[];
  s.rows.forEach((r,i)=>{
   if(s.query&&!norm([r.mat,r.name,r.team].join(' ')).includes(norm(s.query)))return;
   if(s.filter==='checks'&&!checkRow(r,s.period)||s.filter==='planned'&&!r.start||s.filter==='anniv'&&!isAnniv(r,s.period))return;
   visible.push('<button class="person" data-action="row" data-i="'+i+'"><span><b>'+esc(r.name||'Nom manquant')+'</b><small>'+esc(['MAT '+(r.mat??'—'),r.team].filter(Boolean).join(' · '))+'</small></span>'+
    '<span>'+(r.start?fmtDay(r.start)+' – '+fmtDay(r.end):'Non planifié')+'<small>'+esc(r.start?days(r.days):'Dates du congé')+'</small></span>'+
    '<span>'+esc(days(r.remaining))+'<small>Restants</small></span><span>'+esc(money(r.start?r.advance:null))+'<small>Avance prévue</small></span>'+
    tone(r,s.period)+'<i aria-hidden="true">›</i></button>');
  });
  $('#people').innerHTML=visible.join('')||'<p class="empty">Aucun dossier pour cette sélection.</p>';
 }


 function detail(r){
  s.record=r;
  const unique=s.index.get(clean(r.mat))===r,hasCycle=available(r),ready=unique&&hasCycle;
  const canEdit=ready&&r.can_edit===true,canPay=ready&&r.can_pay===true,closing=isAnniv(r,s.period);
  const canApprove=ready&&closing&&r.can_confirm===true&&typeof r.due==='number'&&r.due>=0&&Number.isFinite(r.due);
  const marker=!unique?'Matricule non unique. Consultation uniquement.':!hasCycle?'Date d’embauche ou cycle manquant. Consultation uniquement.':clean(r.reason);
  const yearMonth=monthKey(s.period),maxDay=new Date(Date.UTC(s.period.year,s.period.month,0)).getUTCDate();
  const dateAttrs='type="date" min="'+yearMonth+'-01" max="'+yearMonth+'-'+maxDay+'"';
  const nbAttrs='type="number" min="0" step="1" inputmode="numeric" max="30" placeholder="À préciser"';
  const financial=(k,label)=>canPay?field(k,label+' (MRU)',r[k],'type="text" inputmode="decimal" autocomplete="off" placeholder="Non renseigné"'):stat(label,money(r[k]));
  const planning=canEdit?field('start','Début',r.start,dateAttrs)+field('end','Fin incluse',r.end,dateAttrs)+
   field('days','Jours réellement pris',r.days,nbAttrs)+field('worked','Jours travaillés à la place du congé',r.worked,nbAttrs):
   stat('Début',fmtDay(r.start))+stat('Fin incluse',fmtDay(r.end))+stat('Jours de congé',days(r.days))+stat('Travaillés en congé',days(r.worked));
  const hist=Array.isArray(r.history)?r.history:[];
  const heading='<div class="split"><div><h2>'+esc(r.name)+'</h2><small>'+esc(['MAT '+(r.mat??'—'),r.team].filter(Boolean).join(' · '))+'</small></div>'+tone(r,s.period)+'</div>';
  const review=closing?'<section class="block"><h3>Cycle arrivé à échéance · '+fmtDay(r.anniversary)+'</h3><div class="grid">'+
    stat('Jours restants',days(r.closing_days))+stat('Solde du cycle',money(r.closing_balance))+stat('Indemnité proposée',money(r.due))+'</div>'+
    '<p class="hint">L’indemnité inclut le solde dû et les jours travaillés encore impayés sur ce cycle.</p>'+
    (r.reviewed?'<p><span class="tag">Reprise vérifiée</span></p>':canPay?'<label class="check"><input name="reviewed" type="checkbox">Reprise vérifiée · J’ai contrôlé les montants antérieurs de ce cycle.</label>':'')+
    (canPay?'<small>Pour renseigner un versement antérieur, sélectionnez le mois du versement.</small>':'')+'</section>':'';
  const history='<details class="block"><summary>Historique · '+hist.length+'</summary>'+
    (hist.length?hist.map(h=>{
      const at=new Date(h.at);
      const date=h.at&&Number.isFinite(at.getTime())?at.toLocaleString('fr-FR',{timeZone:'UTC',dateStyle:'short',timeStyle:'short'})+' UTC':'Date inconnue';
      return '<div class="record"><b>'+esc(h.action)+'</b><small> · '+esc([h.who,date].filter(Boolean).join(' · '))+'</small>'+(h.note?'<p>'+esc(h.note)+'</p>':'')+'</div>';
    }).join(''):'<p class="hint">Aucun mouvement enregistré.</p>')+'</details>';
  shell('detail','Congé individuel',heading+
    '<div class="totals">'+stat('Cycle en cours',fmtDay(r.cycle))+stat('Anniversaire',fmtDay(r.anniversary))+stat('Jours restants',days(r.remaining))+stat('Base annuelle',money(r.base))+stat('Solde en cours',money(r.balance))+'</div>'+
    (marker?'<p class="notice warn">'+esc(marker)+'</p>':'')+
    '<form id="record"><section class="block"><h3>Planning · '+esc(monthLabel(s.period))+'</h3><div class="grid">'+planning+'</div></section>'+
    '<section class="block"><h3>Avance et versements du mois</h3><div class="grid">'+financial('advance','Avance prévue')+financial('sent','Avance versée')+financial('paid','Travail en congé versé')+'</div>'+
    (canPay?'<p class="hint">'+(!r.start?'Avance indicative tant que le départ n’est pas planifié. ':'')+'Saisissez 0 pour confirmer qu’aucun montant n’a été versé. Une case vide reste à vérifier.</p>':'')+'</section>'+
    review+(r.note?'<p class="record">Dernière note · '+esc(r.note)+'</p>':'')+
    (canEdit||canPay||canApprove?'<section class="block"><label>Observation<textarea maxlength="400" name="note" rows="2" placeholder="Motif requis pour tout écart"></textarea></label><div class="row">'+button('partial','Congé partiel','link')+button('service','Nécessité de service','link')+'</div></section>':'')+
    '</form>'+history,
    (canApprove?button('confirm','Vérifier l’indemnité'):'')+(canEdit||canPay?button('save','Enregistrer','primary'):'')+
    (!canEdit&&!canPay&&!canApprove?'<small>Consultation uniquement</small>':''));
 }
 async function commit(action,body,mat,message){
  need(!s.busy,'Enregistrement en cours.');
  const rev=++s.rev,period={...s.period};lock(true);note('Enregistrement…');
  try{
   const result=await call(action,{...period,...body});
   if(active!==s||s.rev!==rev)return;
   need(result?.ok===true,result?.error||'La mise à jour a échoué.');
   lock(false);s.dirty=false;
   try{Promise.resolve(onSaved?.({...period,action})).catch(()=>{});}catch{}
   if(active===s)await load(mat,message);
  }catch(e){if(active===s&&s.rev===rev){lock(false);error(e);}}
 }
 function checkApproval(){
  const r=s.record;
  need(s.index.get(clean(r.mat))===r&&available(r)&&r.can_confirm===true&&isAnniv(r,s.period)&&Number.isFinite(r.due)&&r.due>=0,'Cette indemnité ne peut pas être confirmée.');
  need(!s.dirty,'Enregistrez les modifications avant la confirmation.');
  const note=clean($('#record textarea').value);
  need(note.length<=400,'Note trop longue.');
  return {mat:r.mat,version:r.version,note};
 }
 function startImport(mode){
  const plan=mode==='planning';
  s.excel={mode,book:null,lines:[]};
  shell('import',plan?'Importer le planning':'Ajuster les avances',
   '<div class="split"><h2>'+esc(monthLabel(s.period))+'</h2>'+button('template','Télécharger le modèle')+'</div>'+
   '<section class="block"><p>'+(plan?'Matricule, nom complet, début et fin incluse ou durée en jours. Une tranche par agent et par mois.':'Matricule, nom complet et montant prévu en MRU. Indiquez un motif par ligne ou un motif commun.')+'</p>'+
   '<small>Les matricules et les noms doivent correspondre au même dossier. Laissez les lignes inchangées vides. Remplacez les formules par leurs valeurs.</small>'+
   '<label>Classeur Excel · .xlsx, 8 Mo maximum<input type="file" id="upload" accept=".xlsx"></label><div id="sheets"></div></section>'+
   '<div id="preview"></div>', '<small id="selected">Aucune ligne sélectionnée</small>'+button('import','Enregistrer la sélection','primary','disabled'));
 }
 const picks=()=>Array.from(shadow.querySelectorAll('[data-line]:checked'),el=>s.excel.lines[+el.dataset.line]?.item).filter(Boolean);
 function countPicks(){
  const count=picks().length;
  $('#selected').textContent=count+' ligne'+(count>1?'s sélectionnées':' sélectionnée');
  $('[data-action="import"]').disabled=!count;
 }
 function clearPreview(){
  s.excel.lines=[];$('#preview').innerHTML='';countPicks();note();
 }
 async function review(which){
  const rev=++s.rev,{book,mode}=s.excel;
  clearPreview();if(!book||which==='')return;
  need(Number.isInteger(+which)&&book.sheets[+which],'Choisissez une feuille.');
  note('Contrôle du fichier…');
  try{
   const matrix=await book.matrix(+which);
   if(active!==s||s.rev!==rev)return;
   const lines=s.excel.lines=preview(matrix,s.rows,mode,s.period,book.epoch1904);
   const valid=lines.filter(l=>l.item).length,bad=lines.filter(l=>l.error).length;
   $('#preview').innerHTML='<h3>Aperçu avant enregistrement</h3><div class="totals">'+stat('Admissibles',valid)+stat('Exclues',bad)+stat('Inchangées',lines.length-valid-bad)+'</div>'+
    (valid?'<label>Note commune aux lignes sans note<textarea id="batchNote" rows="2" maxlength="400"></textarea></label>'+
     '<label class="check"><input type="checkbox" id="all">Sélectionner les lignes admissibles</label>':'')+
    lines.map((l,i)=>'<div class="record"><label class="check">'+(l.item?'<input type="checkbox" data-line="'+i+'">':'')+
     '<span>'+esc([l.no,l.mat,l.name].filter(Boolean).join(' · '))+'</span></label>'+
     (l.error?'<span class="tag warn">'+esc(l.error)+'</span>':'<p>'+esc(l.detail)+'</p><small>'+esc(l.skip||l.item?.note||'')+'</small>')+'</div>').join('');
   note(valid?'Choisissez les lignes à enregistrer.':'Aucune modification admissible.',!valid);
  }catch(e){if(active===s&&s.rev===rev)error(e);}
 }
 async function upload(file){
  const rev=++s.rev;s.excel.book=null;clearPreview();$('#sheets').innerHTML='';
  if(!file)return;
  need(/\.xlsx$/i.test(file.name)&&file.size>0&&file.size<=8*1024*1024,'Sélectionnez un fichier .xlsx de 8 Mo maximum.');
  note('Lecture du classeur…');
  try{
   const book=await workbook(await file.arrayBuffer());
   if(active!==s||s.rev!==rev)return;
   s.excel.book=book;
   if(book.sheets.length===1)await review(0);
   else{
    note();$('#sheets').innerHTML='<label>Feuille à importer<select id="sheet"><option value="">Choisir la feuille du mois</option>'+
     book.sheets.map((v,i)=>'<option value="'+i+'">'+esc(v.name)+'</option>').join('')+'</select></label>';
   }
  }catch(e){if(active===s&&s.rev===rev)error(e);}
 }
 function download(){
  const {mode}=s.excel,a=document.createElement('a');
  const url=URL.createObjectURL(template(mode,s.rows));
  a.href=url;a.download=(mode==='planning'?'planning-conges':'avances-conges')+'-'+monthKey(s.period)+'.xlsx';
  main.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 function canExit(){return !s.busy&&(!s.dirty||global.confirm('Quitter sans enregistrer les modifications ?'));}
 function changePeriod(period){
  const el=$('input[type=month]');
  if(period.year<2000||period.year>2099||!Number.isInteger(period.month)||period.month<1||period.month>12){
   el.value=monthKey(s.period);note('Choisissez un mois entre 2000 et 2099.',true);return;
  }
  if(!canExit()){el.value=monthKey(s.period);return;}
  const mat=s.mode==='detail'?clean(s.record.mat):s.mat;
  s.period=period;s.dirty=false;return load(mat);
 }
 function act(btn){
  if(!btn||btn.disabled||active!==s||s.busy)return;
  const action=btn.dataset.action;
  switch(action){
   case 'close':if(canExit())close();return;
   case 'back':if(canExit()){s.dirty=false;list();}return;
   case 'reload':return load();
   case 'prev':case 'next':return changePeriod(periods(s.period,action==='prev'?-1:1));
   case 'row':return detail(s.rows[+btn.dataset.i]);
   case 'planning':case 'amount':return startImport(action);
   case 'template':return download();
   case 'import':{
    const items=importItems(picks(),$('#batchNote')?.value,s.excel.mode);
    return commit('save',{items},'','Import enregistré · '+items.length+' dossier(s).');
   }
   case 'partial':case 'service':{
    const el=$('#record textarea'),why=action==='partial'?'Congé partiel au lieu de congé complet':'Nécessité de service';
    if(!el.value.includes(why))el.value=[clean(el.value),why].filter(Boolean).join(' · ');
    el.focus();return;
   }
   case 'save':{
    const f=$('#record');if(!f.reportValidity())return;
    const item=formChanges(s.record,Object.fromEntries(new FormData(f)),s.period);
    return commit('save',{items:[item]},clean(item.mat),'Congé enregistré.');
   }
   case 'confirm':{
    checkApproval();
    const r=s.record;
    foot.innerHTML='<small>'+esc(r.name)+' · '+esc(money(r.due))+' · Validation comptable sans virement</small>'+button('cancel','Annuler')+button('approve','Confirmer l’indemnité','primary');
    $('[data-action="approve"]').focus();return;
   }
   case 'cancel':foot.innerHTML=button('confirm','Vérifier l’indemnité')+((s.record.can_edit||s.record.can_pay)?button('save','Enregistrer','primary'):'');return;
   case 'approve':return commit('confirm',checkApproval(),clean(s.record.mat),'Indemnité confirmée. Aucun virement effectué.');
  }
 }
 dialog.addEventListener('submit',e=>e.preventDefault());
 dialog.addEventListener('cancel',e=>{e.preventDefault();if(canExit())close();});
 dialog.addEventListener('click',async e=>{try{await act(e.target.closest('[data-action]'));}catch(err){error(err);}});
 dialog.addEventListener('input',e=>{
  const t=e.target;
  if(t.type==='search'){s.query=t.value;draw();}
  else if(t.closest('#record')&&t.name!=='note')s.dirty=true;
 });
 dialog.addEventListener('change',async e=>{
  const t=e.target;
  try{
   if(t.type==='month'){
    const m=t.value.match(/^(\d{4})-(\d{2})$/);
    return changePeriod({year:m?+m[1]:0,month:m?+m[2]:0});
   }
   if(t.id==='filter'){s.filter=t.value;draw();}
   if(t.id==='upload')await upload(t.files[0]);
   if(t.id==='sheet')await review(t.value);
   if(t.id==='all'||t.dataset.line!=null){
    const boxes=Array.from(shadow.querySelectorAll('[data-line]'));
    if(t.id==='all')for(const b of boxes)b.checked=t.checked;
    $('#all').checked=boxes.every(b=>b.checked);
    $('#all').indeterminate=!$('#all').checked&&boxes.some(b=>b.checked);
    countPicks();
   }
  }catch(err){error(err);}
 });
 dialog.showModal();
 return load();
}
function importItems(picks,note,mode){
 need(picks.length,'Sélectionnez au moins une ligne admissible.');
 const common=clean(note);
 need(common.length<=400,'Note commune trop longue.');
 return picks.map(item=>{
  const reason=item.note||common;
  need(mode!=='amount'||reason,'Indiquez un motif pour chaque avance ou une note commune.');
  return {...item,...(reason?{note:reason}:{})};
 });
}
global.EPSLeave={bind(options){need(typeof options?.call==='function','Service des congés indisponible.');config=options;},open,close};
})(window);
