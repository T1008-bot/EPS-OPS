'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(__dirname+'/caisse350.js','utf8');
const simulate=(options={})=>{
  const session={
    PSEL:'tout',VUE:false,CPY:false,UID:'test',ME:{role:'responsable_comptabilite'},
    cpVisible337:()=>true,cpRead339:()=>true,cpId337:()=>1,month342:()=> '2026-12-01',
    cpIdle337:async()=>{},E:s=>String(s??'').replaceAll('<','&lt;').replaceAll('"','&quot;'),
    fd:d=>d,period342:m=>m,toast:t=>{session.warning=t},
    ...options
  };
  vm.runInNewContext(source,session);
  return session;
};
const initial={par:'  Agence  ',date:'2027-01-04',montant:'125 000,5',mode:'virement',precision_mode:'test'};

test('Caisse · montants MRU exacts en centimes',()=>{
  const {centimesCaisse350:parse}=simulate();
  assert.equal(parse('1 234 567,89'),123456789);
  assert.equal(parse(' 9999999999.99 '),999999999999);
  assert.equal(parse('0,01'),1);
  assert.equal(parse(0.2)+parse(0.1),30);
  for(const value of ['',null,'0','0,00','+1','-1','1e5','1 00','1,001','0.12.3','2,','10000000000','NaN','Infinity'])
    assert.equal(parse(value),null,String(value));
});

test('Caisse · champs obligatoires, mode libre uniquement pour Autre et conservation des identifiants',()=>{
  const {ligneCaisse350:line}=simulate();
  const row=line(initial);
  assert.deepEqual({...row},{par:'Agence',montant:125000.50,date:'2027-01-04',mode:'virement',precision_mode:null});
  for(const mode of ['cash','cheque','autre']){
    const parsed=line({...initial,id:'test',mode,precision_mode:'  Comptoir  '});
    assert.equal(parsed.id,'test');
    assert.equal(parsed.precision_mode,mode==='autre'?'Comptoir':null);
  }
  for(const [champ,value] of [['date',''],['date','2027-02-29'],['date','2027-02-30'],['montant','0'],['par','  '],['par','x'.repeat(121)],['mode',''],['mode','autres'],['precision_mode',' '],['precision_mode','x'.repeat(121)]])
    assert.throws(()=>line({...initial,mode:'autre',[champ]:value}),e=>e.champ===champ);
});

test('Caisse · le formulaire protège les valeurs et la lecture seule ne propose aucune modification',()=>{
  const {encaissement350:render}=simulate();
  const input={...initial,mode:'autre',precision_mode:'<script>',par:'"><img>'};
  const html=render(input,true);
  assert.doesNotMatch(html,/<img>|<script>/);
  assert.match(html,/&lt;img>/);
  assert.match(html,/&lt;script>/);
  for(const mode of ['cheque','virement','cash','autre'])assert.match(html,new RegExp('value="'+mode+'"'));
  assert.match(html,/value="autre" selected/);
  assert.doesNotMatch(render(input,false),/<input|<select|<button|<img>|<script>/);
});

test('Caisse · aucun chargement hors du mois global, aucune ouverture après changement de compte ou de mois',async()=>{
  let count=0;
  const readCaisse350=async()=>{count++};
  for(const options of [{PSEL:'manut'},{VUE:true},{CPY:true},{cpRead339:()=>false},{cpVisible337:()=>false}])
    await simulate({readCaisse350,...options}).editCaisse350({disabled:false});
  assert.equal(count,0);
  for(const change of [{UID:'autre'},{month342:()=> '2027-01-01'},{ME:{role:'direction'}}]){
    const ctx=simulate({readCaisse350:async()=>{Object.assign(ctx,change);return {lignes:[]}}});
    const button={disabled:false};
    await ctx.editCaisse350(button);
    assert.equal(button.disabled,false);
    assert.equal(ctx.warning,undefined);
  }
});
