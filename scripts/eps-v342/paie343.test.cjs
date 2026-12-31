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
  assert.deepEqual(selected.map(s=>s.title),['Nettoyage AINO','Manutention AINO','ASECNA','Ville-NKC']);
  assert.deepEqual(selected[0].blocks.map(keys),[[5,2],[13,4,3,20,19],[0],[1]]);
  assert.deepEqual(selected[1].blocks.map(keys),[[9,11,10,8],[12,6,17],[18,7]]);
  assert.deepEqual(selected[0].blocks.map(b=>b.title),['Encadrement','Agents · 24 h','Agents · 8 h – 16 h','Chauffeurs']);
  assert.deepEqual(selected[1].blocks.map(b=>b.title),['Opérations','Encadrement','Agents · 24 h']);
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
  assert.deepEqual(result.map(g=>g.label),['Salaire maintenance (particulier)','Salaire nettoyage (particulier)','Salaire ASECNA (particulier)','Salaire NKC ville (particulier)','Autres dépenses','Hors prévision']);
  assert.deepEqual(result.flatMap(g=>g.items.map(x=>x.code)).sort(),[0,1,2,3,4,5,6]);
  assert.equal(group({lignes,titre:'Titre personnalisé'})[0].label,'Titre personnalisé');
});
