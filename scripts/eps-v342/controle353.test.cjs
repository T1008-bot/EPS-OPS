'use strict';

const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const source=fs.readFileSync('dist/eps-app-v266-3.js','utf8');
const body=source.includes('function cgWait353(')?source:require('./controle353.cjs')(source);
new vm.Script(body);
const start=body.indexOf('function cgPlan('),end=body.indexOf('/* PDF des rapports Jotform',start);
assert.ok(start>0&&end>start);
const sample={id:1,matricule:'11',date_debut:'2027-01-01',date_fin:'2027-01-31',type:'annuel',statut:'en_attente',alerte353:'Ancienneté < 12 mois',bloquant353:false};

function page(data=[],role='direction'){
  const fields={};
  const ctx={
    ME:{role,nom:'Compte test'},UID:'test',ACT:{},window:{}, document:{addEventListener(){}},
    E:s=>String(s??'').replace(/</g,'&lt;').replace(/"/g,'&quot;'),N:s=>String(s).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase(),
    fd:s=>s,ymd:d=>new Date(d).toISOString().slice(0,10),MOIS:['Janvier'],head:(a,b,c)=>a+b+c,svcRole:()=>null,
    AG:[{matricule:'11',nom:'Agent Test',equipe:'Équipe 2',actif:true}],
    $:id=>fields[id]??={isConnected:true,focus(){}},mdOpen:s=>ctx.modal=s,mdClose:()=>ctx.modal='',toast:s=>ctx.message=s,draw:()=>ctx.drawn=true,
    sb:{from:()=>({select(){return this},lte(){return this},gte(){return this},neq(){return this},order:async()=>({data})})}
  };
  vm.runInNewContext(body.slice(start,end)+'\n CGM={a:2027,m:1};',ctx);
  return ctx;
}

test('Le planning sépare les congés en attente et les exclut des totaux et du classeur',async()=>{
  const rows=[sample,{...sample,id:2,statut:'valide',alerte353:null}];
  const ctx=page(rows), html=await ctx.presConges();
  assert.match(html,/1 congé\(s\) planifié/);
  assert.match(html,/Congés en attente de confirmation · 1/);
  assert.match(html,/Ancienneté &lt; 12 mois/);
  assert.doesNotMatch(html,/data-a="cgconf353"/);
  assert.equal((html.match(/Paie prévue/g)||[]).length,1);
  assert.equal(ctx.cgPlan(rows,2027,1).net.length,1);
  for(const field of ['.gte("date_fin",day)','.gte("date_fin", j)','.eq("type", "annuel")']){
    assert.ok(body.includes(field+'.in("statut", ["planifie","valide"])'),field);
  }
});

test('Une alerte bloquante ou une habilitation insuffisante interdit la dérogation',async()=>{
  for(const [row,role] of [[{...sample,bloquant353:true},'direction'],[{...sample,matricule:null,nom_libre:'Introuvable'},'direction'],[sample,'assistante_rh']]){
    const html=await page([row],role).presConges();
    assert.doesNotMatch(html,/cgconf353|data-v="valide"|Paie prévue/);
    assert.match(html,/Annuler le congé/);
  }
  const read=await page([sample],'responsable_comptabilite').presConges();
  assert.doesNotMatch(read,/cgconf353|Annuler le congé/);
});

test('Moins de douze mois, inactivité, chevauchement et dates manquantes',()=>{
  const ctx=page();
  const x={...sample,statut:'planifie'}, a={...ctx.AG[0],date_embauche:'2026-01-01'};
  const check=(ag,history=[])=>ctx.cgRisk353(x,ag,history);
  assert.equal(check(a),null);
  assert.equal(check({...a,actif:false}).block,true);
  assert.equal(check({...a,date_depart:'2026-12-03'}).block,true);
  assert.equal(check({...a,date_embauche:null}).block,false);
  assert.match(check({...a,date_embauche:'2026-02-01'}).message,/Moins de 12 mois/);
  const p={...x,id:7,date_debut:'2026-12-01',date_fin:'2026-12-31'};
  assert.equal(check(a,[p]).block,false);
  assert.equal(check(a,[{...p,statut:'annule'}]),null);
  assert.equal(check(a,[{...p,date_fin:'2027-01-15'}]).block,true);
  assert.equal(check(a,[{...p,date_debut:'2026-01-01',date_fin:'2026-01-31'}]),null);
  assert.equal(ctx.cgRead353({...x,matricule:null}).statut,'en_attente');
});
test('Aucune saisie sans motif pour une exception, aucune dérogation pour une sortie',async()=>{
  const ctx=page();
  ctx.sb.from=()=>({select(){return this},eq(){return this},in:()=>({data:[]}),maybeSingle:()=>({data:ctx.AG[0]})});
  ctx.window.prompt=()=>null;
  await assert.rejects(ctx.cgCheck353(sample),/non confirmée/);
  ctx.window.prompt=()=>'Contrôle sur dossier';
  const row=await ctx.cgCheck353(sample);
  assert.match(row.motif,/Contrôle sur dossier/);
  ctx.ME.role='assistante_rh';
  await assert.rejects(ctx.cgCheck353(sample),/suspendue/);
  ctx.AG[0].actif=false;ctx.ME.role='direction';
  await assert.rejects(ctx.cgCheck353(sample),/effectif/);
});
test('Un import ne bascule jamais sur un homonyme ou un matricule contradictoire',()=>{
  const ctx=page();
  assert.equal(ctx.cgMatch353('11','Agent Test').m,'11');
  assert.equal(ctx.cgMatch353('','  AGÉNT  TEST ').m,'11');
  assert.equal(ctx.cgMatch353('99','Agent Test').m,null);
  assert.equal(ctx.cgMatch353('11','Autre personne').m,null);
  ctx.AG.push({...ctx.AG[0],matricule:'12'});
  assert.equal(ctx.cgMatch353('','Agent Test').m,null);
  ctx.AG[0].actif=false;
  assert.equal(ctx.cgMatch353('11','Agent Test').m,null);
  assert.equal(ctx.cgDate353('31/02/2027'),null);
  assert.equal(ctx.cgDate353('01/02/27'),'2027-02-01');
});

test('Import Excel · inconnus conservés hors paie, doublons internes et externes en attente ignorés',async()=>{
  const ctx=page();
  const inp=['','Hors effectif','01/01/2027','31/01/2027','Oui'];
  const rows=ctx.cgRows353([['Matricule','Nom','Du','Au','Validé'],inp,inp,['11','Agent Test',...inp.slice(2)],['12','Erreur','01/01/2027','31/12/2026']]);
  ctx.cgPreview353(rows);
  assert.equal(ctx.window.CGIMP.length,3);
  const sent=[];
  ctx.sb.from=()=>({
    data:[sample],in(){return this},neq(){return this},is(){return this},
    insert(row){sent.push(row);this.data=[{...row,alerte353:'Vérifier la fiche'}];return this},
    select(){return this}
  });
  await ctx.ACT.cgimpok({});
  assert.equal(sent.length,1);
  assert.equal(sent[0].matricule,null);
  assert.equal(sent[0].nom_libre,'Hors effectif');
  assert.equal(sent[0].statut,'planifie');
  assert.equal(sent[0].paiement_le,null);
  assert.match(ctx.modal,/2 doublon/);
  assert.match(ctx.modal,/Aucun matricule actif/);
});

test('Les noms libres non validés restent hors planning et sans bouton Valider',async()=>{
  const row={statut:'planifie',matricule:null,nom_libre:'Identité non rapprochée',id:25,type:'annuel',date_debut:'2027-01-01',date_fin:'2027-01-31',section:'nettoyage'};
  const ctx=page([row]), html=await ctx.presConges();
  assert.match(html,/Aucun matricule actif/);
  assert.doesNotMatch(html,/data-v="valide"|Paie prévue/);
  assert.equal(ctx.cgPlan([row],2027,1).net.length,0);
});
test('Un matricule ajouté après un premier import sans rattachement ne crée pas un deuxième congé',async()=>{
  const ctx=page();
  ctx.window.CGIMP=[{m:'11',nom:'Agent Test',d:sample.date_debut,f:sample.date_fin,line:2}];
  let inserts=0;
  ctx.sb.from=()=>({
    data:[],in(){return this},neq(){return this},
    is(){this.data=[{...sample,matricule:null,nom_libre:'Agent Test'}];return this},
    insert(){inserts++;return this},select(){return this}
  });
  await ctx.ACT.cgimpok({});
  assert.equal(inserts,0);
  assert.match(ctx.modal,/Déjà enregistré/);
});
