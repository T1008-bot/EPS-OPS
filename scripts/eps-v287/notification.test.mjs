import {test} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const src=fs.readFileSync(new URL("notification.js",import.meta.url),"utf8");
const letter=vm.runInNewContext(src+"\nMAP287",{
  JW:["zéro","un","deux"],E:s=>String(s).replaceAll("<","&lt;")
});
const doc={civilite:"Mme",type:"MAP",de_ref:"EPS/OPS/DISC/DE-0000/2026",
  faits:"DÉTAILS DE LA DEMANDE",qualification:"QUALIFICATION INITIALE",mp_jours:2,
  mp_debut:"2026-12-22",mp_fin:"2026-12-23",reprise:"2026-12-24"};
const render=e=>letter.prose({...doc,source287:letter.context(e)});

test("Remise, réponse et dates de la version en vigueur",()=>{
  const html=render({de_etape:"signee",reponse:"Réponse confidentielle",signe_le:"2026-12-18T17:05Z"});
  for(const value of [doc.de_ref,"18 décembre 2026","deux (2) jours","22 décembre 2026","23 décembre 2026","24 décembre 2026"])
    assert.ok(html.includes("<b>"+value+"</b>"),value);
  assert.match(html,/Après examen de votre réponse/);
  assert.match(html,/tenue de vous présenter à votre chef d’équipe/);
  assert.doesNotMatch(html,/DÉTAILS|confidentielle|QUALIFICATION/);
});
test("Remise directe antérieure à la réponse",()=>{
  const html=render({remise_app_le:"2026-12-18T23:55Z",signe_le:"2026-12-19T08:00Z",de_etape:"signee",reponse:"A"});
  assert.match(html,/remise le <b>18 décembre 2026/);
  assert.doesNotMatch(html,/19 décembre/);
});
test("Refus de la DE indépendant de la décharge de la MAP",()=>{
  const html=render({de_etape:"refus",signe_le:"2026-12-18T09:00Z"});
  assert.match(html,/refus de répondre/);
  assert.doesNotMatch(html,/examen de votre réponse/);
  assert.doesNotMatch(render({}),/remise le|refus de répondre|examen de votre réponse/);
});
test("Durée corrigée, changement d’année et consigne personnalisée",()=>{
  const html=letter.prose({...doc,mp_jours:1,mp_debut:"2026-12-31",mp_fin:"2026-12-31",reprise:"2027-01-01",consignes:"Voir le chef <test>"});
  assert.ok(html.includes("<b>un (1) jour</b>, le <b>31 décembre 2026</b>"));
  assert.ok(html.includes("<b>1er janvier 2027</b>"));
  assert.ok(html.includes("Voir le chef &lt;test>"));
  assert.doesNotMatch(html,/22 décembre|<test>/);
});
test("Mise à pied autonome sans demande fictive",()=>{
  const html=letter.prose({...doc,de_ref:null,faits:"Constat propre à la mise à pied."});
  assert.match(html,/Constat propre/);
  assert.doesNotMatch(html,/demande d’explication|examen de votre réponse/);
});
