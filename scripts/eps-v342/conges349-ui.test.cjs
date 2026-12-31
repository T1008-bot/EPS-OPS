'use strict';

const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const dist=fs.readFileSync('dist/eps-app-v266-3.js','utf8');
const build=dist.includes('function cpLeavePanel349(')?dist:require('./conges349.cjs')(dist);
new vm.Script(build);
const part=(a,b)=>{
  const start=build.indexOf(a);
  const end=build.indexOf(b,start);
  assert.ok(start>=0 && end>start, a);
  return build.slice(start,end);
};
const escape=value=>String(value).replace(/</g,'&lt;').replace(/>/g,'&gt;');

function simulate(byMonth) {
  const session={
    UID:'test',PSEL:'tout',VUE:false,CPY:false,PAIE:{a:2025,m:1},ME:{role:'responsable_comptabilite'},
    E:escape,MOIS:['Janvier','Février'],AG:[],PB:[['test','Équipe','#123456']],PGO:{},STAT:{},PATEL:{},
    pMatch:r=>session.PSEL==='tout'||r.groupe===session.PSEL, cpId337:()=>1, cpMoney337:v=>Math.round(v*100)/100,
    pBlocs:()=>['test'],pBloc:()=> 'test',pGrp:r=>r.groupe,cpRead339:()=>true,pSelLab:()=>session.PSEL,
    month342:()=> '2025-01-01',fd:v=>v,head:()=>'',cpPanel346:()=>'',cpIdle337:async()=>{},
    sb:{rpc:async(name,p)=>{
      assert.equal(name,'paie_lire346');
      return {data:{mois:'2025-01-01',lignes:[],autorise:true,...byMonth[p.p_mois]}};
    }},
  };
  vm.runInNewContext(
    part('const NUMF =','let cpQueue337')+
    part('const cpMissing349','let PATEL = null;')+
    part('function cpRender337(','/* Entrée :')+
    part('let cpState346=null;', 'function cpCan346('),session);
  return session;
}

const item=(cle,groupe,net,conge349)=>({cle,matricule:cle,groupe,nom:'Nom '+cle,salaire_base:4200,
  observation:'Note RH',net,conge349});

test('Congés · ligne et net du serveur intacts, alertes limitées à la sélection',async()=>{
  const lignes=[
    item('1','A',8400,{ajout:4200,deduction:0,libelle:'Janvier prévu +4200',alerte:'<à vérifier>'}),
    item('2','B',0,{ajout:0,deduction:4200,libelle:'Inclus en décembre',alerte:null})
  ];
  const snapshot=JSON.stringify(lignes);
  const ctx=simulate({1:{lignes,alertes349:['<inconnu>']}});
  const all=await ctx.cptPaieData();
  const view=ctx.cpFilter349(all);
  const beforePayment=ctx.cpLeavePanel349(view,true);
  assert.match(beforePayment,/2 points à vérifier avant de confirmer les virements/);
  assert.match(beforePayment,/&lt;inconnu&gt;/);
  assert.match(beforePayment,/&lt;à vérifier&gt;/);
  assert.match(beforePayment,/ open>/);
  assert.match(beforePayment,/Inclus en décembre/);
  ctx.PSEL='A';
  const html=ctx.cpRender337(ctx.cpFilter349(all),{data:[]});
  assert.match(html,/Janvier prévu \+4200/);
  assert.doesNotMatch(html,/Inclus en décembre|inconnu|Nom 2/);
  assert.match(html,/data-net>8.400<\/b>/);
  assert.match(html,/data-cf="observation" value="Note RH"/);
  assert.equal(JSON.stringify(lignes),snapshot);
});

test('Congés · cumul annuel des avances sans doublon ni mutation du net',async()=>{
  const a=item('1','A',8400,{ajout:4200,deduction:0,libelle:'janvier',alerte:'revoir'});
  const b=item('1','A',0,{ajout:0,deduction:4200,libelle:'février',alerte:null});
  const ctx=simulate({1:{lignes:[a]},2:{lignes:[b],alertes349:['non rattaché']}});
  ctx.CPY=true;
  const all=ctx.cpFilter349(await ctx.cptPaieData());
  assert.equal(all.length,1);
  assert.equal(all[0].net,8400);
  assert.equal(all[0].conge349.ajout,4200);
  assert.equal(all[0].conge349.deduction,4200);
  assert.equal(all[0].conge349.alerte,'revoir');
  assert.match(ctx.cpLeavePanel349(all),/Février · non rattaché/);
  assert.equal(a.conge349.deduction,0);
});

test('Congés · aucun décalage des panneaux lors de la disparition ou du retour des alertes',async()=>{
  const ctx=simulate({1:{lignes:[],alertes349:['départ à vérifier']},2:{lignes:[]}});
  const a=ctx.cpFilter349(await ctx.cptPaieData());
  ctx.PAIE.m=2;
  const b=ctx.cpFilter349(await ctx.cptPaieData());
  assert.equal(ctx.cpLeavePanel349(b),'');
  assert.match(ctx.cpLeavePanel349(a),/départ à vérifier/);
  const count=rows=>ctx.cpRender337(rows,{data:[]}).match(/data-cp-live/g).length;
  assert.equal(count(a),count(b));
  assert.match(build,/cpPatch337\(cpFilter349\(data\)\)/);
  assert.match(build,/cpLeavePanel349\(L,true\)/);
});
test('Mois du salaire anticipé, passage de décembre à janvier et congés exclus',()=>{
  const {moisAvance349:m}=require('./planning349.cjs');
  assert.equal(m('2027-01-01','annuel'),'2026-12');
  assert.equal(m('2027-03-29','annuel'),'2027-02');
  assert.equal(m('2026-12-01','annuel'),'');
  for(const t of ['sans_solde','maternite','maladie','autre'])assert.equal(m('2027-01-01',t),'');
});
