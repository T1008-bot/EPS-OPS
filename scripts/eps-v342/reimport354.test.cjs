'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/export341.js','utf8');
const XLSX={utils:{sheet_to_json:(s,opts)=>s._rows}};
const read=new Function('XLSX',source.slice(0,source.indexOf('function cpPhones346'))+';return cpRows341')(XLSX);
const date='2026-11-26|2026-12-25';
const people=[
  {cle:'01',matricule:'01',nom:'Agent A',prime:null,salaire_base:4800},
  {cle:'02',matricule:'02',nom:'Agent B',prime:5200,salaire_base:4900,conge349:{deduction:4900}},
  {cle:'adm:7',matricule:null,nom:'Cadre C',prime:400,salaire_base:9500}
].map(x=>({...x,periode_debut:'2026-11-26',periode_fin:'2026-12-25'}));
const book=Sheets=>({Sheets,SheetNames:Object.keys(Sheets)});
const tag=kind=>({v:'EPS341|'+kind+'|M|'+date});
const row=(s,i,cols)=>{
  for(const [k,v] of Object.entries(cols))s[k+i]={v};
};
function fixture(){
  const ret={M1:tag('RET354')},plus={M1:tag('PLUS354')},cg={M1:tag('CONGE354')};
  const team={J1:tag('PAIE354')},admin={J1:tag('PAIE354')};
  const prefix={A:'Matricule',B:'Nom et prénom'};
  for(const sheet of [team,admin]){
    row(sheet,8,{...prefix,C:'Fonction',D:'Base due',E:'Retenues',F:'Compléments',G:'Net estimé',H:'Observation',I:'Téléphone',J:'Clé'});
    row(sheet,9,{A:'Groupe'});
    row(sheet,15,{A:'TOTAL',E:150,F:2000,G:3000});
  }
  row(ret,8,{...prefix,H:'Retenue prêts',I:'Autres retenues',M:'Clé'});
  row(plus,8,{...prefix,F:'Prime',G:'Heures sup.',K:'En attente',M:'Clé'});
  row(cg,8,{...prefix,M:'Clé'});
  people.forEach((p,i)=>{
    const id={A:p.matricule??'',B:p.nom};
    row(i===2?admin:team,10+i,{...id,D:p.salaire_base,E:111,F:222,G:333,H:'Note '+i,I:'001234',J:p.cle});
    row(ret,11-i,{...id,H:100+i,I:200+i,J:0,K:300+i,M:p.cle});
    row(plus,9+i,{...id,F:i===2?420:0,G:i===1?5200:0,M:p.cle});
  });
  team.D11={v:0,f:'D1-D1'};
  return book({Synthèse:{I1:tag('TOTAL')},plus,cg,admin,team,ret,caisse:{},depenses:{G1:{v:'DEP342|2026-12-01|1'}}});
}
test('Un import compact rapproche les services et les annexes triées dans un ordre différent',()=>{
  const wb=fixture();
  wb.Sheets.team.D10.v='5 300,50';
  const rows=read(wb,people);
  assert.equal(rows.length,3);
  assert.deepEqual(rows.find(r=>r['Clé']==='01'),{'Clé':'01',Matricule:'01','Nom et prénom':'Agent A',
    'Salaire de base':'5 300,50',Observation:'Note 0','Retenue prêts':100,'Autres retenues':200,Prime:''});
  const admin=rows.find(r=>r['Clé']==='adm:7');
  assert.equal(admin.Prime,420);
  assert.equal(admin['Retenue prêts'],102);
});
test('Les congés imputés et heures supplémentaires ne réécrivent ni le salaire ni la prime avec zéro',()=>{
  const wb=fixture();
  wb.Sheets.team.D11={v:0};
  const r=read(wb,people).find(x=>x['Clé']==='02');
  assert.equal(r['Salaire de base'],4900);
  assert.equal(r.Prime,5200);
  assert.equal(read(wb,people).find(x=>x['Clé']==='01').Prime,'');
  wb.Sheets.plus.F9.v=50;
  assert.equal(read(wb,people).find(x=>x['Clé']==='01').Prime,50);
  wb.Sheets.plus.K9={v:5200};
  wb.Sheets.ret.H11.v=wb.Sheets.ret.I11.v=0;
  const pending=read(wb,people).find(x=>x['Clé']==='01');
  assert.equal(pending.Prime,'');
  assert.equal(pending['Retenue prêts'],'');
  assert.equal(pending['Autres retenues'],'');
  assert.equal(read(wb,people.map(p=>p.cle==='01'?{...p,prime:5200}:p)).find(x=>x['Clé']==='01').Prime,5200);
});
test('Les feuilles hors période, cumulées, incomplètes, modifiées ou dupliquées sont refusées',()=>{
  for(const [alter,msg] of [
    [s=>s.plus.M1.v=s.plus.M1.v.replace('2026','2025'),/période/],
    [s=>s.cg.M1.v=s.cg.M1.v.replace('|M|','|A|'),/annuel/],
    [s=>delete s.team.J1,/période/],
    [s=>delete s.plus.M10,/identifiant/],
    [s=>s.ret.B9.v='Anonyme',/matricule/],
    [s=>s.ret.A10.v='99',/matricule/],
    [s=>s.plus.M9.v='inconnu',/périmètre/],
    [s=>s.team.J11.v='01',/plusieurs/],
    [s=>s.ret.I8.v='Renforts',/colonnes/],
    [s=>s.ret.I9.v='abc',/montant/],
    [s=>s.team.D10={t:'e',v:42},/erreur/],
    [s=>s.ret.H11={f:'1+2'},/erreur/],
    [s=>{delete s.plus.M10;delete s.plus.B10},/mêmes agents/]
  ]){
    const wb=fixture();alter(wb.Sheets);
    assert.throws(()=>read(wb,people),msg);
  }
});
test('Les anciens classeurs restent réimportables avec leurs clés en M ou Y',()=>{
  for(const k of ['M','Y']){
    const sheet={_rows:[{'Clé':'01',Matricule:'01','Nom et prénom':'Agent A','Salaire de base':5600,
      Prime:120,'Retenue prêts':0,'Autres retenues':0,Observation:'Test'}]};
    sheet[k+'1']=tag('PAIE');
    row(sheet,8,{A:'Matricule',B:'Nom et prénom',D:'Salaire de base',F:'Prime',I:'Retenue prêts',J:'Autres retenues',L:'Observation',M:'Téléphone',[k]:'Clé'});
    assert.equal(read(book({service:sheet}),people)[0]['Salaire de base'],5600);
  }
});

