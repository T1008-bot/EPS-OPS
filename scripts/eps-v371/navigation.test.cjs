'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const path = require('node:path');
const fs = require('node:fs');
const source = fs.readFileSync(path.join(__dirname,'navigation.js'),'utf8');
const routes = 'rh eff pres disc shift vols tachx tach sig bal presd zon frm rap ir shr fau prof arc veille compta mag mags maga magc magb cmd msg alertes tech'.split(' ');
function app(overrides={}) {
  const pop = {};
  const ctx = {
    ME:{role:'test'}, ACT:{}, ACC:{test:routes}, accSite:x=>x, PL:x=>x, E:x=>x,
    NAV:'shift', NAVH:['arbitrary'], EQS:[], ARK:'', DSEC:'', PRI:false, PM:'',
    CPT:'paie', PGO:{}, VM:'prog', cpVisible337:()=>false, history:{state:null},
    addEventListener:(k,fn)=>{pop[k]=fn}, $:()=>null, ...overrides
  };
  ctx.draw = async()=>ctx.syncParents371();
  vm.runInNewContext(source,ctx);
  ctx.syncParents371();
  return {ctx,pop};
}
test('Toutes les branches se terminent, même en entrée directe et après un raccourci',async()=>{
  const {ctx:c} = app();
  for(const [leaf,...parents] of [
    ['eff','rh'],['disc','rh'],['pres','rh'],['vols','shift'],['frm','shift'],
    ['zon','presd','shift'],['tach','tachx','shift'],['sig','tachx','shift'],['bal','tachx','shift'],
    ['ir','rap','shift'],['shr','rap','shift'],['fau','rap','shift'],
    ['maga','mags','mag'],['magb','mag'],['magc','mag'],['cmd','mag'],['alertes','msg']
  ]){
    await c.navGo('prof');
    await c.navGo(leaf);
    assert.deepEqual([...c.NAVH].reverse(),parents);
    for(const key of parents) {
      await c.ACT.navback();
      assert.equal(c.NAV,key);
    }
    assert.equal(c.NAVH.length,0);
    await c.ACT.navback();
    assert.equal(c.NAV,parents.at(-1));
  }
});
test('Un onglet autonome reste une racine et aucun retour ne franchit une restriction',()=>{
  const {ctx:c}=app({NAV:'tach',ACC:{test:['tach','prof']}});
  assert.equal(c.NAVH.length,0);
  assert.deepEqual([...c.path371('ir',['shift','ir'])],['shift']);
  assert.deepEqual([...c.path371('maga',['mag','maga'])],['mag']);
  assert.equal(c.ficheDest371(),'');
});
test('Équipe → équipes → annuaire → RH. Le menu ferme les sous-pages',async()=>{
  const {ctx:c}=app({NAV:'eff',EQS:['*','M1']});
  assert.equal(c.parentLabel371(),'Équipes');
  await c.ACT.navback();
  assert.deepEqual([...c.EQS],['*']);
  await c.ACT.navback();
  assert.equal(c.EQS.length,0);
  await c.ACT.navback();
  assert.equal(c.NAV,'rh');
  for(const [key,opts] of [['disc',{DSEC:'DE'}],['pres',{PM:'nj'}],['pres',{PM:'suivi'}],
    ['pres',{PM:'conges'}],['arc',{ARK:'RH'}],['prof',{PRI:true}],['compta',{PGO:{page362:'all'}}],
    ['compta',{CPT:'factures'}],['vols',{VM:'reg'}]]){
    await c.navGo(key);
    Object.assign(c,opts);
    c.syncParents371();
    assert.equal(c.parentLabel371(),key==='compta'&&opts.PGO?'Situation globale':key);
    await c.ACT.navback();
    assert.equal(c.NAV,key);
    assert.equal(c.levels371(),0);
    Object.assign(c,opts);
    await c.navGo('msg');
    await c.navGo(key);
    assert.equal(c.levels371(),0);
  }
});
test('Retour natif et bouton sur une fiche, même ouverte depuis un autre onglet',async()=>{
  let open=true, detail=true;
  const {ctx:c,pop}=app({NAV:'prof', $:k=>{
    if (k==='#mf'||k==='#mn'||(open&&k==='#md.on'))return {};
    if (open&&k==='#mf #ficheParent371')return {dataset:{detail:detail?'1':'0'}};
    return null;
  },discForget370(){},mdClose(){open=false},ficheDraw(){detail=false}});
  await c.ACT.navback();
  assert.ok(open&&!detail);
  pop.popstate();
  assert.equal(c.NAV,'eff');
  assert.ok(!open);
  await c.ACT.navback();
  assert.equal(c.NAV,'rh');
  assert.equal(c.NAVH.length,0);
});
