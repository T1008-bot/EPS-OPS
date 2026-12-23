import {readFileSync} from "node:fs";
export function apply296(html){
  const read=f=>readFileSync(new URL(f,import.meta.url),"utf8");
  function edit(a,b){
    const start=html.indexOf(a);
    if(start<0||start!==html.lastIndexOf(a))throw Error("v296 · repère absent ou ambigu "+a.slice(0,80));
    html=html.slice(0,start)+b+html.slice(start+a.length);
  }
  html=html.replace('</head>','<style>'+read('original.css')+'</style></head>');
  const open='async function besoinOuvrir(k) { k = String(k); BOPEN = k;';
  edit(open,read('original.js')+'\nlet ebSeq296=0;\n'+open+`
  const seq=++ebSeq296,uid=UID,nav=NAV;
  const courant=()=>seq===ebSeq296 && uid===UID && nav===NAV && BOPEN===k;
  const ac=new AbortController(), timer=setTimeout(()=>ac.abort(),12000);
  try {`);
  const q='const q = sb.from("besoins").select("*, articles(nom,unite), magasins(nom)").order("id"), { data, error }';
  edit(q,q.replace('.order("id")','.order("id").abortSignal(ac.signal)'));
  edit('if (error || !(data || []).length) { BOPEN = null; return toast("Expression de besoin introuvable"); }',
       'if(!courant())return; if (error || !(data || []).length) { BOPEN=null;return toast(error?"Lecture impossible. Vérifiez votre connexion et réessayez.":"Expression de besoin introuvable"); }');
  edit('async function brecLoad(G) {','async function brecLoad(G,signal) {');
  const r='.select("groupe,statut,ecarts").in("groupe", k.slice(i, i + 150))';
  edit(r,r+'.abortSignal(signal)');
  edit('  await brecLoad([{ k: b.groupe || String(b.id) }]);','  await brecLoad([{ k: b.groupe || String(b.id) }],ac.signal); if(!courant())return;');
  edit('  mdOpen(`<div class="row"><h2>📦 Expression de besoin</h2><button type="button" class="btn" id="no">✕</button></div>\n<div class="card"',
       '  mdOpen(`<div class="ebHome"><div class="row"><h2>📦 Expression de besoin</h2><button type="button" class="btn" id="no">✕</button></div>\n<div class="card"');
  const inv='${bFacture({ k: b.groupe || String(b.id), g: b.groupe, L }, mg ? "trait" : "mes", null, 1)}';
  edit(inv,'<button class="btn ebSee" type="button">Voir l’original</button><div class="ebError" role="status" hidden></div>\n'+inv);
  const cl='  const cl = () => { BOPEN = null; mdClose(); }; $("#no").onclick = cl; $("#no2").onclick = cl;';
  edit('Fermer</button></div>`);\n'+cl,'Fermer</button></div></div><section class="ebView" hidden></section>`);\n  $("#mf").scrollTop=0;ebMount296(L,k);\n'+cl);
  const end='$("#bselR").onclick = () => besoinRuptureSel(cible(), b); }';
  edit(end,end+`
  } catch(e) { if(courant()){BOPEN=null;toast("Impossible d’ouvrir la demande. Veuillez réessayer.");} }
    finally {clearTimeout(timer);}`);
  edit('bopen(x) { besoinOuvrir(x.dataset.g); }',`async bopen(x) {
    const label=x.textContent;
    x.textContent="Ouverture…";
    try{await besoinOuvrir(x.dataset.g);}finally{x.textContent=label;}
  }`);
  edit('bf(x) { BF = x.dataset.v; draw(); }','bf(x) { BF=x.dataset.v; return draw(); }');
  edit('bmod(x) { const b = BL.find(y => y.id == x.dataset.i); if (!b) return;',
       'bmod(x) { const b = BL.find(y => y.id == x.dataset.i); if (!b) return BOPEN?besoinOuvrir(BOPEN):toast("Rouvrez le détail de la demande.");');
  // Le défilement des suggestions ne doit pas sélectionner l'article au premier contact.
  edit('box.querySelectorAll("[data-ar]").forEach(bt => bt.onmousedown = bt.ontouchstart = ev => { ev.preventDefault(); choisir(AR.find(a => a.id == bt.dataset.ar)); });',
       'box.querySelectorAll("[data-ar]").forEach(bt=>{bt.onmousedown=e=>e.preventDefault();bt.onclick=()=>choisir(AR.find(a=>a.id==bt.dataset.ar));});');
  edit('inp.onblur = () => setTimeout(() => { box.style.display = "none"; marque(); }, 200);',
       `const hide=()=>setTimeout(()=>{if(inp===document.activeElement || box.contains(document.activeElement))return;box.style.display="none";marque();},200);
       inp.onblur=hide;box.onfocusout=hide;`);
  return html;
}
