import {test} from "node:test";
import assert from "node:assert/strict";
import {runInNewContext} from "node:vm";
import {readFileSync} from "node:fs";
const read=f=>readFileSync(new URL(f,import.meta.url),"utf8");
const bundle=read('../../dist/eps-app-v266-2.js');
const source=bundle.slice(bundle.indexOf("const UUIDR ="),bundle.indexOf("function ntDemande()"));
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const uuid="abcdeabc-1111-2222-3333-000000000009";
function fixture(search="",cache=null){
 const events=[],storage=new Map(),listeners={};
 let modal="",hidden=false,failed=false;
 const items=new Map([
  ['1',{lien:'tach',ref:"159",titre:'Tâche'}],
  ['2',{lien:'vols',ref:'msg:'+uuid,titre:'LDM reçu'}],
  ['3',{lien:'sig',ref:'bdm:41',titre:'BDM'}],
  ['4',{lien:'shift',ref:'cas-inconnu',titre:"Événement 4",corps:"Vérifier la relève"}],
  ['5',{lien:'tach',ref:'msg:PSM:'+uuid,titre:'PSM reçu'}],
  ['6',{lien:'shift',ref:'dec:'+uuid,titre:'Décollage'}],
  ['7',{lien:'sig',ref:"52",titre:"Fiche 52"}],
  ['8',{lien:'tach',ref:'msg:LDM:L61172026-12-22',titre:'LDM'}],
  ['9',{lien:'tach',ref:'msg:PSM:L61172026-12-22',titre:'PSM'}],
  ['10',{lien:'tach',ref:'161',titre:'Périmée'}]
 ]);
 const sb={from(table){
  const x={};return {select(){return this},eq(k,v){x[k]=v;return this},
  then(f){if(table==='messages_vol')return f({data:[{numero:'L6117',vol_id:uuid},...(x.type==='PSM'?[{numero:'L6117',vol_id:'autre'}]:[])]});events.push("lu-"+x.id);f();},
  async maybeSingle(){
   if(table==='messages_vol')return {data:{vol_id:uuid,type:"LDM"}};
   assert.equal(x.user_id,"moi");
   await pause(x.id==='1'?15:1);
   if(failed)return {error:Error('hors ligne')};
   return {data:items.get(x.id)&&{...items.get(x.id),id:x.id}};
  }, update(){return this}}}};
 const ctx={
  UID:"moi",ME:{role:"agent"},ACT:{
   tfiche(b){if(b.dataset.i=='161')return;modal='task-'+b.dataset.i;events.push(modal)},msgchip(b){modal=b.dataset.g;events.push(modal)},volfiche(b){modal="vol-"+b.dataset.i;events.push(modal)}
  },accSite:x=>x,ACC:{agent:['tach','vols','shift','sig']},P:{tach:[],vols:[],shift:[],sig:[]},
  location:{search,href:"https://exemple.test/"+search},history:{replaceState(o,b,url){events.push("url-"+url)}},
  $:()=>({}),document:{get visibilityState(){return hidden?"hidden":"visible"},querySelector:()=>modal},
  sessionStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
  navigator:{serviceWorker:{addEventListener(k,f){listeners[k]=f}}},URLSearchParams,URL,clearTimeout,setTimeout,
  caches:{open:async()=>({match:async()=>cache&&{json:async()=>cache},delete:async()=>{cache=null}})},
  addEventListener(k,f){listeners[k]=f},E:x=>x,PL:l=>l,ntCount(){},flight285:{notice:n=>n},
  ymd:d=>new Date(d).toISOString().slice(0,10),vAlias:s=>s,bdmLookup:async(k,v)=>k==='id'?{id:v}:null,
  bdmShow:r=>events.push("BDM-"+r.id),mdClose(){modal=""},mdOpen(x){events.push("detail");modal=x;},
  NAV:"shift",SXA:"tach",NAVY:0,SG:[{id:52}],navGo:async l=>{ctx.NAV=l;events.push("nav-"+l)},
  sigF:id=>{events.push("sig-"+id);modal="sig";},sb
 };
 const x=runInNewContext(source+`;({init:()=>{NTREADY=true;return ntAttente()},wake:ntAttente,receive:ntRecu,keep:()=>NTP})`,ctx);
 return {events,listeners,storage,...x,hidden:b=>hidden=b,fail:b=>failed=b,content:()=>modal};
}
const click=id=>({id,t:Date.now(),cle:id+":test"});
test("Démarrage à froid depuis le lien système et retour après connexion",async()=>{
 const a=fixture("?n=3&p=sig&nt=3:"+Date.now());
 assert.equal(a.events.length,0);assert.equal(a.keep().id,"3");
 await a.init();assert.deepEqual(a.events.slice(0,2),["BDM-41","lu-3"]);assert.equal(a.keep(),null);
});
test("Reprise en arrière-plan, le clic reste en attente puis ouvre le LDM",async()=>{
 const a=fixture();a.hidden(true);await a.init();
 a.listeners.message({data:{...click('2'),nav:"vols"}});assert.equal(a.events.length,0);
 a.hidden(false);await a.wake();assert.deepEqual(a.events,['LDM/CPM','lu-2']);
});
test("Deux clics rapides pendant la lecture, seul le dernier est marqué lu",async()=>{
 const a=fixture();await a.init();const p=a.receive(click('1'));await pause(5);
 a.receive(click('3'));await p;await pause(45);assert.deepEqual(a.events,["BDM-41","lu-3"]);
});
test("Même clic en cache et en message, une seule ouverture",async()=>{
 const c=click("1"),a=fixture("",c);await a.init();await a.receive(c);
 assert.deepEqual(a.events,["task-159","lu-1"]);
});
test("Références PSM, décollage et Help Desk",async()=>{
 const a=fixture();await a.init();for(const id of ["5","6","7"])await a.receive(click(id));
 assert.deepEqual(a.events,["PSM","lu-5","vol-"+uuid,"lu-6","nav-sig","sig-52","lu-7"]);
});
test("Référence inconnue ou expirée, pas de retour silencieux au shift",async()=>{
 const a=fixture();await a.init();await a.receive(click("4"));assert.match(a.content(),/Événement 4/);
 await a.receive(click("21"));assert.match(a.content(),/indisponible/);assert(!a.events.includes('lu-21'));
});
test("Une coupure conserve la notification jusqu'au retour du réseau",async()=>{
 const a=fixture();await a.init();a.fail(true);await a.receive(click("1"));
 assert.equal(a.keep().id,"1");assert.deepEqual(a.events,[]);a.fail(false);await a.wake();
 assert.deepEqual(a.events,["task-159","lu-1"]);
});
test("Le service worker ignore les onglets annexes et conserve l’identifiant",async()=>{
 const handlers={},events=[];const loc={origin:"https://exemple.test"};
 const self={location:loc,addEventListener:(k,f)=>handlers[k]=f,clients:{
  matchAll:async()=>['/asecna.html','/'].map(url=>({url:loc.origin+url,focus:async()=>events.push(url)&&null,postMessage:m=>events.push(m.id)})),
  openWindow:async()=>events.push('unexpected')
 }};
 runInNewContext(read('../../dist/sw.js'),{self,URL,setTimeout,clearTimeout});
 let p;handlers.notificationclick({notification:{close(){},data:{id:42,lien:'sig'}},waitUntil:q=>p=q});
 await p;assert.deepEqual(events,['/','42']);
});
test("Référence LDM avec numéro et date accolés. Deux correspondances PSM restent ambiguës",async()=>{
 const a=fixture();await a.init();await a.receive(click("8"));await a.receive(click("9"));
 assert.deepEqual(a.events,["LDM/CPM","lu-8","detail"]);assert.match(a.content(),/indisponible/);
});
test("Une tâche introuvable reste non lue et affiche la notification",async()=>{
 const a=fixture();await a.init();await a.receive(click("10"));
 assert.deepEqual(a.events,["detail"]);assert.match(a.content(),/Périmée/);
});
