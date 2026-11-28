import { createClient } from "jsr:@supabase/supabase-js@2";
import * as XLSX from "npm:xlsx@0.18.5";
// deno-lint-ignore-file no-explicit-any
/* Flight allocation reçu par e-mail (boîte archiveseps@gmail.com, relais Apps Script) :
   - { etat: true } : faut-il chercher ? (à partir de 23h30 pour le lendemain, puis le matin jusqu'à réception ; plus rien une fois reçu)
   - { fichiers: [{ nom, b64 }] } : lecture du fichier Excel joint, même analyse que l'import manuel, upsert dans allocation_vol. */
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-eps-secret", "Content-Type": "application/json" };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: CORS });
const MON: Record<string, number> = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 };
const nvol = (n: unknown) => String(n || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^([A-Z]{2}|[A-Z][0-9]|[0-9][A-Z])0+(?=[0-9])/, "$1");
const ymd = (d: Date) => d.toISOString().slice(0, 10);

function parseAlloc(rows: any[][]) {
  const ym = String(rows[1] && rows[1][0] || "").match(/(\d{1,2})-([A-Za-z]{3})-(\d{4})/), ry = ym ? +ym[3] : new Date().getUTCFullYear(), rm = ym ? MON[ym[2].toUpperCase()] : new Date().getUTCMonth() + 1;
  const hi = rows.findIndex((r) => String(r[0] || "").toUpperCase() == "FLIGHT"); if (hi < 0) return null;
  const day = (c: unknown) => { const m = String(c || "").match(/(\d{1,2})-([A-Za-z]{3})/); if (!m) return null; const mo = MON[m[2].toUpperCase()]; if (!mo) return null; let y = ry; if (mo - rm > 6) y--; else if (rm - mo > 6) y++; return `${y}-${String(mo).padStart(2, "0")}-${String(+m[1]).padStart(2, "0")}`; };
  const tm = (x: unknown) => { const v = String(x ?? "").trim(); return /^\d{3,4}$/.test(v) ? v.padStart(4, "0").replace(/(\d\d)(\d\d)/, "$1:$2") : v || null; };
  const tx = (x: unknown) => (x == null || String(x).trim() == "" ? null : String(x).trim());
  const out: any[] = [];
  rows.slice(hi + 1).forEach((r) => {
    const a = tx(r[0]), dpt = tx(r[11]);
    if (a && day(r[1])) out.push({ sens: "A", numero_brut: a, numero: nvol(a), jour: day(r[1]), station: tx(r[2]), heure_prevue: tm(r[3]), heure_estimee: tm(r[4]), heure_reelle: tm(r[5]), tapis: tx(r[6]), poste: tx(r[7]), pbb: tx(r[8]), statut: tx(r[9]), porte: null, comptoirs: null });
    if (dpt && day(r[12])) out.push({ sens: "D", numero_brut: dpt, numero: nvol(dpt), jour: day(r[12]), station: tx(r[13]), heure_prevue: tm(r[14]), heure_estimee: tm(r[15]), heure_reelle: tm(r[16]), porte: tx(r[17]), poste: tx(r[18]), pbb: tx(r[19]), comptoirs: tx(r[20]), statut: tx(r[21]), tapis: null });
  });
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  let b: any = {};
  try { b = await req.json(); } catch { return J({ erreur: "json" }, 400); }
  const sec = req.headers.get("x-eps-secret") || "";
  const { data: s } = await sb.from("app_secrets").select("v").eq("k", "msg_secret").maybeSingle();
  if (!(sec && s && sec === s.v)) return J({ erreur: "non_autorise" }, 401);

  /* faut-il chercher ? Nouakchott = UTC. 23h30 → 23h59 : planning du lendemain ; 00h → 12h : planning du jour ; sinon rien */
  if (b.etat) {
    const n = new Date(), mn = n.getUTCHours() * 60 + n.getUTCMinutes();
    const cible = mn >= 23 * 60 + 30 ? ymd(new Date(n.getTime() + 864e5)) : mn < 12 * 60 ? ymd(n) : null;
    if (!cible) return J({ chercher: false, cible: null, motif: "hors fenêtre (23h30 → 12h)" });
    const { count: c1 } = await sb.from("alloc_ingest_journal").select("*", { count: "exact", head: true }).eq("jour_principal", cible).gt("lignes", 0);
    const depuis = new Date(Date.parse(cible + "T00:00:00Z") - 6 * 3600e3).toISOString();
    const { count: c2 } = await sb.from("allocation_vol").select("*", { count: "exact", head: true }).eq("jour", cible).gte("importe_le", depuis);
    const recu = (c1 || 0) > 0 || (c2 || 0) >= 5;
    return J({ chercher: !recu, cible, recu });
  }

  const recu = b.received_at ? new Date(b.received_at) : new Date();
  const journal = (fichier: string | null, jour: string | null, lignes: number, resultat: unknown) =>
    sb.from("alloc_ingest_journal").insert({ recu_le: isNaN(recu.getTime()) ? null : recu.toISOString(), sujet: String(b.subject || "").slice(0, 300), fichier, jour_principal: jour, lignes, resultat });
  const res: any[] = [];
  for (const f of (b.fichiers || []) as { nom: string; b64: string }[]) {
    try {
      if (!/\.xlsx?$/i.test(f.nom || "")) { res.push({ fichier: f.nom, ignore: "pas un fichier Excel" }); continue; }
      const bin = Uint8Array.from(atob(f.b64 || ""), (c) => c.charCodeAt(0));
      const wb = XLSX.read(bin, { type: "array" });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: null }) as any[][];
      const L = parseAlloc(rows);
      if (!L || !L.length) { res.push({ fichier: f.nom, ignore: "pas un Flight allocation" }); await journal(f.nom, null, 0, { ignore: true }); continue; }
      const cpt: Record<string, number> = {}; L.forEach((x) => cpt[x.jour] = (cpt[x.jour] || 0) + 1);
      const jour = Object.entries(cpt).sort((a, c) => c[1] - a[1])[0][0];
      const { error } = await sb.from("allocation_vol").upsert(L.map((x) => ({ ...x, importe_par: "Relais Gmail (Archive EPS)", importe_le: new Date().toISOString() })), { onConflict: "jour,sens,numero" });
      if (error) { res.push({ fichier: f.nom, erreur: error.message }); await journal(f.nom, jour, 0, { erreur: error.message }); continue; }
      const r = { fichier: f.nom, ok: true, jour, lignes: L.length, arrivees: L.filter((x) => x.sens == "A").length, departs: L.filter((x) => x.sens == "D").length };
      res.push(r); await journal(f.nom, jour, L.length, r);
    } catch (e) { res.push({ fichier: f.nom, erreur: String(e).slice(0, 200) }); await journal(f.nom, null, 0, { erreur: String(e).slice(0, 200) }); }
  }
  const jours = res.filter((x) => x.ok).map((x) => x.jour).sort();
  return J({ resultats: res, jour: jours.length ? jours[jours.length - 1] : null }, res.some((x) => x.erreur) ? 500 : 200);
});
