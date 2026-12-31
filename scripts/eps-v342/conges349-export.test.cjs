'use strict';
// Les cellules de l’export sont contrôlées sans charger ExcelJS ni ouvrir de session.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=n=>fs.readFileSync(path.join(__dirname,n+'.js'),'utf8');
const create=new Function('cpAlerts349','pdfDocumentA4',source('classeurs341').replace('/* DÉTAIL PAR SERVICE */',()=>source('services342')+'\n'+source('pdf343'))+'\nreturn createPaie341;');
const monthly={annual:false,month:'Décembre',period:{a:2026,m:12},scope:'Test'};
const helpers={sectionOf:()=> 'nett',sectionList:[['nett']],groupOf:r=>r.groupe,statusOf:()=>''};
const row={nom:'Essai',salaire_base:5000,periode_debut:'2026-11-26',periode_fin:'2026-12-25',
  observation:'Note RH',tel:'00 22 33 44',groupe:'Équipe 1',fonction:'Agent',matricule:'01',cle:'0001',net:5000};

async function exportCells(rows,params=monthly,alerts){
  const factory=create(alerts);
  const sheets=new Map();
  class Workbook{
    constructor(){
      this.calcProperties={};
      this.xlsx={writeBuffer:async()=>[80,75,3,4]};
    }
    addWorksheet(name,options){
      const cells=new Map();
      const sh={...options,mergeCells(){},getColumn(){return {}},
        getRow(r){return {getCell:c=>sh.getCell(r,c)}},
        getCell(r,c){
          const key=c?r+','+c:String(r);
          if(!cells.has(key))cells.set(key,{});
          return cells.get(key);
        }};
      sheets.set(name,sh);
      return sh;
    }
    eachSheet(fn){sheets.forEach(fn)}
  }
  await factory({Workbook},rows,params,helpers).build();
  return (r,c,sheet='Nettoyage AINO')=>sheets.get(sheet).getCell(r,c).value;
}
test('Le décalage de salaire est inclus une fois et les champs réimportés sont inchangés',async()=>{
  const a={...row,net:10500,conge349:{ajout:5500,libelle:'Janvier +5 500 MRU'}};
  const b={...row,matricule:'02',cle:'0002',net:0,conge349:{deduction:5000,libelle:'Décembre -5 000 MRU'}};
  const c=await exportCells([a,b]);
  assert.equal(c(10,26),5500);
  assert.equal(c(11,27),5000);
  assert.equal(c(10,11).result,10500);
  assert.equal(c(11,11).result,0);
  assert.match(c(10,11).formula,/\+Z10-AA10/);
  assert.equal(c(12,11).result,10500);
  assert.equal(c(10,11,'Synthèse').result,10500);
  assert.equal(c(14,11,'Synthèse').result,5500);
  assert.equal(c(15,11,'Synthèse').result,5000);
  assert.match(c(10,3),/Janvier/);
  assert.equal(c(10,12),row.observation);
  assert.equal(c(10,13),row.tel);
  assert.equal(c(10,25),row.cle);
});
test('Le cumul annuel distingue les montants, les alertes restent visibles et la paie ordinaire ne change pas',async()=>{
  const c=await exportCells([{...row,conge349:{ajout:5000,deduction:5000,alerte:'À vérifier'}}],{...monthly,annual:true});
  assert.equal(c(10,11).result,5000);
  assert.match(c(10,3),/À vérifier/);
  assert.match(c(16,1,'Synthèse'),/1 ligne signalée/);
  const ordinary=await exportCells([row]);
  assert.equal(ordinary(10,26),undefined);
  assert.doesNotMatch(ordinary(10,11).formula,/\+Z10/);
  assert.equal(ordinary(10,3),'Agent');
});

test('Un congé sans ligne reste visible dans la zone d’impression, sans gonfler le net',async()=>{
  const alerts=new WeakMap(),rows=[row];
  alerts.set(rows,['Agent sans matricule · vérifier janvier']);
  const c=await exportCells(rows,monthly,values=>alerts.get(values)||[]);
  assert.match(c(13,1,'Synthèse'),/CONGÉS À VÉRIFIER/);
  assert.equal(c(14,1,'Synthèse'),alerts.get(rows)[0]);
  assert.equal(c(10,11,'Synthèse').result,5000);
  assert.equal(c(10,12),row.observation);
});

test('Le salaire ordinaire supporte seul les retenues, le congé reste au brut',async()=>{
  const c=await exportCells([
    {...row,salaire_base:4900,nj:10,jours_retenus:10,retenue_absences:1633,net:8167,conge349:{ajout:4900}},
    {...row,cle:'0002',matricule:'02',salaire_base:4900,nj:1,jours_retenus:1,retenue_absences:163,net:9637,conge349:{ajout:4900}},
    {...row,cle:'0003',matricule:'03',salaire_base:4900,montant_renforts:500,net:10300,conge349:{ajout:4900}}
  ]);
  for(const [i,net] of [[10,8167],[11,9637],[12,10300]]){
    assert.equal(c(i,26),4900);
    assert.equal(c(i,11).result,net);
    assert.match(c(i,11).formula,new RegExp('\\+Z'+i+'-AA'+i));
    assert.doesNotMatch(c(i,11).formula,/AB|AC/);
  }
  assert.equal(c(5,7,'Synthèse').result,1796);
  assert.equal(c(10,11,'Synthèse').result,28104);
  assert.equal(c(14,11,'Synthèse').result,14700);
  assert.match(c(14,1,'Synthèse'),/brut du mois précédent/);
});

