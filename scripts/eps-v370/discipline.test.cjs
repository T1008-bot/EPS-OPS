'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=n=>fs.readFileSync(path.resolve(__dirname,n),'utf8');
function setup(overrides={}){
  const form={firstElementChild:{}};
  const ctx={
    UID:'u',ME:{role:'direction'},VUE:null,NAV:'eff',AG:[{matricule:'0123'},{matricule:'0124'}],
    toast:()=>{},$:id=>id==='#mf'?form:null,discPerm370:()=>true,maSig:async()=>true,
    clearTimeout:()=>{},setTimeout:()=>{},...overrides
  };
  vm.runInNewContext(read('discipline.js')+'\nObject.assign(this,{discFlow370})',ctx);
  return ctx;
}
test('Entrée limitée à un agent et à un type autorisé',async()=>{
  let loads=0;
  const x=setup({maSig:async()=>{loads++;return true;}});
  for(const args of [['0123','AVT'],['0123','DE',42],['0123','MAP',-1],['inconnu','DE'],['0123','AUTRE'],['0123','toString']])await x.discOpen370(...args);
  x.VUE=true;await x.discOpen370('0123','DE');
  x.VUE=null;x.discPerm370=()=>false;await x.discOpen370('0123','DE');
  assert.equal(loads,0);assert.equal(x.discFlow370.active,null);
});
test('Une décision nécessite une demande de cet agent, prête, ouverte et éligible',()=>{
  const x=setup(),c={mat:'0123',kind:'AVT',id:3};
  const d={matricule:'0123',id:3,type:'DE',de_etape:'signee'};
  assert.ok(x.discLinked370(c,d));
  assert.ok(x.discLinked370(c,{...d,de_etape:'refus'}));
  for(const change of [{matricule:'0124'},{id:4},{type:'MAP'},{de_etape:'nouvelle'},{suite:'decide'},{avis_mesure:'classement'}]){
    assert.equal(x.discLinked370(c,{...d,...change}),false);
  }
  x.discPerm370=(mat,kind,id,current)=>!current;
  assert.equal(x.discLinked370(c,d),false);
});
test('Un changement de session ou de fiche pendant le chargement annule l’ouverture',async()=>{
  let opened=0;
  const x=setup({denewOpen:()=>opened++});
  x.maSig=async()=>{x.UID='nouveau';return true;};
  await x.discOpen370('0123','DE');
  x.maSig=async()=>{x.$('#mf').firstElementChild={};return true;};
  await x.discOpen370('0123','DE');
  assert.equal(opened,0);
  x.maSig=async()=>true;
  await x.discOpen370('0123','DE');assert.equal(opened,1);
});
test('Les brouillons sont limités à la fiche, sans destinataire ni signature',async()=>{
  const fields={'#dcfa':{value:'Exemple'},'#dedk':{value:'destinataire'},'#sig':{value:'signature'}};
  const x=setup({denewOpen:()=>{},$:id=>fields[id]});
  await x.discOpen370('0123','DE');
  x.discSave370({kind:'AVT',key:'AVT'});
  assert.deepEqual(Object.keys(x.discFlow370.drafts.get('AVT')),['dcfa']);
  await x.discOpen370('0124','DE');
  assert.equal(x.discFlow370.drafts.size,0);
  const sub={value:'Nouveau'},facts={value:'Régénéré'},values={review:'clé',deob:'Objet',defa:'Faits'};
  x.discReview370({values},'modifié',sub,facts);assert.equal(facts.value,'Régénéré');
  x.discReview370({values},'clé',sub,facts);assert.equal(facts.value,'Faits');
});
test('Les formulaires compilés conservent les circuits de signature et de proposition',()=>{
  const key='dist/eps-app-v266-2.js',out={[key]:read('../../'+key)};
  if(!out[key].includes('function discOpen370('))require('./discipline.cjs')(out,read);
  const js=out[key];
  assert.match(js,/discBind370\(pre\.quick370\)/);
  assert.match(js,/discLinked370\(quick370,d\)/);
  assert.match(js,/await sigDE\(data\.id, "etab"\)/);
  assert.match(js,/mp_jours_propose:j,de_ref:null/);
  assert.equal(js.split('function discOpen370(').length,2);
});
