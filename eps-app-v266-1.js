window.__mk && __mk("lib");

const sb = supabase.createClient("https://gkvavxjwcdyicvqgqzut.supabase.co", "sb_publishable_zrClb2fGhN8rmOp4w3a9kw_LN9t2eqU");
const $ = s => document.querySelector(s);
const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const N = s => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const H = 36e5, p2 = n => String(n).padStart(2, "0");
const T = s => /[zZ]$|[+-]\d\d:?\d\d$/.test(s) ? s : String(s).replace(" ", "T") + "Z";
const hm = d => { d = new Date(d); return p2(d.getUTCHours()) + "h" + p2(d.getUTCMinutes()); };
const dmy = d => { d = new Date(d); return p2(d.getUTCDate()) + "/" + p2(d.getUTCMonth() + 1); };
const ymd = d => new Date(d).toISOString().slice(0, 10);
const dg = t => String(t).replace(/\D/g, "").slice(-8);

const RL = { direction: "Directeur des Opérations", responsable_ops: "Responsable des Opérations", coordinateur_ops: "Coordinateur des Opérations", responsable_rh: "Responsable RH", assistante_rh: "Assistante RH", responsable_technique: "Responsable Technique", responsable_comptabilite: "Responsable Comptabilité", approvisionnement: "Responsable Approvisionnement", superviseur_principal: "Superviseur Principal", superviseur_nettoyage: "Superviseur Nettoyage", superviseur_bagages: "Superviseur Manutention", chef_nettoyage: "Chef d’équipe Nettoyage", chef_bagages: "Chef d’équipe Manutention" };
const ALL = ["shift", "tach", "vols", "alertes", "rap", "eff", "ir", "prof", "pres", "zon", "sig", "tech", "disc", "mag"];
const OPS = ["shift", "tach", "vols", "alertes", "rap", "eff", "prof", "zon", "sig", "disc", "mag"];
/* direction, responsable et coordinateur des opérations : tout ; superviseurs principaux : tout sauf la comptabilité */
const ACC = { direction: [...ALL, "cmd", "compta", "veille"], responsable_ops: [...ALL, "cmd", "compta", "veille"], coordinateur_ops: [...ALL, "cmd", "compta", "veille"], superviseur_principal: [...ALL], superviseur_nettoyage: ALL, superviseur_bagages: ALL.filter(p => !["zon", "ir"].includes(p)), chef_nettoyage: [...OPS.filter(p => p != "mag"), "tech"], chef_bagages: [...OPS.filter(p => p != "zon"), "tech"], responsable_rh: ["tach", "shift", "eff", "pres", "disc", "prof"], assistante_rh: ["tach", "shift", "eff", "pres", "disc", "prof"], responsable_comptabilite: ["compta", "tach", "cmd", "mag", "eff", "pres", "disc", "prof"], responsable_technique: ["shift", "tach", "vols", "sig", "tech", "mag", "cmd", "prof"], approvisionnement: ["shift", "tach", "sig", "mag", "tech", "cmd", "prof", "eff", "pres", "disc", "compta"] };
Object.values(ACC).forEach(L => { if (!L.includes("msg")) L.splice(Math.min(1, L.length), 0, "msg"); }); Object.entries({ bal: ["responsable_technique", "direction", "responsable_ops", "coordinateur_ops", "superviseur_principal", "superviseur_nettoyage", "chef_nettoyage"], frm: ["responsable_technique", "direction", "responsable_ops", "coordinateur_ops", "superviseur_principal", "superviseur_nettoyage", "superviseur_bagages", "responsable_rh", "assistante_rh", "chef_nettoyage", "chef_bagages"] }).forEach(([k, R]) => R.forEach(r => { if (ACC[r] && !ACC[r].includes(k)) ACC[r].push(k); }));
Object.entries(ACC).forEach(([r, L]) => { if (!["chef_nettoyage", "chef_bagages"].includes(r) && !L.includes("arc")) { const i = L.indexOf("prof"); L.splice(i >= 0 ? i : L.length, 0, "arc"); } }); Object.values(ACC).forEach(L => { if (["pres", "disc", "eff"].some(k => L.includes(k)) && !L.includes("rh")) L.push("rh"); });
Object.values(ACC).forEach(L => { if (L.includes("mag")) ["magb", "mags", "magc", "maga"].forEach(k => { if (!L.includes(k)) L.push(k); }); });
const WR = ["direction", "responsable_ops", "coordinateur_ops", "responsable_rh", "assistante_rh", "approvisionnement", "superviseur_principal", "superviseur_nettoyage", "superviseur_bagages", "chef_nettoyage", "chef_bagages"];
const VR = ["direction", "responsable_ops", "coordinateur_ops", "superviseur_principal", "superviseur_nettoyage", "superviseur_bagages"];
const IC = { arc: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>', veille: '<path d="M3 10.5v3a1 1 0 0 0 1 1h2.5L12 19V5L6.5 9.5H4a1 1 0 0 0-1 1z"/><path d="M15.5 9a3.5 3.5 0 0 1 0 6M18 6.5a7 7 0 0 1 0 11"/>', msg: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z"/><path d="M8 8.5h8M8 11.5h5"/>', rh: '<circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M2.5 20v-1.5A4.5 4.5 0 0 1 7 14h2a4.5 4.5 0 0 1 4.5 4.5V20M14 14.5h3a4 4 0 0 1 4 4V20"/>', compta: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M8 6V4h8v2M3 12h18M12 11v3"/>', cmd: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.5L21 8H6"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>', zon: '<path d="M12 21s-7-6.3-7-11a7 7 0 0 1 14 0c0 4.7-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>', tech: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>', shift: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', alertes: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>', vols: '<path d="M2 16l20-6-2-3-9 1-4-4-2 1 2 5-6 2z"/><path d="M12 17l1 4 2-1-1-5"/>', eff: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>', pres: '<path d="M3 3v18h18"/><path d="M7 16V9M12 16V5M17 16v-4"/>', disc: '<path d="M12 3v18M5 7h14M8 21h8"/><path d="M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>', mag: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>', tach: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m8 12 3 3 5-6"/>', sig: '<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><path d="M3 14h3v5H4a1 1 0 0 1-1-1zM21 14h-3v5h2a1 1 0 0 0 1-1z"/><path d="M18 19a3 3 0 0 1-3 3h-2"/>', ir: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>', prof: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>', theme: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>' };
const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k] || ""}</svg>`;
const TH = { get() { try { return localStorage.getItem("th") || "bleu"; } catch (e) { return "bleu"; } }, set(v) { try { localStorage.setItem("th", v); } catch (e) { } document.documentElement.dataset.theme = v; } };
document.documentElement.dataset.theme = TH.get();
const navClose = () => document.body.classList.remove("nvo"), navOpen = () => document.body.classList.contains("nvo");
const P = { veille: ["📢", "Appels d’offres"], shift: ["⏱", "Mon shift"], msg: ["💬", "Messagerie & Alertes"], alertes: ["🔔", "Alertes"], vols: ["✈️", "Vols"], eff: ["🗂", "Effectifs & annuaire"], pres: ["📊", "Suivi présence"], disc: ["⚖️", "Discipline"], mag: ["📦", "Magasins"], tach: ["✅", "Tâches & planning"], sig: ["📣", "Help Desk"], ir: ["📄", "Incidents"], prof: ["👤", "Mon profil"], tech: ["🔧", "Technique"], zon: ["📍", "Zones & dispatching"], cmd: ["🛒", "Demandes d’achat"], magb: ["📝", "Expressions de besoin"], mags: ["📦", "Mouvements & stock"], magc: ["📈", "Consommation"], maga: ["📦", "Historique de l’article"], compta: ["💼", "Comptabilité"], rh: ["👥", "Ressources humaines"], arc: ["🗄", "Archives & documents"], bal: ["🚛", "Camion balayeur"], frm: ["🎓", "Formations & briefings"] };
const SL = { h: "Hors shift", p: "Présent", nj: "Abs. non justifiée", j: "Abs. justifiée", c: "Congé", mp: "Mise à pied" };
const SA = { ouverte: "Ouverte", prise_en_charge: "Prise en charge", close: "Clôturée", remplacee: "Remplacée" };
/* page ouverte conservée : après actualisation ou retour dans l’application (moins de 6 h), on revient sur la même page */
function navLu() { try { const o = JSON.parse(localStorage.getItem("navp") || "{}"); return o.t && Date.now() - o.t < 6 * 3600e3 && typeof o.p == "string" ? o : {}; } catch (e) { return {}; } }
function navEcrit() { try { localStorage.setItem("navp", JSON.stringify({ p: NAV, h: NAVH.slice(-10), y: scrollY, t: Date.now() })); } catch (e) { } }
addEventListener("visibilitychange", () => { if (document.visibilityState == "hidden") navEcrit(); else if (typeof NAV != "undefined" && NAV == "shift" && ME && !document.querySelector("#md.on")) { if (SHV && typeof shGo == "function") { SHV = 0; SHO = 0; VD = 0; } draw(1); } });
/* accueil : rapports, appels et alertes recalculés toutes les 3 minutes (sans fenêtre ouverte ni saisie en cours) */
setInterval(() => { try { if (document.visibilityState == "visible" && NAV == "shift" && ME && !document.querySelector("#md.on") && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")) draw(1); } catch (e) { } }, 180000); addEventListener("pagehide", navEcrit);
let UID = null, ME, AG = [], ST = {}, AL = [], NAV = new URLSearchParams(location.search).get("p") || navLu().p || "shift", VD = 0, F = { q: "", eq: "", sv: "", st: "", bd: "" };

function lab(root = document) { root.querySelectorAll(".sc table").forEach(t => { const hs = [...t.querySelectorAll("tr:first-child th")].map(x => x.textContent); t.querySelectorAll("tr").forEach(r => { if (r.querySelector("th")) return; [...r.children].forEach((c, i) => { if (c.colSpan < 2 && hs[i]) c.dataset.l = hs[i]; }); }); }); }
const setEl = () => { $("#el").innerHTML = eT(); lab($("#el")); };
const toast = m => { const t = $("#ts"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.i); toast.i = setTimeout(() => t.classList.remove("on"), 3200); };
const head = (t, s, b) => `<div class="row"><div><h2 style="font-size:17px">${t}</h2><div class="m">${s || ""}</div></div>${b || ""}</div>`;
function ask(title, fs, ok, onCancel) {
  const f = $("#mf");
  f.innerHTML = `<h2>${E(title)}</h2>` + fs.map(x => `<div><label>${E(x.l)}</label>${x.o ? `<select name="${x.k}">${x.o.map(o => { o = Array.isArray(o) ? o : [o, o]; return `<option value="${E(o[0])}"${x.v == o[0] ? " selected" : ""}>${E(o[1])}</option>`; }).join("")}</select>` : x.t == "ta" ? `<textarea name="${x.k}" rows="4" ${x.r ? "required" : ""}${x.obj ? ` data-objet="[name=${x.obj}]" data-doc="${E(title)}"` : ""}>${E(x.v || "")}</textarea>` : `<input name="${x.k}" type="${x.t || "text"}" value="${E(x.v || "")}" ${x.r ? "required" : ""}>`}</div>`).join("") + `<div class="row" style="justify-content:flex-end"><button type="button" class="btn" id="no">Annuler</button><button class="btn p">Valider</button></div>`;
  $("#md").classList.add("on"); $("#no").onclick = () => {$("#md").classList.remove("on"); if(typeof onCancel==="function")onCancel()};
  f.onsubmit = e => { e.preventDefault(); const v = Object.fromEntries(new FormData(f)); $("#md").classList.remove("on"); ok(v); };
}

/* ---------- Shift ---------- */
const ROT = [3, 1, 2];
function shiftStart(now = new Date()) { const s = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 8)); if (now < s) s.setUTCDate(s.getUTCDate() - 1); return s; }
function garde(s) { const k = Math.round((Date.UTC(s.getUTCFullYear(), s.getUTCMonth(), s.getUTCDate()) - Date.UTC(2026, 10, 3)) / 864e5); return ROT[((k % 3) + 3) % 3]; }
const today = () => ymd(new Date());

/* ---------- Authentification ---------- */
function pageLogin(err) {
  $("#app").innerHTML = `<div class="lg"><form id="lf" class="card"><img src="${LG_EPS}" alt="EPS"><div style="width:50px;height:3px;background:#c8372d;margin:0 auto"></div><h1 style="text-align:center;color:#1f3a8a;font-size:20px;letter-spacing:1px;font-weight:700;margin:4px 0">EPS OPERTAIONS</h1><p class="m" style="margin:0 0 6px">Opérations aéroport de Nouakchott</p>${err ? `<div class="al">${E(err)}</div>` : ""}<label>Numéro de téléphone ou adresse e-mail</label><input id="t" inputmode="email" autocomplete="username" required><label>Mot de passe</label><input id="pw" type="password" autocomplete="current-password" required><button class="btn p" style="width:100%;margin-top:8px">Se connecter</button><button type="button" id="mdpo" style="display:block;margin:12px auto 0;background:none;border:0;color:var(--p);font-weight:700;font-size:14px;text-decoration:underline;cursor:pointer">Mot de passe oublié ?</button><button type="button" class="btn" id="ins" style="width:100%;margin-top:8px;display:none">⬇️ Télécharger l’app</button></form></div>`;
  $("#mdpo").onclick = () => pageOubli({ et: 1, id: $("#t").value.trim() });
  $("#lf").onsubmit = async e => {
    e.preventDefault();
    const id = $("#t").value.trim(); let em = dg(id) + "@eps-ops.mr";
    if (/@/.test(id)) { if (/@eps-ops\.mr$/i.test(id)) em = id.toLowerCase(); else { const { data } = await sb.rpc("login_par_email", { p_email: id }); if (!data) return pageLogin("Adresse e-mail inconnue : utilisez votre numéro de téléphone ou demandez à l’administrateur d’enregistrer votre e-mail."); em = data; } }
    const { error } = await sb.auth.signInWithPassword({ email: em, password: $("#pw").value });
    if (error) return pageLogin("Identifiant ou mot de passe incorrect.");
    start();
  };
}
/* mot de passe oublié : demande adressée au responsable des opérations (ou lien par e-mail quand l'envoi d'e-mails est activé) */
async function pageOubli(o) { const lg = `<img src="${LG_EPS}" alt="EPS">`, hd = t => `<div class="row" style="align-items:center"><button type="button" class="btn" id="obk">← Retour</button><b>${t}</b><span></span></div>`;
  const sh = h => { $("#app").innerHTML = `<div class="lg"><form id="of" class="card">${h}</form></div>`; $("#of").onsubmit = e => e.preventDefault(); if ($("#obk")) $("#obk").onclick = () => o.et > 1 && o.et < 4 ? pageOubli({ ...o, et: 1 }) : pageLogin(); };
  if (o.et == 1) { sh(`${hd("Mot de passe oublié")}${lg}<b>Retrouver votre compte</b><p class="m" style="margin:4px 0 0">Saisissez le numéro de téléphone (ou l’adresse e-mail) qui vous sert d’identifiant.</p><label>Numéro de téléphone ou e-mail</label><input id="oid" inputmode="email" autocomplete="username" value="${E(o.id || "")}"><button class="btn p" id="ogo" style="width:100%;margin-top:10px">Continuer</button>`);
    $("#ogo").onclick = async () => { const id = $("#oid").value.trim(); if (!id) return toast("Saisissez votre numéro"); const b = $("#ogo"); b.disabled = true; b.textContent = "…"; let data = null; try { data = (await sb.rpc("mdp_options", { p_ident: id })).data; } catch (_) { } pageOubli({ et: data && data.email ? 2 : 3, id, email: data && data.email }); }; return; }
  if (o.et == 2) { sh(`${hd("Mot de passe oublié")}<b>Comment voulez-vous réinitialiser ?</b>
<label style="display:flex;gap:10px;align-items:flex-start;border:2px solid var(--p);border-radius:14px;padding:12px;margin-top:10px;cursor:pointer"><input type="radio" name="oc" value="email" checked style="width:auto;margin-top:3px"><span><b>Recevoir un lien par e-mail</b><br><span class="m">à ${E(o.email)} · valable 1 heure</span></span></label>
<label style="display:flex;gap:10px;align-items:flex-start;border:1px solid var(--b);border-radius:14px;padding:12px;margin-top:8px;cursor:pointer"><input type="radio" name="oc" value="resp" style="width:auto;margin-top:3px"><span><b>Demander à El Moustapha</b><br><span class="m">Responsable des opérations. Il vous rappelle sur votre numéro enregistré.</span></span></label>
<button class="btn p" id="ogo" style="width:100%;margin-top:10px">Envoyer</button>`);
    $("#ogo").onclick = async () => { const c = (document.querySelector("[name=oc]:checked") || {}).value; if (c != "email") return pageOubli({ ...o, et: 3 }); const b = $("#ogo"); b.disabled = true; b.textContent = "Envoi…"; await sb.functions.invoke("mdp-email", { body: { mode: "envoyer", ident: o.id, url: location.origin + location.pathname } }).catch(() => { }); pageOubli({ ...o, et: 4, via: "email" }); }; return; }
  if (o.et == 3) { sh(`${hd("Mot de passe oublié")}<b>Demander la réinitialisation</b><p class="m" style="margin:4px 0 0">Votre demande sera envoyée à <b>El Moustapha Ahmed Dedda</b>, responsable des opérations. Il vous rappellera sur votre numéro enregistré pour vérifier votre identité.</p><label>Message (facultatif)</label><textarea id="omsg" rows="3" placeholder="Ex. : nouveau téléphone, mot de passe oublié…"></textarea><button class="btn p" id="ogo" style="width:100%;margin-top:10px">Envoyer la demande</button>`);
    $("#ogo").onclick = async () => { const b = $("#ogo"); b.disabled = true; b.textContent = "Envoi…"; const { error } = await sb.rpc("mdp_demander", { p_ident: o.id, p_message: $("#omsg").value.trim() || null }); if (error) { b.disabled = false; b.textContent = "Envoyer la demande"; return toast("Envoi impossible : " + error.message); } pageOubli({ ...o, et: 4, via: "resp" }); }; return; }
  sh(`${lg}<div style="background:#e7f5ee;border-radius:14px;padding:14px;text-align:center"><b style="display:block;color:#16a34a;font-size:17px">✓ Demande envoyée</b><span class="m">${o.via == "email" ? "Si une adresse e-mail est enregistrée sur ce compte, un lien vient d’y être envoyé. Ouvrez-le dans l’heure." : "El Moustapha Ahmed Dedda va vous rappeler. Gardez votre téléphone à portée de main."}</span></div>
<p class="m">${o.via == "email" ? "Le lien mène directement à l’écran « Nouveau mot de passe »." : "Votre mot de passe redeviendra votre numéro de téléphone. À la connexion, l’application vous demandera d’en choisir un nouveau."}</p><button class="btn" id="obk2" style="width:100%">Retour à la connexion</button>`);
  $("#obk2").onclick = () => pageLogin(); }
/* lien reçu par e-mail : choix du nouveau mot de passe */
function pageJeton(j, err) { $("#app").innerHTML = `<div class="lg"><form id="jf" class="card"><img src="${LG_EPS}" alt="EPS"><h1>Nouveau mot de passe</h1><p class="m" style="margin:0 0 6px">Choisissez votre nouveau mot de passe EPS OPERTAIONS (8 caractères minimum, différent de votre numéro).</p>${err ? `<div class="al">${E(err)}</div>` : ""}<label>Nouveau mot de passe</label><input id="j1" type="password" autocomplete="new-password" required><label>Confirmer</label><input id="j2" type="password" autocomplete="new-password" required><button class="btn p" style="width:100%;margin-top:8px">Enregistrer</button></form></div>`;
  const fin = () => { try { history.replaceState(null, "", location.pathname); } catch (_) { } };
  $("#jf").onsubmit = async e => { e.preventDefault(); const a = $("#j1").value; if (a.length < 8) return pageJeton(j, "8 caractères minimum."); if (a !== $("#j2").value) return pageJeton(j, "Les deux mots de passe sont différents.");
    const { data, error } = await sb.functions.invoke("mdp-email", { body: { mode: "definir", jeton: j, mdp: a } }); if (error || !data || data.erreur) return pageJeton(j, (data && data.erreur) || "Enregistrement impossible, réessayez.");
    fin(); $("#app").innerHTML = `<div class="lg"><div class="card"><img src="${LG_EPS}" alt="EPS"><div style="background:#e7f5ee;border-radius:14px;padding:14px;text-align:center"><b style="display:block;color:#16a34a;font-size:17px">✓ Mot de passe enregistré</b><span class="m">Connectez-vous avec votre numéro et votre nouveau mot de passe.</span></div><button class="btn p" id="jgo" style="width:100%;margin-top:10px">Se connecter</button></div></div>`; $("#jgo").onclick = () => { pageLogin(); if (data.identifiant && $("#t")) $("#t").value = data.identifiant; }; }; }
/* demandes de réinitialisation : réservé au responsable des opérations */
async function mdpListe() { const { data, error } = await sb.rpc("mdp_liste"); if (error) return toast("Refusé : " + error.message); const L = data || [], att = L.filter(d => d.statut == "en_attente");
  const fiche = d => `<div class="card" style="margin:0"><div class="row"><b style="font-size:16px">${E(d.nom || "?")}</b><span class="bd ${d.statut == "en_attente" || d.statut == "lien_envoye" ? "warn" : d.statut == "refusee" ? "bad" : "ok"}">${{ en_attente: "en attente", faite: "réinitialisé", refusee: "refusé", lien_envoye: "lien e-mail envoyé", lien_utilise: "changé par e-mail" }[d.statut] || d.statut}</span></div>
<div class="m">${E(d.poste || "")}</div><div class="m">Identifiant <b>${E(d.identifiant || "")}</b> · demandé le ${dmy(d.cree_le)} à ${hh(d.cree_le)}${d.message ? `<br>Message : « ${E(d.message)} »` : ""}${d.traite_par ? `<br>${d.statut == "faite" ? "Réinitialisé par" : d.statut == "refusee" ? "Refusé par" : "Changé par"} ${E(d.traite_par)} le ${dmy(d.traite_le)} à ${hh(d.traite_le)}${d.motif_refus ? " · " + E(d.motif_refus) : ""}` : ""}</div>
${d.statut == "en_attente" ? `<a class="btn" href="tel:${E(String(d.tel || d.identifiant || "").replace(/\D/g, ""))}" style="width:100%;justify-content:center;margin-top:8px">📞 Appeler ${E(d.tel || d.identifiant || "")}</a>
<label style="display:flex;gap:8px;align-items:flex-start;margin-top:8px"><input type="checkbox" data-mv="${d.id}" style="width:auto;margin-top:3px"><span>J’ai vérifié l’identité de la personne par téléphone</span></label>
<div class="row" style="gap:6px;margin-top:8px"><button type="button" class="btn d" data-mr="${d.id}" style="flex:1;justify-content:center">Refuser</button><button type="button" class="btn p" data-mo="${d.id}" style="flex:2;justify-content:center">Réinitialiser le mot de passe</button></div>` : ""}</div>`;
  mdOpen(`<div class="row"><button type="button" class="btn" id="no">← Retour</button><b>🔑 Mots de passe oubliés</b><span></span></div>${att.length ? "" : '<div class="m">Aucune demande en attente.</div>'}${att.map(fiche).join("")}${L.length > att.length ? `<b style="margin-top:6px">Historique</b>${L.filter(d => d.statut != "en_attente").map(fiche).join("")}` : ""}`);
  $("#no").onclick = mdClose;
  document.querySelectorAll("[data-mo]").forEach(b => b.onclick = async () => { const id = +b.dataset.mo, v = document.querySelector(`[data-mv="${id}"]`).checked; if (!v) return toast("Cochez d’abord la vérification d’identité");
    const { error } = await sb.rpc("mdp_traiter", { p_id: id, p_action: "reinitialiser", p_verifie: true }); if (error) return toast("Refusé : " + error.message); toast("Mot de passe réinitialisé : le numéro de téléphone, à changer à la connexion"); mdpListe(); });
  document.querySelectorAll("[data-mr]").forEach(b => b.onclick = () => ask("Refuser la demande", [{ k: "m", l: "Motif (facultatif)", t: "ta" }], async v => { const { error } = await sb.rpc("mdp_traiter", { p_id: +b.dataset.mr, p_action: "refuser", p_motif: v.m || null }); if (error) return toast("Refusé : " + error.message); toast("Demande refusée"); mdpListe(); })); }
function pageChange(err) {
  $("#app").innerHTML = `<div class="lg"><form id="cf" class="card"><img src="${LG_EPS}" alt="EPS"><h1>Nouveau mot de passe</h1><p class="m" style="margin:0 0 6px">Bonjour ${E(ME.nom)}. Pour votre sécurité, choisissez un mot de passe personnel (8 caractères minimum, différent de votre numéro).</p>${err ? `<div class="al">${E(err)}</div>` : ""}<label>Nouveau mot de passe</label><input id="n1" type="password" autocomplete="new-password" required><label>Confirmer</label><input id="n2" type="password" autocomplete="new-password" required><button class="btn p" style="width:100%;margin-top:8px">Enregistrer</button></form></div>`;
  $("#cf").onsubmit = async e => {
    e.preventDefault();
    const a = $("#n1").value;
    if (a.length < 8) return pageChange("8 caractères minimum.");
    if (a.includes(ME.tel)) return pageChange("Le mot de passe ne doit pas contenir votre numéro.");
    if (a !== $("#n2").value) return pageChange("Les deux mots de passe sont différents.");
    const { error } = await sb.auth.updateUser({ password: a });
    if (error) return pageChange("Échec : " + error.message);
    await sb.rpc("mdp_change");
    ME.must_change = false; shell();
  };
}
async function start() {
  const mj = new URLSearchParams(location.search).get("mdpjeton"); if (mj) return pageJeton(mj);
  const { data: { session } } = await sb.auth.getSession(); __mk("session");
  if (!session) return pageLogin();
  const cle = "me_" + session.user.id, pp = sb.from("profiles").select("*").eq("id", session.user.id).maybeSingle(); let pc = null;
  try { pc = JSON.parse(localStorage.getItem(cle) || "null"); } catch (e) { }
  const memo = p => { try { localStorage.setItem(cle, JSON.stringify(p)); } catch (e) { } };
  /* ouverture immédiate avec le profil mémorisé ; le profil réel est vérifié en arrière-plan */
  if (pc && pc.actif && !pc.must_change) {
    ME = pc; UID = session.user.id; shell(); __mk("shell");
    pp.then(({ data: p }) => { __mk("profil"); if (!p || !p.actif) { try { localStorage.removeItem(cle); } catch (e) { } sb.auth.signOut(); return pageLogin("Compte non autorisé."); }
      memo(p); if (p.role != pc.role || (p.site || "") != (pc.site || "") || p.must_change) return location.reload(); if (!ME0) Object.assign(ME, p); }, () => { });
    sb.rpc("marquer_connexion").then(() => { }, () => { }); return; }
  const { data: p } = await pp; __mk("profil");
  if (!p || !p.actif) { await sb.auth.signOut(); return pageLogin("Compte non autorisé."); }
  ME = p; UID = session.user.id; memo(p);
  sb.rpc("marquer_connexion").then(() => { }, () => { });
  if (p.must_change) return pageChange();
  shell(); __mk("shell");
}
/* envoi des mesures d’ouverture (une fois par ouverture) */
function perfEnvoi() { if (window.__perfOk || !UID) return; window.__perfOk = 1; try { const n = performance.getEntriesByType("navigation")[0] || {};
  const m = Object.assign({}, window.__PM, { nav_ttfb: Math.round(n.responseStart || 0), nav_html: Math.round(n.responseEnd || 0), nav_dom: Math.round(n.domInteractive || 0), html_ko: Math.round((n.transferSize || 0) / 1024), sw: !!(navigator.serviceWorker && navigator.serviceWorker.controller), reseau: (navigator.connection && navigator.connection.effectiveType) || "" });
  sb.from("perf_journal").insert({ nom: ME && ME.nom, ua: navigator.userAgent.slice(0, 180), mesures: m }).then(() => { }, () => { }); } catch (e) { } }

/* ---------- Données ---------- */
const NNIR = ["direction", "responsable_ops", "responsable_rh", "assistante_rh", "approvisionnement"];
let NNI = {};
/* site de rattachement des équipes terrain (superviseurs principaux, superviseurs, chefs d'équipe) : « aino » par défaut, sinon code du site */
const TERR = ["superviseur_principal", "superviseur_nettoyage", "superviseur_bagages", "chef_nettoyage", "chef_bagages"];
const MSITE = () => TERR.includes(ME?.role) ? (ME.site || "aino") : null, SUPAINO = () => !!MSITE();
const siteOk = a => { const m = MSITE(); return !m || (m == "aino" ? !a.site || /^aino/.test(a.site) : a.site == m); };
const magOk = x => { const m = MSITE(); return !m || (m == "aino" ? ["aino_nett", "aino_manut", "asecna"].includes(x.site) : x.site == m); };
/* onglets d'une équipe d'un autre site : uniquement ce qui concerne son site */
const accSite = L => { const m = MSITE(); return !m || m == "aino" ? L : L.filter(p => ["tach", "mag", "magb", "mags", "magc", "maga", "rh", "eff", "pres", "disc", "prof", "msg"].includes(p)); };
async function loadAG() { const { data } = await sb.from("agents").select("*").eq("actif", true).order("matricule"); AG = (data || []).filter(siteOk); asRoster=epsIsmail()?(data||[]).filter(a=>a.equipe===AS_TEAM&&a.site==='asecna'):[]; NNI = {}; if (NNIR.includes(ME.role)) { const r = await sb.from("agents_nni").select("matricule,nni,a_confirmer"); (r.data || []).forEach(x => NNI[x.matricule] = x); } }
const BC = { alertes: 0, pres: 0, msg: 0 };
function setB() { document.querySelectorAll(".nbd").forEach(el => { const n = BC[el.dataset.b] || 0; el.textContent = n > 99 ? "99+" : n || ""; }); const b = $("#bc"); if (b) b.textContent = (typeof NTU != "undefined" && NTU) ? (NTU > 99 ? "99+" : NTU) : ""; }
async function loadST() { const { data } = await sb.from("statuts_jour").select("matricule,statut,justification").eq("jour", ymd(shiftStart())); ST = {}; (data || []).forEach(r => ST[r.matricule] = r); await loadRA(); }
/* rapports de situation attendus ~9h30 et ~17h (relance à 10h30 / 17h30 si absents) */
let RA = [], PSV = [], MYPS = null;
/* prise / fin de service (chefs d'équipe et superviseurs) avec position au moment du clic */
const PSR = ["chef_nettoyage", "chef_bagages", "superviseur_nettoyage", "superviseur_bagages", "superviseur_principal", "responsable_ops", "coordinateur_ops"];
const PSVW = ["direction", "responsable_ops", "coordinateur_ops", "superviseur_principal", "superviseur_nettoyage", "superviseur_bagages", "responsable_rh", "assistante_rh", "approvisionnement", "responsable_technique"];
function psvCard() {
  /* dernier pointage de la personne, tous shifts confondus (cas d’un shift qui continue) */
  const last = MYPS, on = last && last.type == "prise", jsNow = ymd(shiftStart()), suite = on && last.jour_shift < jsNow, lieu = p => p.sur_site == null ? "position indisponible" : p.sur_site ? `sur le site (${Math.round(p.distance_m)} m)` : `hors site (${(p.distance_m / 1000).toFixed(1)} km)`;
  const me = PSR.includes(ME.role) ? `<div style="margin-top:8px"><b>📍 ${on ? (suite ? "Toujours en service depuis le shift du " + dmy(last.jour_shift + "T08:00:00Z") : "En service") + (last.supplementaire ? " · shift supplémentaire" : "") : last ? "Service terminé" : "Service non pris"}</b><div class="m">${last ? `${last.type == "prise" ? "Pris" : "Quitté"} le ${dmy(last.le)} à ${hm(new Date(last.le))} · ${lieu(last)}` : "Marquez votre arrivée à l’aéroport : les échéances de début de shift restent fixes."}</div></div>
` : "", btns = PSR.includes(ME.role) ? `<button type="button" class="btn ${on ? "" : "p"}" data-a="psvch" data-s="${suite ? 1 : ""}" style="white-space:normal;line-height:1.2;padding-left:6px;padding-right:6px">📍 Arrivée / départ</button>` : "";
  const PSVs = PSV.filter(p => !svcRole() || ["superviseur_principal", "direction", "responsable_ops", "coordinateur_ops"].includes(p.role) || (svcRole() == "N" ? /nettoy/i.test(p.service || "") : !/nettoy/i.test(p.service || ""))), PR = [...new Set(PSVs.map(p => p.user_id))].map(u => { const L = PSVs.filter(p => p.user_id == u), d = L[L.length - 1], a = L.filter(p => p.type == "prise")[0]; return d.type == "prise" ? { ...d, a } : null; }).filter(Boolean),
    all = PSVW.includes(ME.role) ? `<div class="card"><div class="row"><h2>👥 Encadrement présent</h2><button type="button" class="btn" data-a="psvhist">🕘 Historique</button></div>${PR.map(x => `<div class="li"><div><b>${E(x.nom)}</b> <span class="m">${E(x.role == "superviseur_principal" && /^[ÉE]quipe/.test(x.equipe || "") ? "Superviseur nettoyage" : RL[x.role] || x.role)}${x.equipe ? " · " + E(x.equipe) : ""}</span></div><div class="m" style="text-align:right">depuis ${hm(new Date(x.le))} · ${x.sur_site == null ? "position indisponible" : "📍 " + lieu(x)}</div></div>`).join("") || '<div class="m">Personne n’a encore pris son service sur ce shift.</div>'}</div>` : "";
  return { me, btns, all };
}
/* effectif prévu par équipe et situation du recrutement (config_alertes) */
let EFFP = { nettoyage: 31, nettoyage_n4: 33, manutention: 28 }, RECR = {};
async function loadCFG() { const { data } = await sb.from("config_alertes").select("cle,valeur").in("cle", ["effectif_prevu", "recrutement", "appel_app"]); (data || []).forEach(r => { if (r.cle == "appel_app") APON = !!(r.valeur && r.valeur.actif); else if (r.cle == "effectif_prevu") EFFP = { ...EFFP, ...(r.valeur || {}) }; else RECR = r.valeur || {}; }); }
const effPrev = e => /^Manut/.test(e) ? EFFP.manutention : e == "Équipe 4" ? EFFP.nettoyage_n4 : /^Équipe/.test(e) ? EFFP.nettoyage : null;
const RECL = { a_effectuer: "recrutement à effectuer", en_cours: "recrutement en cours", effectue: "recrutement effectué" };
const ecartTxt = (e, tot) => { const pv = effPrev(e); if (!pv || tot >= pv) return ""; return `<div class="m"><span class="bd warn">Écart ${pv - tot}</span> (${RECL[RECR[e]] || "besoin de recrutement"}) · effectif prévu ${pv}, inscrits ${tot}</div>`; };
/* carte d'effectif d'équipe (nettoyage et manutention, même présentation) ; r = dernier rapport de situation du staff */
const effCard = (e, lab, bdg, r) => {
  const t = team(e);
  /* chiffres tels que déclarés : appel de présence ou rapport de situation (Jotform), le plus récent ; jamais recalculés depuis l'annuaire */
  const ap = APL.find(x => x.equipe == e && x.fait_le), tA = ap ? Date.parse(ap.fait_le) : 0, tR = r ? T(r.cree_le) : 0;
  const src = ap && tA >= tR && ap.effectif ? { p: +ap.presents, n: +ap.effectif } : r && r.effectif ? { p: +r.present, n: +r.effectif } : ap ? { p: +ap.presents, n: +ap.effectif } : null;
  /* attendus = inscrits − congés − mises à pied : un congé n'est pas une absence */
  const att = src ? Math.max(src.n - t.c.c - t.c.mp, src.p) : 0, ok = !!src && att > 0, p = ok ? Math.min(100, Math.round(src.p / att * 100)) : 0, col = p < 80 ? "#e11d48" : "#16a34a", pv = effPrev(e);
  const pill = (l, v, c) => `<span class="ecp${c ? " " + c : ""}">${l} <b>${v}</b></span>`;
  return `<div class="card ecd" data-a="tecard" data-e="${E(e)}" role="button" tabindex="0"><div class="row"><b style="font-size:17px">${lab}</b><span class="bd info">${bdg}</span></div><div class="m">Chef(s) d’équipe : <b>${E(r && r.chefs ? nl(r.chefs) : t.chefs)}</b></div><div class="ecm"><span class="eck">${ok ? `${src.p} / ${att}` : `— / ${pv || t.tot}`}</span><span class="ecb"><i style="width:${p}%;background:${col}"></i></span><b style="color:${ok ? col : "var(--m)"}">${ok ? p + " %" : "—"}</b></div><div class="ecl">${pill("Abs. non just.", t.c.nj, t.c.nj ? "nj" : "")}${pill("Abs. just.", t.c.j)}${pill("Mises à pied", t.c.mp)}${pill("Congés", t.c.c)}${pv && t.tot < pv ? pill("Écart", pv - t.tot, "w") : ""}<span class="ecg">Détails ›</span></div>${ok ? "" : '<div class="m">Présence pas encore renseignée</div>'}${(() => { const src = [r ? "rapport Jotform " + hm(T(r.cree_le)) : "", ap ? "appel de présence " + hm(new Date(ap.fait_le)) : ""].filter(Boolean), rf = r && +r.renforts ? " · renfort " + r.renforts : "";
    return (src.length ? `<div class="m" style="margin-top:4px;font-size:11.5px;opacity:.8">Source : ${src.join(" · ")}${rf}</div>` : "") + (r ? "" : `<div class="m" style="margin-top:6px"><span class="bd warn">⏳ Rapport en attente</span></div>`); })()}</div>`;
};
/* relances compactes : « Situation du staff · N2 », « Mise à jour 17h », pastille orange (en retard) ou rouge (rappels répétés), bouton Relancer */
const raInfo = x => { const t = String(x.t || ""), eq = (t.match(/(Nettoyage|Manutention)\s*([NM]?\d)/) || [])[2] || "", eqL = eq ? (/^\d/.test(eq) ? (/Manut/.test(t) ? "M" : "N") + eq : eq) : "";
  const ty = /situation/i.test(t) ? "Situation du staff" : /dispatching/i.test(t) ? "Dispatching" : /\bappel\b/i.test(t) ? "Appel" : t.replace(/^[⚠⏱\s]+/, "").split(" — ")[0].replace(/\s*\(.*$/, "");
  const h = (t.match(/\((\d{1,2}h\d{0,2})\s*[–-]/) || t.match(/\((\d{1,2}h\d{0,2})\)/) || [])[1], n = +((t.match(/rappel n°\s*(\d+)/i) || [])[1] || (/2e rappel/i.test(t) ? 2 : 1));
  return { ty, eq: eqL, sous: h ? (/dispatching|\bappel\b/i.test(t) ? "Attendu à " + h : "Mise à jour " + h.replace(/h00$/, "h")) : "", rouge: n >= 2 || /RETARD/.test(t), n }; };
const raRow = x => { const i = raInfo(x); return `<div class="li" style="padding:7px 0;gap:8px"><div style="min-width:0"><b>${E(i.ty)}${i.eq ? " · " + E(i.eq) : ""}</b>${i.sous ? `<div class="m">${E(i.sous)}</div>` : ""}</div><div style="display:flex;gap:6px;align-items:center;flex-shrink:0"><span class="bd ${i.rouge ? "bad" : "warn"}" title="${E(x.t)}">En retard${i.n > 1 ? " · " + i.n + "e rappel" : ""}</span>${RLC.includes(ME.role) ? `<button type="button" class="btn p" data-a="relance" data-s="${x.sv}" data-n="${E(x.nom)}" data-m="${E(x.m || "Rapport de situation du staff " + x.nom + " non reçu")}" style="padding:5px 10px">🔔 Relancer</button>` : ""}</div></div>`; };
const raCard = x => `<div class="card" style="border-left:4px solid var(--red);padding:6px 12px">${raRow(x)}</div>`;
const raCards = L => L.length ? `<div class="card" style="border-left:4px solid var(--red);padding:6px 12px">${L.map(raRow).join("")}</div>` : "";
const RLC = ["direction", "responsable_ops", "coordinateur_ops", "superviseur_principal", "superviseur_nettoyage", "superviseur_bagages"];

/* même personne malgré les variantes d'écriture (M., accents, une lettre d'écart : Bolbacar / Boibacar) : même nom de famille (dernier mot) et au moins 2 mots communs, ou tous les mots du nom le plus court */
const nomEq = (a, b) => { const tk = x => N(x).replace(/\(.*?\)/g, " ").trim().replace(/^(m|mme|mr)\.?\s+/, "").replace(/[^a-z ]/g, " ").split(/\s+/).filter(w => w.length > 1), A = tk(a), B = tk(b); if (!A.length || !B.length) return false;
  const lv = (x, y) => { if (x == y) return true; if (Math.abs(x.length - y.length) > 1 || x.length < 5) return false; let i = 0, j = 0, d = 0; while (i < x.length && j < y.length) { if (x[i] == y[j]) { i++; j++; continue; } if (++d > 1) return false; if (x.length > y.length) i++; else if (y.length > x.length) j++; else { i++; j++; } } return d + (x.length - i) + (y.length - j) <= 1; };
  if (!lv(A[A.length - 1], B[B.length - 1])) return false; const c = A.filter(x => B.some(y => lv(x, y))).length; return c >= 2 || c == Math.min(A.length, B.length); };
const gnum = x => { const m = String(x || "").trim().match(/^(?:[ÉéEe]quipe|Groupe|G)?\s*[MN]?\s*(\d)\s*$/i); return m ? m[1] : ""; };
async function loadRA() {
  const s = shiftStart(), g = garde(s), now = Date.now(), t0 = s.getTime();
  const [{ data }, { data: dsp }] = await Promise.all([sb.from("situation_staff").select("service,groupe,cree_le").gte("cree_le", new Date(t0 - 3 * H).toISOString().slice(0, 19).replace("T", " ")),
    sb.from("rapports_staff").select("recu_le,brut").eq("categorie", "dispatching").gte("recu_le", new Date(t0 - 2 * H).toISOString()),
    sb.from("prises_service").select("user_id,nom,role,service,equipe,type,le,distance_m,sur_site").eq("jour_shift", ymd(s)).order("le").then(r => (PSV = r.data || [], r), () => ({ data: [] })),
    UID ? sb.from("prises_service").select("type,le,jour_shift,distance_m,sur_site,supplementaire").eq("user_id", UID).order("le", { ascending: false }).limit(1).then(r => (MYPS = (r.data || [])[0] || null, r), () => ({ data: [] })) : null]);
  /* Échéances de présence et dispatching à 10h30, indépendantes de la prise de service. */
  const rows = (data || []).filter(r => gnum(r.groupe) == String(g)), has = (sv, a, b) => rows.some(r => { const t = new Date(T(r.cree_le)).getTime(); return r.service == sv && t >= t0 + a * H && t < t0 + b * H; });
  RA = [];
  [["nettoyage", "Nettoyage N" + g], ["bagages", "Manutention M" + g]].forEach(([sv, nom]) => {
    if (now > t0+2.5*H && !has(sv,-3,8)) RA.push({sv,nom,t:`⚠ Rapport de situation ${nom} non reçu · échéance 10h30 · rappel n°${1+Math.floor((now-t0-2.5*H)/H)}`});
    if (now >= t0 + 9 * H && !has(sv, 8, 16)) RA.push({ sv, nom, t: now >= t0 + 9.5 * H ? `⚠ Rapport de situation ${nom} (17h–17h30) non reçu — en RETARD, 2e rappel : relancer le chef d’équipe` : `Rappel : rapport de situation ${nom} à remettre entre 17h00 et 17h30 (même sans renfort)` });
  });
  /* Staff Dispatching · échéance 10h30 */
  const dOk = (dsp || []).some(r => { const a = (r.brut && r.brut.answers) || {}, gr = Object.values(a).find(x => /groupe en service/i.test(x.text || "")); return !gr || gnum(gr.answer) == String(g); });
  if (now>t0+2.5*H&&!dOk) RA.push({sv:"nettoyage",nom:"Nettoyage N"+g,m:`Staff Dispatching Nettoyage N${g} non soumis`,t:`Staff Dispatching Nettoyage N${g} non soumis · échéance 10h30 · rappel n°${1+Math.floor((now-t0-2.5*H)/H)}`});
  const nj = Object.entries(ST).filter(([m, r]) => r.statut == "nj" && AG.some(a => a.matricule == m && onDuty(a))).length;
  BC.pres = RA.length + nj; setB();
}
/* checklists de vol (nettoyage / manutention) */
let CHK = [], CKD = {};
const SVN = ["superviseur_nettoyage", "chef_nettoyage"], SVM = ["superviseur_bagages", "chef_bagages"];
let PMRV = {};
async function loadPMR(ids) {
  if (!ids.length || !MSGR.includes(ME.role)) return;
  const { data } = await sb.from("messages_vol").select("vol_id,type,parse").in("vol_id", ids).eq("type", "PSM");
  PMRV = {}; (data || []).forEach(m => { const p = m.parse || {}, o = PMRV[m.vol_id] = PMRV[m.vol_id] || { n: 0, ssr: {}, aucun: true }; if (!p.aucun) { o.aucun = false; o.n += p.pmr || 0; Object.entries(p.ssr || {}).forEach(([k, c]) => o.ssr[k] = (o.ssr[k] || 0) + c); } });
}
/* fiche de nettoyage cabine : MAI (vols L6) ou Afroport (autres vols), préremplie */
const CC_CIE = ["MAURITANIA AIRLINES INTERNATIONAL (MAI)", "ROYAL AIR MAROC", "TURKISH AIRLINES", "AIR FRANCE", "TUNISAIR", "AIR ALGERIE", "BINTER CANARIAS", "AIR SENEGAL", "ASKY", "FLYNAS"], CC_IATA = { L6: 0, AT: 1, TK: 2, AF: 3, TU: 4, AH: 5, NT: 6, HC: 7, KP: 8, XY: 9 };
const ccNorm = x => String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z0-9 ]/g, " ").replace(/\b(AIRLINES?|AIRWAYS|AIR LINES|INTERNATIONAL|CIE|COMPAGNIE)\b/g, " ").replace(/\s+/g, " ").trim();
const ccSim = (a, b) => { const g = s => { const o = []; for (let i = 0; i < s.length - 1; i++) o.push(s.slice(i, i + 2)); return o; }, A = g(a.replace(/ /g, "")), B = g(b.replace(/ /g, "")); if (!A.length || !B.length) return 0; let n = 0; const C = [...B]; A.forEach(x => { const i = C.indexOf(x); if (i >= 0) { n++; C.splice(i, 1); } }); return 2 * n / (A.length + B.length); };
/* compagnie : code IATA du vol, sinon nom le plus proche (fautes de frappe tolérées), sinon « Autre / Vol Special » */
function ccCie(v) { const n = String(v.numero || "").replace(/\s/g, "").toUpperCase().slice(0, 2); if (n in CC_IATA) return CC_CIE[CC_IATA[n]]; const c = ccNorm(v.compagnie); if (!c) return "Autre / Vol Special";
  let best = "", sc = 0; CC_CIE.forEach(o => { const x = ccSim(c, ccNorm(o)); if (x > sc) { sc = x; best = o; } }); return sc >= 0.55 ? best : "Autre / Vol Special"; }
function chkItems(v) {
  const t = new Date(v.heure_estimee || v.heure_prevue).getTime(), A = v.sens == "A", m = x => new Date(t - x * 60000), o = [];
  if (A) {
    o.push({ k: "n_zone", sv: "N", d: m(60), l: "Inspecter et nettoyer la zone arrivée" }, { k: "n_conv", sv: "N", d: m(15), l: "Appel au vol : convoquer l’équipe cabine (convocation 10 min avant l’arrivée) et préparer le matériel" });
    // rappel 1 : au décollage (apparaît quand le décollage est constaté)
    if (v.decolle_le) o.push({ k: "m_dec", sv: "M", d: new Date(v.decolle_le), l: `Vol décollé de ${ap(v.provenance_destination)} à ${hm(new Date(v.decolle_le))} — ETA NKC ${hm(new Date(v.heure_estimee || v.heure_prevue))} (STA ${hm(new Date(v.heure_prevue))}). Informer les équipes.` });
    // rappel 2 : un seul, 20 min avant l’arrivée, avec toutes les tâches
    const p = PMRV[v.id], wc = !p ? "• Équipe Wheelchair : à confirmer dès réception du PSM" : p.aucun ? "" : p.n > 0 ? `• Équipe Wheelchair prête (${p.n} PMR : ${Object.entries(p.ssr).map(([k, c]) => c + " " + k).join(", ")})` : "";
    o.push({ k: "m_cc", sv: "M", d: m(60), l: "Position de parking : cônes et cales en place, FOD check (peut être fait bien avant l’arrivée)" });
    if (!p || !p.aucun) o.push({ k: "m_wc", sv: "M", d: m(15), l: p && p.n > 0 ? `Wheelchairs en position — ${p.n} PMR : ${Object.entries(p.ssr).map(([k, c]) => c + " " + k).join(", ")} (indiquer les matricules)` : "Wheelchairs en position (à confirmer dès réception du PSM)" });
    o.push({ k: "m_20", sv: "M", d: m(10), l: ["Agents en position (indiquer les matricules) :", "• Tapis bagages arrivée et litige bagages", "• Rampe : équipe de déchargement (et de chargement en cas de rotation) selon l’affectation et le PSM", "• PSM et LDM reçus et distribués (sinon : « Aucun message » sur la fiche du vol)"].join("\n") });
  } else o.push({ k: "n_dep", sv: "N", d: m(210), l: "Départ : confirmer les agents présents dans les zones de départ, inspection faite et nettoyage effectué si nécessaire" }, { k: "m_dep", sv: "M", d: m(180), l: "Départ : agents en position 3 h avant (matricules) — rayon X départ, tri bagages départ, wheelchairs au comptoir d’enregistrement" }, { k: "m_chg", sv: "M", d: m(60), l: "Départ : agents de chargement en rampe 60 min avant (matricules)" });
  return o;
}
async function loadChk() {
  const now = Date.now(), { data: vs } = await sb.from("vols").select("id,numero,sens,heure_prevue,heure_estimee,statut,source,decolle_le,phase,provenance_destination,confirme").gte("heure_prevue", new Date(now - 6 * H).toISOString()).lt("heure_prevue", new Date(now + 14 * H).toISOString());
  const L = (vs || []).filter(v => v.statut != "annule" && (v.source != "prevision" || v.confirme)), ids = L.map(v => v.id); await loadPMR(ids);
  const { data: ck } = ids.length ? await sb.from("alerte_checks").select("*").in("vol_id", ids) : { data: [] };
  CKD = {}; (ck || []).forEach(c => CKD[c.vol_id + "|" + c.item] = c);
  const mine = SVN.includes(ME.role) ? "N" : SVM.includes(ME.role) ? "M" : "";
  CHK = []; L.forEach(v => chkItems(v).forEach(i => { if (!mine || mine == i.sv) CHK.push({ ...i, v, done: CKD[v.id + "|" + i.k] }); }));
  CHK.sort((a, b) => a.d - b.d);
  BC.alertes = AL.filter(a => a.statut == "ouverte").length + CHK.filter(c => !c.done && c.d.getTime() <= now + 15 * 60000 && c.d.getTime() > now - 3 * H).length; setB();
}
async function loadAL() { const { data } = await sb.from("alertes").select("*").gte("creee_le", new Date(Date.now() - 3 * 864e5).toISOString()).order("creee_le", { ascending: false }); AL = data || []; await loadChk(); }
const JU = s => s ? String(s).replace(/^Jotform\s*:\s*/i, "Rapport situation du staff · ") : s;
const absL = t => ["nj", "j", "c", "mp"].filter(k => t.l[k].length).map(k => `<div class="m">${SL[k]} : ${t.l[k].map(a => `<span class="lk" data-a="${k == "nj" ? "abscas" : "fiche"}" data-m="${E(a.matricule)}">${E(a.nom)}</span>${(() => { const j = ST[a.matricule]?.justification; return j && !/rapport situation|situation du staff|appel|jotform|absences? non justifi|en cong|cong[ée]s n\d/i.test(j) ? ` (${E(JU(j))})` : ""; })()}`).join(", ")}</div>`).join("");
const enc = a => /^Encadrement/i.test(a.service || "");
/* superviseurs nettoyage (Ismail Niass, Alyoun Beidede…) : toutes équipes, horaires variables — jamais affichés sous l’équipe 4 */
const supN = a => /^Encadrement Nettoyage/i.test(a.service || "");
/* les superviseurs nettoyage comptent dans l’effectif de l’équipe 4 (34 prévus) */
const team = e => { const L = AG.filter(a => a.equipe == e && (!enc(a) || (e == "Équipe 4" && /^Encadrement Nettoyage/i.test(a.service || "")))), c = { p: 0, nj: 0, j: 0, c: 0, mp: 0 }, l = { nj: [], j: [], c: [], mp: [] }; L.forEach(a => { const s = ST[a.matricule]?.statut || "p"; c[s]++; if (l[s]) l[s].push(a); }); return { on: L.length > 0 && onDuty(L[0]), tot: L.length, c, l, chefs: L.filter(a => a.fonction).map(a => a.nom).join(", ") || "—" }; };

const onDuty = a => { if (supN(a)) return true; const g = garde(shiftStart()), n = new Date(), h = n.getUTCHours(), wd = n.getUTCDay(), e = a.equipe; if (e == "Équipe " + g || e == "Manutention " + g) return true; if (e == "Équipe 4" || e == "Chauffeurs" || e === AS_TEAM) return h >= 8 && h < 16 && wd >= 1 && wd <= 5; return false; };
const stt = a => ST[a.matricule]?.statut || (onDuty(a) ? "p" : "h");

/* ---------- Vues ---------- */
const V = {};
/* ---------- Rapport du shift EPS OPERTAIONS (manutention) pré-rempli ---------- */
const nl = x => { if (x == null || x === "") return ""; let a = x; if (typeof x == "string") { try { a = JSON.parse(x); } catch (_) { a = x; } } return Array.isArray(a) ? a.filter(Boolean).join(", ") : String(a); };
const sn = x => String(x || "").replace(/^\s*(M\.?|Mr\.?|Mme\.?)\s+/i, "").trim();
let SHO = 0, SHRURL = "", SHV = 0, SHRD = "";
const SHR_FIELDS = { M: [["saisissezUne12","Problèmes techniques"],["saisissezUne13","Incidents de sécurité"],["saisissezUne14","Retards et raisons"],["saisissezUne15","Commentaires et recommandations"]], N: [["q10_textarea8","Terminal passagers"],["q11_textarea9","Pavillon d’honneur"],["q12_textarea10","Fret"],["q13_textarea11","Bâtiment administratif"],["q14_textarea12","Annexes"],["q15_textarea13","Mosquée et parking"],["cotePiste","Côté piste"],["vitreries","Vitreries"],["q24_textarea22","Matériel et installations"],["q28_textarea26","Problèmes"],["q29_textarea27","Actions entreprises"]] };
const shrDate = j => /^\d{4}-\d{2}-\d{2}$/.test(j || "") && Number.isFinite(Date.parse(j + "T08:00:00Z"));
const shrKey = (sv,j) => "eps_shift_draft:" + UID + ":" + sv + ":" + j;
function shrRead(sv,j) { try { return JSON.parse(localStorage.getItem(shrKey(sv,j)) || "{}") || {}; } catch (_) { return {}; } }
function shrDraft(sv,j) { const d = shrRead(sv,j); return `<details class="card"${Object.values(d).some(Boolean) ? " open" : ""}><summary><b>Brouillon du rapport</b></summary><div class="m" data-shr-state>Enregistré sur cet appareil au fil de la saisie. Rien n’est envoyé avant la soumission dans Jotform.</div>${SHR_FIELDS[sv].map(([k,l]) => `<label>${E(l)}</label><textarea rows="2" data-shr-sv="${sv}" data-shr-day="${E(j)}" data-shr-key="${k}"${VUE ? " disabled" : ""}>${E(d[k] || "")}</textarea>`).join("")}</details>`; }
document.addEventListener("input", ev => { const el = ev.target, { shrSv: sv, shrDay: j, shrKey: k } = el.dataset || {}; if (!UID || VUE || !shrDate(j) || !SHR_FIELDS[sv]?.some(([key]) => key === k)) return; const out = el.closest("details")?.querySelector("[data-shr-state]"); try { const d = shrRead(sv,j); d[k] = el.value; localStorage.setItem(shrKey(sv,j),JSON.stringify(d)); if (out) out.textContent = "Brouillon enregistré sur cet appareil."; } catch (_) { if (out) out.textContent = "Brouillon non enregistré : stockage indisponible."; } });
function shrPrefill(raw,sv,j) { const u = new URL(raw), d = shrRead(sv,j); for (const [k] of SHR_FIELDS[sv]) if (d[k]?.trim()) { const auto = u.searchParams.get(k); u.searchParams.set(k, auto ? auto + "\n\n" + d[k] : d[k]); } return u.toString(); }
function shrCleanBase(j) { const u = new URL("https://form.jotform.com/EPS_RO/rapport-de-shift_Nett"), s = new Date(j + "T08:00:00Z"), en = new Date(s.getTime() + 24 * H); for (const [k,d] of [["q3_datetime1",s],["au",en]]) { u.searchParams.set(k+"[day]",p2(d.getUTCDate())); u.searchParams.set(k+"[month]",p2(d.getUTCMonth()+1)); u.searchParams.set(k+"[year]",String(d.getUTCFullYear())); } for (const k of ["a57","heure58"]) { u.searchParams.set(k+"[timeInput]","08:00"); u.searchParams.set(k+"[hourSelect]","08"); u.searchParams.set(k+"[minuteSelect]","00"); } return u.toString(); }
function shrCleanOpen(j) { mdOpen(`<div class="row"><h2>Rapport de shift Nettoyage</h2><button type="button" class="btn" id="no">Fermer</button></div><div class="m">Shift du ${fd(j)} à 08 h au ${fd(ymd(new Date(j + "T08:00:00Z").getTime()+24*H))} à 08 h.</div>${shrDraft("N",j)}<button type="button" class="btn p" id="shrCleanSend">Ouvrir le rapport dans Jotform</button>`); $("#no").onclick = mdClose; $("#shrCleanSend").onclick = () => window.open(shrPrefill(shrCleanBase(j),"N",j),"_blank","noopener"); }
/* noms officiels de l’encadrement (= annuaire, préfixe M./Mme) : mêmes libellés dans tous les formulaires Jotform */
const ENC_SP = ["M. El Moustapha Ahmed Dedda", "M. Sidi Mohamed Bouna Issa", "M. Cheikh Melaynine Boukhreys"], ENC_SUPN = ["M. Ismail Niass", "M. Alyoun Beidede El Moctar"], ENC_SUPM = ["M. El Houssein Ibrahima Ba", "M. Moulay Mohamed Boukhreiss"],
  ENC_CHN = ["Mme Mariem Mohamedou Cissokho", "Mme Oumoukelthoum Obeid", "M. Fily Lamina Diallo", "M. Ousmane Mamadou Sall", "M. Diadié Hamed Cissokho", "M. Malodo Hamady Sy", "M. Moussa Demba Traoré", "M. Souleymane Kalilou Ndiaye (Collecte)"],
  ENC_CHM = ["M. El Housseinou Hamady Sene", "M. Mohamed Mohamedou Boibacar", "M. Sidi Mohamed Koné", "M. Alpha Amadou Koné", "M. Mamadou Amadou Sy (Fret)"];
const JSUP = [...ENC_SP, ...ENC_SUPM], JCHEF = ENC_CHM;
const jpick = (opts, nm) => { const t = x => String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\bm\.?\s/g, "").split(/[^a-z0-9]+/).filter(w => w.length > 1); const a = t(nm); if (!a.length) return ""; let best = "", bs = 0; opts.forEach(o => { const b = t(o), sc = a.filter(w => b.includes(w)).length / Math.max(a.length, b.length); if (sc > bs) { bs = sc; best = o; } }); return bs >= 0.5 ? best : ""; };
const JAIR = { MAI: "MAURITANIA AIRLINES INTERNATIONAL (MAI)", RAM: "ROYAL AIR MAROC", THY: "TURKISH AIRLINES", DAH: "AIR ALGERIE", AFR: "AIR FRANCE", AF: "AIR FRANCE", ASY: "ASKY", IBB: "BINTER CANARIAS", BIN: "BINTER CANARIAS", TAR: "TUNISAIR", HMS: "AIR SENEGAL", SZN: "AIR SENEGAL", TU: "TUNISAIR" }, JPAIR = { "AF594": "AF594/AF537", "AF537": "AF594/AF537", "AH4014": "AH4014/AH4015", "AH4015": "AH4014/AH4015", "AT510": "AT510/AT511", "AT511": "AT510/AT511", "AT520": "AT520/AT521", "AT521": "AT520/AT521", "NT1804": "NT1804/NT1805", "NT1805": "NT1804/NT1805", "TK583": "TK583/TK584", "TK584": "TK583/TK584", "TK585": "TK585/TK586", "TK586": "TK585/TK586", "TU563": "TU563/TU564", "TU564": "TU563/TU564" };
const SHRR = ["superviseur_principal", "superviseur_bagages", "responsable_ops", "coordinateur_ops", "direction"];
const SHM_MET = [["n","Mouvements"],["pax","Passagers"],["pmr","PMR"],["bag","Bagages"],["kg","Tonnage (kg)"]];
const SHM_OBS = [["tech","Problèmes techniques"],["secu","Incidents de sécurité"],["retard","Retards et raisons"],["coordOps","Coordination · Opérations"],["coordPass","Coordination · Passage"],["coordCargo","Coordination · Cargo"],["notes","Commentaires et recommandations"]];
const SHM_STAFF = [["equipe","Équipe"],["principal","Superviseur principal"],["sup","Superviseur"],["chef","Chef d’équipe"],["auteur","Rapport établi par"],["effectif","Agents présents"],["renfort","Renforts"],["noteStaff","Observations effectif"]];
const shmDay = j => new Date(j + "T08:00:00Z");
function shmPeriod(j) { const a = shmDay(j), b = new Date(+a + 24*H), f = x => x.toLocaleDateString("fr-FR",{timeZone:"UTC",day:"numeric",month:"long"}); return (a.getUTCMonth() === b.getUTCMonth() ? a.getUTCDate() : f(a)) + " au " + f(b); }
function shmShownDays(sel,now) { const j = ymd(shiftStart(now)), prev = ymd(+shiftStart(now) - 24*H); return [...new Set([sel,j,...(now.getUTCHours() >= 11 || now.getUTCHours() < 8 ? [prev] : [])])]; }
function shmN(x) { if (x == null || (typeof x !== "string" && typeof x !== "number") || String(x).trim() === "") return null; const n = Number(x); return Number.isFinite(n) && n >= 0 ? n : null; }
function shmSum(rows,k) { const l = rows.map(x => shmN(x[k])).filter(x => x !== null); return l.length ? l.reduce((a,b)=>a+b,0) : null; }
function shmNumPm(x) { const v = String(x ?? "").trim(); if (/^(nil|nul|aucun(?:e)?)[.!]?$/i.test(v)) return 0; const m = v.match(/^(\d+)(?=\s|[()CcsrRWS]|$)/i); return m ? +m[1] : null; }
const shmAlias = x => String(nvol(x || "")).replace(/^([A-Z0-9]{2})0+(?=\d)/,"$1");
function shmPmr(rows,vols,s,en) {
  const found={A:new Map(),D:new Map()}; let unresolved=0;
  const num = v => shmAlias(v.numero);
  rows.slice().sort((x,y)=>new Date(x.envoye_le || x.recu_le)-new Date(y.envoye_le || y.recu_le)).forEach(r=>{
    const a=r.brut?.answers || {}, names=(r.numeros_vol?.length?r.numeros_vol:[r.numero_vol]).filter(Boolean).map(shmAlias), date=String(r.jour_vol || "").slice(0,10), endDay=ymd(en);
    if (!names.length || (date !== ymd(s) && date !== endDay)) return;
    const range=a["31"]?.answer || {}, cross=range.timeInput && range.timeInputRange && range.timeInputRange<range.timeInput;
    for (const dir of ["A","D"]) {
      const n=shmNumPm(a[dir==="A"?"12":"13"]?.answer); if(n===null) continue;
      const hh=a[dir==="A"?"32":"33"]?.answer?.timeInput || range[dir==="A"?"timeInput":"timeInputRange"];
      let dt=Date.parse(date+"T"+(hh || "08:00")+":00Z");
      if(cross && (dir==="A"?date===endDay:date===ymd(s))) dt+=dir==="A"?-24*H:24*H;
      if(hh && (dt<+s || dt>=+en)) continue;
      let vs=vols.filter(v=>v.sens===dir && names.includes(num(v)));
      if(hh) vs=vs.filter(v=>Math.abs(new Date(v.heure_reelle || v.heure_prevue)-dt)<6*H).sort((x,y)=>Math.abs(new Date(x.heure_reelle || x.heure_prevue)-dt)-Math.abs(new Date(y.heure_reelle || y.heure_prevue)-dt));
      if(!vs.length || (!hh && vs.length!==1)) { unresolved++; continue; }
      found[dir].set(vs[0].id,n);
    }
  });
  return {found,unresolved};
}
function shmPrefillOps(vols,ms,manual,pmr,general) {
  const latest=(v,k)=>{const by=new Map();ms.filter(m=>m.type===k&&m.vol_id===v.id&&m.parse&&!m.parse.aucun&&(v.sens!=="D"||!m.station||m.station==="NKC")).sort((a,b)=>new Date(a.recu_le)-new Date(b.recu_le)).forEach(m=>by.set(m.part||"1",m.parse));return [...by.values()];};
  const ops={A:{},D:{}}; let incomplete=0;
  for(const dir of ["A","D"]) {
    const V=vols.filter(v=>v.sens===dir);
    const rows=V.map(v=>{
      const ld=latest(v,"LDM"), cp=latest(v,"CPM"), u=manual[v.id]||{};
      const pax=shmSum(ld,"pax")??shmN(u.pax), bag=shmSum(ld,"bagages_pieces")??shmN(u.bagages)??shmSum(cp,"bagages_pieces"), kg=shmSum(ld,"bagages_kg")??shmN(u.kg)??shmSum(cp,"bagages_kg"), freight=shmSum(ld,"fret_kg"), pm=pmr.found[dir].get(v.id)??null;
      if([pax,bag,kg,pm].some(x=>x===null)) incomplete++;
      return {pax,bag,kg,freight,pmr:pm};
    });
    ops[dir]={n:V.length,...Object.fromEntries(["pax","bag","kg","pmr","freight"].map(k=>[k,shmSum(rows,k)]))};
  }
  const freight=shmSum(Object.values(ops),"freight");
  const data={...general,freight,bilanNote:""};
  for(const k of ["A","D"]) for(const [m] of SHM_MET) data[k+m]=ops[k][m];
  return {data,incomplete};
}
function shmParams(data,s,en) {
  const u=new URL("https://form.jotform.com/250364290148051"), q=u.searchParams;
  const add=(k,v)=>{if(v!==null&&v!==undefined&&v!=="") q.set(k,String(v));};
  const date=(k,d)=>{add(k+"[day]",p2(d.getUTCDate()));add(k+"[month]",p2(d.getUTCMonth()+1));add(k+"[year]",d.getUTCFullYear());};
  date("de",s);date("au",en);
  for(const k of ["a","a31"]) { add(k+"[timeInput]","08:00");add(k+"[hourSelect]","08");add(k+"[minuteSelect]","00"); }
  for(const [r,k] of ["A","D"].entries()) SHM_MET.forEach(([m],i)=>add("operationsEffectuees["+r+"]["+i+"]",data[k+m]));
  add("operationsEffectuees[2][0]",data.bilanNote);
  ["equipe","effectif","renfort","noteStaff"].forEach((k,i)=>add("situationDu[0]["+i+"]",data[k]));
  ["coordOps","coordPass","coordCargo"].forEach((k,i)=>add("saisissezUne["+i+"][0]",data[k]));
  add("superviseurPrincipal",jpick(JSUP,data.principal)||data.principal);add("superviseur18[first]",data.sup);add("chefDequipe[first]",data.chef);add("faitPar",data.auteur);
  add("tonageFret",data.freight);add("saisissezUne12",data.tech);add("saisissezUne13",data.secu);add("saisissezUne14",data.retard);add("saisissezUne15",data.notes);
  return u.toString();
}
let SHM=null, SHM_OPEN=0;
const SHM_EDIT = new Set([...SHM_STAFF.map(([k])=>k),...SHM_OBS.map(([k])=>k),"bilanNote","freight",...["A","D"].flatMap(dir=>SHM_MET.map(([k])=>dir+k))]);
const SHM_NUM = new Set(["effectif","renfort","freight",...["A","D"].flatMap(dir=>SHM_MET.map(([k])=>dir+k))]);
const SHM_WEIGHT = new Set(["freight","Akg","Dkg"]);
const shmDue = (j,now=new Date()) => +now >= +shmDay(j) + 24*H;
function shmModal(j) {
  if(!shrDate(j) || !SHRR.includes(ME.role) || !accSite(["shift"]).includes("shift")) return toast("Rapport inaccessible pour ce site ou ce profil");
  const seq=++SHM_OPEN, uid=UID;
  SHRD=j;
  mdOpen('<div class="row"><h2>Rapport du shift du '+E(shmPeriod(j))+'</h2><button type="button" class="btn" id="no">Fermer</button></div><div id="shmBody" class="m">Chargement du rapport…</div>');
  $("#no").onclick=mdClose;
  const body=$("#shmBody"), active=()=>seq===SHM_OPEN&&uid===UID&&body.isConnected&&$("#md").classList.contains("on");
  return shiftRep(j,active).then(h=>{if(active())body.innerHTML=h;}).catch(()=>{if(active())body.innerHTML='<div class="al">Le rapport n’a pas pu être chargé.</div><button type="button" class="btn" data-a="tshiftrep" data-sv="M" data-j="'+E(j)+'">Réessayer</button>';});
}
function shmRead(d) { const old=shrRead("M",d), map={saisissezUne12:"tech",saisissezUne13:"secu",saisissezUne14:"retard",saisissezUne15:"notes"};return {...Object.fromEntries(Object.entries(old).filter(([k])=>map[k]).map(([k,v])=>[map[k],v])),...Object.fromEntries(Object.entries(shrRead("M-OPS",d)).filter(([k])=>SHM_EDIT.has(k)))}; }
function shmSave(announce) { if(!SHM||VUE) return false;const {j,ed}=SHM,el=$("#shmStatus");try{localStorage.setItem(shrKey("M-OPS",j),JSON.stringify(ed)); if(el) el.textContent="Brouillon enregistré";if(announce)toast("Brouillon enregistré sur cet appareil");return true;}catch(e){ if(el)el.textContent="Stockage indisponible : brouillon non enregistré";if(announce)toast("Brouillon non enregistré");return false;} }
function shmInput(b) { if(!SHM||VUE||b.dataset.j!==SHM.j)return;const k=b.dataset.mshr;if(!SHM_EDIT.has(k))return; if(b.type==="number"&&(!b.validity.valid||(b.value!==""&&shmN(b.value)===null)))return;
  SHM.ed[k]=b.type==="number"?shmN(b.value):b.value;shmSave(false);shmRefresh(); }
function shmRefresh(){if(!SHM)return;const d={...SHM.original,...SHM.ed}, fmt=n=>n===null?"—":new Intl.NumberFormat("fr-FR").format(n);for(const [k] of SHM_MET){const x=shmSum([{v:d["A"+k]},{v:d["D"+k]}],"v"),el=$("#shm_"+k);if(el)el.textContent=fmt(x);}}
async function shiftRep(forDay=SHRD, active=()=>true) {
  if (!SHRR.includes(ME.role)) return "";
  const s = forDay ? shmDay(forDay) : new Date(+shiftStart() - SHO * 24 * H), en = new Date(+s + 24*H), j=ymd(s), g=garde(s), iso=d=>d.toISOString(), fq=d=>iso(d).slice(0,19).replace("T"," ");
  const [rv,rm,rr,rw,manual,RG]=await Promise.all([
    sb.from("vols").select("id,numero,sens,compagnie,immat,provenance_destination,type_appareil,heure_prevue,heure_reelle,statut,source,confirme").gte("heure_prevue",iso(s)).lt("heure_prevue",iso(en)).order("heure_prevue"),
    sb.from("messages_vol").select("type,numero,jour,vol_id,station,part,recu_le,parse").in("jour",[j,ymd(en)]).in("type",["LDM","CPM"]),
    sb.from("rapports_detail").select("*").eq("service","bagages").gte("cree_le",fq(s)).lt("cree_le",fq(en)).order("cree_le",{ascending:false}).limit(40),
    sb.from("rapports_staff").select("submission_id,numero_vol,numeros_vol,jour_vol,recu_le,envoye_le,brut").eq("categorie","wheelchairs").in("jour_vol",[j,ymd(en)]),
    sb.from("shift_vols_saisie").select("*").gte("maj_le",iso(new Date(+s-24*H))),vregData().catch(()=>null)]);
  if(!active())return "";
  const vols=(rv.data||[]).filter(v=>v.statut!=="annule"&&(v.source!=="prevision"||v.confirme)&&(!vSpecial(v,RG)||vCargo(v)));
  const p=shmPmr(rw.data||[],vols,s,en);
  const rb=(rr.data||[]).find(x=>String(x.groupe||"").trim().match(/(\d)\s*$/)?.[1]===String(g));
  const staff={equipe:"Equipe M"+g,principal:sn(nl(rb?.sup_principal)),sup:sn(nl(rb?.superviseurs).split(/[,;]/)[0]),chef:sn(nl(rb?.chefs).split(/[,;]/)[0]),auteur:sn(ME.nom),effectif:shmN(rb?.present),renfort:shmN(rb?.renforts),noteStaff:""};
  const pre=shmPrefillOps(vols,rm.data||[],Object.fromEntries((manual.data||[]).map(x=>[x.vol_id,x])),p,staff);
  if(rv.error){pre.data.An=null;pre.data.Dn=null;}
  const original={...pre.data,...Object.fromEntries(SHM_OBS.map(([k])=>[k,""]))}, ed=shmRead(j), data={...original,...ed};
  SHM={j,s,en,original,ed};
  const srcBad=!!(rv.error||rm.error||rw.error||rr.error||manual.error), fmt=n=>n===null?"—":new Intl.NumberFormat("fr-FR").format(n);
  const area=(k,l)=>'<label>'+E(l)+'<textarea data-mshr="'+k+'" data-j="'+j+'" rows="2" '+(VUE?'disabled':'')+'>'+E(data[k]??"")+'</textarea></label>';
  const field=(k,l)=>'<label class="shm-tile"><small>'+E(l)+'</small><input '+(SHM_NUM.has(k)?'type="number" min="0" '+(SHM_WEIGHT.has(k)?'step="any" inputmode="decimal"':'step="1" inputmode="numeric"'):'type="text"')+' data-mshr="'+k+'" data-j="'+j+'" value="'+E(data[k]??"")+'" placeholder="Non renseigné" '+(VUE?'disabled':'')+'></label>';
  const btn=(d,l)=>'<button type="button" class="btn '+(d===j?'p':'')+'" data-a="tshiftrep" data-sv="M" data-j="'+d+'">'+l+'</button>';
  const jcur=ymd(shiftStart()), jprev=ymd(+shiftStart()-24*H), canPrev=new Date().getUTCHours()>=11||j===jprev, due=shmDue(j), sums=SHM_MET.filter(([k])=>k!=="n").map(([k,l])=>'<div class="shm-kpi"><b id="shm_'+k+'">'+fmt(shmSum([{v:data["A"+k]},{v:data["D"+k]}],"v"))+'</b><span>'+E(l)+'</span></div>').join("");
  const sc=(k,l)=>'<div class="track '+(k==="D"?'depart':'')+'"><h3>'+l+'</h3><div class="shm-inputs">'+SHM_MET.map(([m,n])=>field(k+m,n)).join("")+'</div></div>';
  const warn=srcBad?"Certaines sources sont indisponibles. Vérifiez les données avant d’ouvrir Jotform.":pre.incomplete?pre.incomplete+" mouvement(s) : bilan prérempli partiellement. Une case vide ne vaut pas zéro.":"Les deux lignes alimentent le total du shift.";
  return '<style>'+".shm-doc{--az:#13294f;--blue:#2459a6;--sub:#526682;--light:#eff5ff;--line:#d8e3f1;--bg:#f1f5fa;--green:#16734b;--gold:#8b5709;--amber:#fff3d8}.shm-doc *{box-sizing:border-box}.shm-doc{margin:0;background:var(--bg);color:var(--az);font:15px/1.42 system-ui,-apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif}.shm-doc > .shm-main{max-width:860px;margin:0 auto;padding:14px 14px 35px}.shm-doc .hero{border-radius:18px;background:var(--az);color:white;padding:18px 20px;margin:0 0 12px;display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.shm-doc .brand{font-size:12px;font-weight:800;letter-spacing:.11em;color:#bed7fb}.shm-doc .hero h1{font-size:clamp(22px,5vw,33px);margin:4px 0 3px;line-height:1.1}.shm-doc .hero p{margin:5px 0 0;color:#d7e5fb}.shm-doc .preview{font-size:11px;font-weight:800;border:1px solid #6f92c0;border-radius:100px;padding:5px 8px;white-space:nowrap}.shm-doc .card{border:1px solid var(--line);border-radius:15px;background:white;margin:10px 0;padding:14px 16px}.shm-doc h2{font-size:18px;margin:0 0 5px}.shm-doc h3{font-size:14px;margin:0 0 5px}.shm-doc .muted{color:var(--sub);font-size:13px;margin:3px 0 10px}.shm-doc .row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}.shm-doc .badge{display:inline-block;border-radius:100px;background:var(--amber);color:var(--gold);font-size:12px;font-weight:750;padding:4px 9px}.shm-doc .badge.ok{background:#e7f5ee;color:var(--green)}.shm-doc .steps{display:flex;gap:7px;flex-wrap:wrap}.shm-doc .steps a,.shm-doc .button,.shm-doc button{border:1px solid var(--line);border-radius:9px;padding:8px 11px;color:var(--az);background:#fff;font:inherit;font-weight:700;text-decoration:none;cursor:pointer}.shm-doc .steps a:first-child,.shm-doc .button{color:var(--blue);background:var(--light)}.shm-doc .primary{background:var(--blue);color:white;border-color:var(--blue)}.shm-doc button:disabled{opacity:.5;cursor:default}.shm-doc .grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 12px}.shm-doc label{display:block;font-weight:650;font-size:13px;margin:3px 0 2px}.shm-doc input,.shm-doc textarea,.shm-doc select{width:100%;font:inherit;color:inherit;border:1px solid #c4d4e9;background:#fff;border-radius:8px;padding:8px;margin-top:3px}.shm-doc input:focus,.shm-doc textarea:focus,.shm-doc button:focus-visible,.shm-doc summary:focus-visible{outline:2px solid #3c78c8;outline-offset:1px}.shm-doc textarea{resize:vertical}.shm-doc input[type=checkbox]{width:auto;margin:0 7px 0 0}.shm-doc .numbers{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;margin:9px 0}.shm-doc .tile{border:1px solid var(--line);background:#f6f9fe;border-radius:9px;padding:7px 9px;min-width:0}.shm-doc .tile b{font-size:clamp(16px,4vw,22px);display:block}.shm-doc .tile span{font-size:11px;color:var(--sub)}.shm-doc .tracks{display:grid;grid-template-columns:1fr 1fr;gap:9px}.shm-doc .track{border:1px solid var(--line);border-radius:11px;overflow:hidden}.shm-doc .track h3{margin:0;padding:7px 10px;background:#e6eefc;color:#224d8f}.shm-doc .track.depart h3{background:#e8f6ee;color:#185b41}.shm-doc .track p{margin:0;padding:8px 10px;font-size:13px}.shm-doc .hint{margin:8px 0 0;padding:8px 10px;border-radius:9px;background:var(--amber);color:#704609;font-size:13px}.shm-doc .flt{border-top:1px solid var(--line);margin-top:3px;padding:7px 0}.shm-doc .flt summary{cursor:pointer;font-weight:700;font-size:14px;display:list-item}.shm-doc .flt .grid{margin:5px 0}.shm-doc .flt span{float:right}.shm-doc .compact{padding:10px 16px}.shm-doc .actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.shm-doc .actions button{flex:1;min-width:110px}.shm-doc .foot{font-size:12px;color:var(--sub)}.shm-doc .tag{font-size:11px;color:var(--sub);font-weight:500}.shm-doc .stamp{margin:5px 0 0;min-height:1.4em}\n@media(max-width:520px){.shm-doc > .shm-main{padding:9px 9px 22px}.shm-doc .hero{padding:14px 12px;border-radius:13px}.shm-doc .card{padding:11px 12px}.shm-doc .grid{grid-template-columns:repeat(2,minmax(0,1fr))}.shm-doc .tile{padding:6px}.shm-doc .steps a{padding:5px 7px;font-size:12px}.shm-doc .badge{padding:3px 6px}.shm-doc .hero p{font-size:12px}.shm-doc .preview{font-size:9px}.shm-doc .track p{font-size:12px}.shm-doc .flt summary{font-size:13px}}\n@media print{.shm-doc{background:white}.shm-doc .hero{print-color-adjust:exact}.shm-doc .card{break-inside:avoid}.shm-doc .steps,.shm-doc .actions,.shm-doc .foot{display:none}.shm-doc > .shm-main{padding:0}.shm-doc .card{margin:6px 0}}.shm-doc .sumedit{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 8px;padding:7px 9px}.shm-doc .sumedit input{padding:6px}.shm-doc .sumedit label{font-size:12px}@media(max-width:380px){.shm-doc .sumedit{grid-template-columns:1fr}}@media print{.shm-doc #pieces{display:none}}"+'.shm-doc .hero{position:static;height:auto;min-height:0;box-shadow:none}.shm-doc .shm-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 12px}.shm-doc .shm-inputs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 8px;padding:7px 9px}.shm-doc .shm-tile{min-width:0;padding:6px 8px;border:1px solid var(--line);border-radius:8px;background:#f6f9fe;overflow-wrap:anywhere}.shm-doc .shm-tile small,.shm-doc .shm-tile b{display:block}.shm-doc .shm-tile small{font-size:11px;color:var(--sub)}.shm-doc .shm-tile input{min-width:0;margin:3px 0 0;padding:5px 6px}.shm-doc .shm-tile input:invalid{border-color:#b91c1c}.shm-doc .numbers>b{min-width:0}.shm-doc .shm-kpi{border:1px solid var(--line);background:#f6f9fe;border-radius:9px;padding:7px 9px;min-width:0}.shm-doc .shm-kpi b,.shm-doc .shm-kpi span{display:block}.shm-doc .shm-kpi b{font-size:clamp(16px,4vw,22px)}.shm-doc .shm-kpi span{font-size:11px;color:var(--sub)}@media(max-width:520px){.shm-doc .shm-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.shm-doc .numbers{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:380px){.shm-doc .shm-inputs{grid-template-columns:1fr}}</style>'
  +'<div class="shm-doc"><div class="shm-main"><header class="hero"><div><div class="brand">EPS OPERTAIONS · MANUTENTION</div><h1>Rapport du shift du '+E(shmPeriod(j))+'</h1><p>Aéroport de Nouakchott–Oumtounsy · 08 h → 08 h</p></div><span class="preview">'+(due?'SHIFT TERMINÉ':'EN COURS')+'</span></header>'
  +'<div class="row"><span class="badge" id="shmStatus" role="status">'+(Object.keys(ed).length?"Brouillon enregistré":"Brouillon")+'</span><div class="steps">'+btn(jcur,"Shift en cours")+(canPrev?btn(jprev,"Shift précédent"):"")+'</div></div>'
  +'<section class="card"><div class="row"><h2>1. Vacation et encadrement</h2><span class="tag">Heure de Nouakchott</span></div><div class="shm-grid">'+SHM_STAFF.map(([k,l])=>k==="noteStaff"?area(k,l):field(k,l)).join("")+'</div></section>'
  +'<section class="card"><div class="row"><h2>2. Bilan de la vacation</h2><span class="badge">'+(srcBad||pre.incomplete?"Bilan partiel":"Données du shift")+'</span></div><p class="muted">Chiffres préremplis par EPS OPERTAIONS. Tu peux les corriger au besoin ; les totaux se recalculent.</p><div class="numbers">'+sums+'</div><div class="tracks">'+sc("A","Arrivées")+sc("D","Départs")+'</div><div class="shm-grid" style="margin-top:8px">'+field("freight","Tonnage fret (kg)")+area("bilanNote","Observation sur les opérations")+'</div><p class="hint" role="status">'+E(warn)+(p.unresolved?" Certaines fiches PMR restent à rapprocher.":"")+' PMR : rapports Wheelchairs, jamais le PSM.</p></section>'
  +'<section class="card"><h2>3. Observations</h2><div class="shm-grid">'+SHM_OBS.map(([k,l])=>area(k,l)).join("")+'</div><p class="muted">Saisie au clavier ou dictée du clavier. Photos et documents facultatifs dans Jotform.</p></section>'
  +'<section class="card compact"><h2>4. Vérifier et valider</h2><p class="muted">'+(due?'Le rapport s’ouvre prérempli. Seule la soumission dans Jotform clôture la tâche.':'Saisie progressive pendant le shift. Clôture à la relève à 08 h.')+'</p>'+(due&&!VUE?'<label><input type="checkbox" id="shmConfirm"> J’ai vérifié le rapport et identifié les données encore manquantes.</label>':'')+'<div class="actions"><button type="button" data-a="shmsave">Enregistrer le brouillon</button><button type="button" data-a="shmprint">Aperçu PDF / Imprimer</button>'+(!VUE?(due?'<button type="button" class="primary" data-a="shrop" data-j="'+j+'">Ouvrir pour clôturer</button>':'<button type="button" data-a="tshiftrep" data-sv="M" data-j="'+j+'">Actualiser le rapport</button>'):'')+'</div></section></div></div>';
}
document.addEventListener("input", e=>{ if(e.target?.dataset?.mshr) shmInput(e.target); });

/* calendrier des shifts : SHV = nombre de jours avant le shift en cours (négatif = à venir) */
function shLab(o, s) { return o == 0 ? "Shift en cours" : o == 1 ? "Shift d’hier" : o == -1 ? "Shift de demain" : `Shift du ${WD[s.getUTCDay()].toLowerCase()}. ${dmy(s)}${o < 0 ? " (à venir)" : ""}`; }
function shStrip() { const r = []; for (let o = SHV + 7; o >= SHV - 7; o--) { const d = new Date(shiftStart().getTime() - o * 24 * H); r.push(`<button class="dy ${o == SHV ? "on" : ""} ${o == 0 ? "td" : ""} ${o < 0 ? "fut" : ""}" data-a="shv" data-i="${o}">${o == 0 ? "Auj." : WD[d.getUTCDay()]}<b>${p2(d.getUTCDate())}</b><small>Éq. ${garde(d)}</small></button>`); } return r.join(""); }
function shGo(o) { SHRD = ""; SHV = o; SHO = o; VD = -o; const s = new Date(shiftStart().getTime() - o * 24 * H), t = Math.round((Date.parse(ymd(s)) - Date.parse(ymd(shiftStart()))) / 864e5); if (t >= -1 && t <= 6) TD = t; draw(); }
/* rapport de shift : données d'un vol sans LDM, enregistrées à chaque saisie */
document.addEventListener("change", async e => { const i = e.target; if (!i.classList || !i.classList.contains("shsi")) return; const v = i.dataset.v, row = {}; document.querySelectorAll(`.shsi[data-v="${v}"]`).forEach(x => row[x.dataset.k] = x.value === "" ? null : +x.value);
  const { error } = await sb.from("shift_vols_saisie").upsert({ vol_id: v, ...row, saisi_par: ME.nom, maj_le: new Date().toISOString() }); toast(error ? "Refusé : " + error.message : "Enregistré"); });
document.addEventListener("change", e => { if (e.target.id != "shd" || !e.target.value) return; shGo(Math.round((shiftStart().getTime() - Date.parse(e.target.value + "T08:00:00Z")) / 864e5)); });
/* comptes sans accès à l'application pour le moment : jamais signalés pour une prise de service manquante */
let SANSAPP = null;
let SHMODE = "";
V.presd = async () => { SHMODE = "presd"; try { return await V.shift(); } finally { SHMODE = ""; } };
/* Tâches (sous-onglet de Mon shift) : tâches & planning, Help Desk, camion balayeur */
V.tachx = async () => { const t = (k, ic, l, st) => sxHost(k) ? `<button class="mtile" data-a="sxgo" data-k="${k}"><span class="mti">${ic}</span><b>${l}</b><span class="m">${st}</span><i class="nbd" data-b="${k}" style="position:absolute;top:10px;right:10px"></i></button>` : "";
  const B = await balCarte().catch(() => "");
  return `<div class="mtiles">${t("tach", "✅", "Tâches & planning", "tâches du shift, tâches de vol, missions")}${t("sig", "📣", "Help Desk", "signalements et complaintes")}${t("bal", "🚛", "Camion balayeur", "planning et historique")}</div>${B}`; };
V.shift = async () => { if (!SANSAPP) SANSAPP = await sb.rpc("noms_sans_acces_app").then(r => (r.data || []).map(x => typeof x == "string" ? x : Object.values(x)[0]), () => []);
  const PD = SHMODE == "presd", TBP = Promise.resolve("");
  if (SHV) SHO = SHV; const s = new Date(shiftStart().getTime() - SHV * 24 * H), g = garde(s), n = new Date(), h = n.getUTCHours(), h4 = SHV ? true : h >= 8 && h < 16, en = new Date(s.getTime() + 24 * H);
  const fq = d => d.toISOString().slice(0, 19).replace("T", " "), since = fq(new Date(s.getTime() - 3 * H));
  let q = sb.from("rapports_detail").select("*").gte("cree_le", since); if (SHV) q = q.lt("cree_le", fq(new Date(en.getTime() + 3 * H)));
  const [{ data: rp }, sjr] = await Promise.all([q.order("cree_le", { ascending: false }).limit(60), SHV ? sb.from("statuts_jour").select("matricule,statut,justification").eq("jour", ymd(s)) : null, BOOT, SHV ? null : loadRA().catch(() => {})]);
  const ST0 = ST; if (SHV) { ST = {}; ((sjr && sjr.data) || []).forEach(r => ST[r.matricule] = r); }
  try {
  const last = (sv, gr) => (rp || []).find(r => r.service == sv && gnum(r.groupe) == String(gr).replace(/\D/g, ""));
  const rn = last("nettoyage", "Groupe " + g), rb = last("bagages", "Groupe " + g), ref = rn || rb;
  const teams = ["Équipe " + g, ...(h4 ? ["Équipe 4"] : [])], LB = e => e == "Équipe 4" ? "Nettoyage · N4" : "Nettoyage · N" + e.slice(-1);
  const card = e => effCard(e, LB(e), e == "Équipe 4" ? "08h–16h · descend à 16h" : "24 h", last("nettoyage", "Groupe " + e.slice(-1)));
  /* encadrement déclaré : tous les noms cochés dans les rapports Jotform du shift (un chef déployé dans une autre équipe compte aussi) ;
     ⚠ si un nom déclaré n'a pas fait sa prise de service dans l'application (shift en cours seulement) */
  const encDecl = (sv, gr, k) => { const L = (rp || []).filter(r => r.service == sv && gnum(r.groupe) == String(gr) && Date.parse(T(r.cree_le)) >= s.getTime() - H && Date.parse(T(r.cree_le)) < en.getTime()), out = [];
    L.slice().reverse().forEach(r => { let a = r[k]; try { a = typeof a == "string" ? JSON.parse(a) : a; } catch (_) { a = [a]; } (Array.isArray(a) ? a : [a]).filter(Boolean).forEach(n => { n = String(n).trim(); if (n && !out.some(x => nomEq(x, n))) out.push(n); }); }); return out; };
  /* encadrement par équipe ; une personne présente dans deux équipes (ex. N2 et N4) n'est affichée qu'une fois */
  const encL = (sv, gr, svc) => { const one = (k, kk) => { const d = encDecl(svc, gr, k); if (d.length) return { L: d, t: "" }; const f = encFbL(sv, kk, gr); return { L: f.L, t: f.t }; }; return { sup: one("superviseurs", "sup"), ch: one("chefs", "chef") }; };
  const encBloc = (sv, gr, rr, svc, titre, X, avec) => { const D = X || encL(sv, gr, svc), cur = !SHV, ex = avec ? [...avec.D.sup.L, ...avec.D.ch.L] : [], aussi = n => (avec && avec.aussi || []).some(x => nomEq(x, n));
    const sup = D.sup.L.filter(n => !ex.some(x => nomEq(x, n))), ch = D.ch.L.filter(n => !ex.some(x => nomEq(x, n))), rep = k => D[k].L.length > (k == "sup" ? sup : ch).length;
    const decl = [...(D.sup.t ? [] : sup), ...(D.ch.t ? [] : ch)], sansPS = cur ? decl.filter(n => !(PSV || []).some(p => p.type == "prise" && nomEq(p.nom, n)) && !(SANSAPP || []).some(x => nomEq(x, n))) : [];
    const col = (L, k) => { const t = D[k].t, h = L.map(n => E(n) + (aussi(n) ? ` <span class="m">(+ ${E(avec.tag)})</span>` : "") + (sansPS.includes(n) ? ' <span title="Pas de prise de service dans l’application" style="color:#dc2626">⚠</span>' : "")).join(", ");
      return h ? h + (t ? ` <span class="m">(${t})</span>` : "") : rep(k) ? `<span class="m">voir ${E(avec.de)}</span>` : "—"; };
    return `<div class="svl"><div class="svt">${sansPS.length ? '<span style="color:#dc2626">⚠</span> ' : ""}${titre || (sv == "M" ? "Manutention · M" : "Nettoyage · N") + gr}</div><div class="svg"><div><div class="m">Superviseur(s)</div><b>${col(sup, "sup")}</b></div><div><div class="m">Chef(s) d’équipe</div><b>${col(ch, "ch")}</b></div></div>${sansPS.length ? `<div class="m" style="color:#dc2626">⚠ Pas de prise de service dans l’application : ${sansPS.map(E).join(", ")}</div>` : ""}${rr ? "" : `<div class="m"><span class="bd warn">⏳ En attente</span></div>`}</div>`; };
  const EN = encL("N", g, "nettoyage"), E4 = h4 ? encL("N", 4, "nettoyage") : null, comm = E4 ? [...E4.sup.L, ...E4.ch.L].filter(n => [...EN.sup.L, ...EN.ch.L].some(x => nomEq(x, n))) : [];
  const open = AL.filter(a => (a.statut == "ouverte" || a.statut == "prise_en_charge") && pourMoi(a.titre));
  const jfH = (e, soir) => { const sv = /^Manut/.test(e) ? "bagages" : "nettoyage", d = e.replace(/\D/g, ""), L = (rp || []).filter(r => r.service == sv && gnum(r.groupe) == d && Date.parse(T(r.cree_le)) >= s.getTime() && Date.parse(T(r.cree_le)) < en.getTime()).filter(r => (new Date(T(r.cree_le)).getUTCHours() >= 15) == !!soir); return L.length ? hm(new Date(T(L[0].cree_le))) : ""; };
  const [TBH, apc] = await Promise.all([TBP, SHV ? {} : apCard(jfH).catch(() => ({c:'<div class="card m">Appel indisponible. Actualisez la page.</div>'}))]);
  const epsHead=SHV?"":(epsDeux()?`<div class="card"><h2>Tâches de nettoyage du jour</h2><div class="row" style="gap:8px"><button class="btn p" style="border-radius:24px;flex:1" data-a="epsJour" data-v="g">N${g} · De garde</button><button class="btn" style="border-radius:24px;flex:1" data-a="epsJour" data-v="4">N4 · Journée</button></div></div>`:"")+
   (ME.role==="direction"&&!VUE?'<div class="card"><button type="button" class="btn" data-a="epsAdmin">Accès limité · ASECNA</button></div>':"");
  const PV = psvCard(), AB = (!(ACC[ME.role] || []).includes("sig") ? "" : `<button class="btn w" data-a="sxgo" data-k="sig" style="white-space:normal;line-height:1.2;padding-left:6px;padding-right:6px">Signalement / Tâche</button>`) + PV.btns;
  /* Présence & dispatching : appel, prises de service, renforts, absences, zones */
  if (PD) return `${PV.all}${raCards(RA.filter(x => pourMoi(x.t)))}${apc.r || ""}${apc.c || ""}${interditsCard()}${sxCards("shift", ["zon"])}` || `<div class="card m">Rien à afficher pour l’instant.</div>`;
  /* Vue du shift : bloc personnel, calendrier, encadrement, effectifs, alertes */
  return (SHV ? "" : occBanniere()) + `<div class="card"><div><h2 style="font-size:18px">${E(ME.nom)}</h2><div class="m">${(ME.poste || RL[ME.role]) || ""}</div></div>${PV.me}${AB ? `<div class="acts">${AB}</div>` : ""}</div>
${epsHead}${apc.c||""}<div class="card"><div class="row" style="flex-wrap:wrap;gap:6px"><div><h2>${shLab(SHV, s)}</h2>${SHV < 0 ? `<div class="m">Shift à venir : affichage prévisionnel</div>` : ""}</div><div class="shn"><button class="btn" data-a="shv" data-i="${SHV + 1}" aria-label="Shift précédent">‹</button><input type="date" id="shd" value="${ymd(s)}" aria-label="Choisir la date du shift"><button class="btn" data-a="shv" data-i="${SHV - 1}" aria-label="Shift suivant">›</button>${SHV ? `<button class="btn p" data-a="shv" data-i="0">Shift en cours</button>` : ""}</div></div><div class="dys shd">${shStrip()}</div><div style="margin-top:8px"><b>${dmy(s)} ${hm(s)} → ${dmy(en)} ${hm(en)}</b> · <b>${svcRole() == "M" ? "M" + g : "N" + g + (svcRole() == "N" ? "" : " + M" + g)}</b></div>${svcRole() == "M" ? "" : `<div class="m">${dmy(s)} 08h → 16h · Équipe 4 ${SHV ? "" : h4 ? '<span class="bd ok">en service</span>' : '<span class="bd bad">hors service</span>'}</div>`}
<div class="li"><div><div class="m">Superviseur principal</div><b>${E(nl((rp || []).find(r => r.sup_principal)?.sup_principal)) || "—"}</b></div></div>
${svcRole() == "N" ? "" : encBloc("M", g, rb, "bagages")}
${svcRole() == "M" ? "" : encBloc("N", g, rn, "nettoyage", null, EN, comm.length ? { D: { sup: { L: [] }, ch: { L: [] } }, aussi: comm, tag: "N4" } : null)}${svcRole() == "M" || !h4 ? "" : encBloc("N", 4, last("nettoyage", "Groupe 4"), "nettoyage", "Nettoyage · N4 (08h–16h)", E4, { D: EN, de: "N" + g })}</div>
<div class="g">${svcRole() == "M" ? "" : teams.map(card).join("")}${svcRole() == "N" ? "" : effCard("Manutention " + g, "Manutention · M" + g, "24 h", rb)}</div>
${SHV ? "" : `<div class="card"><div class="row"><h2>Alertes en cours</h2><button class="btn" data-p="alertes">Tout voir</button></div>${open.slice(0, 4).map(a => `<div class="li"><div><b>${E(libSvc(a.titre))}</b><div class="m">Shift du ${dmy(a.shift_debut)} · ${SA[a.statut]}</div></div><span class="bd ${a.niveau == "prioritaire" ? "bad" : "warn"}">${a.type == "veille" ? "Veille" : "Effectif"}</span></div>`).join("") || `<div class="m" style="padding-top:8px">Aucune alerte en cours.</div>`}</div>`}`;
  } finally { ST = ST0; }
};

V.alertes = async () => {
  await Promise.all([loadAL(), loadRA()]);
  const now = Date.now(), SVL = { N: "Nettoyage", M: "Manutention" }, win = CHK.filter(c => (!svcRole() || c.sv == svcRole())).filter(c => c.done ? c.d.getTime() > now - 3 * H : c.d.getTime() < now + 4 * H && c.d.getTime() > now - 6 * H);
  const ckb = `<div class="card sc"><h2>Rappels & checklists par vol</h2><div class="m">Nettoyage et manutention sont séparés. Cochez chaque action une fois réalisée (horodaté, avec le nom).</div><table><tr><th>Avant</th><th>Vol</th><th>Service</th><th>Action</th><th></th></tr>${win.map(c => { const late = !c.done && c.d.getTime() < now; return `<tr><td><b>${hm(c.d)}</b></td><td>${E(c.v.numero)} <span class="m">${c.v.sens == "A" ? "Arr." : "Dép."} ${hm(new Date(c.v.heure_estimee || c.v.heure_prevue))}</span></td><td><span class="bd ${c.sv == "N" ? "info" : "warn"}">${SVL[c.sv]}</span></td><td style="white-space:pre-line">${E(c.l)}${c.done ? `<div class="m">Fait ${hm(new Date(c.done.fait_le))} — ${E(c.done.fait_nom || "")}</div>` : ""}</td><td>${c.done ? `<button class="btn" data-a="chk" data-v="${c.v.id}" data-k="${c.k}" data-u="1">${c.done.etat == "indisponible" ? "Indisponible (annuler)" : "✓ Fait"}</button>` : `<button class="btn ${late ? "w" : "p"}" data-a="chk" data-v="${c.v.id}" data-k="${c.k}">${late ? "En retard — valider" : "Valider"}</button>${c.un ? ` <button class="btn" data-a="chk" data-v="${c.v.id}" data-k="${c.k}" data-e="indisponible">Indisponible</button>` : ""}`}</td></tr>`; }).join("") || `<tr><td colspan="5" class="m">Aucun rappel dans la fenêtre (−6 h / +4 h).</td></tr>`}</table></div>`;
  /* organisation par urgence : à traiter maintenant, suivi, traitées */
  const alc = a => `<div class="card"><div class="row"><div><b>${E(libSvc(a.titre))}</b> <span class="bd ${a.niveau == "prioritaire" ? "bad" : "warn"}">${a.type == "veille" ? "Veille" : "Effectif"}</span> <span class="bd ${a.statut == "ouverte" ? "bad" : a.statut == "prise_en_charge" ? "info" : "ok"}">${SA[a.statut]}</span></div><span class="m">Shift du ${dmy(a.shift_debut)} · émise ${dmy(a.creee_le)} ${hm(a.creee_le)}</span></div><pre>${E(a.message)}</pre><div class="row" style="justify-content:flex-start;gap:6px">${a.statut == "ouverte" ? `<button class="btn p" data-a="pec" data-i="${a.id}">Prendre en charge</button>` : ""}${a.statut != "close" && a.statut != "remplacee" ? `<button class="btn" data-a="clo" data-i="${a.id}">Clôturer</button>` : ""}<button class="btn" data-a="cop" data-i="${a.id}">Copier le message</button><button class="btn" data-a="dst" data-i="${a.id}">Destinataires WhatsApp</button><button class="btn" data-p="eff">Effectifs</button></div><div id="d${a.id}"></div></div>`;
  const L = AL.filter(a => pourMoi(a.titre)), R = RA.filter(x => pourMoi(x.t)), U = L.filter(a => a.statut == "ouverte"), S = L.filter(a => a.statut == "prise_en_charge"), T = L.filter(a => ["close", "remplacee"].includes(a.statut)), wl = win.filter(c => !c.done && c.d.getTime() < now).length;
  const sec = (t, n, cl, h) => `<div class="row" style="margin:12px 2px 4px"><b style="font-size:15px">${t}</b><span class="bd ${cl}">${n}</span></div>` + h;
  return (ALH ? "" : head("Alertes", "Classées par urgence : à traiter maintenant, puis suivi"))
    + sec("🔴 À traiter maintenant", U.length + R.length + wl, U.length + R.length + wl ? "bad" : "ok", (raCards(R) + U.map(alc).join("")) || `<div class="card m">Rien d’urgent pour le moment.</div>`)
    + sec("🟠 Suivi", S.length, S.length ? "warn" : "info", S.map(alc).join("") + ckb)
    + (T.length ? `<details class="card"><summary><b>✅ Alertes traitées (3 derniers jours) — ${T.length}</b></summary>${T.map(alc).join("")}</details>` : "");
};

const IATA = { GMMN: "CMN", GOBD: "DSS", DTTA: "TUN", GABS: "BKO", GBYD: "BJL", LTFM: "IST", GQPP: "NDB", GCLP: "LPA", GUCY: "CKY", DAAG: "ALG", LFPG: "CDG", GQNO: "NKC", GQNI: "EMN", LPLA: "TER", GMFF: "FEZ", GQPZ: "OUZ", DIAP: "ABJ", DFFD: "OUA" };
const ap = c => c ? (IATA[c] || c) : "—";

/* ---------- Messages de vol (PSM / LDM / CPM) & flight allocation ---------- */
const nvol = n => String(n || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^([A-Z]{2}|[A-Z][0-9]|[0-9][A-Z])0+(?=[0-9])/, "$1");
const MT = ["PSM", "LDM", "CPM"], MSGR = ["direction", "responsable_ops", "coordinateur_ops", "superviseur_principal", "superviseur_bagages", "chef_bagages"];
/* chaque service ne voit que ce qui le concerne : le nettoyage n'a ni PSM, ni LDM, ni CPM, ni chargement / PMR */
const NETR = ["chef_nettoyage", "superviseur_nettoyage"], MANR = ["chef_bagages", "superviseur_bagages"];
/* domaine de chaque élément (tâche, signalement) et domaines visibles par rôle ; l'équipe opération voit tout */
const EQOPS = ["direction", "responsable_ops", "coordinateur_ops"];
const DOMR = { chef_bagages: ["M", "ops"], superviseur_bagages: ["M", "ops"], chef_nettoyage: ["N", "ops"], superviseur_nettoyage: ["N", "ops", "magasin"], superviseur_principal: ["N", "M", "ops", "magasin", "appro"], responsable_comptabilite: ["compta"], approvisionnement: ["appro", "magasin", "rh"], responsable_technique: ["tech", "N"], responsable_rh: ["rh"], assistante_rh: ["rh"] };
const domOk = x => !x || EQOPS.includes(ME.role) || !x.domaine || x.assigne_uid == UID || x.cree_par == UID || (DOMR[ME.role] || []).includes(x.domaine);
const tSv = t => t.domaine == "N" || t.domaine == "M" ? t.domaine : t.domaine && t.domaine != "ops" ? "X" : /nettoy/i.test(t.service || t.cible || "") ? "N" : /manut|bagage/i.test(t.service || t.cible || "") || /PSM|LDM|CPM|chargement|wheelchair|PMR|flight ops/i.test(t.titre || "") ? "M" : "";
/* saisie libre classée « commun » : l'IA propose le domaine (en arrière-plan) */
const domIA = (tab, L) => (L || []).filter(x => x && x.id && (!x.domaine || x.domaine == "ops")).forEach(async x => { try { const { data } = await sb.functions.invoke("domaine-ia", { body: { texte: [x.titre || x.objet, x.categorie, x.description].filter(Boolean).join(" — ") } }); const d = data && data.domaine; if (d && d != "ops") await sb.from(tab).update(tab == "taches" ? { domaine: d, domaine_source: "ia" } : { domaine: d }).eq("id", x.id); } catch (e) { } });
const svcRole = () => NETR.includes(ME.role) || ME.role == "responsable_technique" ? "N" : MANR.includes(ME.role) ? "M" : "";
const pourMoi = titre => { const r = svcRole(), t = String(titre || ""); return !r || (r == "N" ? !/manutention|bagage|chargement|PSM|LDM|CPM|PMR|wheelchair/i.test(t) : !/nettoyage|cabine/i.test(t)); };
const libSvc = t => String(t || "");
const nChips = (v, v2) => [v, v2].filter(Boolean).map(x => { const t = new Date(x.heure_estimee || x.heure_prevue).getTime(); return x.sens == "A" ? `<span class="bd info">🧹 Zone arrivée ${hm(t - 60 * 60000)}</span> <span class="bd info">Cabine ${hm(t - 30 * 60000)}</span>` : `<span class="bd warn">🧹 Zones départ ${hm(t - 200 * 60000)}</span>`; }).join(" ");
let MSGS = {};
const hh = d => hm(d).replace("h", ":");
const volHeureConnue = value => {
  if (!value) return "";
  const s=String(value).trim();
  const m=s.match(/^([01]?\d|2[0-3])[:h]([0-5]\d)(?::[0-5]\d)?$/i);
  if(m) return m[1].padStart(2,"0")+":"+m[2];
  const date=new Date(s);
  return /^\d{4}-\d{2}-\d{2}T/.test(s) && Number.isFinite(+date) ? hh(date) : "";
};
function volHoraire(v, allocation) {
  const arrivee=v.sens==="A", depart=v.sens==="D";
  if(!arrivee&&!depart)return null;
  const estime=volHeureConnue(v.heure_estimee)||volHeureConnue(allocation?.heure_estimee);
  if(estime)return [arrivee?"ETA":"ETD",estime];
  const prevu=volHeureConnue(allocation?.heure_prevue)||volHeureConnue(v.heure_prevue);
  return prevu?[arrivee?"STA":"STD",prevu]:null;
}
const volHoraireTexte=(v,allocation,sep=" ")=>{const h=volHoraire(v,allocation);return h?h.join(sep):"";};
const volAllocation=(v,l)=>l.find(x=>x.vol_id==v.id && x.sens===v.sens) ||
  l.find(x=>!x.vol_id && x.sens===v.sens && x.jour===ymd(v.heure_prevue) && nvol(x.numero_brut||x.numero)===nvol(v.numero));
const volArriveeDabord=(vols)=>[...vols].sort((a,b)=>Number(b.sens==="A")-Number(a.sens==="A"));

const msgOf = (v, ms, vols = [v]) => (ms || []).filter(m => {
  if(m.vol_id) return m.vol_id==v.id;
  if(nvol(m.numero)!==nvol(v.numero)||m.jour!==ymd(v.heure_prevue))return false;
  if(m.sens)return m.sens===v.sens;
  return !vols.some(x=>x.id!=v.id && nvol(x.numero)===nvol(v.numero) && ymd(x.heure_prevue)===m.jour);
});
const mdue = v => v.source != "prevision" && v.statut != "annule" && Date.now() > new Date(v.heure_estimee || v.heure_reelle || v.heure_prevue).getTime() + (v.sens == "D" ? 20 * 60000 : 0);
const mchips = (v, ms, v2) => { if (svcRole() == "N") return nChips(v, v2); const legs = v2 ? [v, v2] : [v], c = `chp" data-a="volfiche" data-i="${E(v.id)}${v2 ? `" data-j="${E(v2.id)}` : ""}`;
  return MGRP.map(([g, ks]) => { const ml = legs.map(x => msgOf(x, ms, legs).filter(y => ks.includes(y.type))), st = legs.map((x, n) => ml[n].length ? "ok" : mdue(x) ? "bad" : "info"), s = st.includes("bad") ? "bad" : st.includes("ok") ? "ok" : "info", au = ml.every(m => m.length && m.every(y => y.parse && y.parse.aucun));
    return `<span class="bd ${s} chp" data-a="msgchip" data-g="${g}" data-i="${E(v.id)}"${v2 ? ` data-j="${E(v2.id)}"` : ""} style="cursor:pointer;${s == "info" ? "opacity:.55" : ""}" title="${{ bad: "Non reçu", ok: "Reçu", info: "Pas encore attendu" }[s]}">${g}${au ? " ∅" : ""}</span>`; }).join(" "); };
const MGRP = [["PSM", ["PSM"]], ["LDM/CPM", ["LDM", "CPM"]]];
const mmiss = (v, ms) => { const L = msgOf(v, ms); return mdue(v) ? MGRP.filter(([g, ks]) => !L.some(x => ks.includes(x.type))).map(x => x[0]) : []; };
const msum = m => { const p = m.parse || {}; if (p.aucun) return "Confirmé : aucun message reçu"; const kg = x => x != null ? x + " kg" : "?";
  if (m.type == "PSM") { const ss = Object.entries(p.ssr || {}).map(([k, n]) => n + " " + k).join(", "); return `${p.pax ?? "?"} passager(s) listé(s) · ${p.pmr || 0} PMR${ss ? " : " + ss : ""}${m.part ? " · partie " + m.part : ""}`; }
  if (m.type == "LDM") return `Pax ${p.pax ?? "?"}${p.pax_classes ? " (" + p.pax_classes.join(" / ") + ")" : ""} · Bagages ${p.bagages_pieces ?? "?"} pcs / ${kg(p.bagages_kg)} · Fret ${kg(p.fret_kg)} · Carburant ${kg(p.carburant)}${p.immat ? " · " + p.immat : ""}`;
  return `${p.uld ?? "?"} ULD/position(s) · Bagages ${p.bagages_pieces ?? "?"} pcs / ${kg(p.bagages_kg)}${p.emis ? " · émis " + p.emis : ""}`; };
/* LDM / CPM : message complet rédigé par l'application (modèle validé), à partir de la seule partie NKC */
function ldmTexte(k, v, L, allocation) { const m = L.slice().sort((a, b) => new Date(b.recu_le) - new Date(a.recu_le))[0], all = m.brut || "", T = msgNkc(k, all).replace(/\r/g, "").split("\n").map(x => x.trim()).filter(Boolean), U = T.map(x => x.toUpperCase());
  const ville = v.provenance_destination || "", l = [`📦 ${k} — Vol ${v.numero} du ${dmy(v.heure_prevue).slice(0, 5)} (${v.sens == "A" ? "arrivée" : "départ"}${ville ? ", " + ville : ""})`];
  if (k == "LDM") {
    const horaire=volHoraireTexte(v,allocation," : "); if(horaire)l.push(horaire);
    const hd = U.find(x => /^[A-Z0-9]{2,8}\/\d{1,2}\./.test(x)) || "", hs = hd.split("."), cr = hd.match(/\.(\d+\/\d+)\s*$/);
    if (hs[1]) l.push(`✈️ Avion : ${hs[1]}${cr ? " · équipage " + cr[1] : ""}`);
    const dl = U.find(x => /^-NKC\./.test(x)) || U.find(x => /^-[A-Z]{3}\./.test(x)) || "", dst = (dl.match(/^-([A-Z]{3})/) || [])[1] || "NKC";
    const bloc = U.slice(U.indexOf(dl), U.findIndex((x, i) => i > U.indexOf(dl) && /^-[A-Z]{3}\.|^SI\b/.test(x)) > 0 ? U.findIndex((x, i) => i > U.indexOf(dl) && /^-[A-Z]{3}\.|^SI\b/.test(x)) : undefined).join(".");
    const g = dl.match(/^-[A-Z]{3}\.(\d+)\/(\d+)\/(\d+)\/(\d+)/), pc = bloc.match(/\.PAX\/([\d/]+)/), cls = pc ? pc[1].split("/").filter(x => x !== "").map(Number) : null, tot = cls ? cls.reduce((a, b) => a + b, 0) : g ? +g[1] + +g[2] + +g[3] : null;
    if (tot != null) l.push(`👥 Passagers : ${tot} (${dst})${g ? ` — ${g[1]} hommes / ${g[2]} femmes / ${g[3]} enfant(s) / ${g[4]} bébé(s)` : ""}${cls ? " · par classe : " + cls.join(" / ") : ""}`);
    const si = U.find(x => new RegExp("^(SI\\s+)?" + dst + "\\b.*\\b(BAG|FRE)\\b").test(x)) || U.find(x => /\bBAG\s+\d+/.test(x)) || "", n = re => { const x = si.match(re); return x ? +x[1] : null; }, bm = si.match(/\bBAG\s+(\d+)(?:\s*\/\s*(\d+))?/), fre = n(/\bFRE\s+(\d+)/), pos = n(/\bPOS\s+(\d+)/);
    if (bm) l.push(`🧳 Bagages : ${dst} : ${bm[2] != null ? bm[1] + " pcs / " + bm[2] + " kg" : bm[1] + " kg"}`);
    if (fre != null || pos) l.push(`📮 Fret : ${dst} : ${fre ?? 0} kg${pos ? ` · Poste : ${pos} kg` : ""}`);
    const dc = dl.replace(/^-[A-Z]{3}\.[\d/]+/, ""), cp = [...dc.matchAll(/\.(\d)\/(\d+)/g)].filter(x => +x[2] > 0), tw = dl.match(/\.T(\d+)/);
    if (cp.length) { l.push("🗂 Répartition par soute :"); l.push(" " + cp.map((x, i) => `${i ? "comp" : "Comp"} ${x[1]} : ${x[2]} kg`).join(" · ")); }
    if (tw) l.push(`Total sous-plancher : ${tw[1]} kg`);
    /* remarques du LDM qui concernent NKC (bagages prioritaires, soutes, bagages comptés) */
    U.filter(x => /(^|[^A-Z])NKC([^A-Z]|$)/.test(x) && x != si && !/^-NKC\./.test(x)).slice(0, 6).forEach(x => l.push("📝 " + x.replace(/^-/, "")));
    ldmObs(all).forEach(o => l.push("⚠️ Observation : " + o));
  } else {
    const uld = T.filter(x => /^-[0-9A-Z]{1,4}\//.test(x) && (!/\/[A-Z]{3}\//.test(x) || /\/NKC\//i.test(x)));
    if (uld.length) { l.push("🗂 Positions / ULD (NKC) :"); uld.forEach(x => l.push(" " + x)); } else l.push("🗂 Aucune position NKC dans le CPM.");
  }
  return l.join("\n"); }
const waMsg = (k, v, L, allocation) => {
  if (k !== "PSM") return ldmTexte(k,v,L,allocation);
  const r=L.map(m=>volHeureConnue(m.recu_le)?new Date(m.recu_le):null).filter(Boolean).sort((a,b)=>a-b)[0];
  const horaire=volHoraireTexte(v,allocation," : ");
  const l=[k+" — Vol "+v.numero,...(horaire?[horaire]:[]),...(r?["Réception : "+hh(r)]:[])];
  if (k == "PSM") { const ss = {}; L.forEach(m => Object.entries((m.parse || {}).ssr || {}).forEach(([c, n]) => ss[c] = (ss[c] || 0) + n)); const tot = Object.values(ss).reduce((a, b) => a + b, 0); l.push(tot ? `${tot} PMR : ${Object.entries(ss).filter(([, n]) => n > 0).map(([c, n]) => n + " " + c).join(", ")}` : "Aucun PMR"); if (L.some(m => (m.parse || {}).escale)) l.push("Escale : seuls les passagers à destination de NKC sont indiqués"); if (tot) l.push("Vérifier l’image jointe pour les détails (noms, sièges, type de fauteuil…)"); }
  else l.push(`Répartition du chargement : voir le ${k} intégral vérifié.`);
  return l.join("\n"); };
/* vol en escale avec une autre destination : seule la partie Nouakchott (NKC) est gardée pour le partage */
function msgNkc(type, brut) { const L = String(brut || "").replace(/\r/g, "").split("\n"), U = l => l.trim().toUpperCase(), isD = type == "PSM" ? l => /^-[A-Z]{3}\s+(\d+PAX|NIL)\b/.test(U(l)) : l => /^-[A-Z]{3}\./.test(U(l)), estN = type == "PSM" ? l => U(l).startsWith("-NKC ") : l => U(l).startsWith("-NKC.");
  const D = L.filter(isD); if (D.length < 2 || !D.some(estN)) return String(brut || ""); let g = true, vu = false, si = false; const o = [], autres = D.map(l => U(l).slice(1, 4)).filter(x => x != "NKC"), autre = u => autres.some(c => new RegExp("(^|[^A-Z])" + c + "([^A-Z]|$)").test(u)) && !/(^|[^A-Z])NKC([^A-Z]|$)/.test(u);
  L.forEach(l => { const u = U(l); if (type != "PSM" && /^SI\b/.test(u)) si = true;
    if (!si && isD(l)) { g = estN(l); vu = true; if (g) o.push(l); return; }
    if (si) { if (!autre(u)) o.push(l); return; }
    if (/^ENDPSM/.test(u)) { o.push(l); return; } if (!vu || g) o.push(l); }); return o.join("\n"); }
/* LDM : soutes chargées uniquement pour une autre destination (à signaler, vérification nécessaire) */
function ldmObs(brut) { const D = {}; String(brut || "").replace(/\r/g, "").split("\n").forEach(l => { const m = l.trim().toUpperCase().match(/^-([A-Z]{3})\.(.*)$/); if (!m) return; [...m[2].matchAll(/\.(\d)\/(\d+)/g)].forEach(x => { if (+x[2] > 0) (D[x[1]] = D[x[1]] || {})[m[1]] = +x[2]; }); });
  if (!Object.values(D).some(o => Object.keys(o).length) || !Object.values(D).some(o => o.NKC != null)) return [];
  return Object.entries(D).filter(([, o]) => o.NKC == null).map(([c, o]) => `Compartiment ${c} : uniquement ${Object.entries(o).map(([d, k]) => d + " (" + k + " kg)").join(", ")} — rien pour NKC, vérification nécessaire.`); }
/* image du PSM tel que reçu (noms, sièges, type de fauteuil) à joindre au message WhatsApp */
const PSMC = {};
function psmImg(v, L) { const lines = [], W = 1080, F = 24, LH = 32, P = 36, cv = document.createElement("canvas"), cx = cv.getContext("2d"), mono = `${F}px Menlo, Consolas, "Courier New", monospace`;
  cx.font = mono; const maxw = W - 2 * P;
  L.slice().sort((a, b) => (a.part || 0) - (b.part || 0) || new Date(a.recu_le) - new Date(b.recu_le)).forEach((m, k) => { if (k) lines.push(""); if (L.length > 1) lines.push({ h: `— Partie ${m.part || k + 1} · reçue ${dmy(m.recu_le)} ${hm(m.recu_le)} —` });
    msgNkc("PSM", m.brut).split("\n").forEach(t => { let x = t; while (cx.measureText(x).width > maxw && x.length > 1) { let n = x.length; while (n > 1 && cx.measureText(x.slice(0, n)).width > maxw) n--; lines.push(x.slice(0, n)); x = x.slice(n); } lines.push(x); }); });
  const top = 108; cv.width = W; cv.height = top + lines.length * LH + P;
  cx.fillStyle = "#fff"; cx.fillRect(0, 0, W, cv.height); cx.fillStyle = "#0b5d1e"; cx.fillRect(0, 0, W, 84);
  cx.fillStyle = "#fff"; cx.font = `bold 30px Arial, sans-serif`; cx.fillText(`PSM — Vol ${v.numero} · ${v.sens == "A" ? "Arrivée" : "Départ"} ${dmy(v.heure_prevue)}`, P, 52);
  lines.forEach((t, i) => { const y = top + i * LH + F; if (t && t.h) { cx.fillStyle = "#555"; cx.font = `italic ${F - 2}px Arial, sans-serif`; cx.fillText(t.h, P, y); return; }
    cx.font = mono; cx.fillStyle = /\b(WCH[RSC]|WCMP|WCOB|WCBD|WCBW|WCLB|BLND|DEAF|DPNA|MEDA|STCR|MAAS|UMNR)\b/.test(t) ? "#b45309" : "#111"; cx.fillText(t, P, y); });
  return new Promise(ok => cv.toBlob(ok, "image/png")); }
async function psmPartager(v, L, txt) { const pmr = L.reduce((t, m) => t + Object.values((m.parse || {}).ssr || {}).reduce((a, b) => a + (+b || 0), 0), 0); if (!pmr && !L.some(m => m.photo_chemin)) { window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank"); return; } try { const pc = L.find(m => m.photo_chemin), ps = pc ? await sb.storage.from("messages-vol").createSignedUrl(pc.photo_chemin, 600) : null, b = ps?.data ? await (await fetch(ps.data.signedUrl)).blob() : await psmImg(v, L), f = new File([b], `PSM_${String(v.numero).replace(/\W/g, "")}_${ymd(v.heure_prevue)}.${/jpe?g/.test(b.type) ? "jpg" : "png"}`, { type: b.type || "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: txt }); return; }
    const u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
    toast("Image du PSM téléchargée : joignez-la au message WhatsApp"); window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank"); } catch (e) { if (e && e.name != "AbortError") toast("Partage impossible : " + (e.message || e)); } }
const DUR = { GMMN: 190, GCLP: 135, GOBD: 95, DTTA: 330, GABS: 150, LTFM: 420, LFPG: 380, DAAG: 270, DXXX: 330, GUCY: 150, DIAP: 270, GQPP: 40, GBYD: 120, GMFF: 200 };
const volEta = (v, a) => v.heure_estimee ? hh(v.heure_estimee) : a && a.heure_estimee ? a.heure_estimee : null;
const volSch = (v, a) => a && a.heure_prevue ? a.heure_prevue : (VRD && VRD.SIX[new Date(v.heure_prevue).getUTCDay() + "|" + vAlias(v.numero) + "|" + v.sens]) || hh(v.heure_prevue);
const volSt = (v, a, ms) => { const A = v.sens == "A", eta = volEta(v, a), lt = new Date(v.heure_reelle || v.heure_estimee || v.heure_prevue) - new Date(v.heure_prevue) > 15 * 60000;
  if (v.statut == "annule" || /CANC/i.test(a && a.statut || "")) return ["Annulé", "bad", 0];
  if (v.phase == "atterri" || v.phase == "parti" || (v.source == "fr24" && v.heure_reelle) || (a && a.heure_reelle)) {
    const rt = v.heure_reelle ? new Date(v.heure_reelle) : a && a.heure_reelle ? new Date(a.jour + "T" + a.heure_reelle + ":00Z") : null, sc = a && a.heure_prevue ? new Date(a.jour + "T" + a.heure_prevue + ":00Z") : new Date(v.heure_prevue), df = rt ? (rt - sc) / 60000 : 0;
    return [(A ? "Atterri" : "Parti") + (rt ? " " + hh(rt) : "") + (rt && df < -15 ? " · en avance" : rt && df > 15 ? " · en retard" : ""), "ok", 5]; }
  if (!A && msgOf(v, ms).length) return ["Parti", "ok", 5];
  if (v.phase == "live") return ["Live" + (eta ? " · ETA " + eta : ""), "live", 4];
  const sd = a && a.heure_prevue ? new Date(a.jour + "T" + a.heure_prevue + ":00Z") : new Date(v.heure_prevue);
  const nw = Date.now();
  if (nw - sd.getTime() > 20 * 60000) return ["Heure dépassée", "warn", 1];
  const dur = DUR[v.provenance_destination || ""];
  if (A && dur && nw > sd.getTime() - dur * 60000 + 15 * 60000) return ["En retard", "warn", 1];
  return lt ? ["En retard", "warn", 1] : ["Prévu", "info", 2]; };
const SJS = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
const loadXLSX = () => window.XLSX ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement("script"); s.src = SJS; s.onload = ok; s.onerror = () => ko(new Error("Bibliothèque Excel indisponible")); document.head.appendChild(s); });
const MON = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 };
/* lecture du Flight Allocation : tolérante (toutes les feuilles, en-tête « FLIGHT » ou « FLT » où qu'il soit, dates et heures en texte, en date Excel ou en nombre) */
function parseAlloc(rows) {
  const U = x => String(x ?? "").trim().toUpperCase(), isF = c => /^(FLIGHT|FLT)\b/.test(U(c));
  if (!rows.some(r => (r || []).some(isF))) throw new Error("en-tête « FLIGHT » introuvable");
  let ry = new Date().getUTCFullYear(), rm = new Date().getUTCMonth() + 1; for (const r of rows.slice(0, 6)) for (const c of (r || [])) { const m = String(c ?? "").match(/(\d{1,2})[-\s/]([A-Za-z]{3})[A-Za-z]*[-\s/](\d{2,4})/); if (m && MON[m[2].toUpperCase()]) { ry = +m[3] < 100 ? 2000 + +m[3] : +m[3]; rm = MON[m[2].toUpperCase()]; break; } if (c instanceof Date) { ry = c.getFullYear(); rm = c.getMonth() + 1; } }
  const p2 = n => String(n).padStart(2, "0"), ymdOf = (y, mo, d) => `${y}-${p2(mo)}-${p2(d)}`, yAuto = mo => mo - rm > 6 ? ry - 1 : rm - mo > 6 ? ry + 1 : ry;
  const day = c => { if (c == null || c === "") return null;
    if (c instanceof Date && !isNaN(c)) return ymdOf(c.getFullYear(), c.getMonth() + 1, c.getDate());
    if (typeof c == "number" && c > 30000 && c < 80000) { const d = new Date(Math.round((c - 25569) * 864e5)); return ymdOf(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()); }
    const t = String(c).trim(); let m;
    if ((m = t.match(/^(\d{1,2})[-\s.]([A-Za-z]{3})[A-Za-z]*(?:[-\s.](\d{2,4}))?/)) && MON[m[2].toUpperCase()]) { const mo = MON[m[2].toUpperCase()]; return ymdOf(m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : yAuto(mo), mo, +m[1]); }
    if ((m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return ymdOf(+m[1], +m[2], +m[3]);
    if ((m = t.match(/^(\d{1,2})[/.](\d{1,2})(?:[/.](\d{2,4}))?/))) { const mo = +m[2], y = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : yAuto(mo); return mo >= 1 && mo <= 12 ? ymdOf(y, mo, +m[1]) : null; }
    return null; };
  const tm = x => { if (x == null || x === "") return null; if (x instanceof Date && !isNaN(x)) return p2(x.getHours()) + ":" + p2(x.getMinutes());
    if (typeof x == "number" && x >= 0 && x < 1) { const mn = Math.round(x * 1440); return p2(Math.floor(mn / 60) % 24) + ":" + p2(mn % 60); }
    const t = String(x).trim(); let m; if ((m = t.match(/^(\d{1,2})[:hH.](\d{2})/))) return p2(+m[1]) + ":" + m[2]; if (/^\d{3,4}$/.test(t)) return t.padStart(4, "0").replace(/(\d\d)(\d\d)/, "$1:$2"); return t || null; };
  const tx = x => (x == null || String(x).trim() == "" ? null : x instanceof Date ? tm(x) : String(x).trim());
  /* un bloc = une colonne FLIGHT et les colonnes qui la suivent ; le sens se lit dans les titres (STA/ETA/BELT/FROM = arrivée, STD/ETD/GATE/COUNTER/TO = départ) ou dans un titre de section ARRIVALS / DEPARTURES */
  const blocs = (H, sec) => { const F = H.map((c, i) => isF(c) ? i : -1).filter(i => i >= 0);
    return F.map((f, k) => { const end = k + 1 < F.length ? F[k + 1] : H.length, cols = H.slice(f, end), fi = re => { const i = cols.findIndex(c => re.test(U(c))); return i < 0 ? null : f + i; };
      const dep = cols.some(c => /^(STD|ETD|ATD)\b|GATE|PORTE|COUNTER|COMPTOIR|CHECK|^TO\b|DEST/.test(U(c))), arr = cols.some(c => /^(STA|ETA|ATA)\b|BELT|TAPIS|CAROUSEL|^FROM\b|ORIG/.test(U(c)));
      const sens = dep && !arr ? "D" : arr && !dep ? "A" : sec || (k ? "D" : "A");
      const def = sens == "A" ? { d: 1, st: 2, s: 3, e: 4, a: 5, b: 6, p: 7, pb: 8, sta: 9 } : { d: 1, st: 2, s: 3, e: 4, a: 5, g: 6, p: 7, pb: 8, c: 9, sta: 10 }, o = n => def[n] == null ? null : f + def[n];
      return { sens, f, d: fi(/DATE|JOUR|DAY/) ?? o("d"), st: fi(/^(FROM|TO|ORIG|DEST|STATION|ROUTE|PROV)/) ?? o("st"), s: fi(/^(STA|STD|SCHED|PREV)/) ?? o("s"), e: fi(/^(ETA|ETD|EST)/) ?? o("e"), a: fi(/^(ATA|ATD|ACT|REEL)/) ?? o("a"),
        b: fi(/BELT|TAPIS|CAROUSEL/) ?? o("b"), p: fi(/STAND|PARK|POSTE/) ?? o("p"), pb: fi(/PBB|BRIDGE|PASSER/) ?? o("pb"), g: fi(/GATE|PORTE/) ?? o("g"), c: fi(/COUNTER|COMPTOIR|CHECK/) ?? o("c"), sta: fi(/STATUS|STATUT|REMARK/) ?? o("sta") }; }); };
  const out = []; let B = null, sec = null;
  rows.forEach(r => { r = r || []; const txt = r.map(U).join(" ");
    if (r.some(isF)) { B = blocs(r, sec); return; }
    if (/\bDEPART/.test(txt) && r.filter(c => c != null && c !== "").length <= 2) { sec = "D"; return; } if (/\bARRIV/.test(txt) && r.filter(c => c != null && c !== "").length <= 2) { sec = "A"; return; }
    if (!B) return;
    B.forEach(b => { const n = tx(r[b.f]), j = b.d != null ? day(r[b.d]) : null; if (!n || !j) return; const g = k => k == null ? null : r[k];
      out.push({ sens: b.sens, numero_brut: n, numero: nvol(n), jour: j, station: tx(g(b.st)), heure_prevue: tm(g(b.s)), heure_estimee: tm(g(b.e)), heure_reelle: tm(g(b.a)), tapis: b.sens == "A" ? tx(g(b.b)) : null, poste: tx(g(b.p)), pbb: tx(g(b.pb)), porte: b.sens == "D" ? tx(g(b.g)) : null, comptoirs: b.sens == "D" ? tx(g(b.c)) : null, statut: tx(g(b.sta)) }); }); });
  return out;
}
async function allocLire(f) { await loadXLSX(); const buf = await f.arrayBuffer(), err = [];
  const wb = /\.csv$/i.test(f.name) ? XLSX.read(new TextDecoder().decode(buf), { type: "string", cellDates: true }) : XLSX.read(buf, { type: "array", cellDates: true });
  for (const n of wb.SheetNames) { const rows = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: null }); try { const L = parseAlloc(rows); if (L.length) return { L, feuille: n }; err.push(`« ${n} » : aucun vol lisible`); } catch (x) { err.push(`« ${n} » : ${x.message}`); } }
  const r0 = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: "" }).slice(0, 6).map(r => r.slice(0, 8).join(" | ")).join("\n");
  throw Object.assign(new Error(err.join(" ; ")), { apercu: r0 }); }
document.addEventListener("change", async e => { if (e.target.id != "alf") return; const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try { toast("Lecture du fichier…"); const { L } = await allocLire(f);
    const dd = {}; L.forEach(x => dd[x.jour + "|" + x.sens + "|" + x.numero] = x); const L2 = Object.values(dd);
    const { error } = await sb.from("allocation_vol").upsert(L2.map(x => ({ ...x, importe_par: ME.nom, importe_le: new Date().toISOString() })), { onConflict: "jour,sens,numero" });
    if (error) throw error;
    const jours = [...new Set(L2.map(x => x.jour))].sort().map(j => fd(j)).join(", ");
    mdOpen(`<div class="row"><h2>✅ Flight Allocation importé</h2><button type="button" class="btn" id="no">✕</button></div><div class="m">${E(f.name)}</div><div class="li"><span>Lignes</span><b>${L2.length} (${L2.filter(x => x.sens == "A").length} arrivées, ${L2.filter(x => x.sens == "D").length} départs)</b></div><div class="li"><span>Jour(s)</span><b>${E(jours)}</b></div><div class="m" style="margin-top:6px">Les affectations (tapis, poste, passerelle, porte, comptoirs) sont rattachées aux vols correspondants.</div><div class="row" style="justify-content:flex-end"><button type="button" class="btn p" id="no2">OK</button></div>`);
    $("#no").onclick = $("#no2").onclick = () => { mdClose(); draw(); };
  } catch (x) { mdOpen(`<div class="row"><h2>⚠ Import impossible</h2><button type="button" class="btn" id="no">✕</button></div><div class="m">${E(f.name)} · ${E(f.type || "type inconnu")} · ${Math.round(f.size / 1024)} Ko</div><div class="al" style="margin:8px 0">${E(x.message || String(x))}</div>${x.apercu ? `<div class="m">Début du fichier :</div><pre style="white-space:pre-wrap;font-size:11px;max-height:160px;overflow:auto;background:var(--bg);padding:6px;border-radius:8px">${E(x.apercu)}</pre>` : ""}<div class="m">Faites une capture de cet écran et envoyez-la : le format sera ajouté.</div><div class="row" style="justify-content:flex-end"><button type="button" class="btn" id="no2">Fermer</button></div>`); $("#no").onclick = $("#no2").onclick = mdClose; } }, true);

/* ---------- Vols réguliers : programme indicatif reconstitué à partir de l'historique Flightradar24 ---------- */
let VM = "prog", VSP = null, VRD = null, VRW = "shift", VRWM = false, VRLAST = null, VRJ = 0, VRF = "T", VRI = "T";
const LSV = (k, d) => ({ get() { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, set(v) { try { localStorage.setItem(k, v); } catch (e) { } } });
const VTRI = LSV("vtri", "heure"), VTRR = LSV("vtrir", "creneau"), VREGON = LSV("vreg", "1");
const CIE2 = { L6: "Mauritania Airlines", AT: "Royal Air Maroc", KP: "ASKY Airlines", TK: "Turkish Airlines", AF: "Air France", AH: "Air Algérie", NT: "Binter Canarias", TU: "Tunisair", WT: "Swiftair", D0: "DHL", "2J": "Air Burkina", HC: "Air Sénégal", ET: "Ethiopian Airlines", SN: "Brussels Airlines" };
const CIE4 = { MAI: "Mauritania Airlines", RAM: "Royal Air Maroc", ETH: "ASKY Airlines", THY: "Turkish Airlines", AFR: "Air France", DAH: "Air Algérie", IBB: "Binter Canarias", TAR: "Tunisair", SWT: "Swiftair", SET: "DHL", SIV: "DHL", VBW: "Air Burkina", MSS: "Navette MSS", DUC: "Privé" };
const vIata = n => /^([A-Z]{2}|[A-Z]\d|\d[A-Z])\d{1,4}[A-Z]?$/.test(n);
const vAlias = n => { n = nvol(n); const m = n.match(/^SIV(\d+)$/); return m ? "D0" + m[1] : n; };
const vCie = v => { const n = vAlias(v.numero); return (vIata(n) && CIE2[n.slice(0, 2)]) || CIE4[v.compagnie] || v.compagnie || "—"; };
const vCargo = v => /^(D0|WT)/.test(vAlias(v.numero)) || ["SET", "SIV", "SWT", "DHK", "DHX", "BCS", "FDX", "UPS"].includes(v.compagnie);
/* vols cargo : nom de la compagnie devant le numéro (DHL D0104, Swiftair WT193) */
const vCpx = v => { const n = vAlias(v.numero || ""); return /^D0/.test(n) || ["SET", "SIV"].includes(v.compagnie) ? "DHL" : /^WT/.test(n) || v.compagnie == "SWT" ? "Swiftair" : vCargo(v) ? vCie(v) : ""; };
const vLab = (x, n) => (x.pfx ? x.pfx + " " : "") + (n == null ? x.num : n);
const vNum = v => { const p = vCpx(v); return (p ? p + " " : "") + (v.numero || ""); };
/* retours confirmés par l'exploitation : AH4014 → AH4015, et plus généralement Air Algérie N (pair) → N+1 */
const VRET = { AH4014: "AH4015", AF594: "AF537" };
const vRet = n => { if (VRET[n]) return VRET[n]; const m = /^AH(\d+)$/.exec(n || ""); return m && +m[1] % 2 == 0 ? "AH" + (+m[1] + 1) : null; };
/* vol spécial : privé, État, affaires, navette MSS, indicatif technique, ou vol commercial d'une compagnie absente du programme régulier */
const vSpecial = (v, R) => { if (vCat(v) != "com") return true; if (!R) return false; const n = vAlias(v.numero); return !R.regN.has(n) && !R.regP.has(n.slice(0, 2)); };
const vMAI = v => /^L6/.test(vAlias(v.numero)) || v.compagnie == "MAI";
const vCat = v => { const n = vAlias(v.numero); if (v.compagnie == "MSS" || /^MSS/.test(n)) return "nav"; if (vIata(n)) return "com"; if (/^[A-Z]{3}\d/.test(n)) return "aut"; return "prv"; };
const VCAT = { occ: "Occasionnel", prv: "Privé / État / affaires", nav: "Navette MSS", aut: "Affrètement / technique" };
const JSEM = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"], JSEML = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
/* recherche dans le programme de la semaine : numéro de vol, compagnie, destination (code ou ville) */
const VILLE = { CMN: "Casablanca", DSS: "Dakar", TUN: "Tunis", BKO: "Bamako", BJL: "Banjul", IST: "Istanbul", NDB: "Nouadhibou", LPA: "Las Palmas Gran Canaria Canaries", CKY: "Conakry", ALG: "Alger Algiers", CDG: "Paris", EMN: "Nema", TER: "Terceira Lajes Acores", FEZ: "Fes Fez", OUZ: "Zouerate", ABJ: "Abidjan" };
const vNorm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
let VQ = "", VQF = "T", VQDAYS = null;
function vSearchHTML() {
  const q = vNorm(VQ).trim(); if (!q || !VQDAYS) return "";
  const toks = q.split(/\s+/), G = {};
  /* 7 jours à partir d'aujourd'hui : chaque jour de la semaine une fois */
  VQDAYS.slice(1, 8).forEach(D => D.it.forEach(x => {
    const codes = x.route.match(/[A-Z]{3}/g) || [];
    const hay = vNorm([x.num, vLab(x), x.cie, x.route, codes.map(c => VILLE[c] || "").join(" "), { R: "rotation", A: "arrivee", D: "depart" }[x.typ], x.cargo ? "cargo" : ""].join(" ")), hz = hay.replace(/[\s/]+/g, "");
    if (!toks.every(t => hay.includes(t) || hz.includes(t))) return;
    const g = G[x.typ + "|" + x.num] = G[x.typ + "|" + x.num] || { x, d: {} }; g.d[D.w] = x;
  }));
  const all = Object.values(G).sort((a, b) => vLab(a.x).localeCompare(vLab(b.x), "fr", { numeric: true }));
  const n = k => all.filter(g => k == "T" || g.x.typ == k).length, L = all.filter(g => VQF == "T" || g.x.typ == VQF);
  const chip = (k, l) => `<button type="button" class="btn${VQF == k ? " p" : ""}" data-a="vqf" data-k="${k}" data-qf="${k}" style="padding:6px 10px;min-height:0">${l} (${n(k)})</button>`;
  const ord = [1, 2, 3, 4, 5, 6, 0], h = (m, e) => `${e ? "≈" : ""}${hhm(m % 1440)}${m >= 1440 ? "<sup>+1</sup>" : ""}`;
  const card = ({ x, d }) => { const js = ord.filter(w => d[w]);
    return `<div class="card vqc"><div class="row" style="align-items:baseline;gap:8px"><div><b>${E(vLab(x))}</b>${x.cargo ? ` <span class="bd warn">Cargo</span>` : ""}<div class="m">${x.pfx ? "" : E(x.cie) + " · "}${E(x.route)}</div></div><span class="vrb" style="${{ R: "background:#6d5bd01f;color:#6d5bd0", A: "background:var(--pl);color:var(--p)", D: "background:#c27c0e1f;color:#b8740a" }[x.typ]}">${{ R: "Rotation", A: "Arrivée", D: "Départ" }[x.typ]}</span></div>
<div class="m"><b>${js.length} jour${js.length > 1 ? "s" : ""} / semaine</b> : ${js.map(w => JSEML[w]).join(", ")}</div>
<div class="vwk">${ord.map(w => { const y = d[w]; return `<div class="${y ? "on" : "off"}"><span>${JSEM[w]}</span>${y ? (y.t1 != null ? `<i class="a" style="font-style:normal;display:block">${h(y.t1, y.e1)}</i>` : "") + (y.t2 != null ? `<i class="d" style="font-style:normal;display:block">${h(y.t2, y.e2)}</i>` : "") : "—"}</div>`; }).join("")}</div></div>`; };
  return `<div class="vqh"><b>${all.length} vol${all.length > 1 ? "s" : ""} régulier${all.length > 1 ? "s" : ""} pour « ${E(VQ.trim())} »</b><span class="m">heures prévues : <span style="color:var(--p);font-weight:700">arrivée</span> · <span style="color:#b8740a;font-weight:700">départ</span></span></div>
<div style="display:flex;gap:4px;flex-wrap:wrap;margin:6px 0 8px">${chip("T", "Tout")}${chip("A", "Arrivées")}${chip("D", "Départs")}${chip("R", "Rotations")}</div>
${L.map(card).join("") || `<div class="card m">Aucun vol régulier ne correspond. Essayez un numéro (AT511), une compagnie (Air France) ou une ville (Casablanca, CMN).</div>`}`;
}
document.addEventListener("input", e => { if (e.target.id != "vq") return; VQ = e.target.value; const r = document.getElementById("vqr"), m = document.getElementById("vmain"); if (r) r.innerHTML = vSearchHTML(); if (m) m.hidden = !!VQ.trim(); });
/* aéroports desservis : ville et nom de l'aéroport (fiche détaillée d'un vol) */
const AIRP = { NKC: ["Nouakchott", "Aéroport international de Nouakchott-Oumtounsy"], CMN: ["Casablanca", "Aéroport Mohammed V"], DSS: ["Dakar", "Aéroport international Blaise-Diagne"], TUN: ["Tunis", "Aéroport international de Tunis-Carthage"], BKO: ["Bamako", "Aéroport international Modibo-Keïta (Sénou)"], BJL: ["Banjul", "Aéroport international de Banjul (Yundum)"], IST: ["Istanbul", "Aéroport d'Istanbul"], NDB: ["Nouadhibou", "Aéroport international de Nouadhibou"], LPA: ["Las Palmas de Gran Canaria", "Aéroport de Gran Canaria"], CKY: ["Conakry", "Aéroport international Ahmed-Sékou-Touré (Gbessia)"], ALG: ["Alger", "Aéroport international Houari-Boumédiène"], CDG: ["Paris", "Aéroport Paris-Charles-de-Gaulle"], EMN: ["Néma", "Aéroport de Néma"], TER: ["Terceira (Açores)", "Aéroport de Lajes"], FEZ: ["Fès", "Aéroport Fès-Saïss"], OUZ: ["Zouérate", "Aéroport de Zouérate-Tazadit"], ABJ: ["Abidjan", "Aéroport international Félix-Houphouët-Boigny"], OUA: ["Ouagadougou", "Aéroport international de Ouagadougou"] };
let VWX = {};
function vDetail(k) {
  const z = VWX[k]; if (!z) return; const { x, j } = z;
  const dt = new Date(j + "T00:00:00Z"), cs = (x.route.match(/[A-Z0-9]{3,4}/g) || []);
  const apt = c => { const a = AIRP[c]; return a ? `<div class="c">${E(a[0])} <span class="m" style="font-weight:600">(${E(c)})</span></div><div class="m">${E(a[1])}</div>` : `<div class="c">${E(c)}</div>`; };
  const [na, nd] = x.typ == "R" && x.num.includes(" / ") ? x.num.split(" / ") : [x.num, x.num];
  const tt = (m, e, l) => `<div class="t">${l} <b>${e ? "≈" : ""}${hhm(m % 1440)}</b>${m >= 1440 ? " <span class=\"m\">(lendemain)</span>" : ""}${e ? ` <span class="m">· heure estimée, pas encore dans le Flight Allocation</span>` : ""}</div>`;
  const lA = x.t1 != null ? `<div class="vdl A"><div class="k">▾ Arrivée · vol ${E(vLab(x, na))}</div><div class="m">En provenance de</div>${apt(cs[0])}${tt(x.t1, x.e1, "STA")}</div>` : "";
  const lD = x.t2 != null ? `<div class="vdl D"><div class="k">▴ Départ · vol ${E(vLab(x, nd))}</div><div class="m">À destination de</div>${apt(cs[cs.length - 1])}${tt(x.t2, x.e2, "STD")}</div>` : "";
  const js = new Set(); (VQDAYS || []).slice(1, 8).forEach(D => { if (D.it.some(y => y.typ == x.typ && y.num == x.num)) js.add(D.w); });
  const esc = x.typ == "R" && x.t1 != null && x.t2 != null ? x.t2 - x.t1 : null;
  const d = document.createElement("div"); d.className = "vdx"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
  d.innerHTML = `<div><div class="vdh"><div><div class="m" style="font-weight:700">${E(x.cie)}${x.cargo ? ` · <span class="bd warn">Cargo</span>` : ""}</div><h3>${E(vLab(x))}</h3><div class="m">${JSEML[dt.getUTCDay()]} ${E(j.slice(8, 10) + "/" + j.slice(5, 7) + "/" + j.slice(0, 4))} · ${{ R: "Rotation (arrivée puis départ)", A: "Arrivée", D: "Départ" }[x.typ]}</div></div><button type="button" class="vdc" data-vdc="1" aria-label="Fermer">✕</button></div>
${lA}${esc != null ? `<div class="m" style="text-align:center">Escale à Nouakchott : <b>${Math.floor(esc / 60)} h ${p2(esc % 60)}</b></div>` : ""}${lD}
${x.appareil ? `<div class="m">Appareil habituel : <b>${E(x.appareil)}</b></div>` : ""}${x.obs && x.obs.length ? `<div class="m">${E(x.obs.join(" · "))}</div>` : ""}
<div><div class="m" style="margin-bottom:4px"><b>Jours d'opération</b> (${js.size} / semaine)</div><div class="vdw">${[1, 2, 3, 4, 5, 6, 0].map(w => `<span class="${js.has(w) ? "on" : ""}">${JSEM[w]}</span>`).join("")}</div></div>
<div class="m" style="font-size:12px">Programme indicatif : heures prévues (STA / STD) du Flight Allocation, à confirmer chaque jour auprès de l'exploitation.</div></div>`;
  document.body.appendChild(d); d.querySelector(".vdc").focus();
}
document.addEventListener("click", e => {
  const c = e.target.closest(".vdx"); if (c && (e.target == c || e.target.closest("[data-vdc]"))) { c.remove(); return; }
  const v = e.target.closest("[data-vx]"); if (v) { e.stopPropagation(); vDetail(v.dataset.vx); }
}, true);
document.addEventListener("keydown", e => { if (e.key == "Escape") document.querySelectorAll(".vdx").forEach(n => n.remove()); else if ((e.key == "Enter" || e.key == " ") && e.target.dataset && e.target.dataset.vx) { e.preventDefault(); vDetail(e.target.dataset.vx); } });
/* semaine par compagnie : une ligne par compagnie, une colonne par jour (lundi → dimanche), numéros et heures prévues dans chaque case */
function vWeekHTML(days, f, mode, rot2) {
  const ord = [1, 2, 3, 4, 5, 6, 0], C = {}, DW = {}, sem = days.slice(1, 8), tw = sem[0].w; VWX = {};
  sem.forEach(D => { DW[D.w] = D; D.it.filter(f).forEach(x => { const c = x.pfx || x.cie; ((C[c] = C[c] || {})[D.w] = C[c][D.w] || []).push(x); }); });
  const cos = Object.keys(C).sort((a, b) => a.localeCompare(b, "fr"));
  if (!cos.length) return `<div class="card m">Aucun vol régulier pour ce filtre.</div>`;
  /* AH4014 / AH4015 → AH4014/15 (notation courante des rotations) */
  const sn = n => { const [a, b] = n.split(" / "); if (!b) return a; let c = 0; while (c < a.length && a[c] == b[c]) c++; return c < 2 ? a + "/" + b : a + "/" + b.slice(Math.max(2, Math.min(c, b.length - 2))); };
  const h = (m, e) => `${e ? "≈" : ""}${hhm(m % 1440)}${m >= 1440 ? "<sup>+1</sup>" : ""}`;
  /* une information par ligne : compagnie cargo, numéro, arrivée, départ — rien ne déborde de la colonne */
  const it = (x, pf, j) => { const k = j + "|" + x.typ + "|" + x.num; VWX[k] = { x, j }; return `<div class="vwi ${x.typ}" data-vx="${E(k)}" role="button" tabindex="0" title="Détails du vol">${pf ? `<i>${E(x.pfx || x.cie)}</i>` : ""}<b>${E(sn(x.num))}</b>${x.t1 != null ? `<span class="a">${x.t2 != null ? "▾ " : ""}${h(x.t1, x.e1)}</span>` : ""}${x.t2 != null ? `<span class="d">${x.t1 != null ? "▴ " : ""}${h(x.t2, x.e2)}</span>` : ""}</div>`; };
  const mv = L => L.reduce((s, x) => s + (x.typ == "R" && rot2 ? 2 : 1), 0), byT = (a, b) => (a.t1 ?? a.t2) - (b.t1 ?? b.t2);
  const leg = `<div class="m" style="font-size:12px">Heures prévues : <span style="color:var(--p);font-weight:700">▾ arrivée</span> · <span style="color:#b8740a;font-weight:700">▴ départ</span> · « ≈ » estimée · <sup>+1</sup> lendemain · barre violette = rotation${rot2 ? "" : " (comptée comme un seul vol)"}. Touchez un vol pour le détail (provenance, destination, aéroports). Faites glisser le tableau horizontalement sur téléphone.</div>`;
  if (mode == "semj") {
    /* sans colonne compagnie : chaque jour en ordre chronologique */
    return `<div class="card vwj"><div>${ord.map(w => { const L = sem.find(D => D.w == w).it.filter(f).sort(byT); return `<section class="${w == tw ? "td" : ""}"><h4>${JSEM[w]}<small>${DW[w].j.slice(8, 10)}/${DW[w].j.slice(5, 7)} · ${mv(L)} vol${mv(L) > 1 ? "s" : ""}</small></h4>${L.map(x => it(x, true, DW[w].j)).join("")}</section>`; }).join("")}</div></div>${leg}`;
  }
  return `<div class="card vwt"><table><thead><tr><th>Compagnie</th>${ord.map(w => `<th class="${w == tw ? "td" : ""}">${JSEM[w]}<small>${DW[w] ? DW[w].j.slice(8, 10) + "/" + DW[w].j.slice(5, 7) : ""}</small></th>`).join("")}</tr></thead><tbody>${cos.map(c => `<tr><td><b>${E(c)}</b><small>${mv(Object.values(C[c]).flat())} vols / sem.</small></td>${ord.map(w => `<td class="${w == tw ? "td" : ""}">${(C[c][w] || []).sort(byT).map(x => it(x, false, DW[w].j)).join("")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
${leg}`;
}
const PERL = ["Nuit · 00h–06h", "Matin · 06h–12h", "Après-midi · 12h–18h", "Soir · 18h–24h"];
const VTRL = [["heure", "Heure"], ["compagnie", "Compagnie"], ["creneau", "Créneau horaire"], ["type", "Type (rotation, arrivée, départ)"], ["cargo", "Passagers / cargo"]];
const hhm = m => p2(Math.floor(m / 60) % 24) + ":" + p2(m % 60);
const vMed = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor((s.length - 1) / 2)]; };
const vMode = a => { const c = {}; a.forEach(x => c[x] = (c[x] || 0) + 1); return Object.keys(c).sort((x, y) => c[y] - c[x])[0] || null; };
const VGRP = {
  compagnie: x => [x.cie, x.cie],
  creneau: x => { if (x.ck != null) return [x.ck, x.cl]; const p = Math.min(3, Math.floor(x.md / 360)); return [p, PERL[p]]; },
  type: x => [{ R: 0, A: 1, D: 2 }[x.typ], { R: "Rotations", A: "Arrivées", D: "Départs" }[x.typ]],
  cargo: x => [x.cargo ? 1 : 0, x.cargo ? "Cargo" : "Passagers"]
};
function vGroup(items, mode) {
  const s = [...items].sort((a, b) => a.k0 - b.k0), f = VGRP[mode];
  if (!f) return [[null, s]];
  const G = new Map(); s.forEach(x => { const [o, l] = f(x); if (!G.has(o)) G.set(o, [l, []]); G.get(o)[1].push(x); });
  return [...G.entries()].sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0).map(([, v]) => v);
}
const vTriSel = (w, cur) => `<label class="m" style="display:flex;align-items:center;gap:6px;white-space:nowrap">Trier par <select data-vtri="${w}" style="width:auto;padding:6px 8px">${VTRL.map(([k, l]) => `<option value="${k}" ${cur == k ? "selected" : ""}>${l}</option>`).join("")}</select></label>`;
const vspCard = n => `<button type="button" class="vspc" data-a="virr"><span>✈️ Vols spéciaux</span><b>${n == null ? "›" : n}</b><small>privés · MSS · occasionnels</small></button>`;
const vregBtn = () => VREGON.get() == "1" ? `<button type="button" class="vregb" data-a="vreg"><span>📅</span><span><b>Vols réguliers</b><small>Programme indicatif des 7 prochains jours · à confirmer chaque jour</small></span><span>›</span></button>` : "";

async function vregData() {
  if (VRD && Date.now() - VRD.t < 6e5) return VRD;
  /* programme de référence recalculé chaque lundi 00h : 3 semaines d'observations avant ce lundi */
  const s0 = new Date(); s0.setUTCHours(0, 0, 0, 0);
  const lun = new Date(s0.getTime() - ((s0.getUTCDay() + 6) % 7) * 864e5), since = new Date(lun.getTime() - 21 * 864e5);
  const [{ data, error }, { data: AL0 }] = await Promise.all([
    sb.from("vols").select("numero,compagnie,immat,type_appareil,sens,provenance_destination,heure_prevue").eq("source", "fr24").gte("heure_prevue", since.toISOString()).lt("heure_prevue", lun.toISOString()).order("heure_prevue").limit(5000),
    sb.from("allocation_vol").select("jour,sens,numero,numero_brut,heure_prevue").order("jour", { ascending: false }).limit(5000)]);
  if (error) throw error;
  /* heures prévues (STA / STD) issues des Flight Allocation importés : la plus récente l'emporte */
  const SCH = {};
  (AL0 || []).forEach(x => { const m = String(x.heure_prevue || "").match(/(\d{1,2})[:h](\d{2})/); if (!m) return; const k = vAlias(x.numero_brut || x.numero) + "|" + x.sens, w = new Date(x.jour + "T00:00:00Z").getUTCDay(); (SCH[k] = SCH[k] || []).push({ jour: x.jour, w, m: +m[1] * 60 + +m[2] }); });
  const O = (data || []).map(v => { const d = new Date(v.heure_prevue), n = vAlias(v.numero); return { ...v, n, d, j: ymd(d), w: d.getUTCDay(), m: d.getUTCHours() * 60 + d.getUTCMinutes(), cat: vCat(v), k: n + "|" + v.sens }; });
  /* écart habituel entre l'heure prévue (Flight Allocation) et l'heure Flightradar24 du même vol le même jour : atterrissage − STA, décollage − STD */
  const DLT = { A: [], D: [] }, DLC = {};
  Object.entries(SCH).forEach(([k, L]) => L.forEach(x => { const o = O.find(y => y.k == k && y.j == x.jour); if (o) { let dd = o.m - x.m; if (dd > 720) dd -= 1440; if (dd < -720) dd += 1440; if (Math.abs(dd) <= 120) { DLT[o.sens].push(dd); (DLC[o.n.slice(0, 2) + o.sens] = DLC[o.n.slice(0, 2) + o.sens] || []).push(dd); } } }));
  /* écart propre à la compagnie s'il est connu (2 vols ou plus), sinon écart général */
  const dlt = (sn, n) => (DLC[n.slice(0, 2) + sn] || []).length >= 2 ? vMed(DLC[n.slice(0, 2) + sn]) : DLT[sn].length >= 3 ? vMed(DLT[sn]) : (sn == "A" ? 15 : 30), r5 = m => ((Math.round(m / 5) * 5) % 1440 + 1440) % 1440;
  /* heure prévue : Flight Allocation du même jour de semaine (le plus récent), sinon d'un autre jour s'il reste proche (± 90 min) ; à défaut, estimation = médiane des 3 semaines corrigée de l'écart habituel */
  const sched = g => { const L = SCH[g.k] || [], est = r5(g.med - dlt(g.sens, g.n)), dm = x => Math.min(Math.abs(x.m - est), 1440 - Math.abs(x.m - est)), x = L.find(y => y.w == g.w) || L.find(y => dm(y) <= 90); return x ? { m: x.m, src: "sta", jour: x.jour } : { m: est, src: "est" }; };
  /* jambes (numéro + sens) par jour de semaine */
  const LG = {};
  O.filter(o => o.cat == "com").forEach(o => { const id = o.w + "|" + o.k, g = LG[id] = LG[id] || { id, w: o.w, k: o.k, n: o.n, sens: o.sens, occ: [] }; g.occ.push(o); });
  Object.values(LG).forEach(g => { const ms = g.occ.map(o => o.m); g.nd = new Set(g.occ.map(o => o.j)).size; g.med = vMed(ms); g.min = Math.min(...ms); g.max = Math.max(...ms); g.pd = vMode(g.occ.map(o => o.provenance_destination).filter(Boolean)); g.cie = vCie(g.occ[0]); g.cargo = g.occ.some(vCargo); g.mai = g.occ.some(vMAI); g.typ = vMode(g.occ.map(o => o.type_appareil).filter(Boolean)); });
  /* même avion : escale (< 4 h) ou night-stop (4 à 16 h) ; les vols Mauritania Airlines restent individuels */
  const PD = {}, PG = {}, NS = {};
  O.forEach(a => {
    if (a.cat != "com" || a.sens != "A" || !a.immat || vMAI(a)) return;
    const d = O.find(x => x.sens == "D" && x.immat == a.immat && x.d > a.d && x.d - a.d < 16 * H);
    if (!d || d.cat != "com" || vMAI(d)) return;
    const off = d.j != a.j ? 1 : 0;
    if (d.d - a.d < 4 * H) { const pk = a.k + ">" + d.k, id = a.w + "|" + off + "|" + pk; const q = PD[id] = PD[id] || { w: a.w, a: a.k, d: d.k, off, c: 0, g: [] }; q.c++; q.g.push(Math.round((d.d - a.d) / 6e4)); PG[pk] = (PG[pk] || 0) + 1; }
    else { const id = a.w + "|" + a.k; NS[id] = NS[id] || {}; const z = NS[id][d.k] = NS[id][d.k] || { n: d.n, off, c: 0, m: [] }; z.c++; z.m.push(d.m); }
  });
  /* rotations : toutes les paires candidates, puis attribution des plus solides d'abord */
  const used = new Set(), ROT = {}, CAND = [];
  Object.values(LG).filter(g => g.sens == "A" && !g.mai).forEach(a => {
    const w = a.w;
    Object.values(PD).filter(p => p.w == w && p.a == a.k).forEach(p => {
      const dl = LG[((w + p.off) % 7) + "|" + p.d]; if (!dl) return;
      /* nuits où les deux vols ont été relevés : le même avion doit les avoir assurés au moins une fois sur deux */
      const dj = new Set(dl.occ.map(o => o.j)), co = new Set(a.occ.map(o => o.j).filter(j => dj.has(ymd(Date.parse(j) + p.off * 864e5)))).size;
      if (p.c * 2 >= co && (a.nd >= 2 || dl.nd >= 2)) CAND.push({ a, dl, off: p.off, g: vMed(p.g), sc: p.c * 10 + Math.min(a.nd, dl.nd) });
    });
    Object.entries(PG).filter(([pk, c]) => c >= 3 && pk.startsWith(a.k + ">")).forEach(([pk]) => {
      const dk = pk.split(">")[1];
      for (const off of [0, 1]) { const dl = LG[((w + off) % 7) + "|" + dk]; if (dl && (off ? dl.med < a.med : dl.med > a.med) && (a.nd >= 2 || dl.nd >= 2)) CAND.push({ a, dl, off, g: null, sc: Math.min(a.nd, dl.nd) }); }
    });
  });
  /* rotations confirmées (AH4014 → AH4015…) : toujours regroupées, même si le départ n'a pas été relevé */
  const FRT = new Set();
  Object.values(LG).filter(g => g.sens == "A" && g.nd >= 2 && vRet(g.n)).forEach(a => {
    const rn = vRet(a.n), rk = rn + "|D", gs = [];
    a.occ.forEach(o => { const d = O.find(x => x.n == rn && x.sens == "D" && x.d > o.d && x.d - o.d < 16 * H); if (d) gs.push(Math.round((d.d - o.d) / 6e4)); });
    const gap = gs.length ? vMed(gs) : 60;
    let dl = [[a.w, 0], [(a.w + 1) % 7, 1]].map(([w, off]) => ({ g: LG[w + "|" + rk], off })).find(z => { if (!z.g || used.has(z.g.id)) return false; const dm = z.g.med + z.off * 1440 - a.med; return dm > 0 && dm <= 360; });
    /* le départ est calé sur l'arrivée (STA + escale habituelle) : son Flight Allocation est cherché à cette date */
    const m = a.med + gap, off = m >= 1440 ? 1 : 0, f = dl && dl.g;
    dl = { off, g: { id: f ? f.id : "F|" + a.w + "|" + rk, w: (a.w + off) % 7, k: rk, n: rn, sens: "D", occ: f ? f.occ : [], nd: f ? f.nd : 0, med: m % 1440, min: m % 1440, max: m % 1440, pd: (f && f.pd) || a.pd, cie: a.cie, cargo: a.cargo, mai: false, typ: (f && f.typ) || a.typ } };
    used.add(a.id); used.add(dl.g.id); FRT.add(rn); (ROT[a.w] = ROT[a.w] || []).push({ a, d: dl.g, off: dl.off, g: gap });
  });
  CAND.sort((x, y) => y.sc - x.sc).forEach(({ a, dl, off, g }) => {
    if (used.has(a.id) || used.has(dl.id)) return;
    used.add(a.id); used.add(dl.id); (ROT[a.w] = ROT[a.w] || []).push({ a, d: dl, off, g });
  });
  const obsT = (g, l) => g.occ.filter(o => Math.abs(o.m - g.med) > 45).length >= (g.nd >= 3 ? 2 : 1) ? `${l} variable (${hhm(g.min)} à ${hhm(g.max)})` : "";
  const vu = g => g.nd < 3 ? `vu ${g.nd} semaine${g.nd > 1 ? "s" : ""} sur 3` : "";
  const SIX = {};
  const d0 = new Date(s0.getTime() - 864e5);
  const days = [...Array(9)].map((_, i) => { const d = new Date(d0.getTime() + i * 864e5); return { d, j: ymd(d), w: d.getUTCDay(), it: [] }; });
  days.forEach(D => {
    (ROT[D.w] || []).forEach(({ a, d, off, g }) => {
      const sa = sched(a), sd = sched(d), t1 = sa.m;
      let t2 = sd.m; while (t2 <= t1) t2 += 1440;
      /* STD estimée incohérente avec l'escale habituelle du même avion : on retient STA + durée d'escale observée */
      if (t2 - t1 > 6 * 60 || (sd.src == "est" && g && Math.abs(t2 - t1 - g) > 90)) t2 = t1 + Math.round((g || 75) / 5) * 5;
      const obs = [sa.src == "est" || sd.src == "est" ? `${sa.src == "est" && sd.src == "est" ? "STA et STD estimées" : sa.src == "est" ? "STA estimée" : "STD estimée"} : pas encore de Flight Allocation pour ce vol` : ""];
      D.it.push({ typ: "R", t1, t2, e1: sa.src == "est", e2: sd.src == "est", sens2: "R", md: t1, k0: t1, num: a.n == d.n ? a.n : a.n + " / " + d.n, pfx: a.cargo || d.cargo ? vCpx(a.occ[0] || d.occ[0] || { numero: a.n }) : "", cie: a.cie, route: `${ap(a.pd)} → NKC → ${ap(d.pd)}`, cargo: a.cargo || d.cargo, appareil: a.typ || d.typ, obs: obs.filter(Boolean) });
    });
    Object.values(LG).filter(g => g.w == D.w && !used.has(g.id) && g.nd >= 2 && !(g.sens == "D" && FRT.has(g.n))).forEach(g => {
      const sg = sched(g), obs = [sg.src == "est" ? `${g.sens == "A" ? "STA" : "STD"} estimée : pas encore de Flight Allocation pour ce vol` : ""];
      if (g.sens == "A" && !g.mai && Object.entries(PG).some(([pk, c]) => c >= 3 && pk.startsWith(g.k + ">"))) obs.push("départ du même avion non relevé ce jour (rotation habituelle)");
      if (g.sens == "A") { const ns = Object.values(NS[g.id] || {}).sort((x, y) => y.c - x.c)[0]; if (ns && ns.c >= 2) obs.push(`même avion repart en ${ns.n}${ns.off ? " le lendemain (night-stop)" : ""}`); }
      D.it.push({ typ: g.sens, t1: g.sens == "A" ? sg.m : null, t2: g.sens == "D" ? sg.m : null, e1: g.sens == "A" && sg.src == "est", e2: g.sens == "D" && sg.src == "est", md: sg.m, k0: sg.m, num: g.n, pfx: g.cargo ? vCpx(g.occ[0]) : "", cie: g.cie, route: g.sens == "A" ? ap(g.pd) + " → NKC" : "NKC → " + ap(g.pd), cargo: g.cargo, appareil: g.typ, obs: obs.filter(Boolean) });
    });
    D.mv = D.it.reduce((s, x) => s + (x.typ == "R" ? 2 : 1), 0);
    D.it.forEach(x => { const [na, nd] = x.typ == "R" ? (x.num.includes(" / ") ? x.num.split(" / ") : [x.num, x.num]) : [x.num, x.num];
      if (x.t1 != null) SIX[D.w + "|" + na + "|A"] = (x.e1 ? "≈" : "") + hhm(x.t1);
      if (x.t2 != null) SIX[((D.w + (x.t2 >= 1440 ? 1 : 0)) % 7) + "|" + nd + "|D"] = (x.e2 ? "≈" : "") + hhm(x.t2); });
  });
  /* vols spéciaux : privés, navettes, affrètements, et vols commerciaux vus une seule fois */
  const IR = O.filter(o => o.cat != "com" || (!used.has(o.w + "|" + o.k) && (LG[o.w + "|" + o.k] || {}).nd < 2 && !(o.sens == "D" && FRT.has(o.n)))).map(o => ({ ...o, cat: o.cat == "com" ? "occ" : o.cat })).sort((x, y) => y.d - x.d);
  const regN = new Set(Object.values(LG).filter(g => g.nd >= 2 || used.has(g.id)).map(g => g.n).concat([...FRT])), regP = new Set([...regN].map(n => n.slice(0, 2)));
  return VRD = { t: Date.now(), since, s0, d0, lun, days, IR, n: O.length, regN, regP, SIX, nsta: Object.keys(SCH).length };
}

async function vregView() {
  const back = `<button class="btn" data-a="vprog">← Programme du shift</button>`;
  let R; try { R = await vregData(); } catch (x) { return head("Vols réguliers", "", back) + `<div class="card m">Chargement impossible : ${E(x.message || x)}</div>`; }
  /* suivi Flightradar24 : ETA en vol, atterrissage, décollage, ETD recalculée si l'avion de la rotation arrive en retard */
  const { data: LV } = await sb.from("vols").select("numero,sens,heure_prevue,heure_estimee,heure_reelle,phase,decolle_le,statut").gte("heure_prevue", new Date(R.d0.getTime() - 8 * H).toISOString()).lt("heure_prevue", new Date(R.s0.getTime() + 3 * 864e5).toISOString());
  const LVN = {}; (LV || []).forEach(v => { v.sc = (v.phase ? 2 : 0) + (v.heure_reelle ? 2 : 0) + (v.heure_estimee ? 1 : 0); (LVN[vAlias(v.numero) + "|" + v.sens] = LVN[vAlias(v.numero) + "|" + v.sens] || []).push(v); });
  VQDAYS = R.days; const AT = a => new Date(R.d0.getTime() + a * 6e4), tmax = Date.now() + 36 * H;
  const live = x => {
    if (AT(x.a0) > tmax) return "";
    const [na, nd] = x.typ == "R" && x.num.includes(" / ") ? x.num.split(" / ") : [x.num, x.num], out = [];
    const pick = (n, sn, a) => { const T0 = AT(a).getTime(); return (LVN[n + "|" + sn] || []).filter(v => Math.abs(new Date(v.heure_reelle || v.heure_estimee || v.heure_prevue) - T0) < 8 * H).sort((p, q) => q.sc - p.sc)[0]; };
    let arr = null;
    if (x.t1 != null) { const v = pick(na, "A", x.a0); if (v) { if (v.statut == "annule") out.push(["bad", "Arrivée annulée"]); else if (v.phase == "atterri" || (v.heure_reelle && v.phase != "live")) { out.push(["ok", "Atterri" + (v.heure_reelle ? " " + hh(v.heure_reelle) : "")]); if (v.heure_reelle) arr = new Date(v.heure_reelle); } else if (v.phase == "live") { out.push([v.heure_estimee && new Date(v.heure_estimee) - AT(x.a0) > 15 * 6e4 ? "warn" : "info", "En vol" + (v.heure_estimee ? " · ETA " + hh(v.heure_estimee) : "")]); if (v.heure_estimee) arr = new Date(v.heure_estimee); } } }
    if (x.t2 != null) { const v = pick(nd, "D", x.a1); if (v && v.statut == "annule") out.push(["bad", "Départ annulé"]); else if (v && v.phase == "parti") out.push(["ok", "Parti " + hh(v.heure_reelle || v.decolle_le || v.heure_prevue)]); else if (x.typ == "R" && arr) { const std = AT(x.a1).getTime(), etd = Math.max(std, arr.getTime() + 45 * 6e4); if (etd > std + 5 * 6e4) out.push(["warn", "ETD ≈ " + hh(etd) + " (arrivée tardive)"]); } }
    return out.length ? `<div class="vlv">${out.map(([c, t]) => `<span class="bd ${c}">${E(t)}</span>`).join(" ")}</div>` : "";
  };
  /* tous les vols de la période, en minutes depuis R.d0 (veille à 00h) */
  const ALL = R.days.flatMap((D, j) => D.it.map(x => { const a0 = j * 1440 + (x.t1 ?? x.t2), a1 = j * 1440 + (x.t2 ?? x.t1); return { ...x, a0, a1, k0: a0, md: a0 % 1440 }; }));
  const nowA = Math.floor((Date.now() - R.d0.getTime()) / 6e4), cur = Math.floor((nowA - 480) / 1440); /* index du jour du shift en cours */
  const sd = cur + VRJ, W = { shift: [sd * 1440 + 480, sd * 1440 + 1920, "Shift 08h → 08h"], jour: [sd * 1440, sd * 1440 + 1440, "Journée 00h → 24h"], h48: [sd * 1440 + 480, sd * 1440 + 3360, "48 h (2 shifts)"], passes: [cur * 1440 + 480, nowA, "Vols passés du shift en cours"] }[VRW] || [sd * 1440 + 480, sd * 1440 + 1920, "Shift 08h → 08h"];
  const inW = (x, w0, w1) => x.a0 < w1 && x.a1 >= w0 && (VRW != "passes" || x.a1 < nowA);
  const dayLab = a => { const d = AT(a); return `${JSEM[d.getUTCDay()]} ${dmy(d)}`; };
  const WI = ALL.filter(x => inW(x, W[0], W[1])).map(x => { const k = Math.floor(x.a0 / 360); return { ...x, ck: k, cl: PERL[k % 4] + (W[1] - W[0] > 1440 || VRW == "shift" ? " · " + dayLab(x.a0) : "") }; });
  const its = WI.filter(x => VRF == "T" || (VRF == "C" ? x.cargo : x.typ == VRF)); VRLAST = { lab: W[2], d: AT(W[0]), its };
  const mvC = L => L.reduce((s, x) => s + (x.typ == "R" ? 2 : 1), 0);
  const nR = WI.filter(x => x.typ == "R").length, nA = WI.filter(x => x.t1 != null).length, nD = WI.filter(x => x.t2 != null).length;
  let nx = "";
  if (nowA >= W[0] && nowA < W[1] + 1440) { const ev = []; WI.forEach(x => { if (x.t1 != null) ev.push([x.a0, vLab(x, x.num.split(" / ")[0]), "arrivée"]); if (x.t2 != null) ev.push([x.a1, vLab(x, x.num.split(" / ").pop()), "départ"]); }); const n = ev.filter(e => e[0] >= nowA).sort((a, b) => a[0] - b[0])[0]; if (n) { const dm = n[0] - nowA; nx = `<div class="vnx"><i></i>Prochain : <b>${E(n[1])}</b> ${n[2]} à <b>${hhm(n[0] % 1440)}</b>, dans ${dm < 60 ? dm + " min" : Math.floor(dm / 60) + " h " + p2(dm % 60)}</div>`; } }
  const tm = (a, e, cl) => `<span class="${cl}">${e ? "≈" : ""}${hhm(a % 1440)}${Math.floor(a / 1440) > Math.floor(W[0] / 1440) ? "<sup>+1</sup>" : ""}</span>`;
  const row = x => `<div class="vrr ${x.typ}${x.a1 < nowA ? " past" : ""}"><i></i><div class="vrt">${x.t1 != null ? tm(x.a0, x.e1, "a") : ""}${x.t2 != null ? tm(x.a1, x.e2, "d") : ""}</div><div class="vrv"><b>${E(vLab(x))}</b>${x.cargo ? ` <span class="bd warn">Cargo</span>` : ""}<div class="m">${x.pfx ? "" : E(x.cie) + " · "}${E(x.route)}${x.appareil ? " · " + E(x.appareil) : ""}</div>${x.obs.length ? `<div class="vro">${E(x.obs.join(" · "))}</div>` : ""}${live(x)}</div><span class="vrb">${{ R: "Rot", A: "Arr", D: "Dép" }[x.typ]}</span></div>`;
  const list = vGroup(its, VTRR.get()).map(([l, xs]) => `${l ? `<div class="vrg"><span>${E(l)}</span><span>${mvC(xs)} vols</span></div>` : ""}<div class="card vrl">${xs.map(row).join("")}</div>`).join("") || `<div class="card m">Aucun vol régulier sur cette période.</div>`;
  const chip = (k, l) => `<button type="button" class="btn${VRF == k ? " p" : ""}" data-a="vrf" data-k="${k}" style="padding:6px 10px;min-height:0">${l}</button>`;
  const wb = (k, l) => `<button type="button" class="btn${VRW == k ? " p" : ""}" data-a="vrw" data-k="${k}" style="padding:6px 10px;min-height:0">${l}</button>`;
  const strip = [...Array(7)].map((_, i) => { const j = cur + i, w0 = j * 1440 + 480, n = mvC(ALL.filter(x => inW(x, w0, w0 + 1440))), d = AT(j * 1440); return `<button type="button" class="vrd${i == VRJ && VRW != "passes" && !/^sem/.test(VRW) ? " on" : ""}" data-a="vrj" data-i="${i}"><span>${i == 0 ? "Shift" : JSEM[d.getUTCDay()]}</span><b>${n}</b><small>${dmy(d)}</small></button>`; }).join("");
  return head("Vols réguliers", `Semaine du ${dmy(R.lun)} · actualisée chaque lundi · STA/STD du Flight Allocation`, vspCard(VSP ? VSP.L.length : null))
    + `<div style="display:flex;gap:6px;flex-wrap:wrap">${back}</div>`
    + `<div class="card vrn"><b>⚠️ Programme indicatif : vols réguliers uniquement.</b> Heures prévues (STA / STD) du dernier Flight Allocation importé ; « ≈ » = heure prévue estimée, faute de Flight Allocation pour ce vol. Le suivi Flightradar24 (en vol, ETA, atterri, parti, ETD recalculée) s’affiche sous chaque vol. Des changements peuvent avoir lieu : <b>confirmez chaque jour</b> avec le programme du shift.</div>`
    + `<div class="vqs"><input id="vq" type="search" enterkeyhint="search" autocomplete="off" placeholder="Rechercher un vol : numéro, compagnie, destination…" value="${E(VQ)}"></div><div id="vqr">${vSearchHTML()}</div><div id="vmain" class="vmain"${VQ.trim() ? " hidden" : ""}><div class="vrs">${strip}</div>`
    + `<div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center">${wb("shift", "Shift 08h → 08h")}${wb("sem", "Semaine par compagnie")}${wb("semj", "Semaine")}${VRWM || VRW != "shift" ? wb("jour", "Journée 00h–24h") + wb("h48", "48 h") + wb("passes", "Vols passés") : `<button type="button" class="btn" data-a="vrwm" style="padding:6px 10px;min-height:0">Voir plus ▾</button>`}</div>`
    + `${/^sem/.test(VRW) ? "" : `<div class="card"><div class="row" style="align-items:baseline"><div><b style="font-size:22px">${mvC(WI)} vols</b> <span class="m">${E(W[2])}${VRW == "passes" ? "" : " · " + dayLab(W[0])}</span></div><div class="vrk"><span class="R">${nR} rotations</span><span class="A">${nA} arrivées</span><span class="D">${nD} départs</span></div></div>${nx}${vTimeline(WI, W[0], Math.max(W[1], W[0] + 60), nowA)}</div>`}`
    + `<div class="row" style="flex-wrap:wrap;gap:8px"><div style="display:flex;gap:4px;flex-wrap:wrap">${chip("T", "Tout")}${chip("R", "Rotations")}${chip("A", "Arrivées")}${chip("D", "Départs")}${chip("C", "Cargo")}</div>${/^sem/.test(VRW) ? "" : `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${vTriSel("r", VTRR.get())}<button type="button" class="btn" data-a="vrcopy" style="padding:6px 10px;min-height:0">📋 Copier</button></div>`}</div>`
    + (/^sem/.test(VRW) ? vWeekHTML(R.days, x => VRF == "T" || (VRF == "C" ? x.cargo : x.typ == VRF), VRW, true) : list) + `</div>`;
}

function vTimeline(L, w0, w1, nowA) {
  const span = w1 - w0, P = a => (Math.max(0, Math.min(span, a - w0)) / span * 100).toFixed(2) + "%";
  let g = "";
  const step = span > 1440 ? 360 : 180;
  for (let a = Math.ceil(w0 / step) * step; a < w1; a += step) if (a > w0) g += `<i class="vgl${a % 360 ? "" : " g6"}" style="left:${P(a)}"></i>`;
  L.forEach(x => { const tip = E(`${vLab(x)} · ${[x.t1 != null ? x.a0 : null, x.t2 != null ? x.a1 : null].filter(v => v != null).map(v => hhm(v % 1440)).join(" → ")}`); g += x.typ == "R" ? `<b class="vmk vmR" style="left:${P(x.a0)};width:calc(${P(x.a1)} - ${P(x.a0)})" title="${tip}"></b>` : `<b class="vmk vm${x.typ}" style="left:${P(x.a0)}" title="${tip}"></b>`; });
  if (nowA >= w0 && nowA <= w1) g += `<i class="vnw" style="left:${P(nowA)}"></i>`;
  const labs = []; for (let a = w0; a <= w1; a += span > 1440 ? 720 : 360) labs.push(`<span style="left:${P(a)}">${p2(Math.floor(a % 1440 / 60))}h</span>`);
  return `<div class="vtl"><div class="vtb">${g}</div><div class="vtx">${labs.join("")}</div></div>`;
}

async function virrView() {
  let R; try { R = await vregData(); } catch (x) { return head("Vols spéciaux", "", `<button class="btn" data-a="vprog">← Programme du shift</button>`) + `<div class="card m">Chargement impossible : ${E(x.message || x)}</div>`; }
  const cnt = k => R.IR.filter(o => o.cat == k).length, L = R.IR.filter(o => VRI == "T" || (VRI == "C" ? vCargo(o) : o.cat == VRI));
  const chip = (k, l) => `<button type="button" class="btn${VRI == k ? " p" : ""}" data-a="vri" data-k="${k}" style="padding:6px 10px;min-height:0">${l}</button>`;
  const catOf = v => { const c = vCat(v); return c == "com" ? "occ" : c; }, tv = v => new Date(v.heure_estimee || v.heure_reelle || v.heure_prevue);
  const SH = VSP && VSP.L.length ? `<div class="vrg"><span>Shift du ${dmy(VSP.d)} 08h → ${dmy(VSP.f)} 08h</span><span>${VSP.L.length} vol${VSP.L.length > 1 ? "s" : ""}</span></div><div class="card vrl">${VSP.L.map(v => `<div class="vrr ${v.sens}"><i></i><div class="vrt"><span class="${v.sens == "A" ? "a" : "d"}">${hm(tv(v)).replace("h", ":")}</span></div><div class="vrv"><b>${E(vAlias(v.numero))}</b>${vCie(v) != "—" ? ` <span class="m">${E(vCie(v))}</span>` : ""}<div class="m">${v.sens == "A" ? "Arrivée · " + ap(v.provenance_destination) + " → NKC" : "Départ · NKC → " + ap(v.provenance_destination)}${v.immat ? " · " + E(v.immat) : ""}</div></div><span class="bd ${catOf(v) == "occ" ? "info" : "warn"}" style="font-size:10px">${VCAT[catOf(v)]}</span></div>`).join("")}</div><div class="vrg" style="margin-top:8px"><span>Historique des 3 semaines</span><span></span></div>` : "";
  return head("Vols spéciaux", `Vols privés, d’État, navettes MSS, affrètements et vols occasionnels · historique du ${dmy(R.since)} au ${dmy(R.lun.getTime() - 864e5)}`, `<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn" data-a="vprog">← Programme du shift</button><button class="btn" data-a="vreg">Vols réguliers</button></div>`)
    + `<div class="card vrn">Ces vols sont retirés du programme du shift et des vols réguliers, et ne comptent pas dans les chevauchements : vols privés, d’État ou d’affaires, navettes MSS, vols sous indicatif technique, et vols commerciaux occasionnels. Ils restent consultables ici.</div>` + SH
    + `<div style="display:flex;gap:4px;flex-wrap:wrap">${chip("T", `Tout (${R.IR.length})`)}${Object.entries(VCAT).map(([k, l]) => chip(k, `${l} (${cnt(k)})`)).join("")}${chip("C", "Cargo")}</div>`
    + (L.length ? Object.entries(L.reduce((G, o) => ((G[o.j] = G[o.j] || []).push(o), G), {})).map(([j, xs]) => `<div class="vrg"><span>${JSEML[xs[0].w]} ${dmy(xs[0].d)}</span><span>${xs.length} vol${xs.length > 1 ? "s" : ""}</span></div><div class="card vrl">${xs.sort((a, b) => a.m - b.m).map(o => `<div class="vrr ${o.sens}"><i></i><div class="vrt"><span class="${o.sens == "A" ? "a" : "d"}">${hhm(o.m)}</span></div><div class="vrv"><b>${E(o.n)}</b>${vCie(o) != "—" ? ` <span class="m">${E(vCie(o))}</span>` : ""}<div class="m">${o.sens == "A" ? "Arrivée · " + ap(o.provenance_destination) + " → NKC" : "Départ · NKC → " + ap(o.provenance_destination)}${o.type_appareil || o.immat ? " · " + E([o.type_appareil, o.immat].filter(Boolean).join(" ")) : ""}</div></div><span class="bd ${o.cat == "occ" ? "info" : "warn"}" style="font-size:10px">${VCAT[o.cat]}${vCargo(o) ? " · cargo" : ""}</span></div>`).join("")}</div>`).join("") : `<div class="card m">Aucun vol.</div>`);
}
document.addEventListener("change", e => { const w = e.target.dataset?.vtri; if (!w) return; (w == "r" ? VTRR : VTRI).set(e.target.value); draw(); });

V.vols = async () => {
  if (VM == "reg") return vregView();
  if (VM == "irr") return virrView();
  const d = new Date(shiftStart().getTime() + VD * 24 * H), f = new Date(d.getTime() + 24 * H);
  const [{ data: vs }, { data: ov }] = await Promise.all([
    sb.from("vols").select("*").gte("heure_prevue", new Date(d.getTime() - 12 * H).toISOString()).lt("heure_prevue", new Date(f.getTime() + 12 * H).toISOString()),
    sb.rpc("analyser_chevauchements", { p_debut: d.toISOString(), p_fin: f.toISOString() })]);
  const t = v => new Date(v.heure_estimee || v.heure_reelle || v.heure_prevue);
  let L = (vs || []).filter(v => t(v) >= d && t(v) < f);
  const real = new Set(L.filter(v => v.source != "prevision").map(v => v.numero + v.sens + ymd(t(v))));
  L = L.filter(v => v.source != "prevision" || !real.has(v.numero + v.sens + ymd(t(v)))).sort((a, b) => t(a) - t(b));
  /* vols spéciaux (privés, État, navettes MSS, occasionnels) : retirés du programme, consultables via « Vols spéciaux » */
  const RG = await vregData().catch(() => null), SPX = L.filter(v => (v.source == "fr24" || v.source == "prevision") && vSpecial(v, RG));
  VSP = { d, f, L: SPX }; L = L.filter(v => !SPX.includes(v));
  const { data: MS } = await sb.from("messages_vol").select("id,type,vol_id,numero,jour,recu_le,parse,source,part").gte("recu_le", new Date(d.getTime() - 36 * H).toISOString()).lt("recu_le", new Date(f.getTime() + 60 * H).toISOString());
  const { data: ALC } = await sb.from("allocation_vol").select("*").gte("jour", ymd(d.getTime() - 864e5)).lte("jour", ymd(f.getTime() + 864e5));
  const alo = v => (ALC || []).find(x => x.sens == v.sens && nvol(x.numero_brut || x.numero) == nvol(v.numero) && x.jour == ymd(v.heure_prevue));
  const num = n => +((String(n).match(/(\d+)\s*$/) || [])[1]), used = new Set(), RW = [];
  L.forEach(a => { if (used.has(a.id) || a.sens != "A" || vMAI(a)) return; const rn = vRet(vAlias(a.numero)), c = (rn && L.find(x => x.sens == "D" && !used.has(x.id) && vAlias(x.numero) == rn && t(x) > t(a) && t(x) - t(a) < 8 * H)) || L.find(x => x.sens == "D" && !used.has(x.id) && !vMAI(x) && t(x) > t(a) && t(x) - t(a) < 8 * H && ((a.rotation && a.rotation == x.rotation) || (a.immat && a.immat == x.immat) || (!a.rotation && !x.rotation && !a.immat && !x.immat && a.compagnie && a.compagnie == x.compagnie && Math.abs(num(a.numero) - num(x.numero)) <= 1)))
    /* même compagnie, même poste de stationnement au Flight Allocation, départ 30 min à 5 h après l'arrivée et aucune autre arrivée de la compagnie entre les deux : même avion (ex. AF594 → AF537) */
    || L.find(x => { if (x.sens != "D" || used.has(x.id) || vMAI(x) || vCie(x) != vCie(a)) return false; const g = t(x) - t(a); if (g < 30 * 6e4 || g > 5 * H) return false; const pa = (alo(a) || {}).poste, px = (alo(x) || {}).poste; if (pa && px && pa != px) return false; return !L.some(y => y.sens == "A" && y.id != a.id && vCie(y) == vCie(a) && t(y) > t(a) && t(y) < t(x)); }); if (c) { used.add(a.id); used.add(c.id); RW.push({ r: [a, c], k: t(a) }); } });
  L.forEach(v => { if (!used.has(v.id)) RW.push({ r: [v], k: t(v) }); }); RW.sort((x, y) => x.k - y.k);
  const RWG = vGroup(RW.map(w => { const [a, b] = w.r, d0 = t(a); return { w, k0: d0.getTime(), md: d0.getUTCHours() * 60 + d0.getUTCMinutes(), cie: vCie(a), typ: b ? "R" : a.sens, cargo: vCargo(a) || (b && vCargo(b)) }; }), VTRI.get()).flatMap(([l, xs]) => [...(l ? [{ h: l, n: xs.reduce((s, x) => s + (x.typ == "R" ? 2 : 1), 0) }] : []), ...xs.map(x => x.w)]);
  const stv = v => volSt(v, alo(v), MS);
  const tb = (i, l) => `<button class="btn ${VD == i ? "p" : ""}" data-a="vd" data-i="${i}">${l}</button>`;
  return head("Vols & chevauchements", `Shift du ${dmy(d)} 08h → ${dmy(f)} 08h`, `<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><button class="btn" data-a="volmaj" title="Reprendre les informations réelles (Flightradar)">🔄 Recharger</button><button class="btn" data-a="foliste">✈️ Rapports de vol</button>${vspCard(SPX.length)}</div>`) + `<div style="display:flex;gap:6px;flex-wrap:wrap">${tb(0, "Shift actuel")} ${tb(1, "Demain")} ${tb(2, "Après-demain")} ${VR.includes(ME.role) ? `<button class="btn w" data-a="vol">+ Vol</button> <label class="btn" title="Importer le Flight Allocation Report (xlsx)">📥 Flight allocation<input type="file" id="alf" accept=".xlsx,.xls,.xlsm,.csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv" hidden></label>` : ""}${MSGR.includes(ME.role) ? ` <button class="btn" data-a="msgadd">+ PSM / LDM / CPM</button>` : ""}</div>`

    + vregBtn() + `<div class="card sc"><h2>Chevauchements détectés</h2><table><tr><th>Service</th><th>Période</th><th>Vols</th><th>Agents</th><th>Niveau</th></tr>${(ov || []).map(o => `<tr><td>${o.service == "cabine" ? "Nettoyage cabine" : "Manutention"}</td><td>${hm(o.debut)}–${hm(o.fin)}</td><td>${E(o.vols)}</td><td><b>${o.besoin}</b> (${o.nb_vols} vols)</td><td><span class="bd ${o.niveau == "alerte" ? "bad" : "warn"}">${o.niveau == "alerte" ? "Alerte" : "Surveillance"}</span></td></tr>`).join("") || `<tr><td colspan="5" class="m">Aucun chevauchement significatif.</td></tr>`}</table></div>
<div class="card sc"><div class="row" style="flex-wrap:wrap;gap:8px"><h2>Programme (${RW.length} lignes · ${L.length} vols)</h2>${vTriSel("p", VTRI.get())}</div><table class="vt"><tr><th>Horaire</th><th>Vol</th><th>Type</th><th>Appareil</th><th>From → To</th><th>Statut</th><th>Messages</th></tr>${RWG.map(w => { if (w.h) return `<tr class="vg"><td colspan="7">${E(w.h)} · ${w.n} vol${w.n > 1 ? "s" : ""}</td></tr>`; const [a, b] = w.r, one = !b, st = [a, b].filter(Boolean).map(stv); const fl = v => `<span class="lk" data-a="volfiche" data-i="${E(v.id)}"><b>${E(vNum(v))}</b></span>`; const tm = v => { const h=volHoraireTexte(v,volAllocation(v,ALC||[])); return h ? `<b>${E(h)}</b>` : "—"; }; const bg = x => `<span class="bd ${x[1]}">${x[0]}</span>`; return `<tr class="vr" data-a="volfiche" data-i="${E(a.id)}"${b ? ` data-j="${E(b.id)}"` : ""} style="cursor:pointer"><td style="white-space:nowrap">${tm(a)}${one ? "" : `<div>→ ${tm(b)}</div>`}</td><td>${!one && nvol(a.numero) == nvol(b.numero) ? `<span class="lk" data-a="volfiche" data-i="${E(a.id)}" data-j="${E(b.id)}"><b>${E(vNum(a))}</b></span>` : fl(a) + (one ? "" : "<div>" + fl(b) + "</div>")}</td><td>${one ? (a.sens == "A" ? "Arrivée" : "Départ") : "Rotation"}</td><td>${E(a.type_appareil || (b && b.type_appareil)) || "—"}</td><td style="white-space:nowrap">${one ? (a.sens == "A" ? ap(a.provenance_destination) + " → NKC" : "NKC → " + ap(a.provenance_destination)) : ap(a.provenance_destination) + " → NKC → " + ap(b.provenance_destination)}</td><td>${bg(st[0])}${one ? "" : "<div>" + bg(st[1]) + "</div>"}</td><td style="white-space:nowrap">${mchips(a, MS, b)}</td></tr>`; }).join("") || `<tr><td colspan="7" class="m">Aucun vol.</td></tr>`}</table></div>
<div class="m"><b>Rotation</b> = arrivée et départ du même avion regroupés. <b>STA / STD</b> = heures prévues (STA arrivée, STD départ ; d’après le Flight Allocation importé s’il existe) ; <b>ETA / ETD</b> = heures estimées d’arrivée et de départ, lorsqu’elles sont connues. <b>Statut</b> : « Prévu » = vol programmé, pas encore opéré ; « Live » = vol en l’air (ETA actualisée via Flightradar24) ; « Atterri » / « Parti » avec l’heure réelle, et « en avance » / « en retard » si l’écart dépasse 15 min ; « Heure dépassée » = l’heure prévue d’arrivée ou de départ est passée sans confirmation (la recherche Flightradar24 continue) ; « En retard » = l’avion n’a pas décollé à l’heure de décollage prévue, ou son heure estimée dépasse de plus de 15 min l’heure prévue ; « Annulé ». <b>Messages</b> : touchez PSM / LDM / CPM pour ouvrir la fiche du vol. Codes aéroports : IATA.</div>`;
};

/* Nettoyage / Manutention : seulement les agents de leur service ; chefs d'équipe : seulement leur équipe */
const agSvc = a => { const s = svcRole(); if (!s || !a) return true; const man = /^Manut/.test(a.equipe || "") || /manut/i.test(a.service || ""); return s == "M" ? man : !man; };
const agVis = a => { if (!agSvc(a)) return false; if (/^chef_/.test(ME.role)) { const moi = AG.find(x => x.matricule == ME.matricule); return !moi || !moi.equipe || a.equipe == moi.equipe; } return true; };
const flt = () => { const T0 = N(F.q).split(/\s+/).filter(Boolean); return AG.filter(agVis).filter(a => { const h = N([a.matricule, a.badge, a.tel, (a.tel || "").replace(/\s/g, ""), a.nom, a.equipe, a.service, a.fonction, a.zone].join(" ")); return T0.every(x => h.includes(x)) && (!F.eq || a.equipe == F.eq) && (!F.sv || (F.sv == "@N" ? !/^Manut/.test(a.equipe || "") && a.equipe != "Chauffeurs" : F.sv == "@M" ? /^Manut/.test(a.equipe || "") : a.service == F.sv)) && (!F.st || (F.st == "a" ? !!ST[a.matricule] : F.st == "h" ? stt(a) == "h" : stt(a) == "p")) && (!F.bd || (F.bd == "perm" ? bPerm(a) : F.bd == "prov" ? bProv(a) : F.bd == "dup" ? aBadge(a) && a.badge_duplicata : F.bd == "exp" ? bExp(a) : (F.bd == "a") == aBadge(a))); }); };
const aBadge = a => !!a.badge && !/^sans/i.test(String(a.badge).trim());
/* type de badge : permanent / provisoire ; duplicata = mention ; échéance */
const bProv = a => aBadge(a) && a.badge_type == "provisoire", bPerm = a => aBadge(a) && !bProv(a), bExp = a => aBadge(a) && a.badge_echeance && a.badge_echeance < today();
const bTag = (a, court) => !aBadge(a) ? "" : `<span class="bd ${bExp(a) ? "bad" : bProv(a) ? "warn" : "info"}" style="font-size:10.5px;padding:1px 6px">${bProv(a) ? "provisoire" : "permanent"}${a.badge_duplicata ? " · duplicata" : ""}${bExp(a) ? " · expiré" : !court && a.badge_echeance ? " · " + fd(a.badge_echeance).slice(0, 5) + "/" + a.badge_echeance.slice(2, 4) : ""}</span>`;
function eT() {
  const L = flt(), W = WR.includes(ME.role), NH = NNIR.includes(ME.role), ab = L.filter(a => ST[a.matricule]).length, hs = L.filter(a => stt(a) == "h").length;
  return `<div class="m"><b>${L.length}</b> résultat(s) · ${L.length - ab - hs} présents · ${ab} absents · ${hs} hors shift</div><div class="card sc annuaire-agents"><table><tr><th>Matricule</th><th>Badge</th><th>Nom & prénom</th><th>Téléphone</th>${NH ? "<th>NNI</th>" : ""}<th>Équipe</th><th>Service</th><th>Présence</th></tr>${L.map(a => { const s = stt(a), nn = NNI[a.matricule]; return `<tr data-agent-card="${E(a.matricule)}"><td class="ag-mat"><b>${E(a.matricule)}</b></td><td class="ag-badge">${E(a.badge) || "—"} ${bTag(a, 1)}</td><td class="ag-ident"><button type="button" class="lk ag-nom" data-a="fiche" data-m="${E(a.matricule)}">${E(a.nom)}</button><span class="ag-role">${a.fonction ? `<span class="bd info">${E(a.fonction)}</span>` : ""}${a.equipe ? ` <span class="bd info ag-eq-court">${E(grpOf(a).c || equipeNomLong(a.equipe))}</span>` : ""}</span></td><td class="ag-tel" style="white-space:nowrap">${a.tel_a_verifier ? `<span class="bd bad" title="Numéro à vérifier par les RH">⚠</span> ` : ""}${a.tel ? `<a href="tel:${a.tel.replace(/\s/g, "")}" style="color:var(--p)">${E(a.tel)}</a> <a href="https://wa.me/222${dg(a.tel)}" target="_blank" rel="noopener" style="color:#16a34a;font-weight:700" title="WhatsApp">💬</a>` : "—"}</td>${NH ? `<td class="ag-nni" style="white-space:nowrap">${nn ? `<span ${nn.a_confirmer ? 'style="color:#e11d48;font-weight:700"' : ""}>${E(nn.nni)}</span>${nn.a_confirmer ? ' <span class="bd bad">À confirmer (RH)</span>' : ""}` : "—"}</td>` : ""}<td class="ag-equipe">${E(equipeNomLong(a.equipe))}</td><td class="ag-service">${E(a.service)}</td><td class="ag-pres">${W ? `<select data-s="${E(a.matricule)}" style="min-width:150px">${Object.entries(SL).filter(([k]) => k != "h" || s == "h").map(([k, v]) => `<option value="${k}" ${s == k ? "selected" : ""}>${v}</option>`).join("")}</select>` : `<span class="bd ${s == "p" ? "ok" : s == "h" ? "info" : "bad"}">${SL[s]}</span>`}${ST[a.matricule]?.justification ? `<div class="m">${E(JU(ST[a.matricule].justification))}</div>` : ""}</td></tr>`; }).join("")}</table></div>`;
}
document.addEventListener("click", e => {
  const carte=e.target.closest(".annuaire-agents [data-agent-card]");
  if (!carte || !matchMedia("(max-width:760px)").matches || e.target.closest("button,a,input,select,textarea,label,[data-a]")) return;
  if (window.getSelection()?.toString()) return;
  fiche(carte.dataset.agentCard);
});
/* informations personnel à compléter (NNI, date d’embauche, téléphone, badge) et départs à confirmer — RH, direction, responsables, superviseurs */
const INFR = [...NNIR, "coordinateur_ops", "superviseur_principal", "superviseur_nettoyage", "superviseur_bagages"];
async function infosCard() {
  if (!INFR.includes(ME.role)) return "";
  const nni = NNIR.includes(ME.role), { data: dep } = await sb.from("agents").select("matricule,nom,equipe,date_depart").eq("depart_a_confirmer", true).order("matricule");
  const L = AG.filter(a => !svcRole() || (svcRole() == "M") == /^Manut/.test(a.equipe || "")).map(a => { const m = [];
    if (nni && !NNI[a.matricule]) m.push("NNI"); if (nni && NNI[a.matricule]?.a_confirmer) m.push("NNI à vérifier"); if (!a.date_embauche) m.push("date d’embauche"); if (!a.tel) m.push("téléphone"); if (!a.badge && !a.zone && !/^Chauff/.test(a.equipe || "") && (!a.site || a.site == "asecna")) m.push("badge"); if (a.badge && /\d/.test(a.badge) && AG.some(b => b !== a && b.badge == a.badge)) m.push("badge partagé"); if (a.tel && AG.some(b => b !== a && b.tel == a.tel)) m.push("téléphone partagé");
    return { a, m }; }).filter(x => x.m.length);
  const c = k => L.filter(x => x.m.includes(k)).length, D = (dep || []).filter(d => !svcRole() || (svcRole() == "M") == /^Manut/.test(d.equipe || ""));
  if (!L.length && !D.length) return "";
  return `<details class="card" style="border-left:4px solid #d97706"><summary style="cursor:pointer"><b>📋 Informations à compléter : ${L.length} agent${L.length > 1 ? "s" : ""}</b><div class="m">${[nni ? `NNI ${c("NNI")}` : "", nni && c("NNI à vérifier") ? `NNI à vérifier ${c("NNI à vérifier")}` : "", `date d’embauche ${c("date d’embauche")}`, `téléphone ${c("téléphone")}`, `badge ${c("badge")}`, c("badge partagé") ? `badge partagé ${c("badge partagé")}` : "", c("téléphone partagé") ? `téléphone partagé ${c("téléphone partagé")}` : ""].filter(Boolean).join(" · ")}${D.length ? ` · <b>départs à confirmer ${D.length}</b>` : ""} — touchez pour la liste</div></summary>
${D.length ? `<div class="svt" style="margin-top:8px">Départs à confirmer</div>${D.map(d => `<div class="li"><div><span class="lk" data-a="fiche" data-m="${E(d.matricule)}">${E(d.nom)}</span><div class="m">${E(d.matricule)} · ${E(equipeNomLong(d.equipe || ""))} · sorti de la liste le ${d.date_depart ? fd(d.date_depart) : "—"}</div></div>${AGW.includes(ME.role) ? `<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn w" data-a="depval" data-m="${E(d.matricule)}" data-d="${E(d.date_depart || "")}">✓ Valider</button><button class="btn" data-a="depdate" data-m="${E(d.matricule)}" data-d="${E(d.date_depart || "")}">📅 Modifier la date</button></div>` : ""}</div>`).join("")}` : ""}
<div class="svt" style="margin-top:8px">Agents à compléter</div>${L.map(x => `<div class="li"><div><span class="lk" data-a="fiche" data-m="${E(x.a.matricule)}">${E(x.a.nom)}</span><div class="m">${E(x.a.matricule)} · ${E(equipeNomLong(x.a.equipe || ""))}</div></div><div style="text-align:right">${x.m.map(k => `<span class="bd ${/NNI|partagé/.test(k) ? "bad" : "warn"}" style="margin:1px">${k}</span>`).join("")}${AGW.includes(ME.role) ? `<div><button class="btn p" data-a="infcomp" data-m="${E(x.a.matricule)}" style="padding:4px 10px;margin-top:4px">✏️ Compléter</button></div>` : ""}</div></div>`).join("")}</details>`;
}
/* compléter les informations d'un agent : dossier (annuaire) + classeur Drive du service (nouvelle version datée) */
async function clsMajAgent(a, ch) {
  const kind = /^Manut/.test(a.equipe || "") ? "M" : "N";
  if (!XLF.length) XLF = ((await drv({ action: "liste" })).fichiers || []).filter(f => /\.xlsx$/i.test(f.nom));
  const F = XLF.filter(f => clsKind(f.nom) == kind).sort((x, y) => String(y.modifie).localeCompare(String(x.modifie)))[0]; if (!F) throw new Error("classeur " + (kind == "M" ? "Manutention" : "Nettoyage") + " introuvable sur Drive");
  await xjLoad(); const f = await drv({ action: "lire", id: F.id }), wb = new ExcelJS.Workbook(); await wb.xlsx.load(b64ToBuf(f.contenu));
  let ok = false; const faits = [];
  wb.worksheets.forEach(ws => { if (/EX.?EMPLOY/i.test(ws.name)) return;
    /* colonnes facultatives repérées par leur en-tête (date d'embauche, NNI) */
    const hd = {}; for (let r = 1; r <= Math.min(ws.rowCount, 15); r++) for (let c = 1; c <= Math.max(ws.columnCount, 5); c++) { const t = clU(clsTxt(ws.getCell(r, c))); if (/EMBAUCHE/.test(t)) hd.emb = c; if (/\bNNI\b|IDENTIFIANT NATIONAL/.test(t)) hd.nni = c; }
    for (let r = 1; r <= ws.rowCount; r++) { if (clsTxt(ws.getCell(r, 2)).trim() != String(a.matricule)) continue; ok = true;
      if (ch.badge != null) { ws.getCell(r, 3).value = /^\d+$/.test(ch.badge) ? +ch.badge : ch.badge; faits.push("badge"); }
      if (ch.tel != null) { ws.getCell(r, 5).value = ch.tel; faits.push("téléphone"); }
      if (ch.emb && hd.emb) { ws.getCell(r, hd.emb).value = fd(ch.emb); faits.push("date d’embauche"); }
      if (ch.nni && hd.nni) { ws.getCell(r, hd.nni).value = ch.nni; faits.push("NNI"); } } });
  if (!ok) throw new Error(`matricule ${a.matricule} absent du classeur ${F.nom}`);
  if (!faits.length) return { nom: null, faits };
  XL = { nom: F.nom }; const nom = clsNom(F.nom); XL = null; clsMaj(wb);
  const r = await drv({ action: "ecrire", nom, contenu: bufToB64(await wb.xlsx.writeBuffer()) }); XLF.unshift({ id: r.id, nom: r.nom, modifie: r.modifie }); return { nom: r.nom, faits: [...new Set(faits)] };
}
/* ===== Nouvelle recrue, modification de fiche, départ — dossier + classeur Drive du service ===== */
const AG_FN = ["Agent de nettoyage", "Agent de manutention", "Agent nettoyage cabine", "Agent PMR / Wheelchair", "Chauffeur", "Chef d’équipe", "Superviseur Nettoyage", "Superviseur Manutention", "Autre"];
const AG_EQ = { N: ["Équipe 1", "Équipe 2", "Équipe 3", "Équipe 4", "Chauffeurs"], M: ["Manutention 1", "Manutention 2", "Manutention 3", "Manutention (rotatif)"], ASECNA: ["ASECNA Nettoyage", "ASECNA Manutention"] };
let AGSITES = null;
/* opération sur le dernier classeur du service : nouvelle version datée du jour, mise en page conservée */
async function clsAppliquer(kind, apply) {
  if (!XLF.length) XLF = ((await drv({ action: "liste" })).fichiers || []).filter(f => /\.xlsx$/i.test(f.nom));
  const F = XLF.filter(f => clsKind(f.nom) == kind).sort((x, y) => String(y.modifie).localeCompare(String(x.modifie)))[0]; if (!F) throw new Error("classeur " + (kind == "M" ? "Manutention" : "Nettoyage") + " introuvable sur Drive");
  await xjLoad(); const f = await drv({ action: "lire", id: F.id }), wb = new ExcelJS.Workbook(); await wb.xlsx.load(b64ToBuf(f.contenu));
  const faits = apply(wb) || []; if (!faits.length) return { nom: null, faits };
  clsMaj(wb); const r = await drv({ action: "ecrire", nom: clsNom(F.nom), contenu: bufToB64(await wb.xlsx.writeBuffer()) }); XLF.unshift({ id: r.id, nom: r.nom, modifie: r.modifie }); return { nom: r.nom, faits };
}
const clsLigne = (ws, m) => { for (let r = 1; r <= ws.rowCount; r++) if (clsTxt(ws.getCell(r, 2)).trim() == String(m)) return r; return 0; };
const clsFeuille = (wb, equipe) => { const n = (String(equipe).match(/\d/) || [])[0], ch = /chauff/i.test(equipe); return wb.worksheets.find(w => !/EX.?EMPLOY/i.test(w.name) && (ch ? /chauff/i.test(w.name) : n && (w.name.match(/\d/) || [])[0] == n)); };
function clsAjout(wb, a) { const ws = clsFeuille(wb, a.equipe); if (!ws) return [];
  let last = 0; for (let r = 1; r <= ws.rowCount; r++) if (/^\d{4}$/.test(clsTxt(ws.getCell(r, 2)).trim())) last = r; if (!last) return [];
  clsSplice(ws, last, false); const r = last + 1, n0 = +clsTxt(ws.getCell(last, 1)) || 0;
  ws.getCell(r, 1).value = n0 ? n0 + 1 : null; ws.getCell(r, 2).value = +a.matricule || a.matricule; ws.getCell(r, 3).value = a.badge ? (+a.badge || a.badge) : a.zone || null; ws.getCell(r, 4).value = a.nom; ws.getCell(r, 5).value = a.tel || null; return ["ajout de " + a.nom + " (feuille " + ws.name + ")"]; }
function clsModif(wb, a, ch) { const f = []; wb.worksheets.forEach(ws => { if (/EX.?EMPLOY/i.test(ws.name)) return; const r = clsLigne(ws, a.matricule); if (!r) return;
  if (ch.nom) { ws.getCell(r, 4).value = ch.nom; f.push("nom"); } if ("badge" in ch) { ws.getCell(r, 3).value = ch.badge ? (+ch.badge || ch.badge) : null; f.push("badge"); } if ("tel" in ch) { ws.getCell(r, 5).value = ch.tel || null; f.push("téléphone"); } });
  if (ch.equipe) { const src = wb.worksheets.find(ws => !/EX.?EMPLOY/i.test(ws.name) && clsLigne(ws, a.matricule)), dst = clsFeuille(wb, ch.equipe); if (src && dst && src !== dst) { clsSplice(src, clsLigne(src, a.matricule), true); clsAjout(wb, { ...a, ...ch }); f.push("équipe"); } }
  return [...new Set(f)]; }
function clsDepart(wb, a, date, motif) { let f = []; wb.worksheets.forEach(ws => { if (/EX.?EMPLOY/i.test(ws.name)) return; const r = clsLigne(ws, a.matricule); if (r) { clsSplice(ws, r, true); f.push("retiré de la feuille " + ws.name); } });
  const ex = wb.worksheets.find(ws => /EX.?EMPLOY/i.test(ws.name)); if (ex) { let last = 0; for (let r = 1; r <= ex.rowCount; r++) if ([1, 2, 3, 4].some(c => clsTxt(ex.getCell(r, c)).trim())) last = r;
    if (last) { clsSplice(ex, last, false); const r = last + 1; [1, 2, 3, 4, 5, 6].forEach(c => ex.getCell(r, c).value = null); ex.getCell(r, 2).value = +a.matricule || a.matricule; ex.getCell(r, 3).value = a.badge || null; ex.getCell(r, 4).value = a.nom; ex.getCell(r, 5).value = a.tel || null; ex.getCell(r, 6).value = "Départ le " + fd(date) + (motif ? " — " + motif : ""); f.push("ajouté aux ex-employés"); } }
  return f; }
const DRW = ["direction", "responsable_ops", "coordinateur_ops", "responsable_rh", "assistante_rh"];
/* départs puis reprises (parcours) : [[départ, reprise], …] */
const drPaires = P => { const S = (P || []).filter(x => ["depart", "reprise"].includes(x.type)).sort((x, y) => x.date_effet < y.date_effet ? -1 : x.date_effet > y.date_effet ? 1 : x.type == "depart" ? -1 : 1), R = []; let d = null; S.forEach(x => { if (x.type == "depart") d = x.date_effet; else { R.push([d, x.date_effet]); d = null; } }); return R; };
/* « Moussa Ba (frère) — 46 00 11 22 » → [nom, téléphone] */
const urgSplit = t => { t = String(t || "").trim(); const m = t.match(/^(.*?)[\s,;:–—\-/]*((?:\+?222[\s.]?)?\d[\d\s.]{6,}\d)\s*$/); return m ? [m[1].trim(), m[2].trim()] : [t, ""]; };
const epsVilles={direction:[1000,1099,"Direction"],surete:[1601,1650,"DGSN"],enajm:[1651,1680,"ENAJM"],petrole:[1691,1700,"Ministère du pétrole"],asecna:[1701,1730,"ASECNA"],unpm:[1731,1740,"UNPM"],mif:[1741,1755,"MIF"]};
function epsErreurFiche(error,b){
 const mat=/^EPS_DOUBLON:(\d{4})$/.exec(error?.details||"")?.[1];
 if(!mat)return toast("Refusé : "+error.message);
 $("#n4duplicate")?.remove();
 const cible=AG.find(a=>a.matricule===mat);
 const el=document.createElement("div");
 el.id="n4duplicate";el.setAttribute("role","alert");el.tabIndex=-1;
 el.innerHTML=`<b>⚠ Enregistrement refusé</b>
 <div>${E(error.message)}${cible?" "+E(equipeNomLong(cible.equipe))+" · "+E(cible.nom):""}</div>
 <button type="button" class="btn p" id="n4fix">Corriger la saisie</button>
 ${cible?`<button type="button" class="btn" id="n4fiche">Consulter la fiche ${E(mat)}</button>`:""}`;
 b.closest(".row").before(el);
 el.focus();
 $("#n4fix").onclick=()=>{
    el.remove();
    const input=$("#agI")&&!$("#agI").disabled?$("#agI"):$("#agT")||$("#icN")||$("#icT");
    if(input)input.focus();else b.focus()
 };
 if(cible)$("#n4fiche").onclick=async()=>{
   const form=$("#mf");
   const old=Array.from(form.childNodes),scroll=form.scrollTop;
   await fiche(mat);
   const ret=document.createElement("button");
   ret.className="btn";ret.type="button";ret.textContent="← Reprendre la correction";
   ret.onclick=()=>{form.replaceChildren(...old);form.scrollTop=scroll;el.focus()};
   form.prepend(ret);
 };
}

// Prévenir un refus avant la première écriture, y compris via « Compléter ».
function epsIdentiteLocale(m,nni,nums){
 if(!NNIR.includes(ME.role)||!nni||nni.length!==10)return;
 const tels=list=>list.map(t=>String(t||"").replace(/\D/g,"")).filter(t=>/^(?:(?:00)?222)?\d{8}$/.test(t)).map(t=>t.slice(-8));
 const values=tels(nums);
 if(!values.length)return;
 const src=AG.find(a=>a.matricule!==m&&String(NNI[a.matricule]?.nni||"").replace(/\D/g,"")===nni&&tels([a.tel,a.tel2,a.tel3]).some(t=>values.includes(t)));
 if(src)return {details:"EPS_DOUBLON:"+src.matricule,message:`Ce NNI et ce téléphone figurent déjà sur la fiche ${src.matricule}. Vérifiez les informations et corrigez la saisie.`}
}


async function agForm(m) {
  const a = m ? AG.find(x => x.matricule == m) : null, nni = NNIR.includes(ME.role) && m ? (NNI[m]?.nni || "") : "";
  if (!AGSITES) { const { data } = await sb.from("sites").select("code,nom").eq("actif", true).order("ordre"); AGSITES = data || []; }
  const sv0 = a ? (/^Manut/.test(a.equipe || "") ? "M" : /^Chauff/.test(a.equipe || "") ? "T" : /^Cuisine/.test(a.equipe || "") ? "C" : /sinfection/i.test((a.equipe || "") + " " + (a.service || "")) ? "D" : "N") : "N";
  const svs = [...new Set(AG.filter(x => !/^Manut|^Chauff|^ASECNA/.test(x.equipe || "") && !/^Encadrement|^Chauffeurs|^Manutention|sinfection/i.test(x.service || "")).map(x => x.service).filter(Boolean))].sort(), opt = (L, v) => L.map(x => `<option ${x == v ? "selected" : ""}>${E(x)}</option>`).join("");
  const SVL = { N: "Nettoyage", M: "Manutention", T: "Transport", C: "Cuisine / restauration", D: "Désinfection" };
  const FNL = { N: ["Agent de nettoyage", "Chef d’équipe nettoyage", "Superviseur nettoyage"], M: ["Agent de manutention", "Chef d’équipe manutention", "Superviseur manutention"], T: ["Chauffeur"], C: ["Cuisinier / cuisinière", "Aide-cuisinier"], D: ["Agent de désinfection", "Chef d’équipe désinfection"], A: AG_FN };
  const DR0 = a && DRW.includes(ME.role) ? drPaires((await sb.from("parcours_agent").select("type,date_effet").eq("matricule", a.matricule).in("type", ["depart", "reprise"])).data) : [];
  const SCOURT = { surete: "DGSN", chn: "CHN", enajm: "ENAJM", mif: "MIF", petrole: "Pétrole", unpm: "UNPM", asecna: "ASECNA" };
  mdOpen(`<div class="row"><h2>${a ? "✏️ Modifier — " + E(a.nom) : "➕ Nouvelle recrue"}</h2><button type="button" class="btn" id="no">✕</button></div>
<div class="m">${a ? `Matricule <b>${E(a.matricule)}</b>. ` : ""}Les modifications sont enregistrées dans le dossier de l’agent et reportées sur le classeur Drive du service (nouvelle version datée du jour).</div>
<div class="svt" style="margin-top:6px">Affectation</div>
<div class="fc"><div><label>Site</label><select id="agS">${AGSITES.filter(x => !/^aino_(manut|cabine)$/.test(x.code)).map(x => `<option value="${E(x.code)}" ${(a?.site || "aino_nett") == x.code || (!a?.site && x.code == "aino_nett") ? "selected" : ""}>${E(x.code == "aino_nett" ? "Aéroport AINO (global)" : x.nom)}</option>`).join("")}</select></div>
<div><label>Service</label><select id="agV"></select></div></div>
<div class="fc"><div><label>Équipe</label><select id="agE"></select></div><div id="agSSw"><label>Affectation / sous-service</label><select id="agSS"><option value="">—</option>${opt(svs, a?.service)}${a?.service && !svs.includes(a.service) ? `<option selected>${E(a.service)}</option>` : ""}</select></div></div>
<div class="fc"><div><label>Rôle / fonction</label><select id="agF"></select></div><div id="agZw"><label>Zone (MOSQ, FRET, B. ADMIN…)</label><input id="agZ" value="${E(a?.zone || "")}"></div></div>
<div class="fc"><div><label>Date d’embauche (première prise de service)</label><input id="agD" type="date" value="${E(a?.date_embauche || today())}"></div><div><label>Matricule</label><input id="agM" value="${E(a?.matricule || "")}" ${a ? "disabled" : ""} placeholder="attribué automatiquement"><div class="m" id="agMm"></div></div></div>
${DRW.includes(ME.role) ? `<div id="agDRw" style="margin-top:4px"><label style="display:flex;gap:8px;align-items:flex-start;font-weight:700;margin:6px 0 0"><input type="checkbox" id="agDR" style="width:20px;height:20px;flex:none" ${DR0.length ? "checked disabled" : ""}> L’agent a quitté la société puis a repris son poste</label>
<div id="agDRb" style="${DR0.length ? "" : "display:none;"}border-left:3px solid var(--p);padding:2px 0 4px 10px;margin-top:6px">${DR0.map(([d, r]) => `<div class="m">↩ Départ le <b>${d ? fd(d) : "?"}</b> → reprise le <b>${fd(r)}</b></div>`).join("")}<div id="agDRl"></div><button type="button" class="btn" id="agDRa" style="padding:4px 10px;margin-top:4px;border-style:dashed">＋ ${DR0.length ? "Autre départ / reprise" : "Départ / reprise"}</button></div></div>` : ""}
<div class="svt" style="margin-top:6px">Informations personnelles</div>
<div class="fc"><div><label>Civilité</label><select id="agC"><option value="">—</option>${opt(["M.", "Mme"], a?.civilite)}</select></div><div><label>Nom complet</label><input id="agN" value="${E(a?.nom || "")}" placeholder="Prénom(s) et nom"></div></div>
<label>NNI (10 chiffres)</label><input id="agI" inputmode="numeric" value="${E(nni)}" ${NNIR.includes(ME.role) ? "" : "disabled placeholder=\"réservé aux RH\""}>
<div class="fc"><div><label>Téléphone principal</label><input id="agT" inputmode="tel" value="${E(a?.tel || "")}"></div><div><label>2e numéro (facultatif)</label><input id="agT2" inputmode="tel" value="${E(a?.tel2 || "")}"></div></div>
<div class="fc"><div id="agBw"><label>N° de badge</label><input id="agB" inputmode="numeric" value="${E(a?.badge && !/^sans/i.test(a.badge) ? a.badge : "")}" placeholder="Ex. : 2431"><label style="display:flex;gap:8px;align-items:center;font-weight:600;margin-top:6px"><input type="checkbox" id="agBs" style="width:20px;height:20px" ${a && (!a.badge || /^sans/i.test(a.badge)) ? "checked" : ""}> Sans badge</label>
<div style="margin-top:6px"><label>Type de badge</label><select id="agBty"><option value="">Selon le numéro</option><option value="permanent" ${a?.badge_type == "permanent" ? "selected" : ""}>Permanent</option><option value="provisoire" ${a?.badge_type == "provisoire" ? "selected" : ""}>Provisoire (3 mois)</option></select>
<div class="fc"><div><label>Produit le</label><input id="agBp" type="date" value="${E(a?.badge_produit_le || "")}"></div><div><label>Échéance</label><input id="agBe" type="date" value="${E(a?.badge_echeance || "")}"></div></div></div></div><div><label>Date de naissance</label><input id="agDN" type="date" value="${E(a?.date_naissance || "")}"></div></div>
<div class="svt" style="margin-top:6px">Contact d’urgence</div>
<div class="fc"><div><label>Nom (lien)</label><input id="agU" value="${E(urgSplit(a?.contact_urgence)[0])}" placeholder="Ex. : Moussa Ba (frère)"></div><div><label>Téléphone</label><input id="agUt" inputmode="tel" value="${E(urgSplit(a?.contact_urgence)[1])}" placeholder="Ex. : 46 00 11 22"></div></div>
<div class="svt" style="margin-top:6px">Référence</div>
<div class="m">Personne qui a recommandé l’agent pour ce poste (différente du contact d’urgence).</div>
<div class="fc"><div><label>Recommandé par (nom, fonction)</label><input id="agRN" value="${E(a?.reference_nom || "")}" placeholder="Ex. : Moussa Diallo, chef d’équipe N2"></div><div><label>Téléphone de cette personne</label><input id="agRT" inputmode="tel" value="${E(a?.reference_tel || "")}" placeholder="Ex. : 46 12 34 56"></div></div>
<div class="row" style="justify-content:flex-end;gap:6px"><button type="button" class="btn" id="no2">Annuler</button><button type="button" class="btn p" id="agOk">${a ? "Enregistrer" : "Ajouter la recrue"}</button></div>`);
  $("#no").onclick = $("#no2").onclick = mdClose;
  if ($("#agDRw")) { const add = () => { const d = document.createElement("div"); d.className = "fc agDRr"; d.innerHTML = `<div><label>Date de départ</label><input type="date" class="drD" max="${today()}"></div><div><label>Date de reprise</label><input type="date" class="drR" max="${today()}"></div>`; $("#agDRl").append(d); };
    $("#agDR").onchange = () => { $("#agDRb").style.display = $("#agDR").checked ? "" : "none"; if ($("#agDR").checked && !document.querySelector(".agDRr")) add(); }; $("#agDRa").onclick = add; }
  const aero = () => $("#agS").value == "aino_nett", dirn = () => $("#agS").value == "direction";
  /* services : aéroport → Nettoyage, Manutention, Transport, Cuisine / restauration, Désinfection ; autres sites → Nettoyage uniquement */
  const svcs = () => { const L = dirn() ? [["A", "Administration"]] : aero() ? Object.entries(SVL) : [["N", "Nettoyage"]], cur = $("#agV").value || sv0;
    $("#agV").innerHTML = L.map(([k, l]) => `<option value="${k}" ${k == cur ? "selected" : ""}>${l}</option>`).join(""); eqs(); };
  const eqs = () => { const v = $("#agV").value, site = $("#agS").value;
    const L = dirn() ? ["Direction"] : !aero() ? [(SCOURT[site] || (AGSITES.find(x => x.code == site)?.nom || site)) + " Nettoyage"] : v == "N" ? ["Équipe 1", "Équipe 2", "Équipe 3", "Équipe 4"] : v == "M" ? AG_EQ.M : v == "T" ? ["Chauffeurs"] : v == "C" ? ["Cuisine / restauration"] : ["Désinfection"];
    if (a?.equipe && !L.includes(a.equipe) && sv0 == v) L.push(a.equipe);
    $("#agE").innerHTML = L.map(x => `<option value="${E(x)}" ${x == a?.equipe ? "selected" : ""}>${E(equipeNomLong(x))}</option>`).join("");
    const F = (FNL[dirn() ? "A" : v] || []).slice(); if (a?.fonction && !F.includes(a.fonction)) F.push(a.fonction);
    const f0 = $("#agF").value; $("#agF").innerHTML = F.map(x => `<option ${x == (a?.fonction || f0) ? "selected" : ""}>${E(x)}</option>`).join("");
    /* affectation / sous-service et zone : nettoyage de l'aéroport uniquement */
    const nt = v == "N" && aero(); $("#agSSw").style.display = nt ? "" : "none"; $("#agZw").style.display = nt || site==="asecna" ? "" : "none"; if (!nt) { $("#agSS").value = ""; }
    matr(); };
  let sequence=0;
  const matr=async()=>{
    const seq=++sequence,site=$("#agS").value,v=$("#agV").value,chef=/chef|superviseur/i.test($("#agF").value);
    const bdg=site==="aino_nett"||site==="asecna", input=$("#agM"),hint=$("#agMm"),submit=$("#agOk");
    $("#agBw").style.visibility=bdg?"":"hidden";if(!bdg)$("#agB").value="";$("#agB").disabled=$("#agBs").checked;
    if(a)return;
    const autoAino=aero()&&["N","M"].includes(v)&&!chef;
    const plage=epsVilles[site]||(autoAino?(v==="M"?[1490,1600,"manutention"]:[1330,1399,"nettoyage AINO"]):null);
    input.value="";input.disabled=!!plage;submit.disabled=!!plage;
    if(!plage){
      hint.textContent=aero()&&chef?"Encadrement · plage 11xx, saisissez le matricule.":"Saisissez le matricule de ce site ou service.";
      return
    }
    hint.textContent="Recherche du matricule disponible…";
    const service=autoAino?(v==="M"?"manutention":"nettoyage"):site;
    const {data,error}=await sb.rpc("agent_matricule_suivant",{p_service:service});
    if(seq!==sequence||!input.isConnected)return;
    const [start,end,name]=plage;
    const ok=!error&&data&&+data>=start&&+data<=end;
    input.value=ok?data:"";submit.disabled=!ok;
    hint.textContent=`Plage ${name} ${start}–${end}`+(ok?"":error||data?" · Attribution indisponible, réessayez.":" · Plage complète.");
  };

  $("#agBs").onchange = () => { $("#agB").disabled = $("#agBs").checked; if ($("#agBs").checked) $("#agB").value = ""; };
  $("#agV").onchange = eqs; $("#agS").onchange = svcs; $("#agF").onchange = matr; svcs();
  $("#agOk").onclick = async () => { const vv = $("#agV").value, ssDef = $("#agS").value==="asecna" ? "Nettoyage" : { M: /superviseur|chef/i.test($("#agF").value) ? "Encadrement Manutention" : "Manutention", T: "Chauffeurs", C: "Cuisine / restauration", D: "Unité désinfection" }[vv] || "", P = { nom: $("#agN").value.replace(/\s+/g, " ").trim(), equipe: $("#agE").value, service: $("#agSSw").style.display == "none" ? (a && a.service && sv0 == vv ? a.service : ssDef) : $("#agSS").value, fonction: $("#agF").value == "Autre" ? "" : $("#agF").value, zone: $("#agZw").style.display == "none" ? (a && sv0 == vv ? a.zone || "" : "") : $("#agZ").value.trim(), date_embauche: $("#agD").value, site: $("#agS").value == "aino_nett" ? "" : $("#agS").value,
      civilite: $("#agC").value, tel: $("#agT").value.replace(/\s+/g, " ").trim(), badge: $("#agBw").style.visibility == "hidden" ? "" : $("#agBs").checked ? "Sans Badge" : ($("#agB").value.trim() || "Sans Badge"), badge_type: $("#agBty") ? $("#agBty").value : "", badge_echeance: $("#agBe") ? $("#agBe").value : "", badge_produit_le: $("#agBp") ? $("#agBp").value : "", date_naissance: $("#agDN").value, contact_urgence: [$("#agU").value.trim(), $("#agUt").value.replace(/\s+/g, " ").trim()].filter(Boolean).join(" — "), tel2: $("#agT2").value.replace(/\s+/g, " ").trim(), reference_nom: $("#agRN").value.trim(), reference_tel: $("#agRT").value.replace(/\s+/g, " ").trim(), nni: $("#agI").disabled ? "" : $("#agI").value.replace(/\D/g, ""), matricule: a ? a.matricule : $("#agM").value.trim() };
    if (!P.nom || !P.equipe) return toast("Nom complet et équipe sont obligatoires"); if (P.nni && P.nni.length != 10) return toast("Le NNI comporte 10 chiffres");
    const DRN = $("#agDR") && $("#agDR").checked ? [...document.querySelectorAll(".agDRr")].map(r => [r.querySelector(".drD").value, r.querySelector(".drR").value]).filter(([d, r]) => d || r) : [];
    if (DRN.some(([d, r]) => !d || !r || r < d)) return toast("Départ / reprise : les deux dates sont obligatoires, la reprise après le départ");
    const conflict=epsIdentiteLocale(a?.matricule,P.nni||NNI[a?.matricule]?.nni,[P.tel,P.tel2,a?.tel3]);
    if(conflict)return epsErreurFiche(conflict,$("#agOk"));
    const b = $("#agOk"); b.disabled = true; b.textContent = "Dossier…"; let mat = P.matricule;
    if (a) { const { error } = await sb.rpc("agent_modifier", { p_matricule: a.matricule, p: P }); if (error) { b.disabled = false; b.textContent = "Enregistrer"; return epsErreurFiche(error,b); } }
    else { const { data, error } = await sb.rpc("agent_ajouter", { p: P }); if (error) { b.disabled = false; b.textContent = "Ajouter la recrue"; return epsErreurFiche(error,b); } mat = data; }
    for (const [d, r] of DRN) { const { error } = await sb.rpc("parcours_depart_reprise", { p_mat: mat, p_depart: d, p_reprise: r, p_note: null }); if (error) toast("Départ / reprise non enregistré : " + error.message); }
    b.textContent = "Classeur Drive…"; let msg = a ? "Fiche enregistrée" : "Recrue ajoutée : matricule " + mat; const kind = /^Manut/.test(P.equipe) ? "M" : "N";
    if (!/^ASECNA|^Cuisine|^Désinfection/.test(P.equipe) && !P.site) { try { const ch = {}; if (a) { if (P.nom != a.nom) ch.nom = P.nom; if (P.tel != (a.tel || "")) ch.tel = P.tel; if (P.badge != (a.badge || "")) ch.badge = P.badge; if (P.equipe != a.equipe && (/^Manut/.test(P.equipe) == /^Manut/.test(a.equipe || ""))) ch.equipe = P.equipe; }
      const r = a ? (Object.keys(ch).length ? await clsAppliquer(kind, wb => clsModif(wb, a, ch)) : { nom: null, faits: [] }) : await clsAppliquer(kind, wb => clsAjout(wb, { ...P, matricule: mat }));
      msg += r.nom ? ` · classeur enregistré : ${r.nom} (${r.faits.join(", ")})` : a && !Object.keys(ch).length ? "" : " · classeur non modifié (ligne ou feuille introuvable)"; } catch (x) { msg += " · classeur NON mis à jour : " + x.message; } }
    mdClose(); await loadAG(); toast(msg); draw(1); }; }
async function agDepart(m0, date0, valider) {
  const a = m0 ? AG.find(x => x.matricule == m0) || (await sb.from("agents").select("*").eq("matricule", m0).maybeSingle()).data : null;
  mdOpen(`<div class="row"><h2>🚪 Enregistrer un départ</h2><button type="button" class="btn" id="no">✕</button></div>
<div class="m">L’agent est retiré des effectifs, des listes de présence et d’appel, et de la paie à partir de la date de départ (la comptabilité est prévenue pour arrêter son solde). Il passe dans les anciens employés et sur la feuille « ex-employés » du classeur Drive.</div>
${a ? "" : `<label>Agent</label><input id="dpA" placeholder="Nom, matricule, badge ou téléphone…" autocomplete="off">${PKBOX("dpL")}`}<div id="dpC"></div>
<div id="dpF" style="${a ? "" : "display:none"}"><label>Date de départ</label><input id="dpD" type="date" value="${E(date0 || today())}"><label>Nature du départ</label><select id="dpM"><option value="">— Choisir —</option><option>Abandon de poste</option><option>Licenciement</option><option>Démission</option><option>Transfert vers un autre service / site</option><option>Fin de contrat</option><option>Départ volontaire</option><option>Autre</option></select><label id="dpXl">Précision (facultatif)</label><input id="dpX" placeholder="Détails utiles"><div id="dpT" style="display:none;margin-top:6px" class="card"><b>Ce transfert est-il…</b><label style="display:flex;gap:8px;align-items:center;font-weight:500;margin:6px 0 0"><input type="radio" name="dptr" value="garder" checked style="width:auto"> un changement d’affectation chez EPS (l’agent reste, sa paie continue)</label><label style="display:flex;gap:8px;align-items:center;font-weight:500;margin:4px 0 0"><input type="radio" name="dptr" value="depart" style="width:auto"> un départ définitif d’EPS (vers un autre employeur)</label></div>
</div>
<div class="row" style="justify-content:flex-end;gap:6px"><button type="button" class="btn" id="no2">Annuler</button><button type="button" class="btn w" id="dpOk" ${a ? "" : "disabled"}>Enregistrer le départ</button></div>`);
  $("#no").onclick = $("#no2").onclick = mdClose;
  /* fiche de l'agent : informations utiles avant de renseigner le départ */
  const carte = async g => { if (!g) return; const [{ data: ab }, { data: pr }, { data: dm }] = await Promise.all([sb.from("statuts_jour").select("statut").eq("matricule", g.matricule).gte("jour", ymd(new Date(Date.now() - 30 * 864e5))), sb.from("prets_avances").select("montant,nb_echeances,echeances_payees,statut").eq("matricule", g.matricule).eq("statut", "en_cours"), sb.from("discipline").select("ref,type,statut").eq("matricule", g.matricule).order("created_at", { ascending: false }).limit(3)]);
    const c = k => (ab || []).filter(x => x.statut == k).length, rest = (pr || []).reduce((t, x) => t + Math.round(x.montant / x.nb_echeances) * (x.nb_echeances - (x.echeances_payees || 0)), 0), nni = NNI[g.matricule]?.nni;
    $("#dpC").innerHTML = `<div class="card" style="margin:8px 0;padding:10px 12px;border-left:4px solid var(--p)"><div class="row"><b style="font-size:16px">${E(g.nom)}</b><span class="bd info">${E(g.matricule)}</span></div>
<div class="m">${E(g.fonction || "Agent")} · ${E(equipeNomLong(g.equipe || ""))}${g.service ? " · " + E(g.service) : ""}</div>
<div class="fc" style="margin-top:6px;font-size:14px"><div>🪪 Badge : <b>${E(g.badge || g.zone || "—")}</b></div><div>📞 <b>${E(g.tel || "—")}</b></div><div>📅 Embauché(e) : <b>${g.date_embauche ? fd(g.date_embauche) + " (" + anc(g.date_embauche) + ")" : "non renseigné"}</b></div>${nni ? `<div>NNI : <b>${E(nni)}</b></div>` : ""}</div>
<div class="m" style="margin-top:4px">30 derniers jours : ${c("nj")} absence(s) non justifiée(s) · ${c("j")} justifiée(s) · ${c("c")} jour(s) de congé · ${c("mp")} jour(s) de mise à pied</div>
${rest ? `<div class="al" style="margin-top:6px">💰 Prêt / avance en cours : <b>${mru(rest)}</b> restant à rembourser — à régler avec le solde de tout compte.</div>` : ""}${(dm || []).length ? `<div class="m">⚖️ Dossiers disciplinaires récents : ${dm.map(x => E(x.ref)).join(", ")}</div>` : ""}</div>`;
    $("#dpF").style.display = ""; $("#dpOk").disabled = false; };
  if (a) carte(a); else agPick("#dpA", "#dpL", g => carte(g));
  $("#dpM").onchange = () => { const v = $("#dpM").value, t = /^Transfert/.test(v), o = v == "Autre"; $("#dpT").style.display = t ? "" : "none"; $("#dpXl").textContent = t ? "Vers quel service / site ? (obligatoire)" : o ? "Décrivez la nature du départ (obligatoire)" : "Précision (facultatif)"; $("#dpX").placeholder = t ? "Ex. : Manutention M2, site CHN…" : o ? "Nature du départ" : "Détails utiles"; };
  $("#dpOk").onclick = async () => { const m = a ? a.matricule : $("#dpA").dataset.m, ag = a || AG.find(x => x.matricule == m); if (!m) return toast("Choisissez l’agent");
    if (/^Transfert/.test($("#dpM").value) && document.querySelector('input[name="dptr"]:checked')?.value == "garder") { mdClose(); toast("Changement d’affectation : modifiez le site et l’équipe dans la fiche (pas de départ enregistré)"); return agForm(m); } const d = $("#dpD").value, nat = $("#dpM").value, px = $("#dpX").value.trim(); if (!nat) return toast("Choisissez la nature du départ"); if ((/^Transfert/.test(nat) || nat == "Autre") && !px) return toast(/^Transfert/.test(nat) ? "Précisez le service ou le site de destination" : "Décrivez la nature du départ"); const mo = [nat, px].filter(Boolean).join(" — ");
    if (!confirm(`Confirmer le départ de ${ag?.nom || m} au ${fd(d)} ?`)) return; const b = $("#dpOk"); b.disabled = true; b.textContent = "Enregistrement…";
    const { error } = await sb.rpc("agent_depart", { p_matricule: m, p_date: d, p_motif: mo }); if (error) { b.disabled = false; b.textContent = "Enregistrer le départ"; return toast("Refusé : " + error.message); }
    let msg = "Départ enregistré"; if (ag && !/^ASECNA/.test(ag.equipe || "") && !ag.site) { try { const r = await clsAppliquer(/^Manut/.test(ag.equipe || "") ? "M" : "N", wb => clsDepart(wb, ag, d, mo)); msg += r.nom ? ` · classeur enregistré : ${r.nom}` : " · agent absent du classeur"; } catch (x) { msg += " · classeur NON mis à jour : " + x.message; } }
    mdClose(); await loadAG(); toast(msg); draw(1); }; }
async function exEmployes() { let { data } = await sb.from("agents").select("matricule,nom,equipe,date_depart,motif_depart,tel,site").eq("actif", false).order("date_depart", { ascending: false, nullsFirst: false }); if (SUPAINO()) data = (data || []).filter(siteOk);
  mdOpen(`<div class="row"><h2>🗄 Anciens employés (${(data || []).length})</h2><button type="button" class="btn" id="no">✕</button></div>${(data || []).map(x => `<div class="li"><div><span class="lk" data-a="fiche" data-m="${E(x.matricule)}">${E(x.nom)}</span><div class="m">${E(x.matricule)} · ${E(equipeNomLong(x.equipe || ""))}${x.tel ? " · " + E(x.tel) : ""}</div></div><div class="m" style="text-align:right">${x.date_depart ? "parti le " + fd(x.date_depart) : ""}${x.motif_depart ? "<br>" + E(x.motif_depart) : ""}</div></div>`).join("") || '<div class="m">Aucun.</div>'}`); $("#no").onclick = mdClose; }
async function infComp(m) { const a = AG.find(x => x.matricule == m); if (!a) return; const nni = NNIR.includes(ME.role);
  mdOpen(`<div class="row"><h2>✏️ Compléter — ${E(a.nom)}</h2><button type="button" class="btn" id="no">✕</button></div><div class="m">Matricule ${E(a.matricule)} · ${E(equipeNomLong(a.equipe || ""))}. L’enregistrement met à jour le dossier de l’agent et le classeur ${/^Manut/.test(a.equipe || "") ? "Manutention" : "Nettoyage"} sur Drive (nouvelle version datée du jour ; l’ancienne reste dans le dossier).</div>
<label>Téléphone</label><input id="icT" inputmode="tel" value="${E(a.tel || "")}"><label>N° de badge</label><input id="icB" inputmode="numeric" value="${E(a.badge || "")}"><label>Date d’embauche</label><input id="icE" type="date" value="${E(a.date_embauche || "")}">${nni ? `<label>NNI</label><input id="icN" inputmode="numeric" value="${E(NNI[m]?.nni || "")}">` : ""}
<div class="row" style="justify-content:flex-end;gap:6px"><button type="button" class="btn" id="no2">Annuler</button><button type="button" class="btn p" id="icOk">Enregistrer</button></div>`);
  $("#no").onclick = $("#no2").onclick = mdClose;
  $("#icOk").onclick = async () => { const b = $("#icOk"), t = $("#icT").value.replace(/\s+/g, " ").trim(), bg = $("#icB").value.trim(), e = $("#icE").value, n = $("#icN") ? $("#icN").value.replace(/\D/g, "") : "";
    if (n && n.length != 10) return toast("Le NNI comporte 10 chiffres");
    const conflict=epsIdentiteLocale(m,n||NNI[m]?.nni,[t,a.tel2,a.tel3]);
    if(conflict)return epsErreurFiche(conflict,b);
    const ch = {}, up = {}; if (t != (a.tel || "")) { ch.tel = t || null; up.tel = t || null; } if (bg != (a.badge || "")) { ch.badge = bg || null; up.badge = bg || null; } if (e != (a.date_embauche || "")) { ch.emb = e || null; up.date_embauche = e || null; } if (nni && n && n != (NNI[m]?.nni || "")) ch.nni = n;
    if (!Object.keys(ch).length) return toast("Aucune modification");
    b.disabled = true; b.textContent = "Dossier…";
    if (Object.keys(up).length) { const { error } = await sb.from("agents").update(up).eq("matricule", m); if (error) { b.disabled = false; b.textContent = "Enregistrer"; return epsErreurFiche(error,b); } }
    if (ch.nni) { const { error } = await sb.from("agents_nni").upsert({ matricule: m, nni: ch.nni, a_confirmer: false }); if (error) { b.disabled = false; b.textContent = "Enregistrer"; return epsErreurFiche(error,b); } }
    b.textContent = "Classeur Drive…"; let msg = "Dossier mis à jour";
    try { const r = await clsMajAgent(a, ch); msg += r.nom ? ` · classeur enregistré : ${r.nom} (${r.faits.join(", ")})` : " · le classeur n’a pas de colonne pour ces informations"; } catch (x) { msg += " · classeur NON mis à jour : " + x.message; }
    mdClose(); await loadAG(); toast(msg); draw(1); }; }
V.eff = async () => {
  if (EQS.length && NAVH[NAVH.length - 1] != "eff") EQS = []; if (EQS.length) return EQS[EQS.length - 1] == "*" ? eqListe() : eqPage(EQS[EQS.length - 1]);
  const ifc = (await demCard().catch(() => "")) + (await infosCard().catch(() => ""));
  const o = (k, l, key) => `<select data-f="${k}"><option value="">${l}</option>${[...new Set(AG.map(a => a[key]))].map(x => `<option value="${E(x)}" ${F[k] == x ? "selected" : ""}>${E(key == "equipe" ? equipeNomLong(x) : x)}</option>`).join("")}</select>`;
  return head("Effectifs & annuaire", `${AG.length} agents · identifiant officiel : matricule`, `<div style="display:flex;gap:6px;flex-wrap:wrap">${CLL.includes(ME.role) ? `<button class="btn" data-a="clsouvrir">📗 Classeur</button>` : ""}<button class="btn" data-a="eqopen" data-e="*">👥 Équipes</button><button class="btn" data-a="exemp">🗄 Anciens employés</button>${AGW.includes(ME.role) ? `<button class="btn p" data-a="agmaj">✏️ Mettre à jour</button>` : ""}</div>`) + ifc + `<div class="card" style="display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr))"><input id="fq" placeholder="Matricule, badge, téléphone, nom…" value="${E(F.q)}">${o("eq", "Toutes les équipes", "equipe")}<select data-f="sv"><option value="">Tous les services</option><option value="@N" ${F.sv == "@N" ? "selected" : ""}>🧹 Nettoyage</option><option value="@M" ${F.sv == "@M" ? "selected" : ""}>🧳 Manutention</option><option disabled>──────────</option>${[...new Set(AG.map(a => a.service).filter(Boolean))].sort().map(x => `<option ${F.sv == x ? "selected" : ""}>${E(x)}</option>`).join("")}</select><select data-f="st"><option value="">Présence : tous</option><option value="p" ${F.st == "p" ? "selected" : ""}>Présents</option><option value="a" ${F.st == "a" ? "selected" : ""}>Absents</option><option value="h" ${F.st == "h" ? "selected" : ""}>Hors shift</option></select><select data-f="bd"><option value="">Badge : tous</option><option value="a" ${F.bd == "a" ? "selected" : ""}>Avec badge</option><option value="perm" ${F.bd == "perm" ? "selected" : ""}>Badge permanent</option><option value="prov" ${F.bd == "prov" ? "selected" : ""}>Badge provisoire</option><option value="dup" ${F.bd == "dup" ? "selected" : ""}>Duplicata</option><option value="exp" ${F.bd == "exp" ? "selected" : ""}>Badge expiré</option><option value="s" ${F.bd == "s" ? "selected" : ""}>Sans badge</option></select></div><div id="el">${eT()}</div>`;
};

/* ---------- Situations à suivre (absentéisme) ---------- */
let PM = "", PSD = null, SF = { dp: "", g: "", sv: "", per: "30", seuil: "1", et: "", du: "", au: "", vue: "" };
const sfPer = () => SF.per == "perso" ? { d: SF.du || ymd(Date.now() - 30 * 864e5), f: SF.au || today() } : { d: ymd(Date.now() - +SF.per * 864e5), f: "" };
const sfLab = () => { const p = sfPer(); return SF.per == "perso" ? `du ${fd(p.d)} au ${fd(p.f)}` : SF.per == "7" ? "7 derniers jours (1 semaine)" : SF.per + " derniers jours"; };
const skp = (t, v, s, cl, a) => `<div class="card"${a ? ` ${a} style="cursor:pointer" role="button"` : ""}><div class="m">${t}${a ? ' <span style="float:right">›</span>' : ""}</div><div class="k" ${cl ? `style="color:${cl}"` : ""}>${v}</div><div class="m">${s || ""}</div></div>`;
async function presSuivi() {
  const dOk = (ACC[ME.role] || []).includes("disc");
  const pp = sfPer(), pk = pp.d + "|" + pp.f;
  if (!PSD || PSD.per != pk || Date.now() - PSD.t > 120000) {
    const since = pp.d;
    const [rows, su, dc] = await Promise.all([allRows(() => { let q = sb.from("statuts_jour").select("jour,matricule,statut,cas_clos").gte("jour", since); if (pp.f) q = q.lte("jour", pp.f); return q.order("jour", { ascending: false }); }), sb.from("suivi_absences").select("*"), dOk ? sb.from("discipline").select("matricule") : { data: [] }]);
    const sui = {}; (su.data || []).forEach(x => sui[x.matricule] = x);
    const dcn = {}; (dc.data || []).forEach(x => dcn[x.matricule] = (dcn[x.matricule] || 0) + 1);
    const njDates={};
    rows.forEach(r=>{if(r.statut==="nj"){
      const z=njDates[r.matricule] ||= {last:r.jour};
      if(!r.cas_clos&&!z.open) z.open=r.jour;
    }});
    PSD = { per: pk, t: Date.now(), rows, sui, dcn, njDates };
  }
  const S = {}; PSD.rows.forEach(r => { const x = S[r.matricule] = S[r.matricule] || { nj: 0, j: 0, c: 0, mp: 0, last: null }; if (x[r.statut] != null) x[r.statut]++; if ((r.statut == "nj" || r.statut == "j") && (!x.last || r.jour > x.last)) x.last = r.jour; });
  const z = { nj: 0, j: 0, c: 0, mp: 0, last: null };
  const hit = (a, x) => { const sv = PSD.sui[a.matricule], open = sv && sv.etat != "regularise"; const q = SF.seuil == "t" ? x.nj + x.j >= 1 : x.nj >= +SF.seuil; return q || open; };
  const base = AG.filter(a => { const x = S[a.matricule] || z; return hit(a, x); });
  const inDp = a => !SF.dp || grpOf(a).dp == SF.dp;
  const L = base.filter(a => inDp(a) && (!SF.g || grpOf(a).g == SF.g) && (!SF.sv || a.service == SF.sv) && (!SF.et || (SF.et == "aucun" ? !PSD.sui[a.matricule] : SF.et == "ouvert" ? PSD.sui[a.matricule]?.etat != "regularise" : PSD.sui[a.matricule]?.etat == SF.et)));
  const chip = (k, v, l) => `<button type="button" class="btn${SF[k] == v ? " p" : ""}" data-a="sf" data-k="${k}" data-v="${v}">${l}</button>`;
  const grs = ["Groupe 1", "Groupe 2", "Groupe 3", ...(SF.dp != "Manutention" && SF.dp != "Chauffeurs" ? ["Journée (N4)", "Superviseurs nettoyage"] : []), ...(!SF.dp || SF.dp == "Chauffeurs" ? ["Chauffeurs"] : [])].filter(g => SF.dp != "Chauffeurs" || g == "Chauffeurs");
  const svs = [...new Set(AG.filter(inDp).map(a => a.service))].sort();
  const sel = (k, opts) => `<select data-sf="${k}">${opts.map(([v, l]) => `<option value="${v}" ${SF[k] == v ? "selected" : ""}>${E(l)}</option>`).join("")}</select>`;
  const tnj = L.reduce((n, a) => n + (S[a.matricule]?.nj || 0), 0), nOpen = L.filter(a => { const s = PSD.sui[a.matricule]; return !s || s.etat != "regularise"; }).length, nReg = L.length - nOpen;
  const row = a => { const x = S[a.matricule] || z, sv = PSD.sui[a.matricule], g = grpOf(a), tl = a.tel ? a.tel.replace(/\s/g, "") : "", njd=PSD.njDates?.[a.matricule]; return `<tr><td><span class="lk" data-a="fiche" data-m="${E(a.matricule)}">${E(a.nom)}</span> <span class="m">${E(a.matricule)}</span></td><td>${g.c}</td><td>${E(a.service)}</td><td><span class="bd ${x.nj > 1 ? "bad" : x.nj ? "warn" : "info"}">${x.nj}</span></td><td>${x.j}</td><td>${x.mp}</td>${dOk ? `<td>${PSD.dcn[a.matricule] || 0}</td>` : ""}<td>${x.last ? fd(x.last) : "—"}</td><td>${njd ? `<button title="Suivi du shift" class="bd ${njd.open?"bad":"ok"}" data-a="pnj" data-day="${E(njd.open||njd.last)}" data-mat="${E(a.matricule)}">${njd.open?"À suivre":"Clôturé"} · ${fd(njd.open||njd.last)}</button>` : ""}${sv ? ` <span title="Suivi global de l’agent" class="bd ${SE[sv.etat][1]}">${SE[sv.etat][0]}</span>` : njd ? "" : '<span class="bd bad">À suivre</span>'}</td><td style="white-space:nowrap">${tl ? `<a href="tel:${E(tl)}" title="Appeler">📞</a> <a href="https://wa.me/222${dg(a.tel)}" target="_blank" rel="noopener" title="WhatsApp">💬</a>` : "—"}</td></tr>`; };
  const ord = ["Groupe 1", "Groupe 2", "Groupe 3", "Journée (N4)", "Superviseurs nettoyage", "Chauffeurs", "Rotatifs", "Équipe à préciser"];
  const rang = () => { const R = [...L].sort((p, q) => (S[q.matricule]?.nj || 0) - (S[p.matricule]?.nj || 0) || ((S[q.matricule]?.j || 0) + (S[q.matricule]?.mp || 0)) - ((S[p.matricule]?.j || 0) + (S[p.matricule]?.mp || 0))); return R.length ? `<div class="card sc"><h2>🏆 Classement des absences <span class="m">— ${R.length} agent${R.length > 1 ? "s" : ""}, du plus absent au moins absent</span></h2><table><tr><th>Agent</th><th>Équipe</th><th>Service</th><th>NJ</th><th>Justifiées</th><th>MAP</th>${dOk ? "<th>Dossiers disc.</th>" : ""}<th>Dernière abs.</th><th>Suivi</th><th>Contact</th></tr>${R.map(row).join("")}</table></div>` : ""; };
  const sec = SF.vue == "rang" ? rang() : ord.map(g => { const R = L.filter(a => grpOf(a).g == g).sort((p, q) => (S[q.matricule]?.nj || 0) - (S[p.matricule]?.nj || 0) || (S[q.matricule]?.j || 0) - (S[p.matricule]?.j || 0)); if (!R.length) return ""; return `<div class="card sc"><h2>${eqLab(g)} <span class="m">— ${R.length} agent${R.length > 1 ? "s" : ""}</span></h2><table><tr><th>Agent</th><th>Équipe</th><th>Service</th><th>NJ</th><th>Justifiées</th><th>MAP</th>${dOk ? "<th>Dossiers disc.</th>" : ""}<th>Dernière abs.</th><th>Suivi</th><th>Contact</th></tr>${R.map(row).join("")}</table></div>`; }).join("");
  return head("📌 Situations à suivre", `Agents absentéistes et situations à régulariser — ${sfLab()}`, `<button class="btn" data-a="pmode" data-v="">← Situation du jour</button>`)
    + `<div class="card" style="display:flex;flex-direction:column;gap:8px"><div class="row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap">${chip("dp", "", "Tous services")}${chip("dp", "Nettoyage", "Nettoyage")}${chip("dp", "Manutention", "Manutention")}${chip("dp", "Chauffeurs", "Chauffeurs")}</div>
<div class="row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap">${chip("vue", "", "Par équipe")}${chip("vue", "rang", "🏆 Classement")}</div>
<div class="row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap">${chip("g", "", "Toutes les équipes")}${grs.map(g => chip("g", g, eqLab(g))).join("")}</div>
<div style="display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${sel("sv", [["", "Tous les sous-services"], ...svs.map(x => [x, x])])}${sel("per", [["7", "7 derniers jours (1 semaine)"], ["30", "30 derniers jours"], ["60", "60 derniers jours"], ["90", "90 derniers jours"], ["perso", "Période personnalisée…"]])}${SF.per == "perso" ? `<label style="display:flex;gap:6px;align-items:center;margin:0">Du <input type="date" data-sf="du" value="${E(pp.d)}" max="${today()}"></label><label style="display:flex;gap:6px;align-items:center;margin:0">au <input type="date" data-sf="au" value="${E(pp.f)}" max="${today()}"></label>` : ""}${sel("seuil", [["1", "≥ 1 abs. non justifiée"], ["2", "≥ 2 abs. non justifiées"], ["3", "≥ 3 abs. non justifiées"], ["t", "Toute absence (hors congé)"]])}${sel("et", [["", "Suivi : tous"], ["aucun", "Suivi : non ouvert"], ["ouvert", "Suivi : non régularisé"], ...Object.entries(SE).map(([k, v]) => [k, "Suivi : " + v[0]])])}</div></div>`
    + `<div class="g">${skp("Agents listés", L.length, `${SF.seuil == "t" ? "au moins 1 absence" : "≥ " + SF.seuil + " abs. non justifiée" + (SF.seuil > 1 ? "s" : "")} sur la période, ou suivi encore ouvert${SF.et ? " · filtre suivi actif" : ""}`, "", `data-a="sfet" data-v=""`)}${skp("Abs. non justifiées", tnj, "cumul sur la période · voir le détail", tnj ? "#e11d48" : "", `data-a="pnj"`)}${skp("À traiter", nOpen, "suivi non régularisé", nOpen ? "#d97706" : "", `data-a="sfet" data-v="ouvert"`)}${skp("Régularisés", nReg, "situation close", "", `data-a="sfet" data-v="regularise"`)}</div>`
    + (sec || `<div class="card m">Aucun agent ne correspond à ces critères.</div>`)
    + `<div class="m">Touchez un nom pour ouvrir la carte de l’agent (appel, WhatsApp, embauche, antécédents, suivi). Un agent reste listé tant que son suivi n’est pas « Régularisé », même sous le seuil.</div>`;
}
/* Suivi d'une absence par jour et par matricule. Seul le conteneur est mis en cache. */
let PMB = "", NJDAY = "", NJFOCUS = "";
function presNJ(){ return '<div id="epsNjHost"></div>'; }
function mountNj(host){
 const shadow=host.attachShadow({mode:'open'}),$=id=>shadow.getElementById(id);
 shadow.innerHTML="<style>\n:host{display:block;color-scheme:light;--bg:transparent;--s:white;--b:#cbdaef;--m:#536b8f;--t:#13294f;--red:#b52d25;--p:#2263c4;--pl:#e1ecfb;--n:#2358a8;--n2:#1b4890;--sh:0 2px 9px #1b489217;margin:0;color:var(--t);background:var(--bg);font:14px/1.4 system-ui,-apple-system,\"Segoe UI\",sans-serif}\n*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}button,input,select,textarea{font:inherit;color:inherit}button{border:0;cursor:pointer;background:none;padding:0;font-weight:650}button:disabled{cursor:default}button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid #78adff;outline-offset:2px}\nstrong,b{font-weight:730}h1,h2,h3,p{margin:0}h1{font-size:clamp(20px,5vw,23px);line-height:1.25;letter-spacing:-.65px}h2{font-size:16px;letter-spacing:-.3px}h3{font-size:14px}\nsvg{width:18px;height:18px;stroke:currentColor;stroke-width:1.85;fill:none;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;vertical-align:middle}\n.flex,.row,.btn,.status,.muted,.label,.daynav{display:flex;align-items:center;gap:7px}.row{justify-content:space-between}.muted{font-size:12px;color:var(--m)}.row>*{min-width:0}.btn,.status{justify-content:center;min-height:40px;border-radius:11px;font-size:13px;font-weight:680;border:1px solid var(--b);background:white;padding:7px 11px;line-height:1.22;text-align:center}\n.btn.primary{color:white;background:#2263c4;border-color:#2263c4}.btn.dark{color:white;background:#16448d;border-color:#16448d}.btn:disabled{background:#eaeff6;color:#667995;border-color:#e0e7f0}.btn:active:not(:disabled),.status:active{transform:scale(.985)}.full{width:100%}.link{color:#1d5eb6;font-weight:670;font-size:12.5px;min-height:32px}.box{background:white;border:1px solid var(--b);border-radius:16px;box-shadow:var(--sh);padding:13px}\nheader{color:#fff;background:linear-gradient(108deg,#1b478e,#2264bc)}.wrap{max-width:1020px;margin:auto;padding-inline:14px}header .wrap{min-height:54px}.brand{gap:9px;font-size:15px;letter-spacing:-.2px}.word{font-size:13px;letter-spacing:.8px;font-weight:830;white-space:nowrap}.sep{height:18px;border-left:1px solid #ffffff60}.demo{font-size:10.5px;letter-spacing:.25px;font-weight:670;color:white;border-radius:7px;background:#ffffff1c;border:1px solid #ffffff4f;padding:4px 8px}\nmain{padding-top:16px;padding-bottom:18px}main>h1{margin:0 0 13px}.calendar{padding:12px 12px 10px}.daynav{display:grid;grid-template-columns:36px minmax(0,1fr) 36px;gap:6px}.arrow,.pick{display:flex;align-items:center;justify-content:center;height:36px;gap:7px;border-radius:10px}.arrow{border:1px solid var(--b);color:#1f5198}.arrow:disabled{color:#bac6d9}.pick{font-weight:740;font-size:15px;letter-spacing:-.22px;position:relative;white-space:nowrap;overflow:hidden}.pick svg{color:#2763bc}.pick input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}.pick input::-webkit-calendar-picker-indicator{position:absolute;width:100%;height:100%;inset:0;cursor:pointer}.pick:focus-within{outline:2px solid #79aefa}\n.dys{display:flex;gap:8px;overflow-x:auto;padding:10px 24px 4px 4px;scroll-snap-type:x proximity;scrollbar-width:none}.dys::-webkit-scrollbar{display:none}\n.dy{flex:0 0 auto;min-width:56px;scroll-snap-align:start;border:1px solid var(--b);background:var(--s);color:var(--t);border-radius:14px;padding:8px;text-align:center;font:600 12px system-ui;cursor:pointer;position:relative;transition:transform .25s var(--sp)}\n.dy b{display:block;font-size:17px}.dy.on{background:var(--p);border-color:var(--p);color:#fff}.dy i{position:absolute;top:-4px;right:-4px;background:var(--red);color:#fff;border-radius:9px;font:700 10px system-ui;padding:1px 5px;font-style:normal}\n.shd{position:relative;margin-top:10px;padding-bottom:6px}.shd .dy small{display:block;font-size:10px;opacity:.8}.shd .dy.fut{border-style:dashed}.shd .dy.td:not(.on){border-color:var(--p);color:var(--p)}\n.dys.shd{padding:10px 0 4px;margin:0;gap:6px}.dy{min-width:0;flex:0 0 calc((100% - 24px)/5);padding:7px 0;border-radius:12px;color:#4a6182;background:#f8fafd;font-size:11px;line-height:1.25}.dy.on{box-shadow:0 3px 7px #245daf26;background:#2566c7}.dy b{font-size:18px;margin:2px 0}.shd .dy small{font-size:10px;opacity:.95}.dy i{right:1px;top:-7px;font-size:10px;border:1px solid white;background:#c13939;min-width:17px;line-height:15px;padding:0 3px}\n.below{margin:6px 1px 0;line-height:1.3}.below .link{font-size:11.5px;min-height:24px}.below .muted{font-size:11.5px;gap:5px}.below svg{width:15px;height:15px}.hint{font-size:11.5px;color:#536989;line-height:1.5}.little{display:inline-flex;align-items:center;color:#be3939;font-weight:750;gap:5px}.little:before{content:\"\";width:7px;height:7px;border-radius:50%;background:currentColor}\n.summary{margin:14px 2px 10px}.summary h2{font-size:15px}.summary .count{font-size:12px;font-weight:680;color:#17654c}\n.track{height:5px;border-radius:99px;background:#dfe6f1;overflow:hidden;margin:8px 0 1px}.track span{height:100%;background:#17936d;border-radius:99px;display:block}\n.toolbar{display:flex;gap:6px;align-items:center;justify-content:space-between;margin:0 0 10px}.chips{border:1px solid #d8e4f4;display:flex;padding:3px;background:#eaf0f8;gap:1px;border-radius:11px;min-width:0}.chips button{color:var(--m);font-size:12px;min-height:30px;padding:4px 9px;white-space:nowrap;border-radius:8px}.chips .sel{color:#184e9f;box-shadow:0 2px 5px #25477513;background:white}\n.filter{font-size:12px;color:#235195;white-space:nowrap;border:1px solid #d6dfed;border-radius:10px;background:white;min-height:36px;padding:5px 10px;justify-content:center}.filter svg{width:15px}.list{display:grid;gap:9px}.person{padding:12px 13px}.name{font-weight:740;font-size:15px;color:#164e9e;text-align:left;letter-spacing:-.16px;max-width:100%;line-height:1.28;overflow-wrap:anywhere}.meta{font-size:12px;color:var(--m);margin-top:4px}.person .row{align-items:center;gap:6px}.identity{flex:1}\n.status{flex:none;min-height:35px;font-size:12.5px;gap:5px;padding:7px 9px;border-radius:10px}.status svg{width:15px;height:15px;stroke-width:2.4}\n.open{background:#fff0ef;color:#af2e32;border-color:#ffd3d1}.active{background:#fff6df;color:#905308;border-color:#f5deaa}.closed{background:#e6f7ee;color:#0c7350;border-color:#c3ead8}\n.tools{display:flex;align-items:center;gap:7px;margin-top:10px}.tools button{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:34px;border-radius:9px;font-size:12px;background:#f6f9fe;border:1px solid #dee7f4;padding:5px 9px;font-weight:640;color:#264f8e;flex:1}.tools svg{height:16px;width:16px}.tools .wa{color:#0a7450;background:#eefaf5;border-color:#d7eee5}.tools .more{color:#1859aa}\n.last{margin-top:8px;color:#4f6382;font-size:12px;overflow-wrap:anywhere}.last b{color:#2e496a}.last .dt{color:#60728b;margin-left:2px}\n.final{margin-top:12px}.final .btn{width:100%;min-height:44px;font-size:14px}.final .hint{text-align:center;margin-top:5px}.done{background:#e7f7f0;border:1px solid #bce6d2;border-radius:13px;padding:12px;color:#10644b}.done .muted{color:#2b705c;margin-top:4px}.done button{margin-top:10px;color:var(--t)}\n.foot{display:flex;align-items:center;justify-content:space-between;margin-top:9px;gap:6px;color:var(--m);font-size:11px}.foot button{font-size:11.5px}\n.empty{text-align:center;padding:28px 14px}.empty svg{width:26px;height:26px;color:var(--p);margin-bottom:10px}.empty p{margin-top:6px}\n@media(min-width:800px){.layout{display:grid;grid-template-columns:340px 1fr;gap:20px;align-items:start}.wrap{padding-inline:22px}.left{position:sticky;top:18px}.right{margin-top:-3px}.person{padding:15px}.tools{max-width:400px}.tools button{min-height:38px}main{padding-top:26px}main>h1{margin-bottom:20px}.foot{margin-top:22px}}\n@media(max-width:355px){.wrap{padding-inline:9px}.box{padding:11px}.pick{font-size:13px}.tools{gap:4px}.tools button{padding:5px;font-size:11.5px}.chips button{padding:4px 6px;font-size:11px}.status{font-size:11.5px;padding:7px}.brand{font-size:14px}.below .muted,.below .link{font-size:10.8px}}\n\n\ndialog{border:none;padding:0;margin:auto auto 0;width:min(100%,480px);max-width:100%;max-height:96dvh;overflow:auto;background:white;border-radius:24px 24px 0 0;box-shadow:0 -12px 40px #10274f22;color:var(--t);overscroll-behavior:contain}dialog::backdrop{background:#10284972;backdrop-filter:blur(2px)}body:has(dialog[open]){overflow:hidden}\n.sheet{padding:12px 18px calc(17px + env(safe-area-inset-bottom))}.handle{width:38px;margin:0 auto 9px;border-radius:12px;background:#d9e2ef;height:4px}.sheet h2{font-size:19px;letter-spacing:-.55px}.x{width:34px;height:34px;border-radius:50%;color:#456184;display:grid;place-items:center;background:#f2f5fa;flex-shrink:0}.sheet h3{font-size:15px}.who{margin:12px 0;padding:12px 13px;background:#eff5ff;border-radius:12px}.who h3{color:#194b94}.who .meta{color:#405e80;font-size:12px}.field{display:block;margin-top:13px}label .label,.label{font-weight:680;font-size:13px;margin-bottom:5px}\nselect,textarea,input[type=datetime-local]{display:block;width:100%;min-width:0;max-width:100%;padding:10px 11px;background:#fff;border:1px solid #c8d6e9;border-radius:11px;min-height:44px;font-size:16px;line-height:1.35}textarea{resize:vertical;min-height:88px}textarea::placeholder{color:#687d9a;font-size:14px}.selbox{display:block;position:relative}.selbox select{appearance:none;-webkit-appearance:none;padding-right:29px;text-overflow:ellipsis}.selbox svg{position:absolute;pointer-events:none;right:10px;top:13px;color:#395b8c}\n.notice{padding:11px;background:#edf4fe;border-radius:11px;color:#234f8e;font-size:12.5px;margin:12px 0 0;line-height:1.5}.notice svg{margin-right:5px}.sheet .actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:15px}.sheet .btn{min-height:44px}.actions .btn{padding:7px 5px}.hist{margin-top:14px;border-top:1px solid #e0e8f4;padding-top:10px;font-size:12.5px}.hist summary{cursor:pointer;font-weight:670;color:#1d529e}.item{padding:8px 0}.item+.item{border-top:1px solid #e5ecf6}.item p,.text{font-size:13px;line-height:1.55;margin-top:5px;overflow-wrap:anywhere;white-space:pre-line}.item .meta{font-size:11.6px;margin:4px 0 1px}.copy{margin-top:11px;white-space:pre-line;color:#385778;background:#f4f7fc;border:1px solid var(--b);border-radius:12px;padding:12px 13px;font-size:13px;line-height:1.6;overflow-wrap:anywhere}\n.error{color:#ab2f24;font-size:13px;font-weight:630;margin-top:8px}.error:empty{display:none}.sheet h2+div{flex-shrink:0}.stack{display:grid;gap:7px;margin-top:12px}.stack button{justify-content:flex-start;gap:10px;font-size:14px;text-align:left}.sheet p.hint{margin-top:8px}.sheet ul{margin:6px 0 0;padding-left:16px}.sheet details summary{line-height:24px}.pad{margin-top:13px}.successIcon{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;color:#117453;background:#e4f8ee}.small{font-size:12px}.sign{background:#fff3dd;color:#865615}.sign svg{width:16px}.cap{font-weight:700;letter-spacing:.3px;font-size:11px;color:#536b8c;text-transform:uppercase}\n@media(min-width:610px){dialog{margin:auto;border-radius:20px;max-height:95dvh}.sheet{padding:21px 22px}.handle{display:none}}\n\n.wrap{padding:4px 0 16px}.left,.right,.layout,.who,.box{min-width:0}.name,.item,.who,.muted,.meta{overflow-wrap:anywhere}\n.tools button:disabled{opacity:.55}.nj-msg{margin:8px 0}.list article:target{outline:2px solid var(--p)}\n@media(min-width:800px){.layout{grid-template-columns:minmax(246px,39%) minmax(0,1fr)}}\n@media(max-width:960px){.layout{display:block}.left{position:static}.right{margin-top:10px}}\n@media(max-width:410px){.chips button,.toolbar button{font-size:12px;padding-inline:7px}.tools button{font-size:12px;padding-inline:6px}.tools{gap:4px}.box{padding:10px}.toolbar{flex-wrap:wrap}}\n</style><main class=\"wrap\"><h1>Absences non justifiées</h1><div class=\"layout\">\n<section class=\"left\"><div class=\"box calendar\">\n<div class=\"daynav\"><button id=\"prev\" class=\"arrow\" aria-label=\"Shift précédent\"></button><label class=\"pick\"><span id=\"dateIcon\"></span><span id=\"dateLabel\"></span><input id=\"date\" type=\"date\" aria-label=\"Choisir un shift passé\"  min=\"2000-01-01\"></label><button id=\"next\" class=\"arrow\" aria-label=\"Shift suivant\"></button></div>\n<div class=\"dys shd\" id=\"days\" aria-label=\"Calendrier des shifts\"></div>\n<div class=\"row below\"><span id=\"period\" class=\"muted\"></span><button class=\"link\" id=\"today\">Shift en cours</button></div>\n</div><div class=\"summary\" aria-live=\"polite\" id=\"stats\"></div></section>\n<section class=\"right\"><div id=\"tools\" class=\"toolbar\"></div><div role=\"status\" id=\"njInfo\"></div><div id=\"list\" class=\"list\"></div><div id=\"total\" class=\"final\"></div>\n</section></div></main><dialog id=\"sheet\" aria-labelledby=\"title\"><div class=\"sheet\" id=\"panel\"></div></dialog>";
const ico={
left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
date:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 11h18m-14 4h2m3 0h2m3 0h.5M7 18h2m3 0h2"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',check:'<path d="m5 12 4 4L19 6"/>',
x:'<path d="M6 6l12 12M18 6 6 18"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.15"/>',
filter:'<path d="M4 7h9m4 0h3M4 17h3m4 0h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
tel:'<path d="M6 3H4.8A2 2 0 0 0 3 5.2C3.9 13.7 10.3 20 18.7 21a2 2 0 0 0 2.3-2v-3.2c0-.8-.6-1.5-1.4-1.6l-3.7-.9c-.7-.1-1.1.1-1.6.5L13 15.2c-2-.9-3.6-2.5-4.5-4.5L10 9c.4-.5.6-1 .4-1.6l-1-3A1.9 1.9 0 0 0 7.6 3Z"/>',
wa:'<path d="m3 21 1.3-4.8a9 9 0 1 1 3.6 3.6Z"/><path d="M9.4 8.1c-.7-.3-1.5.8-1 2.1.8 2.4 3.2 4.5 5.3 5.1 1.5.4 2.3-.5 2.1-1.2l-2-1-1 .8a8 8 0 0 1-2.6-2.6l.7-1.1Z"/>',
msg:'<path d="M6 18H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H12l-6 4Z"/><path d="M7 9h10M7 13h7"/>',
note:'<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1" fill="white"/><path d="M9 11h6m-6 4h5"/>',
lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>'};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ico[k]}</svg>`;
const e=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const now=ymd(shiftStart()), start=NJDAY&&NJDAY<=now?NJDAY:now, day=d=>new Date(d+'T08:00:00Z'), shift=(d,k)=>new Date(+day(d)+k*864e5).toISOString().slice(0,10);
const fmt=(d,o)=>day(d).toLocaleDateString('fr-FR',{timeZone:'UTC',...o}), short=d=>fmt(d,{day:'2-digit',month:'2-digit'}), long=d=>fmt(d,{day:'numeric',month:'long',year:'numeric'});
const actions=['Appelé','Convoqué','Reçu en entretien','Entendu','Mesure notifiée','Autre action'];
const results=['Contact établi','Injoignable','Convocation transmise','Entretien réalisé','Justificatif reçu','Absence justifiée','Absence non justifiée','Mesure notifiée','Autre résultat'];

let records={},selected=start,show='all',group='',drafts={},counts={},busy=false,seq=0;
const writable=()=>!!current()?.can_write&&!VUE;
$('date').max=now;
const time=t=>t?new Date(t).toLocaleString('fr-FR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'UTC'}).replace(/,? (\d\d):/,' à $1 h '):'';
const current=()=>records[selected], rows=()=>current()?.rows||[], pending=()=>rows().filter(a=>!a.done).length;
const key=a=>selected+'/'+a.id;
const phase=a=>a.done?'closed':a.logs.length?'active':'open';
const labels={closed:'Clôturé',open:'À suivre',active:'En cours'};
const escNote=o=>`<p>${e(o.n)}</p>`;
function drawDay(){
 $('date').value=selected;$('dateLabel').textContent=long(selected);$('next').disabled=selected===now;$('prev').disabled=selected==='2000-01-01';$('today').disabled=selected===now;$('today').textContent=selected===now?'En cours':'Shift en cours';
 $('period').innerHTML=icon('clock')+short(selected)+' 08 h → '+short(shift(selected,1))+' 08 h';
 const days=$('days');
 days.innerHTML=Array.from({length:15},(_,i)=>shift(selected,i-7)).filter(d=>d<=now&&d>='2000-01-01').map(d=>{
  const left=counts[d]||0;
  const wd=['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'][day(d).getUTCDay()];
  return `<button class="dy ${d===selected?'on':''} ${d===now?'td':''}" data-date="${d}" aria-pressed="${d===selected}" aria-label="${long(d)} · Équipe ${garde(day(d))} · ${left} à traiter">${d===now?'Auj.':wd}<b>${d.slice(8)}</b><small>Éq. ${garde(day(d))}</small>${left?`<i>${left}</i>`:''}</button>`
 }).join('');
 const active=days.querySelector('.on');days.scrollLeft=active.offsetLeft-(days.clientWidth-active.offsetWidth)/2
}

function renderData(data){
 if(!data||!Array.isArray(data.rows))throw Error('Données indisponibles');
 counts=data.counts||{};
 for(const a of data.rows){
  a.team=equipeNomLong(a.team);
  if(a.legacy)a.logs.push(a.legacy);
  a.logs.sort((x,y)=>new Date(x.time)-new Date(y.time));
  a.logs.forEach(o=>o.time=time(o.time));
  a.closedAt=time(a.closedAt)
 }
 if(data.closed)data.closed=[time(data.closed),data.closedBy].filter(Boolean).join(' · ');
 records={[selected]:data};draw();
 if(NJFOCUS){
  const b=$('a'+NJFOCUS);NJFOCUS='';
  if(b){b.scrollIntoView({block:'center'});b.click()}
 }
}
async function move(d){
 if(!d||d>now||d<'2000-01-01'||isNaN(day(d)))return drawDay();
 if(busy)return;
 const v=++seq;selected=NJDAY=d;group='';show='all';records={};drawDay();
 for(const k of ['list','tools','stats','total'])$(k).innerHTML='';
 $('njInfo').textContent='Chargement du shift…';
 try{
  const {data,error}=await sb.rpc('nj_suivi_lire',{p_jour:d});
  if(v!==seq||!host.isConnected)return;
  if(error)throw error;
  $('njInfo').textContent='';renderData(data)
 }catch(err){
  if(v!==seq||!host.isConnected)return;
  $('njInfo').innerHTML='<p class="error">Lecture impossible. Vérifiez votre connexion ou votre accès.</p><button class="link" id="retry">Réessayer</button>';
  $('retry').onclick=()=>move(d)
 }
}
$('dateIcon').innerHTML=icon('date');$('prev').innerHTML=icon('left');$('next').innerHTML=icon('right');
$('date').onchange=ev=>move(ev.target.value);$('prev').onclick=()=>move(shift(selected,-1));$('next').onclick=()=>move(shift(selected,1));$('today').onclick=()=>move(now);
$('days').onclick=ev=>{const el=ev.target.closest('[data-date]');if(el)move(el.dataset.date)};


function who(a){
 return `<div class="who"><h3>${e(a.name)}</h3><div class="meta">Mat. ${e(a.id)} · ${e(a.team)} · Shift du ${short(selected)}</div></div>`
}
function contacts(a){
 const button=(m,i,t)=>`<button class="${m}" data-person="${e(a.id)}" data-c="${m}" ${phone(a)?"":"disabled"} aria-label="${t} · ${e(a.name)}">${icon(i)}${t}</button>`;
 return `<div class="tools">${button('tel','tel','Appeler')}${button('msg','msg','Message')}${button('wa','wa','WhatsApp')}</div>`
}
function card(a){
 const last=a.logs.at(-1),state=phase(a);
 return `<article class="box person">
 <div class="row"><div class="identity"><button data-person="${e(a.id)}" data-c="agent" class="name">${e(a.name)}</button><div class="meta">Mat. ${e(a.id)} · ${e(a.team)}</div></div>
 <button class="status ${state}" data-person="${e(a.id)}" id="a${e(a.id)}" aria-label="${labels[state]} · ${e(a.name)}">${a.done?icon('check'):''}${labels[state]}${icon('right')}</button></div>
 ${last?`<div class="last"><b>${e(last.a)}</b> · ${e(last.r)} <span class="dt">· ${e(last.time.split(' à ').at(-1))}</span></div>`:''}
 ${a.done?`<button class="link" data-person="${e(a.id)}">Voir le compte rendu ${icon('right')}</button>`:contacts(a)}
 </article>`
}
function draw(){
 drawDay();
 const list=rows(),n=list.length,l=pending(),done=n-l,finished=current()?.closed;
 const visible=list.filter(a=>(show==='all'||(show==='open'?!a.done:a.done))&&(!group||group===a.team));
 $('stats').innerHTML=!n?'':`<div class="row"><h2>${n} absence${n>1?'s':''}</h2><div class="count">${done} cas clôturé${done>1?"s":""} sur ${n}</div></div><div class="track"><span style="width:${done/n*100}%"></span></div>`;
 $('tools').innerHTML=n&&!finished?`<div class="chips">${[['all','Tous'],['open','À traiter'],['done','Clôturés']].map(([v,k])=>`<button data-show="${v}" class="${show===v?'sel':''}" aria-pressed="${show===v}">${k} ${v==='all'?n:v==='open'?l:done}</button>`).join('')}</div><button id="filter" class="filter flex">${icon('filter')}${group?'Filtré':'Équipe'}</button>`:'';
 const empty=(title,note)=>`<div class="box empty">${icon('date')}<h3>${title}</h3><p class="hint">${note}</p></div>`;

 $('list').innerHTML= !current().available?empty('Aucun appel enregistré','Sélectionnez un autre shift.') : !n?empty('Aucune absence non justifiée','L’appel de ce shift ne signale aucun cas à traiter.') :
  (group?`<button class="link" id="removeFilter">${e(group)} · Effacer le filtre ×</button>`:'')+(visible.map(card).join('')||empty('Aucun cas dans cette sélection','Affichez tous les cas ou choisissez une autre équipe.'));
 $('total').innerHTML=!current().available?'':finished?`<div class="done"><div class="flex">${icon('check')}<b>Tâche clôturée · Shift du ${short(selected)}</b></div><div class="muted">${e(finished)}</div><button class="btn full" id="review">${icon('note')}Consulter le bilan du shift</button></div>`:
 !writable()?'<p class="hint">Consultation en lecture seule</p>':`<button class="btn primary" id="finish" ${l?'disabled':''}>${icon(l?'lock':'check')} Clôturer la tâche du shift</button><p class="hint">${l?(l===1?'Il reste 1 cas à traiter.':'Il reste '+l+' cas à traiter.')+(show!=='all'||group?' Tous les cas du shift comptent.':''):'Shift du '+short(selected)+' · '+(n?'Tous les cas sont clôturés.':'Aucun cas à traiter.')}</p>`;
}
$('tools').onclick=ev=>{
 const b=ev.target.closest('button');if(!b)return;
 if(b.id==='filter'){
  modal('Filtrer par équipe',`<div class="stack">${['',...new Set(rows().map(a=>a.team))].map(g=>`<button class="btn ${group===g?'primary':''}" data-g="${e(g)}">${e(g||'Toutes les équipes')}</button>`).join('')}</div>`);
  $('panel').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{group=b.dataset.g;hide();draw()})
 }else{show=b.dataset.show;draw()}
};
$('list').onclick=ev=>{
 if(ev.target.closest('#removeFilter')){group='';draw();return}
 const b=ev.target.closest('[data-person]');if(!b)return;const a=rows().find(x=>x.id===b.dataset.person);
 if(b.dataset.c==='agent')return profile(a);
 if(b.dataset.c)return contact(a,b.dataset.c);
 if(a.done||!writable())return report(a);
 edit(a);
};
function modal(title,html){
 $('panel').innerHTML=`<div class="handle"></div><div class="row"><h2 id="title">${e(title)}</h2><button class="x" id="dismiss" aria-label="Fermer">${icon('x')}</button></div>`+html;
 $('dismiss').onclick=hide;
 if(!$('sheet').open)$('sheet').showModal();
 $('sheet').scrollTop=0;$('dismiss').focus({preventScroll:true})
}
function hide(){if(!busy)$('sheet').close()}
const btn=(id,title,primary=false)=>`<button class="btn ${primary?'primary':''}" id="${id}">${title}</button>`;
const pair=(x,y)=>`<div class="actions">${btn('back',x)}${btn('go',y,true)}</div>`;

function profile(a){
 if(AG.some(x=>x.matricule===a.id))return fiche(a.id);
 modal('Fiche de l’agent',who(a)+'<p class="hint">Fiche historique. Cet agent ne figure plus dans l’annuaire actif.</p>')
}
function phone(a){
 const raw=String(a.tel||'').replace(/[^0-9]/g,'');
 return /^(?:00222|222)?\d{8}$/.test(raw)?'222'+dg(raw):'';
}
function contact(a,ch,msg=''){
 const p=phone(a);if(!p)return;
 if(ch==='wa')window.open('https://wa.me/'+p+(msg?'?text='+encodeURIComponent(msg):''),'_blank','noopener,noreferrer');
 else if(ch==='tel')location.href='tel:+'+p;
 else location.href='sms:+'+p+(msg?(/iPad|iPhone|iPod/.test(navigator.userAgent)?'&':'?')+'body='+encodeURIComponent(msg):'');
}
const field=(label,id,options,v)=>`<label class="field"><span class="label">${label}</span><span class="selbox"><select id="${id}"><option value="">Choisir…</option>${options.map(o=>`<option value="${e(o)}" ${o===v?'selected':''}>${e(o)}</option>`).join('')}</select>${icon('down')}</span></label>`;
const displayLog=o=>`<div class="item"><b>${e(o.a)} · ${e(o.r)}</b><div class="meta">${e(o.time)} · ${e(o.by)}</div>${o.appointment?`<p>Rendez-vous le ${e(readDate(o.appointment))}</p>`:''}${o.measure?`<p>Mesure · ${e(o.measure)}</p>`:''}${escNote(o)}</div>`;
const readDate=s=>s?s.slice(0,10).split('-').reverse().join('/')+' à '+s.slice(11,16).replace(':',' h '):'';
const measures=['Demande d’explication','Avertissement verbal','Avertissement écrit','Mise à pied','Autre mesure déjà décidée'];
function edit(a){
 let d=drafts[key(a)]||{},logs=a.logs;
 modal('Actualiser le suivi',who(a)+
 field('Action effectuée','action',actions,d.a)+
 `<div id="when" hidden><label class="field"><span class="label">Date et heure de convocation</span><input type="datetime-local" id="appointment" value="${e(d.appointment)}"></label></div>
 <div id="which" hidden>${field('Mesure déjà décidée','measure',measures,d.measure)}</div>
 ${field('Résultat','result',results,d.r)}
 <label class="field"><span class="label">Compte rendu</span><textarea id="note" maxlength="3000" rows="3" placeholder="Ex. Deux appels sans réponse. Rappeler demain à 9 h.">${e(d.n)}</textarea></label>
 <div id="alert"></div><div id="prepare"></div>
 ${logs.length?`<details class="hist"><summary>Historique du shift (${logs.length})</summary>${[...logs].reverse().map(displayLog).join('')}</details>`:''}
 <div class="error" id="error" role="alert"></div>
 <div class="actions">${btn('save','Enregistrer le suivi') }${btn('closeCase','Clôturer le cas',true)}</div>
 <p class="hint">Enregistrer le suivi laisse le cas ouvert pour une relance.</p>`);
 function read(){
  const v=$('action').value;
  return {a:v,r:$('result').value,n:$('note').value,appointment:v==='Convoqué'?$('appointment').value:'',measure:v==='Mesure notifiée'?$('measure').value:''}
 }
 function update(){
   const x=read();drafts[key(a)]=x;$('error').textContent='';
   $('when').hidden=x.a!=='Convoqué';$('which').hidden=x.a!=='Mesure notifiée';
   const txt=x.r==='Absence justifiée'?'Ce résultat consigne une justification déjà validée. L’appel ne change pas.':x.r==='Injoignable'?'Vous pouvez noter la prochaine relance dans le compte rendu.':'';
   $('alert').innerHTML=txt?`<div class="notice">${icon('info')}${txt}</div>`:'';
   $('prepare').innerHTML=['Convoqué','Mesure notifiée'].includes(x.a)?`<button class="link pad" id="preview">${icon('msg')} Préparer ${x.a==='Convoqué'?'la convocation':'la notification'} ${icon('right')}</button>`:'';
   if($('preview'))$('preview').onclick=()=>{
      const latest=read();if(!specific(latest))return;
      preview(a,latest)
   };
 }
 function fail(msg,id){$('error').textContent=msg;$(id).focus();return false}
 function specific(x){
   if(x.a==='Convoqué'&&!x.appointment)return fail('Précisez la date et l’heure de la convocation.','appointment');
   if(x.a==='Mesure notifiée'&&!x.measure)return fail('Choisissez la mesure déjà décidée.','measure');return true
 }
 function submit(close){
   const x=read();if(!x.a)return fail('Choisissez une action.','action');if(!specific(x))return;
   if(!x.r)return fail('Choisissez le résultat de cette action.','result');
   if(!x.n.trim())return fail('Ajoutez un court compte rendu.','note');
   x.n=x.n.trim();drafts[key(a)]=x;
   if(close)return confirmCase(a,x);
   record(a,x,false)
 }
 for(let id of ['action','result','appointment','measure'])$(id).onchange=update;
 $('note').oninput=()=>{drafts[key(a)]=read();$('error').textContent=''};
 $('save').onclick=()=>submit(false);$('closeCase').onclick=()=>submit(true);update()
}


function preview(a,x){
 const invite=x.a==='Convoqué';
 const body=invite?'Vous êtes convié(e) au bureau des ressources humaines le '+readDate(x.appointment)+' au sujet de votre absence au shift du '+short(selected)+'. Merci de confirmer votre disponibilité.':'Concernant votre absence au shift du '+short(selected)+', la mesure suivante vous est communiquée par les RH.\n\n'+x.measure+'\n\nMerci de prendre contact avec les RH pour consulter le document officiel.';

 modal(invite?'Convocation':'Notification de mesure',who(a)+`<label class="field"><span class="label">Message à l’agent</span><textarea rows="7" id="letter">${e('Bonjour '+a.name+',\n\n'+body)}</textarea></label>
 <p class="hint">Le compte rendu reste interne. Confirmez vous-même l’envoi dans la messagerie.</p>
 ${phone(a)?pair('SMS','WhatsApp'):'<p class="error">Téléphone indisponible. Vous pouvez copier le texte.</p>'}
 <div class="stack">${btn('resume','Revenir au suivi')}</div>`);
 $('resume').onclick=()=>edit(a);
 for(const [id,ch] of [['back','msg'],['go','wa']])if($(id))$(id).onclick=()=>{
  const msg=$('letter').value.trim();if(!msg)return $('letter').focus();
  contact(a,ch,msg)
 }
}
$('sheet').oncancel=ev=>{if(busy)ev.preventDefault()};
async function record(a,x,done){
 if(busy||a?.done||current().closed||!writable())return;
 busy=true;
 const panel=$('panel'),dis=[...panel.querySelectorAll('button,input,select,textarea')].filter(el=>!el.disabled);
 panel.querySelector('#saveErr')?.remove();dis.forEach(el=>el.disabled=true);
 try{
  const {data,error}=await sb.rpc('nj_suivi_ecrire',{p_jour:selected,p_matricule:a?.id||null,p_action:x,p_clore:done,p_version:current().version});
  if(error)throw error;
  PSD=null;
  if(!host.isConnected)return;
  if(a)delete drafts[key(a)];
  if(!a||done&&show==='open'&&!data.rows.some(y=>!y.done)){show='all';group=''}
  busy=false;hide();renderData(data);
  $('njInfo').innerHTML='<p class="nj-msg" style="color:#107452">'+(!a?'Bilan enregistré.':done?'Cas clôturé.':'Suivi enregistré.')+'</p>';
  if(!pending())$('finish')?.scrollIntoView({block:'nearest'})
 }catch(err){
  dis.forEach(el=>el.disabled=false);
  const warn=document.createElement('div');warn.id='saveErr';warn.className='error';warn.setAttribute('role','alert');
  warn.innerHTML=(err.code==='P0001'?e(err.message):'Enregistrement non confirmé. Vérifiez avant de réessayer.')+' <button class="link" id="refresh">Actualiser le shift</button>';
  panel.appendChild(warn);warn.scrollIntoView({block:'nearest'});$('refresh').onclick=()=>{hide();move(selected)};
 }finally{busy=false}
}
function confirmCase(a,x){
 modal('Clôturer ce cas ?',who(a)+`<div class="item"><b>${e(x.a)} · ${e(x.r)}</b>${x.appointment?`<p>Convocation le ${e(readDate(x.appointment))}</p>`:''}${x.measure?`<p>${e(x.measure)}</p>`:''}${escNote(x)}</div>
 <div class="notice">${icon('info')}Seul le suivi du ${short(selected)} sera clôturé. Le compte rendu restera consultable et la présence enregistrée à l’appel restera inchangée.</div>${pair('Modifier','Confirmer la clôture')}`);
 $('back').onclick=()=>edit(a);$('go').onclick=()=>record(a,x,true)
}
function report(a){
 modal('Compte rendu',who(a)+`<div class="done flex">${icon('check')}<b>${a.done?e(['Cas clôturé',a.closedAt,a.closedBy].filter(Boolean).join(' · ')):'En attente · Lecture seule'}</b></div><div class="hist"><h3>Actions effectuées</h3>${[...a.logs].reverse().map(displayLog).join('')}</div><div class="stack">${btn('back','Fermer')}</div>`);
 $('back').onclick=hide
}
function summary(ask){
 const n=rows().length;
 modal(ask?'Clôturer la tâche ?':'Bilan du shift',`<div class="who"><h3>Shift du ${long(selected)}</h3><div class="meta">${n?n+' cas sur '+n+' clôturés':'Aucun cas à traiter'}</div></div>
 ${rows().map(a=>`<div class="item"><div class="row"><b>${e(a.name)}</b><span class="successIcon">${icon('check')}</span></div><div class="meta">${e(a.team)} · ${a.logs.length} action${a.logs.length>1?'s':''}</div>${ask?`<p>${e(a.logs.at(-1).a)} · ${e(a.logs.at(-1).r)}</p>`:a.logs.map(displayLog).join('')}</div>`).join('')}
 ${ask?`<div class="notice">${icon('info')}Le bilan sera conservé en lecture seule. Les autres shifts resteront inchangés.</div>${pair('Retour','Clôturer la tâche')}`:`<div class="done pad"><b>Tâche clôturée · ${e(current().closed)}</b><div class="muted">Suivi RH · Lecture seule</div></div><div class="stack">${btn('back','Fermer')}</div>`}`);
 $('back').onclick=hide;if(ask)$('go').onclick=()=>{
   if(!current()||pending()||current().closed)return;
   record(null,null,true)
 }
}
$('total').onclick=ev=>{const b=ev.target.closest('button');if(b?.id==='finish'&&writable()&&current()&&!pending())summary(true);if(b?.id==='review')summary(false)};

move(start);
}
document.addEventListener("change", e => { const k = e.target.dataset?.sf; if (k) { SF[k] = e.target.value; draw(); } });

/* ---------- Équipes : dernier shift, rapports de situation, détail ---------- */
const sqlTs = t => new Date(t).toISOString().slice(0, 19).replace("T", " ");
const equipeNomLong = e => String(e ?? "").replace(/^Équipe ([1-4])$/, "Nettoyage $1");
const TEQ = [["Équipe 1", "Nettoyage 1"], ["Équipe 2", "Nettoyage 2"], ["Équipe 3", "Nettoyage 3"], ["Équipe 4", "Nettoyage 4"], ["Chauffeurs", "Chauffeurs"], ["Manutention 1", "Manutention 1"], ["Manutention 2", "Manutention 2"], ["Manutention 3", "Manutention 3"]];
const teqLab = e => (TEQ.find(x => x[0] == e) || [e, e])[1], jour8 = e => e == "Équipe 4" || e == "Chauffeurs" || e === AS_TEAM;
/* k-ième shift de l'équipe en remontant (0 = en cours ou dernier) */
function tShift(e, k) {
  const now = Date.now();
  if (jour8(e)) { let d = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate(), 8)); if (now < d.getTime()) d = new Date(d.getTime() - 864e5); let n = 0; for (;;) { const w = d.getUTCDay(); if (w >= 1 && w <= 5) { if (n == k) break; n++; } d = new Date(d.getTime() - 864e5); } const en = new Date(d.getTime() + 8 * H); return { s: d, en, on: now >= d.getTime() && now < en.getTime() }; }
  const g = +e.slice(-1); let s = shiftStart(); while (garde(s) != g) s = new Date(s.getTime() - 864e5); s = new Date(s.getTime() - 3 * k * 864e5); const en = new Date(s.getTime() + 24 * H); return { s, en, on: now >= s.getTime() && now < en.getTime() };
}
function tStats(e, sj) { const L = AG.filter(a => a.equipe == e && (!enc(a) || (e == "Équipe 4" && /^Encadrement Nettoyage/i.test(a.service || "")))), c = { p: 0, nj: 0, j: 0, c: 0, mp: 0 }, l = { p: [], nj: [], j: [], c: [], mp: [] }; L.forEach(a => { const x = sj[a.matricule], st = x && c[x.statut] != null ? x.statut : "p"; c[st]++; l[st].push(a); }); return { tot: L.length, c, l }; }
function tReps(e, sh, rows) { if (e == "Chauffeurs"||e===AS_TEAM) return []; const sv = e.startsWith("Manut") ? "bagages" : "nettoyage", g = e.slice(-1), a = sh.s.getTime() - 3 * H, b = sh.en.getTime() + 2 * H; return rows.filter(r => r.service == sv && gnum(r.groupe) == g && (t => t >= a && t < b)(new Date(T(r.cree_le)).getTime())).sort((x, y) => new Date(T(y.cree_le)) - new Date(T(x.cree_le))); }
function tRepLine(r, st) { const dp = r.present != null ? +r.present : null, ec = dp == null ? null : dp - st.c.p; return `Déclaré à ${hm(T(r.cree_le))} : <b>${dp ?? "?"}${r.effectif ? "/" + r.effectif : ""}</b> présents · renforts ${r.renforts || 0}${r.renforts_detail && !/^\s*0?\s*$/.test(r.renforts_detail) ? " (" + E(r.renforts_detail) + ")" : ""}${ec != null && ec != 0 ? ` <span class="bd ${Math.abs(ec) > 2 ? "bad" : "warn"}">écart ${ec > 0 ? "+" : ""}${ec} avec le calculé</span>` : ec == 0 ? ' <span class="bd ok">cohérent</span>' : ""}`; }
const tPer = sh => `${WD[sh.s.getUTCDay()]} ${dmy(sh.s)} ${hm(sh.s)} → ${sh.en.getUTCDate() != sh.s.getUTCDate() ? dmy(sh.en) + " " : ""}${hm(sh.en)}`;
function supCard(sj) {
  const L = AG.filter(supN); if (!L.length) return "";
  return `<div class="card"><div class="row" style="gap:6px"><b style="font-size:15px">Superviseurs nettoyage</b><span class="bd info">Toutes équipes</span></div><div class="m">Horaires variables · non rattachés à une équipe</div>${L.map(a => { const x = sj[a.matricule], s = x ? x.statut : "p"; return `<div class="li"><div><span class="lk" data-a="fiche" data-m="${E(a.matricule)}">${E(a.nom)}</span> <span class="m">${E(a.matricule)}</span></div><span class="bd ${s == "p" ? "ok" : s == "nj" ? "bad" : "info"}">${SL[s]}</span></div>`; }).join("")}</div>`;
}
function tCard(e, sh, st, rr) {
  const p = st.tot ? Math.round(st.c.p / st.tot * 100) : 0, r = rr[0];
  return `<div class="card tcd" data-a="tecard" data-e="${E(e)}" role="button" tabindex="0"><div class="row" style="gap:6px"><b style="font-size:15px">${teqLab(e)}</b>${sh.on ? '<span class="bd ok">● En service</span>' : '<span class="bd info">Dernier shift</span>'}</div><div class="m">${tPer(sh)}</div><div class="k">${st.c.p} / ${st.tot} <span class="m">(${p} %)</span></div><div style="height:6px;border-radius:4px;background:var(--b);margin:4px 0 6px"><div style="width:${p}%;height:100%;border-radius:4px;background:${p < 80 ? "#e11d48" : "#16a34a"}"></div></div><div class="m">NJ ${st.c.nj} · J ${st.c.j} · MAP ${st.c.mp} · Congés ${st.c.c}</div>${ecartTxt(e, st.tot)}${e == "Chauffeurs" ? "" : r ? `<div class="m" style="margin-top:6px">${tRepLine(r, st)}${rr.length > 1 ? ` · ${rr.length} rapports` : ""}</div>` : `<div class="m" style="margin-top:6px"><span class="bd warn">⏳ Rapport en attente</span></div>`}</div>`;
}
let TCE = "", TCK = 0;
async function tDetail() {
  const e = TCE, k = TCK, sh = tShift(e, k), j = ymd(sh.s);
  mdOpen(`<div class="ld"><i></i>Chargement…</div>`);
  const [sj, rp, apq] = await Promise.all([sb.from("statuts_jour").select("matricule,statut,justification").eq("jour", j), e == "Chauffeurs" ? { data: [] } : sb.from("rapports_detail").select("*").gte("cree_le", sqlTs(sh.s.getTime() - 3 * H)).lt("cree_le", sqlTs(sh.en.getTime() + 2 * H)).order("cree_le", { ascending: false }), e == "Chauffeurs" ? { data: [] } : sb.from("appels").select("*").eq("equipe", e).eq("jour", j).not("fait_nom", "is", null).order("fait_le").then(x => x, () => ({ data: [] }))]);
  const APS = (apq && apq.data) || []; APS.forEach(a => APID[a.id] = a);
  if (TCE != e || TCK != k) return;
  const M = {}; (sj.data || []).forEach(r => M[r.matricule] = r);
  if(e===AS_TEAM&&APS[0])for(const l of APS[0].lignes||[])M[l.m]={statut:l.s==="r"?"p":l.s,justification:l.mo};
  const st = tStats(e, M), rr = tReps(e, sh, rp.data || []), att = st.tot - st.c.c - st.c.mp, p = att > 0 ? Math.round(st.c.p / att * 100) : 0;
  const nm = a => `<span class="lk" data-a="fiche" data-m="${E(a.matricule)}">${E(a.nom)}</span> <span class="m">${E(a.matricule)}${a.badge ? " · badge " + E(a.badge) : ""}</span>${M[a.matricule]?.justification ? `<div class="m">${E(JU(M[a.matricule].justification))}</div>` : ""}`;
  const grp = (kk, l, cl) => st.l[kk].length ? `<h2 style="font-size:14px;margin-top:6px">${l} <span class="bd ${cl}">${st.l[kk].length}</span></h2>${st.l[kk].map(a => `<div class="li"><div>${nm(a)}</div>${a.fonction ? `<span class="bd info">${E(a.fonction)}</span>` : ""}</div>`).join("")}` : "";
  const f = $("#mf");
  f.innerHTML = `<div class="row" style="align-items:flex-start"><div><h2>${teqLab(e)}</h2><div class="m">Shift ${tPer(sh)}</div></div><button type="button" class="btn" id="no">← Retour</button></div>
<div class="row" style="justify-content:space-between;gap:6px"><button type="button" class="btn" data-a="tck" data-v="${k + 1}">‹ Shift précédent</button>${sh.on ? '<span class="bd ok">● En service</span>' : k == 0 ? '<span class="bd info">Dernier shift</span>' : `<span class="m">${k} shift(s) avant</span>`}<button type="button" class="btn" data-a="tck" data-v="${k - 1}" ${k == 0 ? "disabled" : ""}>Shift suivant ›</button></div>
<div class="fc"><div class="fch"><small>Présents / attendus (hors congés et MAP)</small><b>${st.c.p} / ${att} · ${p} %</b></div><div class="fch"><small>Abs. non justifiées</small><b style="color:${st.c.nj ? "#e11d48" : "inherit"}">${st.c.nj}</b></div><div class="fch"><small>Abs. justifiées</small><b>${st.c.j}</b></div><div class="fch"><small>Mises à pied · Congés</small><b>${st.c.mp} · ${st.c.c}</b></div></div>
${e == "Chauffeurs" ? "" : (() => { const ty = rr.length && APS.length ? "Jotform et appel de présence" : rr.length ? "Jotform uniquement" : APS.length ? "Appel de présence uniquement" : "aucune source reçue";
  const bt = (a, l, x) => `<button type="button" class="btn" style="padding:5px 10px;font-size:13px" data-a="${a}" ${x}>${l}</button>`;
  return `<h2 style="font-size:14px">Sources <span class="bd info">${ty}</span></h2>${rr.map(r => `<div class="li" style="align-items:flex-start;flex-wrap:wrap;gap:6px"><div style="flex:1 1 220px"><div><b>📝 Situation du staff (Jotform)</b> · ${dmy(T(r.cree_le))}</div><div class="m">${tRepLine(r, st)}</div>${r.superviseurs || r.chefs ? `<div class="m">Superviseur(s) : ${E(nl(r.superviseurs)) || "—"} · Chef(s) : ${E(nl(r.chefs)) || "—"}</div>` : ""}</div>${r.submission_id ? `<div class="row" style="gap:6px">${bt("srcjf", "👁 Consulter", `data-s="${E(r.submission_id)}"`)}${bt("srcjf", "⬇ PDF", `data-s="${E(r.submission_id)}" data-d="1" data-n="${E(("Situation_" + teqLab(e) + "_" + j).replace(/[^\wÀ-ÿ-]+/g, "_"))}.pdf"`)}</div>` : ""}</div>`).join("")}${APS.map(a => `<div class="li" style="align-items:flex-start;flex-wrap:wrap;gap:6px"><div style="flex:1 1 220px"><div><b>📋 Appel de présence ${apMo(a.moment)}</b> · ${dmy(a.fait_le)} ${hm(a.fait_le)}</div><div class="m">${a.presents}/${a.effectif} présents${(a.renforts || []).length ? " · +" + a.renforts.length + " renfort(s)" : ""} · fait par ${E(a.fait_nom || "")}</div></div><div class="row" style="gap:6px">${bt("srcap", "👁 Consulter", `data-i="${a.id}"`)}${bt("srcappdf", "⬇ PDF", `data-i="${a.id}"`)}</div></div>`).join("")}${rr.length||e===AS_TEAM ? "" : `<div><span class="bd warn">⏳ Rapport Jotform en attente</span></div>`}`; })()}
${grp("nj", "Absences non justifiées", "bad")}${grp("j", "Absences justifiées", "info")}${grp("mp", "Mises à pied", "bad")}${grp("c", "Congés", "info")}
<details><summary class="lk" style="padding:6px 0">Présents (${st.c.p})</summary>${st.l.p.map(a => `<div class="li"><div>${nm(a)}</div>${a.fonction ? `<span class="bd info">${E(a.fonction)}</span>` : ""}</div>`).join("") || '<div class="m">Aucun.</div>'}</details>
<div class="row" style="justify-content:flex-end"><button type="button" class="btn" id="no2">Fermer</button></div>`;
  const cl = () => $("#md").classList.remove("on"); $("#no").onclick = cl; $("#no2").onclick = cl; f.onsubmit = ev => ev.preventDefault();
}
document.addEventListener("keydown", ev => { if ((ev.key == "Enter" || ev.key == " ") && ev.target.classList?.contains("tcd")) { ev.preventDefault(); ev.target.click(); } });
/* ---------- Situation de paie (période du 26 au 25) : salaire de base selon les notes de service n° 0016 et 0017, période d’essai ---------- */
const PAIER = ["direction", "responsable_ops", "coordinateur_ops", "responsable_comptabilite", "approvisionnement"];
const PROFL = { essai: "Période d’essai", confirme: "Recrue confirmée (4e mois)", ancien_agent: "Ancien agent", ancien_chef: "Ancien chef d’équipe", inconnu: "Date d’embauche manquante", a_preciser: "Montant à préciser" };
const CATL = { manutention: "Manutention", nett24: "Nettoyage 24 h", nett8: "Nettoyage 8 h" };
let PAIE = null, PAIED = null;
async function presPaie() {
  if (!PAIE) { const d = new Date(), m = d.getUTCDate() > 25 ? d.getUTCMonth() + 2 : d.getUTCMonth() + 1; PAIE = m > 12 ? { a: d.getUTCFullYear() + 1, m: 1 } : { a: d.getUTCFullYear(), m }; }
  const [r, ce] = await Promise.all([sb.rpc("situation_paie", { p_annee: PAIE.a, p_mois: PAIE.m }), sb.from("confirmations_essai").select("*").order("fin_essai")]);
  if (r.error) throw r.error; PAIED = r.data || [];
  const L = PAIED, t = k => L.reduce((s, x) => s + (+x[k] || 0), 0), deb = L[0]?.periode_debut, fin = L[0]?.periode_fin, dec = ["responsable_comptabilite", "approvisionnement", "direction"].includes(ME.role);
  const nm = Object.fromEntries(AG.map(a => [a.matricule, a])), CE = (ce.data || []), att = CE.filter(x => x.statut == "a_confirmer"), fait = CE.filter(x => x.statut != "a_confirmer").slice(-5);
  const mo = []; for (let i = -6; i <= 1; i++) { const d = new Date(Date.UTC(PAIE.a, PAIE.m - 1 + i, 1)); mo.push([d.getUTCFullYear(), d.getUTCMonth() + 1]); }
  const sansDate = L.filter(x => x.profil == "inconnu").length, masse = t("salaire_base");
  return head("Situation de paie", `Période du ${deb ? fd(deb) : "26"} au ${fin ? fd(fin) : "25"} · ${L.length} agents · salaires de base selon les notes de service n° 0016 et 0017`, `<div class="row" style="gap:6px"><button class="btn p" data-a="paiexls">⬇ Excel</button></div>`)
   + (att.length ? `<div class="card" style="border-left:4px solid #d97706"><b>⏳ Périodes d’essai à confirmer (${att.length})</b><div class="m">Dernier mois de la période d’essai (3 mois à compter de l’embauche). Confirmation du responsable de la comptabilité${dec ? "" : " — en attente"}.</div>${att.map(x => `<div class="li" style="flex-wrap:wrap"><div><span class="lk" data-a="fiche" data-m="${E(x.matricule)}">${E(nm[x.matricule]?.nom || x.matricule)}</span><div class="m">ID ${E(x.matricule)} · ${E(nm[x.matricule]?.equipe || "")} · embauché(e) le ${fd(x.embauche)} · fin d’essai <b>${fd(x.fin_essai)}</b>${x.fin_essai < today() ? ' <span class="bd bad">dépassée</span>' : ""}</div></div>${dec ? `<div class="row" style="gap:6px"><button class="btn w" data-a="essai" data-m="${E(x.matricule)}" data-v="1">Confirmer</button><button class="btn" data-a="essai" data-m="${E(x.matricule)}" data-v="0">Ne pas confirmer</button></div>` : '<span class="bd warn">en attente</span>'}</div>`).join("")}</div>` : "")
   + (fait.length ? `<details class="card"><summary class="lk">Décisions récentes sur les périodes d’essai (${fait.length})</summary>${fait.map(x => `<div class="li"><div>${E(nm[x.matricule]?.nom || x.matricule)} <span class="m">ID ${E(x.matricule)}</span><div class="m">${E(x.decide_nom || "")} · ${x.decide_le ? dmy(x.decide_le) : ""}${x.note ? " — " + E(x.note) : ""}</div></div><span class="bd ${x.statut == "confirme" ? "ok" : "bad"}">${x.statut == "confirme" ? "confirmée" : "non confirmée"}</span></div>`).join("")}</details>` : "")
   + `<div class="card row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap">${mo.map(([a, m]) => `<button class="btn ${a == PAIE.a && m == PAIE.m ? "p" : ""}" data-a="paiem" data-a2="${a}" data-m="${m}">${MOIS[m - 1]} ${a}</button>`).join("")}</div>`
   + `<div class="g">${skp("Masse des salaires de base", masse.toLocaleString("fr-FR") + " MRU", sansDate ? `${sansDate} agent(s) sans date d’embauche : salaire non calculé` : "")}${skp("Jours d’absence non justifiée", t("nj"), "sur la période", t("nj") ? "#e11d48" : "")}${skp("Shifts de renfort", t("shifts_renfort") + " · " + t("montant_renforts").toLocaleString("fr-FR") + " MRU", `${(+L[0]?.tarif_renfort || 500).toLocaleString("fr-FR")} MRU par shift, quelle que soit l’heure d’arrivée`)}${skp("Retards", t("retards"), "")}${skp("Primes · retenues prêts et avances", t("prime") + " · " + t("retenue_prets"), "MRU")}</div>`
   + `<div class="card sc"><table><tr><th>Matricule</th><th>Nom</th><th>Équipe</th><th>Embauche</th><th>Profil</th><th>Salaire de base</th><th>Prévus</th><th>Présents</th><th>NJ</th><th>J</th><th>Congés</th><th>MAP</th><th>Retards</th><th>Shifts de renfort</th><th>Montant renforts</th><th>Prime</th><th>Retenue</th></tr>${L.map(x => `<tr><td>${E(x.matricule)}</td><td>${E(x.nom)}${x.actif ? "" : ' <span class="bd warn">parti</span>'}</td><td>${E(equipeNomLong(x.equipe || ""))}</td><td>${x.date_embauche ? fd(x.date_embauche) : '<span class="bd warn">à renseigner</span>'}</td><td>${x.profil ? `<span class="bd ${x.profil == "essai" ? "warn" : x.profil == "inconnu" || x.profil == "a_preciser" ? "bad" : "info"}">${PROFL[x.profil] || x.profil}</span>${x.profil == "essai" && x.fin_essai ? `<div class="m">fin ${fd(x.fin_essai)}${x.essai_statut ? " · " + ({ a_confirmer: "à confirmer", confirme: "confirmée", non_confirme: "non confirmée" }[x.essai_statut]) : ""}</div>` : ""}` : '<span class="m">hors grille</span>'}</td><td>${x.salaire_base != null ? (+x.salaire_base).toLocaleString("fr-FR") : "—"}</td><td>${x.jours_prevus ?? "—"}</td><td>${x.presents ?? "—"}</td><td>${x.nj ? `<b style="color:#e11d48">${x.nj}</b>` : 0}</td><td>${x.j}</td><td>${x.conges}</td><td>${x.map}</td><td>${x.retards}</td><td>${x.shifts_renfort ? `<span class="lk" data-a="renfd" data-m="${E(x.matricule)}">${x.shifts_renfort}</span>` : 0}</td><td>${+x.montant_renforts ? (+x.montant_renforts).toLocaleString("fr-FR") : ""}</td><td>${+x.prime || ""}</td><td>${+x.retenue_prets || ""}</td></tr>`).join("") || `<tr><td colspan="17" class="m">Aucune donnée.</td></tr>`}</table></div>
<div class="m">Salaire de base : nouvelles recrues (embauche à partir du 21/10/2026) au tarif d’essai pendant 3 mois puis au tarif du 4e mois (note n° 0016) ; anciens agents et chefs d’équipe selon la note n° 0017 (manutention au 01/11/2026, nettoyage au 01/01/2027 ; montants antérieurs déduits de l’augmentation). « Hors grille » : encadrement et chauffeurs. « Prévus » : jours de garde de l’équipe sur la période ; « Présents » = prévus − absences (NJ, J, congés, MAP) ; une absence justifiée ou un retard ne sont pas comptés comme absence.</div>`;
}
V.pres = async () => {
  if (PM == "conges") return presConges();
  if (PM == "nj" && NAVH[NAVH.length - 1] != "pres") PM = PMB;
  if (PM == "nj") return presNJ();
  if (PM == "suivi") return presSuivi();
  const since = ymd(Date.now() - 30 * 864e5);
  const [{ data: hs }, { data: rp }, { data: mi }] = await Promise.all([
    sb.from("statuts_jour").select("jour,matricule,statut").gte("jour", since).order("jour", { ascending: false }),
    sb.from("situation_staff").select("*").gte("cree_le", sqlTs(Date.now() - 5 * 864e5)).order("cree_le", { ascending: false }).limit(300), sb.rpc("matricules_inconnus", { p_jours: 7 })]);
  const hist = {}, rec = {};
  (hs || []).forEach(r => { (hist[r.jour] = hist[r.jour] || { nj: 0, j: 0, c: 0, mp: 0 })[r.statut]++; if (r.statut == "nj") rec[r.matricule] = (rec[r.matricule] || 0) + 1; });
  const SJ = {}; (hs || []).forEach(r => (SJ[r.jour] = SJ[r.jour] || {})[r.matricule] = r);
  const cd = e => { const sh = tShift(e, 0), st = tStats(e, SJ[ymd(sh.s)] || {}), rr = tReps(e, sh, rp || []); return tCard(e, sh, st, rr); };
  const ab = AG.filter(a => ST[a.matricule]), nm = Object.fromEntries(AG.map(a => [a.matricule, a]));
  const top = Object.entries(rec).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const apv = await apRevue(SJ, rp).catch(() => "");
  const asD=asCan()?tShift(AS_TEAM,0):null, asRecord=asD?await asRead(ymd(asD.s)).catch(()=>null):null;
  const ifc = NNIR.includes(ME.role) ? await infosCard().catch(() => "") : "";
  return head("Suivi présence", `Situation en temps réel — ${dmy(new Date())} ${hm(new Date())}`, `<div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" data-a="pmode" data-v="conges">🌴 Congés</button><button class="btn w" data-a="pmode" data-v="suivi">📌 Situations à suivre</button><button class="btn" data-a="pnj">Absences non justifiées</button><button class="btn p" data-p="eff">Mettre à jour (annuaire)</button></div>`)
    + ifc + apv + `<div class="m">Touchez une équipe pour le détail (présents, absents, rapports de situation) et les shifts précédents.</div><div class="g">${TEQ.map(x => x[0]).sort((a, b) => tShift(b, 0).on - tShift(a, 0).on).map(cd).join("")}${asD?asCard(ymd(asD.s),asRecord):""}${supCard(SJ[ymd(shiftStart())] || {})}</div>${(mi || []).length ? `<div class="card" style="border-left:4px solid #d97706"><b>⚠ Matricule(s) déclaré(s) dans un rapport mais absent(s) de l’annuaire (7 jours)</b><div class="m">Ces absences ne sont pas comptabilisées tant que l’agent n’est pas ajouté à l’annuaire ou que le matricule n’est pas corrigé dans la liste du formulaire.</div>${mi.map(x => `<div class="li"><div><b>${E(x.matricule)}</b> <span class="m">${x.service == "bagages" ? "Manutention" : "Nettoyage"} · ${E(x.champ)}</span></div><span class="m">${dmy(x.recu_le)} ${hm(x.recu_le)}</span></div>`).join("")}</div>` : ""}
<div class="card sc"><h2>Absents du jour</h2><table><tr><th>Agent</th><th>Équipe</th><th>Statut</th><th>Justification</th></tr>${ab.map(a => `<tr><td><span class="lk" data-a="fiche" data-m="${E(a.matricule)}">${E(a.nom)}</span> <span class="m">${E(a.matricule)}</span></td><td>${E(equipeNomLong(a.equipe))}</td><td><span class="bd ${ST[a.matricule].statut == "nj" ? "bad" : "info"}">${SL[ST[a.matricule].statut]}</span></td><td>${E(JU(ST[a.matricule].justification)) || "—"}</td></tr>`).join("") || `<tr><td colspan="4" class="m">Aucune absence saisie aujourd’hui.</td></tr>`}</table></div>
<div class="card sc"><h2>Historique des journées saisies (30 jours)</h2><table><tr><th>Date</th><th>Non justifiées</th><th>Justifiées</th><th>Congés</th><th>Mises à pied</th></tr>${Object.entries(hist).map(([d, c]) => `<tr><td>${dmy(d)}</td><td>${c.nj}</td><td>${c.j}</td><td>${c.c}</td><td>${c.mp}</td></tr>`).join("") || `<tr><td colspan="5" class="m">L’historique se constitue au fil des saisies.</td></tr>`}</table></div>
<div class="card sc"><h2>Absences non justifiées récurrentes (30 jours)</h2><table><tr><th>Agent</th><th>Équipe</th><th>Nb</th></tr>${top.map(([m, n]) => `<tr><td>${nm[m] ? `<span class="lk" data-a="fiche" data-m="${E(m)}">${E(nm[m].nom)}</span>` : E(m)}</td><td>${E(nm[m]?.equipe || "")}</td><td><span class="bd ${n > 1 ? "bad" : "info"}">${n}</span></td></tr>`).join("") || `<tr><td colspan="3" class="m">Aucune.</td></tr>`}</table></div>
<div class="card sc"><h2>Rapports « Situation du staff » reçus</h2><table><tr><th>Date</th><th>Service</th><th>Équipe</th><th>Présents</th><th>Renforts</th></tr>${(rp || []).map(r => `<tr><td>${dmy(T(r.cree_le))} ${hm(T(r.cree_le))}</td><td>${r.service == "bagages" ? "Manutention" : "Nettoyage"}</td><td>${gnum(r.groupe) ? (r.service == "bagages" ? "Manutention " : "Équipe ") + gnum(r.groupe) : E(r.groupe)}</td><td>${r.present ?? "?"}${r.effectif ? "/" + r.effectif : ""}</td><td>${r.renforts || 0}${r.renforts_detail ? " — " + E(r.renforts_detail) : ""}</td></tr>`).join("")}</table></div>`;
};

/* ---------- Mon profil ---------- */
let PF = null;
const PFC = { situation: "Situation du staff", bagages: "Situation du staff (Manutention)", nettoyage: "Situation du staff (Nettoyage)", flight_ops: "Rapports de vol (Flight Ops)", wheelchairs: "Rapports Wheelchair (PMR)", cargo: "Rapports Cargo", pmr_shift: "PMR Shift", cabin: "Nettoyage cabine", shift_ops: "Rapports de shift", shift_nettoyage: "Rapports de shift (nettoyage)", dispatching: "Staff Dispatching" };
V.prof = async () => {
  if (PRI && NAVH[NAVH.length - 1] == "prof") return mesInfos(); PRI = false;
  const MIc = await sb.rpc("mes_infos_lire").then(r => r.data, () => null);
  PF = PF || { d: dstr(-7), f: dstr(6), m: "" };
  const full = ["direction", "responsable_ops", "coordinateur_ops", "responsable_rh", "assistante_rh", "approvisionnement", "responsable_comptabilite", "approvisionnement"].includes(ME.role), priv = full || ME.role == "superviseur_principal";
  const { data: r, error } = await sb.rpc("mon_profil", { p_debut: PF.d, p_fin: PF.f, p_matricule: PF.m || null });
  if (error) throw error;
  const now = Date.now(), td = today(), ag = r.agent, T0 = r.taches || [], ST0 = r.statuts || [];
  const prev = (r.jours_prevus || []).filter(j => j <= td), c = { nj: 0, j: 0, c: 0, mp: 0 };
  ST0.forEach(x => { if (prev.includes(x.jour) || true) c[x.statut] = (c[x.statut] || 0) + 1; });
  const base = prev.length - c.c, ass = base > 0 ? Math.max(0, Math.round((base - c.nj - c.j - c.mp) / base * 100)) : null;
  const res = t => {
    if (t.statut == "annule") return ["Annulée", "info", "x"];
    const due = t.echeance ? new Date(t.echeance).getTime() : null;
    if (t.statut == "fait") return t.fait_le && due && new Date(t.fait_le).getTime() > due ? ["Fait en retard", "warn", "r"] : ["Réussie", "ok", "ok"];
    if (due && due < now) return t.auto ? ["Non réalisée (échec)", "bad", "e"] : ["Non réalisée", "bad", "e"];
    return [t.statut == "en_cours" ? "En cours" : "À venir", "info", "f"];
  };
  const L = T0.map(t => ({ ...t, R: res(t) })), nb = k => L.filter(t => t.R[2] == k).length, ok = nb("ok"), rt = nb("r"), ec = nb("e"), mes = ok + rt + ec, tx = mes ? Math.round(ok / mes * 100) : null;
  const rpc = {}; (r.rapports || []).forEach(x => rpc[x.cat] = (rpc[x.cat] || 0) + 1);
  const kp = (t, v, s, cl) => `<div class="card"><div class="m">${t}</div><div class="k" ${cl ? `style="color:${cl}"` : ""}>${v}</div><div class="m">${s || ""}</div></div>`;
  const set = (k, l) => `<button class="btn" data-a="pfset" data-k="${k}">${l}</button>`;
  const eeM = await eeMes().catch(() => ""), evN = await evAFaire().catch(() => 0), jrOk = UID == "ecb07109-40c1-48d8-bf91-50166dea6212" || ME.role == "direction";
  return head("Mon profil", ag ? `${E(ag.nom)} · ${E(ag.fonction || "")} · ${E(equipeNomLong(ag.equipe || ""))} · matricule ${E(ag.matricule)}` : `${E(ME.nom)} · ${(ME.poste || RL[ME.role]) || ""}`)
    + (!PF.m ? await tsCarte().catch(() => "") : "")
    + (MIc && !PF.m ? (() => { const mq = miManque(MIc); return `<div class="card" data-a="miopen" role="button" style="cursor:pointer;border-left:4px solid ${mq.length ? "var(--a,#e8a400)" : "#16a34a"}"><div class="row"><h2 style="margin:0">📇 Mes informations</h2><span style="font-size:20px">›</span></div><div class="m">${mq.length ? "À compléter : " + mq.join(", ") : "Coordonnées, dates et pièces à jour"}</div></div>`; })() : "")
    + (EV_LIRE.includes(ME.role) || jrOk ? `<div class="card row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap">${EV_LIRE.includes(ME.role) ? `<button class="btn ${evN ? "w" : ""}" data-a="evopen">📊 Évaluations mensuelles${evN ? ` (${evN} à traiter)` : ""}</button>` : ""}${EV_RO.includes(ME.role) || ["coordinateur_ops"].includes(ME.role) ? `<button class="btn" data-a="eeliste">📋 Évaluation de l’encadrement</button>` : ""}${ME.role == "superviseur_principal" ? `<button class="btn" data-a="eeavl">🧭 Avis sur l’encadrement</button>` : ""}${jrOk ? `<button class="btn" data-a="jropen">🧾 Journal des modifications</button>` : ""}</div>` : "") + eeM + (await rfListe().catch(() => "")) + (await occCarte().catch(() => "")) + (await relaisCarte().catch(() => "")) + (await crListe().catch(() => ""))
    + `<div class="card"><div class="row" style="justify-content:flex-start;gap:8px;flex-wrap:wrap"><label class="m">Du <input type="date" id="pf1" value="${PF.d}"></label><label class="m">au <input type="date" id="pf2" value="${PF.f}"></label>${priv ? `<label class="m">Agent <select id="pfm"><option value="">Moi-même</option>${AG.filter(a => full || /uperviseur|hef/.test(a.fonction || "")).map(a => `<option value="${E(a.matricule)}" ${PF.m == a.matricule ? "selected" : ""}>${E(a.nom)} (${E(equipeNomLong(a.equipe))})</option>`).join("")}</select></label>` : ""}<button class="btn p" data-a="pfgo">Appliquer</button></div><div class="row" style="justify-content:flex-start;gap:6px;margin-top:8px">${set("j0", "Aujourd’hui")}${set("j3", "3 jours")}${set("j7", "7 derniers jours")}${set("c14", "14 jours (aujourd’hui au centre)")}${set("mc", "Mois en cours (26→25)")}${set("j30", "30 derniers jours")}<span class="m">ou période personnalisée ci-dessus</span></div><div class="m" style="margin-top:6px">Période : ${fd(PF.d)} → ${fd(PF.f)}</div></div>`
    + (!ag ? `<div class="card m">Aucun matricule n’est rattaché à votre compte : l’assiduité et les tâches d’équipe ne peuvent pas être calculées. Seules les tâches que vous avez créées sont listées.</div>` : "")
    + `<div class="g">${kp("Assiduité", ass == null ? "—" : ass + " %", `${prev.length} jour(s) de service écoulés · congés exclus`, ass != null && ass < 90 ? "#e11d48" : "")}${kp("Absences", c.nj + c.j + c.mp, `NJ ${c.nj} · Justifiées ${c.j} · Congés ${c.c} · MAP ${c.mp}`)}${kp("Taux de réussite des tâches", tx == null ? "—" : tx + " %", `${ok} réussies sur ${mes} mesurées`, tx != null && tx < 80 ? "#e11d48" : "")}${kp("Retards", rt, "tâches faites hors délai", rt ? "#d97706" : "")}${kp("Échecs", ec, "tâches non réalisées dans le délai", ec ? "#e11d48" : "")}</div>`
    + `<div class="card sc"><h2>Missions et tâches (${L.length})</h2><table><tr><th>Jour</th><th>Tâche</th><th>Échéance</th><th>Réalisée</th><th>Résultat</th></tr>${L.map(t => `<tr><td>${fd(t.jour)}</td><td>${E(t.titre)}${t.cible ? `<div class="m">${E(t.cible)}</div>` : ""}</td><td>${t.echeance ? dmy(t.echeance) + " " + hm(t.echeance) : "—"}</td><td>${t.fait_le ? dmy(t.fait_le) + " " + hm(t.fait_le) : "—"}</td><td><span class="bd ${t.R[1]}">${t.R[0]}</span></td></tr>`).join("") || `<tr><td colspan="5" class="m">Aucune tâche sur la période.</td></tr>`}</table><div class="m">« À valider » : tâche sans preuve automatique — un responsable doit la cocher dans Tâches &amp; planning ; elle n’est pas comptée comme échec.</div></div>`
    + `<div class="card sc"><h2>Rapports et tâches en retard ou manquants (${L.filter(t => (t.R[2] == "r" || t.R[2] == "e") && /rapport|appel|situation|psm|ldm|compte/i.test(t.titre)).length})</h2><table><tr><th>Jour</th><th>Rapport / tâche</th><th>Échéance</th><th>Réalisée</th><th>Résultat</th></tr>${L.filter(t => (t.R[2] == "r" || t.R[2] == "e") && /rapport|appel|situation|psm|ldm|compte/i.test(t.titre)).map(t => `<tr><td>${fd(t.jour)}</td><td>${E(t.titre)}</td><td>${t.echeance ? dmy(t.echeance) + " " + hm(t.echeance) : "—"}</td><td>${t.fait_le ? dmy(t.fait_le) + " " + hm(t.fait_le) : "—"}</td><td><span class="bd ${t.R[1]}">${t.R[0]}</span></td></tr>`).join("") || `<tr><td colspan="5" class="m">Aucun retard ni manquement sur la période.</td></tr>`}</table></div>`
    + `<div class="card sc"><h2>Absences et présence</h2><table><tr><th>Jour</th><th>Statut</th><th>Justification</th></tr>${ST0.map(x => `<tr><td>${fd(x.jour)}</td><td><span class="bd ${x.statut == "nj" ? "bad" : "info"}">${SL[x.statut] || x.statut}</span></td><td>${E(JU(x.justification)) || "—"}</td></tr>`).join("") || `<tr><td colspan="3" class="m">Aucune absence enregistrée sur la période.</td></tr>`}</table></div>`
    + `<div class="card sc"><h2>Rapports soumis à mon nom (${(r.rapports || []).length})</h2><table><tr><th>Type</th><th>Nombre</th></tr>${Object.entries(rpc).map(([k, n]) => `<tr><td>${E(PFC[k] || k)}</td><td><b>${n}</b></td></tr>`).join("") || `<tr><td colspan="2" class="m">Aucun rapport identifié à votre nom (le badge doit figurer dans « Rapport établi par »).</td></tr>`}</table></div>`;
};

/* ---------- Discipline ---------- */
const DS = { propose: "À valider", valide: "Validé", refuse: "Refusé", notifie: "Notifié" };
const DB = { propose: "warn", valide: "ok", refuse: "bad", notifie: "info" };
const DV = ["direction", "responsable_ops", "responsable_rh"];
const JW = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf", "vingt", "vingt et un", "vingt-deux", "vingt-trois", "vingt-quatre", "vingt-cinq", "vingt-six", "vingt-sept", "vingt-huit", "vingt-neuf", "trente"];
let DL = [], DF = { st: "", ty: "" };
const fd = d => d ? String(d).slice(8, 10) + "/" + String(d).slice(5, 7) + "/" + String(d).slice(0, 4) : "";
function findAg(q) { q = String(q).trim(); const m = AG.find(a => a.matricule == q); if (m) return [m]; const t = N(q).split(/\s+/).filter(Boolean); return t.length ? AG.filter(a => t.every(x => N(a.nom).includes(x))) : []; }
const paras = s => String(s || "").split(/\n+/).filter(x => x.trim()).map(x => `<p>${E(x.trim())}</p>`).join("");
function docHTML(d, im = {}) {
  const a = d.agents || {}, fem = d.civilite == "Mme", cv = fem ? "Madame" : "Monsieur", map = d.type == "MAP", avt = d.type == "AVT", draft = d.statut == "propose" || d.statut == "refuse";
  const fonc = a.fonction || ((a.service || "").includes("Manutention") ? "Agent" + (fem ? "e" : "") + " de manutention" : "Agent" + (fem ? "e" : "") + " de nettoyage");
  const eq = String(a.equipe || "").replace("Manutention ", "Équipe ");
  const dt = fd(String(d.de_etape ? d.created_at : (d.decide_le || d.created_at)).slice(0, 10)), nj = d.mp_jours || d.mp_jours_propose;
  const mots = nj ? (JW[nj] || nj) + " (" + nj + ") jour" + (nj > 1 ? "s" : "") : "[durée à fixer]";
  const sanction = `<p>Au regard de ces faits, ${d.de_ref ? "également visés par la demande d’explication " + E(d.de_ref) + ", " : ""}il a été décidé de prononcer à votre encontre une mise à pied disciplinaire de ${mots}, à compter du ${d.mp_debut ? fd(d.mp_debut) : "[date à fixer]"} et jusqu’au ${d.mp_fin ? fd(d.mp_fin) : "[date à fixer]"} inclus. Votre reprise est fixée au ${d.reprise ? fd(d.reprise) : "[date à fixer]"}, selon votre horaire de service.</p><p>Durant cette période, vous ne devrez pas vous présenter à votre poste ni exercer vos fonctions. ${E(d.consignes || "")} Toute récidive pourra entraîner une mesure disciplinaire plus sévère, conformément au règlement intérieur de l’entreprise.</p>`;
  const RECID = "Toute récidive vous exposera aux mesures disciplinaires les plus strictes, pouvant aller jusqu’au licenciement sans droits pour faute grave ou faute lourde.";
  const avtTxt = `<p>${cv},</p>${paras(d.faits)}${paras(d.qualification)}${/récidive/i.test(d.qualification || "") ? "" : `<p>En conséquence, nous vous adressons, par la présente, un avertissement écrit. ${RECID}</p>`}<p>Le présent avertissement est versé à votre dossier personnel.</p><p>Veuillez agréer, ${cv}, l’expression de nos salutations distinguées.</p>`;
  const corps = avt ? avtTxt : map ? `<p>${cv},</p>${paras(d.faits)}${paras(d.qualification)}${sanction}<p>Veuillez agréer, ${cv}, l’expression de nos salutations distinguées.</p>`
    : `<p>${cv},</p>${paras(d.faits)}${paras(d.qualification)}<p>${DEFIN}</p><p><b>${DEREFUS}</b></p>`;
  const sig = d.etabli_nom ? `<div class="sg"><b>ÉTABLIE PAR</b><br>${E(d.etabli_nom)}<br>${E(d.etabli_fonction || "")}<br>${im.etab ? `<img src="${im.etab}" style="height:60px;max-width:230px;margin-top:4px">` : "<br>Signature : ____________________"}</div>`
    : `<div class="sg"><b>ÉTABLIE PAR</b><br>El Moustapha A. Dedda<br>Responsable des Opérations<br><br>Signature : ____________________</div>`;
  const sl = d.signe_le ? dmy(d.signe_le) + "/" + new Date(d.signe_le).getUTCFullYear() + " à " + hm(d.signe_le) : "";
  const rep = d.de_etape == "signee" ? paras(d.reponse) : d.de_etape == "refus" ? `<p><i>L’agent${fem ? "e" : ""} a refusé de répondre et de signer la présente demande.</i>${d.refus_motif ? " Circonstances : " + E(d.refus_motif) : ""}</p>` : "";
  const sgImg = u => u ? `<img src="${u}" style="height:60px;max-width:230px">` : "";
  const MES = { classement: "Classement sans suite", avertissement: "Avertissement écrit", map: "Mise à pied disciplinaire" + (d.avis_jours ? " de " + d.avis_jours + " jour" + (d.avis_jours > 1 ? "s" : "") : ""), convocation: "Convocation à l’administration (ne pas prendre service avant confirmation)", licenciement: "Proposition de licenciement" };
  const avis = d.avis_mesure ? `<p>Mesure proposée : <b>${MES[d.avis_mesure] || E(d.avis_mesure)}</b></p>${paras(d.avis_texte)}<table style="width:100%;margin-top:6px"><tr><td style="border:0;padding:0;vertical-align:bottom">${E(d.avis_nom)}<br>${E(d.avis_fonction || "")}</td><td style="border:0;padding:0;text-align:right">${sgImg(im.avis)}</td></tr></table>` : "";
  const accuse = d.signe_le ? `<b>ACCUSÉ DE RÉCEPTION ET DÉCHARGE</b><br>${d.de_etape == "refus" ? `Refus de signer constaté le ${sl} en présence du témoin : <b>${E(d.temoin_nom)}</b>${d.refus_motif ? "<br>Circonstances : " + E(d.refus_motif) : ""}<br>Signature du témoin :<br>${sgImg(im.temoin)}` : `Je soussigné${fem ? "e" : ""} ${E(a.nom)}, reconnais avoir reçu un exemplaire de la présente ${avt ? "lettre" : "notification"}.<br>Mention : « Lu et reçu, pour décharge »<br>Date : ${sl}<br>Signature :<br>${sgImg(im.agent)}`}`
    : `<b>ACCUSÉ DE RÉCEPTION ET DÉCHARGE</b><br>Je soussigné${fem ? "e" : ""} ${E(a.nom)}, reconnais avoir reçu un exemplaire de la présente ${avt ? "lettre" : "notification"}.<br>Mention : « Lu et reçu, pour décharge »<br>Date : ____ / ____ / ________<br><br>Signature : ____________________`;
  const remise = d.signe_le ? `<b>REMISE À L’AGENT${fem ? "E" : ""}</b><br>${d.de_etape == "refus" ? `Refus de signer constaté en présence du témoin : <b>${E(d.temoin_nom)}</b><br>Signature du témoin :<br>${im.temoin ? `<img src="${im.temoin}" style="height:60px;max-width:230px">` : ""}` : `Signature :<br>${im.agent ? `<img src="${im.agent}" style="height:60px;max-width:230px">` : ""}`}`
    : `<b>REMISE À L’AGENT${fem ? "E" : ""}</b><br><br>Date : ____ / ____ / ________<br><br>Signature : ____________________`;
  const trace = d.signe_le ? `<br>Document établi et signé électroniquement dans EPS OPERTAIONS. Remis le ${sl} par ${E(d.recueilli_nom)} (${E(d.recueilli_fonction || "")})${d.explication_attestee ? `, qui atteste avoir lu et fait comprendre à l’agent${fem ? "e" : ""} les faits reprochés` : ""}.` : "";
  const fin = map || avt ? `<table class="two"><tr><td>${sig}</td><td>${accuse}</td></tr></table>`
    : `<div class="bx"><b>RÉPONSE DE L’AGENT${fem ? "E" : ""}</b>${rep}</div><div class="bx"><b>AVIS DU SUPERVISEUR PRINCIPAL</b>${avis}</div><table class="two"><tr><td>${sig}</td><td>${remise}</td></tr></table>`;
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>${E(deFichier(d).replace(/\.pdf$/, ""))}</title><style>
@page{size:A4;margin:16mm}body{font:12.5px/1.5 Arial,Helvetica,sans-serif;color:#111;max-width:760px;margin:0 auto;padding:16px;position:relative}
.hd{display:flex;justify-content:space-between;border-bottom:3px solid #072448;padding-bottom:8px;margin-bottom:14px}.hd b{font-size:16px;color:#072448}.hd span{font-size:11px;color:#444;text-align:right}
h1{text-align:center;font-size:16px;margin:14px 0 4px;color:#072448}.ob{text-align:center;font-weight:700;margin-bottom:14px}.dt{text-align:right}
table.in{width:100%;border-collapse:collapse;margin:8px 0 14px}table.in td{border:1px solid #bbb;padding:5px 8px}table.in td:first-child{width:28%;background:#f1f4f9;font-weight:700}
p{margin:0 0 10px;text-align:justify}.bx p{margin:6px 0 0}.bx{border:1px solid #888;min-height:70px;padding:6px 8px;margin:10px 0}table.two{width:100%;border-collapse:collapse;margin-top:14px}table.two td{width:50%;vertical-align:top;border:1px solid #bbb;padding:8px}
.ft{margin-top:14px;font-size:10.5px;color:#555;border-top:1px solid #ccc;padding-top:6px}.wm{position:fixed;top:40%;left:12%;font-size:90px;color:#e11d4818;transform:rotate(-25deg);font-weight:800;pointer-events:none}
.pb{position:fixed;top:8px;right:8px}@media print{.pb{display:none}}</style><style>
.epact{display:flex;align-items:stretch;gap:8px;margin:11px 0;flex-wrap:wrap}.epact.dual{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)}
.epact>*{flex:1;min-width:0}.epact .btn{width:100%;min-height:46px;margin:0;white-space:normal;padding:9px 7px;font-size:14px;line-height:1.32;justify-content:center}
.epact .epwait{color:#855400;background:#fff5df;border-color:#eacb93}.epact div>.row{flex-wrap:wrap}
.eps265>div{flex-wrap:wrap}.eps265>div>span.m{white-space:normal!important;overflow:visible!important;font-size:13px!important}.eps265>div>span:last-child{margin-left:auto}#epTypes .btn{justify-content:center;min-width:0;font-size:13px;padding:10px 5px}#epWhy[hidden]{display:none}
</style><style>
.epDialog{width:min(452px,calc(100vw - 20px));max-height:94dvh;overflow:auto;color:var(--t);background:var(--s);border:1px solid var(--b);border-radius:20px;padding:18px;box-shadow:0 14px 44px #071e4340}
.epDialog::backdrop{background:#0d224da3}.epDialog [hidden]{display:none!important}.epDialog .btn{white-space:normal}
.epDialog label{display:block;margin:10px 0 5px;font-size:13px;font-weight:680}.epDialog select,.epDialog textarea{width:100%;margin-top:5px;font-size:16px}
.epOpt{background:var(--s);color:var(--t);border:1px solid var(--b);font:inherit;text-align:left;display:flex;align-items:center;gap:10px;width:100%;border-radius:12px;cursor:pointer;padding:10px;margin:7px 0}
.epOpt>span{color:#864d00;background:#fff1cd;border-radius:9px;min-width:30px;line-height:32px;text-align:center;font-weight:bold}.epOpt[data-choix="blocage"]>span{color:#a22819;background:#fee7e3}.epOpt[data-choix="note"]>span{color:#2158a6;background:#e0edfe}
.epOpt[aria-pressed=true]{border-color:var(--p);background:var(--pl);box-shadow:inset 0 0 0 1px var(--p)}.epOpt small{display:block;color:var(--m);font-size:12px}.epOpt b{font-size:14px}
#epTarget{padding:10px 12px;border-radius:10px;background:var(--pl);font-size:13px}#epErr{color:var(--red);font-weight:bold}.ep266{position:sticky;bottom:-16px;background:var(--s);border-top:1px solid var(--b);box-shadow:0 -5px 10px #1537690b;z-index:4;padding:9px 0 16px;display:grid;gap:7px}.ep266 .btn,.epPair .btn{min-height:40px;white-space:normal;justify-content:center;line-height:1.3;padding:8px 10px}.ep266 .epWarn,.epHold{background:#fff4dc;color:#814403;border-color:#e6bf7a}.epHold.blocked{background:#fee6df;color:#90221c;border-color:#efbeb0}
.epPair{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);gap:8px}.epDist{padding:12px;margin:1px 0;display:grid;gap:7px;min-width:0}.epDist label{font-size:13px;display:block;margin:0}.epDist select,.epDist textarea{width:100%;min-width:0;margin:4px 0 0}.epItem{display:flex;align-items:center;gap:6px;min-width:0;border-top:1px solid var(--b);padding:8px 0}.epName{flex:1;min-width:0;overflow-wrap:anywhere}.epName select{padding:6px;font-size:14px;font-weight:650;text-overflow:ellipsis}.epName select[data-du]{font-size:13px;color:var(--m);font-weight:500}.epCount{display:flex;border:1px solid var(--b);border-radius:10px;overflow:hidden;align-items:center;flex-shrink:0}.epCount button,.epRemove{cursor:pointer;color:var(--p);font-size:18px;background:var(--pl);border:0;width:33px;height:39px;padding:0}.epRemove{background:none;color:var(--m);width:21px}.epCount input[type=number]{border:0;border-radius:0;padding:4px;width:48px;font-size:16px;font-weight:700;text-align:center;appearance:textfield}.epCount input::-webkit-inner-spin-button{-webkit-appearance:none}.ep266 .m:empty{display:none}.ep266 .m{font-size:12px}
@media(max-width:520px){.epItem{flex-wrap:wrap}.epName{flex-basis:100%}.epRemove{margin-left:auto;width:34px}.ep266{bottom:calc(-24px - env(safe-area-inset-bottom));padding-bottom:calc(10px + env(safe-area-inset-bottom))}.ep266 .btn{font-size:13px}.epDialog{padding:14px}#hw{font-size:clamp(12px,3.6vw,15px)}}
.nl b,.spl-o{letter-spacing:1px!important}.nl b{padding:0}.tkr.eps265{cursor:pointer}.tkr.eps265>div{flex-wrap:wrap}.tkr.eps265 .bd{white-space:normal}
@media print{.ep266,.epDialog{display:none!important}}
.epDist{grid-template-columns:minmax(0,1fr);max-width:100%}.epDist>*{min-width:0;max-width:100%}.epDist .vxb{flex-wrap:wrap}.epDist .vxb .btn{white-space:normal}.epDist select{text-overflow:ellipsis}.epDialog .row{flex-wrap:wrap}.epDialog .vxb button{white-space:normal}

</style></head><body>${draft ? '<div class="wm">PROJET</div>' : ""}<button class="pb" onclick="print()">Imprimer / PDF</button>
<div class="hd"><b>EPS.SARL | OPÉRATIONS</b><span>DOCUMENT DISCIPLINAIRE<br>${E(d.ref)}</span></div>
<div class="dt">Fait à Nouakchott, le ${dt}</div><h1>${map ? "NOTIFICATION DE MISE À PIED DISCIPLINAIRE" : avt ? "LETTRE D’AVERTISSEMENT DISCIPLINAIRE" : "DEMANDE D’EXPLICATION"}</h1><div class="ob">${E(d.objet)}</div>
<table class="in"><tr><td>À</td><td>${E(d.civilite)} ${E(a.nom)} - Matricule n° ${E(d.matricule)}</td></tr><tr><td>Fonction</td><td>${E(fonc)} - ${E(eq)}</td></tr><tr><td>Affectation</td><td>${E(d.affectation || a.service || "")}</td></tr><tr><td>Référence</td><td>${E(d.ref)}</td></tr></table>
${corps}${fin}<div class="ft">Document interne RH | Copie : dossier personnel &nbsp; ${E(d.ref)}${trace}</div></body></html>`;
}
let DSEC = "", DSF = "att";
const DSECL = { DE: ["📝", "Demandes d’explication", "Nouvelle demande"], AVT: ["⚠️", "Lettres d’avertissement", "Nouvelle lettre"], MAP: ["⛔", "Mises à pied", "Nouvelle mise à pied"] };
/* étape en attente d'un dossier : [libellé, couleur, en attente ?] */
function dEtape(d) { const t = today();
  if (d.type == "DE") {
    if (d.de_etape == "redigee") return ["À remettre à l’agent", "warn", 1];
    if (d.avis_mesure == "classement") return ["Classée sans suite", "ok", 0];
    if (d.suite == "decide") return ["Décision prise", "ok", 0];
    if (d.suite == "transmis") return ["Décision attendue (transmis)", "bad", 1];
    if (["signee", "refus"].includes(d.de_etape) && !d.avis_mesure) return ["Avis de l’émetteur attendu", "warn", 1];
    if (d.avis_mesure) return ["Décision attendue", "bad", 1];
    return [DS[d.statut] || d.statut, "info", d.statut == "propose" ? 1 : 0]; }
  if (d.de_etape == "redigee") return ["À remettre à l’agent", "warn", 1];
  if (!d.de_etape && d.statut == "propose") return ["À valider", "warn", 1];
  if (d.type == "MAP" && d.mp_debut) { if (t < d.mp_debut) return [`À venir : du ${fd(d.mp_debut)} au ${fd(d.mp_fin)}`, "info", 1]; if (t <= d.mp_fin) return [`En cours : du ${fd(d.mp_debut)} au ${fd(d.mp_fin)}`, "info", 1]; return ["Terminée", "ok", 0]; }
  if (d.statut == "refuse") return ["Refusée", "bad", 0];
  return [d.de_etape == "refus" ? "Notifiée (refus constaté)" : "Notifiée", "ok", 0]; }
queueMicrotask(() => Object.assign(ACT, {
  dsec(b) { NAVH.push("disc"); DSEC = b.dataset.k; DSF = "att"; try { history.pushState({ eps: NAVH.length }, ""); } catch (e) { } draw(); },
  dsf(b) { DSF = b.dataset.v; draw(); },
  async dnouv(b) { const k = b.dataset.k; if (k == "DE") return ACT.denew(b);
    const L = DL.filter(d => d.type == "DE" && ["signee", "refus"].includes(d.de_etape) && d.suite != "decide" && d.avis_mesure != "classement");
    const o = L.map(d => [String(d.id), (d.agents?.nom || d.matricule) + " — " + d.ref.replace("EPS/OPS/DISC/", "") + " — " + d.objet]);
    if (k == "MAP") o.push(["__manuel", "➕ Sans demande d’explication (saisie manuelle)"]);
    if (!o.length) return toast("Aucune demande d’explication signée ou refusée en attente de décision");
    ask(DSECL[k][2] + " — à partir de quelle demande d’explication ?", [{ k: "d", l: "Demande d’explication concernée (l’objet est repris)", o }], v => { if (v.d == "__manuel") return ACT.dnew(); deDecider(+v.d, k); }); },
}));
V.disc = async () => {
  if (DSEC && NAVH[NAVH.length - 1] != "disc") DSEC = "";
  const { data, error } = await sb.from("discipline").select("*, agents(nom,equipe,service,badge,zone,fonction)").order("created_at", { ascending: false });
  if (error) throw error;
  DL = (data || []).filter(d => agSvc(d.agents));
  const L = DL.filter(d => d.type == DSEC && (DSF == "tout" || dEtape(d)[2])), val = DV.includes(ME.role);
  const fb = (k, v, l) => `<button class="btn ${DF[k] == v ? "p" : ""}" data-a="df" data-k="${k}" data-v="${v}">${l}</button>`;
  const avm = DL.filter(d => d.type == "DE" && ["signee", "refus"].includes(d.de_etape) && !d.avis_mesure && d.etabli_par == UID).length, dcm = DL.filter(d => d.suite == "transmis" && (d.transmis_a || []).includes(UID)).length;
  const alerte = avm || dcm ? `<div class="card" style="border-left:4px solid var(--red)"><b>${avm ? `🧭 ${avm} demande(s) d’explication attendent votre avis. ` : ""}${dcm ? `⚖️ ${dcm} dossier(s) vous sont transmis pour décision.` : ""}</b></div>` : "";
  const peutCreer = k => k == "DE" ? DE_ETAB.includes(ME.role) : DV.includes(ME.role) || DE_ETAB.includes(ME.role) || DE_DEC.includes(ME.role);
  if (!DSEC) return alerte + (await discTardifs().catch(() => "")) + head("Discipline", `${DL.length} dossier(s)`, DE_ETAB.includes(ME.role) ? `<button class="btn" data-a="msig">✍️ Ma signature</button>` : "")
    + Object.entries(DSECL).map(([k, [ic, l]]) => { const T = DL.filter(d => d.type == k), att = {}; T.forEach(d => { const e = dEtape(d); if (e[2]) { const key = e[0].replace(/ :.*$/, ""); att[key] = att[key] || [0, e[1]]; att[key][0]++; } });
      return `<button type="button" class="card" data-a="dsec" data-k="${k}" style="display:flex;gap:12px;align-items:center;width:100%;text-align:left;font:inherit;color:inherit;cursor:pointer;padding:14px"><span style="font-size:26px">${ic}</span><span style="flex:1"><b style="font-size:15px">${l}</b><span style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px">${Object.entries(att).map(([a, [n, c]]) => `<span class="bd ${c}">${n} ${a.charAt(0).toLowerCase() + a.slice(1)}</span>`).join("") || '<span class="m">Rien en attente</span>'}</span></span><b style="font-size:24px">${T.length}</b><span class="m" style="font-size:20px">›</span></button>`; }).join("");
  const [ic, lab, nv] = DSECL[DSEC], nAtt = DL.filter(d => d.type == DSEC && dEtape(d)[2]).length, nTot = DL.filter(d => d.type == DSEC).length;
  return alerte + head(ic + " " + lab, `${nTot} dossier(s) · ${nAtt} en attente`, peutCreer(DSEC) ? `<button class="btn p" data-a="dnouv" data-k="${DSEC}" style="background:#16a34a;border-color:#16a34a">＋ ${nv}</button>` : "")
    + `<div class="row" style="justify-content:flex-start;gap:6px;margin:6px 0"><button class="btn ${DSF == "att" ? "p" : ""}" data-a="dsf" data-v="att">En attente (${nAtt})</button><button class="btn ${DSF == "tout" ? "p" : ""}" data-a="dsf" data-v="tout">Toutes (${nTot})</button></div>`
    + (L.length ? "" : `<div class="card m">${DSF == "att" ? "Aucun dossier en attente." : "Aucun dossier."}</div>`) + (L.map(d => { const a = d.agents || {}; return `<div class="card"><div class="row"><div><span class="lk" data-a="fiche" data-m="${E(d.matricule)}">${E(a.nom)}</span> <span class="m">ID ${E(d.matricule)} · ${E(equipeNomLong(a.equipe))}</span><div class="m">${E(d.ref)}</div></div><div>${(() => { const e = dEtape(d); return `<span class="bd ${e[1]}">${e[2] ? "⏳ Étape : " : "✓ "}${e[0]}</span>`; })()}</div></div>
<div style="margin-top:6px"><b>${E(d.objet)}</b>${tstB(d)}</div><div class="m">Faits du ${fd(d.date_faits)} · proposé par ${E(d.propose_nom)} le ${fd(String(d.created_at).slice(0, 10))}${d.decide_nom ? " · décision : " + E(d.decide_nom) : ""}${d.mp_debut ? " · MAP du " + fd(d.mp_debut) + " au " + fd(d.mp_fin) + " (" + d.mp_jours + " j), reprise le " + fd(d.reprise) : ""}${d.commentaire ? " · « " + E(d.commentaire) + " »" : ""}</div>
${d.de_etape ? `<div class="m">Établie par <b>${E(d.etabli_nom || "")}</b>${d.etabli_fonction ? " (" + E(d.etabli_fonction) + ")" : ""} le ${dmy(d.created_at)} ${hm(d.created_at)}${d.delegue_nom ? " · remise déléguée à " + E(d.delegue_nom) : ""}${d.consigne_delegation ? " (« " + E(d.consigne_delegation) + " »)" : ""}${d.signe_le ? " · remise le " + dmy(d.signe_le) + " " + hm(d.signe_le) + " par " + E(d.recueilli_nom) : ""}${d.de_ref && d.type != "DE" ? " · suite de " + E(d.de_ref) : ""}${d.doc_hash ? ` · <span title="Identifiant numérique du document signé (non imprimé)">🔐 identifiant ${E(d.doc_hash)}</span>` : ""}</div>${d.avis_mesure ? `<div class="m">Avis de ${E(d.avis_nom)} : <b>${E(MESL[d.avis_mesure])}${d.avis_jours ? " (" + d.avis_jours + " j)" : ""}</b>${d.suite == "transmis" ? " · transmis à " + E(d.transmis_noms || "") : d.suite == "decide" ? " · décision prise" : d.suite == "sans_suite" ? " · classé sans suite" : ""}</div>` : ""}` : ""}
<div class="row" style="justify-content:flex-start;gap:6px;margin-top:8px">${admB("disc", d)}${d.de_etape ? (d.de_etape == "redigee" ? `<button class="btn" data-a="deprev" data-i="${d.id}">Aperçu</button>${[d.etabli_par, d.delegue_uid].includes(UID) || DE_ETAB.slice(0, 3).includes(ME.role) || (d.delegue_dir && ["direction", "responsable_ops", "coordinateur_ops", ...DE_DIRN].includes(ME.role)) ? `<button class="btn p" data-a="deremise" data-i="${d.id}">Remettre à l’agent</button>` : ""}` : `<button class="btn p" data-a="depdf" data-i="${d.id}">📄 PDF signé</button><button class="btn" data-a="deshare" data-i="${d.id}">📤 Partager</button>${d.type == "DE" && !d.avis_mesure && (d.etabli_par == UID || DE_AV.includes(ME.role)) ? `<button class="btn w" data-a="deavis" data-i="${d.id}">🧭 Avis et suite</button>` : ""}${d.type == "DE" && ["avertissement", "map", "convocation", "licenciement"].includes(d.avis_mesure) && d.suite != "decide" && ((d.suite != "transmis" && d.etabli_par == UID && ["avertissement", "map"].includes(d.avis_mesure)) || (d.transmis_a || []).includes(UID) || DE_DEC.includes(ME.role)) ? `<button class="btn w" data-a="dedec" data-i="${d.id}">⚖️ Décider</button>` : ""}`) : `<button class="btn" data-a="ddoc" data-i="${d.id}">${d.statut == "propose" ? "Aperçu du document" : "Document / PDF"}</button>`}${!d.de_etape && val && d.statut == "propose" ? `<button class="btn p" data-a="dval" data-i="${d.id}">Valider</button><button class="btn d" data-a="dref" data-i="${d.id}">Refuser</button>` : ""}${!d.de_etape && val && d.statut == "valide" ? `<button class="btn p" data-a="dnot" data-i="${d.id}">Marquer comme remis à l’agent</button>` : ""}</div></div>`; }).join("") || `<div class="card m">Aucun dossier.</div>`)
    + `<div class="m">Les documents suivent le modèle EPS (références EPS/OPS/DISC/DE-ou-MAP-ID/année). La sanction, la durée et les dates sont toujours saisies et validées par une personne. À la validation d’une mise à pied, les jours concernés apparaissent automatiquement comme « Mise à pied » dans le suivi de présence.</div>`;
};
/* chefs d'équipe : discipline de leur service en lecture seule (consultation des documents uniquement) */
queueMicrotask(() => ["dnouv", "deavis", "dedec", "deremise", "dnot", "dval", "dref", "denew"].forEach(k => { const f = ACT[k]; if (f) ACT[k] = (...x) => /^chef_/.test(ME.role) && NAV == "disc" ? toast("Discipline : consultation seule pour les chefs d’équipe") : f(...x); }));
{ const vd = V.disc; V.disc = async () => { const h = await vd(); return /^chef_/.test(ME.role) ? h.replace(/<button[^>]*data-a="(dnouv|deavis|dedec|deremise|dnot|dval|dref|msig|deshare)"[^>]*>[\s\S]*?<\/button>/g, "") : h; }; }


/* ---------- Magasin ---------- */
const MGR = ["direction", "responsable_ops", "approvisionnement", "responsable_comptabilite"], MVR = ["direction", "responsable_ops", "coordinateur_ops", "approvisionnement", "responsable_comptabilite"], BA = { demande: "À approuver", approuve: "Approuvé", refuse: "Refusé", servi: "Servi" }, BB = { demande: "warn", approuve: "info", refuse: "bad", servi: "ok" };
let MG = [], AR = [], BL = [], MF = 0;
/* unité propre à un magasin (magasin_seuils.unite) et pluriel automatique des unités */
let MU = {};
const muSet = L => (L || []).forEach(x => { MU[x.magasin_id + ":" + x.article_id] = { u: x.unite || "", c: x.conditionnement || "" }; });
const uM = (m, a, d) => (MU[m + ":" + a] || {}).u || d || "", cM = (m, a, d) => (MU[m + ":" + a] || {}).c || d || "";
const uPl = (q, u) => { u = String(u || ""); const n = Math.abs(+q); if (!u || !(n >= 2) || /[sxz]$/i.test(u) || u.length <= 2 || /[\d.()]/.test(u) || /^(kg|ml|cl|g|l)$/i.test(u)) return u; return /(eau|au|eu)$/i.test(u) ? u + "x" : /al$/i.test(u) ? u.slice(0, -2) + "aux" : u + "s"; };
const qU = (q, u) => `${q} ${E(uPl(q, u))}`;
/* compteurs − / ＋ (appui long : défile) et unités ◀ ▶ — formulaires des magasins */
const stpH = (cls, v, at = "") => `<div class="stp"><button type="button" class="stpb" data-sd="-1" tabindex="-1" aria-label="Moins">−</button><input class="${cls}" type="number" inputmode="decimal" min="0" step="any" value="${E(v ?? "")}" placeholder="0" ${at}><button type="button" class="stpb" data-sd="1" tabindex="-1" aria-label="Plus">＋</button></div>`;
/* L : unités proposées ; F : facteur de conversion vers l’unité de stock ; autre : « Autre… » en bout de liste */
const unH = (cls, L, v, F, autre) => { L = [...new Set([v, ...L].map(x => String(x || "").trim()).filter(Boolean))]; if (autre) L.push("…"); v = v || L[0] || "";
  return `<div class="uns${L.length < 2 ? " un1" : ""}" data-ul="${E(JSON.stringify(L))}"${F ? ` data-uf="${E(JSON.stringify(F))}"` : ""}><button type="button" data-ud="-1" tabindex="-1" aria-label="Unité précédente">◀</button><span>${E(v == "…" ? "Autre…" : v)}</span><button type="button" data-ud="1" tabindex="-1" aria-label="Unité suivante">▶</button><input type="hidden" class="${cls}" value="${E(v)}"></div>`; };
const unFact = el => { const w = el && el.querySelector(".uns"); if (!w) return 1; const F = JSON.parse(w.dataset.uf || "{}"), u = w.querySelector("input").value; return +F[u] || 1; };
function unMaj(r) { if (!r) return; const w = r.querySelector(".uns"), i = r.querySelector(".stp input"); if (!w || !i) return; const u = w.querySelector("input").value; w.querySelector("span").textContent = u == "…" ? "Autre…" : uPl(+i.value || 0, u); }
/* conditionnement « carton × 12 rouleaux », « Carton de 6 bidons » → { u: "carton", f: 12 } */
function condCont(c, us) { const m = String(c || "").match(/^\s*([a-zA-ZÀ-ÿ]+)[^\d]{0,12}?(\d+(?:[.,]\d+)?)/); if (!m) return null; let u = m[1].toLowerCase(); if (u.length > 3 && /s$/.test(u)) u = u.slice(0, -1); const f = +m[2].replace(",", "."); if (!(f > 1) || ccNorm(u) == ccNorm(String(us || "").replace(/s$/i, ""))) return null; return { u, f }; }
(() => { let t1, t2; const stop = () => { clearTimeout(t1); clearInterval(t2); };
  const step = b => { const i = b.parentElement.querySelector("input"), d = +b.dataset.sd, v = Math.max(0, Math.round(((+i.value || 0) + d) * 1000) / 1000); i.value = v; i.classList.remove("tku", "tkd"); void i.offsetWidth; i.classList.add(d > 0 ? "tku" : "tkd"); i.dispatchEvent(new Event("input", { bubbles: true })); };
  document.addEventListener("pointerdown", e => { const b = e.target.closest && e.target.closest(".stpb"); if (!b) return; e.preventDefault(); stop(); step(b); t1 = setTimeout(() => { t2 = setInterval(() => step(b), 70); }, 450); });
  ["pointerup", "pointercancel"].forEach(k => document.addEventListener(k, stop, true)); window.addEventListener("blur", stop);
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-ud]"); if (!b) return; const w = b.closest(".uns"), L = JSON.parse(w.dataset.ul || "[]"), h = w.querySelector("input"); if (L.length < 2) return;
    let k = (L.indexOf(h.value) + +b.dataset.ud + L.length) % L.length, v = L[k];
    if (v == "…") { const n = (prompt("Unité (ex. : carton, sachet, rame…)") || "").trim(); if (!n) return; L.splice(L.length - 1, 0, n); w.dataset.ul = JSON.stringify(L); v = n; }
    h.value = v; h.dispatchEvent(new Event("change", { bubbles: true })); const r = w.closest("[data-stl]"); if (r && r.querySelector(".stp")) unMaj(r); else w.querySelector("span").textContent = v == "…" ? "Autre…" : v; });
  document.addEventListener("input", e => { if (e.target.closest && e.target.closest(".stp")) unMaj(e.target.closest("[data-stl]")); });
})();
V.mag = async () => {
  const MAN = SVM.includes(ME.role), seeStock = DOT_REC.includes(ME.role) && !MAN, cen = MG.length ? MG.find(x => x.central) : null;
  const [m, a, bs] = await Promise.all([sb.from("magasins").select("*").order("central", { ascending: false }).order("id"), sb.from("articles").select("*").eq("actif", true).order("nom"), sb.from("besoins").select("*, articles(nom,unite), magasins(nom)").order("created_at", { ascending: false }).limit(400)]);
  MG = (m.data || []).filter(x => x.actif !== false && magOk(x)); AR = a.data || []; BL = (bs.data || []).filter(b => !MAN || b.demandeur == UID); if (MGR.includes(ME.role)) { const nv = BL.filter(x => x.statut == "demande" && !x.vu_le && x.demandeur != UID).map(x => x.id); if (nv.length) sb.rpc("besoin_vu", { p_ids: nv }).then(() => { }, () => { }); } await dotLoad();
  if (!MF || !MG.some(x => x.id == MF)) MF = ["approvisionnement", "responsable_comptabilite", "direction"].includes(ME.role) ? (MG.find(x => x.central)?.id || 0) : 2;
  const M = MG.find(x => x.id == MF) || {}, [st, mv, bi, co, se, al] = await Promise.all([seeStock ? sb.from("stock_actuel").select("*").eq("magasin_id", MF) : { data: [] }, seeStock ? sb.from("mouvements_stock").select("*, articles(nom,unite)").eq("magasin_id", MF).order("created_at", { ascending: false }).limit(40) : { data: [] },
    seeStock ? sb.from("bilans_magasin").select("id,jour,fait_nom,lignes,observations,created_at").eq("magasin_id", MF).order("created_at", { ascending: false }).limit(5) : { data: [] }, seeStock && !M.central ? sb.rpc("conso_analyse", { p_magasin: MF, p_jours: 30 }) : { data: [] }, sb.from("magasin_seuils").select("magasin_id,article_id,seuil,unite,conditionnement").eq("magasin_id", MF), sb.from("seuil_alertes").select("*").eq("magasin_id", MF).eq("ouverte", true)]), sv = seeStock ? await sb.from("stock_verifs").select("article_id,quantite,stock_avant,par_nom,le").eq("magasin_id", MF).eq("resolu", false) : { data: [] };
  const SE = Object.fromEntries((se.data || []).map(x => [x.article_id, +x.seuil])), CPT = false; muSet(se.data);
  const cat = Object.fromEntries(AR.map(x => [x.id, x.categorie || "Autre"])), rows = (st.data || []).filter(r => +r.stock != 0 || (mv.data || []).some(x => x.article_id == r.article_id)).sort((x, y) => (cat[x.article_id] || "").localeCompare(cat[y.article_id] || "") || x.article.localeCompare(y.article));
  const AIN = [1, 2], mb = x => AIN.includes(x.id) ? (x.id == MG.find(y => AIN.includes(y.id)).id ? `<button class="btn ${AIN.includes(MF) ? "p" : ""}" data-a="mf" data-i="${AIN.includes(MF) ? MF : x.id}">✈️ AINO</button>` : "") : `<button class="btn ${MF == x.id ? "p" : ""}" data-a="mf" data-i="${x.id}">${E(x.central ? "🏬 Magasin central" : x.nom.replace(/^Magasin – /, ""))}</button>`;
  const ainoSub = AIN.includes(MF) && MG.filter(x => AIN.includes(x.id)).length > 1 ? `<div class="card row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap;margin-top:-4px"><span class="m">AINO :</span>${MG.filter(x => AIN.includes(x.id)).map(x => `<button class="btn ${MF == x.id ? "p" : ""}" data-a="mf" data-i="${x.id}">${x.id == 1 ? "Magasin extérieur (réserve)" : "Magasin intérieur (côté piste)"}</button>`).join("")}</div>` : "";
  const ED = MVW.includes(ME.role) && (!M.central || MCEN.includes(ME.role)) && !CPT, btn = (w, s, l, c = "") => `<button class="btn ${c}" data-a="mvsaisir" data-m="${MF}" data-s="${s}">${l}</button>`;
  const acts = !seeStock ? "" : M.central ? `${MCEN.includes(ME.role) ? btn(0, "entree", "+ Entrée (réception fournisseur)", "p") : ""}${DOT_PREP.includes(ME.role) ? `<button class="btn w" data-a="dotnew">+ Bon de dotation vers un site</button>` : ""}`
    : M.id == 1 ? (ED ? btn(0, "sortie", "+ Sortie / distribution", "p") + btn(0, "entree", "+ Entrée / retour") : "") : M.id == 2 ? (ED ? btn(0, "sortie", "+ Sortie quotidienne", "p") + btn(0, "entree", "+ Entrée / retour") : "") : (ED ? btn(0, "sortie", "+ Consommation du site") : "");
  const sig = s => ({ "Dépassement grave": "bad", Hausse: "warn", Chute: "info", Normal: "ok" }[s] || "");
  const SC = await seuilCarte().catch(() => "");
  const SA = seeStock && SCR.includes(ME.role), TR = MGR.includes(ME.role), TOUT = BVOIT.includes(ME.role), GG = bGroupes(BL), enc = g => !g.L.every(x => ["servi", "refuse"].includes(x.statut)), mien = g => g.L[0].demandeur == UID;
  const aTr = g => enc(g) && g.L.some(x => ["demande", "approuve"].includes(x.statut) && !x.rupture && !x.penurie);
  const nMes = GG.filter(g => mien(g) && enc(g)).length, nTr = TR ? GG.filter(aTr).length : 0, nEnc = GG.filter(g => enc(g) && (TOUT || mien(g))).length;
  if (NAV == "magb") { const F = [...(TOUT ? [["tout", "Toutes en cours", nEnc]] : []), ["mes", "Mes demandes", nMes], ...(TR ? [["trait", "À traiter", nTr]] : []), ["fin", "Terminées"]];
    if (!F.some(f => f[0] == BF)) BF = F[0][0];
    const STK = {}; if (BF == "trait") { const ids = [...new Set(BL.map(b => b.magasin_id).filter(Boolean))]; if (ids.length) { const r = await sb.from("stock_actuel").select("magasin_id,article_id,stock").in("magasin_id", ids); (r.data || []).forEach(x => STK[x.magasin_id + ":" + x.article_id] = +x.stock); } }
    const G = BF == "tout" ? GG.filter(enc) : BF == "mes" ? GG.filter(mien).sort((x, y) => enc(y) - enc(x)) : BF == "trait" ? GG.filter(aTr).sort((x, y) => (y.L[0].urgence == "urgente") - (x.L[0].urgence == "urgente") || (x.L[0].created_at < y.L[0].created_at ? -1 : 1)) : GG.filter(g => !enc(g) && (TOUT || mien(g)));
    await brecLoad(G);
    return head("Expressions de besoin", TOUT ? "Toutes les demandes, les vôtres et celles à traiter" : "Vos demandes et leur suivi") + `<button class="btn w" data-a="bnew" style="width:100%;justify-content:center;padding:12px;font-size:15px;margin:4px 0 10px">＋ Nouvelle expression de besoin</button>
<div class="mchips">${F.map(([k, l, n]) => `<button class="mchip ${BF == k ? "on" : ""}" data-a="bf" data-v="${k}">${l}${n ? `<i>${n}</i>` : ""}</button>`).join("")}</div>
${BF == "trait" ? `<div class="m" style="margin:6px 0">Choisissez le statut de chaque article (ou « Tout servir »), puis Enregistrer : le demandeur est informé ligne par ligne.</div>` : ""}
${G.map(g => bFacture(g, BF == "trait" ? "trait" : "mes", STK)).join("") || `<div class="card m">${BF == "fin" ? "Aucune demande terminée." : BF == "mes" ? "Vous n’avez aucune demande." : BF == "trait" ? "Rien à traiter." : "Aucune demande en cours."}</div>`}`; }
  const msel = `<div class="card row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap">${MG.map(mb).join("")}</div>${ainoSub}`;
  const seuilTab = !SA || NAV != "mags" ? "" : `<div class="card sc"><div class="row"><h2 style="margin:0">Seuils minimaux — ${E(M.nom || "")}</h2><div style="display:flex;gap:6px;flex-wrap:wrap">${APB(MF)}${SEUW.includes(ME.role) ? `<button class="btn" data-a="seuils" data-m="${MF}">✏️ Modifier les seuils</button>` : ""}</div></div><table><tr><th>Article</th><th>Seuil</th><th>Stock</th></tr>${(se.data || []).map(x => { const a = AR.find(y => y.id == x.article_id) || {}, r = (st.data || []).find(y => y.article_id == x.article_id), q = r ? +r.stock : null, u = uM(MF, x.article_id, a.unite); return `<tr><td>${E(a.nom || "")}</td><td>${qU(x.seuil, u)}</td><td>${q == null ? "—" : qU(q, u)} ${q != null && q <= +x.seuil ? `<span class="bd bad">${q <= 0 ? "Rupture" : "Seuil bas"}</span>` : ""}</td></tr>`; }).join("") || `<tr><td colspan="3" class="m">Aucun seuil défini pour ce magasin.</td></tr>`}</table></div>` + SC;
  const nAl = (al.data || []).length, nCmd = (ACC[ME.role] || []).includes("cmd") ? await cmNbAFaire().catch(() => 0) : -1;
  const tl = (k, ic, t, st, n, c) => `<button class="mtile" data-a="sxgo" data-k="${k}"><span class="mti">${ic}</span><b>${t}</b><span class="m">${st}</span>${n ? `<span class="bd ${c} mtn">${n}</span>` : ""}</button>`;
  const rxTile=DOT_REC.includes(ME.role)?`<button class="mtile" data-a="rxOpen"><span class="mti">📥</span><b>Bons de réception</b><span class="m">En attente · Clôturés · Journal</span>${DOT.some(d=>d.statut==='en_transit')?`<span class="bd warn mtn">${DOT.filter(d=>d.statut==="en_transit").length}</span>`:""}</button>`:"";
  const tiles = `<div class="mtiles">${rxTile}${tl("magb", "📝", "Expressions de besoin", TOUT ? "toutes les demandes, en lancer une" : "mes demandes, en lancer une", nEnc, "warn")}${seeStock ? tl("mags", "📦", "Mouvements & stock", "tableau, bilan, seuils", nAl, "bad") + tl("magc", "📈", "Consommation", "statistiques par article") : ""}${nCmd >= 0 ? tl("cmd", "🛒", "Demandes d’achat", "réservé", nCmd, "info") : ""}</div>`;
  return (NAV == "mag" ? head("Magasins", "Magasin central, magasins de l’aéroport et des sites", `<div style="display:flex;gap:6px;flex-wrap:wrap">${APB()}${["direction", "responsable_ops", "approvisionnement", "responsable_comptabilite"].includes(ME.role) ? `<button class="btn" data-a="rxAdd">+ Article</button>` : ""}</div>`) + tiles
      + (seeStock && nAl ? `<div class="card" style="border-left:4px solid var(--red);cursor:pointer" data-a="sxgo" data-k="mags"><b>🚨 ${nAl} alerte${nAl > 1 ? "s" : ""} de stock · ${E(M.nom || "")}</b><div class="m">${al.data.slice(0, 4).map(x => E((AR.find(y => y.id == x.article_id) || {}).nom || "") + (+x.stock <= 0 ? " : rupture" : " : seuil bas")).join(" · ")}</div></div>` : "")
    : head("Mouvements & stock", "Touchez un article pour voir son historique", `<button type="button" class="btn p" data-a="rxOpen">Bons de réception</button><button type="button" class="btn" data-a="rxJournal">Journal</button><button class="btn" data-a="mprint" data-k="mstk">🖨 Imprimer</button>`))
    + (seeStock && NAV == "mags" ? `${msel}
<div class="card"><div class="row"><h2 style="margin:0">${E(M.nom || "")}</h2><div style="display:flex;gap:6px;flex-wrap:wrap">${acts}${BILW.includes(ME.role) && !CPT ? `<button class="btn" data-a="bilan" data-m="${MF}">📋 Bilan (inventaire)</button>` : ""}${SEUW.includes(ME.role) && !CPT ? `<button class="btn" data-a="seuils" data-m="${MF}">Seuils minimaux</button>` : ""}</div></div>
<div class="m">${M.central ? "Toutes les dotations des sites de Nouakchott (aéroport compris) sortent d’ici par bon de dotation ; les achats et réceptions fournisseurs y entrent." : M.id == 1 ? "Réserve de l’aéroport : reçoit les dotations du magasin central, ravitaille le magasin intérieur et, en cas de rupture, sert directement les sous-sites (ASECNA comptée à part)." : M.id == 2 ? "Point de distribution : sorties quotidiennes vers le terminal et les sous-sites de l’aéroport ; ravitaillé par le magasin extérieur." : "Magasin du site, alimenté par les bons de dotation du magasin central."}</div></div>
${(sv.data || []).length ? `<div class="card" style="border-left:4px solid #d97706"><h2>⚠️ Inventaire à vérifier</h2><div class="m">Sorties réelles validées alors que le stock enregistré était insuffisant : comptez ces articles et enregistrez un bilan.</div>${sv.data.map(x => { const a = AR.find(y => y.id == x.article_id) || {}, u = uM(MF, x.article_id, a.unite); return `<div class="li"><div><b>${E(a.nom || "")}</b> <span class="bd warn">À vérifier</span><div class="m">Enregistré ${qU(Math.max(0, +x.stock_avant || 0), u)} · sorti ${qU(x.quantite, u)} · ${E(x.par_nom || "")} le ${dmy(x.le)} ${hm(new Date(x.le))}</div></div></div>`; }).join("")}${BILW.includes(ME.role) ? `<div class="row" style="justify-content:flex-start;margin-top:6px"><button class="btn p" data-a="bilan" data-m="${MF}">📋 Faire le bilan</button></div>` : ""}</div>` : ""}
${(al.data || []).length ? `<div class="card" style="border-left:4px solid var(--red)"><h2>🚨 Alertes de stock (${al.data.length})</h2>${al.data.map(x => { const a = AR.find(y => y.id == x.article_id) || {}; return `<div class="li"><div><b>${E(a.nom || "")}</b> <span class="bd bad">${+x.stock <= 0 ? "Rupture" : "Seuil bas"}</span><div class="m">Stock ${qU(x.stock, uM(MF, x.article_id, a.unite))}${SE[x.article_id] ? " · seuil " + qU(SE[x.article_id], uM(MF, x.article_id, a.unite)) : ""} · depuis ${dmy(x.ouverte_le)} ${hm(new Date(x.ouverte_le))}</div></div><button class="btn w" data-a="bnew" data-m="${MF}" data-r="${x.article_id}" data-u="urgente">📝 Expression de besoin</button></div>`; }).join("")}</div>` : ""}
${!M.central && (co.data || []).length ? `<div class="card sc"><h2>📈 Consommation quotidienne (30 derniers jours)</h2><div class="m">Moyenne calculée dès 3 jours de sorties ; le dernier jour est comparé à la moyenne des jours précédents.</div><table><tr><th>Article</th><th>Moyenne / jour</th><th>Dernier jour</th><th>Écart</th><th>Signal</th></tr>${co.data.map(c => `<tr><td>${E(c.article)}</td><td>${c.moyenne ?? "—"} ${E(uPl(c.moyenne, c.unite))}</td><td>${c.dernier} <span class="m">${fd(c.dernier_jour)}</span></td><td>${c.ecart_pct != null ? (c.ecart_pct > 0 ? "+" : "") + c.ecart_pct + " %" : "—"}</td><td><span class="bd ${sig(c.signal)}">${E(c.signal)}</span></td></tr>`).join("")}</table></div>` : ""}
${magStockTab(rows, MF, SE, cat, new Set((sv.data || []).map(x => x.article_id)))}` : "")
    + (NAV == "mags" ? dotCarte() : "")
    + (seeStock && NAV == "mags" && (bi.data || []).length ? `<div class="card"><h2>Derniers bilans</h2>${bi.data.map(b => { const ec = (b.lignes || []).filter(l => +l.ecart); return `<div class="li"><div><b>${fd(b.jour)}</b> · ${E(b.fait_nom || "")} · ${(b.lignes || []).length} article(s) comptés${ec.length ? ` · <span class="bd warn">${ec.length} écart(s)</span>` : ` · <span class="bd ok">sans écart</span>`}${b.observations ? `<div class="m">« ${E(b.observations)} »</div>` : ""}</div><button class="btn" data-a="bilvoir" data-i="${b.id}">Voir</button></div>`; }).join("")}</div>` : "")
    + (seeStock && NAV == "mags" ? `<div class="card sc"><h2>Derniers mouvements</h2><table><tr><th>Date</th><th>Mouvement</th><th>Article</th><th>Qté</th><th>Saisi par</th></tr>${(mv.data || []).map(x => `<tr><td>${fd(x.jour)}</td><td><span class="bd ${x.type == "entree" ? "ok" : "warn"}">${x.type == "entree" ? "Entrée" : "Sortie"}</span> ${E(x.destination ? "→ " + x.destination : x.tiers ? (x.type == "entree" ? "de " : "→ ") + x.tiers : "")}${x.nature ? `<div class="m">${E(x.nature)}</div>` : ""}${x.note ? `<div class="m">${E(x.note)}</div>` : ""}</td><td>${E(x.articles?.nom)}</td><td>${qU(x.quantite, uM(MF, x.article_id, x.articles?.unite))}</td><td>${E(x.saisi_nom || "")}</td></tr>`).join("") || `<tr><td colspan="5" class="m">Aucun mouvement.</td></tr>`}</table></div>` : "")
    + seuilTab;
};
V.magb = V.mags = V.mag;

/* ---------- Magasins (v196) : pages séparées, stock en tableau, historique d'article, consommation, bon de réception, correction d'une demande servie ---------- */
const BVOIT = ["direction", "responsable_ops", "coordinateur_ops", "superviseur_principal", "approvisionnement", "responsable_comptabilite", "responsable_technique"];
const BCORR = ["ff122021-ec6b-4f63-9e39-2f7c8a396fc0", "ecb07109-40c1-48d8-bf91-50166dea6212", "82ce22cc-3fb5-44c8-9cb7-138820065558"];
let BF = "", BREC = {}, MART = null, MPER = "mois", MD1 = "", MD2 = "", MCM = 0;
const bPeutCorr = x => (x.statut == "servi" || +x.qte_servie > 0) && (BCORR.includes(UID) || x.servi_par == UID || (!x.servi_par && x.servi_nom && x.servi_nom == ME.nom));
async function brecLoad(G) { const k = [...new Set((G || []).map(g => g.k).filter(Boolean))]; if (!k.length) return; for (let i = 0; i < k.length; i += 150) { const { data } = await sb.from("besoin_receptions").select("groupe,statut,ecarts").in("groupe", k.slice(i, i + 150)); (data || []).forEach(r => BREC[r.groupe] = r); } }
const brecB = g => { const L = g.L, r = BREC[g.k], mine = L[0].demandeur == UID; if (!L.some(x => +x.qte_servie > 0) || (!mine && !r)) return "";
  const st = r ? (r.statut == "signe" ? (r.ecarts ? `<span class="bd warn">Reçu · ${r.ecarts} écart${r.ecarts > 1 ? "s" : ""}</span>` : `<span class="bd ok">Reçu conforme</span>`) : `<span class="bd warn">Brouillon</span>`) : `<span class="bd warn">À signer</span>`;
  return `<button class="btn" data-a="brec" data-g="${E(g.k)}">📥 Bon de réception</button>${st}`; };
async function magBase() { if (!MG.length) { const { data } = await sb.from("magasins").select("*").order("central", { ascending: false }).order("id"); MG = (data || []).filter(x => x.actif !== false && magOk(x)); }
  if (!AR.length) { const { data } = await sb.from("articles").select("*").eq("actif", true).order("nom"); AR = data || []; } }
const mPer = () => { const y = ymd(Date.now()), j = n => ymd(Date.now() - n * 864e5); return MPER==="day"?[y,y]:MPER == "7" ? [j(6), y] : MPER == "30" ? [j(29), y] : MPER == "90" ? [j(89), y] : MPER == "dates" && MD1 && MD2 ? [MD1, MD2] : [y.slice(0, 8) + "01", y]; };
const nJ = (d1, d2) => Math.max(1, Math.round((new Date(d2) - new Date(d1)) / 864e5) + 1);
const perChips = () => `<div class="mchips">${[["day","Jour"],["7", "7 jours"], ["mois", "Ce mois"], ["30", "30 jours"], ["90", "3 mois"], ["dates", MPER == "dates" && MD1 ? fd(MD1) + " → " + fd(MD2) : "Dates…"]].map(([k, l]) => `<button class="mchip ${MPER == k ? "on" : ""}" data-a="mper" data-v="${k}">${l}</button>`).join("")}</div>`;
const nf = v => (Math.round(v * 1000) / 1000).toLocaleString("fr-FR");
async function mAll(mk) { let R = []; for (let o = 0; o < 20000; o += 1000) { const { data, error } = await mk().range(o, o + 999); if (error) throw error; R = R.concat(data || []); if (!data || data.length < 1000) break; } return R; }
function magStockTab(R, m, SE, cat, VF = new Set()) { let c0 = null;
  const tr = R.map(r => { const c = cat[r.article_id] || "Autre", u = uM(m, r.article_id, r.unite), q = +m === 2 && VF.has(r.article_id) ? Math.max(0, +r.stock) : +r.stock, s = SE[r.article_id], cd = cM(m, r.article_id, (AR.find(y => y.id == r.article_id) || {}).conditionnement);
    const et = q < 0 ? '<span class="bd bad">Négatif</span>' : q == 0 ? '<span class="bd bad">Rupture</span>' : s && q <= s ? '<span class="bd bad">Bas</span>' : s ? '<span class="bd ok">OK</span>' : "";
    return (c != c0 ? (c0 = c, `<tr class="mc"><td colspan="4">${E(c)}</td></tr>`) : "") + `<tr data-a="mart" data-i="${r.article_id}" data-m="${m}"><td>${E(r.article)}${cd ? `<div class="m">${E(cd)}</div>` : ""}</td><td class="n"><b>${q}</b> ${E(uPl(q, u))}</td><td class="n">${s ? s : "—"}</td><td>${VF.has(r.article_id) ? '<span class="bd warn">⚠ À vérifier</span>' : et}</td></tr>`; }).join("");
  return `<div class="card mtb" id="mstk"><h2>Stock actuel</h2><table><thead><tr><th>Article</th><th class="n">Stock</th><th class="n">Seuil</th><th>État</th></tr></thead><tbody>${tr || `<tr><td colspan="4" class="m">Aucun stock enregistré : commencez par un bilan (inventaire).</td></tr>`}</tbody></table></div>`; }
function magPrint(t, sous, html, pied) { const w = window.open("", "_blank"); if (!w) return toast("Autorisez les fenêtres pour imprimer");
  w.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>${E(t)}</title><style>body{font:12.5px system-ui,Arial,sans-serif;color:#13294F;margin:22px}header{display:flex;align-items:center;gap:14px;border-bottom:2px solid #1B4890;padding-bottom:8px;margin-bottom:10px}header img{height:42px}h1{font-size:17px;margin:0}table{width:100%;border-collapse:collapse;margin-top:8px}th,td{border:1px solid #CBDAF0;padding:4px 6px;text-align:left}th{background:#E1ECFB}.n{text-align:right}tr.mc td{background:#E1ECFB;font-weight:700;text-transform:uppercase;font-size:11px}.bd{font-weight:700}.m{color:#5B6D8C;font-size:11px}button,.mchips{display:none}.sg{display:flex;gap:30px;margin-top:28px}.sg div{flex:1;border-top:1px solid #13294F;padding-top:4px}svg{max-height:110px}</style><style>
.epact{display:flex;align-items:stretch;gap:8px;margin:11px 0;flex-wrap:wrap}.epact.dual{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)}
.epact>*{flex:1;min-width:0}.epact .btn{width:100%;min-height:46px;margin:0;white-space:normal;padding:9px 7px;font-size:14px;line-height:1.32;justify-content:center}
.epact .epwait{color:#855400;background:#fff5df;border-color:#eacb93}.epact div>.row{flex-wrap:wrap}
.eps265>div{flex-wrap:wrap}.eps265>div>span.m{white-space:normal!important;overflow:visible!important;font-size:13px!important}.eps265>div>span:last-child{margin-left:auto}#epTypes .btn{justify-content:center;min-width:0;font-size:13px;padding:10px 5px}#epWhy[hidden]{display:none}
</style><style>
.epDialog{width:min(452px,calc(100vw - 20px));max-height:94dvh;overflow:auto;color:var(--t);background:var(--s);border:1px solid var(--b);border-radius:20px;padding:18px;box-shadow:0 14px 44px #071e4340}
.epDialog::backdrop{background:#0d224da3}.epDialog [hidden]{display:none!important}.epDialog .btn{white-space:normal}
.epDialog label{display:block;margin:10px 0 5px;font-size:13px;font-weight:680}.epDialog select,.epDialog textarea{width:100%;margin-top:5px;font-size:16px}
.epOpt{background:var(--s);color:var(--t);border:1px solid var(--b);font:inherit;text-align:left;display:flex;align-items:center;gap:10px;width:100%;border-radius:12px;cursor:pointer;padding:10px;margin:7px 0}
.epOpt>span{color:#864d00;background:#fff1cd;border-radius:9px;min-width:30px;line-height:32px;text-align:center;font-weight:bold}.epOpt[data-choix="blocage"]>span{color:#a22819;background:#fee7e3}.epOpt[data-choix="note"]>span{color:#2158a6;background:#e0edfe}
.epOpt[aria-pressed=true]{border-color:var(--p);background:var(--pl);box-shadow:inset 0 0 0 1px var(--p)}.epOpt small{display:block;color:var(--m);font-size:12px}.epOpt b{font-size:14px}
#epTarget{padding:10px 12px;border-radius:10px;background:var(--pl);font-size:13px}#epErr{color:var(--red);font-weight:bold}.ep266{position:sticky;bottom:-16px;background:var(--s);border-top:1px solid var(--b);box-shadow:0 -5px 10px #1537690b;z-index:4;padding:9px 0 16px;display:grid;gap:7px}.ep266 .btn,.epPair .btn{min-height:40px;white-space:normal;justify-content:center;line-height:1.3;padding:8px 10px}.ep266 .epWarn,.epHold{background:#fff4dc;color:#814403;border-color:#e6bf7a}.epHold.blocked{background:#fee6df;color:#90221c;border-color:#efbeb0}
.epPair{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);gap:8px}.epDist{padding:12px;margin:1px 0;display:grid;gap:7px;min-width:0}.epDist label{font-size:13px;display:block;margin:0}.epDist select,.epDist textarea{width:100%;min-width:0;margin:4px 0 0}.epItem{display:flex;align-items:center;gap:6px;min-width:0;border-top:1px solid var(--b);padding:8px 0}.epName{flex:1;min-width:0;overflow-wrap:anywhere}.epName select{padding:6px;font-size:14px;font-weight:650;text-overflow:ellipsis}.epName select[data-du]{font-size:13px;color:var(--m);font-weight:500}.epCount{display:flex;border:1px solid var(--b);border-radius:10px;overflow:hidden;align-items:center;flex-shrink:0}.epCount button,.epRemove{cursor:pointer;color:var(--p);font-size:18px;background:var(--pl);border:0;width:33px;height:39px;padding:0}.epRemove{background:none;color:var(--m);width:21px}.epCount input[type=number]{border:0;border-radius:0;padding:4px;width:48px;font-size:16px;font-weight:700;text-align:center;appearance:textfield}.epCount input::-webkit-inner-spin-button{-webkit-appearance:none}.ep266 .m:empty{display:none}.ep266 .m{font-size:12px}
@media(max-width:520px){.epItem{flex-wrap:wrap}.epName{flex-basis:100%}.epRemove{margin-left:auto;width:34px}.ep266{bottom:calc(-24px - env(safe-area-inset-bottom));padding-bottom:calc(10px + env(safe-area-inset-bottom))}.ep266 .btn{font-size:13px}.epDialog{padding:14px}#hw{font-size:clamp(12px,3.6vw,15px)}}
.nl b,.spl-o{letter-spacing:1px!important}.nl b{padding:0}.tkr.eps265{cursor:pointer}.tkr.eps265>div{flex-wrap:wrap}.tkr.eps265 .bd{white-space:normal}
@media print{.ep266,.epDialog{display:none!important}}
.epDist{grid-template-columns:minmax(0,1fr);max-width:100%}.epDist>*{min-width:0;max-width:100%}.epDist .vxb{flex-wrap:wrap}.epDist .vxb .btn{white-space:normal}.epDist select{text-overflow:ellipsis}.epDialog .row{flex-wrap:wrap}.epDialog .vxb button{white-space:normal}

</style></head><body><header><img src="${LG_EPS}" alt="EPS"><div><h1>${E(t)}</h1><div class="m">${E(sous || "")} · imprimé le ${dmy(new Date())} à ${hm(new Date())} par ${E(ME.nom)}</div></div></header>${html}${pied ?? `<div class="sg"><div>Établi par</div><div>Visa du responsable</div></div>`}<script>onload=()=>print()<\/script></body></html>`); w.document.close(); }
/* historique d'un article dans un magasin */
async function magArt() { if (!MART) return `<div class="card m">Choisissez un article dans le tableau du stock.</div>`; await magBase();
  const { a, m } = MART, art = AR.find(x => x.id == a) || {}, M = MG.find(x => x.id == m) || {}, [d1, d2] = mPer(), d2e = d2 > ymd(Date.now()) ? ymd(Date.now()) : d2;
  const [st, mv, se, ou] = await Promise.all([sb.from("stock_actuel").select("stock,unite").eq("magasin_id", m).eq("article_id", a).maybeSingle(), mAll(() => sb.from("mouvements_stock").select("*").eq("magasin_id", m).eq("article_id", a).gte("jour", d1).lte("jour", d2).order("jour", { ascending: false }).order("created_at", { ascending: false })),
    sb.from("magasin_seuils").select("seuil,unite").eq("magasin_id", m).eq("article_id", a).maybeSingle(), sb.from("stock_actuel").select("magasin_id,stock").eq("article_id", a)]);
  const u = se.data?.unite || uM(m, a, art.unite), q = +(st.data?.stock ?? 0), sl = se.data ? +se.data.seuil : null, ent = mv.filter(x => x.type == "entree").reduce((t, x) => t + +x.quantite, 0), sor = mv.filter(x => x.type == "sortie").reduce((t, x) => t + +x.quantite, 0);
  const nj = nJ(d1, d2e), moy = sor / nj, aut = moy > 0 ? q / moy : null, D = {}; mv.forEach(x => { const o = D[x.jour] || (D[x.jour] = { s: 0, e: 0 }); o[x.type == "sortie" ? "s" : "e"] += +x.quantite; });
  const J = []; for (let t = +new Date(d1 + "T00:00:00Z"); t <= +new Date(d2e + "T00:00:00Z") && J.length < 370; t += 864e5) J.push(ymd(t));
  const mx = Math.max(1, ...J.map(j => Math.max(D[j]?.s || 0, D[j]?.e || 0))), W = 10, Hh = 80;
  const svg = `<svg viewBox="0 0 ${J.length * W} ${Hh + 14}" width="100%" height="110" preserveAspectRatio="none" role="img" aria-label="Sorties et entrées par jour">${J.map((j, i) => { const s = D[j]?.s || 0, e = D[j]?.e || 0, hs = s / mx * Hh, he = e / mx * Hh; return `<g><title>${fd(j)} : sorties ${nf(s)}, entrées ${nf(e)}</title>${s ? `<rect x="${i * W + 1}" y="${Hh - hs}" width="${e ? 4 : 8}" height="${hs}" rx="1.5" fill="#2F6FD0"/>` : ""}${e ? `<rect x="${i * W + (s ? 5 : 1)}" y="${Hh - he}" width="${s ? 4 : 8}" height="${he}" rx="1.5" fill="#15803d"/>` : ""}</g>`; }).join("")}<line x1="0" y1="${Hh + .5}" x2="${J.length * W}" y2="${Hh + .5}" stroke="#CBDAF0"/></svg>`;
  const ty = x => x.type == "entree" ? (/bilan|inventaire|ajust/i.test(x.nature || x.note || "") ? ["Bilan +", "info"] : ["Entrée", "ok"]) : (/bilan|inventaire|ajust/i.test(x.nature || x.note || "") ? ["Bilan −", "info"] : ["Sortie", "warn"]);
  const autres = (ou.data || []).filter(x => x.magasin_id != m && MG.some(y => y.id == x.magasin_id));
  return head(E(art.nom || "Article"), E(M.nom || ""), `<button class="btn" data-a="mprint" data-k="mart" data-t="${E("Fiche article — " + (art.nom || "") + " — " + (M.nom || ""))}">🖨 Imprimer</button>`) + `<div id="mart">
${autres.length ? `<div class="mchips">${[{ magasin_id: m, stock: q }, ...autres].map(x => `<button class="mchip ${x.magasin_id == m ? "on" : ""}" data-a="mart" data-i="${a}" data-m="${x.magasin_id}">${E((MG.find(y => y.id == x.magasin_id) || {}).nom?.replace(/^Magasin – /, "") || "")} · ${+x.stock}</button>`).join("")}</div>` : ""}
<div class="mkp"><div><span class="m">Stock actuel</span><b style="${q <= 0 || (sl != null && q <= sl) ? "color:#dc2626" : ""}">${nf(q)}</b><span class="m">${E(uPl(q, u))}${sl != null ? " · seuil " + sl : ""}</span></div><div><span class="m">Sortie / jour</span><b>${nf(moy)}</b><span class="m">moyenne sur ${nj} j</span></div><div><span class="m">Tient encore</span><b>${aut == null ? "—" : "≈ " + Math.floor(aut) + " j"}</b><span class="m">au rythme actuel</span></div></div>
${perChips()}
${await rxStats(a,m,q,mv,d2)}
<div class="card" style="padding:10px"><div class="m">Sorties (bleu) et entrées (vert) par jour, du ${fd(d1)} au ${fd(d2e)}</div>${svg}<div style="display:flex;gap:14px;flex-wrap:wrap" class="m"><span>Entrées : <b style="color:var(--t)">+${nf(ent)}</b></span><span>Sorties : <b style="color:var(--t)">−${nf(sor)}</b></span><span>Mouvements : <b style="color:var(--t)">${mv.length}</b></span></div></div>
<div class="card mtb"><h2>Mouvements</h2><table><thead><tr><th>Date</th><th>Mouvement</th><th class="n">Qté</th><th>Par</th></tr></thead><tbody>${mv.map(x => { const [l, c] = ty(x); return `<tr><td>${fd(x.jour)}</td><td><span class="bd ${c}">${l}</span> ${E(x.destination ? "→ " + x.destination : x.tiers ? (x.type == "entree" ? "de " : "→ ") + x.tiers : "")}${x.nature ? `<div class="m">${E(x.nature)}</div>` : ""}${x.note ? `<div class="m">${E(x.note)}</div>` : ""}</td><td class="n"><b>${x.type == "sortie" ? "−" : "+"}${nf(+x.quantite)}</b></td><td class="m">${E(x.saisi_nom || "")}</td></tr>`; }).join("") || `<tr><td colspan="4" class="m">Aucun mouvement sur la période.</td></tr>`}</tbody></table></div></div>
<div class="row" style="justify-content:flex-start;gap:6px"><button class="btn w" data-a="bnew" data-m="${m}" data-r="${a}">📝 Expression de besoin</button></div>`; }
/* statistiques de consommation (sorties hors transferts entre magasins) */
async function magConso() { await magBase(); const [d1, d2] = mPer(), d2e = d2 > ymd(Date.now()) ? ymd(Date.now()) : d2, n = nJ(d1, d2e), p1 = ymd(new Date(d1 + "T00:00:00Z") - n * 864e5), p2 = ymd(new Date(d1 + "T00:00:00Z") - 864e5);
  const ML = MG.filter(x => !x.central); if (MCM && !ML.some(x => x.id == MCM)) MCM = 0; const ids = MCM ? [MCM] : ML.map(x => x.id); if (!ids.length) return `<div class="card m">Aucun magasin.</div>`;
  let R; try { R = await mAll(() => sb.from("mouvements_stock").select("magasin_id,article_id,quantite,jour,destination").eq("type", "sortie").in("magasin_id", ids).gte("jour", p1).lte("jour", d2).order("id")); } catch (e) { return `<div class="al">Erreur : ${E(e.message)}</div>`; }
  R = R.filter(x => !(x.magasin_id == 1 && x.destination == "Magasin intérieur (côté piste)"));
  const cur = R.filter(x => x.jour >= d1), prv = R.filter(x => x.jour <= p2), A = {};
  cur.forEach(x => { const o = A[x.article_id] || (A[x.article_id] = { t: 0, p: 0, n: 0, m: {} }); o.t += +x.quantite; o.n++; o.m[x.magasin_id] = (o.m[x.magasin_id] || 0) + +x.quantite; });
  prv.forEach(x => { if (A[x.article_id]) A[x.article_id].p += +x.quantite; });
  const L = Object.entries(A).map(([a, o]) => ({ a: +a, ...o, art: AR.find(y => y.id == a) || {} })).sort((x, y) => y.n - x.n || y.t - x.t), mxn = Math.max(1, ...L.map(x => x.n));
  const dest = {}; cur.forEach(x => { const k = x.destination || "Non précisé"; dest[k] = (dest[k] || 0) + 1; }), DL = Object.entries(dest).sort((x, y) => y[1] - x[1]).slice(0, 8);
  const ev = (c, p) => !p ? (c ? "nouveau" : "—") : Math.round((c - p) / p * 100), evH = v => typeof v != "number" ? `<span class="m">${v}</span>` : `<b style="color:${v > 15 ? "#dc2626" : v < -15 ? "var(--ok,#15803d)" : "inherit"}">${v > 0 ? "+" : ""}${v} %</b>`, ndp = prv.length, evT = ev(cur.length, ndp);
  return head("Consommation", "Sorties des magasins (hors transferts entre magasins)", `<button class="btn" data-a="mprint" data-k="mcons" data-t="${E("Consommation — " + (MCM ? (MG.find(x => x.id == MCM) || {}).nom : "tous les magasins") + " — " + fd(d1) + " au " + fd(d2e))}">🖨 Imprimer</button>`) + `<div id="mcons">
<div class="mchips"><button class="mchip ${!MCM ? "on" : ""}" data-a="mcm" data-i="0">Tous les magasins</button>${ML.map(x => `<button class="mchip ${MCM == x.id ? "on" : ""}" data-a="mcm" data-i="${x.id}">${E(x.nom.replace(/^Magasin – /, ""))}</button>`).join("")}</div>
${perChips()}
<div class="mkp"><div><span class="m">Articles sortis</span><b>${L.length}</b><span class="m">du ${fd(d1)} au ${fd(d2e)}</span></div><div><span class="m">Sorties</span><b>${cur.length}</b><span class="m">mouvements</span></div><div><span class="m">vs période précédente</span>${evH(evT)}<span class="m">${ndp} mouvements avant</span></div></div>
<div class="card mtb"><h2>Par article</h2><div class="m">Touchez un article pour voir son historique.</div><table><thead><tr><th>Article</th><th class="n">Total</th><th class="n">/ jour</th><th class="n">Évol.</th></tr></thead><tbody>${L.map(x => { const mm = +Object.entries(x.m).sort((p, q) => q[1] - p[1])[0][0], u = MCM ? uM(MCM, x.a, x.art.unite) : x.art.unite || ""; return `<tr data-a="mart" data-i="${x.a}" data-m="${mm}"><td>${E(x.art.nom || "Article " + x.a)}<div class="mbar"><i style="width:${Math.round(x.n / mxn * 100)}%"></i></div></td><td class="n">${nf(x.t)} ${E(uPl(x.t, u))}</td><td class="n">${nf(x.t / n)}</td><td class="n">${evH(ev(x.t, x.p))}</td></tr>`; }).join("") || `<tr><td colspan="4" class="m">Aucune sortie sur la période.</td></tr>`}</tbody></table></div>
${DL.length ? `<div class="card"><h2>Où partent les articles</h2><div class="m">Part des sorties par destination (nombre de mouvements)</div>${DL.map(([k, v]) => `<div style="display:flex;justify-content:space-between;margin-top:6px;font-size:13px"><span>${E(k)}</span><b>${Math.round(v / cur.length * 100)} %</b></div><div class="mbar"><i style="width:${Math.round(v / cur.length * 100)}%"></i></div>`).join("")}</div>` : ""}</div>`; }
V.maga = magArt; V.magc = magConso;
/* bon de réception : rempli, corrigé puis signé par le demandeur */
async function brecOpen(k) { k = String(k); const {data:linked}=await sb.from("dotations").select("id").eq("eb_groupe",k).in("statut",["valide","a_valider","en_transit","recu","recu_ecart"]); if(linked?.length) {await magBase();return linked.length===1?dotVoir(linked[0].id):rxFolder("all",k)} const q = sb.from("besoins").select("*, articles(nom,unite), magasins(nom)").order("id");
  const [{ data: L0 }, { data: R }] = await Promise.all([/^\d+$/.test(k) ? q.or(`id.eq.${k},groupe.eq.${k}`) : q.eq("groupe", k), sb.from("besoin_receptions").select("*").eq("groupe", k).maybeSingle()]);
  const L = (L0 || []).filter(x => +x.qte_servie > 0); if (!L.length) return toast("Rien n’a encore été servi"); const b = L0[0], mine = b.demandeur == UID, sg = R?.statut == "signe", ed = mine && !sg, RL = Object.fromEntries((R?.lignes || []).map(x => [x.id, x])), u = x => x.unite || x.articles?.unite || "";
  const lig = x => { const r = RL[x.id], rc = r ? +r.recu : +x.qte_servie, ec = rc - +x.qte_servie;
    return `<div class="brl" data-i="${x.id}" data-s="${+x.qte_servie}" style="border-bottom:1px solid var(--b);padding:8px 0"><div style="display:flex;justify-content:space-between;gap:8px"><b>${E(x.articles?.nom || x.article_libre)}</b><span class="m">servi ${qU(+x.qte_servie, u(x))}${x.servi_nom ? " par " + E(x.servi_nom) : ""}</span></div>
${ed ? `<div style="display:grid;grid-template-columns:130px 1fr;gap:8px;align-items:center;margin-top:6px">${stpH("brR", rc)}<span class="bre">${ec ? `<span class="bd warn">Écart ${ec > 0 ? "+" : ""}${nf(ec)}</span>` : `<span class="bd ok">Conforme</span>`}</span></div><input class="brO" placeholder="Observation (obligatoire si écart)" value="${E(r?.obs || "")}" style="margin-top:6px;width:100%">`
      : `<div style="margin-top:4px">Reçu : <b>${qU(rc, u(x))}</b> ${ec ? `<span class="bd warn">Écart ${ec > 0 ? "+" : ""}${nf(ec)}</span>` : `<span class="bd ok">Conforme</span>`}${r?.obs ? `<div class="m">« ${E(r.obs)} »</div>` : ""}</div>`}</div>`; };
  mdOpen(`<div class="row"><h2>📥 Bon de réception</h2><button type="button" class="btn" id="no">✕</button></div><div id="brW">
<div class="m">${E(b.groupe || "EB-" + b.id)} · ${E(b.magasins?.nom || "")} · demandé par ${E(b.demandeur_nom || "")}</div>
<div>${sg ? `<span class="bd ${R.ecarts ? "warn" : "ok"}">Signé le ${dt(R.signe_le)} par ${E(R.recu_nom || "")}${R.ecarts ? " · " + R.ecarts + " écart(s)" : " · conforme"}</span>` : R ? `<span class="bd warn">Brouillon enregistré le ${dt(R.maj_le)}</span>` : ed ? `<span class="m">Les quantités reçues sont préremplies avec les quantités servies : ne touchez que les lignes différentes.</span>` : `<span class="m">Pas encore rempli par le demandeur.</span>`}</div>
${L.map(lig).join("")}
${ed ? `<label>Signature du destinataire</label><canvas id="brS" style="width:100%;height:130px;background:#fff;border:1px dashed var(--p);border-radius:12px"></canvas><div class="row" style="justify-content:flex-end"><button type="button" class="btn" id="brSc">Effacer</button></div>` : sg && R.signature ? `<div class="m">Signature</div><img src="${R.signature}" alt="Signature" style="max-height:80px;background:#fff;border-radius:8px">` : ""}
</div><div class="row" style="justify-content:flex-end;gap:6px;flex-wrap:wrap">${sg ? `<button type="button" class="btn" id="brP">🖨 Imprimer</button>` : ""}${ed ? `<button type="button" class="btn" id="brB">Enregistrer le brouillon</button><button type="button" class="btn p" id="brOk">Signer et envoyer</button>` : `<button type="button" class="btn" id="no2">Fermer</button>`}</div>`);
  $("#no").onclick = mdClose; if ($("#no2")) $("#no2").onclick = mdClose;
  if ($("#brP")) $("#brP").onclick = () => magPrint("Bon de réception — " + (b.groupe || "EB-" + b.id), (b.magasins?.nom || "") + " · demandé par " + (b.demandeur_nom || ""), `<table><tr><th>Article</th><th class="n">Servi</th><th class="n">Reçu</th><th>Observation</th></tr>${L.map(x => { const r = RL[x.id] || {}; return `<tr><td>${E(x.articles?.nom || x.article_libre)}</td><td class="n">${qU(+x.qte_servie, u(x))}</td><td class="n">${r.recu ?? ""}</td><td>${E(r.obs || "")}</td></tr>`; }).join("")}</table>`, `<div class="sg"><div>Reçu par ${E(R.recu_nom || "")}, le ${dt(R.signe_le)}<br>${R.signature ? `<img src="${R.signature}" style="max-height:70px">` : ""}</div><div>Servi par ${E([...new Set(L.map(x => x.servi_nom).filter(Boolean))].join(", "))}</div></div>`);
  if (!ed) return; const pad = sigPad($("#brS")); $("#brSc").onclick = () => pad.clear();
  $("#brW").addEventListener("input", e => { const d = e.target.closest(".brl"); if (!d) return; const v = +d.querySelector(".brR").value || 0, ec = v - +d.dataset.s; d.querySelector(".bre").innerHTML = ec ? `<span class="bd warn">Écart ${ec > 0 ? "+" : ""}${nf(ec)}</span>` : `<span class="bd ok">Conforme</span>`; });
  const go = async sig => { const P = [...document.querySelectorAll("#brW .brl")].map(d => ({ id: +d.dataset.i, recu: +d.querySelector(".brR").value || 0, obs: d.querySelector(".brO").value.trim() }));
    if (sig) { const ko = P.find(x => x.recu != +document.querySelector(`#brW .brl[data-i="${x.id}"]`).dataset.s && !x.obs); if (ko) return toast("Écart : ajoutez une observation sur la ligne concernée"); if (!pad.used()) return toast("Signez dans le cadre"); }
    const bt = sig ? $("#brOk") : $("#brB"); bt.disabled = true; const { data, error } = await sb.rpc("reception_enregistrer", { p_groupe: k, p_lignes: P, p_sig: sig ? pad.png() : null, p_signer: !!sig });
    if (error) { bt.disabled = false; return toast("Refusé : " + error.message); } mdClose(); toast(data == "signe" ? "Bon de réception signé et envoyé" : "Brouillon enregistré : vous pouvez le reprendre avant de signer"); draw(); };
  $("#brB").onclick = () => go(false); $("#brOk").onclick = () => go(true); }
queueMicrotask(() => Object.assign(ACT, {
  bf(x) { BF = x.dataset.v; draw(); },
  mart(x) { MART = { a: +x.dataset.i, m: +x.dataset.m }; NAV == "maga" ? draw() : navGo("maga"); },
  mcm(x) { MCM = +x.dataset.i; draw(); },
  mper(x) { const v = x.dataset.v; if (v != "dates") { MPER = v; return draw(); }
    ask("Période", [{ k: "a", l: "Du", t: "date", v: MD1 || ymd(Date.now() - 29 * 864e5), r: 1 }, { k: "b", l: "Au", t: "date", v: MD2 || ymd(Date.now()), r: 1 }], v => { if (v.a > v.b) return toast("La date de début doit précéder la date de fin"); MD1 = v.a; MD2 = v.b; MPER = "dates"; draw(); }); },
  mprint(x) { const k = x.dataset.k, el = $("#" + k); if (!el) return; const M = MG.find(y => y.id == MF) || {};
    magPrint(x.dataset.t || "Stock actuel — " + (M.nom || ""), k == "mstk" || k == "stock" ? M.nom || "" : "", el.innerHTML); },
  brec(x) { brecOpen(x.dataset.g); },
  bcorr(x) { const b = BL.find(y => y.id == x.dataset.i); if (!b) return; const u = b.unite || b.articles?.unite || "";
    ask("Corriger (demande servie) — " + (b.articles?.nom || b.article_libre), [{ k: "q", l: "Quantité demandée", t: "number", v: String(+b.quantite), r: 1 }, { k: "s", l: "Quantité servie", t: "number", v: String(+b.qte_servie), r: 1 }, { k: "u", l: "Unité", v: u }, { k: "o", l: "Observation", v: b.observation || "" }, { k: "m", l: "Motif de la correction (obligatoire)", r: 1 }],
      async v => { const { data, error } = await sb.rpc("besoin_corriger", { p_id: b.id, p_qte: +v.q, p_servie: +v.s, p_unite: v.u, p_obs: v.o, p_motif: v.m }); toast(error ? "Refusé : " + error.message : "Corrigé (" + data + ") : l’ancienne version est conservée, le demandeur est informé"); bRefresh(); }); }
}));
/* ---------- Tâches & planning ---------- */
/* Tâches du shift et accès ASECNA */
let asRoster=[],epsN4=false;
const epsIsmail=()=>ME?.role==="superviseur_principal"&&String(ME.matricule)==="1101";
const epsMalodo=()=>ME?.role==="chef_nettoyage"&&String(ME.matricule)==="1115";
const epsDeux=()=>epsMalodo()||epsIsmail();
const epsN4Codes=new Set(["n_parking_mosquee","n_collecte","n_ramassage_pm","n_gm_mosquee","n_gm_afroport","n_gm_annexes","n_ramassage_repos","n_controle_mosquee","n_megots","n_fod"]);
function epsPartage(t){
 if(!t||t.modele==="n_asecna_appel"||t.speciale)return false;
 return epsN4Codes.has(t.modele)||((t.service==="nettoyage"||t.domaine==="N")&&!t.assigne_uid&&
 (t.assigne_equipe==="Équipe 4"||t.cible==="Nettoyage N4"||/mosqu[ée]e|parking|devanture|trottoir|balayage|ramassage|m[ée]got|annexes?|b[âa]timents? administrati|\bfret\b/i.test([t.titre,t.lieu].join(" "))));
}
const epsAvecN4=t=>epsPartage(t)||epsMalodo()||t.assigne_equipe==="Équipe 4"||t.cible==="Nettoyage N4";
const epsSoir=(d,h=16)=>Date.now()>=Date.parse(d+"T"+h+":00:00Z");
const epsSoirT=t=>/^(?:n_)?situation_1700$/.test(t.modele||"");
const epsVisible=t=>(!epsSoirT(t)||epsSoir(t.jour))&&(t.modele!=="n_asecna_appel"||asCan());
const epsAttente=t=>!!(t.attente_le&&!["fait","annule"].includes(t.statut));
const epsChoix=(t,f)=>f==="a_faire"?["a_faire","en_cours"].includes(t.statut):!f||t.statut===f;
function epsOnglets(sel,items,filtre){
 if(!epsDeux())return "";
 const list=items.filter(t=>tSv(t)==="N"&&t.modele!==AS_MODEL&&epsChoix(t,filtre));
 const n=list.filter(epsPartage).length;
 const g=garde(new Date(sel+"T08:00:00Z"));
 const b=(v,label,nb,on)=>`<button type="button" class="btn ${on?'p':''}" data-a="epsg" data-v="${v}" aria-pressed="${on}" style="flex:1;padding:10px 6px;border-radius:24px;white-space:normal;font-size:13px">${label} · ${nb}</button>`;
 return `<div class="row" style="gap:7px;margin:10px 0">${b("g","N"+g+" · De garde",list.length,!epsN4)}${b("4","N4 · Journée",n,epsN4)}</div>`
}
/* Parcours des tâches de service. Les consultations seules et les tâches spéciales restent séparées. */
const epCommun=t=>t?.modele==="n_materiel"&&!t.assigne_uid&&!t.speciale&&["superviseur_bagages","superviseur_nettoyage","superviseur_principal"].includes(ME?.role);
const epNormal=t=>!!t&&!t.speciale&&!TEE(t)&&!VMT(t)&&t.modele!==AS_MODEL&&["M","N"].includes(tSv(t))&&!/^psm:|^cargo:|^vol_/.test(t.modele||"");
const epOuvert=t=>["a_faire","en_cours"].includes(t?.statut);
const epLabel=t=>epsAttente(t)?(t.attente_blocage?"Bloquée":"En attente"):DISTM(t)&&t.fiche_val?.sortie&&epOuvert(t)?"Réception en attente":TS[t.statut];
const epLien=t=>!epOuvert(t)?"Consulter":epsAttente(t)?(t.attente_blocage?"Voir le motif":"Voir la pause"):DISTM(t)&&t.fiche_val?.sortie?(t.fiche_val.sortie.dest_uid===UID?"Réception":"Consulter"):t.statut==="en_cours"?"Reprendre":"Ouvrir";
const epKey=(t,k)=>"eps.266."+UID+"."+t.id+"."+t.jour+"."+k;
function epGet(t,k){try{return JSON.parse(localStorage.getItem(epKey(t,k)))||null}catch{return null}}
function epSet(t,k,v){try{if(v==null)localStorage.removeItem(epKey(t,k));else localStorage.setItem(epKey(t,k),JSON.stringify(v));return true}catch{return false}}
function epDrop(t){for(const k of ["dist","ctrl","cr","zone","appel","intervention","rem","avant"])epSet(t,k,null)}
const epDetail=t=>ACT.tfiche({dataset:{i:t.id}});
const epAction=(t,n,msg=null,motif=null,hold=false)=>sb.rpc("eps_action_tache",{p_id:t.id,p_nature:n,p_message:msg,p_motif:motif,p_attente:hold,p_version:t.attente_le||null});
const epPending=new Set();
async function epOuvrir(id,resume=false){
 if(epPending.has(id))return;
 epPending.add(id);
 try{
  if(epSaving.has(id))await epSaving.get(id)();
  const {data:t,error}=await sb.from("taches").select("*").eq("id",id).single();
  if(error||!t||!epsVisible(t))return toast("Tâche indisponible");
  const before=TKX[id];TKX[id]=t;
  if(!epOuvert(t)){epDrop(t);return epDetail(t)}
  if(!epNormal(t)||VUE||(!domOk(t)&&!epCommun(t)))return epDetail(t);
  if(epsSoirT(t)&&!epsSoir(t.jour,17))return epDetail(t);
  if(epsAttente(t)){
   if(!resume||!before||before.attente_le!==t.attente_le)return epDetail(t);
   const {error:e}=await epAction(t,"reprise");
   if(e)throw e;
   t.attente_le=t.attente_par=t.attente_motif=null;t.attente_blocage=false;
  }
  const et=tEtape(t);
  if(et?.appel&&!et.liens&&(t.jour!==apJour()||!apTeams().includes(et.appel)||!apVis(et.appel)))return epDetail(t);
  const first=t.statut==="a_faire";
  if(first){
    const {error:e}=await epAction(t,"ouvrir");if(e)throw e;
    t.statut="en_cours";
  }
  const cache=TK.find(z=>z.id==id);if(cache)Object.assign(cache,t);
  if(first||resume)draw();
  if(DISTM(t))return await distOuvrir(t);
  if(CTLM.test(t.modele||""))return await ctlOuvrir(t);
  if(TINT(t))return await tInterv(id);
  if(TREM(t)||/^(fauteuils|bilan|besoin|da_)/.test(t.modele||""))return await epDetail(t);
  if(TMEN(t)&&!/^Démarré · /.test(t.commentaire||""))return await tMenage(id);
  if(et){
   if(et.appel&&!et.liens)return await apOpen(et.appel,"matin",t);
   await tEtapeOuvrir(t);
   if($("#md.on")&&$("#mf #no"))epTools(t);
   return;
  }
  if(t.modele==="n_gm_annexes"&&!t.lieu)return epDetail(t);
  return await tCloture(id);
 }catch(e){toast(e.message||"Ouverture impossible. Actualisez la tâche.")}
 finally{epPending.delete(id)}
}
const epSaving=new Map();
function epDraft(t,k,read,anchor){
 const save=()=>{if(!anchor?.isConnected||!$("#md.on"))return;try{
   const ok=epSet(t,k,read());const s=$("#epState");if(s)s.textContent=ok?"✓ Brouillon sur cet appareil":"Stockage indisponible";
 }catch{}};
 for(const event of ["input","change","click"])$("#md").addEventListener(event,ev=>{
  if(anchor.isConnected&&!ev.target.closest("#epTools,#no,#tcxx,#ctOk,#ctS,#tcok,#mnOk,#no2"))queueMicrotask(save)
 },{signal:epSignal(anchor)});
}
function epSignal(anchor){
 const c=new AbortController(),o=new MutationObserver(()=>{if(!anchor.isConnected){c.abort();o.disconnect()}});
 o.observe($("#mf"),{childList:true});return c.signal;
}
function epFields(t,k,ids){
 const old=epGet(t,k)||{};
 for(const id of ids){const e=$("#"+id);if(e&&old[id]!=null){if(e.type==="checkbox")e.checked=old[id];else e.value=old[id];if(id==="mnZ"||id==="mnS")e.onchange?.()}}
 epDraft(t,k,()=>Object.fromEntries(ids.map(id=>{const e=$("#"+id);return [id,e?.type==="checkbox"?e.checked:e?.value]})),$("#"+ids[0]))
}
function epTools(t,bar=null,flush=null){
 const f=$("#mf");
 if(!epNormal(t)||!epOuvert(t)||epsAttente(t)||VUE||f.querySelector("#epTools"))return;
 const group=document.createElement("div");group.id="epTools";group.className="ep266";
 group.innerHTML=`<div class="row" style="gap:5px;flex-wrap:wrap"><button type="button" id="epD" class="btn">Détails</button><button type="button" id="epAlert" class="btn epWarn">⚠ Signaler un problème</button></div><div id="epState" class="m" role="status"></div>`;
 if(bar)group.append(bar);
 const aps=f.querySelector(".aps");
 if(aps){group.style.position="static";aps.prepend(group)}else f.append(group);
 group.querySelector("#epD").onclick=async()=>{if(!flush||await flush())epDetail(t)};
 group.querySelector("#epAlert").onclick=()=>epIncident(t,flush);
 f.scrollTop=0;
}
function epIncident(t,flush){
 if(!t||!epOuvert(t)||epsAttente(t))return;
 const dlg=document.createElement("dialog");dlg.className="epDialog";dlg.setAttribute("aria-label","Signaler un problème");
 const opts=[["pause","Ⅱ","Mettre en attente","Interrompre et reprendre plus tard."],["blocage","!","Impossible de terminer","Signaler un blocage aux responsables."],["note","?","Continuer avec une remarque","Information, question ou clarification."]];
 const motifs=["Matériel indisponible","Accès à la zone impossible","Effectif insuffisant","Autre intervention prioritaire","Attente de consignes","Autre motif"];
 dlg.innerHTML=`<div class="row"><h2>Signaler un problème</h2><button type="button" class="btn" data-cancel aria-label="Fermer">✕</button></div><p class="m">${E(t.titre)}</p>
 ${opts.map(([k,s,l,h])=>`<button type="button" class="epOpt" data-choix="${k}"><span>${s}</span><div><b>${l}</b><small>${h}</small></div></button>`).join("")}
 <label id="epReasonBox">Motif<select id="epReason"><option value="">Choisir un motif…</option>${motifs.map(m=>`<option>${m}</option>`).join("")}</select></label>
 <label id="epTypeBox">Nature du message<select id="epNature"><option value="info">Information</option><option value="question">Question</option><option value="clarification">Clarification</option><option value="justification">Justification</option></select></label>
 <label>Compte rendu<textarea id="epMsg" maxlength="1200" rows="3" placeholder="Précisez le problème et la suite prévue."></textarea></label>
 <p id="epTarget"></p><p id="epErr" role="alert"></p>
 <div class="row"><button type="button" class="btn" data-cancel>Retour</button><button type="button" class="btn p" id="epOK"></button></div>`;
 document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.showModal();
 const get=id=>dlg.querySelector("#"+id),ok=get("epOK"),err=get("epErr");let choice="pause";
 const set=k=>{
  choice=k;const note=k==="note";
  dlg.querySelectorAll("[data-choix]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.choix===k?"true":"false"));
  get("epTypeBox").hidden=!note;get("epReasonBox").hidden=note;
  get("epTarget").textContent=note?"Le message restera dans l’historique. Vous pourrez poursuivre la saisie.":t.test?"Test sans notification.":"Les Opérations et les superviseurs "+(DISTM(t)?"Nettoyage et Manutention":tSv(t)==="M"?"Manutention":"Nettoyage")+" seront avertis. "+(k==="blocage"?"La tâche restera ouverte et marquée « Bloquée ».":"Le brouillon sera conservé.");
  ok.textContent=note?"Enregistrer":k==="blocage"?"Signaler le blocage":"Mettre en attente";ok.style.background=k==="blocage"?"#ac392c":"";err.textContent=""
 };
 dlg.querySelectorAll("[data-choix]").forEach(b=>b.onclick=()=>{if(!ok.disabled)set(b.dataset.choix)});
 dlg.querySelectorAll("[data-cancel]").forEach(b=>b.onclick=()=>{if(!ok.disabled)dlg.close()});
 get("epReason").onchange=get("epMsg").oninput=()=>{err.textContent=""};
 dlg.oncancel=e=>{if(ok.disabled)e.preventDefault()};set("pause");
 ok.onclick=async()=>{
  const note=choice==="note",reason=get("epReason").value,msg=get("epMsg").value.trim();
  if(!note&&!reason){err.textContent="Choisissez un motif.";get("epReason").focus();return}
  if(!msg){err.textContent="Précisez la situation.";get("epMsg").focus();return}
  ok.disabled=true;
  try{
   if(flush&&!await flush())throw Error("Le brouillon n’a pas pu être synchronisé. Vérifiez la connexion ou rouvrez la tâche.");
   const {error}=await epAction(t,note?get("epNature").value:choice==="blocage"?"blocage":"justification",msg,note?null:reason,!note);
   if(error)throw error;
   dlg.close();
   if(!note){mdClose();draw()}
   toast(note?"Message enregistré":choice==="blocage"?"Blocage signalé":"Tâche en attente")
  }catch(e){err.textContent=e.message||"Échec de l’enregistrement. Réessayez.";ok.disabled=false}
 };
}
function epsBtns(t,prim,B,plus){
 if(!epNormal(t)||!epOuvert(t)||VUE)return `<div style="margin-top:8px">${prim}</div><div class="sec2">${B("tnote","💬 Question / info")}<button type="button" class="btn" id="tPl">⋯ Plus</button></div>`;
 if(epsAttente(t))return `<div class="card epHold ${t.attente_blocage?"blocked":""}"><b>${epLabel(t)} · ${E(t.attente_motif)}</b><div>${E(t.attente_par)} · ${dmy(t.attente_le)} à ${hm(new Date(t.attente_le))}</div></div>${B("epsResume","Reprendre la tâche","p tbig")}`;
 if(epsSoirT(t)&&!epsSoir(t.jour,17))return '<div class="m">Ouverture à 17h00</div>';
 const action=t.statut==="a_faire"?B("epOpen","Ouvrir","p tbig"):prim;
 return `<div class="epact"><div>${action}</div></div><div class="epact">${B("epsWait","⚠ Signaler un problème","epwait")}</div>${plus?'<details><summary class="lk">Autres actions</summary><div style="display:grid;gap:6px">'+plus+'</div></details>':""}`
}

async function epsInvitation(action="etat"){
 if(VUE||ME.role!=="direction")return;
 if(action==="revoquer"&&!confirm("Désactiver l’accès ASECNA et invalider le lien en cours ?"))return;
 if(action==="inviter"&&!confirm("Créer un lien personnel valable 24 h ? Le précédent lien inutilisé expirera. Le nouvel appareil remplacera l’ancien à l’activation."))return;
 const {data:r,error}=await sb.rpc("asecna_direction",{p_action:action});
 if(error||!r)return toast(error?.message||"Accès indisponible");
 const lien=r.code?location.origin+"/asecna.html#"+r.code:"";
 const quand=x=>dmy(x)+" à "+hm(new Date(x));
 mdOpen(`<div class="row"><h2>Accès limité · ASECNA</h2><button class="btn" type="button" id="no">✕</button></div>
 <div class="card"><b>${E(r.nom||'Compte indisponible')}</b><div class="m">Chef d’équipe · 1701</div><p>Appel et présence ASECNA uniquement. Expressions de besoin vers le magasin Aéroport.</p>
 <b>${r.session?'Appareil autorisé · sans date d’expiration, jusqu’à révocation':'Aucun appareil actif'}</b>${r.invitation?'<div class="m">Invitation valable jusqu’au '+quand(r.invitation)+'</div>':''}</div>
 ${lien?'<p>Ce lien est personnel et à usage unique. Transmettez-le en privé à la cheffe d’équipe. Le lien expire après 24 h. Une fois activé, cet appareil reste autorisé jusqu’à révocation.</p><textarea readonly id="epLink" rows="3"></textarea><button class="btn p" type="button" id="epCopy">Copier le lien personnel</button>':r.nom?'<button class="btn p" type="button" id="epInvite">Créer le lien personnel</button>':''}
 ${r.session||r.invitation?'<button type="button" class="btn" id="epStop" style="margin-top:10px">Révoquer l’accès</button>':''}`);
 $("#no").onclick=()=>{if($("#epLink"))$("#epLink").value="";mdClose()};
 if($("#epInvite"))$("#epInvite").onclick=()=>epsInvitation("inviter");
 if($("#epStop"))$("#epStop").onclick=()=>epsInvitation("revoquer");
 if(lien){$("#epLink").value=lien;$("#epCopy").onclick=async()=>{try{await navigator.clipboard.writeText(lien);toast("Lien copié")}catch(e){$("#epLink").select();toast("Sélectionnez Copier")}}}
}
queueMicrotask(()=>Object.assign(ACT,{
 epsAdmin(){return epsInvitation()},
 epOpen(b){return epOuvrir(+b.dataset.i)},
 epsWait(b){return epIncident(TKX[b.dataset.i])},
 epsResume(b){return epOuvrir(+b.dataset.i,true)},
 epsg(b){epsN4=b.dataset.v==="4";if(epsIsmail())TSV="N";draw()},
 epsJour(b){TC="shift";TD=0;TFL="a_faire";TSV="N";epsN4=b.dataset.v==="4";navGo("tach")}
}));

// Un écran laissé ouvert suit les changements de créneau sans déranger la saisie.
function epsCreneau(){
 const d=new Date(),m=60*d.getUTCHours()+d.getUTCMinutes();
 return ymd(d)+"-"+[480,510,600,630,720,960,1020,1050].filter(n=>n<=m).length;
}
let epsCreneauLu=epsCreneau();
function epsMajHeure(){
 const c=epsCreneau();
 if(epsCreneauLu===c||document.hidden||!ME||document.querySelector("#md.on")||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||""))return;
 epsCreneauLu=c;
 if(["shift","presd","tach"].includes(NAV)&&!SHV){APP=null;APT=0;draw(1)}
}
setInterval(epsMajHeure,10000);document.addEventListener("visibilitychange",epsMajHeure);

let TK = [], TD = 0, TFL = "a_faire";
const moisC = (ref = new Date()) => { const y = ref.getUTCFullYear(), m = ref.getUTCMonth(), d = ref.getUTCDate(), a = d >= 26 ? new Date(Date.UTC(y, m, 26)) : new Date(Date.UTC(y, m - 1, 26)), b = new Date(Date.UTC(a.getUTCFullYear(), a.getUTCMonth() + 1, 25)); return { d: ymd(a), f: ymd(b) }; };
/* jour du shift (08h → 08h) : avant 08h, on reste sur le shift de la veille */
const dstr = o => ymd(shiftStart().getTime() + o * 864e5), WD = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
const TS = { a_faire: "À faire", en_cours: "En cours", fait: "Fait", annule: "Annulé" }, TB = { a_faire: "warn", en_cours: "info", fait: "ok", annule: "bad" };
const TMG = ["direction", "responsable_ops", "coordinateur_ops"];
/* remontée des informations et incidents (plusieurs fois, RAS) ; interventions (photos) ; tâches d'équipe clôturées masquées pour les autres */
const TREM = t => /(^|_)remontee_incidents$/.test(t.modele || ""), TINT = t => !t.modele && /intervention|technique/i.test(t.categorie || "");
const TKX = {};
/* bloc Help Desk d'une tâche ou mission : toujours proposé ; n° BDM reçu à saisir ; complaintes rattachées */
const hdBloc = (t, HD, ed) => { const b0 = t.bdm || ((HD || []).find(h => h.bdm) || {}).bdm || "";
  return `<div class="card" style="margin:8px 0;padding:10px;border-color:#F5B8C5"><div class="row"><b style="color:#e11d48">🛠 Complainte Help Desk</b>${ed ? `<button type="button" class="btn thd" style="width:auto;margin:0;padding:6px 12px" data-a="thd" data-i="${t.id}">＋ Lancer</button>` : ""}</div>
<div class="m">Panne, fuite, éclairage… ou manquement / besoin d’intervention de nettoyage.</div>
${(HD || []).map(h => `<div class="tlink">Complainte <b>${E(h.ref || "n° " + h.id)}</b>${h.bdm ? ` · BDM <b>${E(h.bdm)}</b>` : " · BDM non reçu"} · ${E(h.statut || "")}</div>`).join("")}
<div class="row" style="gap:6px;margin-top:6px"><input id="tBdm" value="${E(b0)}" placeholder="N° BDM reçu du Help Desk" ${ed ? "" : "disabled"} style="flex:1">${ed ? `<button type="button" class="btn p" data-a="tbdm" data-i="${t.id}">Enregistrer</button>` : ""}</div>${t.bdm_le ? `<div class="m">BDM saisi par ${E(t.bdm_nom || "")} le ${dmy(t.bdm_le)} à ${hm(new Date(t.bdm_le))}</div>` : ""}</div>`; };
/* tâches internes « physiques » : photos avant / après proposées (facultatives depuis le 08/12) (hors tâches système : appel, remontée, rapports, PSM, magasins, comptabilité, évaluations) */
const tPhy = t => !t.speciale && !TREM(t) && !TINT(t) && !TEE(t) && !tEtape(t) && !/^psm:|^cargo:|appel|situation|dispatch|rapport|eval|compta|appro|stock|seuil|bilan|besoin|materiel|controle/i.test(t.modele || "") && !/compta|appro|achat|stock|seuil|paie|rapport|magasin/i.test((t.categorie || "") + " " + (t.domaine || "")) && !(bilTache(t) || besTache(t) || fauTache(t) || daTache(t));
const TCACHE = ["chef_nettoyage", "chef_bagages", "superviseur_nettoyage", "superviseur_bagages"];
const TPJ = () => sb.storage.from("taches-pj");
/* « Démarrer » ouvre l'étape qui clôt la tâche (clôture automatique à réception du rapport) */
const tEq = t => { const m = String(t.cible || "").match(/(Nettoyage|Manutention)\s*[NM]?\s*(\d)/i); return m ? (/^Manut/i.test(m[1]) ? "Manutention " : "Équipe ") + m[2] : null; };
function apURLmin(e, jour) { const F = APF[apSv(e)], s = new Date(jour + "T08:00:00Z"), en = e == "Équipe 4" ? s : new Date(s.getTime() + 24 * H), o = {}; const dt = (k, d) => { o[k + "[day]"] = p2(d.getUTCDate()); o[k + "[month]"] = p2(d.getUTCMonth() + 1); o[k + "[year]"] = d.getUTCFullYear(); };
  dt("datetime0", s); dt("datetime1", en); o["situationDu[0][0]"] = apEq(e); o["faitPar[first]"] = ME.nom; if (ME.matricule) o["faitPar[last]"] = ME.matricule; return F.url + "?" + Object.entries(o).map(([k, v]) => k + "=" + encodeURIComponent(v)).join("&"); }
function tEtape(t) { const md = t.modele || "", e = tEq(t);
  if (/(^|_)appel$/.test(md) && e) return { appel: e };
  if (/situation_(0930|1700)$/.test(md) && e) { const mo = /1700/.test(md) ? "soir" : "matin", a = apGet(e, mo, t.jour); let u = ""; try { u = a ? apURL(a) : apURLmin(e, t.jour); } catch (x) { try { u = apURLmin(e, t.jour); } catch (y) { } }
    return { liens: u ? [["📝 Formulaire Situation du staff pré-rempli (Jotform)", u]] : [], note: a ? "Pré-rempli à partir de l’appel fait dans l’application (présents, absents, renforts, superviseurs, chef d’équipe)." : `L’appel ${mo == "soir" ? "de 17h " : ""}n’a pas encore été fait dans l’application : le formulaire est pré-rempli avec l’équipe et les dates seulement.`, appel: a ? null : e, mo }; }
  if (md == "n_dispatch") return { liens: [["📝 Formulaire Staff Dispatching (Jotform)", "https://form.jotform.com/EPS_RO/staff-dispatching-"]], nav: ["zon", "📍 Zones & dispatching dans l’application"] };
  if (md == "rapport_shift") return { nav: ["shr", "📝 Rapport du shift EPS OPERTAIONS pré-rempli (vols, pax, PMR, bagages, tonnage)"] };
  if (md == "n_rapport_shift") return { liens: [["📝 Rapport de shift Nettoyage (Jotform)", "https://form.jotform.com/EPS_RO/rapport-de-shift_Nett"]] };
  if (md == "rapport_cargo") return { liens: [["📝 Rapport Cargo (Jotform)", "https://form.jotform.com/250186863087566"]] };
  return null; }
function tEtapeOuvrir(t) { if (["rapport_shift","n_rapport_shift"].includes(t.modele)) return ACT.tshiftrep({dataset:{j:t.jour,sv:t.modele === "rapport_shift" ? "M" : "N"}}); const et = tEtape(t); if (!et) return; if (et.appel && !et.liens) return apOpen(et.appel, "matin").catch(e => toast("Erreur : " + e.message));
  mdOpen(`<div class="row"><h2>▶ ${E(t.titre)}</h2><button type="button" class="btn" id="no">✕</button></div><div class="m">${E(t.cible || "")} · shift du ${fd(t.jour)} · étape qui clôt la tâche :</div>
${(et.liens || []).map(([l, u]) => `<a class="btn p" href="${E(u)}" target="_blank" rel="noopener" style="justify-content:center">${l}</a>`).join("")}${et.nav ? `<button type="button" class="btn${et.liens ? "" : " p"}" data-a="tgonav" data-k="${et.nav[0]}">${et.nav[1]}</button>` : ""}${et.appel && et.liens ? `<button type="button" class="btn" data-a="tgoappel" data-e="${E(et.appel)}" data-m="${et.mo}">📋 Faire d’abord l’appel dans l’application</button>` : ""}
${et.note ? `<div class="m">${E(et.note)}</div>` : ""}<div class="m">✓ La tâche se clôture automatiquement dès réception du rapport (vérification toutes les 5 minutes). « Consulter » affichera ensuite le rapport.</div>
<div class="row" style="justify-content:flex-end"><button type="button" class="btn" id="no2">Fermer</button></div>`); $("#no").onclick = $("#no2").onclick = mdClose; }
/* Grand ménage et autres nettoyages réguliers : « Démarrer » → zone, sous-zone, photos et demande de complainte au Help Desk (message WhatsApp) */
const TMEN = t => /grand_menage|lagardere|dutyfree/.test(t.modele || "") || /m[ée]nage/i.test(t.titre || "");
let MEN = { ph: [] };
async function tMenage(id) {
  const t = TKX[id] || TK.find(x => x.id == id); if (!t) return; MEN = { ph: [], t }; await sgZones().catch(() => {}); const Z = SGZ || { g: [], l: [] };
  const opt = L => L.map(([k, l]) => `<option value="${E(k)}">${E(l)}</option>`).join("");
  mdOpen(`<div class="row"><h2>▶ ${E(t.titre)}</h2><button type="button" class="btn" id="no">✕</button></div><div class="m">${E(t.cible || "")} · shift du ${fd(t.jour)}</div>
<label>Zone</label><select id="mnZ"><option value="">— Zone —</option>${opt(Z.g.map(x => [x.code, x.libelle]))}</select>
<label>Sous-zone</label><select id="mnL"><option value="">— Sous-zone —</option>${opt(Z.l.map(x => [x.code, x.libelle]))}</select>
<label>Précision (côté, porte, niveau…)</label><input id="mnP" placeholder="Ex. : côté douane">
<label>Photos</label><div class="row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap"><label class="btn">📷 Photo<input type="file" id="mnC" accept="image/*" capture="environment" hidden></label><label class="btn">🖼 Galerie<input type="file" id="mnG" accept="image/*" multiple hidden></label></div><div id="mnPh" style="display:flex;gap:6px;flex-wrap:wrap"></div>
<label style="display:flex;gap:8px;align-items:flex-start;margin-top:8px;font-weight:700"><input type="checkbox" id="mnS" checked style="width:20px;height:20px;flex:none"> Solliciter une complainte Help Desk<span class="m" style="font-weight:400">— prépare le message WhatsApp ; le N° BDM et l’heure de réception se saisissent ensuite dans Signalements › Help Desk › Nettoyage</span></label>
<div id="mnW"><label>Ce qui est à faire / constaté</label><textarea id="mnT" data-novx="1" rows="3" placeholder="Ex. : grand ménage de la zone, sols et vitres encrassés">${E(t.titre.replace(/ du jour$/i, ""))}</textarea></div>
<div class="row" style="justify-content:flex-end;gap:6px"><button type="button" class="btn" id="no2">Annuler</button><button type="button" class="btn p" id="mnOk">Enregistrer la zone</button></div>`);
  $("#no").onclick = $("#no2").onclick = mdClose;
  $("#mnZ").onchange = () => { const z = $("#mnZ").value; $("#mnL").innerHTML = `<option value="">— Sous-zone —</option>` + opt(Z.l.filter(l => !z || l.zones.includes(z)).map(x => [x.code, x.libelle])); };
  $("#mnL").onchange = () => { const l = Z.l.find(x => x.code == $("#mnL").value); if (l && !$("#mnZ").value) $("#mnZ").value = l.zones[0]; };
  $("#mnS").onchange = () => { $("#mnW").style.display = $("#mnS").checked ? "" : "none"; };
  const ph = () => { $("#mnPh").innerHTML = MEN.ph.map((f, i) => `<span style="position:relative"><img src="${f.u}" style="width:60px;height:60px;object-fit:cover;border-radius:8px"><button type="button" class="btn" data-k="${i}" style="position:absolute;top:-6px;right:-6px;padding:0 6px;min-height:0">✕</button></span>`).join(""); $("#mnPh").querySelectorAll("[data-k]").forEach(x => x.onclick = () => { MEN.ph.splice(+x.dataset.k, 1); ph(); }); };
  const add = e => { [...e.target.files].forEach(f => MEN.ph.push(Object.assign(f, { u: URL.createObjectURL(f) }))); e.target.value = ""; ph(); };
  $("#mnC").onchange = add; $("#mnG").onchange = add;
  epTools(t);epFields(t,"zone",["mnZ","mnL","mnP","mnS","mnT"]);
  $("#mnOk").onclick = async () => { const zg = Z.g.find(x => x.code == $("#mnZ").value), li = Z.l.find(x => x.code == $("#mnL").value), pr = $("#mnP").value.trim(), zone = [zg && zg.libelle, li && li.libelle, pr].filter(Boolean).filter((x, i, a) => a.indexOf(x) == i).join(" — ");
    const sol = $("#mnS").checked, tx = $("#mnT").value.trim(); if (!zone) return toast("Choisissez la zone"); if (sol && !tx) return toast("Indiquez ce qui est à faire");
    const b = $("#mnOk"); b.disabled = true; b.textContent = "Enregistrement…"; let sid = null, ref = "";
    if (sol) { const { data, error } = await sb.from("signalements").insert({ canal: "helpdesk", objet: (t.titre.replace(/ du jour$/i, "") + " — " + (li ? li.libelle : zg ? zg.libelle : pr)).slice(0, 120), zone, categorie: "Nettoyage", priorite: "normale", description: tx, intervention_demandee: "Grand ménage / nettoyage de la zone", constat_le: new Date().toISOString(), constat_auteur: ME.nom, constat_source: "Tâche régulière " + (t.ref || "#" + t.id) }).select("*").single();
      if (error) { b.disabled = false; b.textContent = "Enregistrer la zone"; return toast("Complainte non créée : " + error.message); }
      sid = data.id; ref = data.ref; if (MEN.ph.length) { SO = sid; b.textContent = "Envoi des photos…"; try { await pjUpload(MEN.ph); } catch (x) { toast("Photos non envoyées : " + (x.message || x)); } } }
    const { error } = await sb.rpc("tache_statut", { p_id: id, p_statut: "en_cours", p_comm: `Démarré · ${zone}${sol ? " · complainte Help Desk demandée (" + ref + ")" : ""}` });
    if (error) { b.disabled = false; b.textContent = "Enregistrer la zone"; return toast("Refusé : " + error.message); }
    t.statut = "en_cours"; epSet(t,"zone",null);toast("Zone enregistrée"); mdClose(); await draw();if(!sid)return epDetail(t);
    if (sid) { const { data: s2 } = await sb.from("signalements").select("*").eq("id", sid).single(); if (s2) { SG = [s2, ...SG.filter(x => x.id != sid)]; await pjLoadAll().catch(() => {}); ACT.sigmsg({ dataset: { i: sid } }); } } };
}
queueMicrotask(() => Object.assign(ACT, { tmen(b) { tMenage(+b.dataset.i); } }));
function tPos() { return new Promise(ok => { if (!navigator.geolocation) return ok(null); const to = setTimeout(() => ok(null), 7000); navigator.geolocation.getCurrentPosition(p => { clearTimeout(to); ok({ lat: p.coords.latitude, lon: p.coords.longitude }); }, () => { clearTimeout(to); ok(null); }, { enableHighAccuracy: true, timeout: 6500, maximumAge: 60000 }); }); }
/* sélecteur de photos : prise directe (appareil) ou téléversement depuis le téléphone */
function tPicker(box) { const F = []; const dr = () => { box.innerHTML = `<div class="row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap"><label class="btn">📷 Prendre une photo<input type="file" accept="image/*" capture="environment" hidden></label><label class="btn">⬆ Téléverser<input type="file" accept="image/*" multiple hidden></label><span class="m">${F.length} photo(s)</span></div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${F.map((f, i) => `<span style="position:relative"><img src="${f.u}" style="width:72px;height:72px;object-fit:cover;border-radius:8px;border:1px solid var(--b)"><button type="button" data-k="${i}" style="position:absolute;top:-6px;right:-6px;border-radius:50%;border:0;background:#e11d48;color:#fff;width:22px;height:22px">×</button></span>`).join("")}</div>`;
  box.querySelectorAll("input[type=file]").forEach(i => i.onchange = e => { [...e.target.files].forEach(f => { if (f.size > 15e6) return toast("Photo trop lourde (15 Mo au maximum)"); F.push({ f, u: URL.createObjectURL(f) }); }); e.target.value = ""; dr(); });
  box.querySelectorAll("[data-k]").forEach(x => x.onclick = ev => { ev.preventDefault(); F.splice(+x.dataset.k, 1); dr(); }); }; dr(); return F; }
async function tUpPhotos(id, phase, F, rid, pos) { for (const x of F) { const f = x.f, ch = `t${id}/${phase}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.${(f.name.split(".").pop() || "jpg").slice(0, 5)}`; const u = await TPJ().upload(ch, f, { contentType: f.type || "image/jpeg" }); if (u.error) throw u.error; const r = await sb.from("taches_pj").insert({ tache_id: id, remontee_id: rid || null, phase, chemin: ch, nom: f.name, mime: f.type || null, taille: f.size, lat: pos?.lat ?? null, lon: pos?.lon ?? null, auteur_nom: ME.nom }); if (r.error) throw r.error; } }
/* ===== Intervention pas à pas : 1. sur le terrain (GPS) · 2. photos/vidéos avant · pause · 3. photos/vidéos après · clôture ===== */
const TETL = { demarrage: "Arrivée sur le terrain — position enregistrée", position_refusee: "Démarrage sans position (refusée ou indisponible)", photos_avant: "Photos / vidéos avant travaux", pause: "Mise en pause", reprise: "Reprise", photos_apres: "Photos / vidéos après travaux", cloture: "Clôture" };
function tPos2(ms) { return new Promise(ok => { if (!navigator.geolocation) return ok({ err: "La localisation n’est pas disponible sur cet appareil" }); const to = setTimeout(() => ok({ err: "Position non obtenue à temps" }), (ms || 15000) + 1000); navigator.geolocation.getCurrentPosition(p => { clearTimeout(to); ok({ lat: p.coords.latitude, lon: p.coords.longitude, acc: Math.round(p.coords.accuracy) }); }, e => { clearTimeout(to); ok({ err: e.code == 1 ? "Autorisation de localisation refusée" : "Position indisponible" }); }, { enableHighAccuracy: true, timeout: ms || 15000, maximumAge: 0 }); }); }
const tIso = d => { const x = new Date(d); return `${p2(x.getUTCDate())}/${p2(x.getUTCMonth() + 1)}/${x.getUTCFullYear()} ${p2(x.getUTCHours())}:${p2(x.getUTCMinutes())}:${p2(x.getUTCSeconds())}`; };
/* horodatage et géolocalisation incrustés sur la photo */
async function tStamp(f, lignes) { if (!/^image\//.test(f.type || "")) return f; const u = URL.createObjectURL(f); try { const im = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = u; });
  const k = Math.min(1, 1600 / Math.max(im.width, im.height)), W = Math.round(im.width * k), Hh = Math.round(im.height * k), c = document.createElement("canvas"); c.width = W; c.height = Hh; const x = c.getContext("2d"); x.drawImage(im, 0, 0, W, Hh);
  const fs = Math.max(14, Math.round(W / 48)), lh = fs * 1.45, hb = lh * lignes.length + fs * 0.7; x.fillStyle = "rgba(0,0,0,.6)"; x.fillRect(0, Hh - hb, W, hb); x.fillStyle = "#fff"; x.font = `600 ${fs}px system-ui,-apple-system,sans-serif`; lignes.forEach((l, i) => x.fillText(l, fs * 0.6, Hh - hb + lh * (i + 1) - fs * 0.15));
  const b = await new Promise(ok => c.toBlob(ok, "image/jpeg", 0.86)); return new File([b], String(f.name || "photo").replace(/\.\w+$/, "") + "_horodatee.jpg", { type: "image/jpeg" }); } catch (e) { return f; } finally { URL.revokeObjectURL(u); } }
/* sélecteur photos + vidéos (prise directe ou téléversement) */
function tPickerMedia(box) { const F = []; const dr = () => { box.innerHTML = `<div class="row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap"><label class="btn">📷 Photo<input type="file" accept="image/*" capture="environment" data-src="cam" hidden></label><label class="btn">🎥 Vidéo<input type="file" accept="video/*" capture="environment" data-src="cam" hidden></label><label class="btn">⬆ Téléverser<input type="file" accept="image/*,video/*" multiple data-src="fic" hidden></label><span class="m">${F.length} à enregistrer</span></div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${F.map((f, i) => `<span style="position:relative">${/^video/.test(f.f.type) ? `<span style="width:72px;height:72px;border-radius:8px;border:1px solid var(--b);display:flex;align-items:center;justify-content:center;font-size:26px">🎥</span>` : `<img src="${f.u}" style="width:72px;height:72px;object-fit:cover;border-radius:8px;border:1px solid var(--b)">`}<button type="button" data-k="${i}" style="position:absolute;top:-6px;right:-6px;border-radius:50%;border:0;background:#e11d48;color:#fff;width:22px;height:22px">×</button></span>`).join("")}</div>`;
  box.querySelectorAll("input[type=file]").forEach(i => i.onchange = e => { const src = i.dataset.src; [...e.target.files].forEach(f => { if (f.size > 100e6) return toast("Fichier trop lourd (100 Mo au maximum)"); F.push({ f, u: URL.createObjectURL(f), src, le: Date.now() }); }); e.target.value = ""; dr(); });
  box.querySelectorAll("[data-k]").forEach(x => x.onclick = ev => { ev.preventDefault(); F.splice(+x.dataset.k, 1); dr(); }); }; dr(); return F; }
async function tUpMedia(t, phase, F, pos) { for (const x of F) { const ref = (t.ref || "").replace("EPS/OPS/TCH/", "N° ");
    const lg = [`EPS OPERTAIONS · ${ref} · ${phase == "avant" ? "AVANT" : "APRÈS"} travaux`, `${x.src == "cam" ? "Prise le" : "Ajoutée le"} ${tIso(x.le)} (Nouakchott)${x.src == "fic" && x.f.lastModified ? " · fichier du " + tIso(x.f.lastModified) : ""}`, pos && pos.lat != null ? `GPS ${pos.lat.toFixed(6)}, ${pos.lon.toFixed(6)} ±${pos.acc} m` : "Position non disponible"];
    const f = await tStamp(x.f, lg), ch = `t${t.id}/${phase}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.${(f.name.split(".").pop() || "jpg").slice(0, 5)}`;
    const u = await TPJ().upload(ch, f, { contentType: f.type || undefined }); if (u.error) throw u.error;
    const r = await sb.from("taches_pj").insert({ tache_id: t.id, phase, chemin: ch, nom: f.name, mime: f.type || null, taille: f.size, lat: pos?.lat ?? null, lon: pos?.lon ?? null, precision_m: pos?.acc ?? null, pris_le: new Date(x.src == "fic" && x.f.lastModified ? x.f.lastModified : x.le).toISOString(), auteur_nom: ME.nom }); if (r.error) throw r.error; } }
const tEtapeAj = (id, etape, pos, note) => sb.from("taches_etapes").insert({ tache_id: id, etape, lat: pos?.lat ?? null, lon: pos?.lon ?? null, precision_m: pos?.acc ?? null, note: note || null, auteur_nom: ME.nom });
async function tInterv(id) {
  const { data: t } = await sb.from("taches").select("*").eq("id", id).maybeSingle(); if (!t) return toast("Tâche introuvable");
  const [{ data: ET }, { data: PJ }] = await Promise.all([sb.from("taches_etapes").select("*").eq("tache_id", id).order("le"), sb.from("taches_pj").select("id,phase").eq("tache_id", id)]);
  const E0 = ET || [], dem = E0.find(e => e.etape == "demarrage" || e.etape == "position_refusee"), last = E0[E0.length - 1];
  if (last && last.etape == "pause" && t.statut != "fait") { await tEtapeAj(id, "reprise", null); }
  const nav = (PJ || []).filter(p => p.phase == "avant").length, nap = (PJ || []).filter(p => p.phase == "apres").length, ec = t.echeance ? new Date(t.echeance).getTime() : null, rest = ec ? Math.round((ec - Date.now()) / 60000) : null;
  const dur = m => (Math.abs(m) >= 60 ? Math.floor(Math.abs(m) / 60) + " h " : "") + (Math.abs(m) % 60) + " min";
  const sec = (n, l, on, body) => `<div class="card" style="margin:0;padding:10px;${on ? "" : "opacity:.5;pointer-events:none"}"><b>${n}. ${l}</b>${body}</div>`;
  mdOpen(`<div class="row"><h2>🔧 ${E(t.titre)}</h2><button type="button" class="btn" id="no">✕</button></div>
<div class="m">${E((t.ref || "").replace("EPS/OPS/TCH/", "N° "))}${t.lieu ? " · 📍 " + E(t.lieu) : ""} · lancée le ${tIso(t.created_at).slice(0, 16)} par ${E(t.cree_nom || "")}${ec ? ` · délai : ${tIso(ec).slice(0, 16)} <span class="bd ${rest < 0 ? "bad" : "ok"}">${rest < 0 ? "dépassé de " + dur(rest) : "reste " + dur(rest)}</span>` : ""}</div>
${sec(1, "Sur le terrain", true, dem ? `<div class="m">✓ ${dem.etape == "demarrage" ? "Position enregistrée" : "Démarré sans position"} le ${tIso(dem.le)}${dem.lat != null ? ` · <a class="lk" href="https://maps.google.com/?q=${dem.lat},${dem.lon}" target="_blank" rel="noopener">GPS ±${Math.round(dem.precision_m || 0)} m</a>` : ""}</div>` : `<div class="m">Rendez-vous sur le lieu de l’intervention. Votre position GPS exacte sera enregistrée, avec votre accord, pour attester votre présence.</div><div class="row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap;margin-top:6px"><button type="button" class="btn p" id="tiPos">📍 Je suis sur le terrain — enregistrer ma position</button></div><div class="m" id="tiPosM"></div>`)}
${sec(2, `Photos / vidéos AVANT travaux (${nav} enregistrée${nav > 1 ? "s" : ""})`, !!dem, `<div class="m">Horodatées et géolocalisées automatiquement.</div><div id="tiAv"></div><div class="row" style="justify-content:flex-end"><button type="button" class="btn" id="tiAvOk">Enregistrer</button></div>`)}
${sec(3, `Photos / vidéos APRÈS travaux (${nap} enregistrée${nap > 1 ? "s" : ""})`, !!dem && nav > 0, `<div id="tiAp"></div><div class="row" style="justify-content:flex-end"><button type="button" class="btn" id="tiApOk">Enregistrer</button></div><label>Compte rendu des travaux</label><textarea id="tiCr" rows="3" placeholder="Ce qui a été fait, pièces changées, ce qui reste à faire… (dictée ou enregistrement vocal possibles)"></textarea><label>Emplacement précis</label><input id="tiLi" value="${E(t.lieu || "")}">`)}
<div class="row" style="justify-content:flex-end;gap:6px;flex-wrap:wrap">${dem && t.statut != "fait" ? `<button type="button" class="btn" id="tiPause">⏸ Mettre en pause</button><button type="button" class="btn p" id="tiClo">✓ Clôturer l’intervention</button>` : `<button type="button" class="btn" id="no2">Fermer</button>`}</div>`);
  $("#no").onclick = mdClose; if ($("#no2")) $("#no2").onclick = mdClose;
  const FA = tPickerMedia($("#tiAv")), FP = tPickerMedia($("#tiAp"));
  if(epNormal(t)&&epOuvert(t)){epTools(t);epFields(t,"intervention",["tiCr","tiLi"])}
  if ($("#tiPos")) $("#tiPos").onclick = async () => { const b = $("#tiPos"); b.disabled = true; b.textContent = "Localisation en cours…"; const pos = await tPos2(15000);
    if (pos.err) { b.disabled = false; b.textContent = "📍 Réessayer"; $("#tiPosM").innerHTML = `<span style="color:#b91c1c">${E(pos.err)}.</span> Autorisez la localisation pour l’application, puis réessayez. <button type="button" class="btn" id="tiSans" style="margin-top:6px">Continuer sans position (sera signalé)</button>`; $("#tiSans").onclick = async () => { await tEtapeAj(id, "position_refusee", null, pos.err); await sb.rpc("tache_statut", { p_id: id, p_statut: "en_cours", p_comm: null }); tInterv(id); draw(); }; return; }
    const { error } = await tEtapeAj(id, "demarrage", pos); if (error) { b.disabled = false; return toast("Refusé : " + error.message); } await sb.rpc("tache_statut", { p_id: id, p_statut: "en_cours", p_comm: null }); toast(`Position enregistrée (±${pos.acc} m)`); tInterv(id); draw(); };
  const save = async (F, ph, btn) => { if (!F.length) return toast("Ajoutez d’abord une photo ou une vidéo"); btn.disabled = true; btn.textContent = "Envoi…"; try { const pos = await tPos2(8000); await tUpMedia(t, ph, F, pos.err ? null : pos); await tEtapeAj(id, ph == "avant" ? "photos_avant" : "photos_apres", pos.err ? null : pos, F.length + " fichier(s)"); toast("Enregistré"); return true; } catch (e) { btn.disabled = false; btn.textContent = "Enregistrer"; toast("Refusé : " + (e.message || e)); return false; } };
  $("#tiAvOk").onclick = async () => { if (await save(FA, "avant", $("#tiAvOk"))) tInterv(id); };
  $("#tiApOk").onclick = async () => { if (await save(FP, "apres", $("#tiApOk"))) tInterv(id); };
  if ($("#tiPause")) $("#tiPause").onclick = async () => { if (FA.length && !(await save(FA, "avant", $("#tiAvOk")))) return; if (FP.length && !(await save(FP, "apres", $("#tiApOk")))) return; await tEtapeAj(id, "pause", null, ($("#tiCr").value || "").trim() || null); toast("Intervention en pause : reprenez-la depuis la tâche"); mdClose(); draw(); };
  if ($("#tiClo")) $("#tiClo").onclick = async () => { const cr = $("#tiCr").value.trim(); if (!cr) return toast("Écrivez ou dictez le compte rendu des travaux");
    const b = $("#tiClo"); b.disabled = true; b.textContent = "Clôture…"; if (FA.length && !(await save(FA, "avant", $("#tiAvOk")))) return (b.disabled = false); if (FP.length && !(await save(FP, "apres", $("#tiApOk")))) return (b.disabled = false);
    const pos = await tPos2(8000); await tEtapeAj(id, "cloture", pos.err ? null : pos); const { error } = await sb.rpc("tache_cloturer", { p_id: id, p_texte: cr, p_lieu: $("#tiLi").value.trim() || null, p_lat: pos.lat ?? null, p_lon: pos.lon ?? null, p_ras: false });
    if (error) { b.disabled = false; b.textContent = "✓ Clôturer l’intervention"; return toast("Refusé : " + error.message); } epSet(t,"intervention",null);toast("Intervention clôturée"); mdClose(); draw(); };
}
function tPhotosAvant(id, after) { const t = TK.find(x => x.id == id) || TKX[id] || {};
  mdOpen(`<div class="row"><h2>📷 Photos avant l’intervention</h2><button type="button" class="btn" id="no">✕</button></div><div class="m"><b>${E(t.titre || "")}</b> — photographiez l’état avant l’intervention (prise directe ou téléversement). Les photos après l’intervention seront demandées à la clôture.</div><div id="tpa"></div><div class="row" style="justify-content:flex-end;gap:6px"><button type="button" class="btn" id="tpx">Plus tard</button><button type="button" class="btn p" id="tpok">Enregistrer les photos</button></div>`);
  const F = tPicker($("#tpa")), fin = () => after ? after() : mdClose(); $("#no").onclick = $("#tpx").onclick = fin;
  $("#tpok").onclick = async () => { if (!F.length) return toast("Ajoutez au moins une photo, ou touchez « Plus tard »"); $("#tpok").disabled = true; try { await tUpPhotos(id, "avant", F, null, await tPos()); toast("Photos enregistrées"); fin(); } catch (e) { $("#tpok").disabled = false; toast("Refusé : " + (e.message || e)); } }; }
const ANNEXES = ["Compagnie de gendarmerie", "Commissariat de police", "Infirmerie (point de santé)"];
async function tCloture(id) { const t0 = TK.find(x => x.id == id) || TKX[id] || {}; if (t0.modele == "n_gm_annexes" && !(TKX[id] || t0).lieu) { toast("Choisissez d’abord le bâtiment annexe traité"); return ACT.tfiche({ dataset: { i: id } }); }
  const t = TKX[id] || TK.find(x => x.id == id) || {}, ph0 = tPhy(t), it = TINT(t) || ph0, rem = TREM(t), ec = t.echeance ? new Date(t.echeance).getTime() : null, late = ec && Date.now() > ec;
  /* photos avant / après : facultatives pour le moment (consigne du 08/12) */
  mdOpen(`<div class="row"><h2>${rem ? "Clôturer la remontée du shift" : "③ Compte rendu"}</h2><button type="button" class="btn" id="no">${TKX[id] ? "← Retour" : "✕"}</button></div><div class="m"><b>${E(t.titre || "")}</b>${ec ? ` · échéance ${dmy(ec)} ${hm(new Date(ec))} · <span class="bd ${late ? "bad" : "ok"}">${late ? "en retard" : "à l’heure"}</span>` : ""}</div>
<label>${rem ? "Synthèse du shift (facultatif)" : "Compte rendu bref"}</label><textarea id="tcx" rows="4" placeholder="Ce qui a été fait, constaté, ce qui reste à faire… (dictée ou enregistrement vocal possibles)"></textarea>
<label>Emplacement / lieu précis</label><input id="tcl" value="${E(t.lieu || "")}" placeholder="Ex. salle d’arrivée côté porte 9, niveau 1">
<label>Photos${it ? " après (obligatoires)" : " (facultatif)"}</label><div id="tcp"></div>
<label style="display:flex;gap:6px;align-items:center;font-weight:600"><input type="checkbox" id="tcg" checked style="width:auto"> Joindre ma position (GPS)</label>
<div class="row" style="justify-content:flex-end;gap:6px"><button type="button" class="btn" id="tcxx">Annuler</button><button type="button" class="btn p" id="tcok">Clôturer</button></div>`);
  const F = tPicker($("#tcp")); $("#no").onclick = $("#tcxx").onclick = epNormal(t)?mdClose:TKX[id] ? () => ACT.tfiche({ dataset: { i: id } }) : mdClose;
  if(epNormal(t)){
   $("#no").textContent="← Tâches"; $("#tcxx").textContent="Quitter";
   const bar=$("#tcok").parentElement;bar.className="epPair";
   epTools(t,bar);epFields(t,"cr",["tcx","tcl","tcg"]);
   const quick=document.createElement("div");quick.className="epPair";
   const who=t.agents_mobilises?.length||0;
   quick.innerHTML=(tEq(t)||epsAvecN4(t)?`<button type="button" class="btn" data-a="tmob" data-i="${id}">Agents mobilisés (${who})</button>`:"")+(ph0?`<button type="button" class="btn" data-a="tphav" data-i="${id}">Photos avant</button>`:"");
   $("#tcx").previousElementSibling.before(quick)
  }
  $("#tcok").onclick = async () => { const tx = $("#tcx").value.trim(); if ((it || !rem) && !tx) return toast("Écrivez ou dictez un bref compte rendu");
    $("#tcok").disabled = true; $("#tcok").textContent = "Envoi…";
    try { const pos = $("#tcg").checked ? await tPos() : null; if (F.length) await tUpPhotos(id, it ? "apres" : "cloture", F, null, pos);
      const { error } = await sb.rpc("tache_cloturer", { p_id: id, p_texte: tx || null, p_lieu: $("#tcl").value.trim() || null, p_lat: pos?.lat ?? null, p_lon: pos?.lon ?? null, p_ras: false }); if (error) throw error;
      epDrop(t); toast("Tâche clôturée"); mdClose(); draw(); } catch (e) { $("#tcok").disabled = false; $("#tcok").textContent = "Clôturer"; toast("Refusé : " + (e.message || e)); } }; }
function tRemontee(id) { const t = TK.find(x => x.id == id) || {};
  mdOpen(`<div class="row"><h2>➕ Remonter une information / un incident</h2><button type="button" class="btn" id="no">✕</button></div><div class="m">${E(t.cible || "")} · autant de fois que nécessaire pendant le shift ; dernier délai : la descente.</div>
<label>Nature</label><select id="trn"><option value="incident">Incident / anomalie</option><option value="information">Information</option></select>
<label>Description</label><textarea id="trx" rows="4" placeholder="Quoi, où, quand, conséquences, mesures prises… (dictée ou enregistrement vocal possibles)"></textarea>
<label>Emplacement / lieu précis</label><input id="trl" placeholder="Ex. tapis 2, côté arrivée">
<label>Photos (facultatif)</label><div id="trp"></div>
<label style="display:flex;gap:6px;align-items:center;font-weight:600"><input type="checkbox" id="trg" checked style="width:auto"> Joindre ma position (GPS)</label>
<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="trs" style="width:auto"> Ouvrir aussi un signalement (Help Desk) avec ce texte</label>
<div class="row" style="justify-content:flex-end;gap:6px"><button type="button" class="btn" id="trxx">Annuler</button><button type="button" class="btn p" id="trok">Enregistrer</button></div>`);
  const F = tPicker($("#trp")); if(epNormal(t)){epTools(t);epFields(t,"rem",["trn","trx","trl","trg","trs"])} $("#no").onclick = $("#trxx").onclick = mdClose;
  $("#trok").onclick = async () => { const tx = $("#trx").value.trim(); if (!tx) return toast("Décrivez l’information ou l’incident"); $("#trok").disabled = true;
    try { const pos = $("#trg").checked ? await tPos() : null; const { data, error } = await sb.from("taches_remontees").insert({ tache_id: id, nature: $("#trn").value, texte: tx, lieu: $("#trl").value.trim() || null, lat: pos?.lat ?? null, lon: pos?.lon ?? null, auteur_nom: ME.nom }).select("id").single(); if (error) throw error;
      if (F.length) await tUpPhotos(id, "incident", F, data.id, pos); if (t.statut == "a_faire") await sb.rpc("tache_statut", { p_id: id, p_statut: "en_cours", p_comm: null });
      epSet(t,"rem",null);toast("Remontée enregistrée"); const sg = $("#trs").checked; mdClose(); await draw(); if (sg) { await ACT.signew(); const a = $("#svt"); if (a) a.value = tx + ($("#trl")?.value ? "" : ""); } } catch (e) { $("#trok").disabled = false; toast("Refusé : " + (e.message || e)); } }; }
let TMOD = null;
async function tRapport(t) { if (t.rapport_sub) { const { data: r } = await sb.from("rapports_staff").select("pdf_url,recu_le,envoye_le").eq("submission_id", t.rapport_sub).maybeSingle(); if (r) return { le: r.envoye_le || r.recu_le || t.fait_le, pdf: r.pdf_url || null }; }
  if (!t.modele) return null; if (!TMOD) { const { data } = await sb.from("taches_modeles").select("code,auto"); TMOD = Object.fromEntries((data || []).map(m => [m.code, m.auto])); } const au = TMOD[t.modele]; if (!au) return null;
  const j0 = new Date(t.jour + "T08:00:00Z").getTime(), iso = ms => new Date(ms).toISOString();
  if (au == "situation") { const n = /^n_/.test(t.modele), mat = /1700/.test(t.modele), a = j0 + (mat ? 5 : 0) * 36e5, z = j0 + (mat ? 24 : 5) * 36e5; const g = String(t.cible || "").slice(-1);
    const { data } = await sb.from("situation_staff").select("submission_id,groupe,cree_le").eq("service", n ? "nettoyage" : "bagages").gte("cree_le", iso(a).slice(0, 19)).lt("cree_le", iso(z).slice(0, 19)).order("cree_le"); const s = (data || []).find(x => (String(x.groupe).match(/(\d)\s*$/) || [])[1] == g); if (!s) return null;
    const { data: r } = await sb.from("rapports_staff").select("pdf_url,recu_le,envoye_le").eq("submission_id", s.submission_id).maybeSingle(); return { le: r?.envoye_le || s.cree_le, pdf: r?.pdf_url || null }; }
  if (["shift_ops","shift_nettoyage"].includes(au)) return null; /* Ne pas attribuer le rapport d’une autre vacation à partir de l’heure de réception. */
  const { data } = await sb.from("rapports_staff").select("pdf_url,recu_le,envoye_le").eq("categorie", au).gte("recu_le", iso(j0)).lt("recu_le", iso(j0 + 24 * 36e5)).order("recu_le").limit(1); const r = (data || [])[0]; return r ? { le: r.envoye_le || r.recu_le, pdf: r.pdf_url } : null; }
async function tVoir(id) { const { data: t } = await sb.from("taches").select("*").eq("id", id).maybeSingle(); if (!t) return toast("Tâche introuvable");
  const [{ data: N }, { data: RM }, { data: PJ }, rp, { data: ETP }] = await Promise.all([sb.from("taches_notes").select("*").eq("tache_id", id).order("created_at"), sb.from("taches_remontees").select("*").eq("tache_id", id).order("created_at"), sb.from("taches_pj").select("*").eq("tache_id", id).order("created_at"), tRapport(t).catch(() => null), sb.from("taches_etapes").select("*").eq("tache_id", id).order("le")]);
  let U = {}; if ((PJ || []).length) { const { data } = await TPJ().createSignedUrls(PJ.map(p => p.chemin), 3600); (data || []).forEach(x => U[x.path] = x.signedUrl); }
  const fin = t.cloture_le || t.fait_le || t.maj_le, ec = t.echeance ? new Date(t.echeance).getTime() : null, ret = fin && ec ? Math.round((new Date(fin).getTime() - ec) / 60000) : null;
  const ph = L => L.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap">${L.map(p => /^video/.test(p.mime || "") ? `<video src="${U[p.chemin] || ""}" controls playsinline style="width:180px;max-height:140px;border-radius:8px;border:1px solid var(--b)"></video>` : `<a href="${U[p.chemin] || "#"}" target="_blank" rel="noopener"><img src="${U[p.chemin] || ""}" style="width:88px;height:88px;object-fit:cover;border-radius:8px;border:1px solid var(--b)"></a>`).join("")}</div>` : "";
  const ED = (ETP || []), d0 = ED.find(e => e.etape == "demarrage" || e.etape == "position_refusee"), cre = new Date(t.created_at).getTime(), sla = ec ? Math.round((ec - cre) / 60000) : null, dd = m => (m >= 60 ? Math.floor(m / 60) + " h " : "") + (m % 60) + " min";
  const gps = (la, lo) => la != null ? ` · <a class="lk" href="https://maps.google.com/?q=${la},${lo}" target="_blank" rel="noopener">📍 position</a>` : "";
  const P = k => (PJ || []).filter(p => p.phase == k && !p.remontee_id);
  mdOpen(`<div class="row"><h2>🔎 ${E(t.titre)}</h2><button type="button" class="btn" id="no">✕</button></div>
<div class="m">${E(t.ref || "tâche système")} · ${t.cible ? "👥 " + E(t.cible) : t.assigne_nom ? "👤 " + E(t.assigne_nom) : ""} · shift du ${fd(t.jour)}</div>
<div class="li"><div>Clôturée le</div><b>${fin ? dmy(fin) + " à " + hm(new Date(fin)) : "—"}</b></div>
<div class="li"><div>Par</div><b>${E(t.cloture_nom || t.maj_nom || "—")}</b></div>
${ec ? `<div class="li"><div>Délai (${dmy(ec)} ${hm(new Date(ec))})</div><span class="bd ${ret > 0 ? "bad" : "ok"}">${ret > 0 ? "en retard de " + (ret >= 60 ? Math.floor(ret / 60) + " h " : "") + (ret % 60) + " min" : "à l’heure"}</span></div>` : ""}
${t.ras ? `<div class="al" style="border-color:#16a34a">✓ RAS — rien à signaler</div>` : ""}
${ED.length ? `<div class="svt">Déroulé de l’intervention</div><div class="li"><div>Lancée</div><b>${tIso(t.created_at).slice(0, 16)} · ${E(t.cree_nom || "")}</b></div>${sla != null ? `<div class="li"><div>Délai attribué (SLA)</div><b>${dd(sla)} · jusqu’au ${tIso(ec).slice(0, 16)}</b></div>` : ""}${ED.map(e => `<div class="li"><div>${E(TETL[e.etape] || e.etape)}${e.note ? `<div class="m">${E(e.note)}</div>` : ""}</div><span class="m" style="text-align:right">${tIso(e.le)} · ${E(e.auteur_nom || "")}${gps(e.lat, e.lon)}${e.precision_m != null ? " ±" + Math.round(e.precision_m) + " m" : ""}</span></div>`).join("")}${d0 && fin ? `<div class="li"><div>Durée des travaux (sur le terrain → clôture)</div><b>${dd(Math.max(0, Math.round((new Date(fin).getTime() - new Date(d0.le).getTime()) / 60000)))}</b></div>` : ""}${fin ? `<div class="li"><div>Délai total (lancement → clôture)</div><b>${dd(Math.max(0, Math.round((new Date(fin).getTime() - cre) / 60000)))}</b></div>` : ""}` : ""}
${rp ? `<div class="card" style="margin:0;border-left:4px solid #16a34a"><b>📄 Rapport reçu le ${dmy(rp.le)} à ${hm(new Date(rp.le))}</b>${rp.pdf ? `<div style="margin-top:6px"><a class="btn p" href="${E(rp.pdf)}" target="_blank" rel="noopener">Ouvrir le rapport (PDF)</a></div>` : `<div class="m">Lien PDF non disponible pour ce rapport.</div>`}</div>` : t.maj_nom == "Auto (Jotform)" ? `<div class="m">Clôturée automatiquement à réception du rapport Jotform (rapport non retrouvé pour l’affichage).</div>` : ""}
${t.cloture_texte && !t.ras ? `<div><b>Compte rendu</b><div>${E(t.cloture_texte)}</div></div>` : ""}${t.cloture_lieu || t.cloture_lat != null ? `<div class="m">Emplacement : ${E(t.cloture_lieu || "—")}${gps(t.cloture_lat, t.cloture_lon)}</div>` : ""}
${P("avant").length ? `<div><b>Photos avant</b>${ph(P("avant"))}</div>` : ""}${P("apres").length ? `<div><b>Photos après</b>${ph(P("apres"))}</div>` : ""}${P("cloture").length ? `<div><b>Photos</b>${ph(P("cloture"))}</div>` : ""}
${(RM || []).length ? `<div class="svt">Remontées du shift (${RM.length})</div>${RM.map(r => `<div class="li" style="flex-wrap:wrap"><div style="width:100%"><span class="bd ${r.nature == "incident" ? "bad" : "info"}">${r.nature == "incident" ? "Incident" : r.nature == "ras" ? "RAS" : "Information"}</span> <b>${hm(new Date(r.created_at))}</b> · ${E(r.auteur_nom || "")}${r.lieu ? " · " + E(r.lieu) : ""}${gps(r.lat, r.lon)}<div>${E(r.texte || "")}</div>${ph((PJ || []).filter(p => p.remontee_id == r.id))}</div></div>`).join("")}` : ""}
${(N || []).length ? `<div class="svt">Échanges</div>${N.map(n => `<div class="m">${dmy(n.created_at)} ${hm(new Date(n.created_at))} · ${E(n.auteur_nom || "")} : ${E(n.texte)}</div>`).join("")}` : ""}
<div class="row" style="justify-content:flex-end"><button type="button" class="btn" id="no2">Fermer</button></div>`);
  $("#no").onclick = $("#no2").onclick = mdClose; }
const tCachee = t => t.statut == "fait" && !t.assigne_uid && TCACHE.includes(ME.role) && !(TINT(t) && /^superviseur/.test(ME.role)) && (t.cloture_uid ? t.cloture_uid != UID : t.maj_nom != ME.nom);
let TSV = "", TV = "jour", TVF = "", TC = "shift";
const SVL2 = { "": "Tous", N: "Nettoyage", M: "Manutention" };
V.tach = async (tb) => { const TBL = !!tb; await BOOT; await apLoad().catch(() => { });
  const d0 = dstr(-1), d1 = dstr(6), sel = dstr(TD), s0 = new Date(sel + "T08:00:00Z"), s1 = new Date(s0.getTime() + 24 * H);
  const [tk, vl, ta, pr] = await Promise.all([
    sb.from("taches").select("*, agents(nom)").gte("jour", d0).lte("jour", d1).order("heure", { nullsFirst: false }).order("created_at"),
    sb.from("vols").select("id,numero,sens,compagnie,immat,type_appareil,provenance_destination,heure_prevue,heure_estimee,heure_reelle,statut,source,decolle_le,phase").gte("heure_prevue", s0.toISOString()).lt("heure_prevue", s1.toISOString()).order("heure_prevue"), sb.from("taches").select("*").not("assigne_uid", "is", null).neq("statut", "annule").order("echeance", { nullsFirst: false }).limit(800), sb.from("profiles").select("id,debut_suivi")]);
  if (tk.error) throw tk.error; TK = tk.data || [];
  /* bureaux (comptabilité, approvisionnement, technique) : seulement leurs tâches et celles de leur service, pas celles des équipes */
  const BUR = { responsable_comptabilite: "Comptabilité", approvisionnement: "Approvisionnement", responsable_technique: "Technique" };
  TK = TK.filter(t=>(domOk(t)||epCommun(t))&&epsVisible(t));
  const VL = BUR[ME.role] && ME.role != "responsable_technique" ? [] : (vl.data || []).filter(v => v.statut != "annule" && (v.source != "prevision" || v.confirme)), ids = VL.map(v => v.id); if (!TBL) await loadPMR(ids);
  const [ck, rp] = ids.length && !TBL ? await Promise.all([sb.from("alerte_checks").select("*").in("vol_id", ids), sb.from("rapports_staff").select("vol_id,categorie,pdf_url,recu_le,envoye_le,form_id").in("vol_id", ids)]) : [{ data: [] }, { data: [] }];
  const cabById = TBL ? {} : await CAB.byVol(ids);
  const CK = {}; (ck.data || []).forEach(c => CK[c.vol_id + "|" + c.item] = c);
  const RP = {}; (rp.data || []).forEach(r => (RP[r.vol_id + "|" + r.categorie] = RP[r.vol_id + "|" + r.categorie] || r));
  /* rotations : un même rapport cite l'arrivée et le départ → compté pour les deux vols */
  const nv = x => String(x || "").replace(/\s/g, "").toUpperCase(), nums = [...new Set(VL.map(v => nv(v.numero)).filter(Boolean))];
  if (nums.length && !TBL) { const { data: rx } = await sb.from("rapports_staff").select("vol_id,categorie,pdf_url,recu_le,envoye_le,numeros_vol,numero_vol,form_id,jour_vol").overlaps("numeros_vol", nums).gte("recu_le", new Date(s0.getTime() - 12 * H).toISOString()).lt("recu_le", new Date(s1.getTime() + 12 * H).toISOString());
    (rx || []).forEach(r => VL.forEach(v => { const k = v.id + "|" + r.categorie, t = new Date(r.envoye_le || r.recu_le).getTime(), ref = new Date(v.heure_reelle || v.heure_prevue).getTime(); if (!RP[k] && (r.numeros_vol || []).map(nv).includes(nv(v.numero)) && t > ref - 6 * H && t < ref + 24 * H) RP[k] = r; })); }

  if(!TBL)await CAB.reconcile(VL,cabById,RP);
  const MGRV = ["direction", "responsable_ops", "coordinateur_ops"].includes(ME.role), ASGL = (ta.data || []).filter(t=>domOk(t)&&epsVisible(t)), nw = Date.now();
  const dueOf = t => t.echeance ? new Date(t.echeance).getTime() : (() => { const m = String(t.heure || "").match(/(\d{1,2})\s*[h:]\s*(\d{0,2})/); return new Date(t.jour + "T00:00:00Z").getTime() + (m ? (+m[1] * 60 + (+m[2] || 0)) * 60000 : 24 * 3600000 - 1); })();
  const DS = {}; (pr.data || []).forEach(x => DS[x.id] = x.debut_suivi ? new Date(x.debut_suivi).getTime() : null);
  /* les retards antérieurs à la 1re connexion de la personne ne comptent pas (remise à zéro) */
  const isLate = t => t.statut != "fait" && t.statut != "annule" && dueOf(t) < nw && !(t.assigne_uid && (DS[t.assigne_uid] == null || dueOf(t) < DS[t.assigne_uid]));
  const trow = t => `<div class="tkr" data-a="epOpen" data-i="${t.id}" style="cursor:pointer"><div class="tkh"><span>${t.ref ? `<span class="m">${E(t.ref.replace("EPS/OPS/TCH/", "N° "))}</span> ` : ""}<b>${E(t.titre)}</b></span><span>${isLate(t) ? '<span class="bd bad">En retard</span> ' : ""}<span class="bd ${TB[t.statut]}">${TS[t.statut]}</span></span></div><div class="m">${t.categorie ? E(t.categorie) + " · " : ""}délai ${dmy(new Date(dueOf(t)))} ${t.echeance || t.heure ? hm(new Date(dueOf(t))) : ""}${t.lieu ? " · 📍 " + E(t.lieu) : ""}${t.assigne_nom ? " · 👤 " + E(t.assigne_nom) : ""}</div></div>`;
  const MY = ASGL.filter(t => t.assigne_uid == UID), myOpen = MY.filter(t => t.statut != "fait"), myLate = myOpen.filter(isLate), myCur = myOpen.filter(t => !isLate(t) && (t.statut == "en_cours" || dueOf(t) < nw + 24 * 3600000)), myNext = myOpen.filter(t => !isLate(t) && !myCur.includes(t)), myDone = MY.filter(t => t.statut == "fait" && nw - new Date(t.maj_le || t.created_at).getTime() < 7 * 864e5);
  /* Mes tâches : une ligne compacte par tâche (heure · titre · statut), groupes repliables */
  const dd0 = today(), mrow = t => { const d = dueOf(t), dt = new Date(d), lt = isLate(t), dn = t.statut == "fait";
    return `<div class="mtr" data-a="epOpen" data-i="${t.id}"><span class="mth ${lt ? "lt" : ""}">${ymd(dt) == dd0 ? hm(dt) : dmy(dt)}</span><span class="mtt"><b>${E(t.titre)}</b><small>${t.ref ? E(t.ref.replace("EPS/OPS/TCH/", "N° ")) + " · " : ""}${E(t.categorie || t.cible || "")}${t.cree_nom ? " · par " + E(t.cree_nom) : ""}</small></span><i class="mtd ${dn ? "ok" : lt ? "bad" : t.statut == "en_cours" ? "cur" : ""}" title="${E(TS[t.statut] || "")}"></i></div>`; };
  const meB = (l, a, cl, open) => a.length ? `<details class="mtg" ${open ? "open" : ""}><summary><span style="color:${cl}">${l}</span><b>${a.length}</b></summary>${a.sort((x, y) => dueOf(x) - dueOf(y)).map(mrow).join("")}</details>` : "";
  const chip = (n, l, c) => `<span class="mtc" style="${n ? `color:${c};border-color:${c}55` : ""}"><b>${n}</b> ${l}</span>`;
  const mesTaches = `<style>.mtc{display:inline-flex;gap:4px;align-items:baseline;border:1px solid var(--b);border-radius:20px;padding:2px 10px;font-size:12px;color:var(--m)}.mtg{border-top:1px solid var(--b)}.mtg summary{display:flex;justify-content:space-between;align-items:center;padding:8px 0;font-weight:700;font-size:13px;cursor:pointer;list-style:none}.mtg summary::-webkit-details-marker{display:none}.mtg summary b{font-size:12px;background:var(--bg);border-radius:10px;padding:1px 8px}.mtr{display:grid;grid-template-columns:52px 1fr 10px;gap:8px;align-items:center;padding:7px 0;border-top:1px dashed var(--b);cursor:pointer}.mtr:hover{background:var(--bg)}.mth{font:700 12px ui-monospace,Menlo,monospace;color:var(--m)}.mth.lt{color:#e11d48}.mtt{min-width:0;display:flex;flex-direction:column}.mtt b{font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mtt small{font-size:11px;color:var(--m);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mtd{width:10px;height:10px;border-radius:50%;background:#f59e0b}.mtd.cur{background:var(--p)}.mtd.bad{background:#e11d48}.mtd.ok{background:#16a34a}</style>
<div class="card"><div class="row"><h2>Mes missions et tâches assignées</h2><span class="m">touchez pour ouvrir</span></div><div class="row" style="justify-content:flex-start;gap:6px;margin:6px 0">${chip(myLate.length, "en retard", "#e11d48")}${chip(myCur.length, "aujourd’hui", "var(--p)")}${chip(myNext.length, "à venir", "var(--m)")}${chip(myDone.length, "faites (7 j)", "#16a34a")}</div>${MY.length ? "" : '<div class="m">Aucune tâche ne vous est assignée pour le moment.</div>'}${meB("En retard", myLate, "#e11d48", true)}${meB("Aujourd’hui / en cours", myCur, "var(--t)", true)}${meB("À venir", myNext, "var(--m)", false)}${meB("Faites récemment", myDone, "#16a34a", false)}</div>`;
  const grp = (key) => { const all = [...ASGL, ...TK.filter(t => !t.assigne_uid && !String(t.modele || "").startsWith("vol_fo:") && t.statut != "annule" && t.statut != "fait")].filter(t => { const m = SVN.includes(ME.role) ? "N" : SVM.includes(ME.role) ? "M" : TSV, v = tSv(t); return !m || !v || v == m || epCommun(t); }), G = {}; all.forEach(t => { const k = key(t); (G[k] = G[k] || []).push(t); }); return Object.entries(G).sort((a, b) => b[1].filter(isLate).length - a[1].filter(isLate).length || a[0].localeCompare(b[0])).map(([k, L]) => { const o = L.filter(t => t.statut != "fait"), f = L.filter(t => t.statut == "fait").length; return `<div class="card"><div class="row"><h2>${E(k)}</h2><span class="m">${o.filter(isLate).length ? `<span class="bd bad">${o.filter(isLate).length} en retard</span> ` : ""}${o.length} en attente · ${f} faite(s)</span></div>${o.sort((x, y) => dueOf(x) - dueOf(y)).slice(0, 12).map(trow).join("") || '<div class="m">Rien en attente.</div>'}</div>`; }).join("") || `<div class="card m">Aucune tâche.</div>`; };
  const vb = (k, l) => `<button class="btn ${TV == k ? "p" : ""}" data-a="tview" data-k="${k}">${l}</button>`;
  const vtabs = MGRV ? `<div class="card row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap">${vb("jour", "Mes missions")}${vb("col", "Par collaborateur")}${vb("cat", "Par catégorie")}</div>` : "";
  const now = Date.now(), mine = SVN.includes(ME.role) ? "N" : SVM.includes(ME.role) ? "M" : TSV, cnt = {};
  TK.forEach(t => { if ((!epsDeux()||!epsN4||epsPartage(t)) && (t.statut == "a_faire" || t.statut == "en_cours") && !String(t.modele || "").startsWith("vol_fo:")) cnt[t.jour] = (cnt[t.jour] || 0) + 1; });
  const dys = [-1, 0, 1, 2, 3, 4, 5, 6].map(o => { const d = dstr(o); return `<button class="dy ${o == TD ? "on" : ""}" data-a="tday" data-i="${o}">${o == 0 ? "Auj." : WD[new Date(d + "T00:00:00Z").getUTCDay()]}<b>${d.slice(8)}</b>${cnt[d] ? `<i>${cnt[d]}</i>` : ""}</button>`; }).join("");
  const ord = { en_cours: 0, a_faire: 1, fait: 2, annule: 3 }, PRK = ["n_appel", AS_MODEL, "appel", "n_pavillon", "n_situation_0930", "situation_0930", "n_materiel", "n_dispatch", "psm_ldm", "n_passerelles", "n_bureaux", "n_salles_repos", "n_grand_menage", "controle_epi", "n_situation_1700", "situation_1700", "rapports_vols", "rapports_wchr", "rapport_cargo", "remontee_incidents", "n_rapport_shift", "rapport_shift"], rk = t => { const i = PRK.indexOf(t.modele); return i >= 0 ? i : PRK.indexOf("rapports_vols") - 0.5; };
  /* tâche PSM / LDM d'un vol : visible à partir du décollage (heure sur le shift 08h → 08h) */
  const vis = t => { if (!String(t.modele || "").startsWith("psm:") || t.statut != "a_faire") return true; const m = String(t.heure || "").match(/(\d{1,2}):(\d{2})/); if (!m) return true; let mn = +m[1] * 60 + +m[2]; if (mn < 480) mn += 1440; return new Date(t.jour + "T00:00:00Z").getTime() + mn * 6e4 <= now; };
  const svOf = tSv;
  const VOLM = t => /^(psm:|vol_fo:|vol_cc:)/.test(t.modele || "") || ["psm_ldm", "rapports_vols", "rapports_wchr", "rapport_cargo"].includes(t.modele);
  const L = TK.filter(t => t.jour == sel && !VOLM(t) && vis(t) && (t.statut!=="annule"||!TFL) && !sitCache(t, sel) && epsChoix(t,TFL) && (!epsDeux()||!epsN4||epsPartage(t)) && (!mine || !svOf(t) || svOf(t) == mine || epCommun(t))).sort((a, b) => rk(a) - rk(b) || String(a.heure || "99").localeCompare(String(b.heure || "99")));
  const fb = (v, l) => `<button class="btn ${TFL == v ? "p" : ""}" data-a="tfl" data-v="${v}">${l}</button>`;
  const sb2 = (v, l) => `<button class="btn ${TSV == v ? "p" : ""}" data-a="tsv" data-v="${v}">${l}</button>`;
  const all = TK.filter(t => t.jour == sel && !VOLM(t) && t.statut != "annule" && vis(t) && (!mine || !svOf(t) || svOf(t) == mine || epCommun(t))), n4scope=epsDeux()&&epsN4?all.filter(epsPartage):all, fait = n4scope.filter(t => t.statut == "fait").length;
  const row = t => { const ec = t.echeance ? new Date(t.echeance).getTime() : null, late = t.statut != "fait" && t.statut != "annule" && ec && ec < now, titre = ["rapport_shift","n_rapport_shift"].includes(t.modele) && shrDate(t.jour) ? "Rapport du shift du " + shmPeriod(t.jour) : t.titre;
    return `<div class="tkr eps265" data-a="epOpen" data-i="${t.id}"><b class="lk" style="display:block">${E(titre)}${tstB(t)}</b>${DISTM(t)?`<div class="m" style="color:var(--p)">Nettoyage et Manutention</div>`:""}${epsPartage(t)?`<span class="m" style="color:var(--p)">Partagée avec N4</span>`:""}<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:6px"><span class="m" style="font-size:14px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t.heure ? E(t.heure)+(ec?" – "+hm(new Date(ec))+(ymd(ec)>t.jour?" J+1":""):"") : ""}${t.heure && (t.cible || t.assigne_nom) ? " · " : ""}<b style="color:var(--t)">${E(String(t.cible || t.assigne_nom || "").replace(/^Nettoyage\s+(\S+)$/, "$1 · Nett").replace(/^Manutention\s+(\S+)$/, "$1 · Manut"))}</b></span><span style="display:flex;gap:4px;align-items:center;flex-shrink:0">${/^⚠ Empêchement/.test(t.commentaire || "") && t.statut != "fait" ? '<span class="bd warn">Empêchement</span>' : ""}${epsAttente(t)?`<span class="bd ${t.attente_blocage?"bad":"warn"}">${epLabel(t)}${late?" · retard":""}</span>`:epsSoirT(t)&&!epsSoir(t.jour,17)&&t.statut!=="fait"?`<span class="bd info">À venir</span>`:late ? `<span class="bd bad">${epLabel(t)} · en retard</span>` : `<span class="bd ${TB[t.statut]}">${epLabel(t)}</span>`}<button class="btn ${t.statut == "fait" || t.statut == "annule" ? "" : "p"}" data-a="epOpen" data-i="${t.id}" style="padding:7px 10px;font-size:13px;min-height:34px">${epLien(t)}</button></span></div></div>`; };
  const fixe = SVN.includes(ME.role) ? "N" : SVM.includes(ME.role) ? "M" : "", fsv = fixe || TSV;
  const flight = v => { const mine = fsv;
    const A = v.sens == "A", ref = new Date(v.heure_reelle || v.heure_estimee || v.heure_prevue), it = [];
    chkItems(v).forEach(i => { if (!mine || mine == i.sv) { const dn = CK[v.id + "|" + i.k]; it.push({ t: i.d, sv: i.sv, l: i.l, k: i.k, un: i.un, done: dn, late: !dn && i.d.getTime() < now, btn: 1 }); } });
    const ouvre = ref.getTime() - (A ? 10 : 30) * 60000, ouvert = now >= ouvre;
    if (ouvert && (!mine || mine == "M")) {
      const fo = RP[v.id + "|flight_ops"], wc = RP[v.id + "|wheelchairs"];
      it.push({ t: new Date(ref.getTime() + 15 * 60000), sv: "M", l: "Rapport de vol — au plus tard 15 min après le vol", rep: fo });
      it.push({ t: new Date(ref.getTime() + 10 * 60000), sv: "M", l: "Rapport Wheelchairs — 10 min après le vol (si assistance PMR)", rep: wc, opt: 1 });
    }
    if (ouvert && (!mine || mine == "N")) it.push({ t: new Date(A ? ref.getTime() + 30 * 60000 : ref.getTime()), sv: "N", l: `Fiche de nettoyage cabine (Cabin cleaning ${/^L6/i.test(String(v.numero || "").replace(/\s/g, "")) ? "MAI" : "Afroport"})`, rep: RP[v.id + "|cabin"], cc: true, done: cabById[v.id]?.statut==="fait" });
    if (!ouvert) it.push({ t: new Date(ouvre), sv: mine || "M", l: `Rapports${!mine || mine == "N" ? " et fiche de nettoyage cabine" : ""} : ouverts à ${hm(new Date(ouvre))} (${A ? "arrivée" : "30 min avant le départ"})`, info: 1, opt: 1 });
    it.sort((a, b) => a.t - b.t);
    const nb = it.filter(x => !x.opt), ok = nb.filter(x => x.cc ? x.done && x.rep : x.done || x.rep).length;
    return `<div class="card"><div class="row"><div><b>${E(vNum(v))}</b> <span class="bd ${A ? "info" : "warn"}">${A ? "Arrivée" : "Départ"}</span> <span class="m">${A ? "ETA" : "ETD"} ${hm(new Date(v.heure_estimee || v.heure_prevue))}${v.heure_reelle ? " · réel " + hm(new Date(v.heure_reelle)) : ""}${v.immat ? " · " + E(v.immat) : ""}${v.provenance_destination ? " · " + (A ? "de " : "vers ") + E(v.provenance_destination) : ""}</span></div><span class="bd ${ok == nb.length && nb.length ? "ok" : "info"}">${ok}/${nb.length}</span></div>
<div class="sc"><table class="ft"><tr><th>Heure</th><th>Équipe</th><th>Action / alerte</th><th>État</th></tr>${it.map(x => { const st = x.cc ? CAB.task(v.id,cabById[v.id],x.rep) : x.btn ? (x.done ? `<button class="btn" data-a="chk" data-v="${v.id}" data-k="${x.k}" data-u="1">${x.done.etat == "indisponible" ? "Indisponible (annuler)" : "✓ Fait " + hm(new Date(x.done.fait_le))}</button>` : `<button class="btn ${x.late ? "w" : "p"}" data-a="chk" data-v="${v.id}" data-k="${x.k}">${x.late ? "En retard — valider" : "Valider"}</button>${x.un ? ` <button class="btn" data-a="chk" data-v="${v.id}" data-k="${x.k}" data-e="indisponible">Indisponible</button>` : ""}`) : x.rep ? `<span class="bd ok">Reçu ${hm(new Date(x.rep.envoye_le || x.rep.recu_le))}</span> ${x.rep.pdf_url ? `<a class="lk" href="${E(x.rep.pdf_url)}" target="_blank" rel="noopener">PDF</a>` : ""}` : x.info ? `<span class="bd info">Pas encore</span>` : x.opt ? `<span class="m">non reçu (à vérifier si PMR)</span>` : x.t.getTime() < now ? `<span class="bd bad">Non reçu — en retard</span>` : `<span class="bd info">À venir</span>`; return `<tr><td><b>${hm(x.t)}</b></td><td><span class="bd ${x.sv == "N" ? "info" : "warn"}">${x.sv == "N" ? "Nettoyage" : "Manutention"}</span></td><td style="white-space:pre-line">${E(x.l)}</td><td>${st}</td></tr>`; }).join("")}</table></div></div>`;
  };
  const nShift = all.filter(t => t.statut != "fait").length, nLateS = all.filter(t => t.statut != "fait" && t.echeance && new Date(t.echeance).getTime() < now).length, nMiss = myOpen.length + (MGRV ? ASGL.filter(t => t.assigne_uid != UID && t.statut != "fait").length : 0), nLateM = myLate.length;
  const cardB = (k, ic, l, sub, n, late) => `<button type="button" class="card tcd ${TC == k && !TBL ? "on" : ""}" data-a="tcard" data-k="${k}"><div class="tci">${ic}</div><b>${l}</b><div class="m">${sub}</div><div class="tcn">${n}${late ? ` <span class="bd bad">${late} en retard</span>` : ""}</div></button>`;
  const band = `<style>.tcg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0}.tcd{text-align:left;cursor:pointer;font:inherit;color:inherit;padding:10px;margin:0;display:flex;flex-direction:column;gap:2px;border:2px solid transparent}.tcd.on{border-color:var(--p);background:var(--pl)}.tcd b{font-size:14px}.tcd .m{font-size:11px;line-height:1.25}.tci{font-size:20px}.tcn{font-weight:800;font-size:18px;margin-top:2px}@media(max-width:520px){.tcd .m{display:none}.tcd{padding:8px}}</style><div class="row" style="margin:12px 2px 0"><h2 style="margin:0;font-size:17px">Planning du jour : tâches &amp; missions</h2><span class="m">${fd(sel)}</span></div><div class="tcg">${cardB("shift", "✅", "Tâches du shift", "Tâches régulières du service", nShift, nLateS)}${cardB("vol", "✈️", "Tâches de vol", "Préparation, appel et rapports par vol", VL.length, 0)}${cardB("miss", "🎯", "Missions assignées", "Signalements et missions confiées", nMiss, nLateM)}</div>`;
  if (TBL) return band;
  const svbar = fixe ? `<div class="m" style="margin:0 2px 6px">Service : <b>${fixe == "N" ? "Nettoyage" : "Manutention"}</b></div>` : `<div class="card row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap">${sb2("", "Tous services")}${sb2("N", "🧹 Nettoyage")}${sb2("M", "🧳 Manutention")}</div>`;
  const sty = `<style>.tkr{padding:10px 0;border-top:1px solid var(--b)}.tkr:first-of-type{border-top:0}.tkh{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}.ft td,.ft th{vertical-align:top}</style>`;
  const evN = await evAFaire().catch(() => 0), hd = head({ shift: "✅ Tâches du shift", vol: "✈️ Tâches de vol", miss: "🎯 Missions assignées" }[TC] || "Tâches & planning", `${fd(sel)} · ${fait}/${all.filter(t => t.statut != "annule").length} tâches faites · ${VL.length} vol(s)`, `${evN ? `<button class="btn" data-a="evopen">📊 ${evN} évaluation(s) à traiter</button> ` : ""}<button class="btn w" data-a="tnew">+ Tâche</button>`);
  const nda = TC == "miss" && (ACC[ME.role] || []).includes("cmd") ? await cmNbAFaire() : -1, daC = nda >= 0 ? `<div class="card row"><div><b>🛒 Demandes d’achat</b><div class="m">Interne : manque, rupture ou pièce à acheter — décision, achat et réception</div></div><button class="btn ${nda ? "w" : ""}" data-p="cmd">${nda ? nda + " à traiter" : "Ouvrir"}</button></div>` : "";
  if (TC == "miss") return hd + sty + svbar + daC + (MGRV && TV == "col" ? vtabs + grp(t => t.assigne_nom || t.cible || "Non assignée") : MGRV && TV == "cat" ? vtabs + grp(t => t.categorie || "Non catégorisée") : mesTaches + vtabs);
  /* statistiques du service : en bas de la page, après les tâches et les vols */
  if (TC == "vol") return hd + sty + `<div class="dys">${dys}</div>` + svbar + (() => { const P = TK.filter(t => t.jour == sel && /^psm:/.test(t.modele || "") && vis(t) && t.statut != "annule" && (fsv != "N")); return P.length ? `<div class="card"><h2>PSM · LDM à transmettre (${P.filter(t => t.statut != "fait").length} en attente)</h2>${P.sort((a, b) => String(a.heure || "").localeCompare(String(b.heure || ""))).map(row).join("")}</div>` : ""; })() + (() => { const sel2 = fsv, win = v => { const r = new Date(v.heure_reelle || v.heure_estimee || v.heure_prevue).getTime(), A = v.sens == "A"; return [r - (A ? 90 : 215) * 60000, r + 75 * 60000]; }, pend = v => chkItems(v).filter(i => (!sel2 || i.sv == sel2) && !CK[v.id + "|" + i.k] && i.d.getTime() < now).length + ((!sel2 || sel2 == "M") && !RP[v.id + "|flight_ops"] && now > win(v)[0] + 90 * 6e4 ? 1 : 0) + ((!sel2 || sel2 == "N") && (!RP[v.id + "|cabin"] || (cabById[v.id] && cabById[v.id].statut!=="fait")) && now > new Date(v.heure_reelle || v.heure_estimee || v.heure_prevue).getTime() + (v.sens == "A" ? 60 : 30) * 6e4 ? 1 : 0);
    const cur = VL.filter(v => { const [a, b] = win(v); return now >= a && now <= b; }), past = VL.filter(v => win(v)[1] < now), fut = VL.filter(v => win(v)[0] > now), reg = past.filter(v => pend(v) > 0), done = past.filter(v => !reg.includes(v));
    const mini = (v, tx) => `<div class="li"><div><b>${E(vNum(v))}</b> <span class="bd ${v.sens == "A" ? "info" : "warn"}">${v.sens == "A" ? "Arrivée" : "Départ"}</span> <span class="m">${hm(new Date(v.heure_estimee || v.heure_prevue))}</span></div><div class="m">${tx}${cabById[v.id]&&sel2!=="M"?CAB.action(v.id,cabById[v.id].statut==="fait"?"Consulter la cabine":"Reprendre la cabine"):""}</div></div>`;
    return `<h2 style="margin:10px 2px 6px">Maintenant (${cur.length})</h2>${cur.map(flight).join("") || `<div class="card m">Aucun vol dans son créneau. Les tâches d’un vol apparaissent ~1h30 avant l’arrivée et ~3h35 avant le départ.</div>`}`
      + (reg.length ? `<h2 style="margin:10px 2px 6px;color:#e11d48">À régulariser (${reg.length})</h2>${reg.map(flight).join("")}` : "")
      + (fut.length ? `<details class="card"><summary><b>À venir (${fut.length})</b> <span class="m">— apparaissent à leur créneau, avec notification</span></summary>${fut.map(v => mini(v, "apparaît à " + hm(new Date(win(v)[0])))).join("")}</details>` : "")
      + (done.length ? `<details class="card"><summary><b>Terminés (${done.length})</b></summary>${done.map(v => mini(v, "✓ tout est fait")).join("")}</details>` : ""); })() + (fsv ? await statsVolsCarte(sel, fsv, s0).catch(() => "") : "");
  const srm = SHRR.includes(ME.role) && fsv !== "N" ? shmShownDays(sel,new Date()).filter(j=>j<=dstr(0)).map(j=>`<button type="button" class="btn" data-a="tshiftrep" data-j="${E(j)}" data-sv="M">Rapport du shift du ${E(shmPeriod(j))}${j===dstr(0)?" · en cours":j===dstr(-1)?" · précédent":""}</button>`).join("") : "";
  const sr = srm + [dstr(0), dstr(-1)].flatMap((j,i) => TK.filter(t => t.jour === j && t.statut !== "annule" && t.modele === "n_rapport_shift" && fsv !== "M").map(t => `<button type="button" class="btn" data-a="tshiftrep" data-j="${E(j)}" data-sv="N">Rapport du shift du ${E(shmPeriod(j))} · Nettoyage</button>`)).join("");
  return hd + sty + `<div class="dys">${dys}</div>` + svbar + (fsv==="M"?"":epsOnglets(sel,all,TFL)) + (sr && !(epsDeux()&&epsN4) ? `<div class="card"><h2>Rapports de shift</h2><div class="m">Préparer pendant le shift ou reprendre après la relève.</div><div class="row" style="justify-content:flex-start;flex-wrap:wrap;gap:6px">${sr}</div></div>` : "") + `<div class="card row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap">${fb("a_faire", "À faire · "+(n4scope.length-fait))}${fb("fait", "Déjà fait · "+fait)}${fb("", "Toutes")}</div>`
    + `<div class="card"><div class="row"><h2>Tâches du shift</h2><span class="bd ${fait == n4scope.length && n4scope.length ? "ok" : "info"}" style="font-size:13px">${fait}/${n4scope.length} faite${fait > 1 ? "s" : ""}</span></div>${L.map(row).join("") || `<div class="m">Aucune tâche ce jour-là.</div>`}</div>`
    + await shiftResume(sel, s0, all, VL).catch(() => "");
};


/* ---------- Technique : matériel, interventions ---------- */
let EQ = [], IVT = [], EQC = [], TQ = "mat", EQF = { c: "", e: "" };
const EQE = { en_service: "En service", non_conforme: "Non conforme", hors_service: "Hors service", a_verifier: "À vérifier" }, EQB = { en_service: "ok", non_conforme: "warn", hors_service: "bad", a_verifier: "info" };
const TVIEW = ["direction", "responsable_ops", "coordinateur_ops", "responsable_technique"], IVTT = { inspection: "Inspection", entretien: "Entretien", reparation: "Réparation", diagnostic: "Diagnostic" }, IVS = { planifiee: "Planifiée", en_cours: "En cours", faite: "Faite", annulee: "Annulée" };
async function loadEQC() { if (EQC.length) return; const { data } = await sb.from("equipements").select("id,code,designation").eq("actif", true).order("code"); EQC = data || []; }
function eqDue(e) {
  const o = []; [["inspection", e.insp_jours], ["entretien", e.entretien_jours]].forEach(([t, j]) => {
    if (e.etat == "hors_service" && t == "inspection") return;
    const L = IVT.filter(i => i.equipement_id == e.id && i.type == t && i.statut == "faite").map(i => new Date(i.date_realisee).getTime()).sort((a, b) => b - a), pl = IVT.find(i => i.equipement_id == e.id && i.type == t && (i.statut == "planifiee" || i.statut == "en_cours"));
    const base = L.length ? L[0] + j * 864e5 : new Date(e.created_at).getTime() + (e.id % j) * 864e5;
    o.push({ e, t, last: L[0] || null, planned: pl, due: pl && pl.date_prevue ? new Date(pl.date_prevue + "T00:00:00Z").getTime() : base });
  }); return o;
}
V.tech = async () => {
  const full = TVIEW.includes(ME.role), tech = ME.role == "responsable_technique"; if (!full) TQ = "mat";
  const [a, b, c, d, f] = await Promise.all([sb.from("equipements").select("*").eq("actif", true).order("code"), full ? sb.from("interventions").select("*").order("created_at", { ascending: false }).limit(600) : { data: [] }, full ? sb.from("signalements").select("*").order("created_at", { ascending: false }).limit(500) : { data: [] }, full ? sb.from("signalement_events").select("*").order("quand").limit(3000) : { data: [] }, pjLoadAll()]);
  if (a.error) throw a.error; EQ = (a.data || []).filter(e => full || !svcRole() || (e.service || "N") == svcRole()); IVT = b.data || []; EQC = EQ.map(x => ({ id: x.id, code: x.code, designation: x.designation }));
  SG = c.data || []; SGE = {}; (d.data || []).forEach(e => (SGE[e.signalement_id] = SGE[e.signalement_id] || []).push(e));
  const now = Date.now(), cnt = k => EQ.filter(e => e.etat == k).length, cats = [...new Set(EQ.map(e => e.categorie))];
  const tab = (k, l) => `<button class="btn ${TQ == k ? "p" : ""}" data-a="tq" data-k="${k}">${l}</button>`;
  const due = EQ.flatMap(eqDue).filter(x => x.due <= now + 7 * 864e5).sort((x, y) => x.due - y.due);
  const kp = (l, n, cl) => `<div class="card"><div class="m">${l}</div><div class="k" style="color:${cl}">${n}</div></div>`;
  let body = "";
  if (TQ == "mat") {
    const L = EQ.filter(e => (!EQF.c || e.categorie == EQF.c) && (!EQF.e || e.etat == EQF.e));
    body = `<div class="g">${kp("En service", cnt("en_service"), "#16a34a")}${kp("Non conformes", cnt("non_conforme"), "#d97706")}${kp("Hors service", cnt("hors_service"), "#e11d48")}${kp("À vérifier", cnt("a_verifier"), "var(--m)")}</div>
<div class="card" style="display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr))"><select data-eqf="c"><option value="">Catégorie : toutes</option>${cats.map(c => `<option ${EQF.c == c ? "selected" : ""}>${E(c)}</option>`).join("")}</select><select data-eqf="e"><option value="">État : tous</option>${Object.entries(EQE).map(([k, l]) => `<option value="${k}" ${EQF.e == k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
<div class="card sc"><h2>Matériel (${L.length}/${EQ.length})</h2><table><tr><th>Code</th><th>Désignation</th><th>Affectation</th><th>État</th>${full ? "<th>Prochaine échéance</th>" : ""}<th></th></tr>${L.map(e => { const dd = full ? eqDue(e).sort((x, y) => x.due - y.due)[0] : null; return `<tr><td><b>${E(e.code)}</b></td><td>${E(e.designation)}<div class="m">${E(e.categorie)}</div></td><td>${E(e.lieu) || "—"}</td><td><span class="bd ${EQB[e.etat]}">${EQE[e.etat]}</span>${e.observation ? `<div class="m">${E(e.observation)}</div>` : ""}<div class="m">maj ${dmy(e.maj_le)} ${E(e.maj_nom || "")}</div></td>${full ? `<td>${dd ? `${dd.due < now ? '<span class="bd bad">En retard</span> ' : ""}${IVTT[dd.t]} ${dmy(new Date(dd.due))}` : "—"}</td>` : ""}<td>${full ? `<button class="btn" data-a="eqfiche" data-i="${e.id}">Fiche</button>` : ""}${tech ? ` <button class="btn p" data-a="eqetat" data-i="${e.id}">État</button>` : ""}</td></tr>`; }).join("")}</table></div>${full ? "" : '<div class="m">Vue de planification : disponibilité du matériel (en service / non conforme / hors service).</div>'}`;
  } else if (TQ == "plan") {
    body = `<div class="card sc"><h2>Inspections et entretiens à faire (${due.length}) — rotation automatique</h2><div class="m">Inspection tous les 7 jours et entretien tous les 30 jours par défaut, étalés par équipement. Les retards sont en rouge.</div><table><tr><th>Échéance</th><th>Matériel</th><th>Type</th><th>Dernier</th><th></th></tr>${due.map(x => `<tr><td>${x.due < now ? '<span class="bd bad">En retard</span> ' : ""}<b>${dmy(new Date(x.due))}</b></td><td><b>${E(x.e.code)}</b> ${E(x.e.designation)}</td><td>${IVTT[x.t]}${x.planned ? ' <span class="bd info">planifiée</span>' : ""}</td><td>${x.last ? dmy(new Date(x.last)) : "jamais"}</td><td>${tech ? `<button class="btn p" data-a="eqint" data-i="${x.e.id}" data-t="${x.t}"${x.planned ? ` data-v="${x.planned.id}"` : ""}>Renseigner</button>` : ""}</td></tr>`).join("") || `<tr><td colspan="5" class="m">Rien à faire cette semaine.</td></tr>`}</table></div>`;
  } else if (TQ == "int") {
    body = `<div class="card sc"><h2>Historique des interventions (${IVT.length})</h2><table><tr><th>Date</th><th>Matériel</th><th>Type</th><th>Statut</th><th>Compte rendu</th></tr>${IVT.map(i => { const e = EQ.find(x => x.id == i.equipement_id); return `<tr><td>${i.date_realisee ? dmy(i.date_realisee) + " " + hm(new Date(i.date_realisee)) : i.date_prevue ? "prévue " + fd(i.date_prevue) : "—"}</td><td><b>${E(e?.code)}</b> ${E(e?.designation)}</td><td>${IVTT[i.type]}</td><td><span class="bd ${i.statut == "faite" ? "ok" : "info"}">${IVS[i.statut]}</span>${i.etat_resultant ? `<div class="m">→ ${EQE[i.etat_resultant]}</div>` : ""}</td><td>${E(i.compte_rendu) || "—"}<div class="m">${E(i.auteur_nom || "")}</div></td></tr>`; }).join("") || `<tr><td colspan="5" class="m">Aucune intervention enregistrée.</td></tr>`}</table></div>`;
  } else {
    const L = SG.filter(x => x.categorie == "Technique" || x.assigne_role == "responsable_technique" || (tech && x.cree_par == UID));
    body = `<div class="card sc"><h2>Signalements techniques (${L.length})</h2><table><tr><th>Réf.</th><th>Objet</th><th>Matériel</th><th>Catégorie</th><th>Statut</th></tr>${L.map(x => { const e = EQ.find(q => q.id == x.equipement_id); return `<tr data-a="sigo" data-i="${x.id}" style="cursor:pointer"><td><b>${E(x.ref.replace("EPS/OPS/SIG/", ""))}</b></td><td><b>${E(x.objet)}</b><div class="m">${E(x.zone) || ""} · par ${E(x.cree_nom)} · ${dmy(x.created_at)}</div></td><td>${e ? E(e.code) : "—"}</td><td>${E(x.categorie)}${x.assigne_role == "direction" ? '<div class="m">→ Direction</div>' : ""}</td><td><span class="bd ${SG_B[x.statut]}">${SG_ST[x.statut]}</span></td></tr>`; }).join("") || `<tr><td colspan="5" class="m">Aucun signalement technique.</td></tr>`}</table></div>`;
  }
  return head("Technique", full ? "Matériel, inspections, interventions et signalements" : "Disponibilité du matériel", tech ? `<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn w" data-a="eqint">+ Compte rendu</button><button class="btn" data-a="eqplan">+ Planifier</button><button class="btn" data-a="signew">+ Signalement / suggestion</button></div>` : `<button class="btn w" data-a="signew">+ Signalement technique</button>`)
    + `<div class="card row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap">${tab("mat", "Matériel")}${full ? tab("plan", "À faire (" + due.length + ")") + tab("int", "Interventions") + tab("sig", "Signalements") : ""}</div>` + body;
};

/* ---------- Help Desk / Signalements ---------- */
const SG_ST = { brouillon: "Brouillon", envoye: "Envoyé", repondu: "Réponse reçue", bdm_attribue: "BDM attribué", en_cours: "En cours", intervention_terminee: "Intervention terminée", verifie: "Vérifié", cloture: "Clôturé" };
const SG_B = { brouillon: "info", envoye: "warn", repondu: "warn", bdm_attribue: "info", en_cours: "info", intervention_terminee: "ok", verifie: "ok", cloture: "ok" };
const SG_EV = { constat: "Constat", envoi: "Envoi au Help Desk", reponse: "Réponse Help Desk", bdm: "Numéro BDM communiqué", intervention_annoncee: "Intervention annoncée", intervention_programmee: "Intervention programmée", intervention_commencee: "Intervention commencée", intervention_terminee: "Intervention terminée", verification: "Vérification EPS", relance: "Relance", commentaire: "Commentaire", cloture: "Clôture", reouverture: "Réouverture" };
const SG_CATL = [["Électricité", "Externe — Électricité"], ["Plomberie", "Externe — Plomberie"], ["Assainissement", "Externe — Assainissement"], ["Climatisation", "Externe — Climatisation"], ["Porte / menuiserie", "Externe — Porte / menuiserie"], ["Génie civil", "Externe — Génie civil"], ["Autre (externe)", "Externe — Autre"],
  ["Nettoyage", "Interne — Nettoyage"], ["Désinfection / hygiène", "Interne — Désinfection / hygiène"], ["Technique", "Interne — Technique (réparation, maintenance)"], ["Approvisionnement / matériel", "Interne — Approvisionnement / matériel"], ["Procédure", "Interne — Procédure"], ["Manque de procédure", "Interne — Manque de procédure"], ["Sécurité", "Interne — Sécurité"], ["EPI", "Interne — EPI"], ["RH / administratif", "Interne — RH / administratif"], ["Problème / anomalie", "Interne — Problème / anomalie"], ["Proposition / suggestion", "Interne — Proposition / suggestion"], ["Autre (interne)", "Interne — Autre"]];
const SG_CAT_OLD = ["Électricité", "Climatisation", "Plomberie", "Sanitaires", "Nettoyage / Déchets", "Équipement / Matériel", "Sûreté / Accès", "Infrastructure", "Technique", "Proposition / suggestion", "Procédure", "Manque de procédure", "Sécurité", "EPI", "Autre"];
const SG_CAT = SG_CATL.map(x => x[0]);
const SG_INT = SG_CATL.filter(x => /^Interne/.test(x[1])), SG_EXT = SG_CATL.filter(x => /^Externe/.test(x[1]));
let SGN = { d: "", vols: [] };
/* vols en cours ou proches (programme + radar) : arrivées de −30 min à +90 min, départs de −15 min à +120 min */
async function sgVols() { const n = Date.now(), { data } = await sb.from("vols").select("id,numero,sens,compagnie,provenance_destination,heure_prevue,heure_estimee,heure_reelle,statut,phase").gte("heure_prevue", new Date(n - 4 * H).toISOString()).lte("heure_prevue", new Date(n + 3 * H).toISOString()).order("heure_prevue");
  return (data || []).filter(v => { const t = Date.parse(v.heure_estimee || v.heure_prevue) - n; if (/annul/i.test(v.statut || "") || v.phase == "parti") return false; return v.sens == "A" ? t > -30 * 60000 && t < 90 * 60000 : t > -15 * 60000 && t < 120 * 60000; }).slice(0, 8); }
/* vol à l'arrivée dans l'heure (ou arrivé il y a moins de 30 min) : priorité haute */
const sgVolProche = () => (SGN.vols || []).some(v => { const m = (Date.parse(v.heure_estimee || v.heure_prevue) - Date.now()) / 60000; return v.sens == "A" && m <= 60 && m > -30; });
const sgVolTxt = v => { const t = Date.parse(v.heure_estimee || v.heure_prevue), m = Math.round((t - Date.now()) / 60000); return `${v.sens == "A" ? "Arrivée" : "Départ"} ${v.numero} ${v.sens == "A" ? "de" : "vers"} ${ap(v.provenance_destination)} ${v.sens == "A" ? "prévue" : "prévu"} à ${hm(new Date(t))} (${m >= 0 ? "dans " + m + " min" : "il y a " + -m + " min"})${v.phase == "live" ? ", en vol (radar)" : ""}`; };
function sgVolsCard() { const L = SGN.vols || [];
  return `<div class="card" style="margin:0;padding:10px;border-left:4px solid #2358A8"><b>✈️ ${L.length ? "Vols en cours ou proches" : "Aucun vol en cours ni dans l’heure et demie"}</b>${L.map(v => `<div class="m" style="margin-top:3px">${v.sens == "A" ? "🛬" : "🛫"} ${E(sgVolTxt(v))}</div>`).join("")}
${L.length ? `<label style="display:flex;gap:6px;align-items:center;margin-top:6px;font-weight:600"><input type="checkbox" id="sgvok" style="width:auto" ${SGN.volsOk ? "checked" : ""}> Je confirme ces vols (vérifiés sur Flightradar)</label><div class="row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap;margin-top:6px"><a class="btn" href="https://www.flightradar24.com/airport/nkc" target="_blank" rel="noopener">Ouvrir Flightradar ↗</a><button type="button" class="btn w" data-a="sgvrap">📣 Rappeler les vols aux chefs d’équipe</button></div>` : `<div class="m">D’après le programme et le radar. <a class="lk" href="https://www.flightradar24.com/airport/nkc" target="_blank" rel="noopener">Vérifier sur Flightradar ↗</a></div>`}</div>`; }
/* ===== Nouveau signalement en 2 étapes : 1. décrire (texte, enregistrement IA, photos) · 2. lieu et précisions (proposés par l'IA, non obligatoires) ===== */
let SGZ = null;
async function sgZones() { if (SGZ) return SGZ; const [a, b] = await Promise.all([sb.from("zones_globales").select("code,libelle").order("ordre"), sb.from("lieux").select("code,libelle,zones").order("ordre")]); SGZ = { g: a.data || [], l: b.data || [] }; return SGZ; }
/* zone et lieu précis détectés dans le texte (portes, niveaux, salles…) */
function sgDetect(txt) { const Z = SGZ || { g: [], l: [] }, t = ccNorm(txt); if (!t) return {};
  const pm = t.match(/PORTE\s*(\d{1,2})/), sc = l => { const L = ccNorm(l.libelle).split(" ").filter(w => w.length > 3 || /^\d+$/.test(w)); if (!L.length) return 0; return L.filter(w => t.includes(w)).length / L.length; };
  let best = null, bs = 0; Z.l.forEach(l => { let x = sc(l); if (pm && new RegExp("PORTE " + pm[1] + "\\b").test(ccNorm(l.libelle))) x += 1; if (x > bs) { bs = x; best = l; } });
  const lieu = bs >= 0.6 ? best : null; let zone = lieu ? lieu.zones[0] : "";
  if (!zone) { if (/ARRIVEE|ARRIVE\b|TAPIS|BAGAGES ARRIV/.test(t)) zone = "ARR"; else if (/MEZZANINE|2E ETAGE|DEUXIEME ETAGE/.test(t)) zone = "DEP_2"; else if (/1ER ETAGE|PREMIER ETAGE|EMBARQUEMENT/.test(t)) zone = "DEP_1"; else if (/DEPART|ENREGISTREMENT/.test(t)) zone = "DEP_RDC"; else if (/PARKING|DEVANTURE/.test(t)) zone = "DEVANT"; else if (/PISTE|PASSERELLE|PARKING AVION/.test(t)) zone = "PISTE"; }
  return { zone, lieu: lieu ? lieu.code : "" }; }
/* bouton de dictée « capsule » : micro + bande d'ondes (volume réel du micro) + chrono */
const MIC_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>', STOP_SVG = '<svg viewBox="0 0 24 24"><rect x="6.5" y="6.5" width="11" height="11" rx="2.5" fill="currentColor"/></svg>';
const micCap = (id, etq, at) => `<button type="button" class="mcap" ${id ? `id="${id}"` : ""} ${at || ""}><span class="mic">${MIC_SVG}</span><span class="wave">${"<i></i>".repeat(30)}</span><span class="side"><b>${etq || "Dicter"}</b><span>touchez pour parler</span></span></button>`;
function micEtat(b, s, etq) { if (!b) return; b.classList.toggle("on", s == 1); b.classList.toggle("wait", s == 2); b.disabled = s == 2;
  b.querySelector(".mic").innerHTML = s == 1 ? STOP_SVG : s == 2 ? '<span class="spin"></span>' : MIC_SVG;
  b.querySelector(".side").innerHTML = s == 1 ? "<b>0:00</b><span>touchez pour arrêter</span>" : s == 2 ? "<b>Transcription</b><span>en cours…</span>" : `<b>${etq || "Dicter"}</b><span>touchez pour parler</span>`; }
function micLive(b, stm) { const bars = [...b.querySelectorAll(".wave i")], h = bars.map(() => 4), t0 = Date.now(); let ac, an, buf, raf, last = 0;
  if (stm) try { ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume && ac.resume(); an = ac.createAnalyser(); an.fftSize = 512; ac.createMediaStreamSource(stm).connect(an); buf = new Uint8Array(an.fftSize); } catch (e) { an = null; }
  const tick = () => { raf = requestAnimationFrame(tick); const n = Date.now(); if (n - last < 70) return; last = n; let lv;
    if (an) { an.getByteTimeDomainData(buf); let q = 0; for (let i = 0; i < buf.length; i++) { const x = (buf[i] - 128) / 128; q += x * x; } lv = Math.min(1, Math.sqrt(q / buf.length) * 5); } else lv = .15 + Math.random() * .45;
    h.shift(); h.push(4 + lv * 28); bars.forEach((x, k) => x.style.height = h[k] + "px");
    const s = Math.floor((n - t0) / 1000), c = b.querySelector(".side b"); if (c && b.classList.contains("on")) c.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  tick(); return () => { cancelAnimationFrame(raf); try { ac && ac.close(); } catch (e) { } bars.forEach(x => x.style.height = ""); }; }
/* zones de texte des fenêtres : hauteur ajustée au contenu, le texte n'est jamais coupé */
const taFit = ta => { if (!ta || !ta.offsetParent || ta.closest(".mcmp")) return; ta.style.height = "auto"; ta.style.height = Math.min(Math.max(ta.scrollHeight + 2, 44), Math.round(innerHeight * .55)) + "px"; };
async function sgRec(btn, ta, st) {
  if (VREC && VREC.b === btn) { VREC.r.stop(); return; } if (VREC) return toast("Un enregistrement est déjà en cours");
  try { const stm = await navigator.mediaDevices.getUserMedia({ audio: true }), mt = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg"].find(x => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x)) || "", r = new MediaRecorder(stm, mt ? { mimeType: mt } : undefined), ch = [];
    VREC = { r, b: btn }; micEtat(btn, 1); const fin = micLive(btn, stm); st.textContent = "";
    r.ondataavailable = e => e.data.size && ch.push(e.data);
    r.onstop = async () => { fin(); stm.getTracks().forEach(x => x.stop()); VREC = null; const fini = () => micEtat(btn, 0, ta.value.trim() ? "Continuer la dictée" : "Dicter"); const bl = new Blob(ch, { type: r.mimeType || mt || "audio/webm" }); if (bl.size > 10e6) { fini(); return st.textContent = "Enregistrement trop long (3 min au maximum)"; }
      micEtat(btn, 2); st.textContent = ""; const b64 = await new Promise(ok => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(",")[1]); fr.readAsDataURL(bl); });
      try { const { data, error } = await sb.functions.invoke("ia-texte", { body: { mode: "transcrire", audio: b64, mime: bl.type, langue: "fr" } }); if (error) throw error; if (data.erreur) { fini(); st.textContent = "Transcription impossible : " + data.erreur; return; }
        const tx = String(data.texte || "").trim().replace(/^(sous-titr|merci d'avoir regard|subtitles by|thanks for watching).*$/i, "").replace(/.*amara\.org.*/i, "").trim(); if (!tx) { fini(); st.textContent = "Rien n’a été compris : réessayez plus près du téléphone"; return; }
        ta.value = (ta.value.trim() ? ta.value.trim() + "\n" : "") + tx; taFit(ta); fini(); st.textContent = "✓ Texte ajouté : relisez-le si besoin, puis « Suivant »"; } catch (x) { fini(); st.textContent = "Transcription impossible : " + (x.message || x); } };
    r.start(); } catch (x) { VREC = null; micEtat(btn, 0); st.textContent = "Micro inaccessible : autorisez le micro pour l’application"; } }
function sgPhotos() { const box = $("#sgph"); if (!box) return; box.innerHTML = SGN.ph.map((f, i) => `<span style="position:relative">${/^image/.test(f.type) ? `<img src="${f.u}" style="width:64px;height:64px;object-fit:cover;border-radius:8px;border:1px solid var(--b)">` : `<span class="bd info" style="display:inline-flex;height:64px;align-items:center">📄 ${E(f.name.slice(0, 14))}</span>`}<button type="button" data-k="${i}" style="position:absolute;top:-6px;right:-6px;border-radius:50%;border:0;background:#e11d48;color:#fff;width:22px;height:22px">×</button></span>`).join("");
  box.querySelectorAll("[data-k]").forEach(x => x.onclick = () => { SGN.ph.splice(+x.dataset.k, 1); sgPhotos(); }); }
function sgEtape1(zone) { SGN.zone = !!zone;
  const rec = window.MediaRecorder && navigator.mediaDevices;
  $("#mf").innerHTML = `<div class="row"><h2>${SGN.zone ? "📍 Nouveau signalement de zone" : SGN.canal == "helpdesk" ? "🎫 Nouvelle complainte Help Desk" : "📣 Nouveau signalement"}</h2><span class="bd info">1 / 2</span></div>
<div class="m">Décrivez le problème en parlant ou en écrivant : <b>quoi</b>, <b>où</b> (zone, porte, niveau, salle), ce qui a été fait et ce que vous demandez. Le lieu et les autres informations seront repérés automatiquement.</div>
${rec ? `${micCap("sgRec", "Dicter")}<div class="m" id="sgRs" style="min-height:18px"></div>` : ""}
<textarea id="svt" data-novx="1" rows="6" placeholder="Ex. : De l’eau coule de la climatisation sur l’escalier de l’arrivée, côté porte 9, 1er étage. Panneaux « sol glissant » posés. Merci d’envoyer la maintenance.">${E(SGN.t || "")}</textarea>
<div class="row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap;margin-top:6px"><label class="btn">📷 Photo<input type="file" id="sgcam" accept="image/*" capture="environment" hidden></label><label class="btn">⬆ Téléverser photos / documents<input type="file" id="sgfi" accept="image/*,application/pdf" multiple hidden></label></div><div id="sgph" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"></div>
${SGN.zone ? "" : sgVolsCard()}
<div class="row" style="justify-content:flex-end;gap:6px"><button type="button" class="btn" id="no">Annuler</button><button type="button" class="btn p" id="sgNx">Suivant →</button></div>`;
  $("#mf").onsubmit = e => e.preventDefault(); $("#md").classList.add("on");
  $("#no").onclick = () => { if (VREC) VREC.r.stop(); $("#md").classList.remove("on"); };
  if ($("#sgRec")) $("#sgRec").onclick = () => sgRec($("#sgRec"), $("#svt"), $("#sgRs"));
  const addF = e => { [...e.target.files].forEach(f => SGN.ph.push(Object.assign(f, { u: URL.createObjectURL(f) }))); e.target.value = ""; sgPhotos(); };
  $("#sgcam").onchange = addF; $("#sgfi").onchange = addF; sgPhotos();
  if ($("#sgvok")) $("#sgvok").onchange = e => { SGN.volsOk = e.target.checked; };
  $("#sgNx").onclick = async () => { const t = $("#svt").value.trim(); if (VREC) return toast("Arrêtez d’abord l’enregistrement"); if (!t) return toast("Décrivez d’abord le problème (enregistrement ou texte)"); SGN.t = t;
    const b = $("#sgNx"); b.disabled = true; b.textContent = "Analyse par l’IA…"; await sgZones().catch(() => {});
    const vt = (SGN.vols || []).map(sgVolTxt).join(" ; ") + (SGN.vols && SGN.vols.length ? (SGN.volsOk ? " (confirmé par le déclarant)" : " (non encore confirmé)") : "");
    let c = null; try { const { data, error } = await sb.functions.invoke("ia-texte", { body: { texte: t, mode: "signalement", maintenant: nowL(), categories: SG_CATL.map(x => x[0]), destinataire: SGN.zone ? "interne" : "", vols: SGN.zone ? "" : vt } }); if (!error && data && !data.erreur) c = data.champs; } catch (x) { }
    if (!c) toast("L’IA n’a pas pu analyser : complétez à la main");
    if (SGN.zone) ACT.zsform(c || {}); else sgEtape2(c || {}); }; }
/* lien direct avec un vol : n° du vol cité par le déclarant, ou zone du même côté (arrivée / départ) et vols confirmés */
const SG_COTE = { A: ["ARR", "PISTE", "SORTIE"], D: ["DEP_RDC", "DEP_1", "DEP_2", "ENTREE"] };
function sgVolLie(zone, txt) { const t = ccNorm(txt).replace(/\s/g, ""); return (SGN.vols || []).find(v => { const m = (Date.parse(v.heure_estimee || v.heure_prevue) - Date.now()) / 60000; if (!(m <= 60 && m > -30)) return false;
  if (t.includes(String(v.numero || "").replace(/\s/g, "").toUpperCase())) return true; return !!SGN.volsOk && (SG_COTE[v.sens] || []).includes(zone); }); }
/* phrases citant un vol sans lien établi : retirées (évite un message incohérent) */
const sgSansVol = (txt, lie) => String(txt || "").split(/(?<=[.;\n])\s*/).filter(p => !/\b(vol|flight|arriv[ée]e du|d[ée]part du)\b[^.]*\b[A-Z0-9]{2}\s?\d{2,4}\b|passagers attendus/i.test(p) || (lie && p.toUpperCase().replace(/\s/g, "").includes(String(lie.numero).replace(/\s/g, "").toUpperCase()))).join(" ").trim();
/* urgence en quelques mots : vol lié, conséquences ou priorité élevée */
function sgUrgence(c, zone) { const lie = sgVolLie(zone, [SGN.t, c.description, c.zone].join(" ")), co = sgSansVol(c.consequences, lie), pr = String(c.priorite || "");
  if (lie) return `Urgent : passagers attendus (${lie.sens == "A" ? "arrivée" : "départ"} ${lie.numero} à ${hm(new Date(lie.heure_estimee || lie.heure_prevue))})`;
  if (!co && !["haute", "urgente"].includes(pr)) return "";
  const t = (co.split(/[.;:,\n]/)[0] || "").replace(/^(risque de|risques? :?|cela (peut|pourrait) (entraîner|provoquer|causer))\s*/i, "").trim(); const k = t.length > 60 ? t.slice(0, 60).replace(/\s+\S*$/, "") + "…" : t;
  return k ? "Urgent : " + k.charAt(0).toLowerCase() + k.slice(1) : "Urgent"; }
function sgEtape2(c) {
  const g = k => String(c[k] || "").trim(), cat = SG_CAT.includes(g("categorie")) ? g("categorie") : "", Z = SGZ || { g: [], l: [] };
  const det = sgDetect([g("zone"), SGN.t].join(" ")); SGN.d = SGN.d || (cat && SG_EXT.some(x => x[0] == cat) ? "externe" : cat ? "interne" : "");
  const V = { ob: g("objet"), zl: g("zone"), de: g("description") || SGN.t, co: sgSansVol(g("consequences"), sgVolLie(det.zone, [SGN.t, g("description"), g("zone")].join(" "))), me: g("mesures"), iv: g("intervention"), cl: /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(g("constat")) ? g("constat").slice(0, 16) : nowL(), ca2: g("constat_par") || ME.nom, so: g("source"), pr: ["basse", "normale", "haute", "urgente"].includes(g("priorite")) ? g("priorite") : "normale" };
  const opt = (L, v) => L.map(([k, l]) => `<option value="${E(k)}" ${k == v ? "selected" : ""}>${E(l)}</option>`).join("");
  const lieuxDe = z => Z.l.filter(l => !z || l.zones.includes(z));
  $("#mf").innerHTML = `<div class="row"><h2>📣 Nouveau signalement</h2><span class="bd info">2 / 2</span></div>
<div class="m">Vérifiez ce que l’IA a repéré et complétez si vous le pouvez : <b>aucun champ n’est obligatoire</b>, sauf le problème. Tout est conservé dans la fiche du signalement.</div>
<div class="card" style="margin:6px 0;padding:10px"><b>📍 Lieu</b>${det.zone || det.lieu ? ' <span class="bd ok">repéré dans votre description</span>' : ' <span class="bd warn">à sélectionner</span>'}
<label>Zone</label><select id="s2z"><option value="">— Zone —</option>${opt(Z.g.map(x => [x.code, x.libelle]), det.zone)}</select>
<label>Lieu précis</label><select id="s2l"><option value="">— Lieu précis —</option>${opt(lieuxDe(det.zone).map(x => [x.code, x.libelle]), det.lieu)}</select>
<label>Précision (sous-zone : escalier, niveau, n° de salle…)</label><input id="s2p" value="${E(V.zl)}" placeholder="Ex. : escalier côté porte 9, palier du 1er étage"></div>
<div class="card" style="margin:6px 0;padding:10px"><b>🏷 Classement</b>
<div class="row" style="gap:6px;margin-top:6px"><button type="button" class="btn ${SGN.d == "interne" ? "p" : ""}" data-sd="interne" style="flex:1">🏢 Interne (EPS)</button><button type="button" class="btn ${SGN.d == "externe" ? "p" : ""}" data-sd="externe" style="flex:1">🎫 Help Desk</button></div>
<label>Catégorie</label><select id="s2c"><option value="">— Catégorie —</option>${opt(SG_CATL.map(x => [x[0], x[1]]), cat)}</select>
<div id="s2eqw" style="display:${cat == "Technique" ? "" : "none"}"><label>Équipement concerné</label><select id="s2eq"><option value="">—</option>${opt(EQC.map(e => [e.id, e.code + " — " + e.designation]), "")}</select></div>
<div id="s2prw" style="display:${SGN.d == "externe" ? "none" : ""}"><label>Urgence</label><select id="s2pr">${opt([["urgente", "Très haute — intervention sous 5 min"], ["haute", "Haute — sous 15 min"], ["normale", "Moyenne"], ["basse", "Basse"]], sgVolProche() && !["haute", "urgente"].includes(V.pr) ? "haute" : V.pr)}</select></div></div>
<label>Urgence en quelques mots (ajoutée au message Help Desk ; vide si non urgent)</label><textarea id="s2u" data-novx="1" rows="1" placeholder="Ex. : Urgent : passagers présents · Urgent : toilettes inutilisables">${E(sgUrgence(c, det.zone))}</textarea>
<label>Objet</label><textarea id="s2o" data-novx="1" rows="1" ${V.ob ? 'data-auto="1"' : ""} placeholder="Titre court (déduit de la description)">${E(V.ob)}</textarea>
<label>Problème constaté</label><textarea id="s2d" data-novx="1" data-objet="#s2o" data-doc="signalement" rows="4">${E(V.de)}</textarea>
${ASG.includes(ME.role) ? `<div class="card" style="margin:6px 0;padding:10px" id="s2asw"><b>👥 Assigner à</b><label>Équipe</label><select id="s2ae"><option value="">— Aucune —</option><option value="svc">Équipe en service (garde du jour)</option><optgroup label="Nettoyage">${["Équipe 1", "Équipe 2", "Équipe 3", "Équipe 4"].map(x => `<option value="${E(x)}">${E(equipeNomLong(x))}</option>`).join("")}</optgroup><optgroup label="Manutention bagages">${["Manutention 1", "Manutention 2", "Manutention 3"].map(x => `<option>${x}</option>`).join("")}</optgroup></select><label>Superviseurs / chefs d’équipe <span class="m" style="font-weight:500">(un ou plusieurs)</span></label><div class="asch" id="s2ach"></div><div class="aspk" id="s2apk" hidden><input type="search" id="s2aq" placeholder="Chercher un nom…"><div id="s2als"></div></div><div class="m" id="s2ares" style="margin-top:6px"></div></div>` : ""}
<details ${V.me || V.iv || V.co ? "open" : ""}><summary class="lk" style="padding:6px 0">Autres informations (facultatives)</summary>
<label>Actions immédiates EPS (balisage, panneaux, agent placé…)</label><textarea id="s2m" data-novx="1" rows="2">${E(V.me)}</textarea>
<label>Intervention demandée</label><textarea id="s2i" data-novx="1" rows="2">${E(V.iv)}</textarea>
<label>Conséquences / risques</label><textarea id="s2co" data-novx="1" rows="2">${E(V.co)}</textarea>
<label>Date et heure du constat</label><input id="s2cl" type="datetime-local" value="${E(V.cl)}">
<label>Constat fait par</label><input id="s2ca" value="${E(V.ca2)}"><label>Source de l’information</label><input id="s2so" value="${E(V.so)}">
</details>
<div class="m">📎 ${SGN.ph.length} photo(s) / document(s) seront joints.</div>
${tstCase("s2t")}<div class="row" style="justify-content:flex-end;gap:6px"><button type="button" class="btn" id="s2b">← Retour</button><button type="button" class="btn p" id="s2ok">✓ Enregistrer le signalement</button></div>`;
  loadEQC().then(() => { const e = $("#s2eq"); if (e && e.options.length < 2) e.innerHTML = `<option value="">—</option>` + EQC.map(x => `<option value="${x.id}">${E(x.code + " — " + x.designation)}</option>`).join(""); }).catch(() => {});
  const urg = () => { const u = $("#s2u"); if (u && !u.dataset.m) u.value = sgUrgence(c, $("#s2z").value); }; $("#s2u").oninput = () => { $("#s2u").dataset.m = 1; };
  $("#s2z").onchange = () => { const z = $("#s2z").value; urg(); $("#s2l").innerHTML = `<option value="">— Lieu précis —</option>` + lieuxDe(z).map(x => `<option value="${E(x.code)}">${E(x.libelle)}</option>`).join(""); };
  $("#s2l").onchange = () => { const l = Z.l.find(x => x.code == $("#s2l").value); if (l && !$("#s2z").value) $("#s2z").value = l.zones[0]; };
  $("#mf").querySelectorAll("[data-sd]").forEach(b => b.onclick = () => { SGN.d = b.dataset.sd; SGN.canal = SGN.d == "externe" ? "helpdesk" : "interne"; $("#mf").querySelectorAll("[data-sd]").forEach(x => x.classList.toggle("p", x === b)); $("#s2prw").style.display = SGN.d == "externe" ? "none" : ""; });
  SGAS = { eq: "", p: SG_TECH.includes(cat) ? ["rt"] : [] }; if ($("#s2asw")) { sgAsDraw(); $("#s2ae").onchange = () => { SGAS.eq = $("#s2ae").value; sgAsDraw(); }; $("#s2aq").oninput = sgAsList; $("#s2ach").onclick = e => { const x = e.target.closest("[data-x]"); if (x) { SGAS.p = SGAS.p.filter(v => v != x.dataset.x); sgAsDraw(); } if (e.target.closest(".asadd")) { $("#s2apk").hidden = !$("#s2apk").hidden; sgAsDraw(); if (!$("#s2apk").hidden) $("#s2aq").focus(); } }; $("#s2als").onchange = e => { const v = e.target.dataset.v; if (!v) return; SGAS.p = e.target.checked ? [...SGAS.p, v] : SGAS.p.filter(x => x != v); sgAsDraw(1); }; }
  sgDest().then(() => { if ($("#s2asw")) sgAsDraw(); });
  $("#s2c").onchange = () => { const v = $("#s2c").value; if ($("#s2asw")) { if (SG_TECH.includes(v) && !SGAS.p.length) SGAS.p = ["rt"]; sgAsDraw(); } $("#s2eqw").style.display = v == "Technique" ? "" : "none"; if (v && !SGN.canal) { SGN.d = SG_EXT.some(x => x[0] == v) ? "externe" : "interne"; $("#mf").querySelectorAll("[data-sd]").forEach(x => x.classList.toggle("p", x.dataset.sd == SGN.d)); $("#s2prw").style.display = SGN.d == "externe" ? "none" : ""; } };
  $("#s2b").onclick = () => sgEtape1();
  $("#s2ok").onclick = async () => { const de = $("#s2d").value.trim(); if (!de) return toast("Décrivez le problème");
    const zg = Z.g.find(x => x.code == $("#s2z").value), li = Z.l.find(x => x.code == $("#s2l").value), pre = $("#s2p").value.trim(), zone = [zg && zg.libelle, li && li.libelle, pre].filter(Boolean).filter((x, i, a) => a.indexOf(x) == i).join(" — ");
    const ca = $("#s2c").value || (SGN.d == "externe" ? "Autre (externe)" : "Problème / anomalie"), dest = SGN.d || (SG_EXT.some(x => x[0] == ca) ? "externe" : "interne"), cl = $("#s2cl").value, eq = $("#s2eq") ? $("#s2eq").value : "";
    const pr = dest == "externe" ? (sgVolProche() ? "haute" : "normale") : $("#s2pr").value;
    const b = $("#s2ok"); b.disabled = true; b.textContent = "Enregistrement…";
    const { data, error } = await sb.from("signalements").insert({ ...(SGN && SGN.tache_id ? { tache_id: SGN.tache_id } : {}), canal: dest == "externe" ? "helpdesk" : "interne", test: !!($("#s2t") && $("#s2t").checked), objet: ($("#s2o").value.trim() || de.slice(0, 80)), zone: zone || null, categorie: ca, sous_categorie: null, priorite: pr, urgence: $("#s2u").value.trim() || null, description: de, consequences: $("#s2co").value.trim() || null, mesures: $("#s2m").value.trim() || null, intervention_demandee: $("#s2i").value.trim() || null, constat_le: cl ? fromL(cl) : null, constat_auteur: $("#s2ca").value.trim() || null, constat_source: $("#s2so").value.trim() || null, equipement_id: eq ? +eq : null,
      ...(ca == "Technique" ? { assigne_role: "responsable_technique" } : ME.role == "responsable_technique" ? { assigne_role: "direction" } : {}), ...(SG_EQ.includes(ca) ? { assigne_role: "equipe_service", equipe_garde: garde(shiftStart(cl ? new Date(fromL(cl)) : new Date())) } : {}), ...sgAsVal(cl) }).select("id,ref").single();
    if (error) { b.disabled = false; b.textContent = "✓ Enregistrer le signalement"; return toast("Refusé : " + error.message); }
    sb.from("signalements").select("id,domaine,objet,categorie,description").eq("id", data.id).then(r => domIA("signalements", r.data));
    if (SGN.ph.length) { SO = data.id; b.textContent = "Envoi des photos…"; try { await pjUpload(SGN.ph); } catch (x) { toast("Photos non envoyées : " + (x.message || x)); } }
    toast("Créé : " + data.ref); SGN = { d: "", vols: [], ph: [] }; await draw(); if (dest == "externe" && SG.find(x => x.id == data.id)) ACT.sigmsg({ dataset: { i: data.id } }); else sigF(data.id); }; }
/* informations manquantes ou trop vagues : questions de l’IA + contrôles de l’application */
function sgManques(v, finale) { const Q = [], add = (champ, question) => { if (!Q.some(x => x.champ == champ)) Q.push({ champ, question }); };
  (v.ap || []).forEach(x => x && x.champ && x.question && add(x.champ, x.question));
  const vague = z => !z || z.trim().length < 6 || (!/\d/.test(z) && /escalier|toilette|couloir|salle|hall|terminal|zone|parking|porte|arriv|d[ée]part/i.test(z) && !/porte\s*\d|niveau|étage|gate|tapis|comptoir|bureau|salle\s+\w+\s+\w+/i.test(z));
  if (vague(v.zo || "")) add("zone", v.zo ? `Lieu à préciser : « ${v.zo} » — quel côté, quelle porte, quel niveau ?` : "Où exactement ? (côté arrivée ou départ, porte, niveau, salle)");
  if (!(v.me || "").trim()) add("mesures", "Quelles actions immédiates EPS ont été prises ? (zone balisée, panneaux posés, agent placé, nettoyage provisoire…)");
  if (!(v.iv || "").trim()) add("intervention", v.dest == "externe" ? "Quelle intervention demandez-vous au Help Desk ?" : "Quelle suite ou intervention demandez-vous ?");
  if (!v.cl && !finale) add("constat", "À quelle heure le problème a-t-il été constaté ?");
  if (finale) return Q.filter(x => (x.champ == "zone" && vague(v.zo || "")) || (x.champ == "mesures" && !(v.me || "").trim()) || (x.champ == "intervention" && !(v.iv || "").trim()));
  return Q; }
function sgAlerte(v) { const f = $("#mf"); if (!f || !f.querySelector("[name=ob]")) return; const Q = sgManques(v), K = { zone: "zo", constat: "cl", mesures: "me", intervention: "iv", description: "de", consequences: "co", objet: "ob" }, LB = { zone: "Lieu", constat: "Heure du constat", mesures: "Actions immédiates EPS", intervention: "Intervention demandée", description: "Problème", consequences: "Conséquences", objet: "Objet" };
  const box = document.createElement("div"); box.innerHTML = `${Q.length ? `<div class="al" style="display:grid;gap:4px"><b>⚠️ Informations à préciser (${Q.length})</b>${Q.map(x => `<div>• <b>${E(LB[x.champ] || x.champ)}</b> : ${E(x.question)}</div>`).join("")}<div class="m">Complétez les champs entourés en rouge.</div></div>` : `<div class="m" style="color:#0b7f58;font-weight:700">✓ Toutes les informations essentielles sont présentes.</div>`}${(SGN.vols || []).length ? `<div class="m" style="margin-top:4px">✈️ ${SGN.volsOk ? "Vols confirmés" : "Vols proches (non confirmés)"} : ${SGN.vols.map(x => E(sgVolTxt(x))).join(" · ")}</div>` : ""}`;
  f.querySelector("h2").after(box);
  Q.forEach(x => { const el = f.querySelector(`[name=${K[x.champ]}]`); if (!el) return; el.style.outline = "2px solid #e11d48"; const h = document.createElement("div"); h.className = "m"; h.style.color = "#b91c1c"; h.textContent = "↳ " + x.question; el.after(h); el.addEventListener("input", () => { if (el.value.trim().length > 3) { el.style.outline = ""; h.remove(); } }, { once: false }); }); }
const SG_EQ = ["Procédure", "Manque de procédure", "Sécurité", "EPI"], ASG = ["direction", "responsable_ops", "coordinateur_ops", "superviseur_principal", "superviseur_nettoyage", "superviseur_bagages"];
/* « Assigner à » : technique → responsable technique, équipe opération, superviseurs principaux, approvisionnement ; sinon liste groupée par service */
const SG_TECH = ["Électricité", "Plomberie", "Assainissement", "Climatisation", "Porte / menuiserie", "Génie civil", "Technique", "Autre (externe)"];
let SGDEST = null;
async function sgDest() { if (!SGDEST) { const { data } = await sb.rpc("sig_destinataires"); SGDEST = data || []; } return SGDEST; }
function sgAssL(cat) { const D = SGDEST || [], tech = SG_TECH.includes(cat), rt = D.find(p => p.role == "responsable_technique"), ap = D.find(p => p.role == "approvisionnement"), OR = { responsable_ops: 0, direction: 1, coordinateur_ops: 2 };
  const ops = D.filter(p => p.role in OR).sort((x, y) => OR[x.role] - OR[y.role] || x.nom.localeCompare(y.nom)).map(p => ["u:" + p.id, p.nom + " — " + (p.role == "coordinateur_ops" && !/coord/i.test(p.poste || "") ? "Coordinateur des opérations" + (p.poste ? " (" + p.poste + ")" : "") : p.poste || RL[p.role] || p.role)]);
  const spL = D.filter(p => p.role == "superviseur_principal"), sp = spL.sort((x, y) => x.nom.localeCompare(y.nom)).map(p => ["u:" + p.id, p.nom]), spm = new Set(spL.map(p => p.matricule).filter(Boolean));
  const G = [["Services", [["rt", "🔧 Responsable technique" + (rt ? " — " + rt.nom : "")], ...(tech ? [] : [["ap", "Approvisionnement" + (ap ? " — " + ap.nom : "")], ["rh", "Assistante RH"], ["compta", "Responsable Comptabilité"]])]], ["Équipe opération", ops], ["Superviseurs principaux", sp]];
  if (tech) G.push(["Achats", [["ap", "Approvisionnement" + (ap ? " — " + ap.nom : "") + " (pièces, matériel)"]]]);
  else { const sup = a => /uperviseur/i.test(a.fonction || ""), enc = re => AG.filter(a => re.test(a.equipe || "") && /hef|uperviseur/i.test(a.fonction || "") && !spm.has(a.matricule)).sort((x, y) => sup(y) - sup(x) || x.nom.localeCompare(y.nom)).map(a => [a.matricule, a.nom + " — " + (sup(a) ? "superviseur" : "chef d’équipe") + " · " + a.equipe]);
    G.push(["Encadrement Nettoyage", enc(/^Équipe/)], ["Encadrement Manutention bagages", enc(/^Manut/)]); }
  return G.filter(g => g[1].length); }
const sgAssH = (cat, sel) => { sel = sel ?? (SG_TECH.includes(cat) ? "rt" : ""); return `<option value="">—</option>` + sgAssL(cat).map(([g, L]) => `<optgroup label="${E(g)}">${L.map(([v, l]) => `<option value="${E(v)}" ${v == sel ? "selected" : ""}>${E(l)}</option>`).join("")}</optgroup>`).join(""); };
const sgAssO = cat => [["", "—"]].concat(...sgAssL(cat).map(([g, L]) => L.map(([v, l]) => [v, g + " · " + l])));
const sgAssV = v => !v ? {} : v == "rt" ? { assigne_role: "responsable_technique" } : v == "ap" ? { assigne_role: "approvisionnement" } : v == "compta" ? { assigne_role: "responsable_comptabilite" } : v == "rh" ? { assigne_role: "assistante_rh" }
  : /^u:/.test(v) ? { assigne_role: "personne", assigne_uid: v.slice(2), assigne_nom: ((SGDEST || []).find(p => p.id == v.slice(2)) || {}).nom || null } : { assigne_matricule: v, assigne_role: "personne", assigne_nom: (AG.find(a => a.matricule == v) || {}).nom || null };
/* assignation multiple : une équipe et/ou plusieurs personnes (superviseurs, chefs d’équipe, équipe opération, services) */
let SGAS = { eq: "", p: [] };
const SGROLE = ["rt", "ap", "compta", "rh"];
const sgAsLab = v => { for (const [g, L] of sgAssL($("#s2c") ? $("#s2c").value : "")) { const o = L.find(x => x[0] == v); if (o) return [o[1].split(" — ")[0], o[1].split(" — ").slice(1).join(" — ")]; } const a = AG.find(x => x.matricule == v); return a ? [a.nom, a.equipe || ""] : [v, ""]; };
function sgAsList() { const q = N($("#s2aq") ? $("#s2aq").value : ""), box = $("#s2als"); if (!box) return;
  box.innerHTML = sgAssL($("#s2c").value).map(([g, L]) => { const M = L.filter(([, l]) => N(l).includes(q)); return M.length ? `<div class="g">${E(g)}</div>` + M.map(([v, l]) => `<label><input type="checkbox" data-v="${E(v)}" ${SGAS.p.includes(v) ? "checked" : ""}> <span>${E(l)}</span></label>`).join("") : ""; }).join("") || '<div class="m" style="padding:10px">Aucun nom.</div>'; }
function sgAsDraw(sansListe) { const ch = $("#s2ach"); if (!ch) return; const ouvert = !$("#s2apk").hidden;
  ch.innerHTML = SGAS.p.map(v => { const [n, d] = sgAsLab(v); return `<span class="asc">${E(n)}${d ? ` <small>${E(d)}</small>` : ""}<button type="button" data-x="${E(v)}" aria-label="Retirer">×</button></span>`; }).join("") + `<button type="button" class="asadd">${ouvert ? "✓ Fermer la liste" : "＋ Ajouter"}</button>`;
  if (!sansListe) sgAsList();
  const eq = SGAS.eq == "svc" ? "l’équipe en service" : SGAS.eq ? "tout l’encadrement de " + SGAS.eq : "", P = SGAS.p.map(v => sgAsLab(v)[0]);
  $("#s2ares").textContent = "Notifiés : " + ([eq, P.join(", ")].filter(Boolean).join(" + ") || "personne en particulier (signalement général)"); }
function sgAsVal(cl) { if (!$("#s2asw")) return {}; const R = SGAS.p.filter(v => SGROLE.includes(v)), Pv = SGAS.p.filter(v => !SGROLE.includes(v)), eq = SGAS.eq;
  const ppl = Pv.map(v => /^u:/.test(v) ? { u: v.slice(2), nom: ((SGDEST || []).find(p => p.id == v.slice(2)) || {}).nom || "" } : { m: v, nom: (AG.find(a => a.matricule == v) || {}).nom || v });
  if (!R.length && !ppl.length && !eq) return {};
  const o = R.length ? sgAssV(R[0]) : ppl.length ? sgAssV(Pv[0]) : eq == "svc" ? { assigne_role: "equipe_service", equipe_garde: garde(shiftStart(cl ? new Date(fromL(cl)) : new Date())) } : { assigne_role: "equipe" };
  o.assigne_equipe = eq && eq != "svc" ? eq : null; o.assignes = ppl;
  if (o.assigne_role == "personne" || o.assigne_role == "equipe") o.assigne_nom = [o.assigne_equipe, ppl.map(x => x.nom).join(", ")].filter(Boolean).join(" · ") || null;
  return o; }
const sgAsTxt = s => [s.assigne_equipe, ...(s.assignes || []).map(x => x.nom)].filter(Boolean).join(" · ");
const SG_PR = { basse: "#94a3b8", normale: "#0052cc", haute: "#f59e0b", urgente: "#e11d48" };
const SGM = ["direction", "responsable_ops", "coordinateur_ops", "superviseur_principal", "superviseur_nettoyage", "superviseur_bagages"];
let SG = [], SGE = {}, SQ = "", SGF = { st: "", bdm: "", rep: "" }, SO = 0;
const dt = d => { d = new Date(d); return dmy(d) + " " + hm(d); };
const nowL = () => new Date().toISOString().slice(0, 16);
const fromL = v => new Date(v + ":00Z").toISOString();
const BDM_MOD = ["superviseur_principal", "responsable_ops", "superviseur_nettoyage", "superviseur_bagages"];
function bdmOk(s) { if (!s || !s.bdm) return false; if (BDM_MOD.includes(ME.role)) return true; const e = (SGE[s.id] || []).filter(x => x.type == "bdm").sort((a, b) => new Date(a.created_at) - new Date(b.created_at))[0]; return (e ? e.auteur_id : s.cree_par) == UID; }
const evs = id => (SGE[id] || []).slice().sort((a, b) => new Date(a.quand) - new Date(b.quand));
const firstEv = (id, t) => evs(id).find(e => e.type == t);
function dur(a, b) { if (!a || !b) return "—"; let m = Math.round((new Date(b) - new Date(a)) / 6e4); if (m < 0) return "—"; const d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60); m = m % 60; return (d ? d + " j " : "") + (h ? h + " h " : "") + m + " min"; }
function sigLate(s) { if (s.statut == "cloture" || s.statut == "brouillon") return ""; const e = firstEv(s.id, "envoi"); if (!e) return ""; const age = Date.now() - new Date(e.quand); if (!firstEv(s.id, "reponse") && !firstEv(s.id, "bdm") && age > 24 * H) return "Sans réponse > 24 h"; if (age > 72 * H) return "Ouvert > 72 h"; return ""; }
const SG_NET = ["Nettoyage", "Désinfection / hygiène"], SG_FAIT = ["intervention_terminee", "verifie", "cloture"];
const sgCan = s => s.canal || (s.bdm ? "helpdesk" : "interne"), sgNet = s => SG_NET.includes(s.categorie);
const sgEtat = s => SG_FAIT.includes(s.statut) ? "fa" : s.attente_le ? "at" : s.statut == "en_cours" ? "ec" : "af";
const SG_ET = { af: ["À faire", "warn"], ec: ["En cours", "info"], at: ["En attente", "bad"], fa: ["Fait", "ok"] };
let SGC = "tout", SGHS = "", SGGRP = false;
const sgBase = s => (SGC == "tout" || sgCan(s) == (SGC == "hd" ? "helpdesk" : "interne")) && (SGC != "hd" || !SGHS || (SGHS == "net") == sgNet(s));
function sigFlt() { const q = N(SQ); return SG.filter(s => sgBase(s) && (!SGF.et || sgEtat(s) == SGF.et) && (!q || N([s.ref, s.objet, s.zone, s.categorie, s.sous_categorie, s.bdm, s.description].join(" ")).includes(q)) && (!SGF.st || s.statut == SGF.st) && (!SGF.bdm || (SGF.bdm == "m") == !s.bdm) && (!SGF.rep || (SGF.rep == "a") == !firstEv(s.id, "reponse"))); }
function sigList() { let L = sigFlt(); if (SGGRP) L = L.slice().sort((a, b) => String(a.categorie).localeCompare(String(b.categorie)) || new Date(b.created_at) - new Date(a.created_at));
  const row = s => { const late = sigLate(s), et = sgEtat(s), hd = sgCan(s) == "helpdesk"; return `<tr data-a="sigo" data-i="${s.id}" style="cursor:pointer"><td><b>${hd ? "🎫" : "🏢"} ${E(s.ref.replace("EPS/OPS/SIG/", ""))}</b></td><td>${s.constat_le ? dt(s.constat_le) : "—"}</td><td><span title="Priorité ${s.priorite}" style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${SG_PR[s.priorite]};margin-right:5px"></span><b>${E(s.objet)}</b>${tstB(s)}${(SPJ[s.id] || []).length ? ` <span class="m">📎${SPJ[s.id].length}</span>` : ""}${s.zone ? `<div class="m">${E(s.zone)}</div>` : ""}${late ? `<div><span class="bd bad">⏱ ${late}</span></div>` : ""}${et == "at" && s.attente_motif ? `<div class="m" style="color:#b91c1c">⏸ ${E(s.attente_motif)}</div>` : ""}</td><td>${E(s.categorie)}</td><td>${E(s.cree_nom || "")}</td><td>${s.bdm ? E(s.bdm) + (bdmOk(s) ? ` <button type="button" class="btn" title="Corriger le N° BDM" style="padding:2px 6px" data-a="sigbdmmod" data-i="${s.id}">✏️</button>` : "") : !hd || ["cloture", "brouillon"].includes(s.statut) ? '<span class="m">—</span>' : `<span class="bd bad">MANQUANT</span><div><button type="button" class="btn" style="margin-top:4px;padding:3px 8px" data-a="sigev" data-t="retour" data-k="bdm" data-i="${s.id}">Saisir le ticket</button></div>`}</td><td><span class="bd ${SG_ET[et][1]}">${SG_ET[et][0]}</span><div class="m">${SG_ST[s.statut]}</div></td></tr>`; };
  let last = null; const body = L.map(s => { const g = SGGRP && s.categorie != last ? `<tr><td colspan="7" style="background:var(--pl)"><b>${E(s.categorie || "Sans catégorie")}</b> <span class="m">(${L.filter(x => x.categorie == s.categorie).length})</span></td></tr>` : ""; last = s.categorie; return g + row(s); }).join("");
  $("#sl").innerHTML = `<div class="m"><b>${L.length}</b> élément(s)</div><div class="card sc"><table><tr><th>Réf.</th><th>Constat</th><th>Objet / Zone</th><th>Catégorie</th><th>Lancé par</th><th>BDM</th><th>État</th></tr>${body || `<tr><td colspan="7" class="m">Aucun élément.</td></tr>`}</table></div>`; lab($("#sl")); }
V.sig = async () => {
  const [a, b] = await Promise.all([sb.from("signalements").select("*").order("created_at", { ascending: false }).limit(500), sb.from("signalement_events").select("*").order("quand").limit(3000), pjLoadAll()]);
  if (a.error) throw a.error; SG = (a.data || []).filter(domOk); SGE = {}; (b.data || []).forEach(e => (SGE[e.signalement_id] = SGE[e.signalement_id] || []).push(e));
  const o = (k, l, opts) => `<select data-g="${k}"><option value="">${l}</option>${opts.map(([v, t]) => `<option value="${v}" ${SGF[k] == v ? "selected" : ""}>${t}</option>`).join("")}</select>`;
  const sbdm = SG.filter(s => !s.bdm && !["cloture", "brouillon"].includes(s.statut));
  const B = SG, nb = f => B.filter(f).length, cB = SG.filter(sgBase);
  const tile = (k, ic, l, n) => `<button type="button" class="btn ${SGC == k ? "p" : ""}" data-a="sgc" data-k="${k}" style="display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 4px"><span style="font-size:20px">${ic}</span><b>${l}</b><span style="font-size:12px;opacity:.8">${n}</span></button>`;
  const chip = (k, l) => `<button type="button" class="btn ${SGF.et == k ? "p" : ""}" data-a="sget" data-k="${k}" style="padding:6px 4px">${l} <b>${cB.filter(x => sgEtat(x) == k).length}</b></button>`;
  const sbdmH = sbdm.filter(x => sgCan(x) == "helpdesk");
  return head("Signalements", "Help Desk (complaintes BDM) et signalements internes EPS")
    + `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">${tile("tout", "📋", "Tout", B.length)}${tile("hd", "🎫", "Help Desk", nb(x => sgCan(x) == "helpdesk"))}${tile("int", "🏢", "EPS (interne)", nb(x => sgCan(x) == "interne"))}</div>`
    + `<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"><button class="btn p" data-a="signew" data-c="helpdesk">➕ Complainte</button>${TMG.includes(ME.role) ? `<button class="btn p" data-a="tnew">➕ Tâche / mission</button>` : `<button class="btn p" data-a="signew" data-c="interne">➕ Signalement interne</button>`}</div>`
    + `${!(ACC[ME.role] || []).includes("mag") && ["chef_nettoyage", "chef_bagages"].includes(ME.role) ? `<button class="btn" data-a="bnew">📦 Demander un approvisionnement</button>` : ""}`
    + (SGC == "hd" ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"><button type="button" class="btn ${SGHS == "net" ? "p" : ""}" data-a="sghs" data-k="net">🧹 Nettoyage ${nb(x => sgCan(x) == "helpdesk" && sgNet(x))}</button><button type="button" class="btn ${SGHS == "aut" ? "p" : ""}" data-a="sghs" data-k="aut">🛠 Autres ${nb(x => sgCan(x) == "helpdesk" && !sgNet(x))}</button></div>` : "")
    + `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px">${chip("af", "À faire")}${chip("ec", "En cours")}${chip("at", "En attente")}${chip("fa", "Fait")}</div>`
    + (sbdmH.length && SGC != "int" ? `<div class="card row" style="background:#fdecea;border-color:#f5b7b1"><b style="color:#7f1d1d">⚠ ${sbdmH.length} complainte(s) Help Desk sans N° BDM</b><button class="btn" data-a="sgbdm">Afficher</button></div>` : "")
    + `<div class="card" style="display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr))"><input id="sq" placeholder="Rechercher (réf., BDM, objet, zone…)" value="${E(SQ)}">${o("st", "Statut détaillé : tous", Object.entries(SG_ST))}${o("bdm", "BDM : tous", [["m", "BDM manquant"], ["p", "BDM renseigné"]])}${o("rep", "Réponse : toutes", [["a", "Réponse absente"], ["r", "Réponse reçue"]])}</div><div id="sl"></div><div class="m">● priorité : gris basse · bleu normale · orange haute · rouge urgente. 🎫 Help Desk · 🏢 interne. Touchez une ligne pour ouvrir la fiche.</div>`
    + `<div class="card" style="display:grid;gap:6px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"><button class="btn" data-a="sghist">🗂 Historique des BDM</button><button class="btn ${SGGRP ? "p" : ""}" data-a="sggrp">🧩 Regrouper par catégorie</button>${(ACC[ME.role] || []).includes("ir") ? `<button class="btn" data-a="sgir">📄 Rapport d’incident</button>` : ""}</div>`;
};
function sigF(id) {
  const s = SG.find(x => x.id == id); if (!s) return; SO = id; const mg = SGM.includes(ME.role), E0 = evs(id), cl = s.statut == "cloture";
  const ce = firstEv(id, "constat"), tl = [...(s.constat_le && !ce ? [{ type: "constat", quand: s.constat_le, source: s.constat_source, auteur_nom: s.constat_auteur, contenu: "" }] : []), ...E0].sort((a, b) => new Date(a.quand) - new Date(b.quand));
  const t = n => firstEv(id, n)?.quand, env = t("envoi"), fin = t("intervention_terminee") || t("cloture");
  const row = (l, v) => v ? `<div class="m"><b>${l}</b> ${E(v)}</div>` : "";
  $("#mf").innerHTML = `<div class="row"><h2>${E(s.objet)}${tstB(s)}</h2><span class="bd ${SG_B[s.statut]}">${SG_ST[s.statut]}</span></div>
<div class="m">${E(s.ref)} · BDM : <b>${s.bdm ? E(s.bdm) : "—"}</b>${bdmOk(s) ? ` <button type="button" class="btn" style="padding:2px 8px" data-a="sigbdmmod" data-i="${s.id}">✏️ Modifier le BDM</button>` : ""} · ${E(s.categorie)}${s.sous_categorie ? " / " + E(s.sous_categorie) : ""} · ${E(s.zone) || "zone ?"} · priorité <b style="color:${SG_PR[s.priorite]}">${s.priorite}</b></div>
${s.assigne_role ? `<div class="m"><b>Responsable :</b> ${s.assigne_role == "equipe_service" ? "équipe en service (garde " + (s.equipe_garde || "?") + ") — superviseur et chef d’équipe" : s.assigne_role == "assistante_rh" ? "Assistante RH" : s.assigne_role == "responsable_comptabilite" ? "Responsable Comptabilité" : s.assigne_role == "responsable_technique" ? "Responsable Technique" : s.assigne_role == "approvisionnement" ? "Approvisionnement" : s.assigne_role == "direction" ? "Direction (proposition / signalement du Responsable Technique)" : sgAsTxt(s) ? "👥 " + E(sgAsTxt(s)) : E(s.assigne_nom || (AG.find(x => x.matricule == s.assigne_matricule) || {}).nom || s.assigne_matricule || "—")}</div>
<div class="m"><b>Justification :</b> ${s.justification ? E(JU(s.justification)) + " — " + E(s.justifie_par || "") : "aucune"} <button type="button" class="btn" data-a="sigjust" data-i="${s.id}">Justifier</button></div>` : ""}
${s.attente_le && !SG_FAIT.includes(s.statut) ? `<div class="al" style="margin:6px 0">⏸ <b>En attente</b> depuis ${dt(s.attente_le)}${s.attente_par ? " (" + E(s.attente_par) + ")" : ""} : ${E(s.attente_motif || "")}</div>` : ""}${row("Urgence :", s.urgence)}${row("Problème :", s.description)}${row("Conséquences :", s.consequences)}${row("Mesures conservatoires :", s.mesures)}${row("Intervention demandée :", s.intervention_demandee)}
<h2 style="margin-top:6px">Chronologie</h2>${tl.map(e => `<div class="li" style="align-items:flex-start"><div><b>${SG_EV[e.type]}</b>${e.type == "envoi" && !e.confirme_manuel ? "" : ""}<div class="m">${e.contenu ? E(e.contenu) + " · " : ""}${e.canal ? E(e.canal) + " · " : ""}${e.destinataire ? "à " + E(e.destinataire) + " · " : ""}${e.type == "envoi" ? "envoi déclaré manuellement · " : ""}${e.source ? "source : " + E(e.source) + " · " : ""}${E(e.auteur_nom) || ""}</div></div><div class="m" style="white-space:nowrap">${dt(e.quand)}</div></div>`).join("") || '<div class="m">Aucun événement.</div>'}
<div id="bdmh"></div>
<h2 style="margin-top:6px">Délais</h2><div class="m">Constat → envoi : <b>${dur(s.constat_le, env)}</b><br>Envoi → 1re réponse : <b>${dur(env, t("reponse"))}</b><br>Envoi → BDM : <b>${dur(env, t("bdm"))}</b><br>Envoi → début d’intervention : <b>${dur(env, t("intervention_commencee"))}</b><br>Envoi → résolution : <b>${dur(env, t("intervention_terminee"))}</b><br>Constat → clôture : <b>${dur(s.constat_le, t("cloture"))}</b><br><i>Un délai n’est calculé que si les deux heures sont renseignées.</i></div>
${pjBlock(id)}
<div class="row" style="justify-content:flex-start;gap:6px;margin-top:6px">${!cl ? `<button type="button" class="btn p" data-a="sgmaj" data-i="${id}">Mettre à jour</button>` : ""}<button type="button" class="btn" style="color:var(--red)" data-a="sgpb" data-i="${id}">⚠️ J’ai un problème</button>${sgCan(s) == "helpdesk" ? `<button type="button" class="btn" data-a="sigmsg" data-i="${id}">📲 Message WhatsApp</button>` : ""}${(ACC[ME.role] || []).includes("ir") && sgCan(s) == "helpdesk" ? `<button type="button" class="btn" data-a="irsigde" data-i="${id}">📄 Rapport d’incident</button>` : ""}${admB("sig", s)}<button type="button" class="btn" data-a="sigev" data-i="${id}" data-t="retour">+ Retour Help Desk</button><button type="button" class="btn" data-a="sigev" data-i="${id}" data-t="commentaire">+ Commentaire</button>${ME.role == "responsable_technique" ? `<button type="button" class="btn w" data-a="sigtech" data-i="${id}" data-t="intervention_commencee">Intervention commencée</button><button type="button" class="btn p" data-a="sigtech" data-i="${id}" data-t="intervention_terminee">Intervention terminée</button>` : ""}<button type="button" class="btn" data-a="sigev" data-i="${id}" data-t="relance">+ Relance</button>${!s.constat_le ? `<button type="button" class="btn" data-a="sigev" data-i="${id}" data-t="constat">Renseigner le constat</button>` : ""}${mg && !cl ? `<button type="button" class="btn w" data-a="sigev" data-i="${id}" data-t="verification">Vérifier</button><button type="button" class="btn d" data-a="sigev" data-i="${id}" data-t="cloture">Clôturer</button>` : ""}${mg && cl ? `<button type="button" class="btn" data-a="sigev" data-i="${id}" data-t="reouverture">Rouvrir</button>` : ""}${mg ? `<button type="button" class="btn" data-a="sig2ir" data-i="${id}">Générer un Incident Report</button>` : ""}</div>
<div class="row" style="justify-content:flex-end"><button type="button" class="btn" id="no">Fermer</button></div>`;
  $("#no").onclick = () => $("#md").classList.remove("on"); $("#mf").onsubmit = e => e.preventDefault(); $("#md").classList.add("on"); pjDraw(id); bdmHist(id);
}
/* historique des corrections BDM : la base ne renvoie les lignes qu'à l'équipe opération et à l'auteur de la correction */
async function bdmHist(id) { const { data } = await sb.from("sig_bdm_corrections").select("*").eq("signalement_id", id).order("created_at"); const el = $("#bdmh"); if (!el || SO != id || !(data || []).length) return; el.innerHTML = `<h2 style="margin-top:6px">🔒 Historique des corrections du N° BDM</h2><div class="m" style="margin-bottom:4px">Visible uniquement par l’équipe opération et par l’auteur de la correction.</div>${data.map(c => `<div class="li" style="align-items:flex-start"><div><b>${E(c.ancien)} → ${E(c.nouveau)}</b><div class="m">Motif : ${E(c.motif)}</div><div class="m">${dt(c.created_at)} · ${E(c.par_nom || "")}</div></div></div>`).join("")}`; }
/* message Help Desk : uniquement localisation, problème, demande d'intervention et demande du n° de complainte (le reste reste dans la fiche) */
const sgMsgNet = s => sgNet(s) || /nettoy|d[ée]chet|propret|\bsale|ordure|poubelle|ramass|m[ée]nage|flaque|odeur|d[ée]sinfect/i.test([s.objet, s.description, s.intervention_demandee].join(" "));
function sigMsg(s) { return `${s.urgence ? "⚠️ " + s.urgence + "\n" : ""}📍 ${s.zone || "Lieu à préciser"}\n${String(s.description || s.objet || "").trim()}\n${sgMsgNet(s) ? "Merci de nous lancer une complainte pour effectuer l'intervention de nettoyage." : "Merci d'intervenir" + (s.intervention_demandee ? " (" + s.intervention_demandee.replace(/[.\s]+$/, "") + ")" : "") + "."}`; }
async function sgMsgIA(s, lg) { const st = $("#sgts"), ta = $("#sgt"); if (st) st.textContent = "✍️ Rédaction par l’IA…";
  try { const { data, error } = await sb.functions.invoke("msg-helpdesk", { body: { lieu: s.zone, constat: s.description || s.objet, urgence: s.urgence, categorie: s.categorie, intervention: s.intervention_demandee, langue: lg } }); if (error || !data || data.erreur || !data.message) throw 0;
    if ($("#sgt") === ta && ta) { ta.value = data.message; if (st) st.textContent = data.nettoyage ? "🧹 Nettoyage détecté : on demande au Help Desk de nous lancer une complainte." : "🛠 Intervention d’un autre service : « Merci d’intervenir »."; } }
  catch (x) { if (st) st.textContent = "IA indisponible : message standard proposé (modifiable)."; } }
async function sigEvent(id, type, quand, contenu, source, canal, dest, conf) { const { error } = await sb.rpc("sig_event", { p_id: id, p_type: type, p_quand: quand || new Date().toISOString(), p_contenu: contenu || null, p_source: source || null, p_canal: canal || null, p_dest: dest || null, p_confirme: !!conf }); toast(error ? "Refusé : " + error.message : "Enregistré"); await draw(); if (!error || SG.find(x => x.id == id)) sigF(id); }

/* ---------- Rapports d'incident ---------- */
const LG_AFRO = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGoAAABQCAMAAADGHhBuAAAAwFBMVEUbLC8TKFbRqFMYMWUaHBcjSHgvtdgQKEQrlamymlNda1AkVWdPRzCMajUkTlBMpKVEOiRnYTZGxN0ebYgex++jgjc4QzUjaoZamI3KlDdFu8mUekmDe0Slh07xwFoCEz47SzUsgphoXUVUiXqTp4LxwTnGwYAAAAD2qzgDCRQmQ4wJFzIXN3bxs0v0q0MXNG4bOoX1sTgJFCcTJ1QRJUskPIkQK2gaRIkPFhYyxOwEDSIJGTkkOnoEDBwSNWdPSSx35co/AAAAQHRSTlNWpe/QLeX+cuXcnJ9fmHPdVJD/p/+yYNK11/WnwLH/oYO7fKTW//sA/i78bez//tP4/lGskPvO+Sn/TIbuR7RqT/wpUQAABHlJREFUeNrtmYdu4zgQhqlmucVO2ZSt149mMykWWXZc3v+tdoZygDscsE4CybgFzACRpUj89P8z4owVQs82yAV1QV1QF9TPjspvpv2j8oY20/vqr/veUdfpMl0qVS0+9o3K02oBQy2Wy/sc9qfjQ9MPKk+XiziWMNIDpSP1Lb26GqXTzlGfjyRAwa/q4/2iWlRKqY/XXaOIWlRVpRDTMqsKWQt11bmBX1X1bxTCMHhL0jEqj6Li3K2DuFULBUkyyrtFXbWk6kVQFAcgBN50i0rVP/VEVrvzpmiR1/kHD1ScvQUoHG0uqjTvEnUdOQoRmHpqdDgcbkZRqlq+XtZrUL8fUSgKvbvODw95cxh9i9KWVx2ixuqY3iqmuzqQ8dPTrGluUoU3oEaku1ihV1WbeSgvPTz8MZ/PZ3n+JVUqHY0eusvAKa7oR9Yyssj40+B2SCj5ckOguOTdrRZTsGqh2sRTKGRMJuv1+lNBaEMmk+F81uHK/jVNP08JuT4cxmma/v0nobPBGn6Gw8Hg9vZ23vTQWzTk1/F4TEhDhusPH0DaejD4bZb30Fs05Gk+LB4fQQyCBsO7Wd5Xx0QAEq0Dzh3Je23OJrfoGWDiHiOTsjcUyBrelU00c/9YFAXrr+XMCSlLkkz2+2K1Kl4t6l3drS2T/QqG3nvB+m2kmdda7/elZZQ1PmF99uy2JIix5b7QnNtevx40VnivObrIe1XFiN9LHkLQ2lvWa6yEliuzzSAnGLOk37RIIPU2u43wsvD9qqKsLBMHCcG56/tbo8944NxwHrK+UbUJmH0c0q9vVPQOYW+I1DtRLkSWefXT+36UkEgKfNs/itYrA5q2z2d4b+EDksQ5XpEwt906Rs/zNmbD6E/24oexc6F2UmbiPChIr6DfWsHYu1A1rAVyE2d4hgECjxs8IlzS9i67xCfO2WP94jLZ4UEhoLrgaXGwEygbAjyfcR21EkZNGW4k1ouNlsYYWQNBhLg6iegCPGUBlg7mdA3D001dS6k1OYFypraa1xFleCI2dGe0KDOYlWmjPTQVUjP6zMMvAuZDZnDPjnPNWM2T0kuwRDgJZ54wkKEiZ4xoVdlIBPAejsDUeFhkktDnsN2wPczveLDodYB7qeFaUI6ipbanYuVDSKg3xkWUqZ2gudFWyMzSpPUV7sRRwYMQcpWw4liKMyhecIL1EtcRgcpPoDKkeG4kQzkQF/AN4gMeUpipnRVne4kVK0J7sOYecLrWdVR+GmXhSugm/RYDvjErbL4ABUHC603dqpKeCc5r55AfMhazCa5wRmvp2zojTxmYtT0QI1jLrZExfFK3UWJoGNyH1BD4oDdt8YKssExkIWzAeFfWbTzbsP4ABc4XWwiE3G7BALs6oiQTsobnJYHcT2qJZlpe7I6tGufbooDQwQMIcr1ElURK8mOULQqcaAf5nGFyxzCwDBT6+LnUMpNoG91lL1UEKgqw4lom4E87l0HJtFlm372yt4swrAP2P4syHNy1e9H8+Llhl39UXFAX1AX1v0d9Bw1GCA8FWxzvAAAAAElFTkSuQmCC", LG_EPS = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARgAAAB1CAMAAACiTQ6OAAAAwFBMVEUQGSkcJ0kdIzQpTpYdMF8SKElGTGUIGg8kKTgrUGqbMD1hiqdLbJNhGxieM0E6jMcjPJo1VnFfHx9Zncw7ibkdQlzNMkEtW4JHUlxgOkx4NjmrRE1CX4EAAAAqRI4wRHVJlcoxOFIsOmwEBQgpPY1RibECAwMDAgLSLTYNFi4DAwQFBAYvNVEEBATLMjYDAwMOFzE7lc5UkrkZKEtaFxMJFQoLFikmK0s5QlYGCiYZKFCYLTtIjMUUGjEoLE9PeJM9SnxUAAAAQHRSTlNdnp/25Wf1JNaj3vvreuH//9KE/v51/qyr49D+swD+/v7x+Cz+/fTQ/lCvT9Zu/o5q//6tdCgy0fcwzdr/kOvtOH1qJQAAF0ZJREFUeNrtXQl7oki3BmTRjl8SJ73MchUBkWFriF5F/aL+/391z6mNooBE7Zn7TNJT3UkUS7RezvrWqUKb/ts6m3b9Wxzty2j0bYDt22hkac6/wGziL6PBOCRtNYcWrvDhePDNcpyfFhhndA5DDkoYvpA2pw0AuptYzk8IDEVlNb+7o9AAGKv5igHz8PDyeY6yM7B+MmC0yfkOIRmcJ5MRa5PBmGC1WoVz0cLzaPPTAOP8OgZUziO9Qxy2X0ZnIkQvD8/zZ/gJ7+7G1k8BTIAjt0dxv/3YWpPwKUSFenoCZECGPgQ0bwADsIxHb0qVU4IJQlV6fiYKNR47HxuY0fg8uXSIX85gfgEZgk0YTpyPC4xjj+3tFaeyzncoNs8PD+i/z9ZHBWZk/xpce7IJxn0PqE4vYGqcjwiMY/96y+k2ExoSQ2gTgu/+eMBY9q2XWw8xsAGpeZk/vWdL0w2M/uvtZ9yMQhryvYTz1XjzkYBxfjB8/QLIhJ/RDs9XZ+3jABMYP3qZ4/GKRjXPEPrpHwaYv+IaT9DOYEwDsmN9DGCct3CJ41jT4nj7ul0djanIYLQ3+hDAvBK77Eu9cn1PPxq7nVFllX6MXzM06J1oGDz6yERVrHue78N/Nys3XgVH1q7r7qqyNxBGZFBkVqu7Lx8VmDLzPO+klyBOQbw2fdc/wE92NPC4Z/ScmqYIiMw7zA+6vFIbFtv2jvvaDPnjMeBCfFdw9Lyd1+15rDuqTBDPvD8LrL2JSwwDHza66b5v6gffYwf3hmd7Wjcyq/lnEgY/DV7nLf6GkW3K9fqAbW0FfwUwRRsWYy8fqbzKqUx4YHhDrkQaKFSXsRmFgi3vNcDG6WT6anNd+lc66dH02/0OPZM3Fqi6O6MNz3WIfxSYRMkNXPfQwLskCGQZHZM35C+CadY7LsxoRb3253nYY4B1HMFg1t1cb1t/MAxU7Qdj9g7tcDQGBAksj4MB71dtfggY5enQ89bKgSH5M6RPU3uYsle22c7ruCyDFZqZZ0gpz93X9jSbLRazvuYeeT/T7ewHnrElqwZg7b6C8Q3AGI2nlm83HY7GHRCTGDy0E13Knd82wjFmlJ/BzDyEYWcU4OO3phd2sWhJjsvPvndJRyIzMj6P2OnQsC0+7erzjgtsg8XM1W8GRjs2tMZVBqoLEGpg0LyIAPBkH1pioT8Nnl5IQtkZ5xk+weVxgde4JRLuiV/m2F1QHDBW4P0GjwSYmS/7vINLsQOp8U1ovk906nEx88pbgRk2zYvX9LFGHbBIwEy3JNqjDs13vbYyAXX1gpFeeNehTPqCiYG32+1atjUTyhlz3TB9DDShmWatLn5t3kqfHTL5VS1Ncgig924EpoGLYdtV07zsaiWVgQE/deLfH4LhquWKQZle0GXDLG7789f04pvrtwJvisLClGfSDz6XrFqZPNrRlC/q2iUiNHPLm4AxZIOi2SetEbcNbalrExh4LeY2yPCyLnqGZJNdYd6aDU2/DJhZ8+wldT4z19/X/RBqxZ6YqIgLxRhdCow2dGQz6+1rW0v0SJYtXxHK4ckhMY+BILUyhDObcAo7wrw1tZDuhcCoQ7N8xXutGTBK0IraBJbJvwUYObot7RNeglhEcMdmaOup2qqfAghlNBrRHFvKRNPslw5uhgGzeAuYshsYrjnieMUs0bQN4GK2uAWYhiLxOJY749JuDrYFzNSvSi5flV22A+AHQAUMzaQHmNmtwFTUN7scCW56W98PBeYWYLbDjWx4jyJMQaUOvGHToexawOi2Lcbm2WoMPJhjMAMKdafdDAxVuawVOBOv5royMIM2MCUG2L51PTDDYadfxlSmnA7Vr9OSmD1EF8JpWd5QFRmSMD0/Pa8mPwhMS0e49eVugdmc1vmcoXm4IY4pJRuSenYzfLFb0bTqespTZh0qKRJUkoMNVIo8QTkEhL/ObcaXAdMyHroCDBhfGvPpfw3tIIuA6leMXYtUaAKTDu0hBnqi16YlUZMVAAM5U/g06gTGP94IzJq58VMjxcC49xT/BcDEkr3cqoowHBqed2yYDVnVj9nOCKhoiT5xjW0uorw5zSVvVKVZNzCmGuFVNjsCwfFaj38QmKHXHeGSGAAl4ejZE0lDzZOYg/J2gnrYHSUjtGl+gh3SidtwZd3mrruBacUxQmSoc3LNtfYDwGwla9sSGIOCdhzudhX/eJN8v7ICfmrY6kklX4zUYNQ4CWTmD4r5ZcAMFpygEs3zzLgFjGJ8NRr5QuS2b6alLKvGPGDmn8pbgTHs+ryVrTA6Q/H10iPhvrOsGrsnYPa8Km76ZSl9nQiHqdE+mDARLi/sAObxccFHwiQAk2NXQiZuAxOUFcNg0RAknYHFaAp4ALMb6/gWYKSwZL9TBObYtKNBaRwN0/aNMm2fTOqb23FTl0ZY+4oT2qtNO1caADKAyqDBx5iyr2K0AyTNh4OZcdGaUTx9X2v6SLdNabnm9USVVZNN07Wa6nROjlRVN/8siUz9PoOlkoAMAcZqS8zgcdCUGCYf6xYws5ngq+r+qm92Dj7jQQf12Vz/aqLKk4DZec1Ao7S7KHavG5jpsJLI4W0DGAeBIankoMv4LlAACL0kKMuGKpVuP//pd3AW8YEI1Uwm/K5JrhGYwN3VF9pW3nzadb0ry7rPdqx770UuGdOzjyldpRgZ7q5nnH+qW2MmTwBDiMpFbV2BzO2RhPLAFY5JDUwRXgVM7NYs9lblcnbGNcDspXhISFUwZPkSA+Zu0yEx6wsDvPY0QfaKWYVZU48gw9E/XgMMcJhOHcyrNEh8DTCyjuki3vOE9SXArPQOibkYmAWZdEJBQKlal2+Z1G18ZM4LTLt/2lwBTCZxoSozaXTTpL3A6J7kojimNGK0xOTb6PZcyTUtq6QNKlEuHaRlMlOzuHymAIDxJTQU3mWaDTvfZWa9RJtktvmXYPolgLnrAOZCibnKfspfmEU849PlwARubdVjb6+oxvE6iQncoH7I8a4yQcpgpWsjXbqWqHrLfMbrLFt3iBKdRIFQ73Jg5OmjlubY2nXATCXjLcJGpl8jDkx4Axl+ITB7YoE6xEo3KaHlBxcDs3ZrYktvAdP9rqx3hsY9ttksBjcrc4UJps3fBoxOY+a2id1Tr+26lwOT+Qurb8CBdy0wk9peZb6YcmCx75wB4/xtwLDTdYjM5GpgXAkYdVok7gFg0vv9JMjWvsNz4KB2Szglaf19EkNttN8KMvYDt8H0XQmMOokZ+31GvvebmRJP3QRG+38AxqLceIvPmh7dK7MCAGYhScxJ07Q01vISS1a1eO1bcCDOS400/ANHY8s3LXjQ0cqDR1+Iy1gAY9ALyIF5bgJzaYA36yTD1eGw7NEvO/w1VDzIieTrSqVtABjR27eRcNntPNZc2/d39VP2wDfHY9PfkSpOtbm26OsqwDgCmC+ytfyx6ZOWKtO80T3tFQaUAFNPLOVLaFgltVxG8LvAp0uAKlrmDJi9K8G4271KxkhRQa8q1ZHQ2haKT3nCO8yuAZjVF3W+HWQ/3u7bTRYFyh1Ub07lspxRlhmiYAs5VwoIEBEBZkmBicijpQxMHSfvLjS+/XGM5PB1W1xFBRirCcyC0wyuTG2SbKiK6+qOi4CZGvA+OoFyKONtEAT7UhRFmKYkMAEh6lOAIyXA4ENFYmr5VN2wdj0wmeQhxPwyGd6WqdJKBgZ5SLJNxMRVaqVo8xSJedt4QuHQgFKBDOiZqNlCXMD+bagmFWhkkmWCgoPA5E2JCQAYry/yDXbXApPpbeFhwGgsjmlUg2j+bNZbm4jXffNqtUMXjWhKJJ+ovJoNXBLIJkuqO0SVCvyL/5mNSWWJCVBkg76UYLe/Ehhpbi7rBgaW9jsyG+pyihJJ3xbf4otiLXj98bI6Ot3HapjHR4m+Q5ZK309rYKYpYoHqk6OQUGCmMjBTlLa4T3V6yta8XmCkyVk+s7L1fZl3aAID14LqEMFHUSUgPIVNqcjsin8R2b8x3cZZ4Dw+GwkDJg2IAaZPQZcKIjlFAxjIO+vMT5WQTL8OmO1ORAcbPv9WunT2DehwkhCszgrlwzn/5rwSmVuqq3NjpOLc4aUMTEVONeE8n7jADJhiGeURASMnRpfZmBSAWUZRwoGpo4jdsdfJvF4fI0iY+iEXnjUDZrR6IUu7wrNaiLDBtqW/G00Wra2xNspr9rqx9DVpuiVRWgX10ik65ygNIvTYUZTm+KCAX0mEjSaRrhRB6wqRU+6uA0ZyawbHCHwDrxInK7vC8XT6HhZZoMP0+wKXeBdfBYw0YyuKangZ6YAC8xL+z/sAhsSKwoHu1FmCTq22e4CJ5Rm3kpf2MGDOK7pI5856J8tyXFmXVLOq766RGMkkCQdnujT4cEIOzOadAONDfiYiGV2ZedzbXbrk9eRKUs30ZCg0icqjRVYCPr+8DxODwKwBGJFgb9W568y4XGLiGsWAPwQT5m6ZUyLA3NFdAP4jtf+9uqnvfOts/xH9fvnlF/zpafwcDgKDGf3iVK/TUgY7vByY7CSt36mX05i1iQHOgRVufrr/9PX79z///M7b1+9/QfsTm3zga+PFy87w/f6PXxCYvStn6bGt1HcMjWYViDH0TrDOQD9q7QlaSWCGPLpjwAS02Ox5xWaV7v/49PXPv6t9F4+u/4yvX7/e//E7qXbwgcGp+WO1dtXgpWd7rKDKhoZhrAGYDIuI9EblkEw5DLfC9NJqJ2uFKy2eRRTzy2+//f7pv3K75w8+kR/yr9lD7gy9P2EHpZEj9/fi6T09K32Gx+/vyav3ne2/9IXfficSQ3lXUaYbKBUxDpmP3gMoJ7GSlk6hbUB4vKouEJJ8Na8F2EL1z2nKTczLO1q3r/F6PrnucavQeNpW905G3GFMAg2qgMupWuFo8NpEU0xL361eyFZEofOOlhebpL4vFgXQijLh+uJj77xSntnVlgR3WqsaBFkUSt85qxXZo2k1eGN7uYu/efCjQy/SN4GxSAWJiGXKZuyCC2Rfn3AzdpMgqDsFp4xroVjvMAJgsGR+9XrYu4lUphJFL+rqmlyIX97TN2ieFckYzVCAcTxCSestX4uvVfbRUGvmVQo0zU6SmGW/7cX014LVMdyFJFNqZdZqWyrP86DjIP3M9HJgoreBTZQ1fpqojR0IGlGuLNxWJ6tdDdJi8PZ+HfTG/N0Osm5UDr88wRZEylwb+Xgtbx5QhxDg8BNZbdK8YH/7sGhCpgATFIh1kEeKKqbKZdE4yTaA6SivXvg35NyB0RX/toCJfd3LNgwXbmsOMxFSj7EwEYC5e+sCR107BwRdqpAWl+kSAlMEb2xIAJ9BqPFUXWSxxhW4s7p4T6OjKzlxtW2EeS1gsBIxPg0pLpWYuwZcXFYXjkHM08NcNVZaQr5LMM0NKhYJH3WS5PUIWnClDC14YyJGw0UoSVRg8nrAKT0xhVV+Z0BeVIHZ0HViYv33VMPFG2VdN6Q1ohsFmD0Bgy6HO/Gl0keyqIwi8e2Jbv2r7BkYIBj4s0TBzoXWpGSsSQcwQSAsAjGeCXljMZWUC0+a5E3ZqJULz1wI7YokOQ2aBpmLvUUXcde8lOGVugxGLK8aaAJjnaiQ7M2MPyQc7YyvtXPIAgvAZtThFwKkoBPuP4uA2cs8kcQgFUhKoyVTq40LLwlWHhVUTMiH5IHcg35uXp8v4MBIRkbEHhlZNCjtgGCcml46lZ42gIl9DsbWt09irYaLmnRkW3nh8ooXVWA08s2LBFlXDhGOJmBKRKWnISiB5Ksi9uYamVqH0mSZp6RzupTeFxR0GlKIIn0hjXhYlLSB2fokmHGl9TTK+i0JGRkYaXk2bNG0r2e9fF7Ao4XhMykxszpiFODlEZiAf+2CXm4kpQkugWw+Etm34usFdS4pZ7rpgzSqtSlBxYmmsrIlS2FkqFziVyhqxJXlxQbEMo+4iqGesVCWLm2HfMa+yqTtZIw6EjTqRasogIwXHIekLOaptYQ2ynFgeRLBHEaU5xEdFBws2IUsmEQIROCVoOCeNoGO0Cklb1wm+BeeFUv+HjiU0FkAMVyACT4sgLkTBkQEn4tXJimmsuw1Vuqb7uPjoCEzm2wYK9WtxyYw+5Oo5t2fdlo9S4qbTLAkw3oi1N38n7hRVRJcsIVB7MO05qC504qupNoGXW3LVenoi+06LN8TW8mYgwUCw9JSjGE+P63+iWk1S5eK4PVNL2JzvBgMZo2taraZZwTNvKjSpoeMOi4hLtqpfo9lDnDfk1nF11w/PDw/zFeTf5645Jduk8JXjLmmLiPRpIFL8FbeAVdXCwceAykh9G9NcBETDyPc3Bd2I31v2x5ram1Je2kP8lHHTXNbKX/tuZnGYfGkFSBVc5UizOR/JjSM9b63ezvQJSwLZT1YDDxmpm+EOSElOVhWoRlZY6s3jW9CwZTMOT+RDWzf366SKqNNCyjI+tPGXlzBEZfM6rqlnyDgGZtbFBvb/s0zpFR2M+TbIAlc5hDbwTL9HgMD7jR5J8DEZPewAdkTS10OWRqVdzrRPer09SE7GGXQLEwjG7fBwlXmqIMxWR8a9hjenFfrBKxgsMtvSLaSlLL8MHEHtWa3bVt7gL2xwHySVYreujWd2ne/oM0a956j1W9sLaMzQZ4XdlUf9+DCvAKN4tI87WDZahyWSQ65YB7dwHVGTXCX6W17bR6kqi+wshfNNG/XdQ2gzyccJqsV2TTxvHk1uApSmg90OM8obZFJRR9zCzF+0K2XaVBXx5AkVb1C6YW7s5q+KJ/EIi3zTYcSU2/2CPEh1ADyyHkwJ/z3qm+uOoiSBDfeo6NhshHIApDnzWOpQs0EU43Uh9G6saQPjvqFbkUMVCKvd9tazaRCQ5dD4+pTo7f2LTbAc5M97Ej44vrcMMGdu54+Q/L4yrRAjhkwZQ7yHDPoBPLjAktwA0gjkVmBJC9nmRPVoiQlrxeYECekC+2ADwp8TPJBYF3SOhtKQRwjll3ToC6Ft0dQWQXI5yiDKdYnpqSo6vX9fGOPZIGYOol9PCtd3eU0wHWYjQW89bqPzZguzF8NelWfcZMRY+7gSwJVAMCAQoAdBvYpCsDuAEARNw9JBOahAPYkR2Yih2w8J6xbwSk9+A8FhwSGgIobJIdIa0hShzihiuKlgKpExB4SV1QowLWWrj4LPfTlLR7Zzgu4GLqCyjZd12GGtq4urqtyTZZ+O2OyLn8V9ssLlRROmuUAA3xdWmk6xTpTsD1It0WcoEMfljNyZpnTweKbI6QR0KPhBQ+CJYQAMMSEDhFQg0FHy6YpRt4GuxRo3SOqnpheJ5Jaaa/ajcVM3llDLr91+bHFI6tGdyf1ynorhAWQg9d3C8ea9RQYqogyjSj9SYphDRD4SRIAZwDCDeIBQlA0HDe8DnxEAKwCwFDgKEGOwKoWSYqgABYoJktq26McyQv6GUGS5wUWgicJKt8yz/FvlAQJnK4oijRfRukFW2OXnt/cAqC5Tl7eCZSGPUdR6hCSW1GFrxINvDabEW2q7ZUozbTN6xesb8H7Fqq/bpyJqlXOP1Kk0wH7VbTd3avBjuFJqkIq/lVIBmJXiTq70sZ388HT0+fwjbwxuGzG7J+5mbplsk0bCS6T7qL/Ba4TF+8Y403dQIve49by1+wyrx1oyti9BgJ1CByW4GKcb4gJoBJOptMPfztEcMo2+Gt5CYSwM65/0uvAVsc5EkTm/d/f7s27/gWsmgpSIdOvd0oidJbZ2HNCw5tsIip3Z+tnuE+kVs8aWDrsZl9lXlaZJlToN1IgbQS3yAFnBLB8mU5/ijuLbow3b1C8HQ3IbXvhlrRn3fl5brm60TRd13pie8tCFVrhvVc/D0bOT3f3Ys227V+1WKZjHM36Bnd5xvvzrlCFRtp0+jPe79oBbOBWs2fRMGB5eiJ36g3HHwqV62+/tXEsfTQZE0zw/9me4E3SN9Ppv7eOl1alOR/zrvGk/R/r5/OWpVmWpwAAAABJRU5ErkJggg==";
const IRS = { brouillon: "Brouillon", en_preparation: "En préparation", attente_verification: "En attente de vérification", attente_approbation: "En attente d’approbation", approuve: "Approuvé", emis: "Émis", annule: "Annulé", archive: "Archivé" };
const IRB = { brouillon: "info", en_preparation: "info", attente_verification: "warn", attente_approbation: "warn", approuve: "ok", emis: "ok", annule: "bad", archive: "info" };
const IRSEC = [["sec_a", "A: Introduction", "Présentation de l’incident et de son contexte."], ["sec_b", "B: Technical Details", "Location, Time and Date, Detected By, Concerned Area, Findings (une ligne par rubrique : « - Location: … »)."], ["sec_c", "C: Breakdown / Incident History", "Historique chronologique des faits, observations, interventions."], ["sec_d", "D: Root Causes", "Causes probables et facteurs contributifs (« 1- Titre: explication »). Distinguer faits confirmés et hypothèses."], ["sec_e", "E: Risks & Potential Impact", "« Risque: conséquence » (une ligne par risque)."], ["sec_f", "F: Immediate Actions Taken", "Uniquement les mesures réellement prises."], ["sec_g", "G: Recommendations", "Une recommandation par ligne (« • … »)."]];
const IRA = ["direction", "responsable_ops"], IRV = ["direction", "responsable_ops", "coordinateur_ops", "superviseur_principal"];
const RLE = { direction: "EPS - Operations Director", responsable_ops: "EPS - Operations Manager", coordinateur_ops: "EPS - Operations Coordinator", superviseur_principal: "EPS – Principal Supervisor", superviseur_nettoyage: "EPS – Cleaning Supervisor", superviseur_bagages: "EPS – Ground Handling Supervisor" };
let IRL = [], IRQ = "", IRFS = "", IRP = [];
const fdm = d => d ? String(d).slice(8, 10) + "-" + String(d).slice(5, 7) + "-" + String(d).slice(0, 4) : "";
const irNum = r => r.numero || ("Brouillon #" + r.id);
const irEd = r => r.statut == "brouillon" || r.statut == "en_preparation";
function irList() { const q = N(IRQ), L = IRL.filter(r => (!q || N([r.numero, r.objet, r.sig?.ref, r.sig?.bdm, r.prepare_nom].join(" ")).includes(q)) && (!IRFS || r.statut == IRFS)); $("#irl").innerHTML = `<div class="m"><b>${L.length}</b> rapport(s)</div><div class="card sc"><table><tr><th>N° IR</th><th>Date</th><th>Objet</th><th>Priorité</th><th>Statut</th><th>Signalement / BDM</th></tr>${L.map(r => `<tr data-a="iro" data-i="${r.id}" style="cursor:pointer"><td><b>${E(irNum(r))}</b></td><td>${fdm(r.date_incident) || "—"}</td><td>${E(r.objet)}${tstB(r)}<div class="m">${E(r.prepare_nom)}</div></td><td><span class="bd ${r.priorite == "HIGH" ? "bad" : r.priorite == "MEDIUM" ? "warn" : "info"}">${r.priorite}</span></td><td><span class="bd ${IRB[r.statut]}">${IRS[r.statut]}</span></td><td>${r.sig ? E(r.sig.ref.replace("EPS/OPS/SIG/", "")) + (r.sig.bdm ? " · " + E(r.sig.bdm) : "") : "—"}</td></tr>`).join("") || `<tr><td colspan="6" class="m">Aucun rapport.</td></tr>`}</table></div>`; lab($("#irl")); }
V.ir = async () => {
  const { data, error } = await sb.from("incident_reports").select("id,numero,statut,objet,date_incident,priorite,prepare_nom,signalement_id,signalements(ref,bdm)").order("created_at", { ascending: false }).limit(500);
  if (error) throw error; IRL = (data || []).map(r => ({ ...r, sig: r.signalements }));
  return head("Rapports d’incident", "Registre des Incident Reports (modèle EPS / AFROPORT)", `<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn w" data-a="irnew">+ Nouveau rapport</button><button class="btn p" data-a="irsig">📋 Depuis des complaintes</button>${UID == SUPPR_UID ? `<button class="btn" data-a="irimport">📥 Importer les anciens rapports</button>` : ""}${IRA.includes(ME.role) ? `<button class="btn" data-a="irseq">Numérotation</button>` : ""}</div>`)
    + `<div class="card" style="display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"><input id="irq" placeholder="Rechercher (n°, objet, réf., BDM…)" value="${E(IRQ)}"><select data-h="1"><option value="">Statut : tous</option>${Object.entries(IRS).map(([k, v]) => `<option value="${k}" ${IRFS == k ? "selected" : ""}>${v}</option>`).join("")}</select></div><div id="irl"></div><div class="m">Le numéro officiel est attribué à l’approbation et ne change plus ensuite. Un numéro attribué n’est jamais réutilisé, même si le rapport est annulé.</div>`;
};
const boldL = (s, b) => String(s || "").split(/\n/).filter(x => x.trim()).map(x => { let h = E(x.trim()); if (b) h = h.replace(/^((?:\d+-\s*|[-•]\s*)?)([^:<]{2,70}?):(\s|$)/, (m, a, l, z) => a + "<b>" + l + "</b>:" + z); return "<p>" + h + "</p>"; }).join("");
function irDoc(r) {
  const draft = !["approuve", "emis", "archive"].includes(r.statut), ok = r.approuve_nom;
  const sec = (k, t, b) => `<tr><td class="sh">${t}</td></tr><tr><td class="sb">${boldL(r[k], b) || "&nbsp;"}</td></tr>`;
  const ph = (r.photos || []).map(u => `<img src="${u}">`).join("");
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${E(irNum(r))}</title><style>
@page{size:A4;margin:12mm}body{font:12px/1.4 Calibri,Arial,sans-serif;color:#000;max-width:780px;margin:0 auto;padding:10px;position:relative}
table{width:100%;border-collapse:collapse}td{border:1px solid #000;padding:4px 6px;vertical-align:top}
.hd td{text-align:center;vertical-align:middle;height:80px}.hd img{max-height:64px;max-width:100%}.hd .t1{color:#2f5597;font-style:italic;font-weight:700;font-size:17px}.hd .t2{font-weight:700;font-size:17px;margin-top:14px}
.sp{height:10px;border:0}.in td{border-color:#000}.in .bl{background:#c6d9f0}.in .l{width:14%}.in .l2{width:14%;font-weight:700}
.sh{background:#95b3d7;font-weight:700;padding:4px 6px}.sb{padding:4px 6px}.sb p{margin:0 0 6px}
.ph{display:flex;flex-wrap:wrap;gap:8px;padding:4px}.ph img{width:48%;max-height:300px;object-fit:cover}
.sg td{text-align:center}.sg .bh{background:#95b3d7;font-weight:700;font-style:italic;font-size:13px}.sg .lb{text-align:left;width:15%}.sg .tall{height:70px}
.wm{position:fixed;top:40%;left:14%;font-size:90px;color:#e11d4818;transform:rotate(-25deg);font-weight:800;pointer-events:none}.pb{position:fixed;top:6px;right:6px}@media print{.pb{display:none}}.nb{page-break-inside:avoid}
</style><style>
.epact{display:flex;align-items:stretch;gap:8px;margin:11px 0;flex-wrap:wrap}.epact.dual{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)}
.epact>*{flex:1;min-width:0}.epact .btn{width:100%;min-height:46px;margin:0;white-space:normal;padding:9px 7px;font-size:14px;line-height:1.32;justify-content:center}
.epact .epwait{color:#855400;background:#fff5df;border-color:#eacb93}.epact div>.row{flex-wrap:wrap}
.eps265>div{flex-wrap:wrap}.eps265>div>span.m{white-space:normal!important;overflow:visible!important;font-size:13px!important}.eps265>div>span:last-child{margin-left:auto}#epTypes .btn{justify-content:center;min-width:0;font-size:13px;padding:10px 5px}#epWhy[hidden]{display:none}
</style><style>
.epDialog{width:min(452px,calc(100vw - 20px));max-height:94dvh;overflow:auto;color:var(--t);background:var(--s);border:1px solid var(--b);border-radius:20px;padding:18px;box-shadow:0 14px 44px #071e4340}
.epDialog::backdrop{background:#0d224da3}.epDialog [hidden]{display:none!important}.epDialog .btn{white-space:normal}
.epDialog label{display:block;margin:10px 0 5px;font-size:13px;font-weight:680}.epDialog select,.epDialog textarea{width:100%;margin-top:5px;font-size:16px}
.epOpt{background:var(--s);color:var(--t);border:1px solid var(--b);font:inherit;text-align:left;display:flex;align-items:center;gap:10px;width:100%;border-radius:12px;cursor:pointer;padding:10px;margin:7px 0}
.epOpt>span{color:#864d00;background:#fff1cd;border-radius:9px;min-width:30px;line-height:32px;text-align:center;font-weight:bold}.epOpt[data-choix="blocage"]>span{color:#a22819;background:#fee7e3}.epOpt[data-choix="note"]>span{color:#2158a6;background:#e0edfe}
.epOpt[aria-pressed=true]{border-color:var(--p);background:var(--pl);box-shadow:inset 0 0 0 1px var(--p)}.epOpt small{display:block;color:var(--m);font-size:12px}.epOpt b{font-size:14px}
#epTarget{padding:10px 12px;border-radius:10px;background:var(--pl);font-size:13px}#epErr{color:var(--red);font-weight:bold}.ep266{position:sticky;bottom:-16px;background:var(--s);border-top:1px solid var(--b);box-shadow:0 -5px 10px #1537690b;z-index:4;padding:9px 0 16px;display:grid;gap:7px}.ep266 .btn,.epPair .btn{min-height:40px;white-space:normal;justify-content:center;line-height:1.3;padding:8px 10px}.ep266 .epWarn,.epHold{background:#fff4dc;color:#814403;border-color:#e6bf7a}.epHold.blocked{background:#fee6df;color:#90221c;border-color:#efbeb0}
.epPair{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);gap:8px}.epDist{padding:12px;margin:1px 0;display:grid;gap:7px;min-width:0}.epDist label{font-size:13px;display:block;margin:0}.epDist select,.epDist textarea{width:100%;min-width:0;margin:4px 0 0}.epItem{display:flex;align-items:center;gap:6px;min-width:0;border-top:1px solid var(--b);padding:8px 0}.epName{flex:1;min-width:0;overflow-wrap:anywhere}.epName select{padding:6px;font-size:14px;font-weight:650;text-overflow:ellipsis}.epName select[data-du]{font-size:13px;color:var(--m);font-weight:500}.epCount{display:flex;border:1px solid var(--b);border-radius:10px;overflow:hidden;align-items:center;flex-shrink:0}.epCount button,.epRemove{cursor:pointer;color:var(--p);font-size:18px;background:var(--pl);border:0;width:33px;height:39px;padding:0}.epRemove{background:none;color:var(--m);width:21px}.epCount input[type=number]{border:0;border-radius:0;padding:4px;width:48px;font-size:16px;font-weight:700;text-align:center;appearance:textfield}.epCount input::-webkit-inner-spin-button{-webkit-appearance:none}.ep266 .m:empty{display:none}.ep266 .m{font-size:12px}
@media(max-width:520px){.epItem{flex-wrap:wrap}.epName{flex-basis:100%}.epRemove{margin-left:auto;width:34px}.ep266{bottom:calc(-24px - env(safe-area-inset-bottom));padding-bottom:calc(10px + env(safe-area-inset-bottom))}.ep266 .btn{font-size:13px}.epDialog{padding:14px}#hw{font-size:clamp(12px,3.6vw,15px)}}
.nl b,.spl-o{letter-spacing:1px!important}.nl b{padding:0}.tkr.eps265{cursor:pointer}.tkr.eps265>div{flex-wrap:wrap}.tkr.eps265 .bd{white-space:normal}
@media print{.ep266,.epDialog{display:none!important}}
.epDist{grid-template-columns:minmax(0,1fr);max-width:100%}.epDist>*{min-width:0;max-width:100%}.epDist .vxb{flex-wrap:wrap}.epDist .vxb .btn{white-space:normal}.epDist select{text-overflow:ellipsis}.epDialog .row{flex-wrap:wrap}.epDialog .vxb button{white-space:normal}

</style></head><body>${draft ? '<div class="wm">DRAFT</div>' : ""}<button class="pb" onclick="print()">Print / PDF</button>
<table class="hd"><tr><td style="width:30%"><img src="${LG_AFRO}"></td><td><div class="t1">EPS Prestation Services</div><div class="t2">Incident Report</div></td><td style="width:30%"><img src="${LG_EPS}"></td></tr></table><div class="sp"></div>
<table class="in"><tr><td class="bl" style="font-weight:700;height:36px" colspan="1">IR No.:</td><td class="bl" colspan="3" style="font-weight:700">${E(r.numero || "(number assigned on approval)")}</td></tr>
<tr><td class="l">INC</td><td style="font-weight:700">${E(r.site)}</td><td class="l2">Date</td><td style="font-weight:700">${fdm(r.date_incident)}</td></tr>
<tr><td class="l">System</td><td style="font-weight:700">${E(r.systeme)}</td><td class="l2">Time</td><td style="font-weight:700">${E(r.heure_incident)}</td></tr>
<tr><td class="l">Subject</td><td colspan="3">${E(r.objet)}</td></tr>
<tr><td class="l">Priority</td><td colspan="3" style="font-weight:700;color:${r.priorite == "HIGH" ? "#e11d1d" : "#000"}">${E(r.priorite)}</td></tr></table><div class="sp"></div>
<table>${sec("sec_a", "A: Introduction:", 0)}${sec("sec_b", "B: Technical Details", 1)}${sec("sec_c", "C: Breakdown / Incident History", 0)}${sec("sec_d", "D: Root Causes", 1)}${sec("sec_e", "E: Risks & Potential Impact", 1)}${sec("sec_f", "F: Immediate Actions Taken", 0)}${sec("sec_g", "G: Recommendations", 0)}<tr><td class="sh">H: Photo</td></tr><tr><td><div class="ph">${ph || "&nbsp;"}</div></td></tr></table><div class="sp"></div>
<table class="sg nb"><tr><td class="bh" colspan="3">EPS Prestation Services</td></tr><tr><td class="lb"></td><td><b>Prepared By</b></td><td><b>Verified and Approved By</b></td></tr><tr><td class="lb tall">Signature</td><td></td><td></td></tr><tr><td class="lb">Name</td><td>${E(r.prepare_nom)}<br>${E(r.prepare_fonction)}</td><td>${ok ? E(r.approuve_nom) + "<br>" + E(r.approuve_fonction) : "&nbsp;"}</td></tr><tr><td class="lb">Date</td><td>${fdm(r.prepare_le || String(r.created_at).slice(0, 10))}</td><td>${ok ? fdm(String(r.approuve_le).slice(0, 10)) : "&nbsp;"}</td></tr>
<tr><td class="bh" colspan="3">AFROPORT-FM Department</td></tr><tr><td class="lb"></td><td><b>Verified by</b></td><td><b>Approved By</b></td></tr><tr><td class="lb tall">Signature</td><td></td><td></td></tr><tr><td class="lb">Name</td><td>&nbsp;</td><td></td></tr><tr><td class="lb">Date</td><td>&nbsp;</td><td></td></tr></table></body></html>`;
}
let DXP = null;
function dxLoad() { return DXP || (DXP = window.docx ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/docx@9.8.1/dist/index.umd.js"; s.onload = ok; s.onerror = () => { DXP = null; ko(new Error("Bibliothèque Word indisponible (connexion ?)")); }; document.head.appendChild(s); })); }
function dxImg(u) { return new Promise(ok => { const i = new Image(); i.onload = () => ok({ w: i.naturalWidth, h: i.naturalHeight }); i.onerror = () => ok({ w: 4, h: 3 }); i.src = u; }); }
const dxBin = u => { const b = atob(u.split(",")[1]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
async function irDocx(r) {
  await dxLoad(); const D = window.docx;
  const draft = !["approuve", "emis", "archive"].includes(r.statut), ok = r.approuve_nom;
  const F = "Calibri", SZ = 22, BL = "95B3D7", LB = "C6D9F0", W = 10466;
  const line = { style: D.BorderStyle.SINGLE, size: 4, color: "000000" }, bd = { top: line, bottom: line, left: line, right: line };
  const none = { style: D.BorderStyle.NONE, size: 0, color: "FFFFFF" };
  const tr = (t, o = {}) => new D.TextRun({ text: String(t ?? ""), font: F, size: o.size || SZ, bold: o.b, italics: o.i, color: o.c });
  const par = (kids, o = {}) => new D.Paragraph({ children: kids, alignment: o.al, spacing: { before: o.before || 0, after: o.after ?? 60 }, keepNext: o.keep });
  const cell = (kids, o = {}) => new D.TableCell({ children: kids.length ? kids : [par([])], borders: o.nob ? { top: none, bottom: none, left: none, right: none } : bd, width: { size: o.w || 1000, type: D.WidthType.DXA }, columnSpan: o.span, shading: o.fill ? { type: D.ShadingType.CLEAR, fill: o.fill, color: "auto" } : undefined, verticalAlign: o.va || D.VerticalAlign.TOP, margins: { top: 50, bottom: 50, left: 100, right: 100 } });
  const tbl = (rows, widths) => new D.Table({ rows, width: { size: widths.reduce((a, b) => a + b, 0), type: D.WidthType.DXA }, columnWidths: widths, layout: D.TableLayoutType.FIXED });
  const gap = () => par([], { after: 0, before: 0 });
  const txt = s => String(s ?? "").replace(/&nbsp;/g, " ");
  // lignes avec libellé en gras (sections B, D, E)
  const lines = (s, b) => String(s || "").split(/\n/).filter(x => x.trim()).map(x => {
    x = x.trim(); const m = b && x.match(/^((?:\d+-\s*|[-•]\s*)?)([^:]{2,70}?):(\s|$)(.*)$/);
    return m ? par([tr(m[1]), tr(m[2], { b: 1 }), tr(":" + (m[4] ? " " + m[4] : ""))], { after: 80 }) : par([tr(x)], { after: 80 });
  });
  const sec = (k, t, b) => [new D.TableRow({ cantSplit: true, children: [cell([par([tr(t, { b: 1 })], { after: 0, keep: 1 })], { w: W, fill: BL })] }),
  new D.TableRow({ children: [cell(lines(r[k], b), { w: W })] })];
  // en-tête
  const logo = (u, h) => par([new D.ImageRun({ type: "png", data: dxBin(u), transformation: h, altText: { title: "logo", description: "logo", name: "logo" } })], { al: D.AlignmentType.CENTER, after: 0 });
  const head = tbl([new D.TableRow({ height: { value: 1500, rule: D.HeightRule.ATLEAST }, children: [
    cell([logo(LG_AFRO, { width: 110, height: 80 })], { w: 3000, va: D.VerticalAlign.CENTER }),
    cell([par([tr("EPS Prestation Services", { b: 1, i: 1, size: 34, c: "2F5597" })], { al: D.AlignmentType.CENTER, after: 200 }), par([tr("Incident Report", { b: 1, size: 34 })], { al: D.AlignmentType.CENTER, after: 0 })], { w: 4466, va: D.VerticalAlign.CENTER }),
    cell([logo(LG_EPS, { width: 110, height: 80 })], { w: 3000, va: D.VerticalAlign.CENTER })] })], [3000, 4466, 3000]);
  const R = (a, b, c, d, o = {}) => new D.TableRow({ children: [cell([par([tr(a)], { after: 0 })], { w: 1500, fill: o.f1 }), cell([par([tr(b, { b: 1 })], { after: 0 })], { w: 3733, span: o.s }), ...(c === undefined ? [] : [cell([par([tr(c, { b: 1 })], { after: 0 })], { w: 1500 }), cell([par([tr(d, { b: 1 })], { after: 0 })], { w: 3733 })])] });
  const info = tbl([
    new D.TableRow({ height: { value: 560, rule: D.HeightRule.ATLEAST }, children: [cell([par([tr("IR No.:", { b: 1 })], { after: 0 })], { w: 2200, fill: LB, va: D.VerticalAlign.CENTER }), cell([par([tr(r.numero || "(number assigned on approval)", { b: 1 })], { after: 0 })], { w: 8266, span: 3, fill: LB, va: D.VerticalAlign.CENTER })] }),
    new D.TableRow({ children: [cell([par([tr("INC")], { after: 0 })], { w: 2200 }), cell([par([tr(r.site, { b: 1 })], { after: 0 })], { w: 3533 }), cell([par([tr("Date", { b: 1 })], { after: 0 })], { w: 1500 }), cell([par([tr(fdm(r.date_incident), { b: 1 })], { after: 0 })], { w: 3233 })] }),
    new D.TableRow({ children: [cell([par([tr("System")], { after: 0 })], { w: 2200 }), cell([par([tr(r.systeme, { b: 1 })], { after: 0 })], { w: 3533 }), cell([par([tr("Time", { b: 1 })], { after: 0 })], { w: 1500 }), cell([par([tr(r.heure_incident, { b: 1 })], { after: 0 })], { w: 3233 })] }),
    new D.TableRow({ children: [cell([par([tr("Subject")], { after: 0 })], { w: 2200 }), cell([par([tr(r.objet)], { after: 0 })], { w: 8266, span: 3 })] }),
    new D.TableRow({ children: [cell([par([tr("Priority")], { after: 0 })], { w: 2200 }), cell([par([tr(r.priorite, { b: 1, c: r.priorite == "HIGH" ? "E11D1D" : "000000" })], { after: 0 })], { w: 8266, span: 3 })] })
  ], [2200, 3533, 1500, 3233]);
  // photos : 2 par ligne, nombre illimité
  const photos = r.photos || [], prow = [];
  for (let i = 0; i < photos.length; i += 2) {
    const cs = [];
    for (let j = i; j < i + 2; j++) {
      if (j >= photos.length) { cs.push(cell([], { w: 5233, nob: 1 })); continue; }
      const d = await dxImg(photos[j]), k = Math.min(1, 330 / d.w, 300 / d.h), w = Math.round(d.w * k), h = Math.round(d.h * k);
      cs.push(cell([par([new D.ImageRun({ type: "jpg", data: dxBin(photos[j]), transformation: { width: w, height: h }, altText: { title: "photo " + (j + 1), description: "photo " + (j + 1), name: "photo" + (j + 1) } })], { al: D.AlignmentType.CENTER, after: 40 }), par([tr("Photo " + (j + 1), { size: 18, i: 1 })], { al: D.AlignmentType.CENTER, after: 0 })], { w: 5233, nob: 1 }));
    }
    prow.push(new D.TableRow({ cantSplit: true, children: cs }));
  }
  const phTbl = prow.length ? new D.Table({ rows: prow, width: { size: 10466, type: D.WidthType.DXA }, columnWidths: [5233, 5233], layout: D.TableLayoutType.FIXED, borders: { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none } }) : null;
  const body = tbl([...sec("sec_a", "A: Introduction:", 0), ...sec("sec_b", "B: Technical Details", 1), ...sec("sec_c", "C: Breakdown / Incident History", 0), ...sec("sec_d", "D: Root Causes", 1), ...sec("sec_e", "E: Risks & Potential Impact", 1), ...sec("sec_f", "F: Immediate Actions Taken", 0), ...sec("sec_g", "G: Recommendations", 0),
  new D.TableRow({ cantSplit: true, children: [cell([par([tr("H: Photo", { b: 1 })], { after: 0, keep: 1 })], { w: W, fill: BL })] }),
  ...(phTbl ? [] : [new D.TableRow({ children: [cell([], { w: W })] })])], [W]);
  // signatures
  const sw = [1500, 4483, 4483];
  const sr = (a, b, c, o = {}) => new D.TableRow({ cantSplit: true, height: o.h ? { value: o.h, rule: D.HeightRule.ATLEAST } : undefined, children: [cell([par([tr(a, { b: o.lb })], { after: 0 })], { w: 1500 }), cell(b, { w: 4483 }), cell(c, { w: 4483 })] });
  const C = (t, o = {}) => [par([tr(t, o)], { al: D.AlignmentType.CENTER, after: 0 })];
  const band = t => new D.TableRow({ cantSplit: true, children: [cell([par([tr(t, { b: 1, i: 1, size: 26 })], { al: D.AlignmentType.CENTER, after: 0, keep: 1 })], { w: 10466, span: 3, fill: BL })] });
  const sig = tbl([band("EPS Prestation Services"), sr("", C("Prepared By", { b: 1 }), C("Verified and Approved By", { b: 1 })), sr("Signature", [], [], { h: 1100 }),
  sr("Name", [...C(r.prepare_nom), ...C(r.prepare_fonction)], ok ? [...C(r.approuve_nom), ...C(r.approuve_fonction)] : []),
  sr("Date", C(fdm(r.prepare_le || String(r.created_at).slice(0, 10))), ok ? C(fdm(String(r.approuve_le).slice(0, 10))) : []),
  band("AFROPORT-FM Department"), sr("", C("Verified by", { b: 1 }), C("Approved By", { b: 1 })), sr("Signature", [], [], { h: 1100 }), sr("Name", [], []), sr("Date", [], [])], sw);
  const kids = [head, gap(), info, gap(), body, ...(phTbl ? [phTbl] : []), gap(), par([], { after: 120 }), sig];
  const doc = new D.Document({
    creator: "EPS OPERTAIONS", title: "Incident Report " + (r.numero || ""), styles: { default: { document: { run: { font: F, size: SZ } } } },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 700, bottom: 700, left: 720, right: 720 } } },
      headers: { default: new D.Header({ children: [par(draft ? [tr("DRAFT – not approved", { b: 1, c: "E11D48", size: 20 })] : [], { al: D.AlignmentType.RIGHT, after: 0 })] }) },
      footers: { default: new D.Footer({ children: [new D.Paragraph({ alignment: D.AlignmentType.CENTER, children: [tr((r.numero || "Draft") + " – Page ", { size: 16 }), new D.TextRun({ children: [D.PageNumber.CURRENT], font: F, size: 16 }), tr(" / ", { size: 16 }), new D.TextRun({ children: [D.PageNumber.TOTAL_PAGES], font: F, size: 16 })] })] }) },
      children: kids }]
  });
  return D.Packer.toBlob(doc);
}
async function irFull(id) { const { data, error } = await sb.from("incident_reports").select("*, signalements(ref,bdm)").eq("id", id).single(); if (error) { toast("Erreur : " + error.message); return null; } return data; }
const IRSTEP = [["Rédaction", ["brouillon", "en_preparation"]], ["Vérification", ["en_attente_verification"]], ["Approbation", ["en_attente_approbation"]], ["Approuvé", ["approuve"]], ["Émis", ["emis", "archive"]]];
function irStep(st) { if (st == "annule") return `<div class="m">Rapport annulé.</div>`; const c = IRSTEP.findIndex(x => x[1].includes(st)), ar = st == "archive" || st == "emis"; return `<div class="stp">${IRSTEP.map((x, i) => `<div class="s ${i < c || (ar && i == c) ? "dn" : i == c ? "cur" : ""}"><i>${i < c || (ar && i == c) ? "✓" : i + 1}</i>${x[0]}</div>`).join("")}</div>`; }
async function irOpen(id) {
  const r = await irFull(id); if (!r) return; const [v] = await Promise.all([sb.from("ir_versions").select("id,version,statut,par_nom,created_at").eq("ir_id", id).order("created_at", { ascending: false }).limit(10)]);
  const mg = IRV.includes(ME.role), ap = IRA.includes(ME.role), b = (a, l, c = "", x = "") => `<button type="button" class="btn ${c}" data-a="irst" data-w="${a}" data-i="${id}">${l}</button>`;
  $("#mf").innerHTML = `<div class="row"><h2>${E(irNum(r))}</h2><span class="bd ${IRB[r.statut]}">${IRS[r.statut]}</span></div>${irStep(r.statut)}
<div><b>${E(r.objet)}</b></div><div class="m">${fdm(r.date_incident) || "date ?"} ${E(r.heure_incident)} · priorité <b>${r.priorite}</b> · préparé par ${E(r.prepare_nom)}${r.signalements ? " · signalement " + E(r.signalements.ref) + (r.signalements.bdm ? " (BDM " + E(r.signalements.bdm) + ")" : "") : ""}</div>
${r.verifie_nom ? `<div class="m">Vérifié par ${E(r.verifie_nom)} le ${dt(r.verifie_le)}</div>` : ""}${r.approuve_nom ? `<div class="m">Approuvé par ${E(r.approuve_nom)} le ${dt(r.approuve_le)}</div>` : ""}${r.motif ? `<div class="m">Motif / retour : ${E(r.motif)}</div>` : ""}
<div class="m">Photos : ${(r.photos || []).length} · version ${r.version} · ${(v.data || []).length} état(s) conservé(s) dans l’historique</div>
<div class="row" style="justify-content:flex-start;gap:6px">${admB("ir", r)}${irEd(r) ? `<button type="button" class="btn p" data-a="iredit" data-i="${id}">Modifier</button>${b("soumettre", "Soumettre pour vérification", "w")}` : ""}${r.statut == "attente_verification" && mg ? b("verifier", "Vérifier", "w") + b("retour", "Renvoyer", "") : ""}${r.statut == "attente_approbation" && ap ? b("approuver", "Approuver (attribue le n°)", "w") + b("retour", "Renvoyer", "") : ""}${r.statut == "approuve" && mg ? b("emettre", "Marquer comme émis", "p") : ""}${(r.statut == "emis" || r.statut == "annule") && mg ? b("archiver", "Archiver") : ""}${ap && !["annule", "archive"].includes(r.statut) ? b("annuler", "Annuler", "d") : ""}</div>
<div class="row" style="justify-content:flex-start;gap:6px"><button type="button" class="btn" data-a="irdoc" data-i="${id}">Document / PDF</button><button type="button" class="btn" data-a="irword" data-i="${id}">Word (.doc)</button></div>
<div class="row" style="justify-content:flex-end"><button type="button" class="btn" id="no">Fermer</button></div>`;
  $("#no").onclick = () => $("#md").classList.remove("on"); $("#mf").onsubmit = e => e.preventDefault(); $("#md").classList.add("on");
}
async function irEdit(id) {
  const r = await irFull(id); if (!r) return; if (!irEd(r)) return toast("Ce rapport n’est plus modifiable"); IRP = (r.photos || []).slice();
  const f = (k, l, v, t = "text") => `<div><label>${l}</label><input name="${k}" type="${t}" value="${E(v || "")}"></div>`;
  $("#mf").innerHTML = `<h2>Rapport ${E(irNum(r))}</h2><div class="card" style="background:var(--pl);display:grid;gap:8px"><b>✨ Rédiger avec l’IA</b><div class="m">Dictez ou écrivez les faits dans votre langue (français, anglais, arabe…). L’IA rédige les sections A à G en anglais, dans le style du modèle EPS / AFROPORT. Vous relisez et corrigez avant d’enregistrer.</div><textarea id="irai" rows="5" placeholder="Ex. : Le 26 août vers 12h47, pendant la ronde, le superviseur principal a trouvé la porte VIP grande ouverte, sans personne, et les joints du bas des portes vitrées manquants…"></textarea><div class="row" style="justify-content:flex-start"><button type="button" class="btn p" data-a="irai">✨ Rédiger le rapport</button></div><div id="iraw" class="m"></div></div>${f("objet", "Subject", r.objet)}${f("site", "Site (INC)", r.site)}${f("systeme", "System", r.systeme)}${f("date_incident", "Date", r.date_incident, "date")}${f("heure_incident", "Time (ex. 14:00 LT)", r.heure_incident)}<div><label>Priority</label><select name="priorite">${["HIGH", "MEDIUM", "LOW"].map(x => `<option ${r.priorite == x ? "selected" : ""}>${x}</option>`).join("")}</select></div>
${IRSEC.map(([k, t, h]) => `<div><label>${t}</label><textarea name="${k}" rows="6">${E(r[k] || "")}</textarea><div class="m">${h}</div></div>`).join("")}
<div><label>H: Photo (réduites automatiquement, sans limite de nombre)</label><input id="irf" type="file" accept="image/*" multiple><div id="irth" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"></div></div>${f("prepare_nom", "Prepared by — nom", r.prepare_nom)}${f("prepare_fonction", "Prepared by — fonction", r.prepare_fonction)}
<div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-a="iropen" data-i="${id}">Annuler</button><button class="btn p">Enregistrer</button></div>`;
  irThumbs(); $("#md").classList.add("on");
  $("#mf").onsubmit = async e => { e.preventDefault(); const v = Object.fromEntries(new FormData($("#mf"))); delete v.undefined; const { error } = await sb.from("incident_reports").update({ objet: v.objet.trim(), site: v.site.trim(), systeme: v.systeme.trim(), date_incident: v.date_incident || null, heure_incident: v.heure_incident.trim() || null, priorite: v.priorite, sec_a: v.sec_a, sec_b: v.sec_b, sec_c: v.sec_c, sec_d: v.sec_d, sec_e: v.sec_e, sec_f: v.sec_f, sec_g: v.sec_g, photos: IRP, prepare_nom: v.prepare_nom.trim(), prepare_fonction: v.prepare_fonction.trim() }).eq("id", id); toast(error ? "Refusé : " + error.message : "Rapport enregistré"); if (!error) { if (NAV == "ir") await draw(); irOpen(id); } };
}
function irThumbs() { const t = $("#irth"); if (t) t.innerHTML = IRP.map((u, i) => `<div style="position:relative"><img src="${u}" style="width:84px;height:64px;object-fit:cover;border-radius:6px"><button type="button" class="btn d" data-a="irpx" data-i="${i}" style="position:absolute;top:2px;right:2px;padding:0 6px;min-height:0">×</button></div>`).join(""); }
function irShrink(file) { return new Promise((ok, ko) => { const im = new Image(), u = URL.createObjectURL(file); im.onload = () => { const k = Math.min(1, 1100 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL("image/jpeg", 0.72)); }; im.onerror = ko; im.src = u; }); }
function irFromSig(s) {
  const E0 = evs(s.id), c = s.constat_le, hhmm = d => p2(new Date(d).getUTCHours()) + ":" + p2(new Date(d).getUTCMinutes()), dd = d => fdm(new Date(d).toISOString().slice(0, 10)) + " " + hhmm(d) + " LT";
  const lines = [...(c && !firstEv(s.id, "constat") ? [{ quand: c, type: "constat", contenu: s.constat_auteur ? "by " + s.constat_auteur : "" }] : []), ...E0.filter(e => e.type != "relance" && e.type != "commentaire")].sort((a, b) => new Date(a.quand) - new Date(b.quand)).map(e => dd(e.quand) + " — " + SG_EV[e.type] + (e.contenu && e.type != "envoi" ? ": " + e.contenu : "")).join("\n");
  return { objet: s.objet, date_incident: c ? new Date(c).toISOString().slice(0, 10) : null, heure_incident: c ? hhmm(c) + " LT" : null, priorite: s.priorite == "urgente" || s.priorite == "haute" ? "HIGH" : s.priorite == "basse" ? "LOW" : "MEDIUM", signalement_id: s.id,
    sec_b: `- Location: ${s.zone || ""}\n- Time and Date: ${c ? dd(c) : ""}\n- Detected By: ${s.constat_auteur || ""}\n- Concerned Area: ${s.zone || ""}\n- EPS Ref: ${s.ref}${s.bdm ? " / BDM " + s.bdm : ""}\n- Findings: ${s.description || ""}`,
    sec_c: lines, sec_e: s.consequences || "", sec_f: s.mesures ? "1- " + s.mesures : "", sec_g: s.intervention_demandee ? "• " + s.intervention_demandee : "" };
}
/* rapport d'incident préparé par l'IA à partir d'une complainte principale et de complaintes liées (Breakdown history),
   avec suggestions automatiques : complaintes similaires et rapports précédents (registre + anciens rapports importés) */
const IR_STOP = new Set("avec dans pour sans sous plus moins très tres elle elles ils nous vous leur leurs cette ces sont être etre avoir fait faire été etre the and for with from that this have been were was are not but into near also des les une aux par sur est qui que pas mais dont entre comme tout tous toute toutes".split(" "));
const irMots = t => new Set(N(String(t || "")).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(/[^a-z0-9]+/).filter(w => w.length > 3 && !IR_STOP.has(w)).map(w => w.replace(/(es|s|x)$/, "")));
function irSim(A, B) { if (!A.size || !B.size) return 0; let n = 0; A.forEach(w => { if (B.has(w)) n++; }); return n / Math.sqrt(A.size * B.size); }
const irTxtSig = x => [x.objet, x.zone, x.categorie, x.description].join(" ");
async function irDepuisSig(pre) {
  const [{ data: L }, { data: R }, { data: A }] = await Promise.all([
    sb.from("signalements").select("id,ref,objet,zone,categorie,bdm,statut,constat_le,created_at,description,canal").gte("created_at", new Date(Date.now() - 400 * 864e5).toISOString()).order("created_at", { ascending: false }).limit(600),
    sb.from("incident_reports").select("id,numero,objet,date_incident,statut,sec_a,sec_c").neq("statut", "annule").order("created_at", { ascending: false }).limit(400),
    sb.from("ir_archives").select("id,numero,titre,date_rapport,nom_fichier,texte").eq("retire", false).limit(1000)]);
  const SL = (L || []).filter(x => sgCan(x) == "helpdesk"), MOT = {}; SL.forEach(x => MOT[x.id] = irMots(irTxtSig(x)));
  const PR = [...(R || []).map(r => ({ k: "r" + r.id, id: r.id, src: "registre", num: r.numero || "Brouillon #" + r.id, titre: r.objet, d: r.date_incident, m: irMots([r.objet, r.sec_a, r.sec_c].join(" ")) })),
    ...(A || []).map(a => ({ k: "a" + a.id, id: a.id, src: "archive", num: a.numero || a.nom_fichier, titre: a.titre || a.nom_fichier, d: a.date_rapport, m: irMots([a.titre, String(a.texte || "").slice(0, 6000)].join(" ")) }))];
  const sel = new Set(pre ? [+pre] : []), refs = new Set(); let main = pre ? +pre : null;
  mdOpen(`<div class="row"><h2>📄 Rapport d’incident</h2><button type="button" class="btn" id="no">✕</button></div><div class="m">Rapport destiné au service FM d’AFROPORT (Facility Management : maintenance, nettoyage, hygiène), rédigé en anglais. Seules les complaintes <b>Help Desk</b> (N° NKC-BDM-…) y figurent. 1. Cochez la ou les complaintes ; la complainte ★ principale donne la description du rapport, les autres figurent dans « Breakdown / Incident History ». 2. Vérifiez les suggestions. 3. Préparez le rapport.</div>
<div id="irsug"></div><input id="irsq" placeholder="Filtrer : réf., BDM, lieu, objet…" style="margin:6px 0"><div id="irsl" style="max-height:44vh;overflow:auto"></div>
<div class="row" style="justify-content:flex-end;gap:6px"><span class="m" id="irsn"></span><button type="button" class="btn p" id="irsgo" disabled>✨ Préparer le rapport</button></div>`);
  $("#no").onclick = mdClose;
  const sug = () => { const U = new Set(); sel.forEach(i => (MOT[i] || new Set()).forEach(w => U.add(w))); const zs = new Set([...sel].map(i => (SL.find(x => x.id == i) || {}).zone).filter(Boolean));
    if (!sel.size) { $("#irsug").innerHTML = ""; return; }
    const SC = SL.filter(x => !sel.has(x.id)).map(x => ({ x, s: irSim(U, MOT[x.id]) + (x.zone && zs.has(x.zone) ? 0.25 : 0) })).filter(o => o.s >= 0.3).sort((a, b) => b.s - a.s).slice(0, 6);
    const RP = PR.map(p => ({ p, s: irSim(U, p.m) })).filter(o => o.s >= 0.22).sort((a, b) => b.s - a.s).slice(0, 5);
    $("#irsug").innerHTML = (SC.length || RP.length) ? `<div class="card" style="background:#F3EEFF;border-color:#D9CCFB;padding:10px;margin:6px 0">${SC.length ? `<b>🤖 Complaintes similaires (${SC.length})</b>${SC.map(o => `<div class="li" style="padding:4px 0"><div><b>${E(o.x.objet)}</b><div class="m">${o.x.bdm ? E(o.x.bdm) + " · " : ""}${dt(o.x.constat_le || o.x.created_at)}${o.x.zone ? " · " + E(o.x.zone) : ""}</div></div><button type="button" class="btn" data-add="${o.x.id}">＋ Ajouter</button></div>`).join("")}${SC.length > 1 ? `<button type="button" class="btn" id="iradd">＋ Tout ajouter</button>` : ""}` : ""}
${RP.length ? `<b style="display:block;margin-top:6px">📚 Rapports précédents liés (${RP.length})</b>${RP.map(o => `<label class="li" style="padding:4px 0;gap:8px;align-items:flex-start"><input type="checkbox" data-ref="${o.p.k}" ${refs.has(o.p.k) ? "checked" : ""} style="width:auto;margin-top:4px"><div style="flex:1"><b>IR No.: ${E(o.p.num)}</b> — ${E(o.p.titre || "")}<div class="m">${o.p.d ? fd(o.p.d) + " · " : ""}${o.p.src == "archive" ? "ancien rapport importé" : "registre"} · <span class="lk" data-lire="${o.p.k}">lire</span></div></div></label>`).join("")}<div class="m">Cochés : cités comme antécédents dans le rapport.</div>` : ""}</div>` : `<div class="m" style="margin:6px 0">🤖 Aucune complainte ni aucun rapport similaire trouvé.</div>`;
    $("#irsug").querySelectorAll("[data-add]").forEach(b => b.onclick = () => { sel.add(+b.dataset.add); dr(); });
    if ($("#iradd")) $("#iradd").onclick = () => { SC.forEach(o => sel.add(o.x.id)); dr(); };
    $("#irsug").querySelectorAll("[data-ref]").forEach(c => c.onchange = () => { c.checked ? refs.add(c.dataset.ref) : refs.delete(c.dataset.ref); });
    $("#irsug").querySelectorAll("[data-lire]").forEach(l => l.onclick = e => { e.preventDefault(); irLire(l.dataset.lire); }); };
  const dr = () => { if (main && !sel.has(main)) main = null; if (!main && sel.size) main = [...sel][0];
    const q = N($("#irsq").value.trim()), V = SL.filter(x => sel.has(x.id) || !q || N([x.ref, x.bdm, x.zone, x.objet, x.categorie].join(" ")).includes(q)).sort((a, b) => (sel.has(b.id) - sel.has(a.id)));
    $("#irsl").innerHTML = V.map(x => `<div class="li" style="align-items:flex-start;gap:8px"><input type="checkbox" data-s="${x.id}" ${sel.has(x.id) ? "checked" : ""} style="width:auto;margin-top:4px"><div style="flex:1;min-width:0"><b>${E(x.objet)}</b>${main == x.id ? ' <span class="bd ok">★ principale</span>' : ""}<div class="m">${x.bdm ? `<b>${E(x.bdm)}</b>` : `<span class="bd bad">BDM manquant</span>`} · ${x.constat_le ? dt(x.constat_le) : dt(x.created_at)}${x.zone ? " · " + E(x.zone) : ""} · ${E(x.categorie || "")}</div></div>${sel.has(x.id) && main != x.id ? `<button type="button" class="btn" data-main="${x.id}" style="padding:2px 8px">★</button>` : ""}</div>`).join("") || '<div class="m">Aucune complainte.</div>';
    $("#irsl").querySelectorAll("[data-s]").forEach(c => c.onchange = () => { c.checked ? sel.add(+c.dataset.s) : sel.delete(+c.dataset.s); dr(); });
    $("#irsl").querySelectorAll("[data-main]").forEach(b => b.onclick = () => { main = +b.dataset.main; dr(); });
    $("#irsn").textContent = sel.size + " complainte(s)"; $("#irsgo").disabled = !sel.size; sug(); };
  $("#irsq").oninput = dr; dr();
  $("#irsgo").onclick = async () => { const nb = [...sel].filter(i => !(SL.find(x => x.id == i) || {}).bdm).length; if (nb && !confirm(`${nb} complainte(s) sans N° BDM : continuer quand même ?`)) return; const b = $("#irsgo"); b.disabled = true; b.textContent = "Préparation…";
    const ids = [main, ...[...sel].filter(i => i != main)], { data: S } = await sb.from("signalements").select("*").in("id", ids), { data: EV } = await sb.from("signalement_events").select("*").in("signalement_id", ids).order("quand");
    const one = x => [`Help Desk complaint ${x.bdm || "(BDM number pending)"}`, x.constat_le ? `Observed on ${dt(x.constat_le)}${x.constat_auteur ? " by " + x.constat_auteur : ""}` : "", `Location: ${x.zone || "to be confirmed"}`, `Category: ${x.categorie || ""}`, `Subject: ${x.objet}`, `Problem: ${x.description || ""}`, x.consequences ? `Consequences: ${x.consequences}` : "", x.mesures ? `Immediate actions by EPS: ${x.mesures}` : "", x.intervention_demandee ? `Intervention requested: ${x.intervention_demandee}` : "",
      ...(EV || []).filter(e => e.signalement_id == x.id && e.type != "constat").map(e => `- ${dt(e.quand)} ${SG_EV[e.type] || e.type}${e.contenu ? " : " + e.contenu : ""}`)].filter(Boolean).join("\n");
    const M = (S || []).find(x => x.id == main), O = ids.slice(1).map(i => (S || []).find(x => x.id == i)).filter(Boolean), RF = PR.filter(p => refs.has(p.k));
    const faits = `MAIN COMPLAINT (the report is about this complaint; use its description for the Introduction and Technical Details):\n${one(M)}`
      + (O.length ? `\n\nOTHER RELATED COMPLAINTS (list each of them, with complaint and BDM numbers, in section C: Breakdown / Incident History):\n\n${O.map(one).join("\n\n")}` : "")
      + (RF.length ? `\n\nPREVIOUS RELATED INCIDENT REPORTS (mention them as precedents in section C and take them into account in Root Causes / Recommendations):\n${RF.map(p => `- IR No.: ${p.num}${p.d ? " (" + fd(p.d) + ")" : ""} — ${p.titre || ""}`).join("\n")}` : "");
    const d0 = M && M.constat_le ? M.constat_le : (S || []).map(x => x.constat_le).filter(Boolean).sort()[0];
    const id = await irCreate({ objet: "(to be completed)", signalement_id: main, signalements: ids, ...(d0 ? { date_incident: d0.slice(0, 10) } : {}) }); if (!id) return;
    for (let i = 0; i < 40 && !$("#irai"); i++) await new Promise(r => setTimeout(r, 150));
    const ta = $("#irai"), bt = document.querySelector('[data-a="irai"]'); if (!ta || !bt) return toast("Rapport créé : collez les faits et lancez l’IA");
    ta.value = "Write the whole report in English. Addressee: AFROPORT FM (Facility Management department: maintenance, cleaning, hygiene). Incident report based on the following Help Desk complaint(s) (keep the complaint numbers exactly as written, e.g. NKC-BDM-6862):\n\n" + faits; ACT.irai(bt); }; }
async function irLire(k) { const id = +k.slice(1);
  if (k[0] == "a") { const { data } = await sb.from("ir_archives").select("*").eq("id", id).single(); if (!data) return; const w = window.open("", "_blank"); if (w) { w.document.title = data.titre || data.nom_fichier; w.document.body.innerHTML = `<pre style="white-space:pre-wrap;font:14px/1.5 system-ui;padding:16px">${E((data.titre ? data.titre + "\n\n" : "") + data.texte)}</pre>`; } }
  else { mdClose(); navGo("ir"); setTimeout(() => irEdit(id), 400); } }
/* import des anciens rapports (PDF / Word) : texte extrait dans le navigateur, réservé à El Moustapha */
async function irLib(u, g) { if (window[g]) return window[g]; await new Promise((ok, ko) => { const s = document.createElement("script"); s.src = u; s.onload = ok; s.onerror = () => ko(new Error("bibliothèque indisponible")); document.head.appendChild(s); }); return window[g]; }
async function irTexte(f) {
  if (/\.pdf$/i.test(f.name) || f.type == "application/pdf") { const P = await irLib("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js", "pdfjsLib"); P.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    const doc = await P.getDocument({ data: await f.arrayBuffer() }).promise; let t = ""; for (let i = 1; i <= Math.min(doc.numPages, 40); i++) { const c = await (await doc.getPage(i)).getTextContent(); t += c.items.map(x => x.str + (x.hasEOL ? "\n" : " ")).join("") + "\n"; } return t; }
  if (/\.docx$/i.test(f.name)) { const M = await irLib("https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js", "mammoth"); return (await M.extractRawText({ arrayBuffer: await f.arrayBuffer() })).value; }
  throw new Error("format non pris en charge (PDF ou Word .docx)"); }
async function irImport() { if (UID != SUPPR_UID) return toast("Réservé");
  const { data: D } = await sb.from("ir_archives").select("nom_fichier").limit(5000), deja = new Set((D || []).map(x => x.nom_fichier));
  mdOpen(`<div class="row"><h2>📥 Importer les anciens rapports d’incident</h2><button type="button" class="btn" id="no">✕</button></div><div class="m">Bouton temporaire, visible uniquement par vous. Choisissez les fichiers PDF ou Word (.docx), plusieurs à la fois. Le texte est lu sur ce téléphone ou cet ordinateur puis enregistré : l’application s’en sert pour proposer les rapports précédents similaires. ${deja.size} rapport(s) déjà importé(s).</div>
<label class="btn p" style="justify-content:center">📂 Choisir les fichiers<input type="file" id="irimf" accept=".pdf,.docx,application/pdf" multiple hidden></label><div id="irims" class="m" style="margin-top:6px"></div>`); $("#no").onclick = mdClose;
  $("#irimf").onchange = async e => { const F = [...e.target.files], st = $("#irims"); let ok = 0, ign = 0, ko = [];
    for (const [i, f] of F.entries()) { st.textContent = `Lecture ${i + 1} / ${F.length} : ${f.name}…`; if (deja.has(f.name)) { ign++; continue; }
      try { const t = (await irTexte(f)).replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim(); if (t.length < 40) throw new Error("texte illisible (PDF scanné ?)");
        const num = f.name.replace(/\.(pdf|docx)$/i, ""), dm = t.match(/\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](20\d{2})\b/), titre = (t.match(/(?:subject|objet|object)\s*[:\-]\s*(.{5,140})/i) || [])[1] || t.split("\n").find(l => l.trim().length > 12) || f.name;
        const { error } = await sb.from("ir_archives").insert({ nom_fichier: f.name, numero: num, titre: titre.trim().slice(0, 200), date_rapport: dm && +dm[2] <= 12 && +dm[1] <= 31 ? `${dm[3]}-${p2(+dm[2])}-${p2(+dm[1])}` : null, texte: t.slice(0, 60000), importe_nom: ME.nom }); if (error) throw error; ok++; deja.add(f.name); }
      catch (x) { ko.push(f.name + " (" + (x.message || x) + ")"); } }
    st.innerHTML = `<b>✓ ${ok} importé(s)</b>${ign ? ` · ${ign} déjà présent(s)` : ""}${ko.length ? `<div style="color:#b91c1c">Non importés : ${ko.map(E).join(" ; ")}</div>` : ""}`; e.target.value = ""; }; }
queueMicrotask(() => Object.assign(ACT, { irimport() { irImport(); }, irsigde(b) { mdClose(); irDepuisSig(+b.dataset.i); } }));
async function irCreate(vals) { const { data, error } = await sb.from("incident_reports").insert({ prepare_nom: ME.nom, prepare_fonction: RLE[ME.role] || "EPS", ...vals }).select("id").single(); if (error) { toast("Refusé : " + error.message); return null; } toast("Brouillon créé"); if (NAV == "ir") await draw(); irEdit(data.id); return data.id; }

/* ---------- Fiche agent (carte RH) ---------- */
const AGW = ["direction", "responsable_ops", "coordinateur_ops", "responsable_rh", "assistante_rh", "approvisionnement"];
const SE = { a_suivre: ["À suivre", "bad"], contacte: ["Contacté", "info"], en_attente: ["En attente", "warn"], regularise: ["Régularisé", "ok"] };
/* libellé affiché : on parle d'« équipe » (Équipe 1-4 au Nettoyage, Manutention 1-3) ; « Groupe N » reste une clé interne (rotation commune N + M) */
const eqLab = g => { const n = String(g || "").replace(/\D/g, ""); if (!/^Groupe \d$/.test(g || "")) return g; return SF.dp == "Manutention" ? "Manutention " + n : SF.dp == "Nettoyage" ? "Nettoyage " + n : "Nettoyage " + n + " · Manutention " + n; };
const grpOf = a => { const e = a.equipe || ""; if (/rotatif/i.test(e)) return { dp: /^Manut/.test(e) ? "Manutention" : "Nettoyage", g: "Rotatifs", c: "Rot." }; if (!/\d$/.test(e) && !["Chauffeurs"].includes(e) && !supN(a)) return { dp: /^Manut/.test(e) || /Manut/.test(a.service || "") ? "Manutention" : "Nettoyage", g: "Équipe à préciser", c: "?" }; if (supN(a)) return { dp: "Nettoyage", g: "Superviseurs nettoyage", c: "Sup. N" }; if (e.startsWith("Manutention")) return { dp: "Manutention", g: "Groupe " + e.slice(-1), c: "M" + e.slice(-1) }; if (e == "Chauffeurs") return { dp: "Chauffeurs", g: "Chauffeurs", c: "Ch" }; if (e == "Équipe 4") return { dp: "Nettoyage", g: "Journée (N4)", c: "N4" }; return { dp: "Nettoyage", g: "Groupe " + e.slice(-1), c: "N" + e.slice(-1) }; };
const anc = d => { if (!d) return ""; const m = Math.floor((Date.now() - new Date(d)) / (30.44 * 864e5)); if (m < 0) return ""; return m < 12 ? m + " mois" : Math.floor(m / 12) + " an" + (m >= 24 ? "s" : "") + (m % 12 ? " " + (m % 12) + " mois" : ""); };
async function allRows(mk) { let out = [], i = 0; for (;;) { const { data, error } = await mk().range(i, i + 999); if (error) throw error; out = out.concat(data || []); if (!data || data.length < 1000) break; i += 1000; } return out; }
let FC = null;
async function fiche(mat, k) {
  const a = AG.find(x => x.matricule == mat); if (!a) return;
  const PER = FC && FC.a && FC.a.matricule == mat && FC.per ? FC.per : { k: "30", d0: ymd(Date.now() - 29 * 864e5), d1: today() }, since = PER.d0, dOk = (ACC[ME.role] || []).includes("disc");
  const [d, s, su] = await Promise.all([dOk ? sb.from("discipline").select("*, agents(nom,equipe,service,badge,zone,fonction)").eq("matricule", mat).order("created_at", { ascending: false }) : { data: null }, sb.from("statuts_jour").select("jour,statut,justification").eq("matricule", mat).gte("jour", since).lte("jour", PER.d1).order("jour", { ascending: false }), sb.from("suivi_absences").select("*").eq("matricule", mat).maybeSingle()]);
  const dd = d.error ? null : d.data; if (dd) DL = dd;
  const ab = s.data || [], c = { nj: 0, j: 0, c: 0, mp: 0 }; ab.forEach(x => { if (c[x.statut] != null) c[x.statut]++; });
  /* historique global des retards (justifiés ou non) : statuts confirmés + appels faits dans l’app */
  const [r1, r2] = await Promise.all([sb.from("statuts_jour").select("jour,retard,retard_heure,retard_issue,retard_motif,retard_autorise_par,retard_suite,retard_suite_note,retard_traite_nom").eq("matricule", mat).or("retard.eq.true,retard_issue.eq.retard,retard_issue.eq.justifie").order("jour", { ascending: false }),
    sb.from("appels").select("jour,equipe,lignes,fait_nom").contains("lignes", [{ m: mat, s: "r" }]).order("jour", { ascending: false })]);
  const RT = {}; (r2.data || []).forEach(x => { const l = (x.lignes || []).find(y => y.m == mat && y.s == "r") || {}; RT[x.jour] = { jour: x.jour, h: l.h, mo: l.mo, j: false, src: "appel · " + (x.fait_nom || "") }; });
  (r1.data || []).forEach(x => { if (x.retard_issue == "absent" || x.retard_issue == "present") return; const o = RT[x.jour] || { jour: x.jour }; RT[x.jour] = { ...o, h: x.retard_heure || o.h, j: x.retard_issue == "justifie", mo: x.retard_issue == "justifie" ? `${x.retard_autorise_par || ""} : ${x.retard_motif || ""}` : o.mo, suite: x.retard_suite ? (RTS[x.retard_suite] || x.retard_suite) + (x.retard_suite_note ? " — " + x.retard_suite_note : "") : null, src: x.retard_traite_nom || o.src }; });
  const rt = Object.values(RT).sort((x, y) => y.jour.localeCompare(x.jour));
  const fOk = PAIER.includes(ME.role), vis = dosVis(a), eOk = vis, g0 = grpOf(a);
  const [dmR, cgR, sbR, prR, pmR, evR] = await Promise.all([DMR.includes(ME.role) ? sb.from("demandes_agent").select("*").eq("matricule", mat).order("created_at", { ascending: false }) : { data: null }, sb.from("conges").select("*").eq("matricule", mat).order("date_debut", { ascending: false }),
    fOk ? sb.rpc("salaire_base", { p_mat: mat, p_date: today() }) : { data: null }, fOk ? sb.from("prets_avances").select("*").eq("matricule", mat).order("date_octroi", { ascending: false }) : { data: null }, fOk ? sb.from("primes_mois").select("*").eq("matricule", mat).order("periode", { ascending: false }).limit(12) : { data: null },
    eOk ? sb.from("evaluations").select("*").in("cible", [a.nom, g0.dp + " " + g0.c]).order("periode", { ascending: false }).limit(24) : { data: null }]);
  const [eaR, paR, doR, reR] = vis ? await Promise.all([sb.from("evaluations_agents").select("*").eq("matricule", mat).order("periode", { ascending: false }).limit(12), sb.from("parcours_agent").select("*").eq("matricule", mat).order("date_effet", { ascending: false }), sb.from("documents_agent").select("*").eq("matricule", mat).eq("actif", true).order("created_at", { ascending: false }), sb.rpc("renforts_agent", { p_mat: mat, p_debut: PER.d0, p_fin: PER.d1 })]) : [{}, {}, {}, {}];
  const docs = doR.data || [], ph = docs.find(x => x.categorie == "photo"); let photo = null; if (ph) { const { data: u } = await DST2().createSignedUrl(ph.chemin, 3600); photo = u?.signedUrl || null; }
  const dm = DMR.includes(ME.role) ? dmR.data || [] : null;
  const cabine=/^chef/i.test(a.fonction||"") ? await CAB.history(null,mat,PER.d0,PER.d1) : "";
  FC = { cabine, a, dd, ab, c, sv: su.data || null, rt, dm, per: PER, vis, ren: (reR && reR.data) || [], ea: eaR.data || [], pa: paR.data || [], docs, photo, cg: cgR.data || [], fin: fOk ? { sb: (sbR.data || [])[0] || null, pr: prR.data || [], pm: pmR.data || [] } : null, ev: eOk ? evR.data || [] : null }; ficheDraw(k);
}
function ficheDraw(k) {
  const { a, dd, c, sv } = FC, g = grpOf(a), st = stt(a), tl = a.tel ? a.tel.replace(/\s/g, "") : "";
  const ch = (kk, l, v, x = "") => `<button type="button" class="fch${k == kk ? " on" : ""}" data-a="fxk" data-k="${kk}" ${x}><small>${l}</small><b>${v}</b></button>`;
  const go = (l, v, at) => `<button type="button" class="fch" data-a="fgo" ${at}><small>${l} ↗</small><b>${v}</b></button>`;
  const ndd = dd ? dd.length : null, sve = sv ? SE[sv.etat] : null;
  $("#mf").innerHTML = `<div class="row" style="align-items:flex-start"><div style="display:flex;gap:10px;align-items:center">${FC.photo || FC.vis || DOCW.includes(ME.role) ? `<button type="button" data-a="fphoto" title="${DOCW.includes(ME.role) ? "Ajouter, changer ou retirer la photo" : "Voir la photo"}" style="position:relative;border:0;background:none;padding:0;flex:none;cursor:pointer">${FC.photo ? `<img src="${FC.photo}" alt="Photo de ${E(a.nom)}" style="width:58px;height:58px;border-radius:50%;object-fit:cover;border:2px solid var(--p);display:block">` : `<div style="width:58px;height:58px;border-radius:50%;background:var(--s);display:flex;align-items:center;justify-content:center;font-size:22px;color:var(--m);border:2px dashed var(--p)">👤</div>`}${DOCW.includes(ME.role) ? `<span style="position:absolute;right:-3px;bottom:-3px;width:24px;height:24px;border-radius:50%;background:var(--p);color:#fff;display:flex;align-items:center;justify-content:center;font-size:12px;border:2px solid var(--s)">📷</span>` : ""}</button>` : ""}<div><h2>${E(a.nom)}</h2><div class="m">${a.fonction ? `<span class="bd info">${E(a.fonction)}</span> ` : ""}${g.c} · ${E(a.service)}</div>${a.interdit_service ? `<div class="bd bad" style="margin-top:4px">⛔ Ne pas laisser prendre service (${E(a.interdit_ref || "convocation")})</div>` : ""}</div></div><button type="button" class="btn" id="no" aria-label="Fermer">✕</button></div>
<div class="fa">${AGW.includes(ME.role) ? `<button type="button" class="btn" data-a="agedit" data-m="${E(a.matricule)}">✏️ Modifier la fiche</button>` : ""}${tl ? `<a class="btn p" href="tel:${E(tl)}">📞 Appeler</a><a class="btn wa" href="https://wa.me/222${dg(a.tel)}" target="_blank" rel="noopener">💬 WhatsApp</a>` : `<span class="m">Aucun numéro de téléphone enregistré.</span>`}</div>
${ficheCoord(a)}${FC.cabine||""}
<div class="fc">${ch("id", "Matricule · badge", `${E(a.matricule)} · ${E(a.badge) || "sans badge"} ${bTag(a)}`)}${ch("emb", "Date d’embauche", (a.date_embauche ? `${fd(a.date_embauche)}<small>${anc(a.date_embauche)}</small>` : '<span style="color:var(--m)">À renseigner</span>') + drPaires(FC.pa).map(([d, r]) => `<small style="color:#b45309">↩ départ ${d ? fd(d) : "?"} → reprise ${fd(r)}</small>`).join(""))}
${go("Équipe", `${E(equipeNomLong(a.equipe || "À préciser"))}${g.dp == "Nettoyage" && !/^Équipe 4$/.test(a.equipe) ? " · Nettoyage" : a.equipe == "Équipe 4" ? " · journée (N4)" : ""}`, `data-eq="${E(a.equipe)}"`)}${go("Service", E(a.service), `data-sv="${E(a.service)}"`)}
${ch("auj", "Aujourd’hui", `<span class="bd ${st == "p" ? "ok" : st == "h" ? "info" : "bad"}">${SL[st]}</span>`)}${ch("suivi", "Suivi RH", sve ? `<span class="bd ${sve[1]}">${sve[0]}</span>` : '<span style="color:var(--m)">Aucun</span>')}
</div>${FC.vis ? `<div class="svt" style="margin-top:4px">Dossier de l’agent</div>${DOCW.includes(ME.role) && dosManq().length ? `<div class="al" style="padding:6px 10px">À compléter : ${dosManq().join(", ")}</div>` : ""}<div class="fc">
${ch("ass", `📅 Assiduité (${FC.per.k == "p" ? fd(FC.per.d0) + " → " + fd(FC.per.d1) : FC.per.k + " j"})`, `<span style="color:${c.nj ? "#e11d48" : "inherit"}">${c.nj} NJ</span> · ${c.j} J · ${c.c} C${c.mp ? ` · <span style="color:#e11d48">${c.mp} MAP</span>` : ""}<small>${(FC.rt || []).length} retard(s) au total</small>`)}
${ch("ren", `💪 Renforts effectués (${FC.per.k == "p" ? fd(FC.per.d0) + " → " + fd(FC.per.d1) : FC.per.k + " j"})`, FC.ren.length ? `${FC.ren.length} shift(s)<small>dernier le ${fd(FC.ren[0].jour)} · ${E(renLab(FC.ren[0].equipe))}</small>` : '<span style="color:var(--m)">Aucun</span>')}
${FC.dm ? ch("dem", "🌴 Permissions et demandes", (() => { const t = today(), V = FC.dm.filter(x => DMP.includes(x.type) && x.statut == "validee"), c = V.filter(x => x.date_debut <= t && dmFin(x) >= t).length, v = V.filter(x => x.date_debut > t).length, w = FC.dm.filter(x => x.statut == "en_attente").length; return (c ? `<span style="color:#16a34a">En permission</span>` : FC.dm.length ? FC.dm.length + " au total" : "Aucune") + ([v && v + " à venir", w && w + " en attente"].filter(Boolean).length ? `<small style="color:#d97706">${[v && v + " à venir", w && w + " en attente"].filter(Boolean).join(" · ")}</small>` : ""); })()) : ""}${FC.fin ? ch("fin", "💰 Finance", FC.fin.sb ? mru(FC.fin.sb.montant) + `<small>${FC.fin.pr.filter(x => x.statut == "en_cours").length} prêt(s) en cours</small>` : `<span style="color:var(--m)">Salaire à préciser</span><small>${FC.fin.pr.filter(x => x.statut == "en_cours").length} prêt(s) en cours</small>`) : ""}${FC.vis ? ch("eva", "⭐ Évaluation", FC.ea.length ? `${FC.ea[0].score_ro ?? FC.ea[0].score_sp ?? FC.ea[0].score_auto ?? "—"} / 100<small>${E(perLab(FC.ea[0].periode))}</small>` : '<span style="color:var(--m)">Pas encore calculée</span>') : ""}${ndd != null ? ch("disc", "⚖️ Discipline", `<span style="color:${ndd ? "#e11d48" : "inherit"}">${ndd ? ndd + " dossier" + (ndd > 1 ? "s" : "") : "Aucun"}</span>`) : ""}${ch("hist", "🕓 Historique", ficheHist().length + " événement(s)")}${ch("docs", "📁 Documents", (ficheDocs().length + (FC.docs || []).length) + " document(s)" + (dosManq().length ? `<small style="color:#d97706">${dosManq().length} pièce(s) manquante(s)</small>` : ""))}</div>` : `<div class="m" style="margin-top:6px">🔒 Dossier de l’agent réservé (chef d’équipe : son propre dossier ; superviseur : chefs d’équipe et agents de son service).</div>`}
<div id="fx">${k ? fxHTML(k) : '<div class="m" style="text-align:center">Touchez un élément pour afficher le détail.</div>'}</div>
<div class="row" style="justify-content:flex-end;flex-wrap:wrap;gap:6px">${DML.includes(ME.role) || DMRH.includes(ME.role) ? `<button type="button" class="btn p" data-a="demnew" data-m="${E(a.matricule)}">+ Demande / justificatif / autre</button>` : ""}${dd ? `<button type="button" class="btn w" data-a="dnew" data-m="${E(a.matricule)}">+ Dossier disciplinaire</button>` : ""}<button type="button" class="btn" id="no2">Fermer</button></div>`;
  const cl = () => $("#md").classList.remove("on"); $("#no").onclick = cl; $("#no2").onclick = cl;
  $("#mf").onsubmit = e => e.preventDefault();
  $("#md").classList.add("on");
}
const EVR = ["direction", "responsable_ops", "coordinateur_ops", "superviseur_principal", "responsable_rh", "assistante_rh", "approvisionnement"];
const DOCW = ["direction", "responsable_ops", "responsable_rh", "assistante_rh", "approvisionnement"];
const DOCF = [["piece_identite", "Pièce d’identité"], ["photo", "Photo (visible sur la fiche)"], ["casier_judiciaire", "Casier judiciaire"], ["badge", "Badge"]];
const PART = { affectation: "Affectation", changement_poste: "Changement de poste", promotion: "Promotion", regression: "Régression", embauche: "Embauche", depart: "Départ", reprise: "Reprise", autre: "Parcours" }, PARI = { reprise: "🔄", affectation: "🔀", changement_poste: "🔁", promotion: "⬆️", regression: "⬇️", embauche: "🟢", depart: "🚪", autre: "•" };
const dosManq = () => FC && FC.vis ? DOCF.filter(([c]) => !(FC.docs || []).some(x => x.categorie == c)).map(([, l]) => l.replace(" (visible sur la fiche)", "").toLowerCase()) : [];
const perTxt = () => FC.per.k == "p" ? `du ${fd(FC.per.d0)} au ${fd(FC.per.d1)}` : FC.per.k == "365" ? "12 derniers mois" : FC.per.k + " derniers jours";
function dosVis(a) { const r = ME.role, me = ME.matricule; if (["direction", "responsable_ops", "coordinateur_ops", "superviseur_principal", "responsable_rh", "assistante_rh", "approvisionnement", "responsable_comptabilite", "approvisionnement"].includes(r)) return true;
  if (r == "superviseur_nettoyage" || r == "superviseur_bagages") return a.matricule == me || (!/^superviseur/i.test(a.fonction || "") && /^Manutention/.test(a.equipe || "") == (r == "superviseur_bagages"));
  if (r == "chef_nettoyage" || r == "chef_bagages") return a.matricule == me; return false; }
function ficheHist() {
  const { a, dd, ab, rt, dm, cg, fin } = FC, H = [], ad = (d, i, t, l) => d && H.push({ d: String(d), i, t, l });
  ad(a.date_embauche, "🟢", "Embauche", a.equipe || "");
  (FC.pa || []).forEach(x => ad(x.date_effet, PARI[x.type] || "•", PART[x.type] || x.type, [x.de && x.vers ? x.de + " → " + x.vers : x.vers || x.de, x.note, x.par_nom].filter(Boolean).join(" · ")));
  (ab || []).filter(x => ["nj", "mp"].includes(x.statut)).forEach(x => ad(x.jour, x.statut == "mp" ? "⛔" : "❌", SL[x.statut], x.justification ? JU(x.justification) : ""));
  (rt || []).forEach(x => ad(x.jour, "⏰", x.j ? "Retard justifié ou autorisé" : "Retard", (x.h ? "arrivée " + String(x.h).replace(":", "h") : "") + (x.suite ? " · suite : " + x.suite : "")));
  (dm || []).forEach(x => { ad(x.created_at, x.nature == "demande" ? "📝" : "📎", (x.nature == "demande" ? "Demande : " : "Document : ") + DMT[x.type], `${x.ref}${dmPer(x) ? " · " + dmPer(x) : ""} · par ${x.lance_nom || "—"}`);
    if (x.val_le) ad(x.val_le, x.val_decision == "valide" ? "✅" : "🚫", DMT[x.type] + (x.val_decision == "valide" ? " validée" : " refusée"), x.ref + (x.val_nom ? " · " + x.val_nom : ""));
    if (x.retour_le) ad(x.retour_le, "↩︎", "Reprise anticipée", x.ref + (x.retour_motif ? " · " + x.retour_motif : ""));
    if (x.verse_le) ad(x.verse_le, "💵", "Prêt versé", mru(x.montant) + " · " + x.ref); });
  (cg || []).filter(x => x.statut != "annule").forEach(x => ad(x.date_debut, "🌴", "Congé du " + fd(x.date_debut) + " au " + fd(x.date_fin), (CGT[x.type] || x.type || "") + (x.motif ? " · " + x.motif : "")));
  (dd || []).forEach(x => ad(x.created_at, "⚖️", (DTL[x.type] || x.type) + " — " + (x.objet || ""), x.ref + " · " + (DS[x.statut] || x.statut)));
  ((fin || {}).pr || []).forEach(x => ad(x.date_octroi || x.created_at, "💵", (x.type == "avance" ? "Avance" : "Prêt") + " de " + mru(x.montant), x.nb_echeances + " échéance(s)"));
  return H.sort((x, y) => y.d.localeCompare(x.d));
}
function ficheDocs() {
  const D = [];
  (FC.dm || []).forEach(x => { if (x.nature == "demande") D.push({ d: x.created_at, h: `<span class="lk" data-a="demo" data-i="${x.id}">📄 ${E(DMT[x.type])} ${E(x.ref)}</span>`, l: `fiche de demande (PDF depuis la demande) · ${(DMS[x.statut] || [x.statut])[0]}` });
    (x.pj || []).forEach(p => D.push({ d: p.le, h: `<span class="lk" data-a="fdoc" data-c="${E(p.chemin)}">📎 ${E(p.nom)}</span>`, l: `${DMT[x.type]} ${x.ref}${x.objet ? " · " + x.objet : ""} · ajouté par ${p.par || "—"}` })); });
  (FC.dd || []).forEach(x => D.push({ d: x.created_at, h: `<span class="lk" data-a="${x.de_etape && x.de_etape != "redigee" ? "depdf" : x.de_etape ? "deprev" : "ddoc"}" data-i="${x.id}">⚖️ ${E(DTL[x.type] || x.type)} ${E(x.ref)}</span>`, l: (x.objet || "") + " · " + (DS[x.statut] || x.statut) }));
  return D.sort((x, y) => String(y.d || "").localeCompare(String(x.d || "")));
}
const renLab = x => /^(Équipe|Manutention) \d$/.test(x || "") ? apLab(x) : String(x || "—");
function fxHTML(k) {
  const { a, dd, ab, sv } = FC, nn = NNI[a.matricule], li = L => L.map(x => `<div class="li"><div>${fd(x.jour)} · <span class="bd ${x.statut == "nj" ? "bad" : "info"}">${SL[x.statut]}</span>${x.justification ? `<div class="m">${E(JU(x.justification))}</div>` : ""}</div></div>`).join("");
  if (k == "dem") return demListe(FC.dm || []);
  if (k == "ren") return `<div class="m" style="margin-bottom:4px">Shifts faits en renfort d’une autre équipe : appels de présence, shifts supplémentaires et rapports Jotform (numéro de badge ou de matricule cité dans la rubrique renforts).</div>` + (FC.ren.map(r => `<div class="li" style="align-items:flex-start"><div>${fd(r.jour)} · <b>${E(renLab(r.equipe))}</b>${r.heure ? ` · ${E(String(r.heure).replace(":", "h"))}` : ""}<div class="m">${E(r.origine)}${r.origine == "rapport Jotform" && r.de ? ` : « ${E(String(r.de).slice(0, 160))} »` : r.de ? " · vient de " + E(renLab(r.de)) : ""}</div></div></div>`).join("") || '<div class="m">Aucun renfort sur la période.</div>');
  if (k == "ass") { const sub = (kk, l, v) => `<button type="button" class="fch" data-a="fxk" data-k="${kk}"><small>${l}</small><b>${v}</b></button>`; const R0 = FC.rt || [], cgx = (FC.cg || []).filter(x => x.statut != "annule");
    const pb = (kk, l) => `<button type="button" class="btn ${FC.per.k == kk ? "p" : ""}" data-a="fasp" data-k="${kk}">${l}</button>`, Rp = R0.filter(x => x.jour >= FC.per.d0 && x.jour <= FC.per.d1);
    return `<h2>Assiduité — ${perTxt()}</h2><div class="row" style="justify-content:flex-start;gap:4px;flex-wrap:wrap">${pb("7", "7 j")}${pb("30", "30 j")}${pb("90", "90 j")}${pb("365", "12 mois")}${pb("p", "Personnalisée")}</div>${FC.per.k == "p" || FC.perEd ? `<div class="row" style="gap:6px"><input type="date" id="fap0" value="${FC.per.d0}" style="flex:1"><input type="date" id="fap1" value="${FC.per.d1}" style="flex:1"><button type="button" class="btn p" data-a="fasok">OK</button></div>` : ""}<div class="fc">${sub("nj", "Abs. non justifiées", `<span style="color:${FC.c.nj ? "#e11d48" : "inherit"}">${FC.c.nj}</span>`)}${sub("j", "Abs. justifiées", FC.c.j)}${sub("c", "Congés", FC.c.c)}${sub("mp", "Mises à pied", FC.c.mp)}${sub("ret", "Retards sur la période", `${Rp.length}${Rp.some(x => x.j) ? `<small>dont ${Rp.filter(x => x.j).length} justifié(s)</small>` : ""}<small>${R0.length} au total</small>`)}${FC.dm ? sub("dem", "Permissions validées", FC.dm.filter(x => DMP.includes(x.type) && x.statut == "validee").length) : ""}</div>${cgx.length ? `<div class="svt" style="margin-top:6px">Congés planifiés</div>${cgx.slice(0, 8).map(x => `<div class="li"><div>du ${fd(x.date_debut)} au ${fd(x.date_fin)} · ${E(CGT[x.type] || x.type)}${x.date_fin_initiale ? `<div class="m">↩︎ reprise anticipée (fin prévue le ${fd(x.date_fin_initiale)})</div>` : ""}</div><span class="bd ${x.statut == "valide" ? "ok" : "info"}">${x.statut == "valide" ? "validé" : "planifié"}</span></div>`).join("")}` : ""}`; }
  if (k == "fin") { const F = FC.fin || {}, sb0 = F.sb, en = (F.pr || []).filter(x => x.statut == "en_cours");
    return `<h2>Finance</h2><div class="li"><div>Salaire de base</div><b>${sb0 ? mru(sb0.montant) : "à préciser"}</b></div>${sb0 ? `<div class="m">${E([sb0.categorie, sb0.profil].filter(Boolean).join(" · "))}${sb0.fin_essai ? " · fin de la période d’essai le " + fd(sb0.fin_essai) : ""}${sb0.source ? " · " + E(sb0.source) : ""}</div>` : ""}
<div class="svt" style="margin-top:6px">Prêts et avances (${(F.pr || []).length})</div>${(F.pr || []).map(x => { const ech = Math.round(x.montant / x.nb_echeances), pay = x.echeances_payees || 0; return `<div class="li"><div><b>${x.type == "avance" ? "Avance" : "Prêt"} de ${mru(x.montant)}</b><div class="m">accordé le ${x.date_octroi ? fd(x.date_octroi) : "—"}${x.accorde_par ? " par " + E(x.accorde_par) : ""} · ${x.nb_echeances} échéance(s) de ${mru(ech)} dès la paie du ${fd(x.debut_periode)}${x.note ? " · " + E(x.note) : ""}</div></div><span class="bd ${x.statut == "en_cours" ? "warn" : "ok"}">${x.statut == "en_cours" ? "en cours" : x.statut == "solde" ? "soldé" : x.statut}</span></div>`; }).join("") || '<div class="m">Aucun.</div>'}${en.length ? `<div class="m">Retenue mensuelle actuelle : <b>${mru(en.reduce((t, x) => t + Math.round(x.montant / x.nb_echeances), 0))}</b></div>` : ""}
<div class="svt" style="margin-top:6px">Primes (12 derniers mois)</div>${(F.pm || []).map(x => `<div class="li"><div>${E(perLab ? perLab(x.periode) : fd(x.periode))}${x.motif ? `<div class="m">${E(x.motif)}</div>` : ""}</div><b>${mru(x.montant)}</b></div>`).join("") || '<div class="m">Aucune.</div>'}
${(ACC[ME.role] || []).includes("compta") ? `<div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-a="fincompta">Ouvrir la comptabilité ↗</button></div>` : ""}`; }
  if (k == "eva") return `<h2>Évaluation de l’agent</h2>${FC.ea.map(x => { const d = x.details || {}; return `<div class="li"><div><b>${E(perLab(x.periode))}</b><div class="m">Présence ${d.taux_presence ?? "—"} % · ponctualité ${d.taux_ponctualite ?? "—"} % · ${d.absences_nj || 0} abs. non justifiée(s) · ${d.retards || 0} retard(s)${d.mises_a_pied ? " · " + d.mises_a_pied + " j de mise à pied" : ""}${d.dossiers_disciplinaires ? " · " + d.dossiers_disciplinaires + " dossier(s) disciplinaire(s)" : ""}</div>${x.score_sp != null || x.score_ro != null ? `<div class="m">${x.score_sp != null ? "Superviseur principal : " + x.score_sp + (x.note_sp ? " (" + E(x.note_sp) + ")" : "") : ""}${x.score_ro != null ? " · Responsable des opérations : " + x.score_ro + (x.note_ro ? " (" + E(x.note_ro) + ")" : "") : ""}</div>` : ""}</div><b>${x.score_ro ?? x.score_sp ?? x.score_auto ?? "—"}</b></div>`; }).join("") || '<div class="m">Pas encore calculée (calcul automatique le 26 de chaque mois).</div>'}${FC.ea.length ? `<div class="m">${E((FC.ea[0].details || {}).formule || "")}</div>` : ""}
<div class="svt" style="margin-top:6px">Équipe et encadrement</div>${(FC.ev || []).map(x => `<div class="li"><div><b>${E(x.cible)}</b> <span class="m">${x.niveau == "equipe" ? "(équipe)" : x.niveau == "chef" ? "(chef d’équipe)" : "(superviseur)"}</span><div class="m">Période du ${fd(x.periode)} · calcul automatique ${x.score_auto ?? "—"}${x.score_sp != null ? " · superviseur principal " + x.score_sp : ""}${x.score_ro != null ? " · responsable des opérations " + x.score_ro : ""}</div>${x.note_ro || x.note_sp ? `<div class="m">${E(x.note_ro || x.note_sp)}</div>` : ""}</div><b>${x.score_ro ?? x.score_sp ?? x.score_auto ?? "—"}</b></div>`).join("") || '<div class="m">Aucune évaluation pour cet agent ni pour son équipe.</div>'}`;
  if (k == "hist") { const H = ficheHist(); return `<div class="row"><h2>Historique (${H.length})</h2>${DOCW.includes(ME.role) ? `<button type="button" class="btn" data-a="parnew">+ Parcours</button>` : ""}</div>${H.slice(0, 80).map(x => `<div class="li"><div><span style="margin-right:4px">${x.i}</span>${E(x.t)}${x.l ? `<div class="m">${E(x.l)}</div>` : ""}</div><span class="m" style="white-space:nowrap">${fd(x.d.slice(0, 10))}</span></div>`).join("") || '<div class="m">Aucun événement.</div>'}`; }
  if (k == "docs") { const D = ficheDocs(), w = DOCW.includes(ME.role), dl = c => FC.docs.filter(x => x.categorie == c), up = (c, l) => w ? `<button type="button" class="btn" data-a="docup" data-c="${c}">⬆ ${l}</button>` : "";
    return `<h2>Fond de dossier</h2>${DOCF.map(([c, l]) => { const x = dl(c)[0]; return `<div class="li"><div>${x ? `<span class="lk" data-a="fdoc" data-c="${E(x.chemin)}">${c == "photo" ? "🖼️" : "📄"} ${l}</span>` : `<b>${l}</b>`}<div class="m">${x ? `ajouté le ${fd(String(x.created_at).slice(0, 10))} par ${E(x.ajoute_nom || "—")}${x.date_expiration ? " · expire le " + fd(x.date_expiration) : ""}${c == "badge" && FC.a.badge ? " · n° " + E(FC.a.badge) : ""}` : `<span style="color:#d97706">manquant</span>${c == "badge" && FC.a.badge ? " · n° " + E(FC.a.badge) : ""}`}</div></div>${up(c, x ? "Remplacer" : "Téléverser")}</div>`; }).join("")}
<div class="row" style="margin-top:6px"><div class="svt">Formations et certificats (${dl("formation").length})</div>${up("formation", "Ajouter")}</div>${dl("formation").map(x => `<div class="li"><div><span class="lk" data-a="fdoc" data-c="${E(x.chemin)}">🎓 ${E(x.titre || x.nom)}</span><div class="m">${x.date_doc ? fd(x.date_doc) + " · " : ""}ajouté par ${E(x.ajoute_nom || "—")}</div></div></div>`).join("") || '<div class="m">Aucune.</div>'}
<div class="row" style="margin-top:6px"><div class="svt">Contrats et autres pièces (${dl("contrat").length + dl("autre").length})</div>${up("autre", "Ajouter")}</div>${[...dl("contrat"), ...dl("autre")].map(x => `<div class="li"><div><span class="lk" data-a="fdoc" data-c="${E(x.chemin)}">📄 ${E(x.titre || x.nom)}</span><div class="m">${x.date_doc ? fd(x.date_doc) + " · " : ""}ajouté par ${E(x.ajoute_nom || "—")}</div></div></div>`).join("") || '<div class="m">Aucune.</div>'}
<div class="svt" style="margin-top:6px">Demandes, justificatifs et discipline (${D.length})</div>${D.map(x => `<div class="li"><div>${x.h}<div class="m">${E(x.l)}</div></div><span class="m" style="white-space:nowrap">${x.d ? fd(String(x.d).slice(0, 10)) : ""}</span></div>`).join("") || '<div class="m">Aucun document.</div>'}`; }
  if (k == "ret") { const R = FC.rt || []; return `<h2>Retards — historique total (${R.length})</h2><div class="m">Tous les retards, justifiés ou non, pour l’évaluation et le contrôle.</div>${R.map(x => `<div class="li"><div>${fd(x.jour)}${x.h ? ` · arrivée ${E(String(x.h).replace(":", "h"))}` : ""} <span class="bd ${x.j ? "info" : "warn"}">${x.j ? "justifié / autorisé" : "retard"}</span>${x.mo ? `<div class="m">${E(x.mo)}</div>` : ""}${x.suite ? `<div class="m">Suite : ${E(x.suite)}</div>` : ""}</div><span class="m">${E(x.src || "")}</span></div>`).join("") || '<div class="m">Aucun retard enregistré.</div>'}`; }
  if (k == "id") return `<div class="li"><div>Matricule</div><b>${E(a.matricule)}</b></div><div class="li"><div>N° badge</div><b>${E(a.badge) || "—"} ${bTag(a)}</b></div>${aBadge(a) ? `<div class="li"><div>Badge</div><b>${bProv(a) ? "Provisoire" : "Permanent"}${a.badge_duplicata ? " (duplicata)" : ""}${a.badge_produit_le ? " · produit le " + fd(a.badge_produit_le) : ""}${a.badge_echeance ? ` · échéance ${fd(a.badge_echeance)}${bExp(a) ? ' <span style="color:#dc2626">(expiré)</span>' : ""}` : ""}</b></div>` : ""}${AGW.includes(ME.role) ? `<div style="padding:6px 0"><button type="button" class="btn" data-a="bdgchg" data-m="${E(a.matricule)}">🪪 ${aBadge(a) ? "Changer de badge" : "Attribuer un badge"}</button></div>` : ""}${nn ? `<div class="li"><div>NNI</div><b ${nn.a_confirmer ? 'style="color:#e11d48"' : ""}>${E(nn.nni)}${nn.a_confirmer ? " (à confirmer)" : ""}</b></div>` : ""}<div class="li"><div>Équipe</div><b>${E(equipeNomLong(a.equipe))}</b></div>${a.zone ? `<div class="li"><div>Zone</div><b>${E(a.zone)}</b></div>` : ""}<div class="li"><div>Téléphone</div><b>${E(a.tel) || "—"}${a.tel_a_verifier ? ` <span class="bd bad">${a.tel ? "⚠ à vérifier" : "⚠ à renseigner"}</span>` : ""}</b></div>${a.tel_a_verifier && a.tel && AGW.includes(ME.role) ? `<div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-a="telok" data-m="${E(a.matricule)}">✔ Numéro vérifié</button></div>` : ""}`;
  if (k == "emb") return `<div class="li"><div>Date d’embauche</div><b>${a.date_embauche ? fd(a.date_embauche) + " · " + anc(a.date_embauche) : "non renseignée"}</b></div>${AGW.includes(ME.role) ? `<div class="row" style="gap:8px"><input id="fxe" type="date" value="${E(a.date_embauche || "")}" style="flex:1"><button type="button" class="btn p" data-a="embsave">Enregistrer</button></div>` : ""}`;
  if (k == "auj") { const x = ST[a.matricule]; return `<div class="li"><div>Shift du ${fd(ymd(shiftStart()))}</div><b>${SL[stt(a)]}</b></div>${x?.justification ? `<div class="m">${E(JU(x.justification))}</div>` : ""}`; }
  if (["nj", "j", "c", "mp"].includes(k)) { const L = ab.filter(x => x.statut == k); return `<h2>${SL[k]} — ${perTxt()}</h2>` + (li(L) || '<div class="m">Aucune.</div>'); }
  if (k == "disc") return `<h2>Dossiers disciplinaires</h2>` + ((dd || []).map(x => `<div class="li" style="flex-wrap:wrap"><div><span class="bd info">${DTL[x.type] || x.type}</span> <span class="bd ${DB[x.statut]}">${DS[x.statut]}</span><div><b>${E(x.objet)}</b></div><div class="m">${E(x.ref)} · ${fd(String(x.created_at).slice(0, 10))}${x.mp_debut ? " · du " + fd(x.mp_debut) + " au " + fd(x.mp_fin) : ""}</div></div><button type="button" class="btn" data-a="${x.de_etape && x.de_etape != "redigee" ? "depdf" : x.de_etape ? "deprev" : "ddoc"}" data-i="${x.id}">${x.de_etape && x.de_etape != "redigee" ? "PDF signé" : "Document"}</button></div>`).join("") || '<div class="m">Aucun dossier.</div>');
  if (k == "suivi") { const w = AGW.includes(ME.role); return `<h2>Suivi RH de la situation</h2>${sv ? `<div class="m">Dernière mise à jour : ${dmy(sv.maj)} ${hm(sv.maj)}${sv.par_nom ? " par " + E(sv.par_nom) : ""}</div>` : ""}${w ? `<div><label>État</label><select id="fxs">${Object.entries(SE).map(([kk, v]) => `<option value="${kk}" ${(sv?.etat || "a_suivre") == kk ? "selected" : ""}>${v[0]}</option>`).join("")}</select></div><div><label>Note (appel, justificatif attendu, décision…)</label><textarea id="fxn" rows="3">${E(sv?.note || "")}</textarea></div><div class="row" style="justify-content:flex-end"><button type="button" class="btn p" data-a="suisave">Enregistrer le suivi</button></div>` : sv ? `<div><span class="bd ${SE[sv.etat][1]}">${SE[sv.etat][0]}</span></div><div class="m">${E(sv.note || "")}</div>` : '<div class="m">Aucun suivi ouvert.</div>'}`; }
  return "";
}

/* ---------- Actions ---------- */
async function decide(id, action, debut, jours, comm) {
  const { error } = await sb.rpc("disc_decider", { p_id: id, p_action: action, p_debut: debut || null, p_jours: jours || null, p_comm: comm || null });
  toast(error ? "Refusé : " + error.message : "Dossier mis à jour"); await loadST(); draw();
}
async function setSt(mat, v) {
  const a = AG.find(x => x.matricule == mat);
  const done = async j => {
    const UID = (await sb.auth.getUser()).data.user.id;
    const q = v == "p" ? sb.from("statuts_jour").delete().eq("jour", ymd(shiftStart())).eq("matricule", mat) : sb.from("statuts_jour").upsert({ jour: ymd(shiftStart()), matricule: mat, statut: v, justification: j || null, saisi_par: UID, maj: new Date().toISOString() });
    const { error } = await q; if (error) toast("Refusé : " + error.message); else toast(a.nom + " : " + SL[v]);
    await loadST(); if ($("#el")) setEl();
  };
  if (v == "p" || v == "nj") done(); else ask("Justification — " + a.nom, [{ k: "x", l: SL[v] + " : motif / justification", r: 1 }], q => done(q.x));
}
const ACT = {
  async irnew() { await irCreate({ objet: "(to be completed)" }); }, irsig() { irDepuisSig(); },
  async irai(b) {
    const f = $("#mf"), g = n => (f.querySelector(`[name=${n}]`) || {}).value || "", t = ($("#irai") || {}).value.trim(); vxStop();
    const ctx = {}; ["objet", "site", "systeme", "date_incident", "heure_incident", "sec_a", "sec_b", "sec_c", "sec_d", "sec_e", "sec_f", "sec_g"].forEach(n => { const v = g(n).trim(); if (v && v != "(to be completed)") ctx[n] = v; });
    if (!t && !Object.keys(ctx).some(k => /^sec_|objet/.test(k))) return toast("Dictez ou écrivez d’abord les faits");
    b.disabled = true; const old = b.textContent; b.textContent = "Rédaction en cours…"; $("#iraw").textContent = "";
    try {
      const { data, error } = await sb.functions.invoke("ia-texte", { body: { texte: t, mode: "incident", maintenant: nowL().replace("T", " ") + " LT", contexte: ctx } }); if (error) throw error;
      if (data.erreur == "ia_non_configuree") $("#iraw").textContent = "L’IA n’est pas encore activée (clé à configurer par l’administrateur).";
      else if (data.erreur) $("#iraw").textContent = "L’IA n’a pas pu rédiger (" + data.erreur + "). Réessayez.";
      else {
        const c = data.champs || {}; ["objet", "date_incident", "heure_incident", "sec_a", "sec_b", "sec_c", "sec_d", "sec_e", "sec_f", "sec_g"].forEach(n => { const el = f.querySelector(`[name=${n}]`); if (el && c[n]) el.value = c[n]; });
        if (["HIGH", "MEDIUM", "LOW"].includes(c.priorite)) f.querySelector("[name=priorite]").value = c.priorite;
        f.querySelectorAll(".iav").forEach(x => x.remove());
        (c.a_verifier || []).forEach(n => { const el = f.querySelector(`[name=${n}]`); if (el) { const d = document.createElement("div"); d.className = "m iav"; d.style.cssText = "color:var(--red);font-weight:700"; d.textContent = "Proposition de l’IA : à relire et valider."; el.parentNode.appendChild(d); } });
        $("#iraw").innerHTML = (c.manquants || []).length ? "À compléter ou vérifier : <b>" + (c.manquants || []).map(E).join(", ") + "</b>." : "Rapport rédigé : relisez chaque section puis enregistrez.";
        toast("Rapport rédigé : relisez puis enregistrez");
      }
    } catch (x) { $("#iraw").textContent = "IA indisponible : " + (x.message || x); }
    b.disabled = false; b.textContent = old;
  },
  async iro(b) { irOpen(+b.dataset.i); },
  iropen(b) { irOpen(+b.dataset.i); },
  iredit(b) { irEdit(+b.dataset.i); },
  irpx(b) { IRP.splice(+b.dataset.i, 1); irThumbs(); },
  async irdoc(b) { const r = await irFull(+b.dataset.i); if (!r) return; const w = window.open("", "_blank"); if (!w) return toast("Autorisez les fenêtres pop-up pour ouvrir le document"); w.document.open(); w.document.write(irDoc(r)); w.document.close(); },
  async irword(b) { const r = await irFull(+b.dataset.i); if (!r) return; toast("Création du document Word…"); try { const bl = await irDocx(r); const a = document.createElement("a"); a.href = URL.createObjectURL(bl); a.download = (r.numero || "IR_draft_" + r.id) + ".docx"; document.body.appendChild(a); a.click(); a.remove(); } catch (x) { toast("Word : " + x.message); } },
  irst(b) { const id = +b.dataset.i, w = b.dataset.w, go = async c => { const { data, error } = await sb.rpc("ir_statut", { p_id: id, p_action: w, p_comm: c || null }); toast(error ? "Refusé : " + error.message : "Statut : " + IRS[data]); if (NAV == "ir") await draw(); irOpen(id); }; if (w == "retour" || w == "annuler") ask(w == "retour" ? "Motif du renvoi" : "Motif de l’annulation", [{ k: "c", l: "Motif", r: 1 }], v => go(v.c)); else if (w == "approuver") { if (confirm("Approuver ? Le numéro officiel sera attribué définitivement et le rapport ne sera plus modifiable.")) go(); } else go(); },
  async irseq() {
    const [c, k, n] = await Promise.all([sb.from("ir_config").select("*").single(), sb.from("ir_compteur").select("*").order("periode", { ascending: false }), sb.from("ir_numeros").select("*").order("attribue_le", { ascending: false }).limit(12)]);
    const per = new Date().toISOString().slice(2, 7).replace("-", "_"), cfg = c.data || {};
    $("#mf").innerHTML = `<h2>Numérotation des rapports</h2><div class="m">Format : <b>${E(cfg.prefixe)}_AA_MM_NNN</b> (remise à zéro ${E(cfg.remise_a_zero)}). Les numéros sont attribués à l’approbation, sans doublon possible.</div>
<div class="m"><b>Compteurs :</b> ${(k.data || []).map(x => E(x.periode) + " → dernier n° " + x.dernier).join(" · ") || "aucun (le prochain sera 001)"}</div><div class="m"><b>Derniers numéros attribués :</b></div>${(n.data || []).map(x => `<div class="m">${E(x.numero)} · ${dt(x.attribue_le)} · ${E(x.par_nom)}</div>`).join("") || '<div class="m">Aucun.</div>'}
<div class="row" style="justify-content:flex-start"><button type="button" class="btn p" data-a="irset" data-pe="${per}">Reprendre la suite des rapports déjà émis</button><button type="button" class="btn" id="no">Fermer</button></div>`;
    $("#no").onclick = () => $("#md").classList.remove("on"); $("#mf").onsubmit = e => e.preventDefault(); $("#md").classList.add("on");
  },
  irset(b) { ask("Dernier numéro officiellement émis", [{ k: "p", l: "Période (AA_MM, ex. 26_11)", v: b.dataset.pe, r: 1 }, { k: "n", l: "Dernier numéro déjà émis sur cette période (0 si aucun)", t: "number", r: 1, v: "0" }], async v => { const { error } = await sb.rpc("ir_regler_compteur", { p_periode: v.p.trim(), p_dernier: +v.n }); toast(error ? "Refusé : " + error.message : "Séquence réglée : le prochain numéro sera " + (+v.n + 1)); }); },
  async pjdel(b) { if (!confirm("Supprimer cette pièce jointe ?")) return; const p = Object.values(SPJ).flat().find(x => x.id == b.dataset.i); if (!p) return; const d = await sb.from("signalement_pj").delete().eq("id", p.id); if (d.error) return toast("Refusé : " + d.error.message); await sb.storage.from("signalements-pj").remove([p.chemin]); await pjLoadAll(); if (SO) sigF(SO); toast("Supprimée"); },
  async sig2ir(b) { const s = SG.find(x => x.id == b.dataset.i); if (!s) return; const { data } = await sb.from("incident_reports").select("numero,id").eq("signalement_id", s.id); if (data && data.length && !confirm("Ce signalement a déjà " + data.length + " rapport(s) d’incident. En créer un autre ?")) return; $("#md").classList.remove("on"); NAVH.push(NAV); NAV = "ir"; const ph = await pjImages(s.id); await irCreate({ ...irFromSig(s), ...(ph.length ? { photos: ph } : {}) }); },
  sigo(b) { sigF(+b.dataset.i); },
  async signew(b) { const c = b && b.dataset && b.dataset.c || ""; SGN = { d: c == "helpdesk" ? "externe" : c == "interne" ? "interne" : "", canal: c, vols: await sgVols().catch(() => []), ph: [], t: "" }; sgEtape1(); },
  sgdest(b) { SGN.d = b.dataset.d; },
  async sgvrap(b) { const L = SGN.vols || []; if (!L.length) return; b.disabled = true; const { data, error } = await sb.rpc("rappel_vols", { p_texte: L.map(sgVolTxt).join(" · ") }); b.disabled = false; toast(error ? "Refusé : " + error.message : `Rappel envoyé aux chefs d’équipe et superviseurs (${data || 0} personne(s))`); },
  sigman() { const t = ($("#svt") || {}).value || "", c = ($("#svc") || {}).value; if (!SGN.d) return toast("Choisissez d’abord le destinataire : interne ou externe"); if (!c) return toast("Choisissez d’abord la catégorie"); vxStop(); ACT.sigform({ de: t, ca: c, dest: SGN.d }); },
  async sigia(b) {
    const cat0 = ($("#svc") || {}).value, t = ($("#svt") || {}).value.trim(); vxStop(); if (!SGN.d) return toast("Choisissez d’abord le destinataire : interne ou externe"); if (!cat0) return toast("Choisissez d’abord la catégorie"); if (!t) return toast("Parlez ou écrivez d’abord le problème");
    b.disabled = true; b.textContent = "Analyse en cours…";
    const CL = (SGN.d == "interne" ? SG_INT : SG_EXT).map(x => x[0]), vt = (SGN.vols || []).map(sgVolTxt).join(" ; ") + (SGN.vols && SGN.vols.length ? (SGN.volsOk ? " (confirmé par le déclarant)" : " (non encore confirmé)") : "");
    let c = null, msg = "";
    try { const { data, error } = await sb.functions.invoke("ia-texte", { body: { texte: t, mode: "signalement", maintenant: nowL(), categories: CL, destinataire: SGN.d, vols: vt } }); if (error) throw error; if (data.erreur == "ia_non_configuree") msg = "L’IA n’est pas encore activée : le texte est placé dans « Problème constaté »."; else if (data.erreur) msg = "L’IA n’a pas pu analyser (" + data.erreur + ") : complétez à la main."; else c = data.champs; } catch (x) { msg = "IA indisponible : complétez à la main."; }
    if (msg) toast(msg); else toast("Signalement rempli : vérifiez les points signalés puis validez");
    const g = k => String((c && c[k]) || "").trim();
    ACT.sigform(c ? { dest: SGN.d, ap: Array.isArray(c.a_preciser) ? c.a_preciser : [], ob: g("objet"), zo: g("zone"), ca: cat0, sc: g("sous_categorie"), pr: ["basse", "normale", "haute", "urgente"].includes(g("priorite")) ? g("priorite") : "normale", de: g("description") || t, co: g("consequences"), me: g("mesures"), iv: g("intervention"), cl: /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(g("constat")) ? g("constat").slice(0, 16) : nowL(), ca2: g("constat_par") || ME.nom, so: g("source") } : { de: t, ca: cat0, dest: SGN.d });
  },
  async sigform(v = {}) { await sgDest().catch(() => { });
    await loadEQC(); const V0 = v;
    ask("Nouveau signalement", [
      { k: "ob", l: "Objet", r: 1, v: v.ob }, { k: "zo", l: "Zone / lieu précis", v: v.zo },
      { k: "ca", l: v.dest == "externe" ? "Catégorie (externe — Help Desk)" : v.dest == "interne" ? "Catégorie (interne — EPS ; « Technique » : transmis au Responsable Technique)" : "Catégorie (« Technique » : transmis au Responsable Technique)", o: v.dest == "externe" ? SG_EXT : v.dest == "interne" ? SG_INT : SG_CATL, v: v.ca }, { k: "eq", l: "Équipement concerné (si Technique)", o: [["", "—"]].concat(EQC.map(e => [e.id, e.code + " — " + e.designation])), v: v.eq }, { k: "sc", l: "Sous-catégorie (facultatif)", v: v.sc },
      ...(v.dest == "externe" ? [] : [{ k: "pr", l: v.dest == "interne" ? "Urgence (à déterminer par vous)" : "Priorité", o: v.dest == "interne" ? [["urgente", "Très haute — ultra urgent, intervention sous 5 min"], ["haute", "Haute — intervention sous 15 min"], ["normale", "Moyenne"], ["basse", "Basse"]] : [["normale", "Normale"], ["basse", "Basse"], ["haute", "Haute"], ["urgente", "Urgente"]], v: v.dest == "interne" && sgVolProche() && !["haute", "urgente"].includes(v.pr) ? "haute" : v.pr }]),
      { k: "de", l: "Problème constaté", t: "ta", r: 1, v: v.de }, { k: "co", l: "Conséquences (facultatif)", t: "ta", v: v.co },
      { k: "me", l: "Actions immédiates EPS (mesures conservatoires)", t: "ta", v: v.me }, { k: "iv", l: "Intervention demandée", t: "ta", v: v.iv },
      { k: "cl", l: "Date et heure du constat (laisser vide si inconnue)", t: "datetime-local", v: v.cl || nowL() },
      { k: "ca2", l: "Constat fait par", v: v.ca2 || ME.nom }, { k: "so", l: "Source de l’information (facultatif)", v: v.so }, { k: "tst", l: "🧪 Test ?", o: [["", "Non — signalement réel"], ["1", "Oui — c’est un essai (à ne pas traiter)"]], v: v.tst || "" }].concat(ASG.includes(ME.role) ? [{ k: "as", l: "Assigner à (facultatif — pour Procédure/Sécurité/EPI : équipe en service par défaut)", o: sgAssO(v.ca), v: v.as ?? (SG_TECH.includes(v.ca) ? "rt" : "") }] : []), async v => {
      const reste = sgManques({ ...V0, ob: v.ob, zo: v.zo, me: v.me, iv: v.iv, cl: v.cl, de: v.de, co: v.co }, true); if (reste.length && !confirm("Informations encore manquantes :\n• " + reste.map(x => x.question).join("\n• ") + "\n\nEnvoyer quand même ?")) return ACT.sigform({ ...V0, ...v, ap: V0.ap });
      if (V0.dest == "externe") v.pr = sgVolProche() ? "haute" : "normale";
      const { data, error } = await sb.from("signalements").insert({ test: v.tst == "1", objet: v.ob.trim(), zone: v.zo.trim() || null, categorie: v.ca, sous_categorie: v.sc.trim() || null, priorite: v.pr, description: v.de.trim(), consequences: v.co.trim() || null, mesures: v.me.trim() || null, intervention_demandee: v.iv.trim() || null, constat_le: v.cl ? fromL(v.cl) : null, constat_auteur: v.ca2.trim() || null, constat_source: v.so.trim() || null, equipement_id: v.eq ? +v.eq : null, ...(v.ca == "Technique" ? { assigne_role: "responsable_technique" } : ME.role == "responsable_technique" ? { assigne_role: "direction" } : {}), ...(SG_EQ.includes(v.ca) ? { assigne_role: "equipe_service", equipe_garde: garde(shiftStart(v.cl ? new Date(fromL(v.cl)) : new Date())) } : {}), ...sgAssV(v.as) }).select("id,ref").single();
      if (data) sb.from("signalements").select("id,domaine,objet,categorie,description").eq("id", data.id).then(r => domIA("signalements", r.data));
      toast(error ? "Refusé : " + error.message : "Créé : " + data.ref + " — ajoutez vos photos et documents dans la fiche"); await draw(); if (data) sigF(data.id);
    });
    sgAlerte(V0);
  },
  sigmsg(b) {
    const s = SG.find(x => x.id == b.dataset.i); if (!s) return; const im = (SPJ[s.id] || []).filter(p => /^image\//.test(p.mime || ""));
    $("#mf").innerHTML = `<div class="row"><h2>📲 Message au Help Desk</h2><select id="sgl" style="max-width:150px"><option value="fr">🇫🇷 Français</option><option value="en">🇬🇧 English</option><option value="ar">🇲🇷 العربية</option></select></div><div class="m" id="sgts"></div><textarea id="sgt" rows="9">${E(sigMsg(s))}</textarea><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:6px 0"><button type="button" class="btn" data-a="sigwa" style="background:#25D366;border-color:#25D366;color:#fff">📲 WhatsApp</button><button type="button" class="btn" data-a="sigcp">📋 Copier le texte</button>${im.length ? `<button type="button" class="btn" data-a="sgshare" data-i="${s.id}" style="grid-column:1/-1">🖼 Partager texte + ${im.length} photo(s)</button>` : ""}</div><div class="m">Dans WhatsApp, choisissez vous-même le numéro ou le groupe du Help Desk.</div><div class="m">Après l’envoi, confirmez-le ci-dessous (l’heure d’envoi est enregistrée pour suivre les délais).</div><div class="row" style="justify-content:flex-start;gap:6px"><button type="button" class="btn p" data-a="sigenv" data-i="${s.id}">J’ai envoyé : confirmer</button><button type="button" class="btn" data-a="sigo" data-i="${s.id}">Retour</button></div>`;
    $("#md").classList.add("on"); $("#mf").onsubmit = e => e.preventDefault(); if ($("#no")) $("#no").onclick = mdClose;
    $("#sgl").onchange = () => sgMsgIA(s, $("#sgl").value); sgMsgIA(s, "fr");
  },
  async sgshare(b) { const s = SG.find(x => x.id == b.dataset.i), L = (SPJ[s.id] || []).filter(p => /^image\//.test(p.mime || "")), t = $("#sgt").value;
    try { const { data } = await sb.storage.from("signalements-pj").createSignedUrls(L.map(p => p.chemin), 600); const F = await Promise.all((data || []).map(async (x, i) => new File([await (await fetch(x.signedUrl)).blob()], "photo" + (i + 1) + ".jpg", { type: "image/jpeg" })));
      if (navigator.canShare && navigator.canShare({ files: F })) { try { await navigator.clipboard.writeText(t); } catch (e) { } await navigator.share({ files: F, text: t }); } else { toast("Partage des photos impossible sur cet appareil : texte copié, joignez les photos dans WhatsApp"); try { await navigator.clipboard.writeText(t); } catch (e) { } } } catch (x) { if (x && x.name != "AbortError") toast("Partage impossible : " + (x.message || x)); } },
  async sigcp() { try { await navigator.clipboard.writeText($("#sgt").value); toast("Message copié"); } catch (e) { $("#sgt").select(); toast("Sélectionné : copiez manuellement"); } },
  sigwa() { window.open("https://wa.me/?text=" + encodeURIComponent($("#sgt").value), "_blank"); },
  sigjust(b) { const id = +b.dataset.i; ask("Justifier le manquement", [{ k: "j", l: "Justification", t: "ta", r: 1 }], async v => { const { error } = await sb.rpc("justifier_signalement", { p_id: id, p_texte: v.j.trim() }); toast(error ? "Refusé : " + error.message : "Justification enregistrée"); await draw(); sigF(id); }); },
  sigenv(b) { const id = +b.dataset.i, t = $("#sgt").value; ask("Confirmer l’envoi", [{ k: "q", l: "Date et heure de l’envoi", t: "datetime-local", v: nowL(), r: 1 }, { k: "ca", l: "Canal", o: ["WhatsApp", "Téléphone", "E-mail", "Autre"] }, { k: "de", l: "Destinataire (nom / numéro)", r: 1 }], v => sigEvent(id, "envoi", fromL(v.q), t, null, v.ca, v.de, true)); },
  sigtech(b) { const id = +b.dataset.i, ty = b.dataset.t; ask(ty == "intervention_terminee" ? "Intervention terminée — compte rendu" : "Intervention commencée", [{ k: "q", l: "Date et heure", t: "datetime-local", v: nowL(), r: 1 }, { k: "c", l: "Compte rendu / diagnostic", t: "ta", r: 1 }], v => sigEvent(id, ty, fromL(v.q), v.c, null)); },
  sigev(b) {
    const id = +b.dataset.i, ty = b.dataset.t, q = { k: "q", l: "Date et heure (de l’événement)", t: "datetime-local", v: nowL(), r: 1 };
    if (ty == "retour") return ask("Retour du Help Desk", [{ k: "t", l: "Nature du retour", o: [["reponse", "Réponse du Help Desk"], ["bdm", "Numéro de ticket (BDM) communiqué"], ["intervention_annoncee", "Intervention annoncée"], ["intervention_programmee", "Intervention programmée"], ["intervention_commencee", "Intervention commencée"], ["intervention_terminee", "Intervention terminée"]], v: b.dataset.k || "" }, q, { k: "c", l: "Contenu / numéro BDM / précisions", t: "ta", r: 1 }, { k: "s", l: "Source (qui l’a communiqué, comment)" }], v => sigEvent(id, v.t, fromL(v.q), v.c, v.s));
    const T = { commentaire: "Commentaire", relance: "Relance envoyée", verification: "Vérification EPS", cloture: "Clôture", reouverture: "Réouverture", constat: "Date et heure du constat" };
    ask(T[ty], [q, { k: "c", l: ty == "cloture" || ty == "verification" ? "Constat / résultat" : "Contenu", t: "ta", r: ty != "constat" }, { k: "s", l: "Source / canal (facultatif)" }], v => sigEvent(id, ty, fromL(v.q), v.c, v.s));
  },
  sigbdmmod(b) { const id = +b.dataset.i, s = SG.find(x => x.id == id); if (!s) return; ask("Corriger le N° BDM", [{ k: "n", l: "Numéro BDM actuel : " + s.bdm + " — nouveau numéro", v: s.bdm, r: 1 }, { k: "m", l: "Motif de la correction (ex. erreur de saisie)", r: 1 }], async v => { const { error } = await sb.rpc("sig_bdm_modifier", { p_id: id, p_bdm: v.n.trim(), p_motif: v.m.trim() }); toast(error ? "Refusé : " + error.message : "N° BDM corrigé"); await draw(); if (SG.find(x => x.id == id)) sigF(id); }); },
  sgbdm() { SGF.bdm = "m"; SGF.st = ""; draw(); },
  sgc(b) { SGC = b.dataset.k; SGHS = ""; draw(); }, sghs(b) { SGHS = SGHS == b.dataset.k ? "" : b.dataset.k; draw(); }, sget(b) { SGF.et = SGF.et == b.dataset.k ? "" : b.dataset.k; draw(); },
  sggrp() { SGGRP = !SGGRP; draw(); }, sgir() { navGo("ir"); },
  sghist() { const L = SG.filter(x => x.bdm).sort((a, b) => new Date(b.constat_le || b.created_at) - new Date(a.constat_le || a.created_at));
    mdOpen(`<div class="row"><h2>🗂 Historique des BDM (${L.length})</h2><button type="button" class="btn" id="no">✕</button></div><div class="m">Toutes les complaintes ayant reçu un N° BDM, de la plus récente à la plus ancienne. Touchez une ligne pour ouvrir la fiche.</div><div class="sc"><table><tr><th>BDM</th><th>Date</th><th>Objet / lieu</th><th>Catégorie</th><th>État</th><th>Délai BDM</th></tr>${L.map(s => { const e = sgEtat(s), env = firstEv(s.id, "envoi")?.quand; return `<tr data-a="sigo" data-i="${s.id}" style="cursor:pointer"><td><b>${E(s.bdm)}</b></td><td>${dt(s.constat_le || s.created_at)}</td><td><b>${E(s.objet)}</b><div class="m">${E(s.zone || "")}</div></td><td>${E(s.categorie)}</td><td><span class="bd ${SG_ET[e][1]}">${SG_ET[e][0]}</span></td><td class="m">${env ? dur(env, firstEv(s.id, "bdm")?.quand) : "—"}</td></tr>`; }).join("") || '<tr><td colspan="6" class="m">Aucune BDM.</td></tr>'}</table></div>`); $("#no").onclick = mdClose; },
  sgmaj(b) { const id = +b.dataset.i, s = SG.find(x => x.id == id); if (!s) return; const hd = sgCan(s) == "helpdesk";
    ask("Mettre à jour — " + (s.bdm ? "BDM " + s.bdm : s.ref), [{ k: "e", l: "Nouvel état", o: [["en_cours", "▶ En cours"], ["en_attente", "⏸ En attente (empêchement / contrainte)"], ["cloturee", "✅ Clôturée"]], v: s.attente_le ? "en_cours" : s.statut == "en_cours" ? "cloturee" : "en_cours" }, { k: "m", l: "Motif (obligatoire si « En attente ») ou commentaire", t: "ta" }, ...(hd && !s.bdm ? [{ k: "b", l: "N° de complainte BDM fourni par le Help Desk (si reçu)" }, { k: "q", l: "Heure de réception du N° BDM", t: "datetime-local", v: nowL() }] : [])],
      async v => { if (v.e == "en_attente" && !String(v.m || "").trim()) return toast("Indiquez le motif de la mise en attente");
        if (v.b && v.b.trim()) { const r = await sb.rpc("sig_event", { p_id: id, p_type: "bdm", p_quand: v.q ? fromL(v.q) : new Date().toISOString(), p_contenu: v.b.trim(), p_source: null, p_canal: null, p_dest: null, p_confirme: false }); if (r.error) return toast("BDM refusé : " + r.error.message); }
        const { error } = await sb.rpc("sig_maj", { p_id: id, p_etat: v.e, p_motif: v.m || "" }); toast(error ? "Refusé : " + error.message : "Mis à jour"); await draw(); if (SG.find(x => x.id == id)) sigF(id); }); },
  sgpb(b) { const id = +b.dataset.i; ask("⚠️ J’ai un problème", [{ k: "t", l: "Nature du problème", o: ["Pas de connexion / réseau", "Accès refusé / zone fermée", "Manque de produit ou de matériel", "Manque de personnel", "Zone occupée (passagers, travaux)", "Autre contrainte"] }, { k: "c", l: "Précision (facultatif)", t: "ta" }],
      async v => { const { error } = await sb.rpc("sig_probleme", { p_id: id, p_type: v.t, p_texte: v.c || "" }); toast(error ? "Refusé : " + error.message : "Problème signalé : le responsable et les superviseurs sont prévenus"); await draw(); if (SG.find(x => x.id == id)) sigF(id); }); },
  fiche(b) { fiche(b.dataset.m); },
  fxk(b) { if (!FC) return; const k = b.dataset.k, on = b.classList.contains("on"); ficheDraw(on ? null : k); if (!on) $("#fx").scrollIntoView({ behavior: "smooth", block: "nearest" }); },
  fgo(b) { $("#md").classList.remove("on"); if (!(ACC[ME.role] || []).includes("eff")) return toast("Annuaire non accessible à votre profil"); F = { q: "", eq: b.dataset.eq || "", sv: b.dataset.sv || "", st: "", bd: "" }; navGo("eff"); },
  async telok(b) { const m = b.dataset.m; const { error } = await sb.from("agents").update({ tel_a_verifier: false }).eq("matricule", m); if (error) return toast("Refusé : " + error.message); const a = AG.find(x => x.matricule == m); if (a) a.tel_a_verifier = false; toast("Numéro confirmé"); mdClose(); draw(); },
  async embsave() { const v = $("#fxe").value || null, m = FC.a.matricule; const { error } = await sb.from("agents").update({ date_embauche: v }).eq("matricule", m); if (error) return toast("Refusé : " + error.message); FC.a.date_embauche = v; const x = AG.find(y => y.matricule == m); if (x) x.date_embauche = v; toast("Date d’embauche enregistrée"); ficheDraw("emb"); },
  async suisave() { const m = FC.a.matricule, o = { matricule: m, etat: $("#fxs").value, note: $("#fxn").value.trim() || null, maj: new Date().toISOString(), par_nom: ME.nom }; const { data, error } = await sb.from("suivi_absences").upsert(o).select().single(); if (error) return toast("Refusé : " + error.message); FC.sv = data; if (PSD) PSD.sui[m] = data; toast("Suivi enregistré"); ficheDraw("suivi"); if (NAV == "pres" && PM == "suivi") draw(); },
  pmode(b) { PM = b.dataset.v || ""; draw(); },
  sfet(b) { SF.et = b.dataset.v || ""; draw(); setTimeout(() => document.querySelector("#mn .sc")?.scrollIntoView({ behavior: "smooth", block: "start" }), 300); },
  pnj(b) { NJDAY=b?.dataset.day || ""; NJFOCUS=b?.dataset.mat || ""; PMB = PM; PM = "nj"; NAVH.push("pres"); try { history.pushState({ eps: NAVH.length }, ""); } catch (e) { } draw(); },
  sf(b) { SF[b.dataset.k] = b.dataset.v; if (b.dataset.k == "dp") { SF.g = ""; SF.sv = ""; } draw(); },
  tday(b) { TD = +b.dataset.i; draw(); },
  tfl(b) { TFL = b.dataset.v; draw(); },
  tind(b) {
    const id = +b.dataset.i, t = TK.find(x => x.id == id), cargo = t && /^LDM/.test(t.titre || "");
    ask("Message indisponible", [{ k: "q", l: "Qu’est-ce qui n’a pas été envoyé ?", o: cargo ? [["LDM non envoyé", "LDM non envoyé (vol cargo)"]] : [["PSM et LDM non envoyés", "PSM et LDM non envoyés"], ["PSM non envoyé", "PSM non envoyé"], ["LDM non envoyé", "LDM non envoyé"]] }, { k: "c", l: "Précision (facultatif)" }], async v => {
      const { error } = await sb.rpc("tache_statut", { p_id: id, p_statut: "fait", p_comm: "Indisponible : " + v.q + (v.c ? " — " + v.c : "") });
      toast(error ? "Refusé : " + error.message : "Noté : " + v.q); if (!error) $("#md").classList.remove("on"); draw();
    });
  },
  async vmcc(b) { const id = +b.dataset.i, t = TKX[id] || {}, f = vmF(t);
    if (b.dataset.k == "ok") { const { error } = await sb.rpc("tache_cloturer", { p_id: id, p_texte: "Cônes et cales en place" + (f.poste ? " au poste " + f.poste : "") }); if (error) return toast("Refusé : " + error.message); toast("Cônes et cales en place"); return ACT.tfiche({ dataset: { i: id } }); }
    const P = [...new Set([f.poste, ...((vmV(t).insuffisant || {}).postes || [])].filter(Boolean).map(String))], x = { postes: P.slice(), cones: 0, cales: 0 };
    mdOpen(`<div class="row"><button type="button" class="btn" id="no">← Retour</button><b>⚠ Cônes et cales insuffisants</b><span></span></div><div class="m">${E(f.numero || "")} · arrivée ${vmH(f.heure_vol)}</div>
<label>Positions à préparer</label><div id="vmP" style="display:flex;flex-wrap:wrap;gap:6px"></div><div class="row" style="gap:6px;margin-top:6px"><input id="vmPa" placeholder="Autre poste (n°)" inputmode="numeric" style="flex:1"><button type="button" class="btn" id="vmPb">＋ Ajouter</button></div>
<div class="fc"><div><label>Cônes manquants</label><input id="vmCo" type="number" min="0" inputmode="numeric" value="0"></div><div><label>Cales manquantes</label><input id="vmCa" type="number" min="0" inputmode="numeric" value="0"></div></div>
<label>Message à l’équipe rampe AFROPORT</label><div id="vmM" class="card" style="margin:0;white-space:pre-wrap;background:#e7f8ee;border-color:#b7e4c7"></div>
<div class="row" style="gap:6px"><button type="button" class="btn" id="vmCp" style="flex:1;justify-content:center">📋 Copier</button><a class="btn p" id="vmWa" target="_blank" rel="noopener" style="flex:1;justify-content:center;background:#1FA855;border-color:#1FA855">Ouvrir WhatsApp</a></div>
<button type="button" class="btn p" id="vmOk" style="width:100%;justify-content:center">Enregistrer le signalement</button>`);
    const maj = () => { x.cones = +$("#vmCo").value || 0; x.cales = +$("#vmCa").value || 0; $("#vmP").innerHTML = P.map(p => `<button type="button" class="btn ${x.postes.includes(p) ? "p" : ""}" data-vp="${E(p)}" style="padding:6px 12px">Poste ${E(p)}</button>`).join("") || '<span class="m">Ajoutez le poste concerné.</span>';
      document.querySelectorAll("[data-vp]").forEach(q => q.onclick = () => { const p = q.dataset.vp; x.postes = x.postes.includes(p) ? x.postes.filter(y => y != p) : [...x.postes, p]; maj(); });
      const m = vmMsgCC(t, x); $("#vmM").textContent = m; $("#vmWa").href = "https://wa.me/?text=" + encodeURIComponent(m); };
    maj(); $("#vmCo").oninput = $("#vmCa").oninput = maj; $("#vmPb").onclick = () => { const p = $("#vmPa").value.trim(); if (p && !P.includes(p)) { P.push(p); x.postes.push(p); } $("#vmPa").value = ""; maj(); };
    $("#vmCp").onclick = () => ACT.msgcopy({ dataset: { t: vmMsgCC(t, x) } }); $("#no").onclick = () => ACT.tfiche({ dataset: { i: id } });
    $("#vmOk").onclick = async () => { if (!x.postes.length) return toast("Choisissez au moins un poste"); const { error } = await sb.rpc("tache_val", { p_id: id, p_val: { insuffisant: { ...x, le: new Date().toISOString(), par: ME.nom } } }); if (error) return toast("Refusé : " + error.message); toast("Signalement enregistré : envoyez le message à l’équipe rampe"); ACT.tfiche({ dataset: { i: id } }); }; },
  vmccmsg(b) { const t = TKX[+b.dataset.i] || {}; vmShare(vmMsgCC(t, vmV(t).insuffisant || {})); },
  async vmdp(b) { const id = +b.dataset.i, t = TKX[id] || {}, L = t.agents_mobilises || []; if (!L.length) { toast("Choisissez d’abord les agents placés"); return ACT.tmob({ dataset: { i: id } }); }
    const { error } = await sb.rpc("tache_cloturer", { p_id: id, p_texte: "Dispatching confirmé : " + L.map(a => a.m + (a.n ? " " + a.n : "")).join(", ") }); if (error) return toast("Refusé : " + error.message); toast("Dispatching confirmé"); ACT.tfiche({ dataset: { i: id } }); },
  async vmwc(b) { const id = +b.dataset.i, t = TKX[id] || {}, n = +($("#vmWn") || {}).value || 0, L = t.agents_mobilises || [];
    await sb.rpc("tache_val", { p_id: id, p_val: { prepares: n } });
    const { error } = await sb.rpc("tache_cloturer", { p_id: id, p_texte: `${n} fauteuil(s) préparé(s)` + (L.length ? " · agents : " + L.map(a => a.m).join(", ") : "") }); if (error) return toast("Refusé : " + error.message); toast("Fauteuils prêts"); ACT.tfiche({ dataset: { i: id } }); },
  async faupart(b) { const { data } = await sb.from("fauteuils_situations").select("message,jour").eq("jour", b.dataset.j).order("saisi_le", { ascending: false }).limit(1).maybeSingle(); if (!data || !data.message) return toast("Aucune situation enregistrée pour ce jour : remplissez-la d’abord"); vmShare(String(data.message).replace(/\n*EPS[^\n]*$/i, "")); },
  async tst(b) { const w = b.dataset.w, go = async c => { const { error } = await sb.rpc("tache_statut", { p_id: +b.dataset.i, p_statut: w, p_comm: c || null }); toast(error ? "Refusé : " + error.message : "Tâche : " + TS[w]); if (!error) { $("#md").classList.remove("on"); if (TFL && TFL != w) TFL = "a_faire"; } draw(); }; if (w == "annule") ask("Motif d’annulation", [{ k: "c", l: "Motif", r: 1 }], v => go(v.c)); else go(); },
  temp(b) {
    const id = +b.dataset.i, t = TK.find(x => x.id == id);
    ask("Signaler un empêchement", [{ k: "x", l: "Empêchement ou contrainte (ce qui bloque, depuis quand, ce dont vous avez besoin)", t: "ta", r: 1 }], async v => {
      const tx = v.x.trim(); if (!tx) return;
      const { error } = await sb.from("taches_notes").insert({ tache_id: id, type: "justification", texte: "⚠ Empêchement : " + tx, auteur_nom: ME.nom });
      if (error) return toast("Refusé : " + error.message);
      await sb.rpc("tache_statut", { p_id: id, p_statut: t ? t.statut : "a_faire", p_comm: "⚠ Empêchement : " + tx });
      toast("Empêchement signalé"); draw();
    });
  },
  async tdel(b) { if (!confirm("Supprimer cette tâche ?")) return; const { error } = await sb.from("taches").delete().eq("id", +b.dataset.i); toast(error ? "Refusé : " + error.message : "Tâche supprimée"); draw(); },
  async tnew() { if (tsAuteur()) return tsNew(); return ACT.tnewReg(); },
  async tnewReg() {
    const eqs = [...new Set(AG.map(a => a.equipe))].filter(Boolean).sort(), priv = ["direction", "responsable_ops", "coordinateur_ops", "superviseur_principal", "superviseur_nettoyage", "superviseur_bagages"].includes(ME.role);
    const co = priv ? ((await sb.rpc("destinataires_taches")).data || []) : [];
    ask("Nouvelle tâche", [
      { k: "ca", l: "1. Catégorie", o: [["", "— Choisir —"]].concat(SG_CATL.filter(x => !/^Externe/.test(x[1])).map(x => [x[0], x[1].replace("Interne — ", "")]).concat([["Réunion / administration", "Réunion / administration"], ["Évaluation", "Évaluation"], ["Planification / information", "Planification / information"], ["Intervention technique", "Intervention technique"]])) },
      { k: "ti", l: "Tâche (déduite des détails si vous dictez)", r: 1 }, { k: "de", l: "Détails (dictez ou écrivez)", t: "ta", obj: "ti" },
      { k: "as", l: "Assigner à", o: [["", priv ? "— Personne (équipe / général) —" : "— Moi-même —"]].concat(ME.exclu_destinataire ? [] : [["me", "Moi-même"]]).concat(co.filter(c => c.id != UID).map(c => [c.id, c.nom + " — " + (RL[c.role] || c.role)])) },
      { k: "j", l: "Date", t: "date", v: dstr(TD), r: 1 }, { k: "e", l: "Délai : date et heure limite (facultatif)", t: "datetime-local" }, { k: "h", l: "Heure (ex. 14h30)" },
      { k: "ci", l: "Équipe concernée", o: [["", "— Toutes / non précisée —"], ...eqs] },
      { k: "q", l: "Agent précis (ID ou nom, facultatif)" }, { k: "li", l: "Lieu / zone" },
      { k: "pr", l: "Priorité", o: [["normale", "Normale"], ["haute", "Haute"]] },
      { k: "n", l: "Répéter sur … jours (1 = une seule fois)", t: "number", v: "1" },
      { k: "tst", l: "🧪 Test ?", o: [["", "Non — tâche réelle"], ["1", "Oui — c’est un essai"]] }
    ], async v => {
      if (!v.ca) return toast("Choisissez d’abord la catégorie");
      let m = null; if (v.q.trim()) { const r = findAg(v.q); if (r.length != 1) return toast(r.length ? "Plusieurs agents : précisez avec l’ID" : "Agent introuvable"); m = r[0].matricule; }
      const au = v.as == "me" || (!priv && !v.as) ? UID : v.as || null, n = Math.min(Math.max(+v.n || 1, 1), 31), rows = [];
      for (let i = 0; i < n; i++) rows.push({ test: v.tst == "1", titre: v.ti.trim(), description: v.de.trim() || null, categorie: v.ca, jour: ymd(new Date(v.j + "T00:00:00Z").getTime() + i * 864e5), heure: v.h.trim() || null, echeance: v.e && n == 1 ? fromL(v.e) : null, cible: v.ci || null, assigne_matricule: m, assigne_uid: au, lieu: v.li.trim() || null, priorite: v.pr });
      const { data: TI, error } = await sb.from("taches").insert(rows).select("id,domaine,titre,description,categorie"); if (!error) domIA("taches", TI); toast(error ? "Refusé : " + error.message : n > 1 ? n + " tâches créées" : "Tâche créée"); draw();
    });
  },
  mf(b) { MF = +b.dataset.i; draw(); },
  anew() { ask("Nouvel article", [{ k: "n", l: "Nom de l’article", r: 1 }, { k: "c", l: "Catégorie", o: DOT_CAT }, { k: "u", l: "Unité (pièce, carton, litre…)", v: "pièce" }, { k: "s", l: "Seuil d’alerte stock bas", t: "number", v: "0" }], async v => { const { error } = await sb.from("articles").insert({ nom: v.n.trim(), categorie: v.c || null, unite: v.u.trim() || "pièce", seuil: +v.s || 0 }); toast(error ? "Refusé : " + error.message : "Article ajouté"); draw(); }); },
  mnew() { ask("Entrée / sortie de stock", [{ k: "m", l: "Magasin", o: MG.map(x => [x.id, x.nom]) }, { k: "a", l: "Article", o: AR.map(x => [x.id, x.nom + " (" + x.unite + ")"]) }, { k: "t", l: "Type", o: [["entree", "Entrée"], ["sortie", "Sortie"]] }, { k: "q", l: "Quantité", t: "number", r: 1 }, { k: "j", l: "Date", t: "date", v: today() }, { k: "x", l: "Fournisseur (entrée) / bénéficiaire (sortie)" }, { k: "o", l: "Note" }], async v => { const { error } = await sb.from("mouvements_stock").insert({ magasin_id: +v.m, article_id: +v.a, type: v.t, quantite: +v.q, jour: v.j, tiers: v.x || null, note: v.o || null }); toast(error ? "Refusé : " + error.message : "Mouvement enregistré"); draw(); }); },
  async bnew(b) { const d = b?.dataset || {}; if (!MG.length || !AR.length) { const [m, a] = await Promise.all([sb.from("magasins").select("*").order("central", { ascending: false }).order("id"), sb.from("articles").select("*").eq("actif", true).order("nom")]); MG = m.data || []; AR = a.data || []; }
    besoinForm(d); },
  bgrp(b) { const g = b.dataset.g, w = b.dataset.w, L = BL.filter(x => x.groupe == g && x.statut == (w == "servir" ? "approuve" : "demande")); if (!L.length) return;
    const go = async c => { let k = 0; for (const x of L) { const { error } = await sb.rpc("besoin_decider", { p_id: x.id, p_action: w, p_comm: c || null }); if (!error) k++; } toast(k + " article(s) mis à jour"); bRefresh(); };
    if (w == "refuser") ask("Motif du refus", [{ k: "c", l: "Motif", r: 1 }], v => go(v.c)); else go(); },
  bdec(b) { const w = b.dataset.w, id = +b.dataset.i, go = async c => { const { error } = await sb.rpc("besoin_decider", { p_id: id, p_action: w, p_comm: c || null }); toast(error ? "Refusé : " + error.message : "Besoin mis à jour"); bRefresh(); }; if (w == "refuser") ask("Motif du refus", [{ k: "c", l: "Motif", r: 1 }], v => go(v.c)); else go(); },
  pfgo() { const a = $("#pf1").value, b = $("#pf2").value; if (!a || !b || a > b) return toast("Période invalide"); PF = { d: a, f: b, m: $("#pfm") ? $("#pfm").value : "" }; draw(); },
  pfset(b) { const k = b.dataset.k, m = PF?.m || ""; PF = k == "c14" ? { d: dstr(-7), f: dstr(6), m } : k == "j30" ? { d: dstr(-30), f: dstr(0), m } : k == "j0" ? { d: dstr(0), f: dstr(0), m } : k == "j3" ? { d: dstr(-2), f: dstr(0), m } : k == "j7" ? { d: dstr(-6), f: dstr(0), m } : k == "mc" ? { ...moisC(), m } : { d: today().slice(0, 8) + "01", f: ymd(new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth() + 1, 0))), m }; draw(); },
  vd(b) { VD = +b.dataset.i; draw(); },
  tq(b) { TQ = b.dataset.k; draw(); },
  eqetat(b) { const e = EQ.find(x => x.id == b.dataset.i); ask("État — " + e.code + " " + e.designation, [{ k: "e", l: "État", o: Object.entries(EQE), v: e.etat }, { k: "o", l: "Observation / diagnostic", t: "ta", v: e.observation }], async v => { const { error } = await sb.from("equipements").update({ etat: v.e, observation: v.o.trim() || null }).eq("id", e.id); toast(error ? "Refusé : " + error.message : "État mis à jour"); await draw(); }); },
  eqint(b) { const id = b.dataset.i, ty = b.dataset.t || "inspection", iv = b.dataset.v;
    ask("Compte rendu d’intervention", [{ k: "q", l: "Matériel", o: EQ.map(e => [e.id, e.code + " — " + e.designation]), v: id }, { k: "t", l: "Type", o: Object.entries(IVTT), v: ty }, { k: "d", l: "Date et heure de réalisation", t: "datetime-local", v: nowL(), r: 1 }, { k: "rf", l: "Références des tâches / missions concernées (obligatoire — ex. 012, 015)", r: 1 }, { k: "mo", l: "Nature du compte rendu", o: [["realisation", "Compte rendu de réalisation"], ["retard", "Justification de retard"], ["obstacle", "Obstacle empêchant l’intervention"]] }, { k: "c", l: "Compte rendu / diagnostic (dictée possible, recommandé)", t: "ta" }, { k: "e", l: "État du matériel après l’intervention", o: [["", "— inchangé —"], ...Object.entries(EQE)] }], async v => {
      const nums = [...new Set(String(v.rf).match(/\d+/g) || [])].map(x => String(+x).padStart(3, "0")), yr = new Date().getUTCFullYear(), refs = nums.map(x => "EPS/OPS/TCH/" + yr + "/" + x);
      if (!refs.length) return toast("Indiquez au moins une référence de tâche (ex. 012)");
      const ck = await sb.from("taches").select("ref").in("ref", refs); const ok = (ck.data || []).map(x => x.ref), bad = refs.filter(x => !ok.includes(x)); if (bad.length) return toast("Référence(s) introuvable(s) : " + bad.map(x => x.slice(-3)).join(", "));
      const row = { equipement_id: +v.q, type: v.t, statut: "faite", date_realisee: fromL(v.d), compte_rendu: v.c.trim() || null, etat_resultant: v.e || null, auteur_nom: ME.nom, taches_refs: refs, motif: v.mo };
      let r = iv ? await sb.from("interventions").update(row).eq("id", +iv) : await sb.from("interventions").insert(row);
      if (!r.error && v.e) r = await sb.from("equipements").update({ etat: v.e, observation: (v.c.trim() || "Mis à jour après intervention").slice(0, 200) }).eq("id", +v.q);
      toast(r.error ? "Refusé : " + r.error.message : "Compte rendu enregistré"); await draw(); }); },
  eqplan() { ask("Planifier une intervention", [{ k: "q", l: "Matériel", o: EQ.map(e => [e.id, e.code + " — " + e.designation]) }, { k: "t", l: "Type", o: Object.entries(IVTT) }, { k: "d", l: "Date prévue", t: "date", v: today(), r: 1 }, { k: "c", l: "Note (facultatif)", t: "ta" }], async v => { const { error } = await sb.from("interventions").insert({ equipement_id: +v.q, type: v.t, statut: "planifiee", date_prevue: v.d, compte_rendu: v.c.trim() || null, auteur_nom: ME.nom }); toast(error ? "Refusé : " + error.message : "Intervention planifiée"); await draw(); }); },
  async eqfiche(b) {
    const e = EQ.find(x => x.id == b.dataset.i), { data: h } = await sb.from("equipement_historique").select("*").eq("equipement_id", e.id).order("le", { ascending: false }).limit(12), iv = IVT.filter(i => i.equipement_id == e.id).slice(0, 12);
    $("#mf").innerHTML = `<div class="row"><h2>${E(e.code)} — ${E(e.designation)}</h2><span class="bd ${EQB[e.etat]}">${EQE[e.etat]}</span></div><div class="m">${E(e.categorie)} · ${E(e.lieu) || "affectation à renseigner"} · inspection / ${e.insp_jours} j · entretien / ${e.entretien_jours} j</div>${e.observation ? `<div>${E(e.observation)}</div>` : ""}
<h2 style="margin-top:6px">Interventions</h2>${iv.map(i => `<div class="li" style="align-items:flex-start"><div><b>${IVTT[i.type]}</b> <span class="bd ${i.statut == "faite" ? "ok" : "info"}">${IVS[i.statut]}</span><div class="m">${E(i.compte_rendu) || "—"} · ${E(i.auteur_nom || "")}</div></div><div class="m" style="white-space:nowrap">${i.date_realisee ? dmy(i.date_realisee) : i.date_prevue ? fd(i.date_prevue) : ""}</div></div>`).join("") || '<div class="m">Aucune.</div>'}
<h2 style="margin-top:6px">Historique de l’état</h2>${(h || []).map(x => `<div class="li"><div><span class="bd ${EQB[x.etat]}">${EQE[x.etat]}</span> <span class="m">${E(x.note) || ""} · ${E(x.par || "")}</span></div><div class="m" style="white-space:nowrap">${dmy(x.le)} ${hm(new Date(x.le))}</div></div>`).join("") || '<div class="m">—</div>'}
<div class="row" style="justify-content:flex-end"><button type="button" class="btn" id="no">Fermer</button></div>`;
    $("#no").onclick = () => $("#md").classList.remove("on"); $("#mf").onsubmit = ev => ev.preventDefault(); $("#md").classList.add("on"); },
  tview(b) { TV = b.dataset.k; draw(); },
  tdem(b) { tInterv(+b.dataset.i); }, tinterv(b) { tInterv(+b.dataset.i); },
  tclo(b) { tCloture(+b.dataset.i); },
  async tanx(id, v) { const { error } = await sb.rpc("tache_lieu", { p_id: id, p_lieu: v }); if (error) return toast("Refusé : " + error.message); if (TKX[id]) { TKX[id].lieu = v; TKX[id].titre = "Grand ménage des bâtiments annexes — " + v; } toast("Bâtiment : " + v); },
  async tgo(b) { const id = +b.dataset.i, t = TKX[id] || TK.find(x=>x.id==id); const { error } = await sb.rpc("tache_statut", { p_id: id, p_statut: "en_cours", p_comm: null }); if (error) return toast("Refusé : " + error.message); if (t) { t.statut = "en_cours"; tEtapeOuvrir(t); } draw(); },
  tetape(b) { const t=TKX[+b.dataset.i] || TK.find(x => x.id == +b.dataset.i); if (t) tEtapeOuvrir(t); },
  tgonav(b) { mdClose(); navGo(b.dataset.k); },
  tgoappel(b) { mdClose(); apOpen(b.dataset.e, b.dataset.m).catch(e => toast("Erreur : " + e.message)); },
  tremo(b) { tRemontee(+b.dataset.i); },
  async tras(b) { const id = +b.dataset.i, { count } = await sb.from("taches_remontees").select("id", { count: "exact", head: true }).eq("tache_id", id).neq("nature", "ras");
    if (count) return toast(count + " remontée(s) déjà enregistrée(s) : utilisez « Clôturer »");
    if (!confirm("Confirmer : rien à signaler pendant ce shift (RAS) ?")) return; const pos = await tPos(); const { error } = await sb.rpc("tache_cloturer", { p_id: id, p_texte: "RAS — rien à signaler", p_lieu: null, p_lat: pos?.lat ?? null, p_lon: pos?.lon ?? null, p_ras: true }); toast(error ? "Refusé : " + error.message : "RAS enregistré"); mdClose(); draw(); },
  tvoir(b) { tVoir(+b.dataset.i); },
  async tfiche(b) {
    const id = +b.dataset.i, { data: t } = await sb.from("taches").select("*").eq("id", id).single();
    if (!t||!epsVisible(t)) return toast("Tâche indisponible"); TKX[id] = t; if (t.speciale) return tsOuvrir(t);
    if(t.modele===AS_MODEL&&t.statut!=="annule"){
      if(!asCan())return toast("Situation indisponible pour ce compte.");
      if(t.statut==="fait"||asShift(t.jour))return asOpen(t.jour).catch(e=>toast(e.message));
      mdOpen(`<h2>Situation du staff · ASECNA</h2><p>${asDate(t.jour)} · 08h00 – 16h00</p><p>Appel à 08h00 · Échéance 08h30</p><button id="no" type="button" class="btn" >Fermer</button>`); $("#no").onclick=mdClose;return;
    }
    const [{ data: N }, { data: PJ }, { data: HD }] = await Promise.all([sb.from("taches_notes").select("*").eq("tache_id", id).order("created_at"), sb.from("taches_pj").select("phase").eq("tache_id", id), sb.from("signalements").select("id,ref,bdm,statut,objet").eq("tache_id", id).then(x => x, () => ({ data: [] }))]);
    if (!t.vu_le && t.cree_par != UID && t.statut != "fait") sb.rpc("tache_vu", { p_id: id }).then(() => { }, () => { });
    const ec = t.echeance ? new Date(t.echeance).getTime() : null, fin = t.cloture_le || t.fait_le, rp = t.statut == "fait" ? await tRapport(t).catch(() => null) : null, dh = d => `${dmy(d)} à ${hm(new Date(d))}`;
    const retard = ec && (fin ? new Date(fin).getTime() > ec : t.statut != "annule" && Date.now() > ec), dur = m => (m >= 60 ? Math.floor(m / 60) + " h " : "") + (m % 60) + " min";
    const BLC = t.statut == "fait" ? `<div class="card" style="margin:6px 0;padding:8px 10px;border-left:4px solid #15803d">${t.demarre_le ? `<div class="li" style="padding:3px 0"><span class="m" style="white-space:nowrap">▶ Commencée</span><b>${dh(t.demarre_le)}${t.demarre_nom ? " · " + E(t.demarre_nom) : ""}</b></div>` : ""}${fin ? `<div class="li" style="padding:3px 0"><span class="m" style="white-space:nowrap">✓ Terminée</span><b>${dh(fin)} · ${E(t.cloture_nom || (/appel/i.test(t.cloture_texte || t.maj_nom || "") ? "via l’appel dans l’application" : rp || /jotform/i.test(t.maj_nom || "") ? "via le formulaire Jotform (rapport reçu)" : /^syst/i.test(t.maj_nom || "") || !t.maj_nom ? "automatique" : t.maj_nom))}</b></div>` : ""}${rp ? `<div class="li" style="padding:3px 0"><span class="m" style="white-space:nowrap">📄 Rapport reçu</span><span style="text-align:right"><b>${dh(rp.le)}</b>${rp.pdf ? ` · <a class="lk" href="${E(rp.pdf)}" target="_blank" rel="noopener"><b style="white-space:nowrap">Ouvrir le rapport ↗</b></a>` : ""}</span></div>` : ""}${ec && fin ? `<div class="li" style="padding:3px 0"><span class="m">Délai ${hm(new Date(ec))}</span><span class="bd ${retard ? "bad" : "ok"}">${retard ? "en retard de " + dur(Math.round((new Date(fin).getTime() - ec) / 6e4)) : "dans les délais"}</span></div>` : ""}</div>` : "";
    const NT = { info: "Information", clarification: "Question / clarification", justification: "Justification", compte_rendu: "Compte rendu", empechement: "Empêchement / contrainte" };
    /* écran d’exécution unifié : ① Démarrer → ② Exécuter → ③ Compte rendu ; un seul bouton principal, le reste dans « ⋯ Plus » */
    const ouv = t.statut == "a_faire" || t.statut == "en_cours", phy = tPhy(t), nav0 = (PJ || []).filter(x => x.phase == "avant").length, eq = tEq(t) || t.assigne_equipe || null, mob = t.agents_mobilises || null;
    const rest = ec && ouv ? Math.round((ec - Date.now()) / 6e4) : null, B = (a, l, c, x = "") => `<button type="button" class="btn${c ? " " + c : ""}" data-a="${a}" data-i="${id}" ${x}>${l}</button>`;
    const nomRapport = t.modele === "rapport_shift" && shrDate(t.jour) && SHRR.includes(ME.role) ? "Rapport du shift du " + shmPeriod(t.jour) : "";
    const prim = nomRapport && t.statut !== "annule" ? B("tshiftrep","Ouvrir le rapport interne","p tbig",`data-j="${E(t.jour)}" data-sv="M"`) + (!ouv ? B("tvoir","Consulter la clôture") : "") : VMT(t) && ouv ? "" : !ouv ? (t.statut == "fait" ? (CTLM.test(t.modele || "") ? B("tctl", "🔎 Voir le contrôle", "p tbig") : DISTM(t) ? B("tdist", "🔎 Voir les quantités sorties", "p tbig") : B("tvoir", "🔎 Consulter la clôture", "p tbig")) : "") : TEE(t) ? EEBTN(t)
      : CTLM.test(t.modele || "") ? B("tctl", t.statut == "a_faire" ? "▶ Remplir le contrôle du matériel" : "▶ Continuer le contrôle", "p tbig")
      : DISTM(t) ? B("tdist", !(t.fiche_val && t.fiche_val.sortie) ? "📦 Saisir les quantités sorties" : t.fiche_val.sortie.uid != UID && (!t.fiche_val.sortie.dest_uid || t.fiche_val.sortie.dest_uid == UID) ? "📦 Confirmer la réception" : "📦 Voir la distribution (réception en attente)", "p tbig")
      : t.statut == "a_faire" ? B(TINT(t) ? "tdem" : TMEN(t) ? "tmen" : tEtape(t) ? "tgo" : "tst", "▶ Démarrer", "p tbig", `data-w="en_cours"`)
      : TREM(t) ? `<div class="row" style="gap:6px">${B("tremo", "➕ Remonter", "p")}${B("tras", "✓ RAS")}${B("tclo", "Clôturer", "w")}</div>`
      : TINT(t) ? B("tinterv", "▶ Reprendre / clôturer l’intervention", "p tbig")
      : tEtape(t) ? B("tetape", "▶ Ouvrir l’étape", "p tbig")
      : B("tclo", "Passer au compte rendu ›", "p tbig");
    const compact=epNormal(t)&&ouv&&!VUE;
    const plus = [compact?"":B("tnote", "💬 Question, information ou justification", "", ""),
      !compact && ouv && !TMG.includes(ME.role) ? B("temp", "⚠️ Signaler un empêchement") : "",
      t.statut == "en_cours" && String(t.modele || "").startsWith("psm:") ? B("tind", "🙅 Indisponible") : "",
      t.statut == "en_cours" && tEtape(t) ? B("tclo", "✓ Terminer avec un compte rendu") : "",
      t.statut == "fait" ? "" : B("tvoir", "🕘 Historique, photos et échanges"),
      ouv && TMG.includes(ME.role) ? B("tst", "Annuler la tâche", "", `data-w="annule"`) : "",
      !ouv && (TMG.includes(ME.role) || t.statut == "fait") ? B("tst", "Rouvrir", "", `data-w="a_faire"`) : "",
      TMG.includes(ME.role) ? B("tdel", "Supprimer", "d") : ""].filter(Boolean).join("");
    const stp = (n, l, k) => `<div class="tstp ${k}"><i></i>${n} ${l}</div>`, sx = t.statut == "fait" ? 3 : t.statut == "en_cours" ? 2 : 1;
    const mobTxt = mob && mob.length ? mob.map(a => E(a.m + " " + a.n)).join(" · ") : "";
    $("#mf").innerHTML = `<div class="row" style="align-items:flex-start"><div style="flex:1"><div class="row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap"><span class="bd info">${t.modele ? "Régulière" : "Tâche"}${t.categorie ? " · " + E(t.categorie) : ""}</span><span class="bd ${retard && t.statut != "fait" ? "bad" : TB[t.statut]}">${E(epLabel(t))}${retard && t.statut != "fait" ? " · en retard" : t.statut == "en_cours" && t.demarre_le ? " · " + hm(new Date(t.demarre_le)) : ""}</span></div><h2 style="margin:6px 0 0">${E(nomRapport || t.titre)}</h2></div><button type="button" class="btn" id="no">← Retour</button></div>
${t.statut == "annule" || epNormal(t) ? "" : `<div class="tstps">${stp("①", sx > 1 ? "Démarré" : "Démarrer", sx > 1 ? "d" : "a")}${stp("②", sx > 2 ? "Exécuté" : "Exécuter", sx > 2 ? "d" : sx == 2 ? "a" : "")}${stp("③", "Compte rendu", sx == 3 ? "d" : "")}</div>`}
<div class="tkv"><span>Pour</span><b>${t.assigne_nom ? "👤 " + E(t.assigne_nom) : t.cible ? "👥 " + E(t.cible) : "—"}</b>${t.echeance || t.heure ? `<span>Échéance</span><b>${t.echeance ? dmy(t.echeance) + " " + hm(new Date(t.echeance)) : E(t.heure)}${rest != null ? ` · <span style="color:${rest < 0 ? "#e11d48" : "inherit"}">${rest < 0 ? "dépassée de " + dur(-rest) : "dans " + dur(rest)}</span>` : ""}</b>` : ""}${t.lieu ? `<span>Lieu</span><b>📍 ${E(t.lieu)}</b>` : ""}<span>Créée par</span><b>${E(t.cree_nom || "système")}</b><span>N°</span><b>${E(t.ref || "tâche système")} · jour ${fd(t.jour)}</b></div>
${t.description ? `<div class="tcons">${E(t.description)}</div>` : ""}${t.modele == "n_gm_annexes" ? `<div class="card" style="margin:6px 0;padding:10px"><b>🏢 Bâtiment annexe</b><select id="tAnx" ${ouv ? "" : "disabled"} style="width:100%;margin-top:6px"><option value="">— Choisir le bâtiment —</option>${ANNEXES.map(x => `<option ${t.lieu == x ? "selected" : ""}>${x}</option>`).join("")}</select><div class="m">${t.lieu ? "Proposé selon la rotation ; modifiable si besoin." : "À choisir : les deux premiers mercredis, puis la rotation propose le bâtiment automatiquement."}</div></div>` : ""}${t.commentaire ? `<div class="m">« ${E(t.commentaire)} »</div>` : ""}
${t.vu_le ? `<div class="m">👁 Vu le ${dmy(t.vu_le)} à ${hm(new Date(t.vu_le))}${t.vu_nom ? " par " + E(t.vu_nom) : ""}${ouv && ec ? " · rappels 30 min et 5 min avant l’échéance" : ""}</div>` : ouv && ec ? '<div class="m">⏰ Rappels 30 min et 5 min avant l’échéance</div>' : ""}${BLC}
${t.statut == "en_cours" && !epsAttente(t) && phy ? `<div class="card" style="margin:6px 0;padding:10px"><div class="row"><b>📷 Photos avant (${nav0})</b>${B("tphav", "＋ Ajouter")}</div><div class="m">${nav0 ? "Les photos après pourront être ajoutées au compte rendu." : "Facultatives pour le moment."}</div></div>` : ""}
${(t.statut == "en_cours" || (t.statut==="a_faire" && epsPartage(t))) && !epsAttente(t) && (eq||epsAvecN4(t)) ? `<div class="card" style="margin:6px 0;padding:10px"><div class="row"><b>👥 Agents mobilisés${mob && mob.length ? " (" + mob.length + ")" : ""}</b>${B("tmob", mob && mob.length ? "Modifier" : "Choisir")}</div><div class="m">${mobTxt || (t.modele==="n_collecte"?"Collecte, voirie et renforts.":t.modele==="n_pavillon"?"Nettoyage 4 et agents du terminal.":"À choisir parmi les présents de " + E(apLab(eq)) + ".")}</div></div>` : ""}
${epsAttente(t)?"":vmBloc(t,ouv)+apTache(t)+bilTache(t)+besTache(t)+fauTache(t)+daTache(t)}
${TEE(t) ? "" : hdBloc(t, HD, t.statut != "annule" && (t.statut != "fait" || TMG.includes(ME.role)))}
${epsBtns(t,prim,B,plus)}
${epsAttente(t)&&N?.length?`<div class="card"><b>Dernier signalement</b><div style="overflow-wrap:anywhere">${E(([...N].reverse().find(n=>/^(Mise en attente|Tâche bloquée)/.test(n.texte))||N.at(-1)).texte)}</div></div>`:""}
<details style="margin-top:6px"><summary class="lk">Échanges (${(N || []).length})</summary>${(N || []).map(n => `<div class="li" style="align-items:flex-start"><div><b>${NT[n.type]}</b><div>${E(n.texte)}</div><div class="m">${E(n.auteur_nom || "")}</div></div><div class="m" style="white-space:nowrap">${dmy(n.created_at)} ${hm(new Date(n.created_at))}</div></div>`).join("") || '<div class="m">Aucun échange.</div>'}</details>
<div id="tPlS" class="tsheet" hidden><div class="tsheetb"><div class="grab"></div>${compact?"":plus}<button type="button" class="btn" id="tPlX">✕ Fermer</button></div></div>`;
    $("#no").onclick = () => $("#md").classList.remove("on"); $("#mf").onsubmit = ev => ev.preventDefault(); $("#md").classList.add("on");
    if ($("#tAnx")) $("#tAnx").onchange = e => { if (e.target.value) ACT.tanx(id, e.target.value); };
    if($("#tPl"))$("#tPl").onclick = () => { $("#tPlS").hidden = false; }; $("#tPlX").onclick = () => { $("#tPlS").hidden = true; }; $("#tPlS").onclick = e => { if (e.target.id == "tPlS") $("#tPlS").hidden = true; }; },
  async tbdm(b) { const id = +b.dataset.i, v = ($("#tBdm").value || "").trim(); if (!v) return toast("Saisissez le n° BDM reçu"); b.disabled = true;
    const { error } = await sb.rpc("tache_bdm", { p_id: id, p_bdm: v }); b.disabled = false; if (error) return toast("Refusé : " + error.message); toast("N° BDM enregistré"); const t = TKX[id]; if (t) { t.bdm = v; t.bdm_le = new Date().toISOString(); t.bdm_nom = ME.nom; }
    if (t && t.speciale) tsOuvrir(t); else ACT.tfiche({ dataset: { i: id } }); },
  tctl(b) { const t = TKX[+b.dataset.i]; if (t) ctlOuvrir(t).catch(e => toast("Erreur : " + e.message)); },
  tdist(b) { const t = TKX[+b.dataset.i]; if (t) distOuvrir(t).catch(e => toast("Erreur : " + e.message)); },
  tretard(b) { const id = +b.dataset.i; ask("⏰ Signaler un retard", [{ k: "c", l: "Cause du retard", o: [["Magasin fermé / clés absentes", "Magasin fermé / clés absentes"], ["Rupture de consommables", "Rupture de consommables"], ["Effectif insuffisant", "Effectif insuffisant"], ["Matériel en panne", "Matériel en panne"], ["Vol ou priorité opérationnelle", "Vol ou priorité opérationnelle"], ["Autre", "Autre"]] }, { k: "x", l: "Précision", t: "ta" }], async v => { const { error } = await sb.from("taches_notes").insert({ tache_id: id, type: "justification", texte: "⏰ Retard : " + v.c + (v.x ? " — " + v.x.trim() : ""), auteur_nom: ME.nom }); toast(error ? "Refusé : " + error.message : "Retard signalé"); ACT.tfiche({ dataset: { i: id } }); }); },
  tphav(b) { const id = +b.dataset.i; tPhotosAvant(id, () => ACT.tfiche({ dataset: { i: id } })); },
  thd(b) { const id = +b.dataset.i, t = TKX[id] || TK.find(x => x.id == id) || {}; SGN = { d: "externe", canal: "helpdesk", vols: [], ph: [], tache_id: id, t: [t.titre + ".", t.description || "", t.lieu ? "Lieu : " + t.lieu + "." : "", t.ref ? "Tâche " + t.ref + "." : ""].filter(Boolean).join(" ") }; mdOpen("<div></div>"); sgEtape1(); },
  tmob(b) { const id = +b.dataset.i, t = TKX[id] || TK.find(x => x.id == id) || {}, eq = tEq(t) || t.assigne_equipe, cur = new Set((t.agents_mobilises || []).map(a => a.m));
    const abs=a=>["nj","j","c","mp"].includes(ST[a.matricule]?.statut);
    if (epsAvecN4(t)||t.modele==="n_collecte"||t.modele==="n_pavillon")return n4Mobiliser(t,id,abs);
    const L = AG.filter(a => a.equipe == eq && !enc(a)).sort((x, y) => String(x.matricule).localeCompare(String(y.matricule)));
    mdOpen(`<div class="row"><h2>👥 Agents mobilisés</h2><button type="button" class="btn" id="no">← Retour</button></div><div class="m">${E(t.titre || "")} · ${E(apLab(eq))} · absents grisés (d’après la présence du jour)</div>
<div style="max-height:55vh;overflow:auto;margin:8px 0">${L.map(a => `<label class="li" style="justify-content:flex-start;gap:8px;${abs(a) ? "opacity:.45" : ""}"><input type="checkbox" data-mob="${E(a.matricule)}" ${cur.has(a.matricule) ? "checked" : ""} ${abs(a) ? "disabled" : ""} style="width:auto"><span>${E(a.matricule)} ${E(a.nom)}</span>${abs(a) ? `<span class="m">${SL[ST[a.matricule].statut] || "absent"}</span>` : ""}</label>`).join("") || '<div class="m">Aucun agent dans l’annuaire pour cette équipe.</div>'}</div>
<div class="row" style="justify-content:flex-end;gap:6px"><button type="button" class="btn" id="mbAll">Tous les présents</button><button type="button" class="btn p" id="mbOk">Enregistrer</button></div>`);
    const back = () => ACT.tfiche({ dataset: { i: id } }); $("#no").onclick = back;
    $("#mbAll").onclick = () => document.querySelectorAll("[data-mob]:not(:disabled)").forEach(x => x.checked = true);
    $("#mbOk").onclick = async () => { const v = [...document.querySelectorAll("[data-mob]:checked")].map(x => { const a = AG.find(g => g.matricule == x.dataset.mob) || {}; return { m: x.dataset.mob, n: a.nom || "" }; });
      const { error } = await sb.rpc("tache_agents", { p_id: id, p_agents: v }); if (error) return toast("Refusé : " + error.message); toast(v.length + " agent(s) mobilisé(s)"); back(); }; },
  tnote(b) { const id = +b.dataset.i; ask("Ajouter un message sur la tâche", [{ k: "t", l: "Nature", o: [["info", "Information / avancement"], ["clarification", "Question : information manquante ou clarification"], ["justification", "Justification (retard ou obstacle)"]] }, { k: "x", l: "Message (dictée possible)", t: "ta", r: 1 }], async v => { const { error } = await sb.from("taches_notes").insert({ tache_id: id, type: v.t, texte: v.x.trim(), auteur_nom: ME.nom }); toast(error ? "Refusé : " + error.message : "Message enregistré"); await draw(); ACT.tfiche({ dataset: { i: id } }); }); },
  tsv(b) { epsN4=false; TSV = b.dataset.v; TVF = ""; draw(); }, tvf(b) { TVF = b.dataset.v; draw(); }, tcard(b) { TC = b.dataset.k; if(TC==="shift"){TFL="a_faire";TD=0;epsN4=false;} if (TC != "miss") TV = "jour"; NAV == "tach" ? draw() : navGo("tach"); },
  async chk(b) { const v = b.dataset.v, k = b.dataset.k, r = b.dataset.u ? await sb.from("alerte_checks").delete().eq("vol_id", v).eq("item", k) : await sb.from("alerte_checks").insert({ vol_id: v, item: k, fait_nom: ME.nom, fait_par: UID, etat: b.dataset.e || "fait" }); if (r.error) toast("Refusé : " + r.error.message); draw(); },
  async fichehtml(vid, vol, jambes) {
    const v=vol || (await sb.from("vols").select("*").eq("id", vid).maybeSingle()).data;
    if (!v) return "";
    const nv = String(v.numero || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^([A-Z]{2}|[A-Z][0-9]|[0-9][A-Z])0+(?=[0-9])/, "$1");
    const [{ data: rp }, { data: sb2 }, { data: mg }, { data: alc }] = await Promise.all([
      sb.from("rapports_staff").select("submission_id,categorie,pdf_url,jour_vol").eq("vol_id", v.id).order("jour_vol", { ascending: false }),
      sb.from("rapports_staff").select("submission_id,categorie,pdf_url,jour_vol").contains("numeros_vol", [nv]).is("vol_id", null).gte("jour_vol", ymd(new Date(new Date(v.heure_prevue).getTime() - 864e5))).lte("jour_vol", ymd(new Date(new Date(v.heure_prevue).getTime() + 864e5))),
      MSGR.includes(ME.role) ? sb.from("messages_vol").select("*").or("vol_id.eq." + v.id + ",jour.eq." + ymd(v.heure_prevue)) : Promise.resolve({ data: [] }),
      sb.from("allocation_vol").select("*").or("vol_id.eq." + v.id + ",jour.eq." + ymd(v.heure_prevue))]);
    const ML = msgOf(v, mg, jambes).sort((x, y) => new Date(x.recu_le) - new Date(y.recu_le)), AL0 = volAllocation(v,alc||[]);
    ML.forEach(m => MSGS[m.id] = m);
    const mcard = MSGR.includes(ME.role) ? `<div class="card"><b>Messages du vol (PSM · LDM · CPM)</b>${MT.map(k => { const L = ML.filter(m => m.type == k && !(m.parse && m.parse.aucun)), au = ML.some(m => m.type == k && m.parse && m.parse.aucun), wt = L.length ? waMsg(k, v, L, AL0) : ""; return `<div style="margin-top:10px"><span class="bd ${L.length || au ? "ok" : mdue(v) ? "bad" : "info"}">${k}</span> ${L.length ? "" : au ? "Confirmé : aucun message" : mdue(v) ? `<button type="button" class="btn d" data-a="msgman" data-i="${E(v.id)}" data-k="${k}" style="padding:3px 10px">Non reçu — ajouter ›</button>` : "<span class=\"m\">pas encore attendu</span>"}${L.map(m => `<div class="m" style="margin-top:4px">Reçu ${dmy(m.recu_le)} ${hm(m.recu_le)} · ${m.source == "manuel" ? `ajouté par ${E(m.par || "?")} le ${dmy(m.cree_le || m.recu_le)} ${hm(m.cree_le || m.recu_le)}` : "par mail"} — ${E(msum(m))}${m.photo_chemin ? ` · <span class="lk" data-a="msgph" data-c="${E(m.photo_chemin)}">📷 photo du ${k}</span>` : ""}<details><summary class="lk">Voir le message source</summary><pre style="white-space:pre-wrap;font-size:12px;margin:4px 0">${E(m.brut)}</pre></details></div>`).join("")}${L.length ? `<pre style="white-space:pre-wrap;font-size:13px;background:rgba(127,127,127,.12);padding:8px;border-radius:8px;margin:6px 0">${E(wt)}</pre><div class="row" style="justify-content:flex-start;gap:6px"><button type="button" class="btn" data-a="msgcopy" data-t="${E(wt)}">Copier le message</button>${k == "PSM" ? (PSMC[v.id] = { v, L, t: wt }, `<button type="button" class="btn" style="background:#25D366;border-color:#25D366;color:#fff" data-a="psmwa" data-i="${E(v.id)}">📲 WhatsApp + image du PSM</button><button type="button" class="btn" data-a="psmvoir" data-i="${E(v.id)}">📷 Voir l’image</button>`) : `<a class="btn" style="color:#16a34a;font-weight:700" href="https://wa.me/?text=${encodeURIComponent(wt)}" target="_blank" rel="noopener">💬 WhatsApp</a>`}</div>` : !au ? `<div style="margin-top:4px;display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn p" data-a="msgman" data-i="${v.id}" data-k="${k}">➕ Ajouter le ${k} (texte ou photo)</button><button type="button" class="btn" data-a="msgnone" data-i="${v.id}" data-k="${k}">Aucun ${k} pour ce vol</button></div>` : ""}</div>`; }).join("")}<div class="row" style="justify-content:flex-start;margin-top:10px"><button type="button" class="btn p" data-a="msgadd" data-i="${v.id}">+ Ajouter un message (coller)</button></div></div>` : "";
    const A0 = v.sens == "A", SV = volSt(v, AL0, ML), ETA = volHeureConnue(v.heure_estimee)||volHeureConnue(AL0?.heure_estimee), SCH = volHeureConnue(AL0?.heure_prevue)||volHeureConnue(v.heure_prevue);
    const fcard = VR.includes(ME.role) ? `<div class="card"><b>Situation du vol (Flightradar24)</b><div class="m" style="margin-top:6px">${SV[2] == 5 ? `${A0 ? "Atterri" : "Parti"}${v.heure_reelle ? " à " + hh(v.heure_reelle) : ""} — ${v.phase ? "d’après Flightradar24 ou saisie superviseur" : "d’après l’allocation"}.` : v.phase == "live" ? `En vol${ETA ? " · ETA " + ETA : ""}.` : SV[2] == 1 ? "Aucune confirmation pour l’instant. Le système interroge Flightradar24 toutes les 20 minutes et met la fiche à jour dès qu’une information est disponible. Si vous avez l’information (appel, LDM, ATC), vous pouvez la saisir ci-dessous." : SV[2] == 0 ? "Vol annulé." : "Vol pas encore opéré."}${v.verif_le ? `<br>Dernière vérification : ${dmy(v.verif_le)} ${hm(v.verif_le)}` : ""}</div>${SV[2] != 0 ? `<div class="row" style="justify-content:flex-start;gap:6px;margin-top:8px"><button type="button" class="btn" data-a="volmaj" data-i="${v.id}" title="Reprendre les informations réelles (Flightradar)">🔄 Recharger</button>${SV[2] != 5 && A0 && v.phase == "live" && Date.parse(v.heure_estimee || v.heure_prevue) - Date.now() > 30 * 60e3 ? `<span class="bd info" style="align-self:center">✈ En vol${v.heure_estimee ? " · arrivée estimée " + hh(v.heure_estimee) : ""}</span>` : SV[2] != 5 ? `<button type="button" class="btn p" data-a="volreel" data-i="${v.id}" data-k="${A0 ? "atterri" : "parti"}">Confirmer ${A0 ? "l’atterrissage" : "le départ"}…</button>` : `<button type="button" class="btn" data-a="volreel" data-i="${v.id}" data-k="${A0 ? "atterri" : "parti"}">Corriger l’heure réelle…</button>`}${SV[2] != 5 ? `<button type="button" class="btn" data-a="volreel" data-i="${v.id}" data-k="eta">Corriger ${A0 ? "l’ETA" : "l’ETD"}…</button>` : ""}</div>` : ""}</div>` : "";
    const acard = `<div class="card"><b>Affectation (Flight Allocation)</b>${AL0 ? `<table style="margin-top:6px">${(v.sens == "A" ? [["Tapis bagages", AL0.tapis], ["Poste (parking)", AL0.poste], ["Passerelle (PBB)", AL0.pbb], ["Heure prévue / estimée / réelle", [AL0.heure_prevue, ETA, AL0.heure_reelle || (v.heure_reelle ? hh(v.heure_reelle) : null)].map(x => x || "—").join(" / ")], ["Statut", SV[0]]] : [["Porte", AL0.porte], ["Poste (parking)", AL0.poste], ["Passerelle (PBB)", AL0.pbb], ["Comptoirs d’enregistrement", AL0.comptoirs], ["Heure prévue / estimée / réelle", [AL0.heure_prevue, ETA, AL0.heure_reelle || (v.heure_reelle ? hh(v.heure_reelle) : null)].map(x => x || "—").join(" / ")], ["Statut", SV[0]]]).map(([l, x]) => `<tr><td class="m">${l}</td><td><b>${E(x) || "—"}</b></td></tr>`).join("")}</table><div class="m">Affectation (tapis, poste, passerelle) importée par ${E(AL0.importe_par || "")} le ${dmy(AL0.importe_le)} ${hm(AL0.importe_le)}</div>${(() => { const at = `AFFECTATION — Vol ${vNum(v)} (${v.sens == "A" ? "Arrivée" : "Départ"}) du ${dmy(v.heure_prevue)}\n${v.sens == "A" ? `Tapis bagages : ${AL0.tapis || "—"}` : `Porte : ${AL0.porte || "—"}\nComptoirs : ${AL0.comptoirs || "—"}`}\nPoste : ${AL0.poste || "—"}\nPasserelle : ${AL0.pbb || "—"}\n${v.sens == "A" ? "STA" : "STD"} ${SCH}${ETA ? " · " + (v.sens == "A" ? "ETA " : "ETD ") + ETA : ""}`; return `<div class="row" style="justify-content:flex-start;gap:6px;margin-top:6px"><button type="button" class="btn" data-a="msgcopy" data-t="${E(at)}">Copier l’affectation</button><a class="btn" style="color:#16a34a;font-weight:700" href="https://wa.me/?text=${encodeURIComponent(at)}" target="_blank" rel="noopener">💬 WhatsApp</a></div>`; })()}` : `<div class="m" style="margin-top:4px">Aucune affectation importée pour ce vol.${VR.includes(ME.role) ? " Importer le fichier depuis l’onglet Vols (📥 Flight allocation)." : ""}</div>`}</div>`;
    const seen = new Set(), RL = {}, all = [...(rp || []), ...(sb2 || [])].filter(r => !seen.has(r.submission_id) && seen.add(r.submission_id));
    const CL = { wheelchairs: "Wheelchairs", flight_ops: "Flight Ops", cargo: "Cargo", cabin: "Nettoyage cabine", pmr_shift: "PMR Shift" };
    const d = new Date(v.heure_estimee || v.heure_reelle || v.heure_prevue), A = v.sens == "A";
    const AL = [[/MAURITANIA|MAI\b|MAURITANIE/, "MAURITANIA AIRLINES INTERNATIONAL (MAI)"], [/ROYAL|MAROC/, "ROYAL AIR MAROC"], [/TURK/, "TURKISH AIRLINES"], [/ALG/, "AIR ALGERIE"], [/FRANCE/, "AIR FRANCE"], [/ASKY/, "ASKY"], [/BINTER/, "BINTER CANARIAS"], [/TUNIS/, "TUNISAIR"], [/SENEGAL|SÉNÉGAL/, "AIR SENEGAL"]];
    const cp = String(v.compagnie || "").toUpperCase(), air = JAIR[cp] || JAIR[String(v.numero || "").slice(0, 2)] || (AL.find(([r]) => r.test(cp)) || [])[1] || "", vn = JPAIR[String(v.numero || "").replace(/\s/g, "")] || String(v.numero || "").replace(/\s/g, ""), isup = /superviseur|responsable|coordinateur|direction/.test(ME.role) ? jpick(JSUP, ME.nom) : "";
    const mk = (base, o) => base + "?" + Object.entries(o).filter(([, x]) => x).map(([k, x]) => k + "=" + encodeURIComponent(x)).join("&");
    const dt = (n) => ({ [n + "[month]"]: String(d.getUTCMonth() + 1).padStart(2, "0"), [n + "[day]"]: String(d.getUTCDate()).padStart(2, "0"), [n + "[year]"]: d.getUTCFullYear() });
    const uw = mk("https://form.jotform.com/252936581138565", { airlinespan: air, flightNumber: vn, "saisissezUne[0]": vn, epsSupervisor: isup, arrivalAndor: A ? "Arrival" : "Départure", ...dt("date19") });
    const uo = mk("https://form.jotform.com/261972772336567", { airlinespan: air, numVol: vn, appareil: v.type_appareil, superviseurs122: isup, volRegulier: "Regulier", arriveeEtou: A ? "Arrivée" : "Départ", ...dt("date") });
    return `<h2>Vol ${E(vNum(v))} · ${A ? "Arrivée" : "Départ"}</h2>
<div class="m">${E(v.compagnie) || ""} ${E(v.provenance_destination) ? "· " + E(v.provenance_destination) : ""} ${E(v.type_appareil) ? "· " + E(v.type_appareil) : ""} ${E(v.immat) ? "· " + E(v.immat) : ""}<br>${dmy(v.heure_prevue)}${ETA ? ` · <b>${A ? "ETA" : "ETD"} ${ETA}</b>` : ""}${SCH ? ` · <b>${A ? "STA" : "STD"} ${SCH}</b>` : ""} <span class="bd ${SV[1]}">${E(SV[0])}</span>${v.verif_le ? ` <span class="m">(vérifié ${hm(v.verif_le)})</span>` : ""}</div>
${fcard}${acard}${mcard}
<div class="card"><b>Remplir un rapport (formulaire prérempli)</b><div class="row" style="justify-content:flex-start;gap:6px;margin-top:8px"><button type="button" class="btn p" data-a="wchopen" data-i="${E(v.id)}">♿ Rapport Wheelchairs</button><a class="btn" href="${uw}" target="_blank" rel="noopener">Ancien formulaire Wheelchairs</a><button type="button" class="btn p" data-a="foopen" data-i="${E(v.id)}">✈️ Rapport de vol</button><a class="btn" href="${uo}" target="_blank" rel="noopener">Ancien formulaire Flight Ops</a>${CAB.writable()||((await CAB.byVol([v.id]))[v.id]?.statut==="fait")?CAB.action(v.id,"Nettoyage cabine · "+CAB.models[CAB.keyOf(v.numero)].org,"p"):""}</div><div class="m">Préremplis : compagnie, vol, appareil, date, sens${isup ? ", superviseur" : ""}. Un menu déroulant ne se pré-remplit que si la valeur existe dans la liste du formulaire ; les autres champs restent à compléter.</div></div>
<div class="card sc"><b>Rapports liés (${all.length})</b><table><tr><th>Type</th><th>Date</th><th>PDF</th></tr>${all.map(r => `<tr><td>${E(CL[r.categorie] || r.categorie)}</td><td>${dmy(r.jour_vol)}</td><td><a class="lk" href="${E(r.pdf_url)}" target="_blank" rel="noopener">Ouvrir le PDF</a></td></tr>`).join("") || `<tr><td colspan="3" class="m">Aucun rapport reçu pour ce vol.</td></tr>`}</table></div>`;
  },
  async volmaj(b) { b.disabled = true; b.textContent = "🔄 Rechargement…"; const { error } = await sb.rpc("vols_actualiser", { p_id: b.dataset.i || null }); if (error) { b.disabled = false; b.textContent = "🔄 Recharger"; return toast("Refusé : " + error.message); }
    await new Promise(r => setTimeout(r, 7000)); toast("Informations réelles reprises (Flightradar)"); await draw(); if (b.dataset.i) ACT.volfiche({ dataset: { i: b.dataset.i } }); },
  async volreel(b) {
    const { data: v } = await sb.from("vols").select("*").eq("id", b.dataset.i).maybeSingle(); if (!v) return;
    const k = b.dataset.k, A = v.sens == "A", d = new Date(v.heure_estimee || v.heure_prevue);
    ask(k == "eta" ? (A ? "Corriger l’ETA" : "Corriger l’ETD") : A ? "Confirmer l’atterrissage" : "Confirmer le départ", [{ k: "h", l: "Heure (hh:mm, heure de Nouakchott)", t: "time", r: 1, v: hh(k == "eta" ? d : new Date()) }], async x => {
      const [hs, ms] = x.h.split(":").map(Number), bs = new Date(v.heure_prevue), dt = new Date(Date.UTC(bs.getUTCFullYear(), bs.getUTCMonth(), bs.getUTCDate(), hs, ms));
      if (dt - bs > 12 * H) dt.setUTCDate(dt.getUTCDate() - 1); else if (bs - dt > 12 * H) dt.setUTCDate(dt.getUTCDate() + 1);
      if (k == "atterri" && v.decolle_le && dt < Date.parse(v.decolle_le) + 10 * 60e3) return toast(`Impossible : le vol a décollé à ${hh(v.decolle_le)}, il est encore en l’air${v.heure_estimee ? " (arrivée estimée " + hh(v.heure_estimee) + ")" : ""}`);
      if (dt > Date.now() + 5 * 60e3) return toast("Heure dans le futur : l’atterrissage ou le départ n’a pas encore eu lieu");
      const upd = k == "eta" ? { heure_estimee: dt.toISOString() } : { phase: k, heure_reelle: dt.toISOString(), verif_le: new Date().toISOString() };
      const { error } = await sb.from("vols").update(upd).eq("id", v.id); toast(error ? "Refusé : " + error.message : "Fiche mise à jour"); await draw(); ACT.volfiche({ dataset: { i: v.id } }); }); },
  async msgchip(b) { const ids = [b.dataset.i, b.dataset.j].filter(Boolean), g = b.dataset.g, ks = (MGRP.find(x => x[0] == g) || [g, [g]])[1];
    const {data: volRows} = await sb.from("vols").select("*").in("id",ids);
    if(!(volRows||[]).length)return toast("Vol introuvable");
    const VV=volArriveeDabord(volRows), jours=VV.map(v=>Date.parse(v.heure_prevue)).filter(Number.isFinite);
    const lo=jours.length?ymd(Math.min(...jours)-864e5):null, hi=jours.length?ymd(Math.max(...jours)+864e5):null;
    const messages=sb.from("messages_vol").select("*").in("type",ks);
    const allocation=sb.from("allocation_vol").select("*");
    const refs=ids.join(",");
    const filtre=lo?"vol_id.in.("+refs+"),and(jour.gte."+lo+",jour.lte."+hi+")":"vol_id.in.("+refs+")";
    const [{data:M0},{data:ALC}]=await Promise.all([messages.or(filtre),allocation.or(filtre)]);
    const blocs=VV.map(v=>({v,g,allocation:volAllocation(v,ALC||[]),L:msgOf(v,M0,VV).filter(m=>!m.parse?.aucun)}));
    window.MCB=blocs;
    mdOpen(`<div class="row"><h2>${g} — ${blocs.map(x => E(x.v.numero)).join(" / ")}</h2><button type="button" class="btn" id="no">✕</button></div>${blocs.map((x, i) => `<div class="card" style="margin:6px 0;padding:10px"><div class="row"><b>${E(x.v.numero)} · ${x.v.sens == "A" ? "Arrivée" : "Départ"} ${E(volHoraireTexte(x.v,x.allocation))}</b>${x.L.length ? '<span class="bd ok">reçu</span>' : `<span class="bd ${mdue(x.v) ? "bad" : "info"}" data-a="msgman" data-i="${E(x.v.id)}" data-k="${ks[0]}" style="cursor:pointer">${mdue(x.v) ? "non reçu — ajouter ›" : "pas encore attendu — ajouter ›"}</span>`}</div>${x.L.length ? `<div class="m" id="mcs${i}">${g == "PSM" ? "" : "Partie NKC uniquement · vérifiez avant d’envoyer"}</div><textarea id="mct${i}" rows="9" style="font-size:13px">${E(g == "PSM" ? waMsg("PSM", x.v, x.L, x.allocation) : ks.filter(k => x.L.some(m => m.type == k)).map(k => waMsg(k, x.v, x.L.filter(m => m.type == k), x.allocation)).join("\n\n"))}</textarea><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"><button type="button" class="btn" data-a="mcwa" data-i="${i}" style="background:#25D366;border-color:#25D366;color:#fff">📲 WhatsApp${g == "PSM" ? " + image" : ""}</button><button type="button" class="btn" data-a="mccp" data-i="${i}">📋 Copier</button></div>` : '<div class="m">Aucun message reçu pour ce vol.</div>'}</div>`).join("")}<div class="row" style="justify-content:space-between"><button type="button" class="btn" data-a="volfiche" data-i="${E(ids[0])}"${ids[1] ? ` data-j="${E(ids[1])}"` : ""}>Fiche du vol</button><button type="button" class="btn" id="no2">Fermer</button></div>`);
    $("#no").onclick = $("#no2").onclick = mdClose;
    /* LDM / CPM : message rédigé par l’application (partie NKC, modèle validé) ; plus d’interprétation par l’IA */ },
  mcwa(b) { const t = $("#mct" + b.dataset.i), x = (window.MCB || [])[+b.dataset.i]; if (!t) return; if (x && x.g == "PSM") return psmPartager(x.v, x.L, t.value); window.open("https://wa.me/?text=" + encodeURIComponent(t.value), "_blank"); },
  psmwa(b) { const x = PSMC[b.dataset.i]; if (x) psmPartager(x.v, x.L, x.t); },
  async psmvoir(b) { const x = PSMC[b.dataset.i]; if (!x) return; const u = URL.createObjectURL(await psmImg(x.v, x.L)); mdOpen(`<div class="row"><h2>Image du PSM — ${E(x.v.numero)}</h2><button type="button" class="btn" id="no">✕</button></div><img src="${u}" alt="PSM" style="width:100%;border:1px solid var(--b);border-radius:8px"><div class="row" style="justify-content:flex-end"><button type="button" class="btn" style="background:#25D366;border-color:#25D366;color:#fff" id="psw">📲 WhatsApp + image</button></div>`); $("#no").onclick = mdClose; $("#psw").onclick = () => psmPartager(x.v, x.L, x.t); },
  async mccp(b) { const t = $("#mct" + b.dataset.i); if (!t) return; try { await navigator.clipboard.writeText(t.value); toast("Message copié"); } catch (e) { t.select(); toast("Sélectionné : copiez manuellement"); } },
  async volfiche(b) {
    const ids = [b.dataset.i, b.dataset.j].filter(Boolean), parts = [];
    const {data}=await sb.from("vols").select("*").in("id",ids);
    const jambes=volArriveeDabord(data||[]);
    for (const vol of jambes) { const h=await ACT.fichehtml(vol.id,vol,jambes); if(h)parts.push(h); }
    if (!parts.length) return toast("Vol introuvable");
    const f = $("#mf");
    f.innerHTML = parts.join('<hr style="margin:20px 0;border:0;border-top:2px solid var(--b)">') + `<div class="row" style="justify-content:flex-end"><button type="button" class="btn" id="no">Fermer</button></div>`;
    f.onsubmit = e => e.preventDefault();
    $("#md").classList.add("on"); $("#no").onclick = () => $("#md").classList.remove("on");
  },
  wchopen(b) { wchOuvrir(b.dataset.i); },
  foopen(b) { foOuvrir([b.dataset.i]); },
  foliste() { foListe(); },
  msgcopy(b) { const t = b.dataset.t || ""; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("Message copié"), () => { const x = document.createElement("textarea"); x.value = t; document.body.appendChild(x); x.select(); try { document.execCommand("copy"); toast("Message copié"); } catch (_) { toast("Copie impossible"); } x.remove(); }); },
  msgadd(b) { const vid = b?.dataset?.i; ask("Ajouter un PSM / LDM / CPM", [{ k: "x", l: "Collez le texte complet du message (plusieurs messages possibles à la suite)", t: "ta", r: 1 }], async v => {
    const { data, error } = await sb.functions.invoke("msg-ingest", { body: { body: v.x, received_at: new Date().toISOString() } });
    if (error || !data || data.erreur) return toast("Échec : " + ((data && data.erreur) || (error && error.message) || "inconnu"));
    const r = data.resultats || [], ok = r.filter(x => x.ok), dbl = r.filter(x => x.doublon), bad = r.filter(x => x.erreur);
    toast(`${ok.length} message(s) ajouté(s)${ok.length ? " : " + ok.map(x => x.type + " " + x.numero + (x.vol_id ? "" : " (vol non trouvé)")).join(", ") : ""}${dbl.length ? " · " + dbl.length + " déjà présent(s)" : ""}${bad.length ? " · " + bad.length + " non reconnu(s)" : ""}`);
    await draw(); if (vid) ACT.volfiche({ dataset: { i: vid } }); }); },
  async msgman(b) { const vid = b.dataset.i, k = b.dataset.k || "PSM", { data: v } = await sb.from("vols").select("id,numero,sens,heure_prevue").eq("id", vid).maybeSingle(); if (!v) return toast("Vol introuvable");
    mdOpen(`<div class="row"><h2>➕ ${k} — ${E(v.numero)}</h2><button type="button" class="btn" id="no">✕</button></div><div class="m">${v.sens == "A" ? "Arrivée" : "Départ"} du ${dmy(v.heure_prevue)} ${hh(v.heure_prevue)} · ajouté par ${E(ME.nom)} (enregistré avec la date et l’heure)</div>
<label>Heure de réception du ${k}</label><input id="mmh" type="datetime-local" value="${nowL()}">
<label>Texte du message (collez-le s’il est disponible)</label><textarea id="mmt" rows="6" placeholder="${k}&#10;KP0067/28NOV NKC PART1&#10;…"></textarea>
<label>Photo / capture du message</label><label class="btn" style="display:inline-flex;gap:6px;align-items:center;cursor:pointer">➕ Joindre une photo<input type="file" id="mmp" accept="image/*" hidden></label><div id="mmpv" class="m"></div>
<div class="row" style="justify-content:flex-end;gap:6px;margin-top:8px"><button type="button" class="btn" id="no2">Annuler</button><button type="button" class="btn p" id="mmok">Enregistrer</button></div>`);
    $("#no").onclick = $("#no2").onclick = mdClose; let ph = null;
    $("#mmp").onchange = () => { ph = $("#mmp").files[0] || null; if (!ph) return; const r = new FileReader(); r.onload = () => { $("#mmpv").innerHTML = `<img src="${r.result}" alt="" style="max-width:100%;max-height:220px;border-radius:8px;margin-top:6px">`; }; r.readAsDataURL(ph); };
    $("#mmok").onclick = async () => { const t = $("#mmt").value.trim(), rc = fromL($("#mmh").value || nowL()); if (!t && !ph) return toast("Collez le texte ou joignez une photo"); const bt = $("#mmok"); bt.disabled = true; bt.textContent = "Enregistrement…";
      try { let chemin = null; if (ph) { chemin = `${v.id}/${k}_${Date.now()}.${(ph.name.split(".").pop() || "jpg").toLowerCase()}`; const { error } = await sb.storage.from("messages-vol").upload(chemin, ph, { contentType: ph.type || "image/jpeg" }); if (error) throw error; }
        let fait = false;
        if (t) { const { data } = await sb.functions.invoke("msg-ingest", { body: { body: /^(PSM|LDM|CPM)\b/im.test(t) ? t : k + "\n" + t, received_at: rc } }); const ok = (data?.resultats || []).filter(x => x.ok || x.doublon);
          if (ok.length) { fait = true; const { data: r } = await sb.from("messages_vol").select("id").eq("type", k).eq("source", "manuel").eq("par", ME.nom).order("cree_le", { ascending: false }).limit(1); if (r && r[0]) await sb.from("messages_vol").update({ vol_id: v.id, ...(chemin ? { photo_chemin: chemin } : {}) }).eq("id", r[0].id); } }
        if (!fait) { const { error } = await sb.from("messages_vol").insert({ type: k, numero: v.numero, jour: ymd(v.heure_prevue), vol_id: v.id, source: "manuel", recu_le: rc, brut: t || `(${k} reçu en photo — voir la capture jointe)`, parse: { photo: !!chemin, texte_non_reconnu: !!t }, par: ME.nom, photo_chemin: chemin }); if (error) throw error; }
        mdClose(); toast(`${k} enregistré pour ${v.numero}`); await draw(); ACT.volfiche({ dataset: { i: v.id } }); } catch (e) { bt.disabled = false; bt.textContent = "Enregistrer"; toast("Refusé : " + (e.message || e)); } }; },
  async msgph(b) { const { data } = await sb.storage.from("messages-vol").createSignedUrl(b.dataset.c, 3600); if (!data) return toast("Photo indisponible"); mdOpen(`<div class="row"><h2>📷 Capture du message</h2><button type="button" class="btn" id="no">✕</button></div><img src="${data.signedUrl}" alt="" style="width:100%;border-radius:8px">`); $("#no").onclick = mdClose; },
  tshiftrep(b) { const { j, sv } = b.dataset; if (!shrDate(j)) return;
    if (sv === "M") return shmModal(j);
    if (sv === "N" && [...TK, ...Object.values(TKX)].some(t => t.jour === j && t.modele === "n_rapport_shift" && t.statut !== "annule") && !SVM.includes(ME.role)) return shrCleanOpen(j);
  },
  shmsave() { shmSave(true); },
  shmprint() { window.print(); },
  shrop(b) { if (!SHM || VUE || b.dataset.j !== SHM.j) return; if (!shmDue(SHM.j)) return toast("Clôture disponible à la relève de 08 h"); if (!$("#shmConfirm")?.checked) return toast("Confirmez la vérification du rapport"); const invalid=b.closest(".shm-doc")?.querySelector("input[data-mshr]:invalid");if(invalid){invalid.reportValidity();return;} const {s,en,original,ed}=SHM; shmSave(false); window.open(shmParams({...original,...ed},s,en), "_blank", "noopener"); },
  async shrsw() { const a = dstr(0); SHRD = (SHRD ? SHRD !== a : !!SHO) ? a : dstr(-1); await draw(); },
  shv(b) { shGo(+b.dataset.i); },
  async msgnone(b) { const { data: v } = await sb.from("vols").select("id,numero,heure_prevue").eq("id", b.dataset.i).maybeSingle(); if (!v) return;
    const k = b.dataset.k, { error } = await sb.from("messages_vol").insert({ type: k, numero: v.numero, jour: ymd(v.heure_prevue), vol_id: v.id, source: "manuel", brut: "(aucun " + k + " pour ce vol — confirmé par " + ME.nom + ")", parse: { aucun: true }, par: ME.nom });
    toast(error ? "Refusé : " + error.message : "Noté : aucun " + k); await draw(); ACT.volfiche({ dataset: { i: v.id } }); },
  df(b) { DF[b.dataset.k] = b.dataset.v; draw(); },
  ddoc(b) { const d = DL.find(x => x.id == b.dataset.i), w = window.open("", "_blank"); if (!w) return toast("Autorisez les fenêtres pop-up pour ouvrir le document"); w.document.open(); w.document.write(docHTML(d)); w.document.close(); },
  dnew(b) {
    ask("Proposition de mise à pied", [
      { k: "q", l: "Agent (ID ou nom)", r: 1, v: b?.dataset?.m || "" },
      { k: "ty", l: "Document", o: [["MAP", "Mise à pied disciplinaire"]] },
      { k: "cv", l: "Civilité", o: ["M.", "Mme"] },
      { k: "df", l: "Date des faits", t: "date", r: 1 },
      { k: "ob", l: "Objet (ex. Retard de dix heures et absence injustifiée - Shift du 24/09/2026)", r: 1 },
      { k: "fa", l: "Faits constatés", t: "ta", r: 1, v: "Il a été constaté que, ", obj: "ob" },
      { k: "qu", l: "Qualification / explication demandée (DE) ou qualification (MAP)", t: "ta", v: "Vous êtes prié de fournir ci-dessous une explication écrite, précise et circonstanciée sur …, accompagnée de tout justificatif utile." },
      { k: "af", l: "Affectation (ex. Manutention bagages - AINO)" },
      { k: "dr", l: "MAP seulement : référence de la demande d’explication visée" },
      { k: "co", l: "MAP seulement : consignes à la reprise", t: "ta" },
      { k: "nj", l: "MAP seulement : nombre de jours proposé", t: "number" },
      { k: "tst", l: "🧪 Test ?", o: [["", "Non — document réel"], ["1", "Oui — c’est un essai"]] }
    ], async v => {
      const r = findAg(v.q);
      if (r.length != 1) return toast(r.length ? "Plusieurs agents correspondent : précisez avec l’ID" : "Agent introuvable");
      if (v.ty == "MAP" && v.dr.trim()) { const { data: de } = await sb.from("discipline").select("objet").eq("type", "DE").ilike("ref", "%" + v.dr.trim() + "%").limit(1).maybeSingle(); if (de && de.objet) v.ob = de.objet; }
      const { data, error } = await sb.from("discipline").insert({ test: v.tst == "1", type: v.ty, matricule: r[0].matricule, civilite: v.cv, date_faits: v.df, objet: v.ob.trim(), faits: v.fa.trim(), qualification: (v.qu || "").trim() || null, affectation: v.af || null, de_ref: v.ty == "MAP" ? (v.dr || null) : null, consignes: v.ty == "MAP" ? (v.co || null) : null, mp_jours_propose: v.ty == "MAP" && v.nj ? +v.nj : null }).select("ref").single();
      toast(error ? "Refusé : " + error.message : "Dossier créé : " + data.ref); draw();
    });
  },
  dval(b) {
    const d = DL.find(x => x.id == b.dataset.i);
    if (d.type == "MAP") ask("Valider la mise à pied — " + d.ref, [{ k: "db", l: "Début de la mise à pied", t: "date", r: 1 }, { k: "nj", l: "Durée (jours)", t: "number", r: 1, v: d.mp_jours_propose || "" }, { k: "c", l: "Commentaire (facultatif)" }], v => decide(d.id, "valider", v.db, +v.nj, v.c));
    else ask("Valider la demande d’explication — " + d.ref, [{ k: "c", l: "Commentaire (facultatif)" }], v => decide(d.id, "valider", null, null, v.c));
  },
  dref(b) { const d = DL.find(x => x.id == b.dataset.i); ask("Refuser le dossier — " + d.ref, [{ k: "c", l: "Motif du refus", r: 1 }], v => decide(d.id, "refuser", null, null, v.c)); },
  dnot(b) { decide(+b.dataset.i, "notifier"); },
  vol() { ask("Ajouter un vol (programme manuel)", [{ k: "n", l: "N° de vol", r: 1 }, { k: "s", l: "Sens", o: [["A", "Arrivée"], ["D", "Départ"]] }, { k: "t", l: "Type d’appareil (ex. B738, A332)" }, { k: "h", l: "Heure prévue (UTC = heure de Nouakchott)", t: "datetime-local", r: 1 }], async v => { const { error } = await sb.from("vols").insert({ source: "manuel", numero: v.n.toUpperCase(), sens: v.s, type_appareil: v.t ? v.t.toUpperCase() : null, heure_prevue: new Date(v.h + ":00Z").toISOString() }); toast(error ? "Refusé : " + error.message : "Vol ajouté"); draw(); }); },
  async pec(b) { await sb.rpc("alerte_action", { p_alerte: b.dataset.i, p_action: "prise_en_charge", p_commentaire: ME.nom }); toast("Alerte prise en charge"); await loadAL(); draw(); },
  async clo(b) { await sb.rpc("alerte_action", { p_alerte: b.dataset.i, p_action: "close", p_commentaire: ME.nom }); toast("Alerte clôturée"); await loadAL(); draw(); },
  async cop(b) { const a = AL.find(x => x.id == b.dataset.i); try { await navigator.clipboard.writeText(`${a.titre}\n${a.message}\n${location.origin}`); toast("Message copié"); } catch (e) { toast("Copie impossible : sélectionnez le texte"); } },
  async dst(b) {
    const a = AL.find(x => x.id == b.dataset.i), box = $("#d" + a.id), msg = encodeURIComponent(`${a.titre}\n${a.message}\n${location.origin}`);
    const [{ data: ds }, { data: sv }] = await Promise.all([sb.rpc("equipe_alerte", { p_service: a.service }), sb.from("alertes_suivi").select("action,commentaire,fait_le").eq("alerte_id", a.id).order("fait_le")]);
    box.innerHTML = `<div class="li" style="flex-wrap:wrap">${(ds || []).map(d => `<a class="btn w" target="_blank" rel="noopener" href="https://wa.me/222${dg(d.tel)}?text=${msg}">WhatsApp · ${E(d.nom)}</a>`).join(" ")}</div>${(sv || []).map(s => `<div class="m">${dmy(s.fait_le)} ${hm(s.fait_le)} — ${s.action == "prise_en_charge" ? "prise en charge" : s.action == "decision" ? "décision / clôture" : "vue"} par ${E(s.commentaire)}</div>`).join("")}`;
  }
};

/* ---------- Zones, dispatching et signalements de zones ---------- */
const ZN_NAT = ["Toilettes", "Salle d'ablution", "Salle de prière", "Bureau", "Chambre", "Salle de repos", "Salle d'attente / d'embarquement", "Hall / couloir", "Escalier / escalator / ascenseur", "Comptoir / guichet", "Cuisine / office", "Local technique", "Magasin / stockage", "Terrasse", "Espace ouvert", "Jardin / espace vert", "Parking / voirie"];