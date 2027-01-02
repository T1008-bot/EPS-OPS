'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const read=f=>fs.readFileSync(f,'utf8');
const fiche='dist/eps-app-v266-1.js',rh='dist/eps-app-v266-2.js';
const app={[fiche]:read(fiche),[rh]:read(rh)};
const part=(s,start,end)=>{
  const i=s.indexOf(start),j=s.indexOf(end,i);
  assert.ok(i>=0&&j>i,start);
  return s.slice(i,j);
};
const agents=[
  ['Manutention 3','Manutention'],['Manutention 1','Manutention'],['Manutention 2','Manutention'],
  ['Manutention 1','Encadrement Manutention'],['Manutention (rotatif)','Manutention'],
  ['Équipe 2','Terminal'],['Équipe 4','GSE'],['Équipe 1','Terminal'],['Équipe 3','Terminal'],
  ['ASECNA Nettoyage','Nettoyage','asecna'],['Chauffeurs','Chauffeurs'],
  ['Équipe ville','Entretien','enajm'],['Équipe <B>','Entretien','autre'],
  ['Confidentiel','Hors périmètre','prive']
].map(([equipe,service,site],i)=>({equipe,service,site,nom:'Fictif '+i,matricule:String(i)}));

function create(){
  const select={dataset:{service:''},innerHTML:''};
  const s={AG:agents,SE:{},siteOk:()=>true,agVis:a=>a.site!=='prive',siteNom:v=>v,N:x=>x.toLowerCase(),select,
    F:{eq:'',sv:'',q:'',st:'',bd:''},SF:{dp:'',g:'',sv:'',seuil:'1'},RHF:{site:'aino',sv:''},ACT:{},
    V:{},BOOT:Promise.resolve(),RH310:{load:async()=>{}},EQS:[],head:()=>'',infosCard:async()=>'',demCard:async()=>'',
    CLL:[],AGW:[],ME:{role:'direction'},ACC:{direction:[]},epsAccessNav371:()=>[],navGo(){},lab(){},supN:()=>false,
    $:key=>key==='select[data-f="eq"]'?select:{},eT:()=>s.flt().map(a=>a.matricule).join(','),
    skp:()=>'',sfLab:()=>'',sfPer:()=>({d:'debut',f:''}),fd:x=>x,
    PSD:{per:'debut|',t:Date.now(),sui:{},dcn:{},rows:agents.map(a=>({matricule:a.matricule,statut:'nj',jour:'2027-01-01'}))}};
  vm.runInNewContext([
    part(app[fiche],'const E = s =>','\n'),part(app[fiche],'const setEl =','\n'),
    part(app[fiche],'function codeEquipe360(','const aBadge ='),
    part(app[fiche],'V.eff = async () => {','/* ---------- Situations à suivre'),
    part(app[fiche],'const eqLab = g =>','const anc ='),
    part(app[fiche],'async function presSuivi()', '\n}')+'\n}',
    part(app[rh],'Object.assign(ACT, { rhenc(b)','document.addEventListener("change"'),
    'Object.assign(this,{flt,setEl});'
  ].join('\n'),s);
  s.service=v=>{s.F.sv=v;s.setEl();return labels(select.innerHTML)};
  return s;
}
const labels=html=>[...html.matchAll(/<option value="[^"]+"[^>]*>([^<]+)<\/option>/g)].map(x=>x[1]);
const choix=html=>[...html.matchAll(/data-k="g" data-v="[^"]+">([^<]+)<\/button>/g)].map(x=>x[1]);

test('Annuaire · service en premier, équipes réelles, périmètre et sélection cohérents',async()=>{
  const s=create(),html=await s.V.eff();
  assert.ok(html.indexOf('data-f="sv"')<html.indexOf('data-f="eq"'));
  assert.doesNotMatch(html,/Confidentiel|Hors périmètre|<B>/);
  assert.match(html,/Équipe &lt;B&gt;/);
  assert.deepEqual(s.service('@M'),['M1','M2','M3']);
  assert.match(s.select.innerHTML,/value="Manutention 2">M2/);
  assert.equal(s.flt().length,5,'rotation et encadrement dans la vue du service');
  s.F.eq='Manutention 1';
  assert.equal(s.flt().length,2);
  s.F.q='fictif';
  assert.deepEqual(s.service('@N'),['N1','N2','N3','N4']);
  assert.equal(s.F.eq,'');
  assert.equal(s.F.q,'fictif');
  assert.equal(s.flt().length,4);
  assert.deepEqual(s.service('Nettoyage'),['N1','N2','N3','N4']);
  assert.deepEqual(s.service('Manutention'),['M1','M2','M3']);
  assert.deepEqual(s.service('@site:asecna'),['ASECNA Nettoyage']);
  assert.equal(s.flt()[0].site,'asecna');
  assert.deepEqual(s.service('@site:enajm'),['Équipe ville']);
  assert.deepEqual(s.service('Chauffeurs'),['Chauffeurs']);
  assert.deepEqual(s.service('Terminal'),['N1','N2','N3']);
  s.F.eq='Équipe 3';
  assert.deepEqual(s.service('@N'),['N1','N2','N3','N4']);
  assert.equal(s.F.eq,'Équipe 3');
  assert.ok(s.service('').includes('M3'));
});
test('Visibilité · rôles et sites restent limités pour les équipes et les résultats',async()=>{
  const s=create();
  s.siteOk=a=>a.site==='asecna';
  const html=await s.V.eff();
  assert.doesNotMatch(html,/value="@M"|value="@N"|Terminal|ENAJM/);
  assert.deepEqual(labels(part(html,'data-f="eq"','</select>')),['ASECNA Nettoyage']);
  assert.equal(s.flt().length,1);
  assert.equal(s.flt()[0].site,'asecna');
});
test('Tableau RH · transmission du service choisi à l’annuaire et au suivi',async()=>{
  const s=create();
  s.RHF.sv='M';
  s.ACT.rhgo({dataset:{k:'eff'}});
  const html=await s.V.eff();
  assert.equal(s.F.sv,'@M');
  assert.deepEqual(labels(part(html,'data-f="eq"','</select>')),['M1','M2','M3']);
  s.RHF.site='asecna';
  s.ACT.rhgo({dataset:{k:'eff'}});
  assert.equal(s.F.sv,'@site:asecna');
  s.ACT.rhgo({dataset:{k:'pres'}});
  assert.equal(s.SF.dp,'@site:asecna');
  const suivi=await s.presSuivi();
  assert.deepEqual(choix(suivi),['ASECNA Nettoyage']);
  assert.match(suivi,/Fictif 9/);
  assert.doesNotMatch(suivi,/Fictif 1</);
});
test('Site sans personnel · aucun retour implicite à tous les services',async()=>{
  const s=create();
  s.RHF.site='chn';
  s.ACT.rhgo({dataset:{k:'eff'}});
  const html=await s.V.eff();
  assert.match(html,/value="@site:chn" selected/);
  assert.deepEqual(labels(part(html,'data-f="eq"','</select>')),[]);
  assert.equal(s.flt().length,0);
});
test('Suivi · les groupes 1 à 3 respectent le service, ASECNA reste distinct',async()=>{
  const s=create();
  s.SF.dp='Manutention';
  assert.deepEqual(choix(await s.presSuivi()),['M1','M2','M3']);
  s.SF.dp='Nettoyage';
  const h=await s.presSuivi();
  assert.deepEqual(choix(h),['N1','N2','N3','N4']);
  assert.doesNotMatch(h,/Fictif 9</);
  s.SF.g='Journée (N4)';
  const n4=await s.presSuivi();
  assert.match(n4,/Fictif 6</);
  assert.doesNotMatch(n4,/Fictif 5</);
});
