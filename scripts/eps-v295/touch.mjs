// Seuls les fragments de la version de référence attendue sont remplacés.
export function interactions295(html,read) {
  function edit(a,b){
    const i=html.indexOf(a);
    if(i<0||i!==html.lastIndexOf(a))throw Error("v295 · interaction absente ou ambiguë "+a.slice(0,70));
    html=html.slice(0,i)+b+html.slice(i+a.length);
  }
  const lineContaining=needle=>{
    const i=html.indexOf(needle);
    if(i<0||i!==html.lastIndexOf(needle))throw Error(needle);
    return html.slice(html.lastIndexOf("\n",i)+1,html.indexOf("\n",i));
  };
  edit(lineContaining('const b = e.target.closest("[data-a],[data-p]")'),read('press.js')+read('clicks.js'));
  // Pendant le chargement la cible peut avoir bougé ou l'utilisateur avoir changé de page.
  edit('  if (g != DG) return;','  let press; while(g===DG && (press=epsPress295()))await press;\n  if(g!==DG || ref!==NAV || !mn.isConnected)return;');
  html=html.replace('</head>',`<style>
  button,[data-a],[data-p],.vwi[data-vx]{touch-action:manipulation}
  [data-p],[data-a],.vwi[data-vx]{-webkit-tap-highlight-color:rgba(30,96,188,.16)}
  button:active:not(:disabled),[data-a]:active:not(:disabled),[data-p]:active:not(:disabled){filter:brightness(.9)}
  [data-eps-pending]{cursor:progress;outline:2px solid currentColor;outline-offset:-2px}
  </style></head>`);
  // Des attributs data-vx sont aussi utilisés par les commandes de dictée.
  edit('const v = e.target.closest("[data-vx]"); if (v)', 'const v = e.target.closest(".vwi[data-vx]"); if (v)');
  edit('e.target.dataset && e.target.dataset.vx) { e.preventDefault(); vDetail', 'e.target.matches?.(".vwi[data-vx]")) { e.preventDefault(); vDetail');
  edit('const b = e.target.closest("[data-vx]"); if (!b || b.dataset.vx == "undo")', 'const b = e.target.closest(".vxb [data-vx]"); if (!b || b.dataset.vx == "undo")');
  // Préserver le menu et ses cibles lors des actualisations de la page courante.
  edit('  $("#nv").innerHTML = ', '  if(!(m && SHOWN===NAV && navOpen())) {\n  $("#nv").innerHTML = ');
  edit('fiche(b) { fiche(b.dataset.m); }','fiche(b) { return fiche(b.dataset.m); }');
  edit('sxgo(b) { navGo(b.dataset.k); }','sxgo(b) { return navGo(b.dataset.k); }');
  edit('  $("#rgn").onclick = () => { navClose(); ACT.rgl(); };', '  $("#rgn").onclick = () => { navClose(); ACT.rgl(); };\n  }');
  // Un geste interrompu (appel, centre de contrôle, passage en arrière-plan) ne
  // doit ni déclencher un retour ni conserver un calque mobile sur la page.
  edit('  document.addEventListener("touchstart", e => { const m = el(); y0 =',`  document.addEventListener("touchcancel",()=>{y0=null;dy=0;const i=$("#ptr");if(i&&!busy)i.style.opacity=0;},{passive:true});
  document.addEventListener("touchstart", e => { const m = el(); y0 =`);
  edit('  document.addEventListener("touchend", e => { if (x0 == null || innerWidth > 800)',`  document.addEventListener("touchcancel",()=>{x0=null;},{passive:true});
  document.addEventListener("touchend", e => { if (x0 == null || innerWidth > 800)`);
  edit('  document.addEventListener("touchstart", e => { const t = e.touches[0], m = mnE();',`  function resetSwipe(){
    if(!D)return;
    const {m,u,on}=D;D=null;
    u.remove();
    if(on){m.style.transform="";m.style.zIndex="";m.style.boxShadow="";}
  }
  document.addEventListener("touchcancel",resetSwipe,{passive:true});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)resetSwipe()});
  window.addEventListener("pagehide",resetSwipe);
  document.addEventListener("touchstart", e => { resetSwipe();if(e.touches.length!==1 || !e.target.closest?.("#mn") || e.target.closest("button,input,textarea,a,select,canvas,[data-a],[data-p],dialog"))return;
    const t = e.touches[0], m = mnE();`);
  edit('u.innerHTML = VC[pv] || "";','u.innerHTML = VC[pv] || "";u.inert=true;u.setAttribute("aria-hidden","true");u.querySelectorAll("[id]").forEach(n=>n.removeAttribute("id"));');
  // Ouvrir le panneau immédiatement. Les contrôles secondaires se chargent à part.
  const panel=lineContaining('<div style="margin-top:10px"><b>Notifications push (sur le téléphone)</b>');
  const options=panel.slice(panel.indexOf('<div class="m">'),-12);
  if(!options.includes('pe.ok')||!panel.endsWith('</div></div>'))throw Error("Réglages push");
  edit(panel,panel.slice(0,panel.indexOf('<div class="m">'))+'<div id="epsPush295" aria-live="polite" class="m">Vérification…</div></div></div>');
  edit('async rgl() { if (UID == SUPPR_UID) WCHV = await wchVariante();','rgl() {');
  edit('const pe = await pushEtat().catch(() => ({ ok: false, txt: "État inconnu." })), th = TH.get()', 'const th = TH.get()');
  const end=lineContaining('$'+'{rgB("rglo",');
  edit(end,end+`
    const slot=$("#epsPush295"),uid=UID;
    const current=()=>uid===UID&&slot?.isConnected&&$("#md.on");
    if(uid===SUPPR_UID)wchVariante().then(v=>{
      if(!current())return;
      WCHV=v;
      document.querySelectorAll('#mf [data-a="rgwch"]').forEach(b=>b.classList.toggle("p",b.dataset.k===v));
    }).catch(()=>{});
    const timer=setTimeout(()=>{if(current())slot.textContent="Vérification en attente. Les autres réglages restent accessibles.";},5000);
    pushEtat().then(pe=>{
      if(!current())return;
      slot.innerHTML=${String.fromCharCode(96)}${options}${String.fromCharCode(96)};
    }).catch(()=>{if(current())slot.textContent="État indisponible.";}).finally(()=>clearTimeout(timer));`);
  return html;
}
