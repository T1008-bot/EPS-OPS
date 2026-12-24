import assert from "node:assert/strict";
import {test} from "node:test";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {apply301} from "./apply.mjs";

const src = apply301(readFileSync(new URL("../../index.html",import.meta.url),"utf8"));
const cab = src.slice(src.indexOf("const CAB=(()=>{"),src.indexOf("Object.assign(ACT,{cabopen"));
const code = (start,end)=>cab.slice(cab.indexOf(start),cab.indexOf(end,cab.indexOf(start)+start.length));
const {applies,checks,packInk,unpackInk,renderPSQ}=runInNewContext(
 code("const areaNames=","const styles=")+code("const norm=","function standard(")+
 code("const inkWidth=","function signatureSection(")+code("function renderPSQ(","async function cabinPDF(")+
 ";({applies,checks,packInk,unpackInk,renderPSQ})",
 {atob,btoa,most:v=>String(v||"").trim(),brand:{},toolbox:p=>p}
);

test("MAI Transit uniquement, sans réinterpréter les 15 anciens contrôles",()=>{
 assert(applies({num:"L6 114",service:"Transit"}));
 assert(!applies({num:"AF594",service:"Transit"}));
 assert(!applies({num:"L6114",service:"Deep Cleaning"}));
 assert.deepEqual(Array.from(checks({schema:2}),g=>g.length),[8,7,2]);
 assert.deepEqual(Array.from(checks({schema:1}),g=>g.length),[6,4,5]);
});
test("Les traits séparés restent distincts après sauvegarde",()=>{
 const marks=[[[10,24],[120,160],[310,10]],[[1,2],[13,24]]];
 assert.equal(JSON.stringify(unpackInk(packInk(marks))),JSON.stringify(marks));
 assert.equal(unpackInk("!").length,0);
});
test("Le pied de page se limite au numéro du vol concerné",()=>{
 for (const num of ["L6114","L6301"]){
  const footer=[],noop=()=>{};
  const p={L:13,R:197,wrap:t=>[t],rule:noop,vertical:noop,rect:noop,addImage:noop,setProperties:noop,
   txt:(t,x,y)=>{if(y>281)footer.push([x,t])}};
  renderPSQ(p,{num,jour:"2026-12-24",schema:2,heure:"14:30",agent:"Test",type:"B738",
   answers:checks({schema:2}).map(g=>g.map(()=>"OUI")),start:"23:56",end:"00:19",overnight:true},true);
  assert.deepEqual(footer,[[13,"Fiche de nettoyage cabine - Vol: "+num]]);
 }
});
