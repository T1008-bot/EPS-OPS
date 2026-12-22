import fs from 'node:fs';
export function apply282(html){
 const read=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
 const edit=(a,b)=>{if(html.split(a).length!==2)throw Error("Discipline · cible ambiguë "+a);html=html.replace(a,()=>b)};
 html=html.replace('</head>',()=>'<style>\n'+read('discipline.css')+'\n</style></head>');
 edit('async function deRemise(id) {',read('discipline.js')+'\nasync function deRemise(id) {');
 edit('function dEtape(d) { const t = today();','function dEtape(d) { const t = today(); if(d.a_signer_282)return ["Signature de l’émetteur attendue","warn",1];');
 edit('${admB("disc", d)}','${admB("disc", d)}${D282.buttons(d)}');
 edit('!d.remise_app_le && ([d.etabli_par, d.delegue_uid]', '!d.a_signer_282 && !d.remise_app_le && ([d.etabli_par, d.delegue_uid]');
 edit('const a = d.agents || {}, isDE = d.type == "DE"; PADS = {};','if(d.a_signer_282)return toast("La signature de l’émetteur est attendue.");\n  if(d.revision_282 && !D282.open(d))return toast("Ce document est déjà traité.");\n  const a = d.agents || {}, isDE = d.type == "DE"; PADS = {};');
 edit('isDE ? "Faits du " + fd(d.date_faits) : DTL','isDE ? D282.facts(d) : DTL');
 edit('Faits du ${fd(d.date_faits)} · proposé par','${D282.facts(d)} · proposé par');
 edit('draft = d.statut == "propose" || d.statut == "refuse";','draft = d.a_signer_282 || d.statut == "propose" || d.statut == "refuse";');
 edit('${corps}${fin}<div class="ft">Document interne RH','${d.dates_282?.length?`<p><b>${D282.facts(d)}</b></p>`:""}${corps}${fin}<div class="ft">Document interne RH');
 edit('Promise.all([stURL(d.sig_etab), stURL(d.sig_agent)', 'Promise.all([D282.signature(d), stURL(d.sig_agent)');
 edit('pth = `de/${d.id}/${refus ? "temoin" : "agent"}.png`;', 'pth = `de/${d.id}/${refus ? "temoin" : "agent"}-r${d.revision_282||0}-${crypto.randomUUID()}.png`;');
 edit('const h = await sha([d.ref, d.matricule, d.objet, d.faits, d.qualification, refus ?', 'const h = await sha([d.ref, d.matricule, d.objet, d.faits, d.qualification, d.revision_282||0, d.mp_debut, d.mp_fin, d.reprise, JSON.stringify(d.dates_282), refus ?');
 edit('const up = await DST().upload(pth, await dURL2blob(png), { upsert: true, contentType: "image/png" }); if (up.error) throw up.error;\n      const h = await sha([d.ref', 'const up = await DST().upload(pth, await dURL2blob(png), { upsert: false, contentType: "image/png" }); if (up.error) throw up.error;\n      const h = await sha([d.ref');
 edit('${admB("disc", d)}${D282.buttons(d)}','${D282.assignment(d)}${admB("disc", d)}${D282.buttons(d)}');
 edit('!d.a_signer_282 && !d.remise_app_le && ([d.etabli_par, d.delegue_uid]',
   'D282.choose(d) ? `<button class="btn p" data-a="dxChoose" data-i="${d.id}" data-r="${d.revision_282}">Organiser la remise</button>` : !d.a_signer_282 && !d.remise_app_le && ([d.etabli_par, d.delegue_uid]');
 edit('DL = (data || []).filter(d => agSvc(d.agents));','DL = (data || []).filter(d => agSvc(d.agents) || D282.assigned(d));');
 edit('async function deRemise(id) {','async function deRemise(id,expectedRevision) {');
 edit('if(d.a_signer_282)return toast("La signature de l’émetteur est attendue.");',
   'if(expectedRevision!=null&&d.revision_282!==expectedRevision)return toast("Le dossier a changé. Vérifiez la dernière version.");\n  if(d.a_signer_282)return toast("La signature de l’émetteur est attendue.");');
 edit('const before=TKX[id];TKX[id]=t;', 'if(t.categorie==="Discipline"&&t.assigne_uid===UID&&epOuvert(t)&&await D282.linked(t))return;\n  const before=TKX[id];TKX[id]=t;');
 edit('if(/^de-app:', 'if(/^remise:\\d+:\\d+$/.test(r))return D282.fromNotice(+r.split(":")[1],+r.split(":")[2]).catch(()=>toast("Remise indisponible."));\n  if(/^de-app:');
 return html;
}
