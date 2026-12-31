import {readFileSync} from 'node:fs';
const source=name=>readFileSync(new URL(name,import.meta.url),'utf8').trimEnd();
export function apply323(html){
 function one(old,next,n=1){
  if(html.split(old).length!==n+1)throw Error('v323 · emplacement inattendu '+old.slice(0,72));
  html=html.split(old).join(next);
 }
 function slice(a,b){
  const i=html.indexOf(a),j=html.indexOf(b,i+1);
  if(i<0||j<0)throw Error('v323 · limites absentes '+a);
  return html.slice(i,j);
 }
 // Conserver le rendu natif des messages, y compris les contrôles de partage et de modification.
 const msg=slice("    const mcard = MSGR.includes",'\n    const A0 = v.sens');
 const liens=slice("    const AL = [[/MAURITANIA",'\n    return `${suivi318(');
 const cab=slice('${CAB.writable()||((await CAB.byVol([v.id]))','</div><div class="m">Préremplis')
  .replace('((await CAB.byVol([v.id]))[v.id]?.statut==="fait")','ficheCab')
  .replace('CAB.action(v.id,','CAB.action(ficheCab||v.id,');
 const rotation=source('fiche.js').replace('/*MESSAGES*/',()=>msg).replace('/*LIENS*/',()=>liens).replace('/*CABINE*/',()=>cab);
 one(slice('  async fichehtml(vid, vol, jambes) {','  async volmaj(b)'),"");
 one(slice('  async volfiche(b) {','  wchopen(b)'),"  volfiche:ouvrir323,\n");
 // Le groupe d'accès aux messages lisait directement vols et perdait heure_bloc_eps.
 one(slice('  const standard=ACT.volfiche;', '  const coller=ACT.msgColler;'),"");
 one('if(b?.dataset?.cargo==="1"){','if(b?.dataset?.cargo==="1"||b?.dataset?.cpm==="1"){');
 one('titre.textContent="Ajouter un LDM / CPM";','titre.textContent=b.dataset.cpm?"Ajouter un CPM":"Ajouter un LDM / CPM";');
 one(`if(vCargo(v))f.querySelector('[data-a="msgColler"]').dataset.cargo="1";`,
     `if(v.sens==="D")f.querySelector('[data-a="msgColler"]').dataset.cpm="1";
      else if(vCargo(v))f.querySelector('[data-a="msgColler"]').dataset.cargo="1";`);
 one("const volMessageAttendu = (v,g) => g !== \"PSM\" || !vCargo(v);",
     'const volMessageAttendu=(v,g)=>v.sens==="A"?(g!=="PSM"||!vCargo(v)):g==="CPM";');
 one('return MGRP.map(([g,ks]) => {','return (legs.some(x=>x.sens==="A")?MGRP:[["CPM",["CPM"]]]).map(([g,ks]) => {');
 one('const {data: volRows} = await sb.from("vols").select("*").in("id",ids);','const {data: volRows} = await sb.from("vols_horaires_319").select("*").in("id",ids);');
 one('const VV=volArriveeDabord(volRows), jours=', 'const VV=volArriveeDabord(volRows.filter(v=>volMessageAttendu(v,g)));if(!VV.length)return toast("Ce message concerne l’arrivée.");const jours=');
 one('const fl = v => `<span class="lk" data-a="volfiche" data-i="${E(v.id)}"', 'const fl = v => `<span class="lk" data-a="volfiche" data-i="${E(a.id)}"${b?` data-j="${E(b.id)}"`:""}');
 // Réutiliser le rapprochement du programme pour les liens à un seul identifiant.
 const pairing=slice('  const num = n => +((String(n).match(/',' RW.sort((x, y) => x.k - y.k);');
 one(pairing,'  const RW=grouper323(L,alo,t);');
 one('function heureAffichee319(v){','function grouper323(L,alo,t){\n'+pairing+'\n  return RW;\n}\n'+rotation+'\nfunction heureAffichee319(v){');
 one('&& vSpecial(v, RG) &&','&& !vCargo(v) && vSpecial(v, RG) &&');
 one('const vCargo = v => /^(D0|WT)/.test(vAlias(v.numero)) ||','const vCargo = v => /^(D0|WT|SWT|DHK|DHX|BCS)\\d/.test(vAlias(v.numero)) || /^(DHL|SWIFTAIR)\\b/i.test(v.compagnie||"") ||');
 one('const vCpx = v => { const n = vAlias(v.numero || ""); return /^D0/.test(n) || ["SET", "SIV"].includes(v.compagnie) ? "DHL" : /^WT/.test(n) || v.compagnie == "SWT"','const vCpx = v => { const n = vAlias(v.numero || ""); return /^(D0|DHK|DHX|BCS)/.test(n) || /^(SET|SIV|DHL|DHK|DHX|BCS)\\b/i.test(v.compagnie||"") ? "DHL" : /^(WT|SWT)/.test(n) || /^(SWT|SWIFTAIR)\\b/i.test(v.compagnie||"")');


 one(slice("let veille320=null, attente320=false;","function grouper323("),source("suivi.js")+"\n");
 one(slice("let faTimer317=null, faGeneration317=0;","let demande318=false;"),"");
 one("let L=programme317(vs||[],ALC||[],d,f);","let L=programme317(volsUniques323(vs||[]),ALC||[],d,f);");
 one("memoriser320(L);","memoriser320(vs||[],d,f,ALC);");
 one('if(m.vol_id) return m.vol_id==v.id;','if(m.vol_id) return m.vol_id==v.id||v.alias323?.includes(m.vol_id);');
 one('if(m.sens)return m.sens===v.sens;', 'if(m.sens)return m.sens===v.sens;\n  if(m.type==="PSM"||m.type==="LDM")return v.sens==="A";');
 one('const mdue = v => v.source != "prevision" &&','const mdue = v => (v.source != "prevision"||!!volMesure(v)||!!bloc319(v)) &&');
 one('const etat=res?.error?"erreur":res?.data?.etat;',`let etat=res?.error?"erreur":res?.data?.etat;
  if(etat==="ok"&&res?.data?.non_confirmes?.length)etat="partiel";
  if(etat==="ok"&&id){
   const {data,error}=await sb.from("vols_horaires_319").select("*").in("id",[id]);
   if(error)etat="erreur";
   else if(data?.length&&!volMesure(data[0]))etat=bloc319(data[0])?"bloc":"absent";
  }`);
 one('absent:"Aucun nouvel horaire disponible.",',`absent:"Heure de piste indisponible. Horaire prévu ou estimé conservé.",
   bloc:"Heure au poste disponible. Heure de piste à confirmer.",`);
 one('else faRefresh317();\n  }\n  toast(messages[etat]', 'else faRefresh317();\n  }else if(document.querySelector("#md.on [data-vue323]"))faRefresh317();\n  toast(messages[etat]');
 one('if(!document.hidden&&NAV==="vols")faRefresh317()', 'if(!document.hidden&&(NAV==="vols"||document.querySelector("#md.on [data-vue323]")))faRefresh317()');
 one('${t.description ? `<div class="tcons">', '${t.statut!=="annule"&&/^cargo:[a-z0-9-]+$/i.test(t.modele||"")?`<button class="btn p" type="button" data-a="volfiche" data-i="${E(t.modele.split(":")[1])}">Vol · Rapport Cargo</button>`:""}${t.description ? `<div class="tcons">');
 one('busy:t.statut==="en_cours", action:"epOpen", id:t.id, pdf:r?.pdf_url','busy:t.statut==="en_cours", action:kind==="cargo"?"volfiche":"epOpen", id:kind==="cargo"?id:t.id, pdf:r?.pdf_url');
 one('sb.from("vols").select("id,numero,sens,compagnie,immat,type_appareil,provenance_destination,heure_prevue,heure_estimee,heure_reelle,statut,source,confirme,decolle_le,phase").gte("heure_prevue", s0.toISOString())','sb.from("vols_horaires_319").select("id,numero,sens,compagnie,immat,type_appareil,provenance_destination,heure_prevue,heure_estimee,heure_reelle,statut,source,confirme,decolle_le,phase,verif_le,heure_bloc_eps,fr24_reperes").gte("heure_prevue", s0.toISOString())');
 // Lors de la saisie, reprendre la rotation ouverte même si un autre vol de la même compagnie est plus proche.
 one("wchopen(b) { wchOuvrir(b.dataset.i);","wchopen(b) { return wchOuvrir(b.dataset.i,b.dataset.j);");
 one("foopen(b) { foOuvrir([b.dataset.i]);","foopen(b) { return foOuvrir([b.dataset.i],b.dataset.j);");
 one("async function wchOuvrir(vid) {","async function wchOuvrir(vid,partenaire) {");
 one("async function foPaire(v) {","async function foPaire(v,partenaire) {");
 one("const pair = autre &&","const pair = partenaire ? (P||[]).find(x=>x.id===partenaire&&x.sens!==v.sens&&x.statut!=='annule') : autre &&",2);
 one('new Date(t0 - 6 * H).toISOString()).lte("heure_prevue", new Date(+t0 + 6 * H).toISOString());','new Date(t0 - (partenaire?9:6) * H).toISOString()).lte("heure_prevue", new Date(+t0 + (partenaire?9:6) * H).toISOString());',2);
 one('async function foCharger(vid) {','async function foCharger(vid,partenaire) {');
 one('await foPaire(v), ids =','await foPaire(v,partenaire), ids =');
 one('async function foOuvrir(vids) {','async function foOuvrir(vids,partenaire) {');
 one('const x = await foCharger(id);','const x = await foCharger(id,partenaire);');
 one('const psm = x => { if (!x) return null;','const psm = x => { if (!x||x.sens!=="A") return null;');
 one('ldm("A").immat || ldm("D").immat ||','ldm("A").immat ||');
 one(slice('    if (d) { const L = ldm("D");','    const ag = (TK2 || [])'),'');
 // Les brouillons historiques peuvent viser le relevé au lieu de la prévision.
 one('  const autre = (P || []).filter(x => x.id != v.id && x.sens != v.sens && vCie(x) == cie',`  const groupes323=volsUniques323(P||[]);
  const enrichir323=x=>{const trouve=x&&groupes323.find(y=>ids323([y]).includes(x.id));return trouve?{...trouve,id:x.id,alias323:ids323([trouve]).filter(z=>z!==x.id)}:x};
  const autre = (P || []).filter(x => x.id != v.id && x.sens != v.sens && vCie(x) == cie`,2);
 one('const a = v.sens == "A" ? v : pair, d = v.sens == "D" ? v : pair, ids = [a, d].filter(Boolean).map(x => x.id);','const a = enrichir323(v.sens == "A" ? v : pair), d = enrichir323(v.sens == "D" ? v : pair), ids = ids323([a,d].filter(Boolean));');
 one('return { a: v.sens == "A" ? v : pair, d: v.sens == "D" ? v : pair };','return { a: enrichir323(v.sens == "A" ? v : pair), d: enrichir323(v.sens == "D" ? v : pair) };');
 one('await foPaire(v,partenaire), ids = [a, d].filter(Boolean).map(x => x.id);','await foPaire(v,partenaire), ids = ids323([a,d].filter(Boolean));');
 one('const L = (M || []).filter(m => m.vol_id == x.id); if (!L.length) return null;', 'const L = (M || []).filter(m => ids323([x]).includes(m.vol_id)); if (!L.length) return null;');
 one('m.vol_id == (s == "A" ? a && a.id : d && d.id)','s==="A"&&a&&ids323([a]).includes(m.vol_id)',2);

 one('const entries = [...tasksByFlight.values()];',`const entries = tachesCargo323([...tasksByFlight.values()],vl.data||[]);`);
 html=html.replace('</head>', "<style>"+source('fiche.css')+"</style>\n</head>");
 return html;
}
