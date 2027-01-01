'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const mois='2027-01-01';
function contexte(part={}){
  const data={mois,version:'0',ferme:false,modifiable:true,lignes:[],...part};
  const dep={mois,revision:2,lignes:[
    {code:'A',montant:400,realise:80,libelle:'Frais'},
    {code:'B',montant:50,statut:'payee'},
    {code:'C',montant:80,statut:'annulee'}
  ]};
  const appels=[];
  const ctx={appels,data,dep,CPD:[{cle:'1',nom:'Test',net:1000,observation:'Mémo'},
    {cle:'2',net:0,conge349:{deduction:500}}],
    cpMoney337:n=>Math.round(n*100)/100,UID:'u',ME:{role:'responsable_comptabilite'},
    cpId337:()=>42,cpVisible337:()=>true,cpRead339:()=>true,VUE:false,CPY:false,
    cpError337:false,cpRev337:7,PSEL:'tout',month342:()=>mois,cpIdle337:async()=>{},
    cpState346:{view:42,mois,autorise:true},document:{querySelector:()=>null},
    readExpenses342:async()=>dep,expContact346:()=>({tel:''}),
    sb:{rpc:async(n,p)=>{
      appels.push({n,p});
      if(n==='paie_suivi_lire362')return {data};
      assert.equal(n,'paie_suivi_sauver362');
      assert.equal(p.p_version,data.version);
      data.version=String(+data.version+1);
      data.lignes.push({nature:p.p_nature,cle:p.p_cle,realise:p.p_realise,prevu:p.p_prevu,observation:p.p_motif});
      if(p.p_nature==='depense')data.revision_depenses=3;
      return {data};
    }}
  };
  vm.runInNewContext(read('pointage362.js'),ctx);return ctx;
}
test('Versements sur données fictives, aucun changement de la grille source ou du classeur validé',async()=>{
  const c=contexte(),avant=JSON.stringify(c.CPD);
  const etat=await c.chargerSuivi362();
  assert.equal(etat.modifiable,true);
  assert.equal(etat.salaires[0].observationGrille,'Mémo');
  assert.match(etat.salaires[1].automatique,/déjà versé/);
  assert.equal(etat.depenses.length,2);
  assert.equal(etat.depenses[0].realise,80);
  assert.equal(etat.depenses[1].realise,50);
  await assert.rejects(c.sauverSuivi362(etat,'salaire','1',5,''),/montant/);
  await assert.rejects(c.sauverSuivi362(etat,'depense','A',401,''),/montant/);
  await assert.rejects(c.sauverSuivi362(etat,'depense','B',0,''),/indisponible/);
  const v1=await c.sauverSuivi362(etat,'salaire','1',1000,'');
  assert.equal(c.suiviLigne362(c.CPD[0]).realise,1000);
  await assert.rejects(c.sauverSuivi362(etat,'salaire','1',0,''),/indisponible/);
  const v2=await c.sauverSuivi362(v1,'depense','A',100,'Solde différé');
  assert.equal(v2.expenses.revision,3);
  assert.equal(c.appels.at(-1).p.p_revision_depenses,2);
  const ex=await c.exportPointage362(c.CPD,c.dep);
  assert.equal(ex.salaires['1'].realise,1000);
  assert.equal(ex.depenses.A.observation,'Solde différé');
  assert.equal(ex.depenses.A.realise,100);
  assert.equal(JSON.stringify(c.CPD),avant);
  assert.equal(c.appels.length,4);
});
test('Lecture seule, fermeture, changement de session, de salaire ou de périmètre',async()=>{
  for(const allowed of [false,true]){
    const c=contexte({modifiable:allowed});
    if(allowed)c.ME.role='direction';
    const e=await c.chargerSuivi362();
    assert.equal(e.modifiable,false);
    await assert.rejects(c.sauverSuivi362(e,'salaire','1',1000,''),/indisponible/);
    assert.equal(c.appels.length,1);
  }
  const ferme=contexte({ferme:true});
  assert.equal((await ferme.chargerSuivi362()).modifiable,false);
  assert.equal(ferme.suiviLigne362(ferme.CPD[0]).realise,null);
  assert.equal(await ferme.exportPointage362(ferme.CPD,ferme.dep),null);
  const c=contexte({version:'1',lignes:[{nature:'salaire',cle:'1',prevu:950,realise:950}]});
  c.PSEL='nett';
  const e=await c.chargerSuivi362();
  assert.equal(e.depenses.length,0);
  assert.equal(e.salaires[0].conflit,true);
  assert.equal(c.suiviLigne362(c.CPD[0]).realise,null);
  c.UID='autre';
  await assert.rejects(c.sauverSuivi362(e,'salaire','1',1000,''),/changé/);
  assert.equal(c.appels.length,1);
});
test('Ventilation des heures en renforts, primes et frais séparés, sans double compte',async()=>{
  const row={cle:'1',groupe:'Chauffeurs',prime:800,shifts_renfort:1,montant_renforts:500,net:5300};
  const hrs=[[200,'Transport renforts · 2 × 100'],[350,'2 h'],[120,'Gardiennage'],[50,'En attente','propose']]
    .map(([montant,motif,statut='valide'])=>({matricule:'1',montant,motif,statut}));
  const c={...contexte(),ACT:{},cpAlerts349:()=>[],cpHeures354:async()=>hrs,setTimeout,clearTimeout};
  vm.runInNewContext(read('expenses342.js')+'\n'+read('heures358.js'),c);
  const r=[row];await c.preparerRenforts359(r);
  const [out]=c.lignesVisibles359(r);
  assert.deepEqual([out.shifts_renfort,out.montant_renforts,out.prime,out.net],[4,1050,250,5300]);
  assert.equal(c.montantSaisi359(r,'1',{prime:250}).prime,800);
  assert.equal(c.repartition362({...row,prime:120},hrs).montant,0);
  assert.equal(c.repartition362({...row,cle:'2'},hrs).montant,0);
  assert.equal(row.prime,800);
});
