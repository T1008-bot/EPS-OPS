'use strict';
// Vérifier le code de l’application compilée avec une liste fictive, sans accès réseau.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const app=fs.readFileSync('dist/eps-app-v266-3.js','utf8');
const defs=['PB','pBloc','pGrp','pMatch','pBlocs','clsMosqueeFret','clU'].map(n=>{
  const row=app.split('\n').find(l=>l.startsWith('const '+n+' ='));
  assert.ok(row,n);
  return row;
});
const code=(start,end)=>app.slice(app.indexOf(start),app.indexOf(end,app.indexOf(start)));
const prepare=new Function('PSEL','AG','siteNom','aBadge',defs.join('\n')+
  code('function clsOrdre(','const CLS_ENTETES')+
  code('function cpStaffOrder343(','async function cpExcel341(')+
  code('function createPaie341(','  const layout=payrollLayout343();')+
  'return payrollLayout343();}\nreturn {pMatch,pBlocs,group:rows=>createPaie341(null,rows,{period:{a:2026,m:12}},{sectionOf:pBloc,groupOf:pGrp,siteOf:siteNom,sectionList:PB,staffOrder:cpStaffOrder343})}');
const load=filter=>prepare(filter,staff,x=>x,a=>!!a.badge);
const entries=[
  ['aino_nett','Équipe 4','Agent'],['aino_nett','Chauffeurs',null],
  ['aino_nett','Équipe 2','Chef d’équipe'],['aino_nett','Équipe 1','Agent'],
  ['aino_nett','Équipe 1','Agent'],['aino_nett','Équipe 4','Superviseur Nettoyage'],
  ['aino_manut','Manutention 1','Chef d’équipe'],['aino_manut','Manutention 2','Agent'],
  ['aino_manut','Manutention 1','Superviseur Principal'],['direction','Administration','Directeur des opérations'],
  ['direction','Administration','Responsable des opérations'],['direction','Administration','Coordinateur des opérations'],
  ['aino_manut','Manutention 1','Superviseur Manutention'],['aino_nett','Équipe 1','Agent'],
  ['asecna','ASECNA','Agent'],['site1','Ville','Agent'],['site2','Ville','Agent'],
  ['aino_manut','Manutention (rotatif)','Chef d’équipe Fret'],['aino_manut','Manutention 1','Agent'],
  ['aino_nett','Équipe 3','Agent'],['aino_nett','Équipe 2','Agent']
].map(([site,groupe,fonction],i)=>({cle:String(i),nom:'Test '+i,matricule:String(i),site,groupe,fonction,periode_debut:'2026-11-26',periode_fin:'2026-12-25'}));
const staff=entries.map((e,i)=>({...e,zone:i===3?'FRET':'',badge:i!==4}));
const keys=block=>block.people.map(r=>+r.cle);
test('Les deux exports partagent les groupes et évitent de compter deux fois les responsables',()=>{
  const {selected,all}=load('tout').group(entries);
  assert.deepEqual(selected.map(s=>s.title),['Nettoyage AINO','Manutention AINO','ASECNA','Sites ville']);
  assert.deepEqual(selected[0].blocks.map(keys),[[5,2],[13,4,3],[20],[19],[0],[1]]);
  assert.deepEqual(selected[1].blocks.map(keys),[[9,11,10,8],[12,6,17],[18],[7]]);
  assert.deepEqual(selected[0].blocks.map(b=>b.title),['Encadrement nettoyage','Équipe 1','Équipe 2','Équipe 3','Équipe 4','Chauffeurs']);
  assert.deepEqual(selected[1].blocks.map(b=>b.title),['Opérations','Encadrement manutention','Manutention 1','Manutention 2']);
  assert.equal(new Set(all).size,entries.length);
  assert.ok(selected.every(s=>s.blocks[0].banner===9));
  assert.ok(app.includes('id="pdf343"')&&app.includes('id="book341"')&&!app.includes('id="pack341"'));
});
test('Le filtre Manutention inclut les Opérations et exclut les autres services',()=>{
  const {group,pMatch,pBlocs}=load('manut');
  assert.deepEqual(pBlocs(),['ops','manut']);
  assert.deepEqual(group(entries.filter(pMatch)).all.map(x=>+x.cle),[9,11,10,8,12,6,17,18,7]);
  assert.throws(()=>group([...entries,entries[0]]),/dupliquée/);
});
test('Chaque dépense apparaît une fois, y compris les nouvelles rubriques',()=>{
  const group=new Function(code('function titreParticulier343(','function parseMoney342(')+'return groups342')();
  const lignes=['bagagiste','asecna','nettoyage','ville','autres','Hors prévision','nettoyage'].map((rubrique,i)=>({rubrique,code:i}));
  const result=group({lignes,titre:'Salaire bagagiste'});
  assert.deepEqual(result.map(g=>g.label),['Salaire manutention (particulier)','Salaire nettoyage (particulier)','Salaire NKC ville (particulier)','Salaire ASECNA (particulier)','Autres dépenses','Hors prévision']);
  assert.deepEqual(result.flatMap(g=>g.items.map(x=>x.code)).sort(),[0,1,2,3,4,5,6]);
  assert.equal(group({lignes,titre:'Titre personnalisé'})[0].label,'Titre personnalisé');
});

