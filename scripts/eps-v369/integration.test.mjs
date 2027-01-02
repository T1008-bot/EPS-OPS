import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {transform369} from './apply.mjs';

const bridge = fs.readFileSync(new URL('./integration.js', import.meta.url), 'utf8');
const json = x => JSON.parse(JSON.stringify(x));
function fixture() {
  const calls = [], opened = [], messages = [], scripts = [], refresh = [];
  let binding;
  const panel = {bind(opts) { binding = opts; }, open(payload) { opened.push(json(payload)); }};
  const ctx = {
    UID: 'test', ME: {role: 'direction'}, VUE: null,
    FC: {vis: true, a: {matricule:'0007'}}, CGW: ['direction','responsable_rh'],
    NAV: 'compta', CPT: 'paie', CPY: false, PAIE: {a:2026,m:12}, ACT: {},
    cpRead339: () => ctx.ME?.role === 'direction',
    cpVisible337: () => !!ctx.visible, visible: true, cpError337: false,
    cpId337: () => JSON.stringify(ctx.PAIE), cpIdle337: async () => {}, cpRev337: 1,
    ntRouteOk: page => page === 'compta' && !ctx.blocked,
    E: s => String(s).replaceAll('"','&quot;').replaceAll('<','&lt;'),
    sb: {rpc: async (func, args) => { calls.push([func,json(args)]); return {data: {ok:true}}; }},
    VC: {compta:'cache'}, localStorage: {removeItem: key => refresh.push(key)}, draw: m => refresh.push(m),
    window: {EPSLeave: panel}, loadXLSX: async () => { ctx.window.XLSX = 'xlsx-ok'; },
    document: {createElement: () => ({remove(){}}), head: {appendChild: script => scripts.push(script)}},
    toast: text => messages.push(text)
  };
  vm.createContext(ctx);
  const api = vm.runInContext(bridge + '\nconges369',ctx);
  return {ctx,api,calls,opened,messages,scripts,refresh,panel,get binding() { return binding; }};
}

test('la case Congés garde le matricule exact, même pour zéro jour, et exclut les lignes administratives', async () => {
  const f = fixture();
  const html = f.api.cell({matricule: '0007', conges:0, nom:'Test "<'});
  assert.match(html,/data-mat="0007"/);
  assert.match(html,/&quot;&lt;/);
  assert.match(html,/>0<\/button>/);
  assert.equal(f.api.cell({matricule:'0007',cle:'adm:2',conges:3}),'3');
  assert.equal(f.api.cell({matricule:null}), '—');
  assert.equal(f.calls.length, 0);
  assert.equal(await f.ctx.ACT.leave369({dataset:{entry:'row',mat:'0007'}}), true);
  assert.deepEqual(f.opened,[{year:2026,month:12,mat:'0007'}]);
  assert.equal(await f.binding.loadXLSX(),'xlsx-ok');
  assert.deepEqual(json(f.binding.context()),{year:2026,month:12});
  assert.deepEqual(await f.binding.call('list',{month:12}),{ok:true});
  assert.deepEqual(f.calls,[['conge_gestion',{p_action:'list',p:{month:12}}]]);
  await f.binding.onSaved({year:2026,month:12});
  assert.equal(f.ctx.cpRev337,2);
  assert.deepEqual(f.refresh,['vc_compta_test',2]);
  assert.equal(f.ctx.VC.compta,undefined);
});

test('entrée Vérifications, erreurs RPC et changement de session', async () => {
  const f = fixture();
  assert.equal(await f.api.open('checks'), true);
  assert.deepEqual(f.opened,[{year:2026,month:12,mode:'checks'}]);
  f.ctx.sb.rpc = async () => ({error:{message:'Accès refusé'}});
  await assert.rejects(f.binding.call('list'),/Accès refusé/);
  const call = f.binding.call;
  f.ctx.UID = 'test-2';
  await assert.rejects(call('list'),/Session modifiée/);
  await f.binding.onSaved({});
  assert.equal(f.refresh.length,0);
});

test('aucun nouvel accès en vue déléguée, annuelle, non autorisée ou sur une paie périmée', async () => {
  for (const change of [{VUE:true},{CPY:true},{blocked:true},{ME:{role:'autre'}},{visible:false},{cpError337:true}]) {
    const f = fixture();
    Object.assign(f.ctx,change);
    assert.equal(await f.api.open('payroll'),false);
    assert.equal(f.opened.length,0);
    assert.equal(f.calls.length,0);
  }
});

test('fiche RH autorisée uniquement pour le matricule courant et le dossier visible', async () => {
  const f = fixture();
  f.ctx.NAV = 'rh';
  f.ctx.ME.role = 'responsable_rh';
  assert.equal(await f.api.open('rh','7'),false);
  assert.equal(await f.api.open('rh',''),false);
  assert.equal(await f.api.open('rh','0007'),true);
  f.ctx.FC.vis = false;
  assert.equal(await f.api.open('rh','0007'),false);
  assert.deepEqual(json(f.api.period(new Date('2026-12-25T20:00Z'))),{year:2026,month:12});
  assert.deepEqual(json(f.api.period(new Date('2026-12-26T00:00Z'))),{year:2027,month:1});
});

test('chargement paresseux, nouvel essai après échec et annulation sur changement de mois', async () => {
  const f = fixture();
  delete f.ctx.window.EPSLeave;
  const first = f.api.open('payroll');
  assert.equal(f.scripts.length,1);
  assert.equal(f.scripts[0].src,'/leave-panel.js?v=369-conges');
  f.scripts[0].onerror();
  assert.equal(await first,false);
  const second = f.api.open('payroll');
  assert.equal(f.scripts.length,2);
  f.ctx.PAIE.m = 11;
  f.ctx.window.EPSLeave = f.panel;
  f.scripts[1].onload();
  assert.equal(await second,false);
  assert.equal(f.opened.length,0);
  assert.equal(await f.api.open('payroll'),true);
  assert.equal(f.opened[0].month,11);
});

test('notification liée à compta, mois précis, aucune redirection si refus ou référence incomplète', async () => {
  const f = fixture();
  const route = transform369('eps-app-v266-2.js',
    'async function route(r,L,ok){const no=()=>false,current=()=>true; if(/^de-avis:\\d+$/.test(r))return await avisRoute367();}');
  const nav = [];
  f.ctx.page = p => {nav.push(p); return true;};
  const run = vm.runInContext(route + '\nroute',f.ctx);
  for (const ref of ['conge:2026-13:0007','conge:2026-11:','conge:2026-11:0007:8','conge:2026-11: 7'])
    assert.equal(await run(ref,'compta',true),false);
  assert.equal(await run('conge:2026-11:0007','rh',true),false);
  assert.equal(await run('conge:2026-11:0007','compta',false),false);
  assert.deepEqual(nav,[]);
  assert.equal(await run('conge:2026-11:0007','compta',true),true);
  assert.deepEqual(nav,['compta']);
  assert.deepEqual(f.opened,[{year:2026,month:11,mat:'0007'}]);
});

test('le build échoue en cas de déplacement des ancrages ou de version de cache incohérente', () => {
  for (const file of ['eps-app-v266-1.js','eps-app-v266-2.js','eps-app-v266-3.js','index.html','sw.js'])
    assert.throws(()=>transform369(file,''),/Point d’intégration|Version de cache/);
});