const leaveRows=[
  {...row,salaire_base:4900,nj:2,retenue_absences:326,net:0,
    conge349:{deduction:4900,a_regulariser:326,alerte:'Retenues à régulariser · 326 MRU.'}},
  {...row,cle:'0002',matricule:'02',salaire_base:5400,map:1,retenue_absences:180,retenue:100,autres_retenues:20,
    prime:240,montant_renforts:500,net:740,conge349:{deduction:4900,a_regulariser:300,hausse_exclue:500}},
  {...row,cle:'0003',matricule:'03',retenue:100,net:4900},
];

test('Réintégration des retenues à régulariser et neutralisation de la hausse, y compris au cumul annuel',async()=>{
  for(const annual of [false,true]){
    const c=await exportCells(leaveRows,{...monthly,annual});
    assert.equal(c(10,8),326);
    assert.equal(c(10,28),326);
    assert.equal(c(10,11).result,0);
    assert.equal(c(10,3).match(/326 MRU/g).length,1);
    assert.equal(c(11,28),300);
    assert.equal(c(11,29),500);
    assert.match(c(11,11).formula,/\+Z11-AA11\+AB11-AC11/);
    assert.equal(c(11,11).result,740);
    assert.equal(c(12,11).result,4900);
    assert.equal(c(13,28).result,626);
    assert.equal(c(13,29).result,500);
    assert.equal(c(5,7).result,100);
    assert.match(c(5,7).formula,/-AB13/);
    assert.equal(c(5,7,'Synthèse').result,100);
    assert.match(c(5,7,'Synthèse').formula,/-SUM\('Nettoyage AINO'!AB13\)/);
    assert.equal(c(10,11,'Synthèse').result,5640);
    assert.equal(c(16,11,'Synthèse').result,626);
    assert.equal(c(17,11,'Synthèse').result,500);
    assert.match(c(16,1,'Synthèse'),/Retenues à régulariser/);
    assert.match(c(17,1,'Synthèse'),/Hausses exclues/);
  }
});
test('Hausse seule ou retenue seule, aucune référence à une colonne absente',async()=>{
  const c=await exportCells([leaveRows[0]]);
  assert.match(c(10,11).formula,/\+AB10/);
  assert.doesNotMatch(c(10,11).formula,/AC/);
  const d=await exportCells([{...row,net:0,conge349:{deduction:4500,hausse_exclue:500}}]);
  assert.match(d(10,11).formula,/-AC10/);
  assert.doesNotMatch(d(10,11).formula,/AB/);
  assert.equal(d(10,29),500);
  assert.equal(d(16,11,'Synthèse').result,500);
});
const baseBasse={...row,cle:'0004',matricule:'04',salaire_base:4500,net:0,conge349:{deduction:4900,ecart_base:400}};
test('Le brut du mois précédent neutralise la hausse et la baisse, sans remboursement ni versement',async()=>{
  const c=await exportCells([baseBasse]);
  assert.equal(c(10,4),4500);
  assert.equal(c(10,27),4900);
  assert.equal(c(10,30),400);
  assert.equal(c(10,11).result,0);
  assert.match(c(10,11).formula,/\+Z10-AA10\+AD10/);
  assert.doesNotMatch(c(10,11).formula,/AB|AC/);
  assert.equal(c(16,11,'Synthèse').result,400);
  assert.match(c(16,1,'Synthèse'),/aucun montant à verser ni à récupérer/);
  const hausse={...row,salaire_base:5400,net:0,conge349:{deduction:4900,hausse_exclue:500}};
  for(const annual of [false,true]){
    const d=await exportCells([hausse,baseBasse],{...monthly,annual});
    assert.equal(d(10,11).result,0);
    assert.equal(d(11,11).result,0);
    assert.equal(d(10,11,'Synthèse').result,0);
    assert.match(d(10,11).formula,/-AC10\+AD10/);
    assert.equal(d(16,11,'Synthèse').result,500);
    assert.equal(d(17,11,'Synthèse').result,400);
    assert.equal(d(5,7,'Synthèse').result,0);
  }
});
test('Le PDF reprend le même décompte et les écarts par agent',async()=>{
  const pages=[[]];
  let current=pages[0];
  const doc={
    internal:{pageSize:{getWidth:()=>297,getHeight:()=>210}},setProperties(){},
    addPage(){pages.push(current=[])},setPage(i){current=pages[i-1]},
    text(v){current.push(v)},splitTextToSize:v=>[v],getTextWidth:v=>v.length,output:()=>[]
  };
  for(const op of ['setFont','setFontSize','setTextColor','setFillColor','rect','setDrawColor','setLineWidth','line'])doc[op]=()=>doc;
  await create(undefined,()=>doc)(null,[...leaveRows,baseBasse],monthly,helpers).pdf();
  const [summary,detail]=pages;
  assert.ok(summary.includes('5 640'));
  assert.ok(summary.includes('626'));
  assert.ok(summary.includes('500'));
  assert.ok(summary.includes('400'));
  assert.ok(summary.some(t=>t.includes('brut du mois précédent')));
  assert.ok(detail.some(t=>t.includes('Écart de base · 400 MRU')));
  assert.ok(detail.includes('740'));
  assert.ok(detail.includes('Retenues à régulariser · 326 MRU.'));
  assert.ok(detail.some(x=>x.includes('Hausse exclue du congé · 500 MRU')));
});
