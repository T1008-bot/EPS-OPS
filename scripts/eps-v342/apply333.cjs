'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(file,'utf8');
const part=f=>read(path.join(__dirname,f));
function modify(file,fn){
 const target='dist/'+file;
 let s=read(target);
 const replace=(a,b,n=1)=>{
  if(s.split(a).length!==n+1)throw Error(file+' · motif inattendu '+a.slice(0,92));
  s=s.split(a).join(b);
 };
 const slice=(start,end,newText)=>{
  const a=s.indexOf(start),b=s.indexOf(end,a+1);
  if(a<0||b<0)throw Error('Segment introuvable '+start);
  replace(s.slice(a,b),newText);
 };
 fn(replace,slice);
 if(file.endsWith('.js'))new vm.Script(s,{filename:file});
 fs.writeFileSync(target,s);
}
modify('eps-app-v266-1.js',r=>{
 for(const [old,v] of JSON.parse(part('vols333.json')))r(old,v);
 r('CAB.action(cabId||v.id,"Nettoyage cabine","p")','CAB.action(cabId||v.id,CAB.keyOf(v.numero)==="mai"?"Nettoyage cabine · A Transit":"Nettoyage cabine","p",CAB.keyOf(v.numero)==="mai")');
});
modify('eps-app-v266-2.js',r=>{
 r('Cabine MAI · B et Z','Cabine MAI · A, B et Z');
 r('Cabine MAI · Transit','Cabine MAI · A Transit');
});
modify('eps-app-v266-4.js',(r,slice)=>{
 r('async function open(vid){','async function open(vid,choixA=false){');
 r('  state=r;state.initialCompany=r.d.company;',[
 '  if(choixA&&keyOf(r.d.num)==="mai"&&!r.done&&!r.d.service&&!r.d.answers.flat().some(Boolean)){',
 '   r.d.service="Transit";selectSheet(r);',
 '  }',
 '  state=r;state.initialCompany=r.d.company;'].join('\n'));
 r('repaint();panel.showModal();panel.scrollTop=0;','repaint();panel.showModal();panel.scrollTop=0;return true;');
 r('const action=(id,txt,cl="")=>','const action=(id,txt,cl="",choixA=false)=>');
 r('data-a="cabopen" data-i="${E(id)}"','data-a="cabopen" data-transit="${choixA?1:0}" data-i="${E(id)}"');
 r('cabopen:b=>CAB.open(b.dataset.i),','cabopen:b=>CAB.open(b.dataset.i,b.dataset.transit==="1"),');
 r('<option ${d.service===t?"selected":""}>${t}</option>','<option value="${t}" ${d.service===t?"selected":""}>${t==="Transit"&&keyOf(d.num)==="mai"?"Type A · Transit":t}</option>');
 slice('function makePDF(p,d,brand,draft=false){','const css303=',part('generateur.js')+'\n'+part('transit.js')+'\n'+part('partage333.js')+'\n');
 r('<div class="grid"><button class="primary" id="newB">','<div class="grid" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:6px"><button class="primary" id="newA">+ A · Transit</button><button class="primary" id="newB">');
 r('margin-top:18px">Fiches et brouillons</h2>','margin-top:18px">Fiches et brouillons B et Z</h2><p>Les rapports A sont accessibles par date et par vol dans « A · Transit ».</p>');
 r("  for(const k of ['B','Z'])$('new'+k).onclick=", "  $('newA').onclick=()=>transit333();\n  for(const k of ['B','Z'])$('new'+k).onclick=");
 r('Signer après envoi</label>','Signer plus tard</label>');
 r("+(z?'Responsable absent ? Cochez « Signer après envoi ». L’invitation sera envoyée si son adresse est configurée et la diffusion active. Sinon, partagez le lien depuis la fiche validée. ':'')+'Modifier les contrôles ou les informations de l’intervention efface les signatures.", "+'Pour signer hors EPS, laissez les signatures manquantes vides et utilisez « PDF à signer ». Vous pouvez le faire dès le brouillon, sans validation ni envoi automatique. Modifier la fiche efface les signatures saisies dans EPS.");
 r('<button id="pdf">Aperçu PDF</button>','<button id="pdf">PDF à signer</button>');
 r("$('status').textContent=d.people.filter", "if($('pdf'))$('pdf').textContent=d.people.some(x=>!x.ink)?'PDF à signer':'PDF';\n $('status').textContent=d.people.filter");
 r('Effacer cette signature pour la recueillir après envoi ?','Effacer cette signature pour la recueillir plus tard ?');
 r('Valider cette fiche ? Les données seront verrouillées. La diffusion suivra vos réglages.', 'Valider et verrouiller cette fiche dans EPS ? La diffusion suivra vos réglages. Pour transmettre uniquement un fichier, annulez et choisissez le bouton PDF.');
 r('<button data-link="','<details><summary>Autre option · signature en ligne</summary><button data-link="');
 r('id="url\'+i+\'">\':\'<b>', 'id="url\'+i+\'"></details>\':\'<b>');
 slice(" $('pdf').onclick=async()=>{\n  try{\n   enable(false);const draft=editable()",'\n}\nreturn {open,list,archive,materiel};', " $('pdf').textContent=d.people.some(x=>!x.ink)?'PDF à signer':'PDF';\n $('pdf').onclick=fichier333;");
});
modify('index.html',r=>r('330-programme','333-cabine',5));
modify('sw.js',r=>r('330-programme','333-cabine'));
console.log('EPS 333 · Cabine, PDF et horaires');