test('Réimport · les frais du chauffeur affichés en F ne remplacent pas le total qui inclut le transport',()=>{
  const wb=fixture(),s=wb.Sheets.plus;
  row(s,8,{F:'Primes et frais',N:'Transport inclus'});
  row(s,10,{D:8,E:800,F:1200,G:0,N:800});
  const data=people.map(x=>x.cle==='02'?{...x,prime:2000}:x);
  assert.equal(read(wb,data).find(x=>x['Clé']==='02').Prime,2000);
  assert.equal(read(wb,data).find(x=>x['Clé']==='adm:7').Prime,420);
  delete s.N8;
  assert.throws(()=>read(wb,data),/colonnes/);
});

test('Réimport 362 · ni les montants pointés ni la mention automatique ne modifient la paie',()=>{
  const wb=fixture(),{team,admin,plus}=wb.Sheets;
  for(const s of [team,admin]){
    delete s.J1;s.K1=tag('PAIE362');
    row(s,8,{H:'Réalisé',I:'Observation',J:'Téléphone',K:'Clé',L:'Observation de suivi'});
  }
  row(team,10,{H:4800,I:'Note révisée',J:'00112233',K:'01'});
  row(team,11,{H:100,I:'Congé · Salaire déjà versé',J:'00112233',K:'02',L:'Congé · Salaire déjà versé'});
  row(admin,12,{H:0,I:'Attente',J:'00112233',K:'adm:7',L:'Attente'});
  row(plus,8,{F:'Primes et frais',G:'Dont HS',N:'Transport inclus'});
  const data=read(wb,people.map(x=>({...x,observation:'Note EPS'})));
  assert.equal(data.find(x=>x['Clé']==='01').Observation,'Note révisée');
  assert.equal(data.find(x=>x['Clé']==='02').Observation,'Note EPS');
  assert.equal(data.find(x=>x['Clé']==='02').Prime,5200);
  assert.equal(data.find(x=>x['Clé']==='adm:7').Observation,'Note EPS');
  assert.ok(data.every(x=>!Object.hasOwn(x,'Réalisé')));
  delete team.L8;
  assert.throws(()=>read(wb,people),/colonnes/);
});

test('Réimport des dépenses 362 · seul le prévu est modifiable, le téléphone reste du texte',async()=>{
  const d={mois:'2027-01-01',revision:4,editable:true,titre:'Fournitures',provision:125,
    lignes:[{code:'test',rubrique:'autres',libelle:'Achats',montant:120,realise:30,note:'Réserve · 00112233'}]};
  const editor=fs.readFileSync(__dirname+'/editor342.js','utf8');
  const readExpenses=new Function('month342','readExpenses342',fs.readFileSync(__dirname+'/expenses342.js','utf8')+'\n'+
    editor.slice(editor.indexOf('function changes342('),editor.indexOf('async function saveExpenses342('))+'\nreturn importExpenses342;')(()=>d.mois,async()=>d);
  const syn={I1:tag('TOTAL'),I14:{v:'PROVISION342'},G14:{v:125}},dep={G1:{v:'DEP362|2027-01-01|4'}};
  row(dep,5,{A:'Désignation',B:'Prévu',C:'Réalisé',D:'Reste à réaliser',E:'Téléphone'});
  row(dep,6,{A:d.titre,G:'TITRE342'});
  row(dep,7,{A:'Achats',B:120,C:120,D:0,E:'00112233',G:'test'});
  const wb=book({syn,dep});
  assert.equal(await readExpenses(wb),null);
  dep.B7.v=125;
  const {data}=await readExpenses(wb);
  assert.equal(data.p_lignes[0].realise,30);
  assert.equal(data.p_lignes[0].montant,125);
  assert.equal(data.p_lignes[0].note,'Réserve · 00112233');
  delete dep.C5;
  await assert.rejects(()=>readExpenses(wb),/colonnes/);
});
