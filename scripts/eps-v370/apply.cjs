'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const part=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
const files=[1,2,3,4].map(n=>'dist/eps-app-v266-'+n+'.js');
const out=Object.fromEntries(files.map(f=>[f,fs.readFileSync(f,'utf8')]));
for(const feature of ['demandes','lecture','discipline'])require('./'+feature+'.cjs')(out,part);
let first=out[files[0]];
function once(from,to){
  if(!from||first.split(from).length!==2)throw Error('Fiche 370 · repère inattendu '+String(from).slice(0,80));
  first=first.replace(from,()=>to);
}
const old=first.split('\n').find(s=>s.includes('data-a="demnew"')&&s.includes('+ Dossier disciplinaire'));
once(old,'$'+'{ficheFooter370()}' + String.fromCharCode(96)+';');
once('  const cl = () => $("#md").classList.remove("on"); $("#no").onclick = cl; $("#no2").onclick = cl;\n  $("#mf").onsubmit = e => e.preventDefault();\n  $("#md").classList.add("on");\n}\nconst EVR',
     '  ficheBind370();\n  $("#mf").onsubmit = e => e.preventDefault();\n  $("#md").classList.add("on");\n}\nconst EVR');
once('async function fiche(mat, k) {',part('fiche.js')+'\nasync function fiche(mat, k) {\n  if(String(FC?.a?.matricule)!==String(mat))discForget370();');
const disc=first.split('\n').find(s=>s.startsWith('  if (k == "disc") return '));
if(!disc?.includes('PDF signé'))throw Error('Historique disciplinaire introuvable');
once(disc,disc.replace('</button></div>', '</button>$'+'{discCase370(x)}</div>'));
out[files[0]]=first;
for(const f of files){new vm.Script(out[f]);fs.writeFileSync(f,out[f]);}
for(const file of ['dist/index.html','dist/sw.js']){
  let src=fs.readFileSync(file,'utf8');
  if(!src.includes('369-conges'))throw Error('Cache 369 introuvable');
  if(file.endsWith('html')){
    if(src.split('</head>').length!==2)throw Error('Entête HTML inattendue');
    src=src.replace('</head>',()=>'<style id="styles370">\n'+['fiche','discipline','demandes'].map(n=>part(n+'.css')).join('\n')+'</style>\n</head>');
  }
  fs.writeFileSync(file,src.replaceAll('369-conges','370-fiche-agent'));
}
console.log('EPS 370 · Fiche agent, demandes RH et documents disciplinaires');
