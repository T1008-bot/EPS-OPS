'use strict';
// Les formulaires historiques hors fiche conservent leur comportement.
module.exports=function discipline370(out,part) {
  const k='dist/eps-app-v266-2.js';
  const once=(from,to)=>{
    if(out[k].split(from).length!==2)throw Error('Discipline 370 · repère ambigu '+from.slice(0,90));
    out[k]=out[k].replace(from,()=>to);
  };
  once('async function denewOpen(pre) {',part('discipline.js')+'\nasync function denewOpen(pre) {');
  once('  await dePostesCharger();\n  if (!(await maSig())) { toast("Enregistrez d’abord votre signature : elle sera apposée sur la demande."); return msigOpen(() => denewOpen(pre)); }',
    '  await dePostesCharger();\n  if (pre?.quick370) { if(!discAlive370(pre.quick370))return; }\n  else if (!(await maSig())) { toast("Enregistrez d’abord votre signature : elle sera apposée sur la demande."); return msigOpen(() => denewOpen(pre)); }');
  once('  DESEL = null; const coAll = ((await sb.rpc("collaborateurs")).data || []),',
    '  const coAll = ((await sb.rpc("collaborateurs")).data || []),');
  once('  mdOpen(`<div class="s275">\n<div class="s275head"><h2>Demande d’explication',
    '  if(pre?.quick370 && !discAlive370(pre.quick370))return;\n  DESEL=null;\n  mdOpen(`<div class="s275">\n<div class="s275head"><h2>Demande d’explication');
  once('    if(linked)$("#dech").querySelector("button")?.remove();',
    '    if(linked||pre?.quick370)$("#dech").querySelector("button")?.remove();');
  once('  if(linked&&!DESEL){mdClose();','  if((linked||pre?.quick370)&&!DESEL){mdClose();');
  once('        sub.value=out.objet;facts.value=out.faits;previous=key;',
    '        sub.value=out.objet;facts.value=out.faits;previous=key;\n        if(pre?.quick370)discReview370(pre.quick370,key,sub,facts);');
  once('  deSaisie275(pre);\n  $("#deok").onclick = async () => {',
    '  deSaisie275(pre);\n  if(pre?.quick370){if(!DESEL)return;discBind370(pre.quick370);}\n  $("#deok").onclick = async () => {\n    if(pre?.quick370&&(!discAlive370(pre.quick370)||String(DESEL?.matricule)!==pre.quick370.mat))return toast("Vérifiez la fiche de l’agent.");');
  once('async function deDecider(id, type) {\n  if (!(await besoinSig(() => deDecider(id, type)))) return;\n  const d = await deLoad(id), a = d.agents || {}, dem = addD(today(), 1);',
    'async function deDecider(id, type, quick370) {\n  if (!quick370 && !(await besoinSig(() => deDecider(id, type)))) return;\n  const d = await deLoad(id), a = d.agents || {}, dem = addD(today(), 1);\n  if(quick370){if(!discAlive370(quick370))return;if(!discLinked370(quick370,d))return toast("Cette demande ne permet plus de décision. Rouvrez le dossier.");}');
  // Une réponse de rédaction automatique ne doit jamais remplacer une saisie déjà commencée.
  once('  let generation287=0;\n  const redige = async () => {',
    '  let generation287=0;\n  if(quick370&&type==="AVT")for(const el of [$("#dcfa"),$("#dcqu")])el.addEventListener("input",()=>{generation287++;$("#dcia").textContent="Texte modifié · vérifiez-le avant signature.";});\n  const redige = async () => {');
  once('  $("#dcty").onchange = () => { vis(); redige(); }; vis(); redige();\n  $("#dcok").onclick = async () => {',
    '  $("#dcty").onchange = () => { vis(); redige(); }; vis();\n  if(quick370){$("#dcty").parentElement.hidden=true;discBind370(quick370);}\n  if(quick370?.values&&type==="AVT")$("#dcia").textContent="Saisie reprise · vérifiez le texte avant signature."; else redige();\n  $("#dcok").onclick = async () => {\n    if(quick370&&(!discAlive370(quick370)||!discLinked370(quick370,d)||$("#dcty").value!==type))return toast("Vérifiez le dossier et le document.");');
  once('      if (d.test) await sb.rpc("element_test", { p_type: "disc", p_id: data.id, p_val: true });\n      const pth = await sigDE(data.id, "etab");',
    '      if(quick370)discForget370();\n      if (d.test) await sb.rpc("element_test", { p_type: "disc", p_id: data.id, p_val: true });\n      const pth = await sigDE(data.id, "etab");');
};
