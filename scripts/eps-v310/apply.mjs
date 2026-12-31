import {readFileSync} from "node:fs";
const read=name=>readFileSync(new URL(name,import.meta.url),"utf8");
export function apply310(html){
  function one(a,b){
    if(html.split(a).length!==2)throw Error("Ancre RH non unique "+a.slice(0,80));
    html=html.replace(a,()=>b);
  }
  function block(a,b,fn){
    const i=html.indexOf(a),j=html.indexOf(b,i+1);
    if(i<0||j<i)throw Error("Bloc RH introuvable "+a);
    one(html.slice(i,j),fn(html.slice(i,j)));
  }
  one('const stt = a => ST[a.matricule]?.statut || (onDuty(a) ? "p" : "h");','const stt = a => RH310.state(a);');
  one('const flt = () => { const T0',read('model.js').replace('// UI310',()=>read('ui.js'))+'\nconst flt = () => { const T0');
  one('F.st == "a" ? !!ST[a.matricule]','F.st == "a" ? RH310.absent(a)');
  // Conserver les colonnes et le service de l'annuaire, indépendants du poste fixe ou du dispatching.
  block("function eT() {",'\ndocument.addEventListener("click", e => {\n  const carte=e.target.closest(".annuaire-agents',s=>s
    .replace("W = WR.includes(ME.role)","W = RH310.canWrite()")
    .replace("NH = NNIR.includes(ME.role)",'NH = NNIR.includes(ME.role) && !matchMedia("(max-width:760px)").matches')
    .replace("ab = L.filter(a => ST[a.matricule]).length","ab = L.filter(RH310.absent).length")
    .replace("${a.fonction ? `<span", "${RH310.directoryRole(a) ? `<span")
    .replace("E(a.fonction)","E(RH310.directoryRole(a))")
    .replace('Object.entries(SL).filter(([k]) => k != "h" || s == "h")','Object.entries({...SL,h:"Hors service"})')
    .replace("hors shift</div>","hors service</div>")
    .replace('<select data-s="${E(a.matricule)}" style="min-width:150px">','<select aria-label="Statut de ${E(a.nom)}" data-s="${E(a.matricule)}" style="min-width:0;width:100%;max-width:166px">')
    .replace("${SL[s]}","${s==='h'?'Hors service':SL[s]}")
    .replace('${ST[a.matricule]?.justification ?', '${RH310.absent(a)&&ST[a.matricule]?.justification ?')
    .replace('return `<div class="m">','return `${RH310.notice()}<div class="m">'));
  one(".annuaire-agents .ag-pres select{max-width:100%}",".annuaire-agents .ag-pres select{max-width:100%;min-height:38px;padding:6px;font-size:14px!important}.annuaire-agents .ag-pres::before{display:none}.annuaire-agents tr[data-agent-card]{gap:2px 8px;padding:8px 11px}.annuaire-agents .ag-ident{gap:3px;margin-bottom:1px}.annuaire-agents .ag-service{grid-column:1}.annuaire-agents .ag-pres{grid-column:2}.annuaire-agents .ag-tel{grid-column:1/-1;gap:6px}.annuaire-agents td{line-height:1.28}.annuaire-agents .ag-tel a{display:inline-flex;min-height:25px;align-items:center}");
  one('.fc{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}', '.fc{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.fc>.fch{padding:6px 9px;min-height:44px;min-width:0;overflow-wrap:anywhere;line-height:1.26}.fc>.aff312{cursor:default}.fc>.aff312 small{display:block}');
  one('V.eff = async () => {','V.eff = async () => {\n  await BOOT; await RH310.load();');
  one('F.st == "h" ? "selected" : ""}>Hors shift','F.st == "h" ? "selected" : ""}>Hors service');
  one('async function loadST() { const { data } = await sb.from("statuts_jour").select("matricule,statut,justification")','async function loadST() { const { data } = await sb.from("statuts_jour").select("matricule,statut,justification,maj")');
  block('async function setSt(mat, v) {','const ACT = {',()=>'async function setSt(mat,v){return RH310.change(mat,v)}\n');
  one('const ACT = {','const ACT = {\n  postes310(b){RH310.openTeam(b.dataset.e)},');
  one('${a.fonction ? `<span class="bd info">${E(a.fonction)}</span> ` : ""}${g.c} · ${E(a.service)}','<span class="bd info">${E(RH310.role(a))}</span> ${g.c} · ${E(a.service)}');
  one('${go("Service", E(a.service), `data-sv="${E(a.service)}"`)}','${RH310.profile(a)}');
  one('${SL[st]}</span>`)}${ch("suivi",','${st==="h"?"Hors service":SL[st]}</span>`)}${ch("suivi",');
  one('asZone(a):a.fonction || "Agent")','RH310.fixed(a):RH310.role(a)+" · "+RH310.fixed(a))');
  one('<h2 style="margin:0;font-size:21px;color:#fff">${E(eqNom(e))}</h2>', '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><h2 style="margin:0;font-size:21px;color:#fff">${E(eqNom(e))}</h2>${RH310.teamBtn(e,A)}</div>');
  one('A.filter(a => t.on && ["nj", "j", "mp"].includes(ST[a.matricule]?.statut))','A.filter(a => t.on && RH310.absent(a))');
  block('const eqAgents = (L, on) =>','\n',s=>s.replace('on && ST[a.matricule] && ST[a.matricule].statut != "p"','on && RH310.absent(a)').replaceAll('ST[a.matricule].statut','RH310.state(a)'));
  one('const rhAg = a => RHF.site != "aino" ? false : !RHF.sv || (RHF.sv == "M") == /^Manut/.test(a.equipe || "");','const rhAg = a => siteOk(a)&&agVis(a)&&(RHF.site!=="aino"?a.site===RHF.site:(!a.site||/^aino/.test(a.site))&&(!RHF.sv||(RHF.sv==="M")===/^Manut/.test(a.equipe||"")));');
  block('V.rh = async () => {','  const S = SUPAINO()',s=>s
    .replace('if (!Object.keys(ST).length) await loadST().catch(() => {});','if(SUPAINO())RHF.site=MSITE();\n  await RH310.load();\n  const all310=mk=>allRows(mk).then(data=>({data})).catch(error=>({error,data:[]}));')
    .replace('sites, csd, dis, dem','sites, csd, dis, dem, depart')
    .replace('? sb.from("discipline")','? all310(()=>sb.from("discipline")')
    .replace('.limit(300)', '.order("id"))')
    .replace(', sb.from("demandes_agent")',', all310(()=>sb.from("demandes_agent")')
    .replace('.limit(100)]);','.order("id")), all310(()=>sb.from("agents").select("matricule,nom,equipe,site,service,date_depart").eq("depart_a_confirmer",true).order("matricule"))]);'));
  one('st = k => A.filter(a => ST[a.matricule]?.statut == k)','st = k => A.filter(a => RH310.state(a) == k)');
  block('  const manq = A.filter(a => !a.date_embauche','chefs = A.filter(a => /chef|superviseur/i',()=> '  const manq=A.filter(a=>RH310.missing(a).length), dep=depart.error?A.filter(a=>a.depart_a_confirmer):depart.data.filter(rhAg), ');
  one('const cards = card("pres"','const mainCards = card("pres"');
  block('    + card("eff", "🗂",','  const row = (ico, t, d, act)',()=>';\n');
  block('  const items = [\n    ...A.filter(a => a.created_at','  return head("Ressources humaines"',s=>{
    const lines=s.trim().split("\n").slice(1);
    const group=name=>{
      const line=lines.find(l=>l.trim().startsWith("..."+name+"."));
      if(!line)throw Error("Rubrique RH manquante "+name);
      return line.trim().slice(3).replace(/(?:,|\];)$/, "").replace(".slice(0, 15)","");
    };
    return [
      'const groups=[',
      '["Absences non justifiées",'+group("nj")+'],',
      '["Congés sans décision",'+group("Cs")+'],',
      '["Demandes en cours",'+group("Dm")+'],',
      '["Demandes à remettre",'+group("deRem")+'],',
      '["Avis attendus",'+group("deAv")+'],',
      '["Départs à confirmer",'+group("dep")+'],',
      '["Dossiers à compléter",manq.map(a=>row("🗂",fiche(a.matricule,a.nom),E([a.matricule,equipeNomLong(a.equipe||""),RH310.missing(a).join(", ")].join(" · ")),`<button class="btn w" data-a="fiche" data-m="${E(a.matricule)}">Compléter</button>`))]];'
    ].join("\n")+"\n";
  });
  one('  return head("Ressources humaines", "Suivi présence, discipline, effectifs et annuaire")', read("work.js")+'\n  return head("Ressources humaines", "Suivi présence, discipline, effectifs et annuaire")');
  one('.rhbar{display:flex;', '.r310dash{cursor:default;min-width:0}.r310work{margin-top:5px}.r310work summary{font-weight:700;cursor:pointer;padding:10px 8px;color:var(--p)}.r310work>summary{border-radius:10px;border:1px solid var(--b);background:var(--pl)}.r310work summary span{float:right}.r310work .li{flex-wrap:wrap;overflow-wrap:anywhere}.r310work .li>div{flex:1 1 155px}.r310group{border-bottom:1px solid var(--b)}.rhg:has(.r310work[open]){align-items:start}.rhbar{display:flex;');
  block('    + `<div class="card"><div class="row"><h2>📌 À traiter</h2>', '\n};',()=>';');
  one('ZPA[p.code] = data || []; }));','ZPA[p.code] = data || []; }));\n  if(ZJ===zjCur())await RH310.suggestions(ZJ,ZPA);');
  one('`Départ à confirmer : ${fiche(a.matricule, a.nom)}`, E(a.equipe || ""))','`Départ à confirmer · ${M.has(a.matricule)?fiche(a.matricule,a.nom):E(a.nom)}`, E(a.equipe || ""), AGW.includes(ME.role)?`<button type="button" class="btn" data-a="depval" data-m="${E(a.matricule)}" data-d="${E(a.date_depart||"")}">Examiner</button>`:"")');
  one('${SL[stt(a)]}</b></div>','${stt(a)==="h"?"Hors service":SL[stt(a)]}</b></div>');
  one('async function fiche(mat, k) {','async function fiche(mat, k) {\n  if((ACC[ME.role]||[]).includes("eff")&&!RH310.fresh())await RH310.load();');
  one('else if (NAV == "eff" && $("#el") && !document.activeElement?.dataset?.s) setEl();','else if (NAV == "eff" && $("#el") && !document.activeElement?.dataset?.s){await RH310.load();if($("#el")&&!document.activeElement?.dataset?.s)setEl()}');
  return html;
}
