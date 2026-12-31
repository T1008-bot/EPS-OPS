import {readFileSync} from 'node:fs';
export function apply320(html){
 function one(a,b,n=1){
  if(html.split(a).length!==n+1)throw Error("Source 320 ambiguë "+a.slice(0,60));
  html=html.split(a).join(b);
 }
 function before(a,b){
  const start=html.indexOf(a),end=html.indexOf(b,start+1);
  if(start<0||end<0)throw Error("Montage 320 absent "+a.slice(0,50));
  return html.slice(start,end);
 }
 const insert=readFileSync(new URL("horaires.js",import.meta.url),"utf8").trimEnd();
 one(before("function heure319(v,a){","function heureAffichee319(v){"),'function heure319(v,a){return volHoraireTexte(v,a)||"—";}\n'+insert+'\n');
 one("return [b.source+retard,delta>15?",'return [(A?"Au poste":"Poste quitté")+retard,delta>15?');
 one("const alo = v => volAllocation(v,ALC||[]);","memoriser320(L);\n  const alo = v => volAllocation(v,ALC||[]);");
 one("Situation du vol (Flightradar24)","Situation du vol");
 one('${detail319(v,AL0)}','');
 one('(A0?"Arrivée au poste à ":"Départ du poste à ")+bloc319(v).heure','SV[3]');
 one(' — ${volMesure(v) ? "d’après Flightradar24 ou saisie superviseur" : "d’après l’allocation"}','');
 one("Aucun mouvement confirmé par Flightradar24.","Aucun mouvement confirmé.");
 one("Reprendre les informations réelles (Flightradar)","Actualiser les horaires",2);
 one('SV[2] != 5 && A0 && v.phase == "live"', 'SV[2] !== 6 && SV[2] != 5 && A0 && v.phase == "live"');
 one('${SV[2] != 5 ? `<button type="button" class="btn" data-a="volreel"', '${SV[2] !== 6 && SV[2] != 5 ? `<button type="button" class="btn" data-a="volreel"');
 one('function faCarte317(v,AL0,err317){','function faCarte317(v,AL0,err317){\nconst [nature320,val320]=indicateur320(v,AL0);');
 one('["Heure prévue / estimée / réelle", [AL0.heure_prevue, ETA, volHeureConnue(volMesure(v) || AL0.heure_reelle)]','["Heure prévue / estimée / "+nature320, [AL0.heure_prevue, ETA, val320]',2);
 one('Vérification Flightradar24 terminée.','Vérification des horaires terminée.');
 one('Programme vérifié auprès de Flightradar24.','Horaires du programme vérifiés.');
 one('Flightradar24 indisponible. Dernières données conservées.','Actualisation indisponible. Derniers horaires conservés.');
 one('Aucun nouvel horaire transmis par Flightradar24.','Aucun nouvel horaire disponible.');
 one('Flightradar24 tarde à répondre.','Actualisation en cours.');
 one('Signal radar disponible. Heure réelle à confirmer.','Aucune nouvelle heure de piste confirmée.');
 one('L’heure saisie diffère du relevé radar. La saisie a été conservée.','Les heures diffèrent. La saisie a été conservée.');
 one(before('<div class="m"><b>Rotation</b> = arrivée et départ du même avion regroupés.', '</div>`;'),'<div class="m"><b>Rotation</b> regroupe l’arrivée et le départ, même en cas de retard. <b>STA / STD</b> indiquent les horaires prévus et <b>ETA / ETD</b> les estimations. <b>ATA / ATD</b> indiquent l’atterrissage et le décollage. <b>On Block / Off Block</b> indiquent l’arrivée au poste et le départ du poste. Le décalage est signalé au-delà de 15 minutes. <b>Messages</b> • Touchez PSM, LDM ou CPM pour ouvrir la fiche.');
 return html;
}
