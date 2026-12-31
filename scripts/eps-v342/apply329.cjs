const fs=require("node:fs"),file="dist/eps-app-v266-1.js"
let s=fs.readFileSync(file,'utf8')
function one(a,b,n=1){if(s.split(a).length!==n+1)throw Error("occurrence "+a);s=s.split(a).join(b)}
function block(a,b,content){const i=s.indexOf(a),j=s.indexOf(b,i+1);if(i<0||j<0)throw Error(a);s=s.slice(0,i)+content+s.slice(j)}
function plan329(v,a){
 // Un créneau de recherche n'est pas une heure annoncée. Un mouvement radar seul n'est pas un horaire programmé.
 const p=v.fr24_reperes?.programme329, t=Date.parse(v.heure_prevue),sta=Date.parse(p?.sta)
 const h=volHeureConnue(a?.heure_prevue)
 if(Number.isFinite(sta)&&sta===t&&(!h||!a?.importe_le||Date.parse(a.importe_le)<=Date.parse(p.lu_le)))return volHeureConnue(p.sta)
 if(h)return h
 if(v.source==="manuel"||v.fr24_reperes?.fenetre329==="allocation_datee")return volHeureConnue(v.heure_prevue)
 return ""
}
function estime329(v,a){
 const h=volHeureConnue(a?.heure_estimee),p=v.fr24_reperes?.programme329
 // Ne pas réafficher l'estimation de la capture après un import plus récent ou une réception en direct.
 if(p?.eta && Date.parse(p.eta)===Date.parse(v.heure_estimee) && Date.parse(a?.importe_le)>Date.parse(p.lu_le) && v.phase!=="live")return h
 return volHeureConnue(v.heure_estimee)||h
}
function ligne329(v,a,status){
 const h=volHoraire(v,a),st=plan329(v,a)
 const event=h&&(/^(ATA|ATD|On Block|Off Block)$/.test(h[0]))
 if(event)return `<b class="${h[1].includes("≈")?"approx324":""}">${E(h.join(" "))}</b>`
 const et=status[2]===0?"":estime329(v,a)
 const left=st?`<b>ST${v.sens} ${E(st)}</b>`:""
 const right=et?`<b class="eta329">ET${v.sens} ${E(et)}</b>`:""
 return left||right?`<span class="pair329">${left}${right}</span>`:`<span class="manque329">${v.sens==="A"?"Arrivée":"Départ"} · ${status[2]===0?"annulé"+(v.sens==="A"?"e":""):"heure à confirmer"}</span>`
}
function route329(a,b){
 const flights=[a,b].filter(Boolean),cities=[],codes=[]
 for (const x of flights){
   const c=ap(x.provenance_destination)
   const city=({ALG:'Alger',LPA:'Grande Canarie',FEZ:'Fès',EMN:'Néma',OUZ:'Zouérate',TER:'Terceira'})[c]||VILLE[c]
   if(city&&!cities.includes(city))cities.push(city)
   if(x.sens==='A')codes.push(c)
 }
 codes.push("NKC")
 for(const x of flights)if(x.sens==='D')codes.push(ap(x.provenance_destination))
 return E(codes.join(' → '))+(cities.length?` <span class="city329">· ${E(cities.join(' / '))}</span>`:"")
}
const entry='function volHoraire(v, allocation) {'
one(entry,[plan329,estime329,ligne329,route329].map(f=>f.toString()).join('\n')+'\n'+entry)
one('const estime=volHeureConnue(v.heure_estimee)||volHeureConnue(allocation?.heure_estimee);','const estime=estime329(v,allocation);')
one('const prevu=volHeureConnue(allocation?.heure_prevue)||volHeureConnue(v.heure_prevue);','const prevu=plan329(v,allocation);')
one('const a=alloc(v),h=volHeureConnue(a?.heure_prevue);','const a=alloc(v),h=plan329(v,a);')
one('return h&&a.jour?Date.parse(a.jour+"T"+h+":00Z"):Date.parse(v.heure_prevue);','return h?volInstant(h,Date.parse(v.heure_prevue)):Date.parse(v.heure_prevue);')
one('v.fr24_reperes?.mediane?.heure,v.verif_le','v.fr24_reperes?.mediane?.heure,v.fr24_reperes?.programme329?.sta,v.provenance_destination,v.source,v.verif_le')
one('select("id,numero,sens,heure_prevue,heure_bloc_eps,heure_reelle,heure_estimee,phase,statut,fr24_reperes,verif_le,immat,type_appareil,confirme")','select("id,numero,sens,heure_prevue,heure_bloc_eps,heure_reelle,heure_estimee,phase,statut,fr24_reperes,verif_le,immat,type_appareil,confirme,provenance_destination,source")')
one('const std=volInstant(a?.heure_prevue,base);\n const plan=Number.isFinite(std)?std:v.source!=="fr24"?base:null;','const std=volInstant(plan329(v,a),base);\n const plan=Number.isFinite(std)?std:null;')
one('prev=volHeureConnue(a?.heure_prevue)||volHeureConnue(x.heure_prevue);','prev=plan329(x,a);')
one('ETA = volHeureConnue(v.heure_estimee)||volHeureConnue(AL0?.heure_estimee), SCH = volHeureConnue(AL0?.heure_prevue)||volHeureConnue(v.heure_prevue);','ETA = estime329(v,AL0), SCH = plan329(v,AL0);',2)
one('ok:id?"Vérification des horaires terminée.":"Horaires du programme vérifiés."','ok:id?"Suivi du vol actualisé.":"Suivi actualisé. Les horaires manquants restent à confirmer."')
block('const volEta =','// Ne jamais transformer un horaire',`const volEta=(v,a)=>estime329(v,a)||null;
const volSch=plan329;
`)
one('const prevu = volInstant(a?.heure_prevue,base);\n  const sd = Number.isFinite(prevu) ? prevu : base;','const sd=volInstant(plan329(v,a),base);')
one('const df = (volInstant(reel,sd) - sd) / 60000;','const df = (volInstant(reel,base) - sd) / 60000;')
one('const eta = volHeureConnue(v.heure_estimee) ? v.heure_estimee : a?.heure_estimee;',`const h=estime329(v,a),eta=h&&h===volHeureConnue(v.heure_estimee)?v.heure_estimee:h;`)
one('const nw = Date.now(), estimation = volInstant(eta,sd);','const nw = Date.now(), estimation = volInstant(eta,base);')
one('return ["Prévu", "info", 2];','if(!Number.isFinite(attendu))return ["À confirmer","warn",2];\n  return ["Prévu", "info", 2];')
one('!v.confirme && vSpecial(v, RG)','!v.confirme && !v.fr24_reperes?.programme329?.sta && vSpecial(v, RG)')
block('const tm = v => { const h=st[','const bg = x =>',`const tm = v => ligne329(v,alo(v),st[v===a?0:1]); `)
one('class="bd ${x[1]}">${x[0]}</span>\`; return \`<tr class="vr"', 'class="bd ${x[1]}">${x[2]===4?"En vol":x[0]}</span>\`; return \`<tr class="vr"')
block('${one ? (a.sens == "A" ? ap(a.provenance_destination) + " → NKC"', '</td><td>${bg(st[0])}', '${route329(a,b)}')
one('<b>STA / STD</b> indiquent les horaires prévus et <b>ETA / ETD</b> les estimations.', '<b>STA / STD</b> indiquent le programme daté, <b>ETA / ETD</b> les estimations. « À confirmer » indique une heure manquante.')
one('${hm(tv(v)).replace("h", ":")}', '${E(volHoraire(v,volAllocation(v,VSP.alloc||[]))?.[1]||"—")}')
one('VSP = { d, f, L: SPX };','VSP = { d, f, L: SPX,alloc:ALC||[] };')
new Function(s)
fs.writeFileSync(file,s)
let html=fs.readFileSync("dist/index.html","utf8").replaceAll("328-rh","329-vols")
html=html.replace('</head>',`<style>
.vt .pair329{display:inline-flex;flex-wrap:wrap;align-items:baseline;gap:1px 12px;font-variant-numeric:tabular-nums}
.vt .pair329 b{white-space:nowrap}.vt .eta329{color:var(--p)}
.vt .manque329{font-size:13px;font-weight:640;color:var(--m)}
.vt .city329{white-space:normal;overflow-wrap:anywhere}
@media(max-width:760px){.vt tr.vr td:first-child{line-height:1.46}.vt tr.vr td:nth-child(6) .bd{margin-block:1px}.vt tr.vr td:nth-child(2) button.lk{margin:0;padding:1px 0}}
</style></head>`)
fs.writeFileSync("dist/index.html",html)
fs.writeFileSync("dist/sw.js",fs.readFileSync("dist/sw.js","utf8").replace("eps-ops-v328-rh","eps-ops-v329-vols"))
console.log("EPS 329 OK")
