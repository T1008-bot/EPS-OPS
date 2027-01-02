import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const source=process.cwd(),out=path.join(source,'dist'),patch=path.join(source,'scripts','eps-ops-v266');
fs.rmSync(out,{recursive:true,force:true});
// Le dépôt contient aussi des documents internes. Publier uniquement les fichiers de l’application.
const assets=[
 'photos-316.html',
 'apercus/alerte.jpg',
 'apercus/bilan.jpg',
 'apercus/iftar.jpg',
 'apercus/matin.jpg',
 'apercus/ramadan.jpg',
 'apercus/repas.html',
 'apercus/repas.pdf',
 'apercus/rupture.jpg',
 'index.html','asecna.html','manifest.webmanifest','sw.js','apple-touch-icon.png',
 'icon-192.png','icon-512.png','icon-maskable-192.png','icon-maskable-512.png',
 'modeles/logo_eps_conges.png','archives/programme-vol-2026-11-18.html',
 'vols.html','vols.webmanifest','vols-data.json','vols-reference.json',
 'vols-icon-180.png','vols-icon-192.png','vols-icon-512.png'
];
for(const name of assets){
 const dest=path.join(out,name);
 fs.mkdirSync(path.dirname(dest),{recursive:true});
 fs.copyFileSync(path.join(source,name),dest);
}
const brand=s=>s.replace(/(?<![\w-])EPS OPS(?![\w-])/gi,'EPS OPERTAIONS').replaceAll('EPS-OPS-','EPS-OPERTAIONS-').replaceAll('EPS-Ops-','EPS-OPERTAIONS-');
const subst=(s,a,b,label='replacement')=>{if(!s.includes(a))throw Error('Patch source absent: '+label);return s.split(a).join(b)};
let html=fs.readFileSync(path.join(source,'index.html'),'utf8');
import {apply301} from "../eps-v301/apply.mjs";
html=apply301(html);
for(const [a,b] of JSON.parse(fs.readFileSync(path.join(source,'scripts','eps-v294','changes.json'),'utf8'))){
  if(!html.includes(a)||html.indexOf(a)!==html.lastIndexOf(a))throw Error("Point de montage 294 absent ou ambigu");
  html=html.replace(a,()=>b);
}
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
// v270 — Statut et horaire du programme partagent le même relevé, par mouvement.
function horairesVols(html) {
  function edit(from,to) {
    const i=html.indexOf(from);
    if (i<0 || i!==html.lastIndexOf(from)) throw Error('Repère horaire absent ou ambigu '+from.slice(0,60));
    html=html.slice(0,i)+to+html.slice(i+from.length);
  }
  function between(from,until,value) {
    const i=html.indexOf(from), j=html.indexOf(until,i+from.length);
    if (i<0 || j<0 || j-i>4000 || i!==html.lastIndexOf(from)) throw Error('Section de vol invalide '+from);
    html=html.slice(0,i)+value+html.slice(j);
  }
  between("const volSt = (v, a, ms) =>", "const SJS = ", `// Ne jamais transformer un horaire théorique, un PSM ou une perte de signal en heure réelle.
function volMesure(v) {
  const perte = v.source !== "fr24" && v.sens === "A" && v.phase === "atterri" &&
    v.verif_le && Date.parse(v.heure_reelle) === Date.parse(v.verif_le);
  return !perte && volHeureConnue(v.heure_reelle) ? v.heure_reelle : null;
}
// Les allocations ont une date de service et des heures HH:mm, y compris après minuit.
function volInstant(valeur, reference) {
  const h = volHeureConnue(valeur);
  if (!h) return NaN;
  if (String(valeur).includes("T")) return Date.parse(valeur);
  if (!Number.isFinite(reference)) return NaN;
  const t = Date.parse(ymd(reference)+"T"+h+":00Z");
  return t + Math.round((reference-t)/86400000)*86400000;
}
// Le 4e champ remplace l'horaire principal uniquement si le mouvement est terminé ou à confirmer.
const volSt = (v, a) => {
  const A = v.sens === "A", code = A ? "ATA" : "ATD";
  if (v.statut === "annule" || /CANC/i.test(a?.statut || "")) return ["Annulé", "bad", 0];
  const base = Date.parse(v.heure_prevue);
  const prevu = volInstant(a?.heure_prevue,base);
  const sd = Number.isFinite(prevu) ? prevu : base;
  const reel = volMesure(v) || a?.heure_reelle, heure = volHeureConnue(reel);
  if (heure) {
    const df = (volInstant(reel,sd) - sd) / 60000;
    const ecart = df < -15 ? " · en avance" : df > 15 ? " · en retard" : "";
    return [(A ? "Atterri " : "Parti ")+heure+ecart, "ok", 5, code+" "+heure];
  }
  const eta = volHeureConnue(v.heure_estimee) ? v.heure_estimee : a?.heure_estimee;
  if (A && v.phase === "live") return ["Live"+(volHeureConnue(eta) ? " · ETA "+volHeureConnue(eta) : ""), "live", 4];
  const nw = Date.now(), estimation = volInstant(eta,sd);
  const attendu = Number.isFinite(estimation) ? estimation : sd;
  if (v.phase === (A ? "atterri" : "parti") || v.statut === "realise" || nw-attendu > 20*60000)
    return [code+" à confirmer", "warn", 1, code+" —"];
  const dur = DUR[v.provenance_destination || ""];
  if ((A && dur && nw > sd-dur*60000+15*60000) || estimation-sd > 15*60000) return ["En retard", "warn", 1];
  return ["Prévu", "info", 2];
};
`);
  between("const mchips = (v, ms, v2) =>", "const MGRP =", `const volMessageAttendu = (v,g) => g !== "PSM" || !vCargo(v);
const mchips = (v,ms,v2) => {
  if (svcRole() === "N") return nChips(v,v2);
  const legs = v2 ? [v,v2] : [v];
  return MGRP.map(([g,ks]) => {
    const refs = legs.filter(x => volMessageAttendu(x,g));
    if (!refs.length) return "";
    const ml = refs.map(x => msgOf(x,ms,legs).filter(y => ks.includes(y.type)));
    const etats = refs.map((x,n) => ml[n].length ? "ok" : mdue(x) ? "bad" : "info");
    const s = etats.includes("bad") ? "bad" : etats.includes("ok") ? "ok" : "info";
    const aucun = ml.every(m => m.length && m.every(y => y.parse?.aucun));
    const ids = 'data-i="'+E(refs[0].id)+'"'+(refs[1] ? ' data-j="'+E(refs[1].id)+'"' : "");
    const title = {bad:"Non reçu",ok:"Reçu",info:"Pas encore attendu"}[s];
    return '<span class="bd '+s+' chp" data-a="msgchip" data-g="'+g+'" '+ids+' style="cursor:pointer;'+(s==="info"?"opacity:.55":"")+'" title="'+title+'">'+g+(aucun?" ∅":"")+'</span>';
  }).filter(Boolean).join(" ");
};
`);
  edit("MGRP.filter(([g, ks]) => !L.some(x => ks.includes(x.type)))",
       "MGRP.filter(([g, ks]) => volMessageAttendu(v,g) && !L.some(x => ks.includes(x.type)))");
  edit("Messages du vol (PSM · LDM · CPM)</b>${MT.map(k =>",
       "Messages du vol (${vCargo(v) ? \"LDM · CPM\" : \"PSM · LDM · CPM\"})</b>${MT.filter(k => volMessageAttendu(v,k)).map(k =>");
  edit("const t = v => new Date(v.heure_estimee || v.heure_reelle || v.heure_prevue);",
       "const t = v => new Date(volMesure(v) || v.heure_estimee || v.heure_prevue);");
  between("  const alo = v => (ALC || []).find", "  const num = n => +", `  const alo = v => volAllocation(v,ALC||[]);
`);
  edit("const stv = v => volSt(v, alo(v), MS);",
       "const stv = v => volSt(v, alo(v));");
  edit("const tm = v => { const h=volHoraireTexte(v,volAllocation(v,ALC||[]));",
       "const tm = v => { const h=st[v === a ? 0 : 1][3] || volHoraireTexte(v,alo(v));");
  edit("« Heure dépassée » = l’heure prévue d’arrivée ou de départ est passée sans confirmation (la recherche Flightradar24 continue)",
       "<b>ATA / ATD</b> = heures réelles d’arrivée et de départ. « À confirmer » indique que l’heure réelle manque");
  edit("touchez PSM / LDM / CPM pour ouvrir la fiche du vol.",
       "touchez PSM / LDM / CPM pour ouvrir la fiche du vol. Seuls LDM et CPM sont attendus sur les vols cargo.");
  edit("SV = volSt(v, AL0, ML), ETA",
       "SV = volSt(v, AL0), ETA");
  between("\${dmy(v.heure_prevue)}\${ETA ? ` · <b>", " <span class=\"bd \${SV[1]}\">", `\${dmy(volMesure(v)||v.heure_prevue)}\${SV[3] ? " · <b>"+E(SV[3])+"</b>" : (ETA ? " · <b>"+(A?"ETA ":"ETD ")+E(ETA)+"</b>" : "")+(SCH ? " · <b>"+(A?"STA ":"STD ")+E(SCH)+"</b>" : "")}`);
  edit("${v.heure_reelle ? \" à \" + hh(v.heure_reelle) : \"\"} — ${v.phase ? \"d’après Flightradar24 ou saisie superviseur\" : \"d’après l’allocation\"}",
       " à ${volHeureConnue(volMesure(v)||AL0?.heure_reelle)} — ${volMesure(v) ? \"d’après Flightradar24 ou saisie superviseur\" : \"d’après l’allocation\"}");
  html=subst(html, "AL0.heure_reelle || (v.heure_reelle ? hh(v.heure_reelle) : null)", "volHeureConnue(volMesure(v) || AL0.heure_reelle)", "heure réelle de la fiche");
  edit("V.vols = async () => {", `// Réutiliser les relevés du relais dès leur enregistrement, sans réinterroger Flightradar24.
let volCanal = null, volTimer = null;
function volActualiserVue() {
  clearTimeout(volTimer);
  if (!ME || NAV !== "vols" || VM !== "prog" || document.hidden) return;
  volTimer = setTimeout(() => {
    if (!ME || NAV !== "vols" || VM !== "prog" || document.hidden) return;
    if (document.querySelector("#md.on, body.ldg") || /INPUT|TEXTAREA/.test(document.activeElement?.tagName || "")) {
      volTimer = setTimeout(volActualiserVue, 3000);
      return;
    }
    if (navigator.onLine !== false) draw(1);
  }, 1500);
}
function volSuiviVue() {
  if (NAV === "vols" && VM === "prog" && ME) {
    if (!volCanal && typeof sb.channel === "function")
      volCanal = sb.channel("programme-vols").on("postgres_changes", {event:"*",schema:"public",table:"vols"}, volActualiserVue).subscribe();
  } else if (volCanal) {
    clearTimeout(volTimer);
    sb.removeChannel(volCanal);
    volCanal = null;
  }
}
document.addEventListener("visibilitychange", volActualiserVue);
window.addEventListener("online", volActualiserVue);
V.vols = async () => {`);
  edit("  if (!ok.includes(NAV)) NAV = ok[0];\n  if (!m && SXA",
       "  if (!ok.includes(NAV)) NAV = ok[0];\n  volSuiviVue();\n  if (!m && SXA");
  edit("white-space:nowrap\">Trier par <select data-vtri=\"${w}\" style=\"width:auto;",
       "white-space:nowrap;max-width:100%\">Trier par <select data-vtri=\"${w}\" style=\"width:auto;min-width:0;");
  // v271 — PSM par mouvement et détail des chevauchements à la demande.
  html=html.replace('</head>', '<style>\n'+fs.readFileSync(path.join(patch,'psm-vols.css'),'utf8')+'\n</style></head>');
  edit('const volMessageAttendu = ',fs.readFileSync(path.join(patch,'psm-vols.js'),'utf8')+'\nconst volMessageAttendu = ');
  edit("{ data: ov }] = await Promise.all([",
       "{ data: ov,error: ovErreur }] = await Promise.all([");
  between('    + vregBtn() + `<div class="card sc"><h2>Chevauchements détectés</h2>', '<div class="card sc"><div class="row" style="flex-wrap:wrap;gap:8px"><h2>Programme (', '    + vregBtn() + boutonChevauchements(ov,ovErreur,L,RW.map(w=>w.r.map(v=>v.id))) + `\n');
  edit("  msgadd(b) { const vid = b?.dataset?.i; ask(",
       "  ovDetails() { detailsChevauchements(); },\n  pmEdit(b) { return pmOuvrir(b.dataset.i,b.dataset.msg); },\n  msgadd(b) { return pmChoisir(b?.dataset?.i); },\n  msgColler(b) { const vid=b?.dataset?.i; ask(");
  edit("  async msgman(b) { const vid = b.dataset.i, k = b.dataset.k || \"PSM\",",
       "  msgman(b) { return (b.dataset.k||\"PSM\")===\"PSM\"?pmOuvrir(b.dataset.i):ACT.msgTexte(b); },\n  async msgTexte(b) { const vid = b.dataset.i, k = b.dataset.k || \"PSM\",");
  edit("    const [{data:M0},{data:ALC}]=await Promise.all([messages.or(filtre),allocation.or(filtre)]);",
       "    const [{data:M0,error:msgErreur},{data:ALC}]=await Promise.all([messages.or(filtre),allocation.or(filtre)]);\n    if(msgErreur)return toast(\"Lecture des messages impossible. Réessayez.\");");
  edit("    window.MCB=blocs;",
       "    window.MCB=blocs;\n    if(g===\"PSM\" && blocs.some(x=>x.L.some(pmEditable)||!x.L.length) && !blocs.some(x=>vCargo(x.v)))return pmPanneau(blocs,M0,b.dataset);");
  edit("  if (k !== \"PSM\") return ldmTexte(k,v,L,allocation);",
       "  if (k !== \"PSM\") return ldmTexte(k,v,L,allocation);\n  if(L.length===1 && pmChiffres(L[0]))return pmTexte(v,L[0],allocation);");
  edit("  if (m.type == \"PSM\") { const ss =",
       "  if (m.type == \"PSM\" && pmChiffres(m)) return pmResume(pmLire(m));\n  if (m.type == \"PSM\") { const ss =");
  edit("➕ Ajouter le ${k} (texte ou photo)",
       "➕ Ajouter le ${k}${k===\"PSM\"?\"\":\" (texte ou photo)\"}");
  edit("data-a=\"msgadd\" data-i=\"${v.id}\">+ Ajouter un message (coller)",
       "data-a=\"msgColler\" data-i=\"${v.id}\">+ Ajouter un message (coller)");
  edit("'+g+(aucun?\" ∅\":\"\")+'</span>';",
       "'+g+(aucun?\" ∅\":g===\"PSM\"&&ml.some(list=>list.some(pmChiffres))?\" ✎\":\"\")+'</span>';");
  edit("${k == \"PSM\" ? (PSMC[v.id]",
       "${k === \"PSM\" && L.length===1 && pmChiffres(L[0]) ? pmPartager(v,L[0],AL0) : k == \"PSM\" ? (PSMC[v.id]");
  edit("Aucun ${k} pour ce vol</button></div>` : \"\"}</div>`; }).join(\"\")}",
       "Aucun ${k} pour ce vol</button></div>` : \"\"}${k===\"PSM\"?pmActionsFiche(v,ML.filter(m=>m.type===\"PSM\"&&(!m.parse?.aucun||!L.length)),AL0):\"\"}</div>`; }).join(\"\")}");
  edit("const psm = x => { if (!x) return null; const L = (M || []).filter(m => m.vol_id == x.id); if (!L.length) return null; const pax = [];",
       "const psm = x => { if (!x) return null; const L = (M || []).filter(m => m.vol_id == x.id); if (!L.length) return null;\n    const manuel=L.find(pmChiffres);\n    if(manuel){const c=pmLire(manuel);return {recu:manuel.recu_le,pax:[],manuel:{R:c.WCHR,S:c.WCHS,C:c.WCHC,T:pmTotal(c)}}}\n    const pax = [];");
  edit("return { dc: p ? dc : null, re };",
       "return { dc: p?.manuel || (p ? dc : null), re };");
  edit("wchPs(c.sens) ? !!c.hors : c.source == \"carte\"",
       "wchPs(c.sens) && !wchPs(c.sens).manuel ? !!c.hors : c.source == \"carte\"");
  edit("hors: !!wchPs(s) && !p, photo:",
       "hors: !!wchPs(s) && !wchPs(s).manuel && !p, photo:");
  edit("c.hors = !!wchPs(c.sens) && !p;",
       "c.hors = !!wchPs(c.sens) && !wchPs(c.sens).manuel && !p;");
  edit("wchPs(s) ? \"PSM ✓\" : \"sans PSM\"",
       "wchPs(s)?.manuel ? \"PSM non nominatif\" : wchPs(s) ? \"PSM ✓\" : \"sans PSM\"");
  edit("${P ? `<div class=\"card\" style=\"margin:0\"><b>Passager du PSM sans carte</b>",
       "${P?.manuel ? '<div class=\"m\">PSM manuel · Effectifs déclarés sans liste nominative.</div>' : P ? `<div class=\"card\" style=\"margin:0\"><b>Passager du PSM sans carte</b>");
  edit(".eq(\"type\", k).eq(\"source\", \"manuel\").eq(\"par\", ME.nom).order(\"cree_le\", { ascending: false }).limit(1)",
       ".eq(\"type\", k).eq(\"source\", \"manuel\").eq(\"par\", ME.nom).eq(\"recu_le\",rc).is(\"parse->>saisie_wch\",null).order(\"cree_le\", { ascending: false }).limit(1)");
  edit(".select(\"id,type,vol_id,numero,jour,recu_le,parse,source,part\").gte(\"recu_le\", new Date(d.getTime() - 36 * H).toISOString()).lt(\"recu_le\", new Date(f.getTime() + 60 * H).toISOString())",
       ".select(\"id,type,vol_id,numero,jour,recu_le,parse,source,part\").or(\"and(recu_le.gte.\"+new Date(d.getTime()-36*H).toISOString()+\",recu_le.lt.\"+new Date(f.getTime()+60*H).toISOString()+\")\"+(L.length?\",vol_id.in.(\"+L.map(v=>v.id).join(\",\")+\")\":\"\"))");
  return html;
}
html=horairesVols(html);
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
 let cuts=[first],start=first;while(code.length-start>640000){let opts=c.filter(x=>x>=start+400000&&x<=start+580000);if(!opts.length)opts=c.filter(x=>x>start&&x<=start+615000);if(!opts.length)throw Error('Safe split missing');cuts.push(opts.at(-1));start=cuts.at(-1)}
 return [0,...cuts,code.length].slice(0,-1).map((a,i,arr)=>code.slice(a,[...cuts,code.length][i]));
}
// v272 — Relève de SM Bagages affichée au titulaire, sans remplacer le relais Gmail.
const smFile=n=>fs.readFileSync(path.join(source,'scripts','eps-relay',n),'utf8');
html=subst(html,'</head>','<style>\n'+smFile('profile.css')+'\n</style></head>','css relais');
html=subst(html,'async function relaisCarte() {',smFile('profile.js')+'\nasync function relaisCarte() {','relais direct');
html=subst(html,'+ (await relaisCarte().catch(() => ""))','+ sm272Card() + (await relaisCarte().catch(() => ""))','profil SM');
html=subst(html,'PSM / LDM : dernier e-mail reçu','Messages de vol (tous relais) · dernier e-mail reçu','état relais');
import {apply275} from '../eps-v275/apply.mjs';
html=apply275(html);
import {apply280} from "../eps-v280/apply.mjs";
html=apply280(html);
import {apply281} from "../eps-v281/apply.mjs";
html=apply281(html,out);
import {apply282} from "../eps-v282/apply.mjs";
html=apply282(html);
import {apply285,applyWorker285} from "../eps-v285/apply.mjs";
html=apply285(html);
import {apply287} from "../eps-v287/apply.mjs";
html=apply287(html);
import {apply289} from "../eps-v289/apply.mjs";
html=apply289(html);
for(const asset of ['eps-geist.woff2','geist-OFL.txt','oumtounsy-291.webp']){
  fs.copyFileSync(path.join(source,'scripts','eps-v289',asset),path.join(out,asset));
}
const bdmFile=n=>fs.readFileSync(path.join(source,'scripts','eps-v294',n),'utf8');
html=subst(html,'</head>','<style>\n'+bdmFile('bdm.css')+'\n</style></head>','bdm294 css');
html=subst(html,'async function relaisCarte() {',bdmFile('bdm.js')+'\nasync function relaisCarte() {','bdm294');
html=subst(html,'+ sm272Card() +','+ bdmAdminTile() + sm272Card() +','bdm294 profil');
const n0=html.indexOf("async function ntOuvrir(n)"),n1=html.indexOf("function ntDemande()",n0);
if(n0<0||n1<=n0)throw Error("Routage des notifications introuvable");
html=html.slice(0,n0)+bdmFile("notify.js")+bdmFile("queue.js")+html.slice(n1);
import {apply295} from "../eps-v295/apply.mjs";
html=apply295(html);
import {apply296} from "../eps-v296/apply.mjs";
html=apply296(html);
import {apply302} from "../eps-v302/apply.mjs";
html=apply302(html);
import {apply308} from "../eps-v308/apply.mjs";
html=apply308(html);
import {apply309} from "../eps-v309/apply.mjs";
html=apply309(html);
import {apply310} from "../eps-v310/apply.mjs";
html=apply310(html);
import {apply311} from "../eps-v311/apply.mjs";
html=apply311(html);
import {apply314} from "../eps-v314/apply.mjs";
html=apply314(html);
import {apply315} from "../eps-v315/apply.mjs";
html=apply315(html);
import {apply317} from "../eps-v317/apply.mjs";
html=apply317(html);
import {apply318} from "../eps-v318/apply.mjs";
html=apply318(html);
import {apply319} from "../eps-v319/apply.mjs";
html=apply319(html);
import {apply320} from "../eps-v320/apply.mjs";
html=apply320(html);
import {apply321} from "../eps-v321/apply.mjs";
html=apply321(html);
import {apply323} from "../eps-v323/apply.mjs";
html=apply323(html);
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).sort((a,b)=>b.length-a.length);
const code=scripts[0];if(!code||code.length<1000000)throw Error('Main app script not found');
const pieces=safeCuts(code);if(pieces.some(x=>x.length>900000))throw Error('Oversized script chunk');
pieces.forEach((x,i)=>{new Function(x);fs.writeFileSync(path.join(out,`eps-app-v266-${i+1}.js`),x)});
const tags=pieces.map((_,i)=>`<script src="/eps-app-v266-${i+1}.js?v=323-rotation"></script>`).join('\n');
html=subst(html,'<script>'+code+'</script>',tags,'script links');
fs.writeFileSync(path.join(out,'index.html'),html);
const vol=path.join(out,'vols.html');if(fs.existsSync(vol)){let s=brand(fs.readFileSync(vol,'utf8'));fs.writeFileSync(vol,s)}
const manifest=path.join(out,'manifest.webmanifest');if(fs.existsSync(manifest))fs.writeFileSync(manifest,brand(fs.readFileSync(manifest,'utf8')));
const sw=path.join(out,'sw.js');if(fs.existsSync(sw)){let s=brand(fs.readFileSync(sw,'utf8'));s=s.replace('showNotification(d.titre||"EPS OPERTAIONS",{body:d.corps||""','showNotification(String(d.titre||"EPS OPERTAIONS").replace(/\\bEPS OPS\\b/gi,"EPS OPERTAIONS"),{body:String(d.corps||"").replace(/\\bEPS OPS\\b/gi,"EPS OPERTAIONS")');fs.writeFileSync(sw,applyWorker285(s))}
function brandWebFiles(dir){for(const name of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,name.name);if(name.isDirectory()){brandWebFiles(p);continue}if(!/\.(html|js|webmanifest)$/i.test(p))continue;const raw=fs.readFileSync(p);if(raw.includes(0))continue;const text=raw.toString('utf8');if(Buffer.from(text,'utf8').equals(raw)){const next=brand(text);if(next!==text)fs.writeFileSync(p,next)}}}
brandWebFiles(out);
const ase=path.join(out,'asecna.html');if(fs.existsSync(ase)){let s=brand(fs.readFileSync(ase,'utf8'));s=s.replace('Ce lien fonctionne une seule fois et autorise cet appareil pour 30 jours.','Ce lien à usage unique expire après 24 h. Une fois activé, cet appareil reste autorisé sans limite de durée jusqu’à révocation.');const i=s.indexOf('<script>'),j=s.indexOf('</script>',i),script=s.slice(i+8,j);s=s.replace(/sha256-[^']+/,'sha256-'+crypto.createHash('sha256').update(script).digest('base64'));fs.writeFileSync(ase,s)}
console.log('EPS OPERTAIONS build complete',pieces.map(x=>x.length),out);
await import('../eps-v342/build.cjs');
import {apply366} from '../eps-v366/apply.mjs';
const de366File=path.join(out,'eps-app-v266-2.js');
const de366=apply366(fs.readFileSync(de366File,'utf8'));
new Function(de366);
fs.writeFileSync(de366File,de366);
for(const file of ['index.html','sw.js']){const f=path.join(out,file),s=fs.readFileSync(f,'utf8');if(!s.includes('365-flight-allocation'))throw Error('Version de cache inattendue');fs.writeFileSync(f,s.replaceAll('365-flight-allocation','366-de-partage'))}
console.log('EPS 366 · Remise partagée et compteur personnel');

await import('../eps-v342/appro367.cjs');

import {apply367} from '../eps-v367/apply.mjs';
const files367=fs.readdirSync(out).filter(n=>/^eps-app-v266-\d+\.js$/.test(n)).sort();
const marker367='\n/* DE367 boundary unchanged */\n';
let chunks367=apply367(files367.map(n=>fs.readFileSync(path.join(out,n),'utf8')).join(marker367)).split(marker367);
if(chunks367.length!==files367.length)throw Error('Découpage DE367 inattendu');
chunks367.forEach((s,i)=>{new Function(s);fs.writeFileSync(path.join(out,files367[i]),s)});
for(const file of ['index.html','sw.js']){const f=path.join(out,file),s=fs.readFileSync(f,'utf8');if(!s.includes('367-approvisionnement'))throw Error('Version de cache inattendue');fs.writeFileSync(f,s.replaceAll('367-approvisionnement','368-de-rh-avis'))}
console.log('EPS 368 · Remise RH, avis hiérarchique et document DE A4');

import {apply369} from '../eps-v369/apply.mjs';
apply369(out,source);
console.log('EPS 369 · Gestion des congés en paie et dans les dossiers RH');

await import('../eps-v370/apply.cjs');

// Correctif isolé du panneau partagé, après toutes les transformations RH de la 370.
{
  const tag = '370.0.1-conges';
  const file = path.join(out,'eps-app-v266-3.js');
  const before = fs.readFileSync(file,'utf8');
  const src = '/leave-panel.js?v=369-conges';
  if (before.split(src).length !== 2) throw Error('Référence du panneau de congés absente ou en double');
  const after = before.replace(src,'/leave-panel.js?v='+tag);
  new Function(after);
  fs.writeFileSync(file,after);
  for (const name of ['index.html','sw.js']) {
    const target = path.join(out,name), original = fs.readFileSync(target,'utf8');
    if (!original.includes('370-fiche-agent')) throw Error('Cache EPS 370 introuvable');
    fs.writeFileSync(target,original.replaceAll('370-fiche-agent',tag));
  }
  console.log('EPS 370.0.1 · Mise à jour du panneau des congés');
}

await import('../eps-v371/apply.cjs');

await import('../eps-access-v371/apply372.cjs');

await import("../eps-kpi-v374/apply.cjs");
