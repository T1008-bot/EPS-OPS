import {readFileSync} from "node:fs";

// Intervenir uniquement dans le module cabine. Refuser un repère absent ou ambigu.
export function apply301(html){
  const read=name=>readFileSync(new URL(name,import.meta.url),"utf8");
  const start=html.indexOf('const CAB=(()=>{');
  const end=html.indexOf('Object.assign(ACT,{cabopen',start);
  if(start<0||end<=start)throw Error("Module cabine introuvable");
  let cabin=html.slice(start,end);
  function edit(a,b){
    if(!cabin.includes(a)||cabin.indexOf(a)!==cabin.lastIndexOf(a))throw Error("MAI Transit · repère "+a.slice(0,60));
    cabin=cabin.replace(a,()=>b);
  }
  edit(", checks=()=>labels;",
    ";\n"+read("psq.js"));
  edit(" d.answers.forEach((rows,i)=>",
    " jotformChecks(d).forEach((rows,i)=>");
  edit("async function cabinPDF(d,final=true){",
    read("renderPSQ.js")+"\nasync function cabinPDF(d,final=true){");
  edit(" const mai=d.org===\"MAI\",zones=checks(d)",
    " if(transit(d))return renderPSQ(p,d,final);\n const mai=d.org===\"MAI\",zones=checks(d)");
  edit("function review(d){",
    read("ink.js")+"\nfunction review(d){");
  edit("<style>${styles}</style>",
    "<style>${styles}"+read("ink.css")+"</style>");
  edit("name=areaNames[g];",
    "name=sections(d)[g];");
  edit("summaryRow(areaNames[i],",
    "summaryRow(sections(d)[i],");
  edit("+areaNames[first]+",
    "+sections(d)[first]+");
  edit("I([\"seat\",\"sink\",\"drop\"][g])",
    "I((transit(d)?[\"seat\",\"drop\",\"sink\"]:[\"seat\",\"sink\",\"drop\"])[g])");
  edit(" return `<div class=\"spread\"><h2>Contrôles réalisés",
    " return `${transit(d)?'<div class=\"noteBox\">Annexe 1 (PSQ-09) · Nettoyage de type A (Transit)</div>':\"\"}<div class=\"spread\"><h2>Contrôles réalisés");
  edit(" <div class=\"sheet pad\"><label class=\"field\">Observations",
    " ${transit(d)?`<div class=\"sheet pad\">${field(\"Staff déployé · Nombre d’agents\",\"staff\",\"number\",'min=\"1\" max=\"999\" step=\"1\" inputmode=\"numeric\" placeholder=\"Nombre d’agents\"')}</div>`:\"\"}\n <div class=\"sheet pad\"><label class=\"field\">Observations");
  edit("placeholder=\"Préciser une anomalie ou une intervention…\"",
    "placeholder=\"${transit(d)?\"Ex. Objet trouvé au siège 12A, retard dû à une consigne mal comprise…\":\"Préciser une anomalie ou une intervention…\"}\"");
  edit(" ${btn(\"pdf\",\"Aperçu du PDF\"",
    " ${transit(d)?signatureSection(d):\"\"}\n ${btn(\"pdf\",\"Aperçu du PDF\"");
  edit(" if(scroll)panel.scrollTop=0;",
    " if(!s.done&&j===2&&transit(d))initInk(d);\n if(scroll)panel.scrollTop=0;");
  edit("d[k]=a.type===\"checkbox\"?a.checked:a.value;dirty=true;",
    "const value=a.type===\"checkbox\"?a.checked:a.value;\n if(d[k]!==value)invalidate(d,k);\n d[k]=value;dirty=true;");
  edit("d.block=s.real;dirty=true;",
    "if(d.block!==s.real)invalidate(d);d.block=s.real;dirty=true;");
  edit("dirty=true;repaint(false);\n   const target=",
    "invalidate(d);dirty=true;repaint(false);\n   const target=");
  edit(" if(s.step>0){",
    " if(s.step>0){\n  if(transit(d)&&!/^[1-9][0-9]{0,2}$/.test(d.staff||\"\")){\n   if(s.step!==1){s.step=1;repaint()}\n   root.querySelector('[data-key=\"staff\"]')?.focus();\n   return issue(\"Indiquez le nombre d’agents déployés.\");\n  }");
  edit("function details(d){",
    "function details(d){\n if(transit(d))return summaryRow(\"Prestation\",\"Nettoyage de type A (Transit)\")+summaryRow(\"Appareil\",d.type+\" / \"+d.immat)+summaryRow(\"Arrivée réelle\",d.block)+summaryRow(\"Intervention\",d.start+\" – \"+d.end+(d.overnight?\" (+1 j)\":\"\"))+summaryRow(\"Staff déployé\",staffCount(d))+timeSummary(d);");
  edit("function timeSummary(d){",
    "function timeSummary(d){\n if(transit(d))return `<div class=\"duration\">${I(\"time\")}Durée<span>${duration(d)}</span></div>`;");
  edit("field(\"Début des travaux\",\"start\",\"time\")",
    "field(transit(d)?\"Début d’intervention\":\"Début des travaux\",\"start\",\"time\")");
  edit("${I(\"person\")}Responsable EPS",
    "${I(\"person\")}${transit(d)?\"Prestataire / Agent de nettoyage\":\"Responsable EPS\"}");
  edit("${timeSummary(d)}${delta(d)?",
    "${timeSummary(d)}${!transit(d)&&delta(d)?");
  edit("[d.obs,performanceNote(d),co===",
    "[d.obs,transit(d)?\"\":performanceNote(d),co===");
  edit("Le vol et les 15 contrôles sont repris.",
    "${transit(d)?\"Le vol et les seuls contrôles équivalents sont repris. Complétez les autres lignes du bon externe.\":\"Le vol et les 15 contrôles sont repris.\"}");
  edit("${summaryRow(\"Responsable\",d.agent)}${summaryRow(\"Équipe\",teamName(d.team))}${summaryRow(\"Chefs\",codes(d.leads)||\"Aucun sélectionné\")}",
    "${transit(d)?summaryRow(\"Staff déployé\",staffCount(d))+summaryRow(\"Agent EPS\",d.agent+\" · \"+d.badge)+summaryRow(\"Signature EPS\",d.sigEPS?\"Signé\":\"Non signé\")+summaryRow(\"Chef de cabine\",d.sigChief?d.chief+\" · Signé\":\"Non signé\"):summaryRow(\"Responsable\",d.agent)+summaryRow(\"Équipe\",teamName(d.team))+summaryRow(\"Chefs\",codes(d.leads)||\"Aucun sélectionné\")}");
  edit("if(!d[k])d[k]=a[k];",
    "if(!d[k]&&a[k]){invalidate(d);d[k]=a[k]}");
  edit("summaryRow(\"Contrôles renseignés\",\"15 / 15\")",
    "summaryRow(\"Contrôles renseignés\",count(d).join(\" / \"))");
  edit("if(k===\"type\"){",
    "if(k===\"service\"){selectSheet(S());repaint(false);return}\n if(k===\"type\"){");
  edit(" if(op===\"next\"){\n   if(!validate())return;",
    " if(op===\"next\"){\n   if(s.step===0&&applies(d)&&!transit(d)){\n    // Les anciens brouillons ayant déjà des réponses sont conservés en version 1.\n    if(!d.answers.flat().some(Boolean))selectSheet(s);\n   }\n   if(!validate())return;");
  edit(" <section class=\"sheet pad form\"><h2 class=\"span\">${I(\"time\")}Horaires à Nouakchott",
    " ${applies(d)&&!transit(d)&&d.answers.flat().some(Boolean)?'<div class=\"noteBox\">Brouillon antérieur à l’annexe PSQ-09 · Les 15 contrôles d’origine sont conservés.</div>':\"\"}\n <section class=\"sheet pad form\"><h2 class=\"span\">${I(\"time\")}Horaires à Nouakchott");
  edit("donnees:{...d,limit:null}",
    "donnees:{...d,...(!transit(d)?{sigEPS:undefined,sigChief:undefined,staff:undefined,chief:undefined}:{}),limit:null}");
  return html.slice(0,start)+cabin+html.slice(end);
}
