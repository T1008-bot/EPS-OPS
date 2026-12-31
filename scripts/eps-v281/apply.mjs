import fs from 'node:fs'
import path from 'node:path'
export function apply281(source,out){
 const read=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8')
 let s=source
 function replace(a,v){if(s.split(a).length!==2)throw Error('Intégration ambiguë '+a);s=s.replace(a,()=>v)}
 const host=read('host.js')
 replace('async function balCarte() {',host+';\nasync function balCarte() {')
 replace('const B = await balCarte().catch(() => "");','const [B,PC,ALV]=await Promise.all([balCarte(),IV281.summary(0),IV281.summary(2)].map(p=>p.catch(()=>\'<'+'div class="card m">Statistiques indisponibles</div>\')));')
 replace('${t("bal", "🚛", "Camion balayeur", "planning et historique")}</div>${B}', '${t("bal", "🚛", "Camion balayeur", "planning et historique")}${IV281.tiles()}</div>${PC}${B}${ALV}')
 replace('${nx ? `<div class="m" style="margin-top:4px"><b style="color:var(--ok,#15803d)">Prochain passage', '${IV281.enabled()?`<div style="margin:8px 0">${IV281.add(1)}</div>`:""}${nx ? `<div class="m" style="margin-top:4px"><b style="color:var(--ok,#15803d)">Prochain passage')
 replace('const t = today(); if (!BALD) BALD = t;', 'const t = today(); if (!BALD) BALD = t;')
 replace(' : "") + tabs\n    + `<div class="card"><h2 style="margin:0 0 6px">Passages par mois',' : "") + tabs + (IV281.enabled()?`<div class="card">${IV281.add(1)}<button class="btn" data-a="iv281" data-k="1" style="width:100%;margin-top:6px">Statistiques et rapports</button></div>`:"")\n    + `<div class="card"><h2 style="margin:0 0 6px">Passages par mois')
 replace('balpdf(x) { rpdf(x.dataset.i);','balpdf(x) { if(x.dataset.i.startsWith("eps-"))return IV281.open(1,x.dataset.i.slice(4));rpdf(x.dataset.i);')
 replace('balvoir(x) { const r = BALI.find','balvoir(x) { if(x.dataset.i.startsWith("eps-"))return IV281.open(1,x.dataset.i.slice(4));const r = BALI.find')
 s=s.replaceAll('sb.from("balayeur_interventions")','sb.from("eps_passages")')
 replace('Interventions (camion balayeur, désinfection, matériel)','Interventions (désinfection, camion balayeur, autolaveuse, matériel)')
 replace('.concat(cabIT,','.concat(cabIT,RPS==="N"?await IV281.archive(since).catch(()=>[]):[],')
 replace('const ZC = {}; BALI.forEach(x => ZC[bz(x.zone)] = (ZC[bz(x.zone)] || 0) + 1);',`const ZC = Object.create(null);
  for(const x of BALI)for(const area of new Set((x.zone||"").split(" | ").map(bz)))ZC[area]=(ZC[area]||0)+1;`)
 const pest=read('pest.js').replace('/* OPTIONS */',()=>read('edge/options.js').replaceAll('export ',''))
 const js=[...['ui.js','preview.js','operations.js'].map(read),pest].join('\n;\n')
 new Function(js)
 const frame=read('frame.html').replace('</head>',()=>'<style id="pestStyle" media="not all">'+read('pest.css')+'</style></head>').replace('__STYLE__',()=>read('screen.css')).replace('__LOGO__',()=>('data:image/png;base64,'+JSON.parse(read('edge/logo.js').split('logo=')[1]))).replace('__JS__',()=>js)
 fs.writeFileSync(path.join(out,'interventions-281.html'),frame)
 fs.writeFileSync(path.join(out,'eps-traduction-281.js'),read('translator.js'))
 return s
}
