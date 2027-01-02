/* EPS 371. Le menu définit les racines. NAVH est le chemin calculé depuis
   l'onglet jusqu'au parent direct, jamais la liste des écrans visités. */
const parent371 = Object.freeze({
  eff: "rh", pres: "rh", disc: "rh", alertes: "msg",
  presd: "shift", zon: "presd", vols: "shift", frm: "shift",
  tachx: "shift", tach: "tachx", sig: "tachx", bal: "tachx",
  rap: "shift", ir: "rap", fau: "rap", shr: "rap",
  magb: "mag", mags: "mag", maga: "mags", magc: "mag", cmd: "mag"
});
function path371(page, ok) {
  const path = [], seen = new Set([page]);
  let key = page;
  while (Object.hasOwn(parent371, key)) {
    key = parent371[key];
    if (seen.has(key)) break;
    seen.add(key);
    if (ok.includes(key)) path.unshift(key);
  }
  return path;
}
function access371() {
  const ok = accSite(ACC[ME.role] || ["shift"]);
  return ok.includes("shift") ? [...ok, "presd", "tachx"] : ok;
}
function levels371() {
  switch (NAV) {
    case "eff": return EQS.length;
    case "pres": return Number(!!PM);
    case "disc": return Number(!!DSEC);
    case "prof": return Number(PRI);
    case "arc": return Number(!!ARK);
    case "compta": return Number(CPT !== "paie" || !!PGO.page362);
    case "vols": return Number(VM !== "prog");
    default: return 0;
  }
}
function reset371(page, one = false) {
  switch (page) {
    case "eff": EQS = one && EQS.length > 1 ? ["*"] : []; break;
    case "pres": PM = ""; PMB = ""; NJDAY = ""; NJFOCUS = ""; break;
    case "disc": DSEC = ""; break;
    case "prof": PRI = false; break;
    case "arc": ARK = ""; break;
    case "vols": VM = "prog"; break;
    case "compta":
      CPT = "paie";
      PGO.page362 = ""; PGO.equipe362 = ""; PGO.chauffeurs362 = false;
      break;
  }
}
function syncParents371(ok = access371()) {
  NAVH = path371(NAV, ok).concat(Array(levels371()).fill(NAV));
  syncBrowser371();
}
function parentLabel371() {
  if (NAV === "eff" && EQS.length > 1) return "Équipes";
  if (NAV === "compta" && CPT === "paie" && PGO.page362) return "Situation globale";
  return PL(NAVH[NAVH.length - 1]);
}
const backBar = html => NAVH.length && !(NAV === "vols" && html?.includes('class="compact326"'))
  ? `<div class="row" style="justify-content:flex-start;margin:0 0 10px"><button type="button" class="btn" data-a="navback" style="font-weight:700">← Retour · ${E(parentLabel371())}</button></div>` : "";
async function navGo(p) {
  if (p === "tach") TFL = "a_faire";
  reset371(NAV);
  if (p !== NAV) NAVDIR = "f";
  NAV = p; SXA = null;
  return draw();
}
function ficheDest371() {
  const ok = access371();
  return ok.includes("eff") ? "eff" : ok.includes("rh") ? "rh" : "";
}
function ficheButton371(detail) {
  const dest = ficheDest371();
  const label = detail ? "Fiche agent" : dest && PL(dest);
  return label ? `<button type="button" class="btn" id="ficheParent371" data-a="navback" data-detail="${detail ? "1" : "0"}" style="position:sticky;top:0;z-index:3;flex:none;align-self:flex-start;background:var(--s);box-shadow:0 2px 6px #1526471f">← Retour · ${E(label)}</button>` : "";
}
function modalBack371() {
  const btn = $("#mf #ficheParent371");
  if (btn) {
    if (btn.dataset.detail === "1") {
      ficheDraw();
      $("#mf").scrollTop = 0;
      return;
    }
    const p = ficheDest371();
    discForget370();
    mdClose();
    if (!p || (p === NAV && !levels371())) return;
    NAVDIR = "b";
    reset371(NAV);
    NAV = p; SXA = null;
    return draw();
  }
  const local = $("#mf #dmback370, #mf #d370Back, #mf #q370back, #mf #sigBack371");
  if (local) return local.click();
  mdClose();
}
async function navBack() {
  if (!ME) return;
  if ($("#md.on")) return modalBack371();
  const ok = access371();
  const levels = levels371();
  const path = path371(NAV, ok);
  if (!levels && !path.length) return;
  const paie = NAV === "compta" && !!PGO.page362;
  reset371(NAV, true);
  if (!levels) NAV = path[path.length - 1];
  NAVDIR = levels ? "" : "b"; SXA = null;
  const mn = $("#mn");
  if (levels && mn) mn.scrollTop = 0;
  await draw();
  if (paie && cpVisible337() && !PGO.page362) $("#mn").scrollTop = PGO.scroll362 || 0;
}
Object.assign(ACT, { sxgo(b) { return navGo(b.dataset.k); }, navback: navBack });

/* Un cran par niveau pour les gestes natifs et le bouton du navigateur.
   Aucune donnée de dossier ni destination dans l'historique. Au retour,
   la destination est recalculée avec les droits courants. */
let moving371 = false;
function depth371() {
  const state = history.state;
  return Number.isSafeInteger(state?.depth371) && state.depth371 > 0 ? state.depth371 : 0;
}
function syncBrowser371() {
  if (moving371 || !ME || !$("#mn") || history.state?.carteFA365) return;
  try {
    const depth = NAVH.length + Number(!!$("#md.on")) + Number(!!$("#md.on #ficheParent371[data-detail='1']"));
    let current = depth371();
    if (current > depth) {
      moving371 = true;
      history.go(depth - current);
      return;
    }
    const url = new URL(location.href);
    if (url.searchParams.has("p") && !url.searchParams.has("nt") && !url.searchParams.has("n")) {
      url.searchParams.set("p", NAV);
    }
    if (url.href !== location.href) history.replaceState(history.state, "", url.href);
    while (current < depth) history.pushState({depth371: ++current}, "", url.href);
  } catch (_) { moving371 = false; }
}
addEventListener("popstate", () => {
  if (moving371) { moving371 = false; syncBrowser371(); return; }
  if (ME && $("#mn") && !history.state?.carteFA365) {
    void navBack().finally(syncBrowser371);
  }
});
const modal371 = $("#md");
if (modal371) new MutationObserver(syncBrowser371).observe(modal371, {attributes:true, attributeFilter:["class"]});
