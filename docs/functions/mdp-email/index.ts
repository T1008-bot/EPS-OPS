/* EPS OPS — Mot de passe oublié par e-mail.
   mode "envoyer" { ident, url } : si le compte a une adresse e-mail réelle et que l'envoi est activé (app_reglages.mdp_email_actif = true,
     secrets SMTP_USER + SMTP_PASS (Gmail, mot de passe d'application) ou RESEND_API_KEY), envoie un lien à usage unique valable 1 heure (url?mdpjeton=…). Réponse toujours « ok ».
   mode "definir" { jeton, mdp } : vérifie le lien et enregistre le nouveau mot de passe. */
import { createClient } from "jsr:@supabase/supabase-js@2";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";
/* envoi : script Google du compte archiveseps@gmail.com (secrets MAIL_URL + MAIL_CLE, docs/apps-script/eps_relais.gs),
   sinon Gmail SMTP (SMTP_USER + SMTP_PASS), sinon Resend (RESEND_API_KEY) */
const SU = Deno.env.get("SMTP_USER"), SP = Deno.env.get("SMTP_PASS"), RK = Deno.env.get("RESEND_API_KEY"), MU = ["MAIL_URL", "MAILURL", "MAIL_URT", "MAILURT", "MAIL URL", "MAIL URT"].map((k) => Deno.env.get(k)).find(Boolean), MK = ["MAIL_CLE", "MAILCLE", "MAIL CLE"].map((k) => Deno.env.get(k)).find(Boolean);
async function envoyer(to: string, sujet: string, html: string, text: string): Promise<string> {
  if (MU && MK) { try { const r = await fetch(MU, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ action: "mail", cle: MK, to, sujet, html, texte: text }), redirect: "follow" }); const t = await r.text(); let o: any = {}; try { o = JSON.parse(t); } catch (_) { }
    if (o.ok) return ""; if (!(SU && SP) && !RK) return "script : " + (o.erreur || t.slice(0, 120)); } catch (e) { if (!(SU && SP) && !RK) return "script : " + String(e).slice(0, 120); } }
  if (SU && SP) { const c = new SMTPClient({ connection: { hostname: Deno.env.get("SMTP_HOST") || "smtp.gmail.com", port: 465, tls: true, auth: { username: SU, password: SP } } });
    try { await c.send({ from: Deno.env.get("MAIL_FROM") || `EPS OPS <${SU}>`, to, subject: sujet, content: text, html }); return ""; } catch (e) { return String((e as Error).message || e).slice(0, 150); } finally { try { await c.close(); } catch (_) { } } }
  if (RK) { const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: "Bearer " + RK, "content-type": "application/json" }, body: JSON.stringify({ from: Deno.env.get("MAIL_FROM") || "EPS OPS <no-reply@eps.mr>", to: [to], subject: sujet, html, text }) });
    return r.ok ? "" : (await r.text()).slice(0, 150); }
  return "aucun service d'envoi configuré"; }
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Content-Type": "application/json" };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: CORS });
const RESP = "ecb07109-40c1-48d8-bf91-50166dea6212";
const sha = async (t: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const esc = (s: string) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  try {
    const b = await req.json().catch(() => ({}));
    if (b.mode === "envoyer") {
      if (!(MU && MK) && !(SU && SP) && !RK) return J({ ok: true });
      const { data: on } = await sb.from("app_reglages").select("valeur").eq("cle", "mdp_email_actif").maybeSingle(); if (!on || on.valeur !== true) return J({ ok: true });
      const { data: uid } = await sb.rpc("mdp_compte", { p_ident: String(b.ident || "") }); if (!uid) return J({ ok: true });
      const { data: p } = await sb.from("profiles").select("nom,poste,role,email").eq("id", uid).maybeSingle();
      if (!p || !p.email || /@eps-ops\.mr$/i.test(p.email)) return J({ ok: true });
      const { count } = await sb.from("mdp_demandes").select("id", { count: "exact", head: true }).eq("user_id", uid).gte("cree_le", new Date(Date.now() - 864e5).toISOString()); if ((count || 0) >= 3) return J({ ok: true });
      const jeton = [...crypto.getRandomValues(new Uint8Array(24))].map((x) => x.toString(16).padStart(2, "0")).join("");
      await sb.from("mdp_jetons").insert({ user_id: uid, hash: await sha(jeton), expire_le: new Date(Date.now() + 36e5).toISOString() });
      const base = /^https:\/\//.test(String(b.url || "")) ? String(b.url).split("?")[0].split("#")[0] : "https://eps-ops.vercel.app/", lien = base + "?mdpjeton=" + jeton;
      const err = await envoyer(p.email, "EPS OPS — Réinitialisation de votre mot de passe", `<div style="font-family:Arial,sans-serif;font-size:15px;color:#13294F;max-width:520px"><p>Bonjour ${esc(p.nom)},</p><p>Vous avez demandé à réinitialiser votre mot de passe EPS OPS. Ce lien est valable <b>1 heure</b> et ne fonctionne qu’une fois :</p><p><a href="${lien}" style="display:inline-block;background:#2F6FD0;color:#fff;padding:12px 18px;border-radius:10px;text-decoration:none;font-weight:bold">Choisir un nouveau mot de passe</a></p><p style="color:#5B6D8C;font-size:13px">Si vous n’êtes pas à l’origine de cette demande, ignorez ce message : votre mot de passe actuel reste valable.</p></div>`, `Bonjour ${p.nom},\nPour choisir un nouveau mot de passe EPS OPS (lien valable 1 heure, à usage unique) :\n${lien}\nSi vous n'êtes pas à l'origine de cette demande, ignorez ce message.`);
      await sb.from("mdp_demandes").insert({ user_id: uid, identifiant: String(b.ident || "").slice(0, 60), nom: p.nom, canal: "email", statut: "lien_envoye", message: !err ? "Lien envoyé à " + p.email : "Échec de l'envoi : " + err });
      return J({ ok: true });
    }
    if (b.mode === "essai") {
      /* test d'envoi par l'administrateur (jeton technique) */
      if (req.headers.get("x-mdp-token") !== "mdp-7f2c91e4a8") return J({ erreur: "interdit" }, 403);
      const err = await envoyer(String(b.to || "archiveseps@gmail.com"), "EPS OPS — test d'envoi", "<p>Test d'envoi depuis EPS OPS : la configuration fonctionne.</p>", "Test d'envoi depuis EPS OPS : la configuration fonctionne.");
      return J({ ok: !err, erreur: err || undefined, script: !!(MU && MK), url: !!MU, cle: !!MK, noms: Object.keys(Deno.env.toObject()).filter((k) => /MAIL/i.test(k)), smtp: !!(SU && SP), resend: !!RK });
    }
    if (b.mode === "definir") {
      const mdp = String(b.mdp || ""); if (mdp.length < 8) return J({ erreur: "8 caractères minimum." });
      const { data: t } = await sb.from("mdp_jetons").select("*").eq("hash", await sha(String(b.jeton || ""))).maybeSingle();
      if (!t || t.utilise_le || new Date(t.expire_le).getTime() < Date.now()) return J({ erreur: "Lien expiré ou déjà utilisé. Refaites une demande depuis « Mot de passe oublié ? »." });
      const { data: u } = await sb.auth.admin.getUserById(t.user_id), ident = String(u?.user?.email || "").split("@")[0];
      if (ident && mdp.includes(ident)) return J({ erreur: "Le mot de passe ne doit pas contenir votre numéro." });
      const { error } = await sb.auth.admin.updateUserById(t.user_id, { password: mdp }); if (error) return J({ erreur: error.message });
      await sb.from("mdp_jetons").update({ utilise_le: new Date().toISOString() }).eq("id", t.id);
      await sb.from("profiles").update({ must_change: false }).eq("id", t.user_id);
      const { data: p } = await sb.from("profiles").select("nom").eq("id", t.user_id).maybeSingle();
      await sb.from("mdp_demandes").update({ statut: "lien_utilise", traite_le: new Date().toISOString(), traite_par: "lien par e-mail" }).eq("user_id", t.user_id).eq("statut", "lien_envoye");
      await sb.rpc("notifier", { p_roles: null, p_users: [RESP], p_cat: "compte", p_titre: "🔑 Mot de passe changé par e-mail", p_corps: `${p?.nom || "Un collaborateur"} a choisi un nouveau mot de passe avec le lien reçu par e-mail.`, p_lien: "mdp", p_ref: "mdp:email", p_sauf: null });
      return J({ ok: true, identifiant: ident });
    }
    return J({ erreur: "mode inconnu" }, 400);
  } catch (e) { return J({ erreur: String((e as Error).message || e).slice(0, 200) }, 500); }
});
