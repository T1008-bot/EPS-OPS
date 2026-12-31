'use strict';
// Les cellules de l’export sont contrôlées sans charger ExcelJS ni ouvrir de session.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=n=>fs.readFileSync(path.join(__dirname,n+'.js'),'utf8');
const create=new Function('cpAlerts349','pdfDocumentA4',source('expenses342')+'\n'+source('classeurs341').replace('/* DÉTAIL PAR SERVICE */',()=>source('services342')+'\n'+source('pdf343'))+'\nreturn createPaie341;');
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
const leave='Congés',plus='Compléments',minus='Retenues',syn='Récapitulatif';
test('Le brut avancé et la neutralisation du mois de congé sont inclus une seule fois',async()=>{
  const a={...row,net:10500,conge349:{ajout:5500,libelle:'Janvier +5 500 MRU'}};
  const b={...row,matricule:'02',cle:'0002',net:0,conge349:{deduction:5000,libelle:'Décembre -5 000 MRU'}};
  const c=await exportCells([a,b]);
  assert.equal(c(9,5,leave),5500);
  assert.equal(c(10,6,leave),5000);
  assert.equal(c(9,9,plus).result,5500);
  assert.match(c(9,9,plus).formula,/'Congés'!\$E/);
  assert.equal(c(10,6).result,5500);
  assert.equal(c(11,4).result,0);
  assert.match(c(11,4).formula,/'Congés'!\$J/);
  assert.equal(c(10,7).result,10500);
  assert.equal(c(11,7).result,0);
  assert.equal(c(12,7).result,10500);
  assert.equal(c(10,7,syn).result,10500);
  assert.equal(c(10,6,syn).result,5500);
  assert.match(c(9,12,leave),/Janvier/);
  assert.equal(c(10,3),'Agent');
  assert.equal(c(10,8),row.observation);
  assert.equal(c(10,9),row.tel);
  assert.equal(c(10,10),row.cle);
});
test('Le cumul annuel affiche les montants et les alertes, la paie ordinaire ne change pas',async()=>{
  const c=await exportCells([{...row,conge349:{ajout:5000,deduction:5000,alerte:'À vérifier'}}],{...monthly,annual:true});
  assert.equal(c(10,7).result,5000);
  assert.equal(c(9,6,leave),5000);
  assert.equal(c(9,5,leave),5000);
  assert.match(c(9,12,leave),/À vérifier/);
  assert.equal(c(13,1,syn),undefined);
  const ordinary=await exportCells([row]);
  assert.equal(ordinary(10,26),undefined);
  assert.equal(ordinary(10,4),5000);
  assert.equal(ordinary(10,7).formula,'ROUND(D10-E10+F10,2)');
  assert.equal(ordinary(10,3),'Agent');
});
test('Le congé sans ligne est détaillé dans l’annexe, exclu du net et des notes du récapitulatif',async()=>{
  const alerts=new WeakMap(),rows=[row];
  alerts.set(rows,['Agent sans matricule · vérifier janvier']);
  const c=await exportCells(rows,monthly,values=>alerts.get(values)||[]);
  assert.equal(c(13,1,syn),undefined);
  assert.match(c(12,1,leave),/CONGÉS HORS PAIE/);
  assert.equal(c(13,1,leave),alerts.get(rows)[0]);
  assert.equal(c(10,7,syn).result,5000);
  assert.equal(c(10,8),row.observation);
});
test('Le salaire ordinaire supporte seul les retenues, le congé reste au brut',async()=>{
  const c=await exportCells([
    {...row,salaire_base:4900,nj:10,jours_retenus:10,retenue_absences:1633,net:8167,conge349:{ajout:4900}},
    {...row,cle:'0002',matricule:'02',salaire_base:4900,nj:1,jours_retenus:1,retenue_absences:163,net:9637,conge349:{ajout:4900}},
    {...row,cle:'0003',matricule:'03',salaire_base:4900,montant_renforts:500,net:10300,conge349:{ajout:4900}}
  ]);
  for(const [i,net] of [[10,8167],[11,9637],[12,10300]]){
    assert.equal(c(i-1,5,leave),4900);
    assert.equal(c(i,7).result,net);
    assert.equal(c(i,7).formula,'ROUND(D'+i+'-E'+i+'+F'+i+',2)');
    assert.match(c(i,5).formula,/'Retenues'!\$K/);
    assert.match(c(i,6).formula,/'Compléments'!\$J/);
  }
  assert.equal(c(5,3,syn).result,1796);
  assert.equal(c(10,7,syn).result,28104);
  assert.equal(c(12,5,leave).result,14700);
  assert.equal(c(10,6,syn).result,15200);
});
test('Le même dossier d’heures change de rubrique sans être compté deux fois',async()=>{
  for(const statut of ['propose','valide']){
    const hs=statut==='valide'?5200:0;
    const heures354=[{matricule:row.cle,statut,montant:5200,motif:'14 interventions · 102 h\n23/12 de 16 h à 00 h'}];
    const c=await exportCells([{...row,prime:hs+200,retenue:1000,net:4200+hs}],{...monthly,heures354});
    assert.equal(c(9,6,plus),200);
    assert.equal(c(9,7,plus),hs);
    assert.equal(c(9,8,plus),'102 h');
    assert.equal(c(9,11,plus),5200-hs);
    assert.match(c(9,12,plus),/23\/12/);
    assert.equal(c(9,8,minus),1000);
    assert.equal(c(10,6).result,200+hs);
    assert.equal(c(10,7,syn).result,4200+hs);
  }
});

