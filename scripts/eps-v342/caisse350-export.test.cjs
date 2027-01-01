'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=name=>fs.readFileSync(path.join(__dirname,name+'.js'),'utf8');
const create=new Function('pdfDocumentA4',source('expenses342')+'\n'+source('classeurs341').replace(
  '/* DÉTAIL PAR SERVICE */',()=>source('services342')+'\n'+source('pdf343'))+'\nreturn createPaie341;');
const title='Alimentation de caisse';
const monthly={annual:false,month:'Décembre',period:{a:2026,m:12},scope:'Test'};
const helpers={sectionOf:()=> 'nett',sectionList:[['nett']],groupOf:r=>r.groupe,statusOf:()=>''};
const agent={nom:'Test',salaire_base:5000,periode_debut:'2026-11-26',periode_fin:'2026-12-25',
  groupe:'Équipe 1',fonction:'Agent',matricule:'01',cle:'0001',net:5000};
const expenses={mois:'2026-12-01',titre:'Salaire manutention (particulier)',revision:2,provision:120,
  lignes:[{rubrique:'bagagiste',code:'essai',libelle:'Recharge',montant:75}]};
const caisse=[
  {date:'2026-11-27',par:'Antoine & Co',mode:'cheque',montant:102.35},
  {date:'2026-12-01',par:'=123 + 10',mode:'virement',montant:'1056.09'},
  {date:'2026-12-24',par:'Ali <Z>',mode:'cash',montant:370},
  {date:'2026-12-26',par:'Diane',mode:'autre',precision_mode:'Dépôt mobile',montant:0.05}
];

