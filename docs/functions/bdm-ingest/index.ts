// Relais Gmail authentifié. Traitement local des messages, sans prestataire de traduction.
import { localFr, prepare } from "./smartfm.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-eps-secret",
  "Content-Type": "application/json",
};
const J = (o: unknown, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: CORS });
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const sb = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
  try {
    const b = await req.json(),
      sec = req.headers.get("x-eps-secret") || b.secret || "";
    const { data: s } = await sb.from("app_secrets").select("v").eq(
      "k",
      "msg_secret",
    ).maybeSingle();
    if (!(sec && s && sec === s.v)) return J({ erreur: "non_autorise" }, 401);
    const source = String(b.from || "").trim().toLowerCase();
    const from = source.match(/^[^<>]*<([^<>]+)>$/)?.[1] || source;
    const direct = from === "helpdesk@smartfm.in";
    if (!direct && !/^(?:rama|ismail|aly)@eps\.mr$/.test(from)) {
      return J({ ignore: true, raison: "source" });
    }
    const subject = String(b.subject || "").slice(0, 300);
    if (/\b(closed|cancelled|canceled|completed|resolved)\b/i.test(subject)) {
      return J({ ignore: true });
    }
    const body = String(b.body || "").slice(0, 500000);
    const received_at = b.received_at
      ? new Date(b.received_at).toISOString()
      : new Date().toISOString();
    const plain = body.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ")
      .trim();
    const ref = (subject + " " + plain).match(
      /\bNKC[\s-]*BDM[\s-]*(\d{3,10})\b/i,
    );
    const cleaning =
      /\b(cleaning|nettoyage|housekeeping|m[eé]nage|poubelles?|waste|dirty|toilets?|sanitaires?|soap|washrooms?|spillage|wet floor|d[eé]sinfection)\b/i;
    if (
      ref && /\bDescription\b/i.test(plain) &&
      /complaint|service request/i.test(plain)
    ) {
      // Les trois relais EPS peuvent transférer le tableau SmartFM depuis leur propre adresse.
      let p;
      try {
        p = prepare({
          box: "gmail",
          from: "helpdesk@smartfm.in",
          subject,
          body,
          received_at,
        });
      } catch {
        return J({ erreur: "smartfm_format" }, 422);
      }
      if (
        cleaning.test(p.details.nature + " " + p.details.desc) ||
        p.details.service === "manutention"
      ) {
        const { data, error } = await sb.rpc("eps_bdm_ingest", { p });
        if (error) return J({ erreur: "smartfm_traitement" }, 500);
        return J({ ...data, bdm: p.details.ref, concerne_eps: true });
      }
    }
    // Les autres BDM conservent le circuit Help Desk. Ne pas créer de tâche sur un courriel sans référence.
    const bdm = ref
      ? "NKC-BDM-" + ref[1]
      : (subject + " " + plain).match(/\bBDM\s*[:#n°º. -]*\s*(\d{3,10})\b/i)
        ?.[1];
    if (!bdm) return J({ ignore: true, raison: "reference" });
    const mid = String(b.message_id || "") || "gmail:" + bdm;
    const { data: prior, error: readError } = await sb.from("bdm_recus").select(
      "id",
    ).eq("bdm", bdm).limit(1).maybeSingle();
    if (readError) return J({ erreur: "lecture" }, 500);
    if (prior) return J({ doublon: true, id: prior.id });
    const mask = (value: string) =>
      value.replace(/[\w.+-]+@[\w.-]+\.\w+/g, "[courriel]").replace(
        /(?:\+?\d[() .-]?){8,}/g,
        "[téléphone]",
      );
    const desc = mask(
      plain.match(
        /\bDescription\s*:?\s*(.{1,4000}?)(?=\s+(Priority|Register By|Please click)|$)/i,
      )?.[1] || plain.slice(0, 4000),
    );
    const handling = /\b(baggage handling|manutention|bagages?)\b/i.test(desc);
    const concerne_eps = handling || cleaning.test(desc);
    const { data: row, error } = await sb.from("bdm_recus").insert({
      message_id: mid,
      recu_le: received_at,
      expediteur: from,
      sujet: mask(subject),
      texte: desc,
      bdm,
      objet: (localFr(desc) || desc || mask(subject)).slice(0, 180),
      domaine: handling ? "manutention" : concerne_eps ? "nettoyage" : null,
      concerne_eps,
      priorite: concerne_eps ? "urgente" : null,
    }).select("id").single();
    if (error) {
      return error.code === "23505"
        ? J({ doublon: true })
        : J({ erreur: "enregistrement" }, 500);
    }
    const r = await sb.rpc("bdm_recu_tache", { p_id: row.id });
    return r.error
      ? J({ erreur: "traitement" }, 500)
      : J({ ok: true, id: row.id, bdm, concerne_eps, tache: r.data });
  } catch {
    return J({ erreur: "echec" }, 500);
  }
});
