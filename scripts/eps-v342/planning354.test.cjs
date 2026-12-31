'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const dist=fs.readFileSync('dist/eps-app-v266-3.js','utf8');
const src=dist.includes('function cgPoste354(')?dist:require('./planning354.cjs')(dist);
new vm.Script(src);
const logic=src.slice(src.indexOf('function cgXlsx('),src.indexOf('/* PDF des rapports Jotform'));
const AG=[
  ['11','Équipe 1','Agent de nettoyage','Encadrement Nettoyage'],
  ['12','Équipe 4','Superviseur Nettoyage','Encadrement Nettoyage'],
  ['13','Manutention 3','Agent de manutention','Manutention'],
  ['14','Manutention 2','Chef d’équipe Fret','Encadrement Manutention'],
  ['15','Équipe 3','Agent de soutien au superviseur','Nettoyage'],
  ['16','Équipe 3','Agent de nettoyage','Nettoyage'],
  ['17','ASECNA','Chef d’équipe','Nettoyage'],
  ['18','Équipe 1','Chef d’équipe','Nettoyage']
].map(([matricule,equipe,fonction,service])=>({matricule,nom:'Test '+matricule,equipe,fonction,service,actif:matricule!=='18',site:matricule==='17'?'asecna':null}));
const leave={date_debut:'2027-01-01',date_fin:'2027-01-31',statut:'valide',type:'annuel'};
const rows=AG.map(({matricule})=>({...leave,matricule}));
Object.assign(rows[0],{nom_libre:'Ancien nom',fonction_libelle:'Chef d’équipe',section:'manutention'});
Object.assign(rows[2],{fonction_libelle:'Agent suppléant'});
Object.assign(rows[5],{statut:'en_attente'});
rows.push({...leave,matricule:null,nom_libre:'Sans matricule',section:'nettoyage',fonction_libelle:'Superviseur'});
rows.push({...leave,matricule:null,nom_libre:'À retirer',statut:'planifie',section:'nettoyage'});
function page(data=rows){
  const ctx={AG,ME:{role:'direction'},MOIS:['Janvier'],ACT:{},window:{},document:{addEventListener(){}},
    N:s=>String(s).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase(),E:String,fd:String,
    ymd:d=>d.toISOString().slice(0,10),head:(a,b,c)=>a+b+c,svcRole:()=>null,
    sb:{from:()=>({select(){return this},lte(){return this},gte(){return this},neq(){return this},order:async()=>({data})})}};
  vm.runInNewContext(logic+'\n CGM={a:2027,m:1};',ctx);
  return ctx;
}
test('Le poste et l’équipe RH priment sur les intitulés importés',()=>{
  const ctx=page(),plan=ctx.cgPlan(rows,2027,1);
  const list=arr=>Array.from(arr,x=>[x.mat,x.eq,x.enc]);
  assert.deepEqual(list(plan.man),[['14','M2',true],['13','M3',false]]);
  assert.deepEqual(list(plan.net),[['12','N4',true],['11','N1',false],['15','N3',false]]);
  assert.equal(plan.net[1].fonc,'Agent de nettoyage');
  assert.equal(ctx.cgPlan([{...rows[0],statut:'annule'}],2027,1).net.length,0);
});
test('La liste des congés utilise exactement le même classement que le planning',async()=>{
  const html=await page().presConges();
  const enc=html.split(' Encadrement</h2>')[1].split('<h2>')[0];
  assert.match(enc,/Test 12/);assert.match(enc,/Test 14/);
  assert.doesNotMatch(enc,/Sans matricule|À retirer|Test 1[13568]/);
  assert.match(html,/Rattachement à vérifier/);
  assert.match(html,/Congés en attente de confirmation · 2/);
  assert.doesNotMatch(html,/Ancien nom/);
});

function table(){
  const cells=new Map(),rows=new Map();
  const get=(m,k,f)=>{if (!m.has(k))m.set(k,f());return m.get(k)};
  const ws={getCell:(r,c)=>get(cells,r+':'+c,()=>({})),mergeCells(){},getColumn(){return {}},
    getRow:r=>get(rows,r,()=>({getCell:c=>ws.getCell(r,c)}))};
  return {ExcelJS:{Workbook:class {addWorksheet(){return ws}}},cells,ws};
}
test('Le classeur écrit les bons noms face aux libellés, sans lignes fictives',()=>{
  const ctx=page(),{ExcelJS,ws,cells}=table();
  ctx.cgXlsx(ExcelJS,ctx.cgPlan(rows,2027,1));
  assert.equal(ws.getCell(5,1).value,'Encadrement');
  assert.equal(ws.getCell(5,3).value,'Test 14');
  assert.equal(ws.getCell(6,1).value,'Agents');
  assert.equal(ws.getCell(6,3).value,'Test 13');
  assert.equal(ws.getCell(7,8).value,62);
  assert.equal(ws.getCell(11,1).value,'Encadrement');
  assert.equal(ws.getCell(11,3).value,'Test 12');
  assert.equal(ws.getCell(12,1).value,'Agents');
  assert.equal(ws.getCell(12,3).value,'Test 11');
  assert.equal(ws.getCell(14,8).value,93);
  assert.equal([...cells.values()].some(x=>x.value==='À retirer'),false);
  const empty=table();ctx.cgXlsx(empty.ExcelJS,ctx.cgPlan([rows[0]],2027,1));
  assert.equal([...empty.cells.values()].some(x=>x.value==='Encadrement'),false);
});
test('Le métier absent est déduit de l’équipe RH certaine, jamais du libellé importé',async()=>{
  const data=['31','32','33'].map(matricule=>({...leave,matricule,nom_libre:'Nom importé',fonction_libelle:'Superviseur'}));
  const ctx=page(data);
  ctx.AG=data.map(({matricule},i)=>({matricule,nom:'Test '+matricule,actif:true,
    equipe:['Équipe 4','Manutention 1','Équipe 2'][i],service:i===2?'Encadrement Nettoyage':'',fonction:null}));
  const plan=ctx.cgPlan(data,2027,1);
  assert.equal(plan.net.find(x=>x.mat==='31').fonc,'Agent de nettoyage');
  assert.equal(plan.man[0].fonc,'Agent de manutention');
  assert.equal(plan.man[0].enc,false);
  assert.equal(plan.net[0].mat,'33');assert.equal(plan.net[0].enc,true);
  assert.equal(plan.net[0].fonc,'Fonction à préciser');
  const html=await ctx.presConges();
  assert.match(html,/Agent de nettoyage/);assert.match(html,/Agent de manutention/);
  assert.doesNotMatch(html,/Superviseur/);
});
