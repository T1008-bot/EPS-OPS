/* Import des rapports Jotform « Sweeping Truck Intervention » (camion balayeur) dans balayeur_interventions ; appelé toutes les heures par pg_cron */
import { createClient } from "jsr:@supabase/supabase-js@2";
const FORM = "251694254803056";
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
Deno.serve(async (req: Request) => {
  try {
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: sec } = await sb.from("app_secrets").select("v").eq("k", "msg_secret").maybeSingle();
    if (!sec || req.headers.get("x-secret") !== sec.v) return J({ erreur: "non_autorise" }, 401);
    const key = Deno.env.get("JOTFORM_API_KEY")!; let out: Record<string, unknown>[] = [];
    for (const host of ["https://api.jotform.com", "https://eu-api.jotform.com"]) {
      const r = await fetch(`${host}/form/${FORM}/submissions?apiKey=${key}&limit=1000&orderby=created_at`); if (!r.ok) continue;
      const j = await r.json(); if (Array.isArray(j.content)) { out = j.content; break; } }
    const rows = out.filter(s => s.status != "DELETED").map((s: any) => { const A: any = s.answers || {}, by = (n: string) => Object.values(A).find((x: any) => x.name == n) as any;
      const d = by("q2_datetime0")?.answer || {}, t = by("q7_time5")?.answer || {}, j0 = d.year && d.month && d.day ? `${d.year}-${String(d.month).padStart(2, "0")}-${String(d.day).padStart(2, "0")}` : String(s.created_at).slice(0, 10);
      const arr = (x: any) => Array.isArray(x?.answer) ? x.answer : x?.answer ? [x.answer] : [];
      return { submission_id: String(s.id), jour: j0, debut: t.timeInput || (t.hourSelect ? `${t.hourSelect}:${t.minuteSelect || "00"}` : null), fin: t.timeInputRange || (t.hourSelectRange ? `${t.hourSelectRange}:${t.minuteSelectRange || "00"}` : null),
        zone: by("q5_dropdown3")?.answer || null, type: by("q6_dropdown4")?.answer || null, lieu: by("locationDetails")?.answer || null, conducteur: by("driver")?.answer || null, badge: by("badge")?.answer || null,
        photos_avant: arr(by("q9_fileupload7")), photos_apres: arr(by("q10_fileupload8")), desc_avant: by("descriptionFor")?.answer || null, desc_apres: by("descriptionFor18")?.answer || null,
        cree_le: String(s.created_at).replace(" ", "T") + "Z" }; });
    if (rows.length) { const { error } = await sb.from("balayeur_interventions").upsert(rows, { onConflict: "submission_id", ignoreDuplicates: false }); if (error) return J({ erreur: error.message }, 500); }
    return J({ ok: rows.length });
  } catch (e) { return J({ erreur: String(e).slice(0, 200) }, 500); }
});
