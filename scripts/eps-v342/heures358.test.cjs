'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const code=fs.readFileSync(__dirname+'/heures358.js','utf8');
const dist=fs.readFileSync('dist/eps-app-v266-3.js','utf8');
const lignes=[
  {cle:'A',groupe:'Chauffeurs',nom:'Test <A>',prime:'2000'},
  {cle:'B',groupe:'Chauffeurs',nom:'Test B',prime:'700'},
  {cle:'C',groupe:'Chauffeurs',nom:'Test C',prime:'100'},
  {cle:'D',groupe:'Chauffeurs',nom:'Test D',prime:'1600'},
  {cle:'E',groupe:'Atelier',nom:'Test E',prime:0}
].map(x=>({...x,periode_debut:'2026-11-26',periode_fin:'2026-12-25'}));
const hs=['A','B','C','D','E','Hors sélection'].map((matricule,i)=>({
  matricule,statut:i===4?'propose':'valide',montant:i===0?800:100,
  motif:i===0?'Transport · 8 × 100 MRU\n03/12 · 24/12\nGardiennage <bus>':'Saisie '+i
}));
function init(options={}){
  const panel={isConnected:true,innerHTML:''};
  const badges=[{dataset:{hs358:'A'}},{dataset:{hsg358:'nett|Chauffeurs'}}];
  const root={querySelectorAll:()=>badges};
  const c={panel,badges,document:{getElementById:k=>k==='hs358'?panel:root},ACT:{},VUE:false,CPY:false,
    UID:1,ME:{role:'direction'},cpRead339:()=>true,cpVisible337:()=>true,cpError337:false,
    CPD:lignes,PAIE:{a:2026,m:12},MOIS:Array(11).fill('').concat('Décembre'),cpId337:()=>1,
    E:v=>String(v).replaceAll('<','&lt;').replaceAll('>','&gt;'),pGrp:r=>r.groupe,pBloc:()=> 'nett',
    cpHeures354:async()=>hs,...options};
  vm.runInNewContext(code,c);
  return c;
}
test('Situation globale · détails et badges sur la grille réelle sans modifier les montants',async()=>{
  const c=init(),snapshot=JSON.stringify(c.CPD);
  const bilan=c.bilanHeures358(c.CPD,hs);
  assert.equal(bilan.total.inclus,110000);
  assert.equal(bilan.total.attente,10000);
  assert.equal(bilan.agents.size,5);
  await c.actualiserHeures358();
  const html=c.panel.innerHTML.replace(/[\u00a0\u202f]/g,' ');
  assert.match(html,/Heures supplémentaires/);
  assert.match(html,/Décembre 2026/);
  assert.match(html,/class="hs358-group" open><summary><strong>Chauffeurs/);
  assert.match(html,/1 100 MRU/);
  assert.match(html,/en attente · 100 MRU/);
  assert.match(html,/03\/12 · 24\/12/);
  assert.match(html,/Gardiennage &lt;bus&gt;/);
  assert.doesNotMatch(html,/<bus>|<A>|Saisie 5/);
  assert.match(c.badges[0].innerHTML,/HS · 800 MRU/);
  assert.match(c.badges[1].innerHTML,/HS · 1\s100 MRU/);
  assert.equal(JSON.stringify(c.CPD),snapshot);
  assert.match(dist,/id="hs358".+cpPanel346/);
  assert.match(dist,/data-hs358="\$\{E\(x\.cle\)\}"/);
  assert.match(dist,/data-hsg358=/);
  assert.match(dist,/cpError337=false;void actualiserHeures358\(\)/);
  assert.match(dist,/if\(ref==="compta"\)\{void actualiserHeures358\(\)/);
});
test('Les propositions et les montants dépassant le total saisi restent hors du sous-total inclus',()=>{
  const c=init();
  const x=c.bilanHeures358([{...lignes[0],prime:100}],hs);
  assert.equal(x.total.inclus,0);assert.equal(x.total.ecart,80000);
  const html=c.panneauHeures358(x);
  assert.match(html,/à vérifier · 800 MRU/);
  assert.doesNotMatch(html,/Incluses dans le net/);
  assert.equal(c.panneauHeures358(c.bilanHeures358(lignes,[])),'');
});
test('Respect du rôle, du mois affiché et des filtres même en cas de réponse tardive',async()=>{
  for(const op of [{VUE:true},{CPY:true},{cpRead339:()=>false},{cpVisible337:()=>false}]){
    let n=0;const c=init({...op,cpHeures354:async()=>{n++;return hs}});
    await c.actualiserHeures358();assert.equal(n,0);
  }
  for(const change of [c=>{c.cpId337=()=>2},c=>{c.UID=2},c=>{c.CPD=[]},c=>{c.panel.isConnected=false}]){
    let resolve;const c=init({cpHeures354:()=>new Promise(r=>resolve=r)});
    const pending=c.actualiserHeures358();change(c);resolve(hs);await pending;
    assert.equal(c.panel.innerHTML,'');
  }
});
test('Une panne de lecture est signalée et peut être relancée',async()=>{
  const c=init({cpHeures354:async()=>{throw Error()}});
  await c.actualiserHeures358();assert.match(c.panel.innerHTML,/Réessayer/);
  c.cpHeures354=async()=>hs;
  await c.ACT.hs358();assert.match(c.panel.innerHTML,/Chauffeurs/);
});
test('Même source que les exports · lecture du 26 au 25 sur les matricules du périmètre',async()=>{
  const c=init(),calls=[];
  const req={};
  for(const k of ['from','select','gte','lte','eq','in'])req[k]=(...args)=>{calls.push([k,...args]);return req};
  req.order=async()=>({data:hs});
  c.sb=req;
  vm.runInNewContext(dist.slice(dist.indexOf('async function cpHeures354('),dist.indexOf('async function cpExcel341(')),c);
  const data=await c.cpHeures354(lignes);
  assert.equal(data.length,5);
  assert.ok(calls.some(x=>x.join()=='from,primes_mois'));
  assert.ok(calls.some(x=>x.join()=='gte,periode,2026-11-26'));
  assert.ok(calls.some(x=>x.join()=='lte,periode,2026-12-25'));
  assert.ok(calls.some(x=>x.join()=='eq,type,Heures supplémentaires'));
});
