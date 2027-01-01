'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');

const lire=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const act={};
const vue=vm.runInNewContext([
  lire('home362.js').split('function rangPaie362')[0],lire('suivi362.js'),'vueSuivi362'
].join('\n'),{
  ACT:act,pBloc:x=>x.bloc,pGrp:x=>x.groupe,expContact346:()=>({tel:''})
});
const salaire=opts=>vue.ligne({cle:'A1',bloc:'nett',groupe:'Équipe 1',net:100,...opts},true,()=>''),depense=opts=>vue.ligne({code:'D1',montant:250,...opts},false);
const filtres=(rows,s)=>Array.from(vue.equipes(rows,s));

test('Suivi · salaires dus, déjà payés, congés et empêchements',()=>{
  assert.equal(act.suivi362,vue.ouvrir);
  const ok=salaire({realise:100}),attente=salaire({}),bloc=salaire({motif:'Erreur de numéro'});
  const conge=salaire({net:0,automatique:'Congé · Salaire déjà versé'});
  assert.equal(ok.statut,'paye');
  assert.equal(attente.statut,'attente');
  assert.equal(bloc.statut,'bloque');
  assert.equal(conge.statut,'nul');
  assert.equal(conge.detail,'Congé · Salaire déjà versé');
  const rows=[ok,attente,bloc,conge,salaire({net:-50})];
  assert.deepEqual(rows.filter(r=>vue.match(r,'du')),[attente,bloc]);
  assert.deepEqual(rows.filter(r=>vue.match(r,'paye')),[ok]);
  assert.deepEqual({...vue.synthese(rows)},{nb:3,paye:1,partiel:0,conflit:0,prevu:30000,realise:10000,reste:20000,taux:33.3});
});
test('Suivi · les équipes suivent le service et ne mélangent pas les encadrements',()=>{
  const rows=[...['Équipe 4','Équipe 2','Équipe 3','Équipe 1','Chauffeurs','Superviseurs nettoyage'].map(groupe=>salaire({groupe})),
    ...['Manutention 1','M2','Manutention 3','Manutention (rotatif)'].map(groupe=>salaire({bloc:'manut',groupe})),
    salaire({bloc:'ops'}),salaire({bloc:'dir'}),
    salaire({bloc:'asecna',groupe:'ASECNA - Manutention'}),salaire({bloc:'asecna',groupe:'ASECNA - Nettoyage'})];
  assert.deepEqual(filtres(rows,'Nettoyage'),['N1','N2','N3','N4']);
  assert.deepEqual(filtres(rows,'Manutention'),['M1','M2','M3']);
  assert.deepEqual(filtres(rows,'ASECNA'),['ASECNA Manutention','ASECNA Nettoyage']);
  assert.deepEqual(filtres(rows,'Sites ville'),['Direction et administration']);
  assert.ok(filtres(rows,'').includes('Encadrement manutention'));
});
test('Suivi · dépenses partielles, soldées et factures protégées',()=>{
  const partiel=depense({realise:200.35}),ok=depense({realise:250,statut:'payee'});
  assert.equal(partiel.statut,'partiel');
  assert.equal(partiel.reste,4965);
  assert.equal(ok.reste,0);
  assert.equal(ok.verrou,true);
  assert.equal(depense({statut:'annulee'}).verrou,true);
  const total=vue.synthese([partiel,ok,salaire({realise:100})]);
  assert.equal(total.nb,3);
  assert.equal(total.paye,2);
  assert.equal(total.partiel,1);
  assert.equal(total.realise+total.reste,total.prevu);
  assert.equal(vue.synthese([depense({realise:249.99})]).taux,99.9);
  assert.equal(vue.synthese([ok]).taux,100);
  assert.equal(vue.synthese([]).taux,0);
});
test('Suivi · montants incohérents isolés sans perdre la valeur enregistrée',()=>{
  const rows=[salaire({realise:99}),salaire({net:0,realise:125}),depense({realise:300}),depense({realise:200,conflit:true})];
  assert.ok(rows.every(r=>r.statut==='conflit'&&r.enregistre>0&&r.realise===0));
  assert.deepEqual({...vue.synthese(rows)},{nb:3,paye:0,partiel:0,conflit:4,prevu:60000,realise:0,reste:60000,taux:0});
  assert.throws(()=>salaire({cle:''}),/Identifiant/);
  assert.throws(()=>depense({montant:'incorrect'}),/Montant/);
});
test('Suivi · saisie sûre en MRU limitée à deux décimales et au prévu',()=>{
  for(const n of ['4 321,50','4\u00a0321,50','4\u202f321,50','4321.5'])assert.equal(vue.montant(n,432150),432150);
  assert.equal(vue.montant('0',0),0);
  for(const n of ['','abc','12 34','1.2.3','20,430','-1','100.01','1e2','Infinity','0xFF'])assert.equal(vue.montant(n,10000),null);
});
test('Suivi · l’observation de la grille reste visible en complément du congé et du motif',()=>{
  const r=vue.ligne({cle:'A1',nom:'Test',net:1500,automatique:'Congé',motif:'En attente',observation:'Congé · En attente',observationGrille:'Ajustement confirmé'},true,()=>'');
  assert.equal(r.detail,'Ajustement confirmé · Congé');
  assert.equal(r.motif,'En attente');
  assert.match(r.recherche,/ajustement confirme/);
});
