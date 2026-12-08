/**
 * EPS OPS — Relais du compte archiveseps@gmail.com (nouveau projet Apps Script, séparé du relais PSM et de la passerelle Drive).
 *
 *  1. relaisAllocation() : toutes les 5 min. Cherche les e-mails avec un fichier Excel joint (Flight Allocation)
 *     et les envoie à l'application (fonction alloc-ingest). Ne cherche que de 23h30 à 12h, tant que le planning n'est pas reçu.
 *  2. relaisBDM()        : toutes les 5 min. Envoie les complaintes Help Desk (BDM) à l'application (fonction bdm-ingest) :
 *     e-mails de rama@, ismail@ ou aly@eps.mr contenant BDM ou NKC.
 *  3. doPost()           : sur demande. L'application l'appelle pour envoyer un e-mail (lien « Mot de passe oublié »).
 *
 * Réglages (Paramètres du projet › Propriétés du script) :
 *  - EPS_SECRET : la même valeur secrète que dans le relais PSM existant (en-tête x-eps-secret).
 *  - MAIL_CLE   : créée automatiquement par initialiser() ; à recopier dans Supabase (secret MAIL_CLE).
 * Mise en route : exécuter initialiser() une fois, puis Déployer › Nouveau déploiement › Application Web
 *  (Exécuter en tant que : moi ; Accès : tout le monde) et recopier l'URL dans Supabase (secret MAIL_URL).
 */
const BASE = "https://gkvavxjwcdyicvqgqzut.supabase.co/functions/v1/";
const LBL_ALLOC = "EPS/allocation-traite", LBL_BDM = "EPS/bdm-traite";
const Q_ALLOC = "has:attachment (filename:xlsx OR filename:xls) newer_than:2d -label:" + LBL_ALLOC.replace("/", "-");
/* complaintes Help Desk : seulement ces expéditeurs, et le mot BDM ou NKC dans l'objet ou le texte */
const BDM_DE = ["rama@eps.mr", "ismail@eps.mr", "aly@eps.mr"];
const Q_BDM = "newer_than:2d -label:" + LBL_BDM.replace("/", "-") + " from:(" + BDM_DE.join(" OR ") + ") (BDM OR NKC) -subject:PSM -subject:LDM -subject:CPM";

const props = () => PropertiesService.getScriptProperties();
const label = (n) => GmailApp.getUserLabelByName(n) || GmailApp.createLabel(n);
function appel(fn, corps) {
  const r = UrlFetchApp.fetch(BASE + fn, { method: "post", contentType: "application/json", payload: JSON.stringify(corps), headers: { "x-eps-secret": String(props().getProperty("EPS_SECRET") || "").trim().replace(/^["'\s]+|["';\s]+$/g, "") }, muteHttpExceptions: true });
  let o = {}; try { o = JSON.parse(r.getContentText()); } catch (e) { }
  return { code: r.getResponseCode(), o };
}

/* 1. Flight Allocation */
function relaisAllocation() {
  const etat = appel("alloc-ingest", { etat: true });
  if (etat.code !== 200 || !etat.o.chercher) return;
  const L = label(LBL_ALLOC);
  GmailApp.search(Q_ALLOC, 0, 10).forEach((t) => {
    t.getMessages().forEach((m) => {
      const fichiers = m.getAttachments().filter((a) => /\.xlsx?$/i.test(a.getName())).map((a) => ({ nom: a.getName(), b64: Utilities.base64Encode(a.getBytes()) }));
      if (!fichiers.length) return;
      const r = appel("alloc-ingest", { subject: m.getSubject(), received_at: m.getDate().toISOString(), fichiers });
      console.log("Allocation", m.getSubject(), r.code, JSON.stringify(r.o).slice(0, 300));
    });
    t.addLabel(L);
  });
}

/* 2. Complaintes Help Desk (BDM) */
function relaisBDM() {
  const L = label(LBL_BDM);
  GmailApp.search(Q_BDM, 0, 20).forEach((t) => {
    t.getMessages().forEach((m) => {
      const r = appel("bdm-ingest", { subject: m.getSubject(), body: m.getPlainBody() || m.getBody(), from: m.getFrom(), received_at: m.getDate().toISOString(), message_id: m.getId() });
      console.log("BDM", m.getSubject(), r.code, JSON.stringify(r.o).slice(0, 200));
    });
    t.addLabel(L);
  });
}

/* 3. Envoi d'e-mails sur demande de l'application */
function doPost(e) {
  const out = (o) => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  let q = {}; try { q = JSON.parse(e.postData.contents); } catch (x) { return out({ erreur: "json" }); }
  const cle = props().getProperty("MAIL_CLE");
  if (!cle || q.cle !== cle) return out({ erreur: "interdit" });
  if (q.action !== "mail" || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(q.to || ""))) return out({ erreur: "demande invalide" });
  if (MailApp.getRemainingDailyQuota() < 1) return out({ erreur: "quota d'envoi du jour atteint" });
  MailApp.sendEmail({ to: q.to, subject: String(q.sujet || "EPS OPS").slice(0, 200), htmlBody: String(q.html || ""), body: String(q.texte || ""), name: "EPS OPS" });
  return out({ ok: true });
}

/* Mise en route : clé d'envoi + déclencheurs toutes les 5 minutes (à exécuter une fois) */
function initialiser() {
  if (!props().getProperty("MAIL_CLE")) props().setProperty("MAIL_CLE", Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, ""));
  ScriptApp.getProjectTriggers().filter((t) => ["relaisAllocation", "relaisBDM"].includes(t.getHandlerFunction())).forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("relaisAllocation").timeBased().everyMinutes(5).create();
  ScriptApp.newTrigger("relaisBDM").timeBased().everyMinutes(5).create();
  label(LBL_ALLOC); label(LBL_BDM);
  console.log("Prêt. MAIL_CLE à recopier dans Supabase : " + props().getProperty("MAIL_CLE"));
  console.log("EPS_SECRET " + (props().getProperty("EPS_SECRET") ? "présent" : "MANQUANT : à copier depuis le relais PSM"));
}
