import {readFileSync} from "node:fs";
export function apply318(html){
 function one(before,after){
  if(html.split(before).length!==2)throw Error("Remplacement 318 ambigu "+before.substring(0,65));
  html=html.replace(before,()=>after);
 }
 function section(start,stop){
  const i=html.indexOf(start),j=html.indexOf(stop,i+1);
  if(i<0||j<0)throw Error("Bloc 318 absent "+start);
  return html.slice(i,j);
 }
 const f=section("const fcard = VR.includes(ME.role)",'\n    const acard = faCarte317');
 const hdr=section('<h2>Vol ${E(vNum(v))} · ${A ? "Arrivée" : "Départ"}</h2>',"${acard}${mcard}");
 const info=section('const A0 = v.sens == "A", SV = volSt(v, AL0)','\nreturn `<div class="card" data-fa317');
 const reload=readFileSync(new URL("recharge.js",import.meta.url),"utf8");
 one(f,'');
 one(hdr,'${suivi318(v,AL0)}');
 const card=f.replace("Vol pas encore opéré.","Aucun mouvement confirmé par Flightradar24.").replace("Aucune confirmation pour l’instant. Le système interroge Flightradar24 toutes les 20 minutes et met la fiche à jour dès qu’une information est disponible. Si vous avez l’information (appel, LDM, ATC), vous pouvez la saisir ci-dessous.","L’heure réelle reste à confirmer. Le suivi automatique vérifie les vols toutes les 20 minutes. Vous pouvez relancer la vérification ou saisir une heure confirmée.");
 one("function faCarte317(v,AL0,err317){",reload+'\nfunction suivi318(v,AL0){\nconst A=v.sens==="A";\n'+info+'\n'+card+'\nreturn `<div data-suivi318="${E(v.id)}">'+hdr+'</div>`;\n}\nfunction faCarte317(v,AL0,err317){');
 one('card.outerHTML=faCarte317(v,a,null);',`const head318=card.previousElementSibling;
     if(head318?.dataset.suivi318===v.id)head318.outerHTML=suivi318(v,a);
     card.outerHTML=faCarte317(v,a,null);`);
 one('table:"vols"}, volActualiserVue).on(', 'table:"vols"}, faRefresh317).on(');
 one(section('async volmaj(b) { b.disabled','async volreel(b) {'),'async volmaj(b){return recharger318(b);},\n  ');
 // Un décollage présumé à partir d'une durée moyenne n'est pas un retard constaté.
 one('if ((A && dur && nw > sd-dur*60000+15*60000) || estimation-sd > 15*60000)', 'if (estimation-sd > 15*60000)');
 one('v.phase === (A ? "atterri" : "parti") || v.statut === "realise" || nw-attendu > 20*60000','v.phase === (A ? "atterri" : "parti") || v.statut === "realise" || nw-attendu > 20*60000 || (A&&v.decolle_le&&!v.phase&&nw>=attendu)');
 one('« En retard » = l’avion n’a pas décollé à l’heure de décollage prévue, ou son heure estimée dépasse de plus de 15 min l’heure prévue','« En retard » indique un dépassement estimé de plus de 15 min');
 one('if (A && v.phase === "live") return', 'if(!A&&v.phase==="parti")return ["Parti · ATD à confirmer","info",1,"ATD —"];\n  if (A && v.phase === "live") return');
 one('const dur = DUR[v.provenance_destination || ""];\n  if (estimation-sd > 15*60000)', 'if (estimation-sd > 15*60000)');
 return html;
}

