/* annuaire (agents actifs + comptes) pour reconnaître les noms dictés ; mis en cache 10 min dans l'instance */
let ANN: { t: number; enc: string[]; tous: string } | null = null;
export async function annuaire(): Promise<{ enc: string[]; tous: string }> {
  if (ANN && Date.now() - ANN.t < 600000) return ANN;
  const url = Deno.env.get("SUPABASE_URL"), key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) return { enc: [], tous: "" };
  const h = { apikey: key, authorization: "Bearer " + key };
  try {
    const [a, p] = await Promise.all([
      fetch(url + "/rest/v1/agents?select=nom,equipe,fonction,service&actif=eq.true", { headers: h }).then((r) => r.ok ? r.json() : []),
      fetch(url + "/rest/v1/profiles?select=nom,role,poste&actif=eq.true", { headers: h }).then((r) => r.ok ? r.json() : []),
    ]);
    const enc: string[] = [], lignes: string[] = [], vus = new Set<string>();
    for (const x of (p || []) as { nom?: string; role?: string; poste?: string }[]) {
      const n = String(x.nom || "").trim(); if (!n || vus.has(n.toLowerCase())) continue; vus.add(n.toLowerCase());
      enc.push(n); lignes.push(`${n} — ${x.poste || x.role || "encadrement"}`);
    }
    for (const x of (a || []) as { nom?: string; equipe?: string; fonction?: string; service?: string }[]) {
      const n = String(x.nom || "").trim(); if (!n || vus.has(n.toLowerCase())) continue; vus.add(n.toLowerCase());
      if (/chef|superv|coord|respons|direct/i.test(String(x.fonction || ""))) enc.push(n);
      lignes.push(`${n} — ${[x.fonction, x.equipe, x.service].filter(Boolean).join(", ")}`);
    }
    ANN = { t: Date.now(), enc, tous: lignes.join("\n") };
    return ANN;
  } catch (_e) { return { enc: [], tous: "" }; }
}
const NOMS_SYS = `Tu corriges la transcription automatique d'un message vocal dicté par un chef d'équipe ou un superviseur d'EPS (aéroport de Nouakchott-Oumtounsy : nettoyage, manutention bagages, opérations). La reconnaissance vocale déforme souvent les noms propres (ex. « Ousmane Niasse » ou « Ismaïl Nias » pour Ismail Niass, « Mme Maladossi » pour Malodo Hamady Sy).
Ta seule tâche : remplacer chaque nom de personne mal reconnu par le nom EXACT de l'annuaire fourni, en t'aidant de la ressemblance phonétique et du contexte (fonction, équipe, service, rôle d'encadrement cité : « cheffe de l'équipe 4 du bâtiment administratif », « sous la supervision de… », « en coordination avec… »). Corrige aussi les termes métier manifestement mal reconnus (manutention bagages, zone RAM, Help Desk, BDM…).
Règles : ne change rien d'autre (ni le sens, ni l'ordre, ni le style, ni la ponctuation hors des mots corrigés) ; garde les civilités dites (M., Mme) ; si aucun nom de l'annuaire ne correspond de façon plausible, laisse le mot tel quel ; n'ajoute aucun nom. Réponds uniquement par le texte corrigé, sans commentaire ni guillemets.`;
/* passe rapide de correction des noms avec l'annuaire ; en cas d'échec ou de délai, on garde le texte brut */
export async function corrigerNoms(texte: string, ann: { tous: string }): Promise<string> {
  if (!texte || !ann.tous) return texte;
  const akey = Deno.env.get("ANTHROPIC_API_KEY"), okey = Deno.env.get("OPENAI_API_KEY");
  const user = `ANNUAIRE (nom — fonction, équipe, service) :\n${ann.tous}\n\nTRANSCRIPTION À CORRIGER :\n${texte}`;
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 12000);
  try {
    if (akey) {
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", signal: ctl.signal,
        headers: { "x-api-key": akey, "anthropic-version": "2023-06-01", "anthropic-beta": "server-side-fallback-2026-07-01", "content-type": "application/json" },
        body: JSON.stringify({ model: Deno.env.get("IA_MODEL_NOMS") || "claude-opus-5-5", max_tokens: 4000, output_config: { effort: "low" }, fallbacks: "default", system: NOMS_SYS, messages: [{ role: "user", content: user }] }),
      });
      if (!r.ok) return texte;
      const d = await r.json();
      if (d.stop_reason !== "end_turn") return texte;
      const out = (d.content || []).filter((c: { type?: string }) => c.type === "text").map((c: { text?: string }) => c.text || "").join("").trim();
      return out && out.length < texte.length * 1.5 + 80 ? out : texte;
    }
    if (okey) {
      const r = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST", signal: ctl.signal,
        headers: { authorization: "Bearer " + okey, "content-type": "application/json" },
        body: JSON.stringify({ model: Deno.env.get("IA_MODEL_OPENAI") || "gpt-4o", temperature: 0, max_tokens: 3000, messages: [{ role: "system", content: NOMS_SYS }, { role: "user", content: user }] }),
      });
      if (!r.ok) return texte;
      const out = String((await r.json()).choices?.[0]?.message?.content || "").trim();
      return out && out.length < texte.length * 1.5 + 80 ? out : texte;
    }
    return texte;
  } catch (_e) { return texte; } finally { clearTimeout(to); }
}
/* transcription d'un enregistrement vocal (OpenAI gpt-4o-transcribe, repli whisper-1) puis correction des noms avec l'annuaire */
export async function transcrire(b64: string, mime: string, langue: string): Promise<Record<string, unknown>> {
  const okey = Deno.env.get("OPENAI_API_KEY"); if (!okey) return { erreur: "transcription_indisponible" };
  if (!b64) return { erreur: "audio_vide" }; if (b64.length > 14000000) return { erreur: "audio_trop_long" };
  const annP = annuaire();
  const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const m = String(mime || "audio/webm"), ext = /mp4|m4a|aac/.test(m) ? "m4a" : /ogg/.test(m) ? "ogg" : /wav/.test(m) ? "wav" : /mpeg|mp3/.test(m) ? "mp3" : "webm";
  const lg = String(langue || "").slice(0, 2).toLowerCase();
  const ann = await annP;
  const prompt = ("Aéroport de Nouakchott-Oumtounsy, EPS, nettoyage, manutention bagages, chef d'équipe, superviseur, shift, vol, enregistrement, embarquement, tapis bagages, zone RAM, Help Desk, BDM, demande d'explication, mise à pied. Encadrement : " + ann.enc.join(", ") + ".").slice(0, 3000);
  const envoi = async (modele: string) => {
    const fd = new FormData(); fd.append("file", new Blob([bin], { type: m.split(";")[0] }), "audio." + ext); fd.append("model", modele);
    if (/^[a-z]{2}$/.test(lg)) fd.append("language", lg);
    fd.append("prompt", modele.startsWith("whisper") ? prompt.slice(0, 800) : prompt);
    return await fetch("https://api.openai.com/v1/audio/transcriptions", { method: "POST", headers: { authorization: "Bearer " + okey }, body: fd });
  };
  let r = await envoi(Deno.env.get("IA_MODEL_TRANSCRIPTION") || "gpt-4o-transcribe");
  if (!r.ok) r = await envoi("whisper-1");
  if (!r.ok) return { erreur: "ia_indisponible", detail: (await r.text()).slice(0, 200) };
  const brut = String((await r.json()).text || "").trim();
  return { texte: await corrigerNoms(brut, ann), brut };
}
