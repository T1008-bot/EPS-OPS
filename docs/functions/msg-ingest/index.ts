import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-eps-secret", "Content-Type": "application/json" };
// deno-lint-ignore-file no-explicit-any
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: CORS });
const MOIS: Record<string, number> = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 };
const ICI = "NKC";

/* vol en escale avec une autre destination : on ne garde que la partie qui concerne Nouakchott (NKC) */
function partNKC(type: string, lines: string[]) {
  const U = (l: string) => l.toUpperCase();
  if (type == "LDM") {
    const dests = lines.filter((l) => /^-[A-Z]{3}\./.test(U(l)));
    if (dests.length < 2 || !dests.some((l) => U(l).startsWith("-" + ICI + "."))) return null;
    const out: string[] = []; let garde = true, vu = false;
    for (const l of lines) { const u = U(l);
      if (/^-[A-Z]{3}\./.test(u)) { garde = u.startsWith("-" + ICI + "."); vu = true; if (garde) out.push(l); continue; }
      if (/^SI\s+[A-Z]{3}\b/.test(u)) { if (u.startsWith("SI " + ICI)) out.push(l); continue; }
      if (!vu || garde) out.push(l); }
    return out;
  }
  if (type == "PSM") {
    const dests = lines.filter((l) => /^-[A-Z]{3}\s+(\d+PAX|NIL)\b/.test(U(l)));
    if (dests.length < 2 || !dests.some((l) => U(l).startsWith("-" + ICI + " "))) return null;
    const out: string[] = []; let garde = true, vu = false;
    for (const l of lines) { const u = U(l);
      if (/^-[A-Z]{3}\s+(\d+PAX|NIL)\b/.test(u)) { garde = u.startsWith("-" + ICI + " "); vu = true; if (garde) out.push(l); continue; }
      if (/^ENDPSM/.test(u)) { out.push(l); continue; }
      if (!vu || garde) out.push(l); }
    return out;
  }
  return null;
}