// Capturer les valeurs et les formules sans dépendance externe.
function exportTest(params){
  const sheets=new Map(),pages=[[]];
  class Workbook{
    constructor(){
      this.calcProperties={};
      this.xlsx={writeBuffer:async()=>[80,75,3,4]};
    }
    addWorksheet(name,options){
      const cells=new Map();
      const sh={...options,cells,mergeCells(){},getColumn(){return {}},
        getRow:r=>({getCell:c=>sh.getCell(r,c),addPageBreak(){}}),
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
  let current=pages[0];
  const doc={
    internal:{pageSize:{getWidth:()=>297,getHeight:()=>210}},setProperties(){},
    addPage(){pages.push(current=[])},setPage(i){current=pages[i-1]},
    text(v){current.push(v)},splitTextToSize:t=>[t],getTextWidth:v=>v.length,output:()=>[]
  };
  for(const op of ['setFont','setFontSize','setTextColor','setFillColor','rect','setDrawColor','setLineWidth','line'])doc[op]=()=>doc;
  const exp=create(()=>doc)({Workbook},[agent],{...monthly,...params},helpers);
  return {exp,sheets,pages,cell:(r,c,name=title)=>sheets.get(name).getCell(r,c).value};
}

test('Les quatre modes sont détaillés en Excel, avec un seul total dans le récapitulatif et le solde en dernière ligne',async()=>{
  const {exp,sheets,cell}=exportTest({expenses,caisse});
  await exp.build();
  assert.deepEqual([...sheets.keys()],['Récapitulatif','Nettoyage AINO','Retenues','Compléments','Congés','Dépenses particulières',title]);
  assert.equal(cell(5,2).toISOString(),'2026-11-27T00:00:00.000Z');
  assert.deepEqual(caisse.map((r,i)=>cell(5+i,3)),caisse.map(r=>r.par));
  assert.deepEqual(caisse.map((r,i)=>cell(5+i,4)),['Chèque','Virement','Cash','Autre · Dépôt mobile']);
  assert.equal(cell(6,5),1056.09);
  assert.deepEqual(cell(9,5),{formula:'ROUND(SUM(E5:E8),2)',result:1528.49});
  const syn=sheets.get('Récapitulatif');
  const overview=(r,c=1)=>cell(r,c,'Récapitulatif');
  assert.equal(overview(10),'TOTAL DES SALAIRES NETS');
  assert.equal(overview(10,7).result,5000);
  for(const i of [11,14,18])for(let c=1;c<=8;c++)assert.equal(overview(i,c),undefined);
  assert.equal(overview(12),'Dépenses particulières');
  assert.equal(overview(12,7).result,75);
  assert.match(overview(13),/^Prévisions heures supplémentaires · Manutention · janvier 2027$/);
  assert.equal(overview(13,7),120);
  assert.equal(overview(13,9),'PROVISION342');
  assert.equal(overview(15),'TOTAL GLOBAL DES DÉPENSES');
  assert.deepEqual(overview(15,7),{formula:'ROUND(G10+G12+G13,2)',result:5195});
  assert.equal(overview(16),'ALIMENTATION DE CAISSE');
  assert.equal([...syn.cells.values()].filter(c=>c.value==='ALIMENTATION DE CAISSE').length,1);
  assert.deepEqual(overview(16,7),{formula:"'Alimentation de caisse'!E9",result:1528.49});
  assert.equal(overview(17),'Solde');
  assert.ok(![...syn.cells.values()].some(c=>/à renseigner|Net estimé =|Congés à vérifier|Les propositions/.test(String(c.value))));
  assert.deepEqual(overview(17,7),{formula:'ROUND(G16-G15,2)',result:-3666.51});
  assert.equal(overview(17,2).result,'Reste à financer');
  assert.equal(syn.pageSetup.printArea,'A$1:H$17');
  assert.equal(sheets.get(title).pageSetup.printArea,'A$1:E$9');
});

test('La même somme est imprimée dans le récapitulatif et sur la page de caisse du PDF',async()=>{
  const {exp,pages}=exportTest({expenses,caisse});
  await exp.pdf();
  assert.equal(pages.length,4);
  assert.equal(pages[0].filter(t=>t===title.toUpperCase()).length,1);
  assert.equal(pages[0].filter(t=>t==='1 528,49').length,1);
  assert.equal(pages[0].filter(t=>t==='Solde · Reste à financer').length,1);
  assert.ok(pages[0].includes('-3 666,51'));
  assert.ok(pages[0].findIndex(t=>t.startsWith('Prévision'))<pages[0].indexOf('-3 666,51'));
  assert.ok(pages.at(-1).includes('Autre · Dépôt mobile'));
  assert.ok(pages.at(-1).includes('1 528,49'));
  assert.ok(!pages.at(-1).includes('Hors paie'));
});

test('Le solde mensuel se recalcule en centimes et conserve son signe dans les deux documents',async()=>{
  for(const [versement,net,libelle,montant] of [
    [0,-5195,'Reste à financer','-5 195'],
    [5195,0,'Équilibre','0'],
    [5220.40,25.40,'Excédent','+25,40']
  ]){
    const {exp,cell,pages}=exportTest({expenses,caisse:versement?[{...caisse[0],montant:versement}]:[]});
    await exp.build();await exp.pdf();
    assert.equal(cell(17,7,'Récapitulatif').result,net);
    assert.equal(cell(17,2,'Récapitulatif').result,libelle);
    assert.equal(cell(17,2,'Récapitulatif').formula,'IF(G17>0,"Excédent",IF(G17<0,"Reste à financer","Équilibre"))');
    assert.ok(pages[0].includes('Solde · '+libelle));
    assert.ok(pages[0].includes(montant));
  }
});
test('Le total des dépenses se calcule sans caisse, sans inventer ni alimentation ni solde',async()=>{
  const {exp,cell}=exportTest({expenses:{...expenses,provision:'120,08',lignes:[{...expenses.lignes[0],montant:'75,03'}]}});
  await exp.build();
  assert.deepEqual(cell(15,7,'Récapitulatif'),{formula:'ROUND(G10+G12+G13,2)',result:5195.11});
  assert.equal(cell(16,1,'Récapitulatif'),undefined);
  assert.equal(cell(17,1,'Récapitulatif'),undefined);
});

test('Une caisse ou des dépenses indisponibles empêchent de produire un solde partiel',async()=>{
  for(const params of [{expenses},{caisse},{expenses,caisse:null},{annual:true,caisse}]){
    const {exp,sheets,pages}=exportTest(params);
    await exp.build();await exp.pdf();
    assert.equal([...sheets.get('Récapitulatif').cells.values()].some(c=>c.value==='Solde'),false);
    assert.equal(pages.flat().some(t=>t.startsWith('Solde ·')),false);
  }
});

test('Un mois vide indique zéro, les exports sans caisse et le cumul annuel sont inchangés',async()=>{
  const {exp,cell}=exportTest({caisse:[]});
  await exp.build();
  assert.match(cell(5,1),/Aucun encaissement/);
  assert.equal(cell(6,5).result,0);
  assert.equal(cell(12,7,'Récapitulatif').result,0);
  for(const params of [{},{caisse:null},{annual:true,caisse}]){
    const e=exportTest(params);
    await e.exp.build();
    assert.equal(e.sheets.has(title),false);
  }
});
test('Une erreur de montant, de date ou de mode interrompt les deux exports au lieu de fausser le récapitulatif',async()=>{
  for(const patch of [{montant:0},{montant:-1},{date:'2026-11-31'},{mode:'autre'},{mode:'invalide'},{par:'  '}]){
    const {exp}=exportTest({caisse:[{...caisse[0],...patch}]});
    await assert.rejects(exp.build(),/Encaissement|montant/);
    await assert.rejects(exp.pdf(),/Encaissement|montant/);
  }
});

test('Suivi 362 · mêmes montants en Excel et PDF, facture réglée, paiement partiel, provision hors avancement',async()=>{
  const suivi362={salaires:{'0001':{realise:5000,observation:'Observation test'}},depenses:{essai:{realise:35}}};
  const lignes=[...expenses.lignes,
    {rubrique:'ville',code:'facture',statut:'payee',facture:'0001',libelle:'Facture',montant:100,note:'Essai · 00112233'},
    {rubrique:'autres',code:'budget',libelle:'Autres',montant:100.50,realise:20.80}];
  const {exp,pages,cell}=exportTest({expenses:{...expenses,lignes},scope:'Tous les sites',suivi362});
  await exp.build();await exp.pdf();
  const sal=(i,j)=>cell(i,j,'Nettoyage AINO'),dep=(i,j)=>cell(i,j,'Dépenses particulières'),syn=(i,j)=>cell(i,j,'Récapitulatif');
  assert.deepEqual([7,8,9,10,11].map(j=>sal(8,j)),['Net estimé','Réalisé','Observation','Téléphone','Clé']);
  assert.equal(sal(10,8),5000);
  assert.equal(sal(10,9),'Observation test');
  assert.equal(sal(10,12),'Observation test');
  assert.deepEqual([1,2,3,4,5].map(j=>dep(5,j)),['Désignation','Prévu','Réalisé','Reste à réaliser','Téléphone']);
  assert.deepEqual(dep(7,4),{formula:'ROUND(B7-C7,2)',result:40});
  assert.deepEqual(dep(10,4),{formula:'ROUND(B10-C10,2)',result:0});
  assert.equal(dep(10,5),'00112233');
  assert.equal(dep(14,4).result,79.7);
  assert.equal(dep(16,2).result,275.5);
  assert.equal(dep(16,3).result,155.8);
  assert.equal(syn(14,1).result,5275.5);
  assert.equal(syn(14,3).result,5155.8);
  assert.equal(syn(14,5).result,119.7);
  assert.equal(syn(14,7).result,0.977);
  assert.ok(pages[0].some(t=>t.includes('Tous les sites')));
  assert.ok(pages[0].some(t=>t.includes('2 / 4 lignes soldées')));
  assert.ok(pages[0].some(t=>t.includes('5 155,8')&&t.includes('119,7')));
  assert.ok(pages[1].includes('Observation test'));
  assert.ok(pages.at(-1).includes('00112233'));
  assert.ok(pages.at(-1).includes('0'));
});

test('Suivi 362 · un conflit ne solde jamais le salaire, un centime restant ne donne pas 100 %',async()=>{
  const suivi362={salaires:{'0001':{realise:4300,conflit:true}},depenses:{}};
  const {exp,pages,cell}=exportTest({suivi362});
  await exp.build();await exp.pdf();
  assert.equal(cell(10,8,'Nettoyage AINO'),0);
  assert.match(cell(10,9,'Nettoyage AINO'),/à vérifier/);
  assert.ok(pages[0].some(t=>t.includes('0 / 1 lignes soldées')));
  const bilan=new Function(source('expenses342')+'\nreturn bilanExport362')();
  assert.equal(bilan([{net:-5,realise:0}],[{items:[{prevu:10000,realise:9999.99},{prevu:123,statut:'annulee'}]}]).taux,0.999);
});
