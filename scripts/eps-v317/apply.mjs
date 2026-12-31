import {readFileSync} from 'node:fs';
export function apply317(html){
 const one=(a,b)=>{
  if(html.split(a).length!==2)throw Error("Montage 317 absent ou ambigu "+a.slice(0,85));
  html=html.replace(a,()=>b);
 };
 const capture=(a,b)=>{
  const i=html.indexOf(a),j=html.indexOf(b,i+1);
  if(i<0||j<0)throw Error("Montage 317 absent "+a);
  return html.slice(i,j);
 };
 // Même carte lors de l’ouverture et des mises à jour en direct.
 const block=capture('const acard = `<div class="card"><b>Affectation (Flight Allocation)','\n    const seen = new Set(), RL');
 const card=block.replace('const acard =','return').replace('<div class="card">','<div class="card" data-fa317="${E(v.id)}">')
   .replace('${AL0 ?', '${err317 ? `<div class="al faErr317">Lecture du Flight Allocation impossible. Vérifiez la connexion et réessayez.</div>` : AL0 ?');
 one(block,'const acard = faCarte317(v,AL0,err317);');
 const measures=capture('const A0 = v.sens == "A", SV = volSt(v, AL0)','\n    const fcard =');
 one(capture('const volAllocation=(v,l)=>','const volArriveeDabord='),readFileSync(new URL('vols.js',import.meta.url),'utf8')+
    '\nfunction faCarte317(v,AL0,err317){\n'+measures+'\n'+card+'\n}\n');
 one('{ data: mg }, { data: alc }] = await Promise.all([','{ data: mg }, { data: alc,error:err317 }] = await Promise.all([');
 one('sb.from("allocation_vol").select("*").or("vol_id.eq." + v.id + ",jour.eq." + ymd(v.heure_prevue))]);','faLire317(v)]);');
 one('RG, {data:ALC}] = await Promise.all([','RG, {data:ALC,error:faError317}] = await Promise.all([');
 one(capture('let L = (vs || []).filter(v => t(v) >= d && t(v) < f);','  /* vols spéciaux (privés,'),'let L=programme317(vs||[],ALC||[],d,f);\n');
 one('&& vSpecial(v, RG));\n  VSP =','&& vSpecial(v, RG) && !(vCat(v)==="com"&&volAllocation(v,ALC||[])));\n  VSP =');
 one('+ vregBtn() + boutonChevauchements(ov,ovErreur,L,', '+ vregBtn() + (faError317 ? `<div class="al">Affectations indisponibles. Vérifiez la connexion et actualisez le programme.</div>` : "") + boutonChevauchements(ov,ovErreur,L,');
 one('table:"vols"}, volActualiserVue).subscribe();','table:"vols"}, volActualiserVue).on("postgres_changes",{event:"*",schema:"public",table:"allocation_vol"},faRefresh317).subscribe();');
 one('document.addEventListener("visibilitychange", volActualiserVue);\nwindow.addEventListener("online", volActualiserVue);','document.addEventListener("visibilitychange",()=>{if(!document.hidden&&NAV==="vols")faRefresh317()});\nwindow.addEventListener("online",()=>{if(NAV==="vols")faRefresh317()});');
 // L'import manuel ne doit pas s'arrêter après la première feuille lisible.
 one('for (const n of wb.SheetNames) { const rows = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: null }); try { const L = parseAlloc(rows); if (L.length) return { L, feuille: n };',
  'const total317=[],feuilles317=[]; for (const n of wb.SheetNames) { const rows = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: null }); try { const L = parseAlloc(rows); if (L.length){total317.push(...L);feuilles317.push(n);continue;}');
 one('const r0 = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]','if(total317.length)return {L:total317,feuille:feuilles317.join(", ")};\n  const r0 = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]');
 one('const { error } = await sb.from("allocation_vol").upsert(L2.map','const { data:liens317,error } = await sb.from("allocation_vol").upsert(L2.map');
 one('{ onConflict: "jour,sens,numero" });\n    if (error) throw error;', '{ onConflict: "jour,sens,numero" }).select("id,vol_id");\n    if (error) throw error;\n    const nb317=(liens317||[]).filter(x=>x.vol_id).length;faRefresh317();');
 one('Les affectations (tapis, poste, passerelle, porte, comptoirs) sont rattachées aux vols correspondants.', '${nb317} / ${L2.length} affectations reliées aux fiches de vol.${nb317<L2.length?" Vérifiez les lignes sans correspondance, leur date et leur horaire.":""}');
 one('["shift","presd","tach","prof"].includes(NAV)','["shift","presd","tach","prof","vols"].includes(NAV)');
 return html;
}
