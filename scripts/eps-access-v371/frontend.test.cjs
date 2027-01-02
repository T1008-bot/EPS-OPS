'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),{helper}=require('./frontend.cjs');
function harness(cap,error=false){const fn=new Function('cap','error',`
let UID='u',ME={id:'u',role:'coordinateur_ops'},VUE=false;
const ACC={coordinateur_ops:['shift','compta','pres','mag','magb','mags','magc','maga','cmd']};
const removed=[],localStorage={removeItem:k=>removed.push(k)},VC={compta:'cached'};
const sb={rpc:async(name)=>({data:cap,error:error?{}:null})};
`+helper+`
return {load:epsAccessLoad371,nav:epsAccessNav371,fin:epsAccessFinance371,pmr:epsAccessPmr371,removed,VC,preview:()=>{VUE=true;ME={id:'other',role:'coordinateur_ops'}}};
`);return fn(cap,error)}
test('fulfilled server access result gates full modules and preserves operational request route',async()=>{const x=harness({accounting:false,planningGlobal:true,planningService:null,storesFull:false,pmr:true});await x.load();assert.equal(x.fin(),false);assert.equal(x.pmr(),true);assert.equal(x.nav().includes('compta'),false);assert.equal(x.nav().includes('pres'),true);assert.equal(x.nav().includes('mag'),false);assert.equal(x.nav().includes('magb'),true);assert.deepEqual(x.removed,['vc_compta_u']);assert.equal(x.VC.compta,undefined)});
test('named grant adds routes without role-list inference; preview fails closed',async()=>{const x=harness({accounting:true,planningGlobal:true,storesFull:true,pmr:true});await x.load();assert.equal(x.fin(),true);assert.equal(x.nav().includes('compta'),true);x.preview();assert.equal(x.fin(),false);assert.equal(x.pmr(),false);assert.equal(x.nav().includes('compta'),false)});
test('network capability failure exposes no sensitive modules or cached payroll',async()=>{const x=harness({accounting:true,planningGlobal:true,storesFull:true,pmr:true},true);await x.load();for(const k of ['compta','mag','pres'])assert.equal(x.nav().includes(k),false);assert.equal(x.pmr(),false);assert.equal(x.VC.compta,undefined)});

test('exact existing need notice alone falls back to own request route, not stock overview',()=>{const f=new Function(helper+'\nreturn epsNeedNoticeTarget371;')();const route=(...keys)=>k=>keys.includes(k);assert.equal(f({lien:'mag',ref:'EB-TEST'},route('mag','magb')),'mag');assert.equal(f({lien:'mag',ref:'EB-TEST'},route('magb')),'magb');assert.equal(f({lien:'mag',ref:'123'},route('magb')),'magb');assert.equal(f({lien:'mag',ref:'conso:2027-01-02'},route('magb')),null);assert.equal(f({lien:'mag',ref:'bilanbm:2027-01-02'},route('magb')),null);assert.equal(f({lien:'tach',ref:'123'},route('magb')),null);assert.equal(f({lien:'mag',ref:'EB-TEST'},route()),null)});
