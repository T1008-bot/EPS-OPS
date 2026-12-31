'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=['expenses342.js','pdf343.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n');

// Isoler la mise en page. Les chiffres de paie proviennent du même contrat que l'export Excel.
async function print(rows,alerts=[],{expenses,caisse,log=[],split=false}={}){
  const pages=[[]];
  let current=pages[0];
  const doc={
    internal:{pageSize:{getWidth:()=>297,getHeight:()=>210}},
    addPage(fmt,orientation){assert.equal(orientation,'landscape');pages.push(current=[]);},
    setPage(n){current=pages[n-1];},
    text(value,x,y){
      assert.ok(Number.isFinite(x)&&x>=9&&x<=288&&y>0&&y<210);
      log.push({value,y,page:pages.indexOf(current)+1});
      current.push(value);
    },
    getTextWidth:v=>v.length,splitTextToSize:v=>[v],output:()=>[]
  };
  for(const key of ['setProperties','setFont','setFontSize','setTextColor','setFillColor','rect','setDrawColor','setLineWidth','line'])doc[key]=()=>doc;
  const scope={
    pdfDocumentA4:async landscape=>{assert.equal(landscape,true);return doc;},
    tag:'Décembre',dates:'Du 26/11 au 25/12',annual:false,phone:r=>r.tel,
    safeText:s=>String(s??''),amt:v=>v==null?null:Number(v),round:v=>Math.round(v*100)/100,
    caisseExport350:()=>caisse,alertesHorsPaie349:()=>alerts,paie354:r=>r.totaux,
    ...Object.fromEntries(['WHITE','NAVY','MINT','TEAL','BLUE','GRAY','AMBER','PEACH','INK'].map(k=>[k,'123456']))
  };
  const fn=new Function(...Object.keys(scope),source+'\nreturn pdf343;')(...Object.values(scope));
  const blocks=split?rows.map((r,i)=>({title:'Site '+i,people:[r]})):[{title:'Agents',people:rows}];
  await fn({all:rows,selected:[{title:'Service',tint:'123456',people:rows,blocks}]},expenses);
  return pages;
}
function agent(data){
  const totaux={base:5000,retenues:0,complements:0,net:5000,heures:'',motifHs:'',attenteHs:0,
    nbRenforts:0,renforts:0,primes:0,hs:0,prets:0,absences:0,autres:0,...data,
    conge:{plus:0,moins:0,attente:0,ecart:0,hausse:0,mention:'',...data.conge}};
  return {matricule:'001',nom:'Agent test',fonction:'Agent',observation:'Note RH',tel:'00112233\n00445566',salaire_base:5000,totaux};
}

test('Récapitulatif et services compacts, ventilation des montants sur trois pages dédiées',async()=>{
  const row=agent({nbRenforts:2,renforts:500,hs:600,primes:100,complements:6200,net:10950,prets:100,absences:150,retenues:250,
    conge:{plus:5000,mention:'Congé du mois suivant'}});
  const [summary,service,withheld,earned,holiday]=await print([row]);
  for(const page of [summary,service]){
    for(const v of ['Base due','Retenues','Compléments','Net estimé','5 000','250','6 200','10 950'])assert.ok(page.includes(v),v);
    for(const v of ['Prêts','Renforts (nb)','Montant renforts','Congé brut','Congé du mois suivant','À régulariser'])assert.ok(!page.includes(v),v);
  }
  for(const v of ['Note RH','00112233','00445566'])assert.ok(service.includes(v),v);
  assert.ok(withheld.includes('150')&&withheld.includes('100')&&withheld.includes('250'));
  for(const v of ['Renforts (nb)','Montant renforts','Primes et frais','HS incluses','500','600','100','5 000','6 200'])assert.ok(earned.includes(v),v);
  assert.ok(holiday.includes('Congés')&&holiday.includes('Congé du mois suivant'));
});

