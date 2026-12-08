/* Lecture par l'IA des cartes d'embarquement photographiées (rapport Opération Wheelchairs).
   Entrée : { image (base64), mime, vols: ["AF594","AF537"], psm: [{ nom, siege, ssr }] }
   Sortie : { cartes: [{ nom, vol, date, de, vers, siege, classe, ssr, sequence, illisible }] } — une entrée par carte visible sur la photo. */
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Content-Type": "application/json" };
const J = (o: unknown) => new Response(JSON.stringify(o), { status: 200, headers: CORS });
const SYS = `Tu lis des cartes d'embarquement (boarding pass) photographiées à l'aéroport de Nouakchott-Oumtounsy (code IATA NKC, OACI GQNO), quelle que soit la compagnie et la mise en page (Air France, Royal Air Maroc, Turkish Airlines, Mauritania Airlines, Tunisair, Air Algérie, Binter, ASKY, Air Sénégal…), imprimées ou sur téléphone.
Pour CHAQUE carte visible sur la photo, relève :
- nom : nom du passager au format NOM/PRÉNOMS en majuscules. Le nom de famille est souvent imprimé en premier et en majuscules (ex. « BAL Amadou Birane » → « BAL/AMADOU BIRANE ») ; si l'ordre n'est pas certain, recopie le nom tel qu'imprimé, sans barre ;
- vol : numéro de vol (ex. AF594, L6117, TK583) ;
- date : date du vol au format JJ/MM si lisible ;
- de / vers : codes IATA de départ et d'arrivée (ex. CDG, NKC) ;
- siege : siège (ex. 45D) sans zéros de tête ; "" s'il est masqué, plié ou hors de la photo (ne le devine pas) ;
- classe : lettre ou nom de classe si imprimé ;
- ssr : code d'assistance imprimé sur la carte s'il y en a un (WCHR, WCHS, WCHC, WCMP, BLND, DEAF, MAAS…), sinon "" ;
- sequence : numéro de séquence (SEQ) si lisible.
Si un champ n'est pas lisible, mets "". N'invente rien. Si la photo ne contient aucune carte d'embarquement, renvoie une liste vide.
Réponds UNIQUEMENT en json : {"cartes":[{"nom":"","vol":"","date":"","de":"","vers":"","siege":"","classe":"","ssr":"","sequence":""}]}`;
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const { image, mime, vols, psm } = await req.json();
    if (!image) return J({ erreur: "image_absente" });
    const mt = String(mime || "image/jpeg");
    const aide = `${Array.isArray(vols) && vols.length ? `Vols attendus : ${vols.join(", ")}.` : ""}${Array.isArray(psm) && psm.length ? `\nPassagers déclarés au PSM (nom · siège · code), pour t'aider à déchiffrer un nom ou un siège mal imprimé — ne les recopie pas s'ils ne sont pas sur la photo : ${psm.slice(0, 60).map((p: any) => [p.nom, p.siege, p.ssr].filter(Boolean).join(" · ")).join(" ; ")}` : ""}`;
    const akey = Deno.env.get("ANTHROPIC_API_KEY"), okey = Deno.env.get("OPENAI_API_KEY"), pref = (Deno.env.get("IA_FOURNISSEUR") || "").toLowerCase();
    let txt = "";
    if (okey && (pref === "openai" || !akey)) {
      const r = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { authorization: "Bearer " + okey, "content-type": "application/json" }, body: JSON.stringify({ model: Deno.env.get("IA_MODEL_OPENAI") || "gpt-4o", temperature: 0, max_tokens: 1200, response_format: { type: "json_object" }, messages: [{ role: "system", content: SYS }, { role: "user", content: [{ type: "text", text: (aide || "Lis les cartes.") + "\n(json attendu)" }, { type: "image_url", image_url: { url: `data:${mt};base64,${image}` } }] }] }) });
      if (!r.ok) return J({ erreur: "ia_indisponible", detail: (await r.text()).slice(0, 200) }); txt = (await r.json()).choices?.[0]?.message?.content || "";
    } else if (akey) {
      const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": akey, "anthropic-version": "2023-06-01", "content-type": "application/json" }, body: JSON.stringify({ model: Deno.env.get("IA_MODEL") || "claude-sonnet-4-5", max_tokens: 1200, system: SYS, messages: [{ role: "user", content: [{ type: "image", source: { type: "base64", media_type: mt, data: image } }, { type: "text", text: (aide || "Lis les cartes.") + "\n(json attendu)" }] }] }) });
      if (!r.ok) return J({ erreur: "ia_indisponible", detail: (await r.text()).slice(0, 200) }); txt = ((await r.json()).content || []).map((c: { text?: string }) => c.text || "").join("");
    } else return J({ erreur: "ia_non_configuree" });
    const m = txt.match(/\{[\s\S]*\}/); const o = JSON.parse(m ? m[0] : txt);
    const S = (x: unknown) => String(x ?? "").trim();
    const cartes = (Array.isArray(o.cartes) ? o.cartes : []).map((c: any) => ({ nom: S(c.nom).toUpperCase(), vol: S(c.vol).toUpperCase().replace(/\s+/g, ""), date: S(c.date), de: S(c.de).toUpperCase(), vers: S(c.vers).toUpperCase(), siege: S(c.siege).toUpperCase().replace(/^0+/, ""), classe: S(c.classe), ssr: S(c.ssr).toUpperCase(), sequence: S(c.sequence) })).filter((c: any) => c.nom || c.siege);
    return J({ cartes });
  } catch (e) { return J({ erreur: "echec", detail: String(e).slice(0, 200) }); }
});
