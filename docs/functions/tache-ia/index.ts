/* Tâches spéciales : rédaction de la tâche et de sa fiche à remplir (mode « rediger »), compte rendu après saisie (mode « compte_rendu ») */
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Content-Type": "application/json" };
const J = (o: unknown) => new Response(JSON.stringify(o), { status: 200, headers: CORS });
const SYS_R = `Tu prépares une tâche spéciale pour l'encadrement d'EPS (nettoyage et Manutention bagages à l'aéroport de Nouakchott). À partir de la demande dictée, rédige en français :
- "titre" : court, précis, commençant par un emoji adapté ;
- "consigne" : 1 à 3 phrases claires à l'impératif, sans formule de politesse ;
- "categorie" : une catégorie de la liste fournie si l'une convient, sinon une nouvelle catégorie courte ;
- "echeance" : date et heure ISO "AAAA-MM-JJTHH:MM" si la demande en donne une (par rapport à "maintenant"), sinon "" ;
- "fiche" : la liste des éléments à remplir, le plus simple possible à saisir au téléphone. Chaque élément : {"t": type, "l": libellé court, "a": nombre attendu ou null}.
  Types : "compteur" (quantités : total = en service + hors service + en réparation), "etat" (un appareil identifié : OK / HS / en réparation), "case" (oui / non), "nombre" (un seul nombre), "texte" (réponse courte).
  Reprends fidèlement chaque élément cité, avec ses précisions entre parenthèses (couleur, surnom). N'invente pas d'élément.
Réponds UNIQUEMENT en json : {"titre":"","consigne":"","categorie":"","echeance":"","fiche":[]}`;
const SYS_C = `Tu rédiges le compte rendu d'une tâche remplie par un chef d'équipe ou un superviseur d'EPS. Français, phrases courtes et factuelles, sans formule de politesse.
Commence par le total général si pertinent, puis les anomalies (hors service, en réparation, manquants, écarts avec le nombre attendu), puis l'observation de l'agent reformulée proprement. N'invente rien.
Réponds UNIQUEMENT en json : {"texte":"..."}`;
const SYS_F = `Tu rédiges le compte rendu d'une formation ou d'un briefing tenu par l'encadrement d'EPS (nettoyage et Manutention bagages, aéroport de Nouakchott), à partir des notes dictées ou écrites par l'animateur.
Français professionnel, naturel et fluide, phrases complètes, sans formule de politesse ni mention d'outil. Structure en courts paragraphes avec ces intertitres s'ils ont un contenu : « Objet », « Participants », « Points abordés », « Consignes retenues », « Suites à donner ». N'invente aucun fait, nom ou chiffre absent des notes.
Réponds UNIQUEMENT en json : {"texte":"..."}`;
async function ia(sys: string, user: string) {
  const akey = Deno.env.get("ANTHROPIC_API_KEY"), okey = Deno.env.get("OPENAI_API_KEY"), pref = (Deno.env.get("IA_FOURNISSEUR") || "").toLowerCase();
  let txt = "";
  if (okey && (pref === "openai" || !akey)) {
    const r = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { authorization: "Bearer " + okey, "content-type": "application/json" }, body: JSON.stringify({ model: Deno.env.get("IA_MODEL_OPENAI") || "gpt-4o", temperature: 0.2, max_tokens: 1500, response_format: { type: "json_object" }, messages: [{ role: "system", content: sys }, { role: "user", content: user }] }) });
    if (!r.ok) throw new Error("ia_indisponible"); txt = (await r.json()).choices?.[0]?.message?.content || "";
  } else if (akey) {
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": akey, "anthropic-version": "2023-06-01", "content-type": "application/json" }, body: JSON.stringify({ model: Deno.env.get("IA_MODEL") || "claude-sonnet-4-5", max_tokens: 1500, system: sys, messages: [{ role: "user", content: user }] }) });
    if (!r.ok) throw new Error("ia_indisponible"); txt = ((await r.json()).content || []).map((c: { text?: string }) => c.text || "").join("");
  } else throw new Error("ia_non_configuree");
  const m = txt.match(/\{[\s\S]*\}/); return JSON.parse(m ? m[0] : txt);
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const b = await req.json();
    if (b.mode === "rediger") {
      const o = await ia(SYS_R, `Maintenant : ${b.maintenant || ""}\nCatégories existantes : ${(b.categories || []).join(", ")}\n\nDemande :\n${String(b.texte || "").slice(0, 4000)}\n\n(json attendu)`);
      const T = ["compteur", "etat", "case", "nombre", "texte"];
      const fiche = (Array.isArray(o.fiche) ? o.fiche : []).filter((x: { t?: string; l?: string }) => x && T.includes(String(x.t)) && String(x.l || "").trim()).slice(0, 40).map((x: { t: string; l: string; a?: number | null }) => ({ t: x.t, l: String(x.l).trim().slice(0, 120), a: Number.isFinite(+x.a!) && x.a !== null ? +x.a! : null }));
      return J({ titre: String(o.titre || "").trim(), consigne: String(o.consigne || "").trim(), categorie: String(o.categorie || "").trim(), echeance: String(o.echeance || "").trim(), fiche });
    }
    if (b.mode === "compte_rendu") {
      const o = await ia(SYS_C, `Tâche : ${b.titre || ""}\nPar : ${b.par || ""} le ${b.date || ""}\n\nFiche remplie :\n${String(b.lignes || "").slice(0, 6000)}\n\nObservation de l'agent : ${b.observation || "(aucune)"}\n\n(json attendu)`);
      return J({ texte: String(o.texte || "").trim() });
    }
    if (b.mode === "cr_formation") {
      const o = await ia(SYS_F, `${b.type || "Formation"} : ${b.titre || ""}\nDate : ${b.date || ""} ${b.heure || ""}\nLieu : ${b.lieu || ""}\nAnimateur : ${b.animateur || ""}\nPublic : ${b.public || ""}${b.nb ? " (" + b.nb + " participants)" : ""}\nObjectifs prévus : ${b.objectifs || "(non précisés)"}\n\nNotes de l'animateur :\n${String(b.notes || "").slice(0, 8000)}\n\n(json attendu)`);
      return J({ texte: String(o.texte || "").trim() });
    }
    return J({ erreur: "mode" });
  } catch (e) { return J({ erreur: "echec", detail: String(e).slice(0, 200) }); }
});
