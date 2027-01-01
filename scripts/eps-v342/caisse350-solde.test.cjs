'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const mois='2026-12-01';
const expenses={mois,provision:'120,50',lignes:[
  {rubrique:'nettoyage',montant:30},{rubrique:'autres',montant:'45.11',realise:20}
]};
const etat={mois,lignes:[{montant:2000.33},{montant:'1000.02'}]};
const rows=[{net:'2000.12'},{net:3000.13}];
function app(props={}){
  const zone={isConnected:true,querySelector:()=>null,innerHTML:''};
  const session={zone,document:{getElementById:()=>zone},ACT:{},PSEL:'tout',VUE:false,CPY:false,
    ME:{role:'responsable_comptabilite'},CPD:rows,cpError337:false,
    cpVisible337:()=>true,cpRead339:()=>true,cpId337:()=>mois,month342:()=>mois,
    annexesPaie350:async()=>({expenses,etat}),...props};
  vm.runInNewContext(read('expenses342.js')+'\n'+read('solde355.js'),session);
  return session;
}
test('Récapitulatif · les montants réels des dépenses prévisionnelles ne sont pas ajoutés à nouveau',()=>{
  const s=app();
  const bilan=s.situation355(rows,expenses,etat.lignes);
  assert.deepEqual({...bilan},{total:5000.25,prevision:120.5,frais:75.11,depenses:5195.86,encaisse:3000.35,solde:-2195.51});
  assert.equal(s.totalDepenses359(.1,.2,0),.3);
  assert.throws(()=>s.totalDepenses359(Number.MAX_SAFE_INTEGER,0,0));
  assert.equal(s.situation355(rows,{...expenses,provision:null},[]).solde,-5075.36);
  assert.equal(s.solde355(.1,.2,0,.3),0);
  assert.equal(s.solde355(30,80,0,120),10);
  assert.throws(()=>s.situation355(rows,expenses,[{montant:null}]));
  assert.throws(()=>s.situation355(rows,{...expenses,provision:'?able'},[]));
  assert.throws(()=>s.solde355(10,50,12,undefined));
});
test('Situation globale · recalcul après changement des salaires, de la prévision ou des alimentations',async()=>{
  const s=app();
  await s.actualiserSolde355();
  const html=()=>s.zone.innerHTML.replace(/[\u202f\u00a0]/g,' ');
  assert.match(html(),/Reste à financer/);
  assert.match(html(),/-2 195,51 MRU/);
  assert.match(html(),/Total des salaires nets.*5 000,25.*Dépenses particulières.*75,11.*Prévisions heures supplémentaires.*120,50.*Total global des dépenses.*5 195,86.*Alimentation de caisse.*3 000,35.*Solde/s);
  assert.match(html(),/<details><summary[\s\S]+Solde[\s\S]+<\/details>/);
  assert.equal(html().match(/Alimentation de caisse/g).length,1);
  s.CPD=[{net:4000}];
  await s.actualiserSolde355();
  assert.match(html(),/4 195,61.*-1 195,26 MRU/s);
  s.annexesPaie350=async()=>({expenses:{...expenses,provision:0},etat:{mois,lignes:[{montant:5000}]}});
  await s.actualiserSolde355();
  assert.match(html(),/Excédent/);assert.match(html(),/\+924,89 MRU/);
  s.CPD=[{net:4924.89}];
  await s.actualiserSolde355();
  assert.match(html(),/Équilibre/);assert.match(html(),/>0 MRU</);
});
test('Le dialogue de confirmation affiche le même récapitulatif, sans masquer les catégories',async()=>{
  let dialogue='';
  const s=app({
    PAIE:{a:2026,m:12},MOIS:Array(12).fill('Mois'),UID:'local',cpRev337:0,cpIdle337:async()=>{},
    annexesPaie350:async()=>({expenses,etat:{...etat,modifiable:true}}),
    pSelLab:()=>'',mdOpen:html=>dialogue=html,mdClose:()=>{},$:()=>({}),E:String,fd:String,toast:assert.fail
  });
  vm.runInNewContext(read('paiement346.js')+'\ncpState346={view:cpId337(),mois:month342(),autorise:true};',s);
  await s.cpPay346({disabled:false});
  const recap=s.detailSolde355(s.situation355(rows,expenses,etat.lignes),true,true);
  assert.doesNotMatch(recap,/<details/);
  assert.ok(dialogue.includes(recap));
  assert.match(dialogue,/id="ok346".*disabled/);
});
test('Le solde est réservé au mois global et une erreur de lecture ne vaut jamais zéro',async()=>{
  for(const opts of [{CPY:true},{VUE:true},{PSEL:'nett'},{cpRead339:()=>false}]){
    const s=app(opts);
    assert.equal(s.zoneSolde355(),'');
    await s.actualiserSolde355();assert.equal(s.zone.innerHTML,'');
  }
  for(const annexesPaie350 of [async()=>{throw Error('Réseau')},async()=>({expenses,etat:null}),async()=>({expenses,etat:{...etat,mois:'2027-01-01'}})]){
    const s=app({annexesPaie350});
    await s.actualiserSolde355();
    assert.match(s.zone.innerHTML,/indisponible/);assert.doesNotMatch(s.zone.innerHTML,/MRU/);
  }
});
test('Une lecture tardive du même mois ou du mois précédent ne remplace pas le solde actuel',async()=>{
  let answer;
  const s=app({annexesPaie350:()=>new Promise(r=>answer=r)});
  const wait=s.actualiserSolde355();
  s.annexesPaie350=async()=>({expenses,etat});
  await s.actualiserSolde355();
  const before=s.zone.innerHTML;
  answer({expenses,etat:{mois,lignes:[]}});await wait;
  assert.equal(s.zone.innerHTML,before);
  s.cpId337=()=>mois;
  const next=s.actualiserSolde355();s.cpId337=()=>'2027-01-01';
  s.zone.innerHTML='Janvier';await next;assert.equal(s.zone.innerHTML,'Janvier');
});
