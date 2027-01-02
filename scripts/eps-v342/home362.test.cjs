'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const s=fs.readFileSync('dist/eps-app-v266-3.js','utf8');
const part=(a,b)=>{
  const i=s.indexOf(a),j=s.indexOf(b,i);
  assert.ok(i>=0&&j>i,a);
  return s.slice(i,j);
};
const src=[
  part('const NUMF =','let cpQueue337'),
  part('const cpMissing349','let PATEL = null;'),
  part('const PB = [["nett"','document.addEventListener("change", e => { if (e.target.id == "psel")'),
  part('function cpRender337(','/* Entrée :')
].join('\n');
const ligne=(id,site,groupe,fonction,net=5000)=>({
  cle:String(id),matricule:id,site,groupe,fonction,nom:'Agent '+id,
  salaire_base:net,net,observation:'Commentaire '+id,prime:0,jours_retenus:0
});
function demo(){
  const rows=[
    ligne(1,'aino_nett','Équipe 4','Agent'),
    ligne(2,'aino_nett','Chauffeurs','Chauffeur'),
    ligne(3,'aino_nett','Équipe 4','Chef d’équipe'),
    ligne(4,'aino_nett','Superviseurs nettoyage','Superviseur nettoyage'),
    ligne(5,'aino_manut','Manutention (rotatif)','Chef d’équipe'),
    ligne(6,'aino_manut','Manutention 2','Agent'),
    ligne(7,'direction','Opérations','Superviseur principal'),
    ligne(8,'direction','Opérations','Responsable des opérations'),
    ligne(9,'direction','Opérations','Directeur des opérations'),
    ligne(10,'direction','Opérations','Coordinateur des opérations'),
    ligne(11,'asecna','ASECNA Nettoyage','Agent'),
    ligne(12,'asecna','ASECNA Manutention','Agent'),
    ligne(13,'direction','Bureau','Comptable'),
    ligne(14,'chn','CHN','Agent'),
    ligne(15,'petrole','Pétrole','Agent'),
    ligne(16,'aino_nett','Autres','Remplaçant',0)
  ];
  rows[15].conge349={libelle:'Déjà rémunéré',deduction:5000};
  const c={
    E:x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),
    PGO:{},PSEL:'tout',CPY:false,PAIE:{a:2027,m:1},VUE:false,MOIS:['Janvier'],ME:{role:'responsable_comptabilite'},
    today:()=>'2027-01-02',PATEL:{},AG:[],STAT:{},siteNom:x=>x,fd:x=>x,cpMoney337:x=>x,cpRead339:()=>true,
    cpId337:()=>[c.PSEL,c.CPY,c.PAIE.a,c.PAIE.m].join(':'),cpPanel346:()=>'Validation mensuelle',
    zoneSolde355:()=>'<details><summary>Récapitulatif</summary></details>',
    lignesVisibles359:x=>x,suiviVisible362:()=>!c.CPY&&!c.VUE,
    suiviLigne362:x=>({realise:x.cle==='1'?x.net:0,observation:x.net?'Note <test':'Congé'})
  };
  Object.assign(c,{UID:'test',ACT:{},ntRouteOk:()=>true});
  vm.runInNewContext(fs.readFileSync('scripts/eps-v369/integration.js','utf8'),c);
  vm.runInNewContext(src,c);
  const render=()=>c.cpRender337(c.cpFilter349(rows),{data:[{matricule:1,fin_essai:'2027-01-29'}]}).split('</style>').pop();
  return {rows,c,render};
}
const ids=rr=>Array.from(rr,x=>x.matricule);
test('Accueil · Tous les sites figure en tête des cinq choix, les listes restent fermées',()=>{
  const {render}=demo(),html=render();
  assert.deepEqual([...html.matchAll(/data-key="(\w+)"/g)].map(m=>m[1]),['tout','nett','manut','asecna','ville']);
  assert.match(html,/Paie par service.*data-a="cp362All".*Tous les sites/);
  assert.match(html,/Suivi de paie/);
  assert.match(html,/Renforts.*Heures supplémentaires incluses.*Primes, frais et retenues/);
  assert.doesNotMatch(html,/Primes, HS|data-cp-row=|<details[^>]* open|Mois de paie/);
  assert.ok(html.endsWith('<details><summary>Récapitulatif</summary></details>'));
});
test('Accueil · encadrement, opérations, ASECNA et ville sans doublon ni perte',()=>{
  const {rows,c}=demo(),copy=JSON.stringify(rows);
  const blocs=c.servicesPaie362(rows);
  const groups=Object.fromEntries(blocs.flatMap(b=>b.groupes.map(g=>[g.key,ids(g.rows)])));
  assert.deepEqual(groups.nc,[4,3]);
  assert.deepEqual(groups.n4,[1,2]);
  assert.deepEqual(groups.mc,[5]);
  assert.deepEqual(groups.m2,[6]);
  assert.deepEqual(groups.ops,[9,10,8,7]);
  assert.deepEqual(groups.an,[11]);
  assert.deepEqual(groups.am,[12]);
  assert.deepEqual(groups.dir,[13]);
  assert.deepEqual(ids(blocs.flatMap(b=>b.rows)).sort((a,b)=>a-b),ids(rows));
  c.PSEL='manut';assert.deepEqual(ids(c.cpFilter349(rows)),[5,6,7,8,9,10]);
  c.PSEL='ville';assert.deepEqual(ids(c.cpFilter349(rows)),[13,14,15]);
  c.PSEL='site:chn';assert.deepEqual(ids(c.cpFilter349(rows)),[14]);
  assert.equal(JSON.stringify(rows),copy);
});
test('Grille · montants, notes, saisie, détail mobile et droits de consultation',()=>{
  const {rows,c,render}=demo();
  render();c.PGO.page362='all';
  const html=render();
  assert.equal((html.match(/data-cp-row=/g)||[]).length,rows.length);
  assert.match(html,/<th>Net estimé<\/th><th>Réalisé<\/th><th>Observation<\/th><th>Téléphone/);
  assert.match(html,/<th>Primes et frais<\/th>/);
  assert.match(html,/data-a="suivi362" data-cle="1"/);
  assert.match(html,/Note &lt;test.*data-cf="observation" value="Commentaire 1"/);
  assert.match(html,/data-note362>Congé/);
  assert.match(html,/data-a="cp362Expand"/);
  assert.doesNotMatch(html,/data-label="undefined"|Primes, HS|primes, HS/);
  c.VUE=true;
  const read=render();
  assert.doesNotMatch(read,/data-a="suivi362"|class="cpi"/);
  assert.match(read,/Commentaire 1/);
});
test('Navigation · équipe 4 et chauffeurs en deux listes, congés et essais sur demande',()=>{
  const {c,render}=demo();
  render();Object.assign(c.PGO,{page362:'grid',bloc362:'nett',equipe362:'n4'});
  assert.match(render(),/data-cp-row="1"/);
  assert.doesNotMatch(render(),/data-cp-row="2"/);
  c.PGO.chauffeurs362=true;
  assert.match(render(),/data-cp-row="2"/);
  assert.doesNotMatch(render(),/data-cp-row="1"/);
  c.PGO.page362='leaves';assert.match(render(),/Déjà rémunéré/);
  c.PGO.page362='trials';assert.match(render(),/2027-01-29/);
  c.PAIE.m=2;assert.doesNotMatch(render(),/2027-01-29/);
});
