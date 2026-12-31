import {readFileSync} from "node:fs";
export function apply319(html){
 function one(a,b){
  if(html.split(a).length!==2)throw Error("Source 319 ambiguë "+a.slice(0,60));
  html=html.replace(a,()=>b);
 }
 const insert=readFileSync(new URL("rotations.js",import.meta.url),"utf8").trimEnd();
 one("function programme317(vs,al,d,f){",insert+"\nfunction programme317(vs,al,d,f){");
 // Conserver les rotations prévues dans le même shift, même en cas de passage à 08h.
 one("const t=instant(v);\n   if(t<d",`const service=JPAIR[vAlias(v.numero)]||vRet(vAlias(v.numero));
   const t=service?new Date(programmeHeure319(v,x=>volAllocation(x,al))):instant(v);
   if(t<d`);
 one("used = new Set(), RW = [];\n  L.forEach(a =>", "used = new Set(), RW = [];\n  rotations319(L,alo,used,RW,t);\n  L.forEach(a =>");
 one('const rn = vRet(vAlias(a.numero)), c = (rn && L.find(x => x.sens == "D" && !used.has(x.id) && vAlias(x.numero) == rn && t(x) > t(a) && t(x) - t(a) < 8 * H)) || L.find(x =>', 'const c = L.find(x =>');
 one('return ["Parti · ATD à confirmer","info",1,"ATD —"];','return ["Parti · ATD à confirmer","info",1,heure319(v,a)];');
 one('return [code+" à confirmer", "warn", 1, code+" —"];','return [code+" à confirmer", "warn", 1, heure319(v,a)];');
 one('${v.verif_le ? `<br>Dernière vérification', '${detail319(v,AL0)}${v.verif_le ? `<br>Dernière vérification');
 one('absent:"Aucun nouvel horaire transmis par Flightradar24.",','repere:"Signal radar disponible. Heure réelle à confirmer.",\n   absent:"Aucun nouvel horaire transmis par Flightradar24.",');
 one('« À confirmer » indique que l’heure réelle manque','« À confirmer » indique que l’heure réelle manque. Les horaires prévus et estimés restent alors visibles');
 // Même projection pour la liste, la fiche et sa mise à jour.
 one('sb.from("vols").select("*").gte("heure_prevue", new Date(d.getTime() - 12 * H)', 'sb.from("vols_horaires_319").select("*").gte("heure_prevue", new Date(d.getTime() - 12 * H)');
 one('const {data}=await sb.from("vols").select("*").in("id",ids);','const {data}=await sb.from("vols_horaires_319").select("*").in("id",ids);');
 one('const v=vol || (await sb.from("vols").select("*").eq("id", vid)', 'const v=vol || (await sb.from("vols_horaires_319").select("*").eq("id", vid)');
 one("const {data:vs,error}=await sb.from('vols').select('*').in('id',cards.map", "const {data:vs,error}=await sb.from('vols_horaires_319').select('*').in('id',cards.map");
 one('const instant=v=>new Date(volMesure(v)||v.heure_estimee||v.heure_prevue);','const instant=v=>new Date(heureAffichee319(v));');
 one('const t = v => new Date(volMesure(v) || v.heure_estimee || v.heure_prevue);\n  if (volErreur)', 'const t = v => new Date(heureAffichee319(v));\n  if (volErreur)');
 one('if(!arrivee&&!depart)return null;',`if(!arrivee&&!depart)return null;
  const reel=volHeureConnue(volMesure(v))||volHeureConnue(allocation?.heure_reelle);
  if(reel)return [arrivee?"ATA":"ATD",reel];
  const b=bloc319(v);
  if(b)return [b.label,b.heure];`);
 one('const eta = volHeureConnue(v.heure_estimee) ? v.heure_estimee : a?.heure_estimee;',`const b=bloc319(v);
  if(b){
    const delta=Math.round((b.instant-sd)/60000);
    const retard=delta>15?" · +"+(delta>=60?Math.floor(delta/60)+" h "+String(delta%60).padStart(2,"0"):delta+" min"):"";
    return [b.source+retard,delta>15?"warn":"info",6,b.label+" "+b.heure];
  }
  const eta = volHeureConnue(v.heure_estimee) ? v.heure_estimee : a?.heure_estimee;`);
 one('${SV[2] == 5 ? `${A0 ? "Atterri"', '${SV[2]===6 ? (A0?"Arrivée au poste à ":"Départ du poste à ")+bloc319(v).heure : SV[2] == 5 ? `${A0 ? "Atterri"');
 return html;
}

