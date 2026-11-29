/* Interprétation par l'IA des messages de chargement (LDM / CPM) : message clair en français, prêt à partager aux équipes de Manutention bagages */
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Content-Type": "application/json" };
const J = (o: unknown) => new Response(JSON.stringify(o), { status: 200, headers: CORS });
const SYS = `Tu es agent de coordination de la Manutention bagages d'EPS à l'aéroport de Nouakchott-Oumtounsy (NKC). On te donne le LDM (Load Message) et/ou le CPM d'un vol, déjà réduits à la seule partie qui concerne NKC (pour un vol en escale, les autres destinations ont été retirées : n'en parle jamais).
Rédige un message WhatsApp court en français, EXACTEMENT sur ce modèle (une information par ligne, omettre une ligne sans donnée, n'invente rien) :
📦 LDM — Vol <numéro> du <JJ/MM> (<arrivée|départ>, <provenance ou destination en code OACI ou IATA>)
✈️ Avion : <immatriculation> · équipage <x/y>
👥 Passagers : <total> (NKC) — <h> hommes / <f> femmes / <e> enfants / <b> bébés · par classe : <J> / <W> / <Y>
🧳 Bagages : NKC : <kg> kg
📮 Fret : NKC : <kg> kg · Poste : <kg> kg (si non nul)
🗂 Répartition par soute :
 Comp <n> : <kg> kg · comp <n> : <kg> kg …
Total sous-plancher : <kg> kg
⚠️ Observation : <une ligne par observation fournie> (seulement si des observations sont fournies)
Lecture du LDM IATA : ligne « -NKC.67/39/1/2.0.T5245.1/1260.4/3681.5/304 » = 67 hommes, 39 femmes, 1 enfant, 2 bébés, poids total T5245 kg pour NKC, puis soute 1 = 1260 kg, soute 4 = 3681 kg, soute 5 = 304 kg. « .PAX/11/11/85 » = passagers par classe (J/W/Y), pas des adultes/enfants/bébés. « SI NKC BAG 2165 FRE 2297 POS 0 » = bagages 2165 kg (des kilos, pas des pièces), fret 2297 kg, poste 0. L'en-tête « AF530/29.FHTYM.J34W24Y266.2/10 » = vol/jour, immatriculation, configuration, équipage.
Pas de signature, pas de formule de politesse. Réponds UNIQUEMENT en json : {"message": "..."}`;
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const { vol, sens, date, route, ldm, cpm, observations } = await req.json();
    if (!String(ldm || "").trim() && !String(cpm || "").trim()) return J({ erreur: "vide" });
    const user = `Vol : ${vol || "?"} · ${sens == "A" ? "arrivée" : "départ"} · ${date || ""} · ${route || ""}\n\nLDM :\n${String(ldm || "(aucun)").slice(0, 6000)}\n\nCPM :\n${String(cpm || "(aucun)").slice(0, 6000)}\n\nObservations à reprendre telles quelles :\n${(Array.isArray(observations) && observations.length ? observations : ["(aucune)"]).join("\n")}\n\n(json attendu)`;
    const akey = Deno.env.get("ANTHROPIC_API_KEY"), okey = Deno.env.get("OPENAI_API_KEY"), pref = (Deno.env.get("IA_FOURNISSEUR") || "").toLowerCase();
    let txt = "";
    if (okey && (pref === "openai" || !akey)) {
      const r = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { authorization: "Bearer " + okey, "content-type": "application/json" }, body: JSON.stringify({ model: Deno.env.get("IA_MODEL_OPENAI") || "gpt-4o", temperature: 0, max_tokens: 900, response_format: { type: "json_object" }, messages: [{ role: "system", content: SYS }, { role: "user", content: user }] }) });
      if (!r.ok) return J({ erreur: "ia_indisponible" }); txt = (await r.json()).choices?.[0]?.message?.content || "";
    } else if (akey) {
      const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": akey, "anthropic-version": "2023-06-01", "content-type": "application/json" }, body: JSON.stringify({ model: Deno.env.get("IA_MODEL") || "claude-sonnet-4-5", max_tokens: 900, system: SYS, messages: [{ role: "user", content: user }] }) });
      if (!r.ok) return J({ erreur: "ia_indisponible" }); txt = ((await r.json()).content || []).map((c: { text?: string }) => c.text || "").join("");
    } else return J({ erreur: "ia_non_configuree" });
    const m = txt.match(/\{[\s\S]*\}/); const o = JSON.parse(m ? m[0] : txt);
    return J({ message: String(o.message || "").trim() });
  } catch (e) { return J({ erreur: "echec", detail: String(e).slice(0, 200) }); }
});