test('Récapitulatif sur deux pages · deux espaces puis trois lignes de clôture consécutives',async()=>{
  const log=[],expenses={mois:'2026-12-01',provision:'120,50',lignes:[{rubrique:'ville',montant:'75,10'}]};
  const caisse={title:'Alimentation de caisse',total:110200.7,entries:[]};
  const pages=await print(Array.from({length:22},()=>agent({})),[],{expenses,caisse,log,split:true});
  const labels=['TOTAL DES SALAIRES NETS','Dépenses particulières','Prévisions heures supplémentaires · Manutention · janvier 2027',
    'TOTAL GLOBAL DES DÉPENSES','ALIMENTATION DE CAISSE','Solde · Excédent'];
  const y=labels.map(label=>{
    const row=log.find(x=>x.value===label);
    assert.equal(row?.page,2,label);return row.y;
  });
  assert.ok(y[1]-y[0]>12&&y[3]-y[2]>12);
  for(const i of [2,4,5])assert.ok(y[i]-y[i-1]>=7&&y[i]-y[i-1]<10);
  const i=pages[1].indexOf(labels[3]);
  assert.deepEqual(pages[1].slice(i,i+6),[labels[3],'110 195,6',labels[4],'110 200,7',labels[5],'+5,10']);
});

test('Chauffeurs · nombre et montant des renforts par agent puis au total, gardiennage séparé',async()=>{
  const rows=[8,1,1,1].map((nb,i)=>{
    const primes=[1200,600,0,1500][i],renforts=100*nb,complements=renforts+primes;
    return {...agent({nbRenforts:nb,renforts,primes,complements,net:5000+complements}),nom:'Test '+i};
  });
  const [summary,service,earned]=await print(rows);
  for(const page of [summary,service])assert.ok(page.includes('24 400'));
  const first=earned.indexOf('Test 0'),last=earned.indexOf('TOTAL · COMPLÉMENTS');
  assert.deepEqual(earned.slice(first+2,first+9),['8','800','1 200','0','0','0','2 000']);
  assert.deepEqual(earned.slice(last+1,last+8),['11','1 100','3 300','0','0','0','4 400']);
});

test('Heures proposées seules, détail paginé et aucun ajout au net',async()=>{
  const motif=Array.from({length:110},(_,i)=>'Intervention '+(i+1));
  const pages=await print([agent({heures:'102 h',attenteHs:5200,motifHs:motif.join('\n')})]);
  const [summary,service,earned]=pages;
  assert.ok(summary.includes('5 000')&&service.includes('5 000'));
  assert.ok(!summary.some(x=>/HS en attente hors net|Net estimé =|Congés à vérifier|Bases manquantes/.test(x)));
  assert.ok(earned.includes('HS en attente')&&earned.includes('102 h')&&earned.includes('5 200'));
  assert.ok(pages.length>=5);
  const printed=pages.flat().filter(s=>s.startsWith('Intervention '));
  assert.deepEqual(printed,motif);
  for(const page of pages.slice(2))assert.ok(page.some(s=>s.includes('Détail des heures supplémentaires')));
});

test('Congé déjà inclus, base contractuelle conservée et retenues neutralisées',async()=>{
  const row=agent({base:0,net:0,absences:221,conge:{moins:4900,hausse:100,attente:221,mention:'Déjà avancé'}});
  const [summary,service,withheld,holiday]=await print([row],['Matricule à vérifier']);
  for(const page of [summary,service])assert.ok(!page.includes('221')&&!page.includes('4 900')&&!page.includes('5 000'));
  assert.ok(withheld.includes('À régulariser')&&withheld.includes('221'));
  for(const v of ['5 000','4 900','100','221','Déjà avancé','Matricule à vérifier'])assert.ok(holiday.includes(v),v);
});

test('Les sections vides ne créent pas de pages blanches',async()=>{
  assert.equal((await print([agent({})])).length,2);
  const pages=await print([agent({})],['Congé en attente']);
  assert.equal(pages.length,3);
  assert.ok(pages[2].includes('Congé en attente'));
});
