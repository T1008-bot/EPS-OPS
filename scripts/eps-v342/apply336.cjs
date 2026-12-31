'use strict';
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const read=file=>fs.readFileSync(file,'utf8');
let html=read('dist/index.html'),app=read('dist/eps-app-v266-1.js'),sw=read('dist/sw.js');
const change=(s,a,b,n=1)=>{if(s.split(a).length!==n+1)throw Error('Base EPS différente · '+a.slice(0,38));return s.split(a).join(b)};
const from=app.indexOf('let reprise335=0,'),until=app.indexOf('async function session335()',from);
if(from<0||until<0||!app.slice(from,until).includes('Connexion en attente'))throw Error("Bloc d'ouverture v335 absent");
app=app.slice(0,from)+read(path.join(__dirname,"reprise336.js"))+"\n"+app.slice(until);
html=change(html,'  setTimeout(retry,12000);','  window.epsRetrySplash336=retry;\n  setTimeout(retry,12000);');
html=change(html,'335-ouverture','336-acces',5);
sw=change(sw,'335-ouverture','336-acces');
const urls=[...html.matchAll(/<script src="(\/[^"]+\.js(?:\?v=336-acces)?)"><\/script>/g)].map(x=>x[1]);
if(urls.length!==6||!urls.includes('/supabase-2.45.4.js'))throw Error('Scripts de démarrage');
const before='<link rel="preconnect" href="https://cdn.jsdelivr.net">';
html=change(html,before,urls.map(u=>'<link rel="preload" as="script" href="'+u+'">').join('\n'));
if(app.includes('eps-reprise')||app.includes('Connexion en attente'))throw Error('Écran de reprise présent');
for(const [file,s] of Object.entries({'index.html':html,'eps-app-v266-1.js':app,'sw.js':sw})){
 if(file.endsWith('.js'))new vm.Script(s,{filename:file});
 fs.writeFileSync('dist/'+file,s);
}
console.log("EPS v336 · ouverture directe, ressources d’entrée chargées en parallèle");
