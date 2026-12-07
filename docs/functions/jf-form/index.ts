// EPS OPS — formulaires Jotform « Situation du staff » : listes de matricules à cocher tenues à jour d'après l'annuaire
// Règle des formulaires : chefs d'équipe en tête (« matricule Nom »), puis matricules des agents, puis AUCUN ; superviseurs non listés ;
// Manutention : les chefs des trois équipes (et les chefs en rotation) figurent dans chaque liste.
// Mode « renommer » : remplace un nom (option exacte) dans une liste déroulante / cases à cocher d'un formulaire (unification des noms).
import { createClient } from "jsr:@supabase/supabase-js@2";
const TOKEN = "jf-8c3d1a6e52b94f70";
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });
const F: Record<string, { form: string; champs: string[] }> = {
  "Équipe 1": { form: "261955678678582", champs: ["ABSENCESNonJustifiees", "absencesJustifiees18", "enConge"] },
  "Équipe 2": { form: "261955678678582", champs: ["saisissezUne", "absencesJustifiees", "enConges"] },
  "Équipe 3": { form: "261955678678582", champs: ["absencesNon", "absencesJustifiees35", "congesN3"] },
  "Équipe 4": { form: "261955678678582", champs: ["absencesNon37", "absencesJustifiees38", "congesN4"] },
  "Manutention 1": { form: "252725750332050", champs: ["saisissezUne", "absencesJustifiees", "congesM1"] },
  "Manutention 2": { form: "252725750332050", champs: ["ABSENCESNonJustifiees", "absencesJustifiees18", "congesM2"] },
  "Manutention 3": { form: "252725750332050", champs: ["absencesNon", "absencesJustifiees19", "congesM3"] },
};
let DERR = "";
async function jf(path: string, init?: RequestInit) {
  const key = Deno.env.get("JOTFORM_API_KEY")!; DERR = "";
  for (const host of ["api.jotform.com", "eu-api.jotform.com"]) {
    const r = await fetch(`https://${host}${path}${path.includes("?") ? "&" : "?"}apiKey=${key}`, init);
    if (r.ok) return await r.json();
    DERR += `${host} ${r.status} ${(await r.text()).slice(0, 160)} | `;
  }
  throw new Error("API Jotform inaccessible : " + DERR);
}
const mat = (l: string) => (String(l).match(/^\s*(\d{4})/) || [])[1] || null;
Deno.serve(async (req) => {
  if (req.headers.get("x-jf-token") !== TOKEN) return J({ erreur: "interdit" }, 403);
  try {
    const b = await req.json();
    if (b.mode === "questions") {
      const form = String(b.form || "").replace(/\D/g, "");
      const q = (await jf(`/form/${form}/questions`)).content || {};
      if (b.brut) return J({ questions: Object.values(q) });
      return J({ questions: Object.values(q).map((x: any) => ({ qid: x.qid, name: x.name, type: x.type, text: x.text, items: x.items, options: x.options })) });
    }
    if (b.mode === "renommer") {
      /* b.changements = [{ form, qid, ancien, nouveau }] ; options séparées par « | » ; seule l'option exactement égale à « ancien » est remplacée */
      const out: any[] = [];
      for (const c of (b.changements || []) as any[]) {
        const form = String(c.form || "").replace(/\D/g, ""), qid = String(c.qid || "").replace(/\D/g, "");
        try {
          const q = (await jf(`/form/${form}/question/${qid}`)).content || {};
          const L = String(q.options || "").split("|"), i = L.findIndex((x) => x.trim() === String(c.ancien).trim());
          if (i < 0) { out.push({ ...c, ok: false, raison: "option introuvable", options: q.options }); continue; }
          if (L.some((x, k) => k !== i && x.trim() === String(c.nouveau).trim())) { L.splice(i, 1); } else L[i] = String(c.nouveau).trim();
          if (b.appliquer) { const fd = new URLSearchParams(); fd.append("question[options]", L.join("|"));
            await jf(`/form/${form}/question/${qid}`, { method: "POST", body: fd, headers: { "Content-Type": "application/x-www-form-urlencoded" } }); }
          out.push({ ...c, ok: true, options: L.join("|") });
        } catch (e) { out.push({ ...c, ok: false, raison: String((e as Error).message).slice(0, 300) }); }
      }
      return J({ resultats: out });
    }
    if (b.mode === "creer") {
      /* crée un NOUVEAU formulaire (aucun formulaire existant n'est modifié) : b.questions = { "1": {type, text, name, ...} }, b.properties = { title, ... } */
      const r = await jf(`/form`, { method: "PUT", body: JSON.stringify({ questions: b.questions || {}, properties: b.properties || {} }), headers: { "Content-Type": "application/json" } });
      return J({ form: r.content });
    }
    if (b.mode === "formulaires") {
      /* tous les formulaires du compte : id, titre, statut, nb de soumissions, dernière soumission */
      const L = (await jf(`/user/forms?limit=1000`)).content || [];
      return J({ formulaires: L.map((f: any) => ({ id: f.id, titre: f.title, statut: f.status, n: f.count, derniere: f.last_submission, maj: f.updated_at })) });
    }
    if (b.mode === "scan") {
      /* listes à choix (options « | » ou items « \n ») de plusieurs formulaires, filtrées par un motif de noms */
      const re = new RegExp(String(b.motif || "."), "i"), out: any[] = [];
      for (const form of (b.forms || []) as string[]) {
        try {
          const q = (await jf(`/form/${String(form).replace(/\D/g, "")}/questions`)).content || {};
          for (const x of Object.values(q) as any[]) for (const champ of ["options", "items", "special"]) {
            const v = x[champ]; if (typeof v !== "string" || !v || !re.test(v)) continue;
            out.push({ form, qid: x.qid, name: x.name, type: x.type, text: x.text, champ, valeur: v });
          }
        } catch (e) { out.push({ form, erreur: String((e as Error).message).slice(0, 200) }); }
      }
      return J({ listes: out });
    }
    if (b.mode === "definir") {
      /* b.changements = [{ form, qid, champ: "options"|"items", valeur }] : remplace la liste entière */
      const out: any[] = [];
      for (const c of (b.changements || []) as any[]) {
        const form = String(c.form || "").replace(/\D/g, ""), qid = String(c.qid || "").replace(/\D/g, ""), ch = c.champ === "items" ? "items" : "options";
        try {
          if (b.appliquer) { const fd = new URLSearchParams(); fd.append(`question[${ch}]`, String(c.valeur));
            await jf(`/form/${form}/question/${qid}`, { method: "POST", body: fd, headers: { "Content-Type": "application/x-www-form-urlencoded" } }); }
          const q = (await jf(`/form/${form}/question/${qid}`)).content || {};
          out.push({ form, qid, ok: !b.appliquer || q[ch] === String(c.valeur), actuel: q[ch] });
        } catch (e) { out.push({ form, qid, ok: false, raison: String((e as Error).message).slice(0, 300) }); }
      }
      return J({ resultats: out });
    }
    if (b.mode === "soumissions") {
      const form = String(b.form || "").replace(/\D/g, "");
      const s = (await jf(`/form/${form}/submissions?limit=${+b.limit || 50}`)).content || [];
      return J({ soumissions: s.map((x: any) => ({ id: x.id, created_at: x.created_at, answers: Object.fromEntries(Object.values(x.answers || {}).filter((a: any) => a.answer != null).map((a: any) => [a.name, a.prettyFormat || a.answer])) })) });
    }
    if (b.mode === "statut") {
      /* désactive (DISABLED) ou réactive (ENABLED) un formulaire ; les soumissions déjà reçues sont conservées */
      const form = String(b.form || "").replace(/\D/g, ""), st = b.statut === "ENABLED" ? "ENABLED" : "DISABLED";
      const fd = new URLSearchParams(); fd.append("properties[status]", st);
      await jf(`/form/${form}/properties`, { method: "POST", body: fd, headers: { "Content-Type": "application/x-www-form-urlencoded" } });
      const p = (await jf(`/form/${form}/properties/status`)).content;
      return J({ form, statut: p?.status ?? p });
    }
    if (b.mode === "equipes") {
      const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
      const { data: AG } = await sb.from("agents").select("matricule,nom,equipe,fonction").eq("actif", true);
      const L = (AG || []) as any[], cache: Record<string, any> = {}, out: any[] = [];
      const vise = b.equipes ? new Set(b.equipes) : null;
      for (const [eq, cf] of Object.entries(F)) {
        if (vise && !vise.has(eq) && !(eq.startsWith("Manutention") && [...vise].some((x: any) => String(x).startsWith("Manutention")))) continue;
        if (!cache[cf.form]) cache[cf.form] = (await jf(`/form/${cf.form}/questions`)).content || {};
        const Q = Object.values(cache[cf.form]) as any[], manut = eq.startsWith("Manutention");
        const chefs = L.filter((a) => /^chef/i.test(a.fonction || "") && (manut ? /^Manutention/.test(a.equipe || "") : a.equipe === eq)).sort((x, y) => x.matricule.localeCompare(y.matricule));
        const autres = L.filter((a) => a.equipe === eq && !/^chef|superviseur/i.test(a.fonction || "")).sort((x, y) => x.matricule.localeCompare(y.matricule));
        const voulu = [...chefs.map((a) => `${a.matricule} ${a.nom}`), ...autres.map((a) => a.matricule), "AUCUN"];
        const q0 = Q.find((x) => x.name === cf.champs[0]); const actuel = String(q0?.items || "").split(/\n/).map((x) => x.trim()).filter(Boolean);
        const A = new Set(actuel.map(mat).filter(Boolean)), V = new Set(voulu.map(mat).filter(Boolean));
        const ajout = [...V].filter((m) => !A.has(m)), retrait = [...A].filter((m) => !V.has(m));
        const r: any = { equipe: eq, annuaire: V.size, formulaire: A.size, a_ajouter: ajout.map((m) => m + " " + (L.find((a) => a.matricule === m)?.nom || "")), a_retirer: retrait };
        if (b.appliquer && (b.force || ajout.length || retrait.length)) {
          const errs: string[] = [];
          for (const ch of cf.champs) { const q = Q.find((x) => x.name === ch); if (!q) continue; const fd = new URLSearchParams(); fd.append("question[items]", voulu.join("\n"));
            try { await jf(`/form/${cf.form}/question/${q.qid}`, { method: "POST", body: fd, headers: { "Content-Type": "application/x-www-form-urlencoded" } }); } catch (e) { errs.push(ch + " : " + String((e as Error).message).slice(0, 300)); } }
          r.mis_a_jour = errs.length === 0; if (errs.length) r.erreurs = errs;
        }
        out.push(r);
      }
      return J({ equipes: out });
    }
    return J({ erreur: "mode inconnu" }, 400);
  } catch (e) { return J({ erreur: String((e as Error).message || e) }, 500); }
});