function parse(subject: string, body: string, recu: Date) {
  const raw = (body || "").replace(/\r/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ");
  let lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
  let type = "";
  /* objet : PSM / LDM / CPM n'importe où (y compris après « Fwd: », « TR : », « [EXT] »…) ; sinon une ligne seule dans le corps */
  const ts = subject.toUpperCase().match(/(?:^|[^A-Z0-9])(PSM|LDM|CPM)(?![A-Z0-9])/);
  if (ts) type = ts[1]; else { const l = lines.find((x) => /^(PSM|LDM|CPM)$/i.test(x)); if (l) type = l.toUpperCase(); }
  if (!type) return null;
  const out: Record<string, any> = {};
  let numero = "", jour: string | null = null, station = "", part = "";
  const idx = lines.findIndex((x) => x.toUpperCase() === type);
  const idl = (idx >= 0 ? lines[idx + 1] : "") || subject.replace(/^.*?-\s*/, "");
  const m1 = idl.toUpperCase().match(/^([A-Z0-9_]{3,8})\/(\d{1,2})(?:([A-Z]{3}))?/) || subject.toUpperCase().match(/([A-Z0-9]{2}\d{1,5})\/(\d{1,2})(?:([A-Z]{3}))?/);
  if (m1) {
    numero = m1[1]; const d = +m1[2];
    let mo = m1[3] ? MOIS[m1[3]] : 0;
    if (!mo) {
      mo = recu.getUTCMonth() + 1; if (d - recu.getUTCDate() > 15) mo = mo == 1 ? 12 : mo - 1; else if (recu.getUTCDate() - d > 15) mo = mo == 12 ? 1 : mo + 1;
    }
    let y = recu.getUTCFullYear(); if (mo - (recu.getUTCMonth() + 1) > 6) y--; else if ((recu.getUTCMonth() + 1) - mo > 6) y++;
    jour = `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const st = idl.toUpperCase().match(/\s([A-Z]{3})(?:\s|$)/); if (st) station = st[1];
    const pt = idl.toUpperCase().match(/PART\s*(\d+)/); if (pt) part = pt[1];
    const rg = idl.toUpperCase().match(/\.([A-Z0-9]{4,6})\.([A-Z]\d+[A-Z]?\d*)/); if (rg) { out.immat = rg[1]; out.config = rg[2]; }
  }
  const org = raw.match(/ORG_AIRPORT:\s*([A-Z]{3})/i); if (org && !station) station = org[1].toUpperCase();
  const iss = raw.match(/ISSUANCE DATE AND TIME:\s*(\d{1,2})([A-Z]{3})\s+(\d{1,2}):(\d{2})/i); if (iss) out.emis = `${iss[1]}${iss[2].toUpperCase()} ${iss[3]}:${iss[4]} UTC`;

  /* escale : uniquement les données de NKC (les autres destinations sont gardées pour information) */
  const nk = partNKC(type, lines);
  if (nk) { out.escale = true; out.autres_destinations = lines.filter((l) => /^-[A-Z]{3}[.\s]/.test(l.toUpperCase())).map((l) => l.slice(1, 4).toUpperCase()).filter((x) => x != ICI); lines = nk; }
  const all = (subject + "\n" + lines.join("\n")).toUpperCase();

  if (type == "PSM") {
    const dest: Record<string, { pax: number; ssr: number }> = {}, ssr: Record<string, number> = {}, pax: { nom: string; siege: string; ssr: string }[] = [];
    let lastP: { nom: string; siege: string; ssr: string } | null = null;
    for (const l of lines) {
      const d = l.toUpperCase().match(/^-([A-Z]{3})\s+(\d+)PAX(?:\s*\/\s*(\d+)SSR)?/);
      if (d) { dest[d[1]] = { pax: +d[2], ssr: +(d[3] || 0) }; continue; }
      const s = l.toUpperCase().match(/^([A-Z]{4})\s+((?:\d{3}[A-Z]\s*)+)$/);
      if (s) { const n = [...s[2].matchAll(/(\d{3})[A-Z]/g)].reduce((a, x) => a + +x[1], 0); ssr[s[1]] = (ssr[s[1]] || 0) + n; continue; }
      const p = l.toUpperCase().match(/^(\d)([A-Z' .\-]+\/[A-Z' .\-]+?)\s+(\d{2,3}[A-Z])(?:\s|$)/);
      if (p) { lastP = { nom: p[2].trim(), siege: p[3], ssr: "" }; pax.push(lastP); continue; }
      if (lastP && /^[A-Z]{4}(\s+[A-Z]{4})*$/.test(l.toUpperCase())) { lastP.ssr = l.toUpperCase().split(/\s+/)[0]; lastP = null; }
    }
    if (!Object.keys(ssr).length) pax.forEach((p) => p.ssr && (ssr[p.ssr] = (ssr[p.ssr] || 0) + 1));
    out.destinations = dest; out.ssr = ssr; out.pax_liste = pax;
    out.pax = Object.values(dest).reduce((a, x) => a + x.pax, 0);
    out.pmr = (ssr.WCHR || 0) + (ssr.WCHS || 0) + (ssr.WCHC || 0);
  } else if (type == "LDM") {
    const px = all.match(/\.PAX\/(\d+)\/(\d+)(?:\/(\d+))?/); if (px) { out.pax_classes = px.slice(1).filter(Boolean).map(Number); out.pax = out.pax_classes.reduce((a: number, b: number) => a + b, 0); }
    const w = all.match(/\.T(\d+)/); if (w) out.poids_total = +w[1];
    const bg = all.match(/\bBAG\s+(\d+)/); if (bg) out.bagages_kg = +bg[1];
    const fr = all.match(/\bFRE\s+(\d+)/); if (fr) out.fret_kg = +fr[1];
    const po = all.match(/\bPOS\s+(\d+)/); if (po) out.poste_kg = +po[1];
    const bp = all.match(/\bB\s+(\d+)\s*\/\s*(\d+)/); if (bp) { out.bagages_pieces = +bp[1]; if (!out.bagages_kg) out.bagages_kg = +bp[2]; }
    const fu = all.match(/FUEL IN TANKS\s+(\d+)/); if (fu) out.carburant = +fu[1];
    const cg = all.match(/TOTAL GROSS JOINING CARGO:\s*(\d+)/); if (cg) out.fret_kg = out.fret_kg ?? +cg[1];
    const hd = all.match(/LOAD IN CPTS\s+([^\n]+)/); if (hd) out.soutes = hd[1].trim();
    const dm = all.match(/^-?\s*([A-Z]{3})\.(\d+)\/(\d+)/m); if (dm) out.destination = dm[1];
    /* répartition par soute du tronçon NKC : .1/1260.4/3681.5/304 */
    const sl = lines.find((l) => /^-[A-Z]{3}\./.test(l.toUpperCase())); if (sl) { const cp = [...sl.matchAll(/\.(\d)\/(\d+)/g)].map((x) => ({ soute: +x[1], kg: +x[2] })); if (cp.length) out.compartiments = cp; const g = sl.match(/^-[A-Z]{3}\.(\d+)\/(\d+)\/(\d+)\/(\d+)/); if (g) out.pax_detail = { hommes: +g[1], femmes: +g[2], enfants: +g[3], bebes: +g[4] }; }
  } else {
    const hd = all.match(/LOAD IN CPTS\s+([^\n]+)/); if (hd) out.soutes = hd[1].trim();
    const bp = all.match(/\bB\s+(\d+)\s*\/\s*(\d+)/); if (bp) { out.bagages_pieces = +bp[1]; out.bagages_kg = +bp[2]; }
    out.uld = lines.filter((l) => /^-\d+\//.test(l)).length;
  }
  return { type, numero, jour, station, part, parse: out };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  let b: any = {}, src = "mail", recuIso: string | null = null;
  const journal = (resultat: unknown) => sb.from("msg_ingest_journal").insert({ source: src, sujet: String(b.subject || "").slice(0, 300), expediteur: String(b.from || b.sender || "").slice(0, 200) || null, recu_le: recuIso, resultat, extrait: String(b.body || "").replace(/<[^>]+>/g, " ").slice(0, 400) });
  try {
    b = await req.json();
    const sec = req.headers.get("x-eps-secret") || b.secret || "";
    let par: string | null = null;
    const { data: s } = await sb.from("app_secrets").select("v").eq("k", "msg_secret").maybeSingle();
    /* recalcul d'une analyse existante (sans nouvel enregistrement) */
    if (b.reparse && sec && s && sec === s.v) { const r = parse(String(b.subject || ""), String(b.body || ""), new Date(b.received_at || Date.now())); return J({ analyse: r }); }
    if (!(sec && s && sec === s.v)) {
      const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
      const { data: u } = await sb.auth.getUser(tok);
      if (!u?.user) { await journal({ erreur: "non_autorise" }); return J({ erreur: "non_autorise" }, 401); }
      const { data: p } = await sb.from("profiles").select("role,nom,actif").eq("id", u.user.id).maybeSingle();
      if (!p?.actif || !["direction", "responsable_ops", "coordinateur_ops", "superviseur_principal", "superviseur_nettoyage", "superviseur_bagages", "chef_nettoyage", "chef_bagages"].includes(p.role)) return J({ erreur: "interdit" }, 403);
      src = "manuel"; par = p.nom;
    }
    const recu = b.received_at ? new Date(b.received_at) : new Date();
    if (isNaN(recu.getTime())) { await journal({ erreur: "date_invalide" }); return J({ erreur: "date_invalide" }, 400); }
    recuIso = recu.toISOString();
    const blocs: { subject: string; body: string }[] = [];
    if (src == "manuel" && !b.subject) {
      const t = String(b.body || ""); const parts = t.split(/(?=^\s*(?:ORG_AIRPORT:[^\n]*\n\s*)?(?:PSM|LDM|CPM)\s*$)/im).filter((x) => /(PSM|LDM|CPM)/i.test(x));
      (parts.length ? parts : [t]).forEach((x) => blocs.push({ subject: "", body: x }));
    } else blocs.push({ subject: String(b.subject || ""), body: String(b.body || "") });
    const res: unknown[] = [];
    for (const x of blocs) {
      const r = parse(x.subject, x.body, recu);
      if (!r) { res.push({ erreur: "format_non_reconnu" }); continue; }
      const brut = (x.subject ? x.subject + "\n" : "") + x.body.trim();
      const hash = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(r.type + r.numero + r.jour + r.part + x.body.replace(/\s+/g, "")));
      const h = [...new Uint8Array(hash)].map((v) => v.toString(16).padStart(2, "0")).join("");
      const { data, error } = await sb.from("messages_vol").insert({ type: r.type, numero: r.numero, jour: r.jour, station: r.station, part: r.part, recu_le: recu.toISOString(), source: src, brut: brut.slice(0, 20000), parse: r.parse, par, hash: h }).select("id,vol_id").maybeSingle();
      if (error) res.push(error.code == "23505" ? { doublon: true, type: r.type, numero: r.numero } : { erreur: error.message });
      else res.push({ ok: true, type: r.type, numero: r.numero, jour: r.jour, vol_id: data?.vol_id });
    }
    await journal(res);
    return J({ resultats: res });
  } catch (e) { await journal({ erreur: "echec", detail: String(e).slice(0, 200) }).catch(() => {}); return J({ erreur: "echec", detail: String(e).slice(0, 200) }, 500); }
});
