'use strict';
// Les cellules de l’export sont contrôlées sans charger ExcelJS ni ouvrir de session.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=n=>fs.readFileSync(path.join(__dirname,n+'.js'),'utf8');
const create=new Function('cpAlerts349',source('classeurs341').replace('/* DÉTAIL PAR SERVICE */',()=>source('services342')+'\n'+source('pdf343'))+'\nreturn createPaie341;');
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
