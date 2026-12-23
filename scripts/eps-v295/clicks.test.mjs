import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {test} from "node:test";
import assert from "node:assert/strict";
const read=f=>readFileSync(new URL(f,import.meta.url),"utf8");

function fixture() {
  const events=[],listeners={};
  const document={addEventListener(k,fn){listeners[k]=fn;}};
  const ctx={
    document,UID:"a",ACT:{},NAV:"shift",NAVH:["prof"],SXA:null,
    toast:text=>events.push(text),clearTimeout,setTimeout,
    navGo:p=>events.push(p),draw:()=>events.push(ctx.NAV)
  };
  runInNewContext(read("clicks.js"),ctx);
  const button=(dataset,inNav=false)=>({
    dataset,isConnected:true,pending:false,
    closest(selector){
      if(selector==="[data-a],[data-p]" || (selector==="#nv" && inNav))return this;
      return null;
    },
    matches:()=>false,
    setAttribute(){this.pending=true;},removeAttribute(){this.pending=false;},
    getClientRects:()=>[{}]
  });
  const tap=target=>listeners.click({target,preventDefault(){}});
  return {ctx,events,tap,button};
}

test("Une action peut recevoir le paramètre p sans changer de page",async()=>{
  const {ctx,tap,button,events}=fixture();
  ctx.ACT.frmnew=b=>events.push("passée "+b.dataset.p);
  await tap(button({a:"frmnew",p:"1"}));
  assert.deepEqual(events,["passée 1"]);
});
test("Les liens simples et la navigation par menu restent disponibles",async()=>{
  const {ctx,tap,button,events}=fixture();
  await tap(button({p:"vols"}));await tap(button({p:"prof"},true));
  assert.deepEqual(events,["vols","prof"]);
  assert.equal(ctx.NAVH.length,0);
});
test("Un double appui sur le même bouton ne relance pas la requête en cours",async()=>{
  const {ctx,tap,button,events}=fixture();
  let finish;
  ctx.ACT.save=()=>{events.push("save");return new Promise(r=>{finish=r;});};
  ctx.ACT.other=()=>events.push("other");
  const save=button({a:"save"}),first=tap(save);
  await tap(save);await tap(button({a:"other"}));
  assert.equal(save.pending,true);assert.deepEqual(events,["save","other"]);
  finish();await first;
  assert.equal(save.pending,false);
  const next=tap(save);finish();await next;
  assert.deepEqual(events,["save","other","save"]);
});
test("En cas d’erreur, libérer le bouton et garder les détails privés",async()=>{
  const {ctx,tap,button,events}=fixture();
  const save=button({a:"save"});
  ctx.ACT.save=async()=>{throw new Error("secret de test");};
  await tap(save);
  assert.match(events[0],/non confirmée/);
  assert.doesNotMatch(events[0],/secret/);
  assert.equal(save.pending,false);
  ctx.ACT.save=()=>events.push("ok");await tap(save);assert.equal(events[1],"ok");
});
test("Attendre la fin de l’appui et libérer aussi après une interruption",async()=>{
  const listeners={},document={addEventListener(k,fn){listeners[k]=fn;}};
  const wait=runInNewContext(read("press.js")+";epsPress295",{document,window:document,setTimeout,clearTimeout});
  const e={isPrimary:true,button:0,pointerId:1,target:{closest:()=>true}};
  for(const name of ["click","pointercancel","pagehide","visibilitychange"]){
    listeners.pointerdown(e);
    const p=wait();
    assert.ok(p);
    if(name==="click"){listeners.pointerup(e);assert.equal(wait(),p);}
    document.hidden=true;
    listeners[name](e);
    await p;assert.equal(wait(),undefined);
  }
});
