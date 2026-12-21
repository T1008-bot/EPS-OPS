import fs from 'node:fs';

export function apply275(html){
  const read=file=>fs.readFileSync(new URL(file,import.meta.url),"utf8");
  function change(from,to,n=1){
    if(html.split(from).length!==n+1)throw Error("EPS 275 · point d’intégration inattendu "+from);
    html=html.replaceAll(from,()=>to);
  }
  const before=(pivot,code)=>change(pivot,code+pivot);
  const after=(pivot,code)=>change(pivot,pivot+code);
  html=html.replace("</head>",()=>"<style>\n"+read("app.css")+"\n</style>\n</head>");
  before('async function denewOpen(pre)',read('remise.js')+"\n");

  // Remise ciblée et espace personnel.
  before('<select id="dedk">','${deEmetteur274()?\'<div id="de274info" class="m" aria-live="polite">Choisissez l’agent pour vérifier son accès.</div>\':""}');
  after('<select id="dedk"><option value="">Je m’en charge moi-même</option>','${deEmetteur274()?\'<option value="app" disabled>Directement dans l’application</option>\':""}');
  change('$("#decw").style.display = k ? "" : "none"; return { k, id };', 'const direct=k==="app"; $("#decw").style.display = k&&!direct ? "" : "none"; $("#deok").textContent=direct?"Établir et envoyer":"Établir la demande";$("#dedm").className=direct?"note274":"m"; if(direct&&a)$("#dedm").textContent="Notification à "+a.nom+" · Lecture, réponse et signature sur son compte personnel.";return { k, id };');
  before('    { const dk = deDel(); if (dk.k','    if($("#dedk").value==="app")return deEnvoyer274(pre,ob,fa);\n');
  after('function deChip(a) { deChip0(a);',' deChoix274(a);');
  after('dedesel() { DESEL = null;',' deChoix274(null);');
  before(' + sm272Card()', ' + deAcces274()');
  after('📜 Historique des notifications</h2><button type="button" class="btn" data-a="rgl">← Réglages</button></div>', '${deAcces274()}');
  before('  try { if (/^msg:/i.test(r)', '  if(/^de-app:\\d+$/.test(r))return deLire274(+r.split(":")[1]);\n  if(/^de-suivi:\\d+$/.test(r))return deSuivi274(+r.split(":")[1]);\n');
  after('function dEtape(d) { const t = today();','\n  if(d.remise_app_le && d.de_etape==="redigee")return [d.lecture_app_le?"Consultée · réponse attendue":"Envoyée · réponse attendue","warn",1];');
  after('${admB("disc", d)}${d.de_etape ?',' (d.remise_app_le?`<button class="btn" data-a="deSuivi274" data-i="${d.id}">Suivi de la demande</button>`:"")+');
  change('${[d.etabli_par, d.delegue_uid].includes(UID) || DE_ETAB.slice','${!d.remise_app_le && ([d.etabli_par, d.delegue_uid].includes(UID) || DE_ETAB.slice');
  before(' ? `<button class="btn p" data-a="deremise"',')');
  change('statut,de_etape,avis_mesure,mp_debut,mp_fin,created_at,etabli_par','statut,de_etape,remise_app_le,avis_mesure,mp_debut,mp_fin,created_at,etabli_par');
  change('const deRem = Dd.filter(d => d.de_etape == "redigee")','const deRem = Dd.filter(d => d.de_etape == "redigee" && !d.remise_app_le)');
  after('async function deImgs(d) {',' if(d.remise_app_le)return {...await deRPC274("images",{p_id:d.id}),avis:await stURL(d.sig_avis)};');
  change('const trace = d.signe_le ?', 'const trace = d.remise_app_le?`<br>Remise directe dans l’application le ${E(dmy(d.remise_app_le)+" à "+hm(d.remise_app_le))} · Lecture ${d.lecture_app_le?E(dmy(d.lecture_app_le)+" à "+hm(d.lecture_app_le)):"en attente"} · Réponse signée ${sl||"en attente"}.`:d.signe_le ?');
  before('    const pth = `de/${d.id}/document.pdf`, up =','    if(d.remise_app_le)return blob;\n');
  for(const act of ["depdf","deshare"])after('async '+act+'(b) { const d = DL.find(x => x.id == b.dataset.i); if (!d) return;', ' if(d.remise_app_le)return deDocument274(d,'+(act==="deshare")+');');

  function section(start,end,action){
    const i=html.indexOf(start),j=html.indexOf(end,i+start.length);
    if(i<0||j<0||html.indexOf(start,i+start.length)!==-1)throw Error('Saisie · '+start);
    const source=html.slice(i,j);
    change(source,action(source));
  }
  // RH — consulter une archive ne doit jamais la traiter comme une recrue.
  section('async function exEmployes()', 'async function infComp(m)', () => read('anciens.js')+'\n');
  html=html.replace('</head>',()=>'<style>\n'+read('anciens.css')+'\n</style></head>');
  before('async function denewOpen(pre)',read('saisie.js')+'\n');
  section('  mdOpen(`<div class="row"><h2>Nouvelle demande d’explication','  const cl = () => $("#md").classList.remove("on"); $("#no").onclick = cl; $("#no2").onclick = cl;',s=>{
    function part(a,b){
      const i=s.indexOf(a),j=s.indexOf(b,i+1);
      if(i<0||j<0)throw Error('Demande · '+a);
      return s.slice(i,j);
    }
    return '  mdOpen(`'+read('demande.html')
      .replace('<!--agent-->',()=>part('<div><label>Agent concerné','<div class="fc">'))
      .replace('<!--poste-->',()=>part('<div><label>Poste d’affectation','<div><label>Objet').replace(' (choisi par l’IA, modifiable)',''))
      .replace('<!--remise-->',()=>part('<div><label>3. Remise','${tstCase').replace('3. Remise à l’agent (lecture, réponse et signature)','Remise à l’agent'))
      .replace('<!--clauses-->',()=>part('<div><label>Explication demandée','<div><label>3. Remise'))+'`);\n';
  });
  section('  $("#deia").onclick = async () => {','  $("#deok").onclick = async () => {',()=>'  deSaisie275(pre);\n');
  after('  $("#deok").onclick = async () => {','\n    if(!$("#deReview275")?.offsetWidth||$("#deok").disabled)return;');
  change('Renseignez l’objet et décrivez les faits (bouton « Rédiger la demande »)','Renseignez l’objet et décrivez les faits en 25 caractères minimum.');
  after('function deChip(a) { deChip0(a);',' $("#dech").agent275?.(a);');
  after('dedesel() { DESEL = null;', ' $("#dech").agent275?.(null);');
  after('return denewOpen({ m, date: J[J.length - 1],',' cas275:J.map(date=>({date,kind:"absence"})),');
  after('denewOpen({ m: x.matricule, date: x.jour,',' cas275:[{date:x.jour,kind:x.retard_issue==="absent"?"absence":"retard",time:String(x.retard_heure||"").slice(0,5),motif:x.retard_motif,accord:x.retard_autorise_par}],');
  // Les identifiants des actions existantes et les appels RPC sont conservés.


  // Raccourci Help Desk, signalements internes et rondes inchangés.
  after('function sgEtape1(zone) { SGN.zone = !!zone;', '\n  if(!zone&&SGN.canal==="helpdesk")return hdOuvrir275(SGN);');
  after('  $("#s2b").onclick = () => sgEtape1();','\n  if(SGN.rapide275)hdSaisie275();');
  before('    const zg = Z.g.find(x => x.code == $("#s2z").value)', '    if(SGN.rapide275&&(!$("#hdReview275")?.offsetWidth||!$("#hdMessage275").value.trim()||!$("#s2o").value.trim()))return toast("Vérifiez l’objet et le message.");\n');
  after('    const b = $("#s2ok"); b.disabled = true;', ' const saisie=SGN, texte275=$("#hdMessage275")?.value.trim(), pda275=hdPda275(); if(saisie.rapide275)$("#hdReview275").inert=true;');
  change('zone: zone || null, categorie: ca, sous_categorie: null, priorite: pr, urgence:', 'zone: zone || null, categorie: ca, sous_categorie: pda275||null, priorite: pr, urgence:');
  section('    if (error) { b.disabled = false; b.textContent = "✓ Enregistrer le signalement"', '/* informations manquantes ou trop vagues',s=>s
    .replace('if (error) {','if (error) { if(saisie.rapide275&&b.isConnected)$("#hdReview275").inert=false;')
    .replace('b.textContent = "✓ Enregistrer le signalement"','b.textContent = saisie.rapide275?"Enregistrer la complainte":"✓ Enregistrer le signalement"')
    .replace('if (SGN.ph.length)','if (saisie.ph.length)').replace('pjUpload(SGN.ph)','pjUpload(saisie.ph)')
    .replace('toast("Créé : " + data.ref);','if(saisie!==SGN)return;toast("Créé : " + data.ref);')
    .replace('if (dest == "externe" && SG.find',`if(saisie.rapide275&&!SG.some(s=>s.id==data.id)){
      const {data:fresh}=await sb.from("signalements").select("*").eq("id",data.id).maybeSingle();
      if(fresh)SG.unshift(fresh);else{mdClose();return toast("Complainte enregistrée. Ouvrez le Help Desk pour la partager.")}
    }
    if (dest == "externe" && SG.find`)
    .replace('ACT.sigmsg({ dataset: { i: data.id } })','ACT.sigmsg({ dataset: { i: data.id } },texte275)'));
  change('  sigmsg(b) {','  sigmsg(b,texte275) {');
  change('${E(sigMsg(s))}</textarea>','${E(typeof texte275==="string"?texte275:hdTexte275(s))}</textarea>');
  change('$("#sgl").onchange = () => sgMsgIA(s, $("#sgl").value); sgMsgIA(s, "fr");',
    'const fr=$("#sgt").value; $("#sgl").onchange=()=>{const lg=$("#sgl").value;if(lg==="fr"){$("#sgt").value=fr;$("#sgts").textContent="";taFit($("#sgt"))}else sgMsgIA(s,lg)}; if(!texte275&&!s.sous_categorie?.startsWith("PDA "))sgMsgIA(s,"fr");');
  change('if ($("#sgt") === ta && ta) { ta.value = data.message;', 'if ($("#sgt") === ta && ta && $("#sgl").value===lg) { ta.value = data.message+(s.sous_categorie?.startsWith("PDA ")?"\\n"+s.sous_categorie:"");');


  // La création de mission spécialisée reste accessible à ses auteurs.
  change('async tnew() { if (tsAuteur()) return tsNew(); return ACT.tnewReg(); }','async tnew() { return ACT.tnewReg(); }');
  section('    ask("Nouvelle tâche", [','  mf(b) { MF =',s=>s
    .replace('ask("Nouvelle tâche", [','creation275([')
    .replace('echeance: v.e && n == 1 ? fromL(v.e) : null','echeance: v.e ? new Date(Date.parse(fromL(v.e))+i*864e5).toISOString() : null')
    .replace('if (!error) domIA("taches", TI); toast(error ? "Refusé : " + error.message : n > 1','if(error)throw error; mdClose(); domIA("taches", TI); toast(n > 1'));
  change('   epTools(t,bar);epFields(t,"cr",["tcx","tcl","tcg"]);','   epTools(t,bar);');
  change('   $("#tcx").previousElementSibling.before(quick)','   quick.id="tcQuick275";$("#tcx").previousElementSibling.before(quick)');
  section('  $("#tcok").onclick = async () => {','function tRemontee(id)',s=>s
    .replace('  $("#tcok").onclick = async () => {','  const terminer275 = async () => {')
    .replace('if (F.length) await tUpPhotos(id, it ? "apres" : "cloture", F, null, pos);','await pieces275(id,it?"apres":"cloture",F,pos);')
    .replace('toast("Refusé : " + (e.message || e)); } }; }','toast("Refusé : " + (e.message || e)); } };\n  cloture275(t,F,rem,terminer275);\n}'));
  section('function tPicker(box) {','async function tUpPhotos',s=>s
    .replace('⬆ Téléverser<input type="file" accept="image/*" multiple','Joindre<input type="file" accept="${box.id==="tcp"?"image/*,application/pdf":"image/*"}" multiple')
    .replace('📷 Prendre une photo','Photo')
    .replace('${F.length} photo(s)','${F.length} fichier(s)')
    .replace('<img src="${f.u}" style="width:72px;height:72px;object-fit:cover;border-radius:8px;border:1px solid var(--b)">','${f.f.type==="application/pdf"?E(f.f.name):`<img src="${f.u}" style="width:72px;height:72px;object-fit:cover;border-radius:8px;border:1px solid var(--b)">`}')
    .replace('if (f.size > 15e6) return toast("Photo trop lourde (15 Mo au maximum)")','if (f.size > 15e6||(!f.type.startsWith("image/")&&!(box.id==="tcp"&&f.type==="application/pdf"))) return toast("Format non accepté ou fichier supérieur à 15 Mo")'));
  change('return n4Mobiliser(t,id,abs);','return n4Mobiliser(t,id,abs,b.retour275);');
  change('function n4Mobiliser(t,id,absent){','function n4Mobiliser(t,id,absent,retour275){');
  change('const back=()=>ACT.tfiche({dataset:{i:id}});','const back=retour275||(()=>ACT.tfiche({dataset:{i:id}}));');
  change('const back = () => ACT.tfiche({ dataset: { i: id } }); $("#no").onclick = back;', 'const back = b.retour275||(()=>ACT.tfiche({dataset:{i:id}})); $("#no").onclick = back;');
  before('toast(v.length + " agent(s) mobilisé(s)"); back();','t.agents_mobilises=v; ');
  change('async function tsNew() { const tous','async function tsNew(pre275) { const tous');
  before('  $("#tsGo").onclick = async () => { if ($("#tsF").hidden)',`  if(pre275){
    const v=pre275;mcat=MS_CAT[v.ca]?v.ca:"Autre";catDr();
    if(MS_CAT[mcat].includes("Autre")){$("#tsSc").value="Autre";$("#tsSc").onchange();}
    if(mcat==="Autre")$("#tsAu").value=v.ca;
    $("#tsD").value=$("#tsC").value=v.de;
    $("#tsT").value=titre275(v.de);$("#tsEq").value=v.ci;
    if(v.as&&co.some(c=>c.id===v.as))sel.add(v.as);
    pers();$("#tsHd").checked=!!v.help275;
    $("#tsE").value=v.e;$("#tsLz").value=v.li;
    if(v.check275.trim())F.push({l:v.check275.trim(),t:"texte",a:null});
    liste();$("#tsF").hidden=false;
    $("#tsIAs").textContent="Relisez la mission et vérifiez les destinataires.";
    $("#mf").scrollTop=0;
  }\n`);
  after('const ph = L => L.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap">${L.map(p => ','p.mime==="application/pdf"?`<a class="btn" href="${E(U[p.chemin]||"#")}" target="_blank" rel="noopener">PDF · ${E(p.nom)}</a>`:');
  before('${P("avant").length ? `<div><b>Photos avant','${P("incident").length ? `<div><b>Justificatifs</b>${ph(P("incident"))}</div>` : ""}');
  return html;
}

