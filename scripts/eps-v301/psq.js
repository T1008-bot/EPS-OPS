// Annexe 1 PSQ-09, version MAI Transit. Les archives conservent leur propre grille.
const psqSections=["A. Cabine passagers","B. Toilettes","C. Galleys"];
const psqChecks=[
 ["Ramasser les détritus et les journaux.",
  "Vider et nettoyer les pochettes des sièges.",
  "Vérifier les tablettes et les nettoyer avec un chiffon humide si nécessaire.",
  "Vérifier la propreté des ceintures de sécurité.",
  "Croiser les ceintures de sécurité.",
  "Nettoyer les accoudoirs.",
  "Aspirer les miettes et les salissures visibles sur les sièges et les moquettes.",
  "Évacuer les déchets collectés et remplacer le sac poubelle par un sac propre."],
 ["Nettoyer et désinfecter les lavabos.",
  "Nettoyer les miroirs.",
  "Nettoyer les cuvettes et les abattants.",
  "Nettoyer les poignées et les surfaces de contact.",
  "Vider les poubelles.",
  "Nettoyer les sols.",
  "Vérifier l’absence d’odeurs désagréables."],
 ["Évacuer les déchets.","Nettoyer les sols accessibles."]
];
const psqText="Je confirme que les opérations de nettoyage de type A ont été réalisées conformément au cahier des charges.";
const transit=d=>d.schema===2;
const applies=d=>d.service==="Transit"&&keyOf(d.num)==="mai";
const sections=d=>transit(d)?psqSections:areaNames;
const checks=d=>transit(d)?psqChecks:labels;
function selectSheet(s){
 const d=s.d,to=applies(d)?2:1;
 if(d.schema===to)return;
 s.responses??={};
 s.responses[d.schema||1]=d.answers;
 d.schema=to;
 d.answers=s.responses[to]||checks(d).map(g=>g.map(()=>""));
 s.undo={};zone=0;
}
function jotformChecks(d){
 if(!transit(d))return d.answers;
 const [,wc]=d.answers;
 // Une désinfection non conforme ne permet pas de conclure que le lavabo est sale.
 return [[],[],[wc[0]==="OUI"?"OUI":"","","",wc[1],""]];
}
const shortDate=s=>s.slice(8,10)+"/"+s.slice(5,7)+"/"+s.slice(2,4);
const atTime=s=>s?s.slice(0,5).replace(":","h"):"";
const staffCount=d=>d.staff?d.staff+(Number(d.staff)===1?" agent":" agents"):"—";
