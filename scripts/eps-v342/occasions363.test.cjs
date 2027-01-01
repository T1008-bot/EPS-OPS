'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const read=name=>fs.readFileSync(path.join(__dirname,'../../dist',name),'utf8');
const js=[2,3].map(i=>read('eps-app-v266-'+i+'.js')).join('\n');
function block(start,end){
  const a=js.indexOf(start), b=js.indexOf(end,a+start.length);
  assert.ok(a>=0 && b>a,'Repères du calendrier : '+start);
  return js.slice(a,b);
}
const source=[
  block('const OCC_FLAG =','const ram314='),
  block('const ram314=','return {list,special,next,banner};')+'return {list,special,next,banner};})();',
  block('const OCCPAL =','function occConfettis()'),
  block('function aviBanniere(','/* ---- page de planification')
].join('\n');
const event={k:'nouvel_an',regle:'fixe',jour:'01-01',avance:0,duree:2,actif:true,valide:true,visible:'tous',
  palette:'nuit_or',txt:'Année {Y}',defile:true,conf:true};
const flush=()=>new Promise(resolve=>setImmediate(resolve));

function boot({date='2027-01-01T11:00:00Z',rows=[event],birthday=false,load}={}){
  let now=Date.parse(date), reads=0,removed=0;
  const listeners=[],timers=new Set(),props=new Map(),flags=[];
  const doc={visibilityState:'visible',documentElement:{className:'',classList:{add(){}},
    style:{setProperty:(k,v)=>props.set(k,v),removeProperty:k=>props.delete(k)}},
    querySelector:selector=>selector==='#mn .occb'?{remove(){removed++}}:null};
  const ctx=vm.createContext({
    Date:class extends Date{constructor(...args){super(...(args.length?args:[now]));}static now(){return now;}},
    today:()=>new Date(now).toISOString().slice(0,10),ymd:v=>new Date(v).toISOString().slice(0,10),
    addEventListener:(name,fn)=>{if(name==='visibilitychange')listeners.push(fn);},
    setTimeout:(fn,ms)=>{const entry={fn,ms}; timers.add(entry);return entry;},clearTimeout:id=>timers.delete(id),
    document:doc,matchMedia:()=>({matches:true}),E:String,NAV:'shift',ME:{role:'agent',nom:'Test'},
    sb:{from:()=>({select:()=>({order:()=>{reads++;return load?load(reads):Promise.resolve({data:rows});}})}),
      rpc:async()=>({data:birthday?{date_naissance:'2000-01-01'}:{}})},
    localStorage:{getItem:k=>{flags.push(k);return '1';},setItem:k=>flags.push(k)},
    draw:()=>run('occApply()'),occConfettis:()=>assert.fail('Animations réduites')
  });
  const run=code=>vm.runInContext(code,ctx);
  run(source);
  run('occApply()');
  return {run,flags,props,reads:()=>reads,removed:()=>removed,
    visible:()=>listeners.forEach(fn=>fn()),setDate:d=>{now=Date.parse(d);},
    midnight(){assert.equal(timers.size,1);const [tick]=timers;timers.delete(tick);now+=tick.ms;tick.fn();}};
}

test('Les quatre variantes et leurs aperçus restent visibles après une ancienne fermeture',async()=>{
  const app=boot();await flush();
  assert.match(app.run('occBanniere()'),/Année 2027/);
  assert.doesNotMatch(js,/occx/);
  for(const palette of ['nuit_or','anniv','aviation','ramadan']){
    app.run('OCCX.palette="'+palette+'"');
    for(const expr of ['occBanniere()','occBanniere(OCCX)']){
      assert.match(app.run(expr),/class="occb/);
      assert.doesNotMatch(app.run(expr),/<button|Masquer pour/);
    }
  }
  assert.deepEqual(app.flags,['occ_cache']);
  assert.equal(app.reads(),1);
});

test('Minuits UTC sur une session ouverte, du 31 décembre au 3 janvier',async()=>{
  const app=boot({date:'2026-12-31T23:59:59Z'});await flush();
  assert.equal(app.run('occBanniere()'),'');
  for(let i=1;i<=2;i++){
    app.midnight();await flush();
    assert.match(app.run('occBanniere()'),/Année 2027/);
    assert.ok(app.props.has('--n'));
  }
  app.midnight();await flush();
  assert.equal(app.run('occBanniere()'),'');
  assert.equal(app.props.size,0);
  assert.equal(app.reads(),4);
});

test('Une reprise après veille enlève le bandeau échu sans annuler une prévisualisation',async()=>{
  const app=boot();await flush();
  app.run('OCCAP={...OCCX,txt:"Aperçu"}');
  app.setDate('2027-01-03T08:00:00Z');
  app.visible();
  assert.match(app.run('occBanniere(OCCAP)'),/Aperçu/);
  assert.equal(app.reads(),1);
  app.run('OCCAP=null; occApply()');await flush();
  assert.equal(app.run('occBanniere()'),'');
  assert.equal(app.removed(),1);
  assert.equal(app.reads(),2);
});

test('Anniversaire prioritaire, ciblage et état de validation préservés',async()=>{
  const mine=boot({birthday:true});await flush();
  assert.equal(mine.run('OCCX.palette'),'anniv');
  for(const patch of [{visible:'encadrement'},{valide:false},{actif:false}]){
    const app=boot({rows:[{...event,...patch}]});await flush();
    assert.equal(app.run('occBanniere()'),'');
  }
});

test('Une réponse tardive ne réactive pas une fête expirée',async()=>{
  let finish;
  const app=boot({load:n=>n===1?new Promise(r=>{finish=r;}):Promise.resolve({data:[]})});
  app.setDate('2027-01-03T11:00:00Z');app.visible();await flush();
  finish({data:[{...event,jour:'01-03'}]});await flush();
  assert.equal(app.run('occBanniere()'),'');
  assert.equal(app.reads(),2);
});
