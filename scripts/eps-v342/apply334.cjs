'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const part=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
function edit(file,fn){
 let src=fs.readFileSync('dist/'+file,'utf8');
 function r(from,to,n=1){
  if(src.split(from).length!==n+1)throw Error('Révision incompatible : '+file+' · '+from.slice(0,75));
  src=src.split(from).join(to)
 }
 function section(a,b,txt){
  let i=src.indexOf(a),j=src.indexOf(b,i+1);
  if(i<0||j<0)throw Error('Bloc introuvable '+a);
  r(src.slice(i,j),txt)
 }
 fn(r,section);
 if(file.endsWith('.js'))new vm.Script(src,{filename:file});
 fs.writeFileSync('dist/'+file,src)
}
edit('eps-app-v266-4.js',(r,section)=>{
 section('function formulaire333(p,fields)','// Les fiches de transit restent',part('pdf334.js')+'\n');
 r("aSigner=snap.people.some(x=>!x.ink)","aSigner=reste334(snap)");
 r("!snap.team?.trim()?(snap.type==='B'?'prestataire':'équipe'):''","snap.type==='B'&&!snap.team?.trim()?'prestataire':'',responsable334(snap)&&!responsable334(snap).ink?'signature EPS':''");
 r('Complétez les champs avant la première signature. Chaque signataire enregistre le même fichier et le transmet au suivant.',"'+(canEdit?'Complétez les champs avant de signer.':responsable334(snap)?.ink?'Le visa EPS est inclus. Le PDF est prêt pour MAI.':'Le PDF est prêt pour MAI.')+' Chaque signataire enregistre le même fichier et le transmet au suivant.");
 r("Le PDF peut être joint à un mail. La fiche EPS reste inchangée. Les signatures externes restent dans le fichier.","Joignez le PDF à votre message. Les signatures ajoutées au fichier ne sont pas recopiées dans EPS.");
 r("root.innerHTML='<style>'+css303+'</style><main", "root.innerHTML='<style>'+css303+"+JSON.stringify(part('mai334.css'))+"+'</style><main");
 r("version:snap.version,doc:JSON.parse(JSON.stringify(d))","version:snap.version,remise:final?'pdf':undefined,doc:JSON.parse(JSON.stringify(d))");
 r("row=found;d=row.doc;rev=0;dirty=false;vis++;show();","row=found;d=row.doc;rev=0;dirty=false;vis++;if(editable())brouillon334();show();");
 r("d.plane,d.flight,d.team,d.staff+' agents'","d.plane,d.flight,d.type==='B'?d.team:'',d.staff+' agents'");
 r("$('pdf').textContent=d.people.some(x=>!x.ink)?'PDF à signer':'PDF';","$('pdf').textContent=reste334(d)?'PDF à signer':'PDF';",2);
 section(" $('status').textContent=d.people.filter","function editor(){",[
 " const n=d.type==='Z'?0:1,visas=d.people.slice(n),left=visas.filter(x=>!x.ink).length;",
 " $('status').textContent=left?left+(left>1?' signatures à recueillir sur le PDF':' signature à recueillir sur le PDF'):'Signatures MAI recueillies';",
 "}",part('visa334.js'),""
 ].join('\n'));
 r("field('team',z?'Prestataire / Équipe':'Prestataire / Agent')+field('staff','Nombre d’agents','number')+'</div><p>Durée calculée · <strong id=\"duration\"></strong></p></section>'", "(z?'':'<div>'+field('team','Prestataire / Agent')+'</div>')+(z?'<div class=\"staffRow\">':'')+field('staff','Nombre d’agents','number')+(z?'<div class=\"duree334\">Durée<strong id=\"duration\"></strong></div></div></div>':'</div><p>Durée calculée · <strong id=\"duration\"></strong></p>')+'</section>'");
 section(" '<h2>'+(z?'Réception et témoignage conjoint'", " root.querySelectorAll('[data-f]').forEach",[
 " cadreEPS334()+",
 " '<div id=\"externe334\" class=\"hint\"><b id=\"status\"></b><br>Valider verrouille la fiche et prépare le PDF à transmettre. Si un représentant MAI est présent, il peut signer ci-dessous.</div>'+",
 " roles[d.type].map(externe334).join(''),'<button id=\"pdf\">PDF à signer</button><button id=\"draft\">Enregistrer</button><button id=\"submit\" class=\"primary\">Valider</button>');",
 " const clearEps=visaEPS334(),clears=visasExternes334();",
 " function changed(){",
 "  const had=!!responsable334(d).ink||d.people.some(x=>x.ink);",
 "  if(responsable334(d).ink)clearEps();",
 "  clears.forEach((clear,i)=>{if(clear&&d.people[i].ink)clear()});",
 "  refresh();schedule();if(had)message('Intervention modifiée. Les signatures doivent être renouvelées.',true)",
 " }",""
 ].join('\n'));
 r("  d[el.dataset.f]=el.value;changed()","  if(el.value===d[el.dataset.f])return;\n  el.removeAttribute('aria-invalid');d[el.dataset.f]=el.value;changed()");
 r("  d.answers[g][i]=b.textContent;", "  b.closest('.group').removeAttribute('aria-invalid');d.answers[g][i]=b.textContent;");
 section(" $('submit').onclick=async()=>{\n  try{\n   const problem=issue()", "async function link(i){", " $('submit').onclick=valider334;\n refresh()\n}\n");
 r("   '<section id=\"retours\" hidden></section>'+roles", "   (d.type==='Z'&&d.eps?'<section><h3>Responsable EPS</h3><b>'+esc(d.eps.name)+'</b><p>Signé le '+esc(d.eps.at)+'</p></section>':'')+\n   '<section id=\"retours\" hidden></section>'+roles");
 r("d.people[i].after?'<div class=\"waiting\">", "d.people[i].after?d.remise==='pdf'||d.type==='B'?'<div class=\"waiting\">À signer sur le PDF</div>':'<div class=\"waiting\">");
});
edit('index.html',r=>r('333-cabine','334-visa',5));
edit('sw.js',r=>{
 r('333-cabine','334-visa');
 r('const local=()=>caches.match("/");','const local=()=>caches.open(C).then(c=>c.match("/"));');
});
console.log('EPS 334 · responsable et signatures MAI')
