import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const source=readFileSync(new URL("./saisie.js",import.meta.url),"utf8");
const generate=new Function("fd",source.slice(source.indexOf("function horaires275("),source.indexOf("async function deHistorique275("))+"return horaires275")(date=>date.split("-").reverse().join("/"));
const shift={date:"2026-12-18",kind:"retard",team:"Nettoyage 3",start:"08:00",time:"08:35"};
const absence={date:"2026-12-21",kind:"absence",team:"Nettoyage 3"};
test("absence, sans heures",()=>{
 const d=generate([absence],"Mme");
 assert.match(d.faits,/absente lors du shift du 21\/12\/2026/);
 assert.doesNotMatch(d.faits,/prise de service| h \d\d/);
});
test("deux horaires et motifs distincts",()=>{
 const d=generate([shift,absence],"Mme");
 assert.match(d.faits,/présentée à votre poste le 18\/12\/2026 à 08 h 35/);
 assert.match(d.faits,/prise de service au sein de l’équipe Nettoyage 3 était prévue à 08 h 00/);
 assert.match(d.objet,/Absence non justifiée et retard/);
});
test("chaque date conserve ses heures",()=>{
 const d=generate([shift,{...shift,date:absence.date,start:"09:00",time:"10:02"}],"M.");
 assert.match(d.faits,/18\/12\/2026 à 08 h 35 .*08 h 00.*\n.*21\/12\/2026 à 10 h 02 .*09 h 00/);
});
test("les anciennes demandes restent lisibles sans déduire le début du shift",()=>{
 const d=generate([{...shift,start:undefined}],"M.");
 assert.match(d.faits,/après l’heure prévue de prise de service lors du shift du 18\/12\/2026 à 08 h 35/);
 assert.doesNotMatch(d.faits,/08 h 00/);
});
