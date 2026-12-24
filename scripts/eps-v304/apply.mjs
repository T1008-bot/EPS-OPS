import {readFileSync} from 'node:fs';
export function apply304(html){
 function edit(a,b){
  if(!html.includes(a)||html.indexOf(a)!==html.lastIndexOf(a))throw Error("DE 304 · "+a.slice(0,65));
  html=html.replace(a,()=>b);
 }
 const source=readFileSync(new URL('direct.js',import.meta.url),'utf8');
 const role='function deEmetteur274(){\n  return !VUE && ["direction","superviseur_principal"';
 edit(role,source+'\n'+role.replace('"direction",','"direction","responsable_ops",'));
 edit('${D282.buttons(d)}','${D282.buttons(d)}${bouton304(d)}');
 edit('d.delegue_nom ? " · remise déléguée à " + E(d.delegue_nom)','d.delegue_nom ? (d.remise_app_le?" · délégation initiale à ":" · remise déléguée à ") + E(d.delegue_nom)');
 for(const k of ['deprev','depdf']){
  const a='async '+k+'(b) { ';
  edit(a,a+'if(DL.find(x=>x.id==b.dataset.i)?.type==="DE")return apercu304(+b.dataset.i); ');
 }
 const start=html.indexOf("function docHTML(d, im = {})"),end=html.indexOf("</html>",start);
 if(start<0||end<0)throw Error("Modèle de demande introuvable");
 const old=html.slice(start,end);
 let s=old.replace('const a = d.agents || {}, fem', 'if(d.type==="DE")d={...d,faits:String(d.faits||"").replace(/^\\s*(?:monsieur|madame)\\s*[,،]\\s*/i,"")};\n  const a = d.agents || {}, fem');
 s=s.replace('draft = d.a_signer_282 || d.statut == "propose"', 'draft = d.a_signer_282 || (d.statut == "propose" && !(d.type==="DE"&&d.etabli_par&&im.etab))');
 s=s.replace('.pb{position:fixed;', '${d.type==="DE"?"body{color:#182941;font-family:Arial,Helvetica,sans-serif;line-height:1.48}.hd{border-color:#1466bb}.hd b,h1{color:#1159a9}.hd span,.ft{color:#435c79}table.in td,table.two td,.bx{border-color:#82add8}table.in td:first-child{background:#dceeff;color:#0c4787}.bx>b,.sg>b,table.two td>b{color:#0b529d}.ob{color:#153763;font-size:13px}.ft{border-color:#85b1db}":""}\n.pb{position:fixed;');
 if(!s.includes('dceeff')||!s.includes('monsieur|madame'))throw Error("Style DE");
 return html.slice(0,start)+s+html.slice(end);
}
