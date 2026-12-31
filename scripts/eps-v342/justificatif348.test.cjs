'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('dist/eps-app-v266-3.js','utf8');
const code=source;
new vm.Script(code);
const fragment=code.slice(code.indexOf('function dmEtat348('),code.indexOf('async function demOpen(id, mat)'));
const dates=['2026-02-09','2026-02-11'];
const original={autorise:true,jours:dates,clotures:[],integre:false,modifies:0};
async function simulate({role='responsable_ops',readOnly=false,preview={},submit={},confirmed=true,networkError=false}={}) {
  const d={id:7,type:'justificatif',statut:'depose',agent_nom:'Agent test'};
  const calls=[],draws=[],badge={},button={},panel={isConnected:true,querySelector:()=>button,firstChild:{}};
  const context={
    ME:{role}, VUE:readOnly, UID:'test', DMO:{d}, E:v=>String(v), fd:v=>v.split('-').reverse().join('/'),
    $:s=>s==='#dmEtat348'?badge:s==='#md.on'?{}:null, confirm:()=>confirmed,
    sb:{rpc:async (name,args)=>{
      assert.equal(name,'justificatif348');
      calls.push(args);
      if(args.p_confirmer&&networkError)return {error:{message:'private server error'}};
      return {data:args.p_confirmer?{...original,integre:true,modifies:2,...submit}:{...original,...preview}};
    }},
    NAV:'eff',VC:{compta:'old'},localStorage:{removeItem(){}},cpRev337:0,cpError337:false,
    draw:async n=>draws.push(n),DMS:{validee:['Standard','ok']}
  };
  vm.runInNewContext(fragment,context);
  await context.dmJustifier348(d,panel);
  return {calls,draws,badge,button,panel,context};
}
test('Aperçu des seules NJ, confirmation et invalidation des caches',async ()=>{
  const {calls,button,panel,badge,context,draws}=await simulate();
  assert.equal(calls.length,1);
  assert.equal(calls[0].p_confirmer,false);
  assert.equal(calls[0].p_jours,null);
  assert.match(panel.innerHTML,/09\/02\/2026 · 11\/02\/2026/);
  assert.match(panel.innerHTML,/Valider le justificatif/);
  await Promise.all([button.onclick(),button.onclick()]);
  assert.equal(calls.length,2);
  assert.equal(calls[1].p_confirmer,true);
  assert.deepEqual(calls[1].p_jours,dates);
  assert.equal(calls[1].p_id,7);
  assert.match(badge.textContent,/intégré/);
  assert.equal(context.VC.compta,undefined);
  assert.equal(context.cpRev337,1);
  assert.deepEqual(draws,[1]);
  assert.equal(context.dmEtat348({type:'pret',statut:'validee'})[0],'Standard');
  assert.match(context.dmEtat348({type:'justificatif',statut:'validee',integre_le:'date'})[0],/intégré/);
});
test('Aucun bouton hors droits, en consultation, sans NJ ou après clôture',async ()=>{
  for(const params of [{role:'assistante_rh'},{readOnly:true},{preview:{autorise:false}},{preview:{conflit:true}},{preview:{jours:[]}},
      {preview:{clotures:['2026-02-01']}}]){
    const {button,panel,calls}=await simulate(params);
    assert.equal(button.onclick,undefined);
    assert.ok(calls.every(x=>!x.p_confirmer));
    if(params.preview?.clotures)assert.match(panel.innerHTML,/clôturée.*02\/2026/);
  }
});
test('Annulation et changement de dossier sans écriture',async ()=>{
  for(const confirmed of [true,false]){
    const {calls,panel,button}=await simulate({confirmed});
    if(confirmed)panel.isConnected=false;
    await button.onclick();
    assert.equal(calls.length,1);
  }
});
test('Échec ou concurrence, pas de faux succès ni de divulgation',async ()=>{
  for(const args of [{networkError:true},{submit:{integre:false,clotures:['2026-02-01']}}]){
    const {badge,panel,button,draws}=await simulate(args);
    await button.onclick();
    assert.equal(badge.textContent,undefined);
    assert.match(panel.innerHTML,/Actualiser le justificatif/);
    assert.doesNotMatch(panel.innerHTML,/private server error/);
    assert.deepEqual(draws,[]);
  }
});
