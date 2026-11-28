/* PDF d'un rapport Jotform, récupéré avec la clé API (le lien public Jotform demande une connexion) */
import { createClient } from "jsr:@supabase/supabase-js@2";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const u = new URL(req.url); let sid = u.searchParams.get("sid") || "";
    if (!sid && req.method === "POST") sid = String((await req.json()).sid || "");
    sid = sid.replace(/\D/g, ""); if (!sid) return new Response("sid manquant", { status: 400, headers: CORS });
    const key = Deno.env.get("JOTFORM_API_KEY")!, sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data } = await sb.from("rapports_staff").select("form_id").eq("submission_id", sid).maybeSingle();
    const f = data?.form_id || "";
    const urls = [
      `https://api.jotform.com/generatePDF?formid=${f}&submissionid=${sid}&apikey=${key}&download=1`,
      `https://eu-api.jotform.com/generatePDF?formid=${f}&submissionid=${sid}&apikey=${key}&download=1`,
      `https://api.jotform.com/pdf-converter/${f}/fill-pdf?download=1&submissionID=${sid}&apikey=${key}`,
      `https://www.jotform.com/pdf-submission/${sid}?apiKey=${key}`,
    ];
    const essais: string[] = [];
    for (const x of urls) {
      try { const r = await fetch(x, { redirect: "follow" }); const ct = r.headers.get("content-type") || "";
        if (r.ok && /pdf/i.test(ct)) return new Response(await r.arrayBuffer(), { headers: { ...CORS, "content-type": "application/pdf", "content-disposition": `inline; filename="rapport_${sid}.pdf"` } });
        essais.push(r.status + " " + ct.slice(0, 30)); } catch (e) { essais.push(String(e).slice(0, 60)); }
    }
    return new Response("PDF indisponible : " + essais.join(" | "), { status: 502, headers: CORS });
  } catch (e) { return new Response(String(e).slice(0, 200), { status: 500, headers: CORS }); }
});