test('Les anciens classeurs et les titres enregistrés reprennent la rubrique Manutention',()=>{
  const {groups342,changes342}=new Function(code('function titreParticulier343(','function invoiceLabel342(')
    +code('function changes342(','async function importExpenses342(')+'return {groups342,changes342}')();
  const ligne={code:'test',rubrique:'bagagiste',libelle:'Ligne test',montant:125,note:''};
  const titre='Salaire manutention (particulier)';
  for(const ancien of ['Salaire bagagiste','Salaire maintenance (particulier)',' SALAIRE MAINTENANCE ',titre]){
    const d={mois:'2026-12-01',revision:1,titre:ancien,editable:true,lignes:[ligne]};
    assert.equal(groups342(d)[0].label,titre);
    const values={titre:ancien,lignes:new Map([['test',ligne]])};
    assert.equal(changes342(d,values),null);
    values.lignes.set('test',{...ligne,note:'Vérifié'});
    const {data}=changes342(d,values);
    assert.equal(data.p_titre,titre);
    assert.equal(data.p_lignes[0].montant,125);
    assert.equal(data.p_lignes[0].note,'Vérifié');
  }
});

test('Autres dépenses · ancien classeur DEP342, conserver le réalisé de la base et les prévisions',async()=>{
  const d={mois:'2026-12-01',revision:3,editable:true,titre:'Salaire manutention (particulier)',provision:75,lignes:[
    {code:'fixe',rubrique:'bagagiste',libelle:'Achat',fournisseur:'Fournisseur test',montant:50},
    {code:'budget',rubrique:'autres',libelle:'Travaux',montant:120.35,realise:null}
  ]};
  const {importExpenses342,expenseGroups345}=new Function('month342','readExpenses342',
    code('function titreParticulier343(','function expensesSheet342(')
    +code('function changes342(','async function saveExpenses342(')
    +'return {importExpenses342,expenseGroups345}')(()=>d.mois,async()=>d);
  const sh={
    G1:{v:'DEP342|2026-12-01|3'},G5:{v:'TITRE342'},A5:{v:d.titre},
    G7:{v:'fixe'},B7:{v:'Achat'},C7:{v:'Fournisseur test'},D7:{v:50},
    G12:{v:'budget'},B12:{v:'Travaux'},D12:{v:120.35},F12:{f:'D12-C12',v:120.35}
  };
  const syn={M1:{v:'EPS341|TOTAL|2026-12-01'},M10:{v:'PROVISION342'},K10:{v:75}};
  const wb={SheetNames:['Synthèse','Dépenses particulières'],Sheets:{'Synthèse':syn,'Dépenses particulières':sh}};
  // Colonne C vide à l'origine. La formule en F peut encore avoir sa valeur en cache.
  assert.equal(await importExpenses342(wb),null);
  sh.C12={v:'30,15'};
  assert.equal(await importExpenses342(wb),null);
  d.lignes[1].realise=30.15;
  delete sh.C12;
  assert.equal(await importExpenses342(wb),null);
  sh.D12.v=130.35;
  const {data,notes}=await importExpenses342(wb);
  assert.equal(notes.length,1);
  assert.doesNotMatch(notes[0],/réalisé/);
  assert.equal(data.p_provision,75);
  assert.equal(data.p_lignes[0].fournisseur,'Fournisseur test');
  assert.ok(!('realise' in data.p_lignes[0]));
  assert.equal(data.p_lignes[1].realise,30.15);
  assert.equal(expenseGroups345(d)[1].balance,90.2);
  Object.assign(d.lignes[1],data.p_lignes[1]);
  const apres=expenseGroups345(d);
  assert.equal(apres.reduce((total,g)=>total+g.total,0),180.35);
  assert.equal(apres[1].paid,30.15);
  assert.equal(apres[1].balance,100.2);
  assert.equal(await importExpenses342(wb),null);
  sh.G1.v='DEP342|2026-12-01|2';
  await assert.rejects(importExpenses342(wb),/export à jour/);
});

test('Téléphones en texte, contacts conservés et matricules ambigus ignorés',()=>{
  const phone=new Function(code('function cpPhones346(','function cpStaffOrder343(')+'return cpPhones346')();
  const resolve=phone([{matricule:1,tel:'01 02 03 04'},{matricule:2,tel:'11111111'},{matricule:2,tel:'22222222'}]);
  assert.equal(resolve({matricule:'1'}),'01 02 03 04');
  assert.equal(resolve({matricule:'2'}),'');
  const join=new Function(code('function expContact346(','function parseMoney342(')+'return expNote346')();
  assert.equal(join('Poste · 01 23 45 67','Contact corrigé',''),'Contact corrigé · 01 23 45 67');
  assert.equal(join('Poste · 01 23 45 67','Poste','01 23 45 68'),'Poste · 01 23 45 68');
  assert.throws(()=>join('','','001'),/téléphone/);
});

test('Le bouton de paiement exige une habilitation individuelle et le mois complet',()=>{
  const can=new Function('cpState346','ME','CPY','VUE','PSEL',
    "const cpId337=()=>1,month342=()=>'2027-01-01';"+code('function cpCan346(','function cpPanel346(')+'return cpCan346()');
  const current={view:1,mois:'2027-01-01',autorise:true,validation:null},me={role:'responsable_comptabilite'};
  assert.equal(can(current,me,false,false,'tout'),true);
  for(const args of [
    [{...current,autorise:false},me,false,false,'tout'],
    [current,{role:'direction'},false,false,'tout'],
    [current,me,true,false,'tout'],[current,me,false,true,'tout'],[current,me,false,false,'manut'],
    [{...current,mois:'2026-12-01'},me,false,false,'tout'],
    [{...current,validation:{}},me,false,false,'tout']
  ])assert.equal(can(...args),false);
});
