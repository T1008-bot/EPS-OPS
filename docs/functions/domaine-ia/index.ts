/* Classement par l'IA du domaine d'une tâche ou d'un signalement saisi librement (qui doit le voir) */
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Content-Type": "application/json" };
const J = (o: unknown) => new Response(JSON.stringify(o), { status: 200, headers: CORS });
const D = ["N", "M", "compta", "appro", "magasin", "tech", "rh", "ops"];
const SYS = `Tu classes une tâche ou un signalement de l'application EPS OPS (société EPS : nettoyage de l'aéroport de Nouakchott et Manutention bagages) dans le domaine du service qui doit la voir et la traiter.
Domaines : N = Nettoyage (propreté, toilettes, cabines d'avion, déchets, matériel de nettoyage) ; M = Manutention bagages (bagages, soutes, chargement, PSM/LDM/CPM, fauteuils roulants/PMR, tapis) ; compta = comptabilité (paie, factures, paiements) ; appro = approvisionnement et achats (demandes d'achat, fournisseurs, commandes) ; magasin = stock et magasins ; tech = technique (pannes, réparations, maintenance, électricité, plomberie) ; rh = ressources humaines (contrats, congés, discipline, recrutement) ; ops = commun à toutes les équipes opérationnelles ou indéterminé.
Réponds UNIQUEMENT en json : {"domaine": "<un des codes>"}`;
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const { texte } = await req.json(); const t = String(texte || "").trim(); if (!t) return J({ domaine: "ops" });
    const akey = Deno.env.get("ANTHROPIC_API_KEY"), okey = Deno.env.get("OPENAI_API_KEY"), pref = (Deno.env.get("IA_FOURNISSEUR") || "").toLowerCase();
    let txt = "";
    if (okey && (pref === "openai" || !akey)) {
      const r = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { authorization: "Bearer " + okey, "content-type": "application/json" }, body: JSON.stringify({ model: Deno.env.get("IA_MODEL_OPENAI") || "gpt-4o", temperature: 0, max_tokens: 30, response_format: { type: "json_object" }, messages: [{ role: "system", content: SYS }, { role: "user", content: t.slice(0, 2000) }] }) });
      if (!r.ok) return J({ domaine: "ops" }); txt = (await r.json()).choices?.[0]?.message?.content || "";
    } else if (akey) {
      const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": akey, "anthropic-version": "2023-06-01", "content-type": "application/json" }, body: JSON.stringify({ model: Deno.env.get("IA_MODEL") || "claude-sonnet-4-5", max_tokens: 30, system: SYS, messages: [{ role: "user", content: t.slice(0, 2000) }] }) });
      if (!r.ok) return J({ domaine: "ops" }); txt = ((await r.json()).content || []).map((c: { text?: string }) => c.text || "").join("");
    } else return J({ domaine: "ops" });
    const m = txt.match(/\{[\s\S]*\}/), d = String(JSON.parse(m ? m[0] : txt).domaine || "ops");
    return J({ domaine: D.includes(d) ? d : "ops" });
  } catch (_e) { return J({ domaine: "ops" }); }
});