const leaveRows=[
  {...row,salaire_base:4900,nj:2,retenue_absences:326,net:0,
    conge349:{deduction:4900,a_regulariser:326,alerte:'Retenues à régulariser · 326 MRU.'}},
  {...row,cle:'0002',matricule:'02',salaire_base:5400,map:1,retenue_absences:180,retenue:100,autres_retenues:20,
    prime:240,montant_renforts:500,net:740,conge349:{deduction:4900,a_regulariser:300,hausse_exclue:500}},
  {...row,cle:'0003',matricule:'03',retenue:100,net:4900},
];
const baseBasse={...row,cle:'0004',matricule:'04',salaire_base:4500,net:0,conge349:{deduction:4900,ecart_base:400}};
test('Les montants à régulariser et la hausse sont neutralisés, y compris en cumul annuel',async()=>{
  for(const annual of [false,true]){
    const c=await exportCells(leaveRows,{...monthly,annual});
    assert.equal(c(9,7,minus),326);
    assert.equal(c(9,10,minus),326);
    assert.equal(c(9,11,minus).result,0);
    assert.equal(c(10,7).result,0);
    assert.equal(c(9,12,leave).match(/326 MRU/g).length,1);
    assert.equal(c(10,10,minus),300);
    assert.equal(c(10,7,leave),500);
    assert.equal(c(11,7).result,740);
    assert.equal(c(12,7).result,4900);
    assert.equal(c(11,9,leave).result,626);
    assert.equal(c(11,7,leave).result,500);
    assert.equal(c(5,3).result,100);
    assert.equal(c(5,3,syn).result,100);
    assert.equal(c(10,7,syn).result,5640);
    assert.equal(c(12,10,minus).result,626);
    assert.equal(c(12,11,minus).result,100);
    assert.equal(c(10,11,minus).formula,'ROUND(SUM(G10:I10)-J10,2)');
  }
});
test('Hausse seule ou retenue seule, sans référence à une ligne absente',async()=>{
  const c=await exportCells([leaveRows[0]]);
  assert.equal(c(9,7,leave),0);
  assert.equal(c(9,9,leave),326);
  assert.equal(c(10,5).result,0);
  const d=await exportCells([{...row,net:0,conge349:{deduction:4500,hausse_exclue:500}}]);
  assert.equal(d(9,7,leave),500);
  assert.equal(d(9,9,leave),0);
  assert.equal(d(9,10,leave).result,0);
  assert.equal(d(10,7,syn).result,0);
});
test('Le brut du mois précédent neutralise la hausse et la baisse, sans remboursement ni versement',async()=>{
  const c=await exportCells([baseBasse]);
  assert.equal(c(9,4,leave),4500);
  assert.equal(c(9,6,leave),4900);
  assert.equal(c(9,8,leave),400);
  assert.equal(c(10,7).result,0);
  assert.equal(c(9,10,leave).formula,'ROUND(D9-F9-G9+H9,2)');
  assert.match(c(9,12,leave),/sans mouvement de fonds/);
  const hausse={...row,salaire_base:5400,net:0,conge349:{deduction:4900,hausse_exclue:500}};
  for(const annual of [false,true]){
    const d=await exportCells([hausse,baseBasse],{...monthly,annual});
    assert.equal(d(10,7).result,0);
    assert.equal(d(11,7).result,0);
    assert.equal(d(10,7,syn).result,0);
    assert.equal(d(11,7,leave).result,500);
    assert.equal(d(11,8,leave).result,400);
    assert.equal(d(5,3,syn).result,0);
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
  const [summary,detail,deductions,additions,conges]=pages;
  assert.ok(summary.includes('5 640'));
  assert.ok(deductions.includes('626'));
  assert.ok(conges.includes('626'));
  assert.ok(conges.includes('500'));
  assert.ok(conges.includes('400'));
  assert.ok(conges.some(t=>t.includes('brut du mois précédent')));
  assert.ok(conges.some(t=>t.includes('Écart de base · 400 MRU')));
  assert.ok(detail.includes('740'));
  assert.ok(additions.includes('740'));
  assert.ok(conges.some(t=>t.includes('Retenues à régulariser · 326 MRU.')));
  assert.ok(conges.some(x=>x.includes('Hausse exclue du congé · 500 MRU')));
});

test('Compléments · les forfaits des chauffeurs rejoignent les renforts sans doubler le net',async()=>{
  const chauffeur={...row,groupe:'Chauffeurs',prime:2000,shifts_renfort:1,montant_renforts:150,net:7150};
  const heures354=[{matricule:row.cle,statut:'valide',montant:800,motif:'Transport des agents en renfort · 8 × 100 MRU'}];
  const c=await exportCells([chauffeur],{...monthly,heures354});
  const col=n=>c(9,n,'Compléments');
  assert.deepEqual([col(4),col(5),col(6),col(7),col(10).result,col(14)],[9,950,1200,0,2150,800]);
  assert.equal(c(10,7).result,7150);
});
