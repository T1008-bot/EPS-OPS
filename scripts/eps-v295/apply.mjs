import {interactions295} from "./touch.mjs";
import fs from "node:fs";

export function apply295(html) {
  const read=f=>fs.readFileSync(new URL(f,import.meta.url),"utf8");
  function edit(a,b){
    const start=html.indexOf(a);
    if(start<0||start!==html.lastIndexOf(a))throw Error("v295 · repère absent ou ambigu "+a.slice(0,80));
    html=html.slice(0,start)+b+html.slice(start+a.length);
  }
  // PostgREST attend un tableau JSON, le constructeur .contains(array) produit un tableau SQL.
  edit('.contains("lignes", [{ m: mat, s: "r" }])',
       '.contains("lignes", JSON.stringify([{ m: String(mat), s: "r" }]))');
  // Ne pas confondre une erreur de lecture avec une fiche RH absente.
  edit('const { data, error } = await sb.rpc("mes_infos_lire"); if (error || !data)',
       'const { data, error } = await sb.rpc("mes_infos_lire"); if(error)return head("Mes informations","") + \'<div class="card m" role="alert">Lecture momentanément indisponible. <button class="btn" type="button" data-a="miRetry295">Réessayer</button></div>\'; if (!data)');
  edit('async function mesInfos() {','ACT.miRetry295=()=>draw(1);\nasync function mesInfos() {');

  // Les entrées du cache ne doivent jamais tenir lieu de contrôle du profil.
  edit('async function start(passkeyUid=null) {',read("profile.js")+'\nasync function start(passkeyUid=null) {');
  const i=html.indexOf('  const cle = "me_" + session.user.id, pp =');
  const j=html.indexOf('  sb.rpc("marquer_connexion")',html.indexOf('ME = p; UID = session.user.id; memo(p);',i));
  if(i<0||j<=i||j-i>2200)throw Error("Profil introuvable");
  edit(html.slice(i,j),`  const {data:p,error:profileError}=await epsProfile295(session.user.id); __mk("profil");
  if(profileError)return epsRetry295();
  if(!p||p.id!==session.user.id||!p.actif){
    try{localStorage.removeItem("me_"+session.user.id);}catch{}
    await sb.auth.signOut().catch(()=>{});
    return pageLogin("Compte non autorisé.");
  }
  ME=p;UID=session.user.id;
`);
  edit('\nstart();\n','\nstart().catch(()=>{ if($("#app .spl"))epsRetry295(); });\n');

  // Une navigation lente ne doit pas mettre la nouvelle page en cache sous l'ancienne adresse.
  edit('h = await (NAV == "shift" ? V.shift() : BOOT.then(() => V[NAV]())); if(ref!=="prof")',
       'if(ref!=="shift")await BOOT; if(g!==DG||NAV!==ref)return; h=await V[ref](); if(g!==DG||NAV!==ref)return; if(ref!=="prof")');
  edit('const g = ++DG, ref = NAV, mn = $("#mn"); navEcrit();',
       'const g = ++DG, ref = NAV, mn = $("#mn"); navEcrit(); epsSlow295(g,mn);');
  // Les données de référence et les affectations ne dépendent pas du résultat des chevauchements.
  edit('const [{ data: vs, error: volErreur }, { data: ov,error: ovErreur }] = await Promise.all([',
       'const [{ data: vs, error: volErreur }, { data: ov,error: ovErreur }, RG, {data:ALC}] = await Promise.all([');
  const alloc='sb.from("allocation_vol").select("*").gte("jour", ymd(d.getTime() - 864e5)).lte("jour", ymd(f.getTime() + 864e5))';
  edit('  const { data: ALC } = await '+alloc+';\n','');
  const ov='sb.rpc("analyser_chevauchements", { p_debut: d.toISOString(), p_fin: f.toISOString() })';
  edit(ov+']);',ov+', vregData().catch(()=>null), '+alloc+']);');
  edit('const RG = await vregData().catch(() => null), SPX = L.filter','const SPX = L.filter');
  // Un fichier manquant ou une connexion suspendue ne doit pas laisser l'écran de démarrage sans issue.
  edit('/* mesure de l’ouverture (journal perf_journal) */',read('splash.js')+'\n/* mesure de l’ouverture (journal perf_journal) */');
  return interactions295(html,read);
}
