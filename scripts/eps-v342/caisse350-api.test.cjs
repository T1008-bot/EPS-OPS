'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const month='2026-12-01';
const entry={id:'test',montant:141.25,mode:'cash',date:'2026-12-31',par:'Exemple'};
const initial={mois:month,version:'3',lignes:[entry],ferme:false,modifiable:true};
const source=name=>fs.readFileSync(path.join(__dirname,name+'.js'),'utf8');
const dist=fs.readFileSync(path.join(__dirname,'../../dist/eps-app-v266-3.js'),'utf8');
function simulate(settings={}){
  const ctx={
    ACT:{},PAIE:{a:2026,m:12},ME:{role:'responsable_comptabilite'},UID:'u1',
    NAV:'compta',CPT:'paie',PSEL:'tout',VUE:false,CPY:false,cpVisible337:()=>true,
    cpRead339:()=>true,cpId337:()=>1,month342:()=>month,cpIdle337:async()=>{},
    sb:{rpc:async()=>({data:initial})},readExpenses342:async()=>({mois:month,revision:6}),
    ...settings
  };
  vm.runInNewContext(source('caisse350-api'),ctx);
  return ctx;
}
test('Caisse · accès depuis la barre de comptabilité et retour à la paie globale du mois',async()=>{
  assert.match(dist,/Dépenses diverses[^\n]*\n[^\n]*data-a="caisse350"/);
  let opened=0,rendered=0;
  const ctx=simulate({CPT:'depenses',CPY:true,PSEL:'nett',$:()=>({}),draw:async()=>rendered++,editCaisse350:async()=>opened++});
  await ctx.ACT.caisse350({isConnected:true});
  assert.deepEqual([ctx.CPT,ctx.CPY,ctx.PSEL,rendered,opened],['paie',false,'tout',1,1]);
  ctx.VUE=true;
  await ctx.ACT.caisse350({isConnected:true});
  assert.equal(opened,1);
});
test('Caisse · contrôle du mois en lecture et transmission de la version à l’écriture',async()=>{
  const calls=[];
  const ctx=simulate({sb:{rpc:async (name,params)=>{calls.push([name,params]);return {data:initial}}}});
  const result=await ctx.annexesPaie350(month);
  assert.equal(result.etat.lignes[0].montant,141.25);
  await ctx.saveCaisse350(month,'3',[entry]);
  assert.deepEqual(JSON.parse(JSON.stringify(calls)),[
    ['paie_caisse_lire350',{p_mois:month}],['paie_caisse_sauver350',{p_mois:month,p_version:'3',p_lignes:[entry]}]
  ]);
  ctx.ME.role='direction';
  await assert.rejects(ctx.saveCaisse350(month,'3',[]),/consultation/);
  await assert.rejects(ctx.readCaisse350('2027-01-01'),/mois de paie/);
  assert.equal(calls.length,2);
});
test('Caisse · ne pas remplacer un échec ou un changement de compte par un total nul',async()=>{
  for(const result of [{error:Error('service')},{data:null},{data:{...initial,lignes:null}},{data:{...initial,mois:'2027-01-01'}}]){
    const ctx=simulate({sb:{rpc:async()=>result}});
    await assert.rejects(ctx.annexesPaie350(month));
  }
  const ctx=simulate({sb:{rpc:async()=>{ctx.UID='u2';return {data:initial}}}});
  await assert.rejects(ctx.annexesPaie350(month));
});
test('Caisse · le même état alimente les deux exports et le classeur figé',()=>{
  assert.match(dist,/params\.caisse=annexes\.etat\?\.lignes/);
  assert.match(dist,/const caisse=etat\.lignes/);
  assert.match(dist,/month:MOIS\[period\.m-1\],expenses,caisse/);
  assert.match(dist,/caisse350:\{version:etat\.version,lignes:caisse\}/);
  assert.match(dist,/p_depenses:annexes,p_classeur:/);
});
