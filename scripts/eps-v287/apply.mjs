import fs from 'node:fs';

export function apply287(html){
  const edit=(from,to)=>{
    if(html.split(from).length!==2)throw Error('Intégration MAP ambiguë : '+from.slice(0,80));
    html=html.replace(from,()=>to);
  };
  const within=(start,end,to)=>{
    const a=html.indexOf(start),b=html.indexOf(end,a+start.length);
    if(a<0||b<0)throw Error("Section MAP introuvable");
    edit(html.slice(a,b),to);
  };
  const code=fs.readFileSync(new URL('notification.js',import.meta.url),'utf8');
  edit('function docHTML(d, im = {}) {',code+'\nfunction docHTML(d, im = {}) {');
  within('  const sanction = `<p>Au regard de ces faits,','  const RECID = ','');
  within('const corps = avt ? avtTxt : map ?','    : `<p>${cv},</p>${paras(d.faits)}${paras(d.qualification)}<p>${DEFIN}', 'const corps = avt ? avtTxt : map ? MAP287.prose(d)\n');
  // Le document manuel et le document issu d'une DE utilisent le même aperçu que le fichier final.
  edit('ddoc(b) { const d = DL.find(x => x.id == b.dataset.i), w = window.open("", "_blank");',
    'ddoc(b) { const d = DL.find(x => x.id == b.dataset.i); if(d?.type==="MAP")return MAP287.preview(d.id); const w = window.open("", "_blank");');
  edit('async deprev(b) { const w = window.open("", "_blank");',
    'async deprev(b) { if(DL.find(x=>x.id==b.dataset.i)?.type==="MAP")return MAP287.preview(+b.dataset.i); const w = window.open("", "_blank");');
  edit('const d = await deLoad(id), im = await deImgs(d); await h2pLoad();',
    'const d = await MAP287.load(id), im = await deImgs(d); await h2pLoad();');
  edit('  const html = docHTML(d, im), css =', '  let blob;\n  if(d.type==="MAP")blob=await MAP287.pdf(d,im);\n  else {\n  const html = docHTML(d, im), css =');
  edit('  try {\n    const blob = await h2pBlob(el);\n    if(d.remise_app_le)return blob;',
    '  blob=await h2pBlob(el);\n  }\n  if(d.remise_app_le)return blob;');
  edit('  } finally { }\n}\nObject.assign(ACT, {\n  msig()', '}\nObject.assign(ACT, {\n  msig()');
  // Contrôler le gabarit avant de recueillir définitivement la signature ou le refus.
  edit('      const png = refus ? PADS.t.png() : PADS.a.png(), pth =',
   '      if(d.type==="MAP")await MAP287.pdf({...d,de_etape:refus?"refus":"signee",signe_le:new Date().toISOString(),temoin_nom:tn,refus_motif:$("#dermo").value.trim()},{},true);\n      const png = refus ? PADS.t.png() : PADS.a.png(), pth =');
  // Le signataire et la personne qui recueille la décharge lisent le même texte.
  edit('let d; try { d = await deLoad(id); } catch (e) { return toast("Demande introuvable"); }',
    'let d; try { d = await MAP287.load(id); } catch (e) { return toast(e.message||"Demande introuvable"); }');
  edit('${paras(d.faits)}${paras(d.qualification)}</div></div>\n<label style="display:${isDE',
    '${d.type==="MAP"?MAP287.prose(d):paras(d.faits)+paras(d.qualification)}</div></div>\n<label style="display:${isDE');
  edit('const d=await deLoad(+b.dataset.i);\n     if(action==="History")',
       'const d=await MAP287.load(+b.dataset.i);\n     if(action==="History")');
  edit('${lines(next)}${next.consignes?', '${map?MAP287.prose(next):lines(next)}${!map&&next.consignes?');
  // Pas d'appel IA ni de copie de la réponse pour une MAP. Conserver la rédaction AVT.
  edit('const redige = async () => { $("#dcia").textContent = "✨ Rédaction par l’IA en cours…";',
    `let generation287=0;
  const redige = async () => {
    const gen=++generation287, map=$("#dcty").value==="MAP", status=$("#dcia");
    $("#dcfa").parentElement.hidden=$("#dcqu").parentElement.hidden=map;
    if(map){
      $("#dcfa").value=MAP287.intro(d);$("#dcqu").value="";
      status.textContent=$("#dcfa").value;
      return;
    }
    $("#dcfa").value=$("#dcqu").value="";
    status.textContent = "✨ Rédaction par l’IA en cours…";`);
  edit('      $("#dcfa").value = data.champs.faits || "";',
    '      if(gen!==generation287||status!==$("#dcia"))return;\n      $("#dcfa").value = data.champs.faits || "";');
  edit('      $("#dcfa").value = `Le ${fd(d.date_faits)},',
    '      if(gen!==generation287||status!==$("#dcia"))return;\n      $("#dcfa").value = `Le ${fd(d.date_faits)},');
  return html;
}
