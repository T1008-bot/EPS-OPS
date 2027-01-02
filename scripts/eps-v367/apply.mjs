import fs from 'node:fs';
export function apply367(html){
 const edit=(a,b)=>{if(html.split(a).length!==2)throw Error('DE367 cible ambiguë '+a.slice(0,100));html=html.replace(a,()=>b)};
 const code=fs.readFileSync(new URL('rh.js',import.meta.url),'utf8');
 edit('const D282=(()=>{',code+'\nconst D282=(()=>{');
 edit('const peutCreer = k => k == "DE" ? DE_ETAB.includes(ME.role)', 'const peutCreer = k => k == "DE" ? canCreate367()');
 edit('async function denewOpen(pre) {','async function denewOpen(pre) { if(!canCreate367())return toast("Création de demande d’explication non autorisée.");');
 edit('dirn = coAll.filter(c => DE_DIRN.includes(c.role) && c.id != UID)','dirn = RH367.map(p=>coAll.find(c=>c.id===p.id)||p)');
 edit('d.type == "DE" && !d.avis_mesure && (d.etabli_par == UID || DE_AV.includes(ME.role))','canAvis367(d)');
 edit('d.signe_le&&!d.avis_mesure&&(d.etabli_par===UID||DE_AV.includes(ME.role))','d.signe_le&&canAvis367(d)');
 edit('if(can366(d))b+=action("Second366","Ajouter un second chef","p");','if(can366(d))b+=action("Second366","Ajouter un second chef","p");\n   if(canDelegateAvis367(d))b+=action("AvisDeleguer367","Déléguer l’avis","w");');
 edit('Object.entries(MESL).map(([k, l]) =>','Object.entries(MESL).filter(([k])=>!(d.avis_delegue_uid===UID&&["superviseur_nettoyage","superviseur_bagages"].includes(ME.role)&&["classement","convocation"].includes(k))).map(([k, l]) =>');
 edit('async function deAvis(id) {','async function deAvis(id) { const auth367=await sb.rpc("de_avis_autorise367",{p_id:id});if(auth367.error||!auth367.data)return toast("Avis hiérarchique non autorisé.");');
 edit('pth = `de/${id}/${nom}.png`','pth = nom==="avis"?`de/${id}/avis-${UID}-${crypto.randomUUID()}.png`:`de/${id}/${nom}.png`');
 edit('d.delegue_dir&&DE_DIRN.includes(ME.role)','d.delegue_dir&&rhMember367()');
 // Role-based legacy button is further guarded by canRhRemise367 below.
 // Guard at the action entry point, independent of client buttons.
 edit('const a = d.agents || {}, isDE = d.type == "DE"; PADS = {};','if(!canRhRemise367(d))return toast("Remise non déléguée à ce compte.");\n  const a = d.agents || {}, isDE = d.type == "DE"; PADS = {};');
 edit('if(/^de-app:\\d+$/.test(r))','if(/^de-avis:\\d+$/.test(r))return await avisRoute367(+r.split(":")[1])&&current();\n if(/^de-dossier:\\d+$/.test(r))return await dossierRoute367(+r.split(":")[1])&&current();\n if(/^de-app:\\d+$/.test(r))');
 const start=html.indexOf('function docHTML(d, im = {}) {'),end=html.indexOf('\n}',start)+2;
 if(start<0||end<=start)throw Error("docHTML DE introuvable");
 let d=html.slice(start,end);
 const once=(a,b)=>{if(d.split(a).length!==2)throw Error("DE A4 cible "+a);d=d.replace(a,()=>b)};
 once('<div class="bx"><b>RÉPONSE DE L’AGENT','<div class="bx de-response${rep?"":" de-empty"}"><b>RÉPONSE DE L’AGENT');
 once('<div class="bx"><b>AVIS DU SUPERVISEUR PRINCIPAL','<div class="bx de-opinion${avis?"":" de-empty"}"><b>AVIS HIÉRARCHIQUE');
 once('<body>${draft ?', '<body${map||avt?"":\' class="de-doc"\'}>${draft ?');
 once('.pb{position:fixed;top:8px;right:8px}',"@page deSheet{size:A4;margin:12mm}body.de-doc{page:deSheet;font:11px/1.35 Arial,Helvetica,sans-serif;color:#111}.de-doc .hd{padding-bottom:5px;margin-bottom:8px}.de-doc .hd b{font-size:14px}.de-doc h1{font-size:15px;margin:8px 0 3px}.de-doc .ob{margin-bottom:8px}.de-doc table.in{margin:5px 0 9px}.de-doc table.in td{padding:3px 6px}.de-doc p{margin:0 0 5px;orphans:2;widows:2}.de-doc .bx{margin:6px 0;padding:6px 8px;min-height:0;break-inside:avoid}.de-doc .de-response.de-empty{min-height:120px}.de-doc .de-opinion.de-empty{min-height:100px}.de-doc .de-empty{background:repeating-linear-gradient(to bottom,transparent 0,transparent 17px,#e3e6eb 17px,#e3e6eb 18px);background-position:0 26px;background-clip:content-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}.de-doc .de-empty b{display:block;background:white;padding-bottom:4px}.de-doc table.two{margin-top:7px;break-inside:avoid}.de-doc table.two td{padding:5px}.de-doc .ft{margin-top:6px;padding-top:4px;font-size:9.5px}@media print{body.de-doc{padding:0;max-width:none}.de-doc .bx:not(.de-empty){break-inside:auto}}"+'.pb{position:fixed;top:8px;right:8px}');
 html=html.slice(0,start)+d+html.slice(end);
 // The existing PDF rasterizer parses <body>, so carry the new DE class into
 // its fragment and map 'body.de-doc' to '.pdfb.de-doc'. AVT/MAP remain unchanged.
 const beforeBody=html;
 html=html.replaceAll('html.match(/<body>([\\s\\S]*)<\\/body>/)','html.match(/<body(?: class="de-doc")?>([\\s\\S]*)<\\/body>/)');
 html=html.replaceAll('.replace(/body\\{/', '.replace(/body\\.de-doc/g, ".pdfb.de-doc").replace(/body\\{/');
 html=html.replaceAll('<div class="pdfb">\${body.replace','<div class="pdfb\${d.type==="DE"?" de-doc":""}">\${body.replace');
 html=html.replaceAll("'</style><div class=\"pdfb\">'+body.replace", "'</style><div class=\"pdfb'+(d.type===\"DE\"?' de-doc':'')+'\">'+body.replace");
 // Rasterizer's clone measures viewport before painting; fixed 800px mismatched mobile/desktop and clipped DE left edge.
 html=html.replace('ov.appendChild(el); document.body.appendChild(ov);', 'if(el.querySelector(".pdfb.de-doc")){el.style.width="718px";el.style.maxWidth="718px";el.style.margin="0";el.style.boxSizing="border-box";const b=el.querySelector(".pdfb.de-doc");b.style.cssText="box-sizing:border-box;width:100%;max-width:100%;margin:0;padding:12px";} ov.appendChild(el); document.body.appendChild(ov);');
 html=html.replace('windowWidth: 800 }, jsPDF:', 'windowWidth: el.querySelector(".pdfb.de-doc")?window.innerWidth:800 }, jsPDF:');
 if(html===beforeBody)throw Error('DE PDF fragment introuvable');
 return html;
}
