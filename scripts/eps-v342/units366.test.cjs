'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const api={ACT:{},ME:{role:'approvisionnement'},MG:[{id:1},{id:2}]};
vm.runInNewContext(read('units366.js'),api);
const calc=(q,out=true,options={})=>api.calculTransfert366({u:'Colis',v:'Rouleau',f:12,reserve:4,q,...options},out);
test('Transfert · deux modes de saisie, une opération identique',()=>{
 const a=calc(2),b=calc(24,false);
 assert.deepEqual(a,b);assert.equal(a.sortie,2);assert.equal(a.entree,24);assert.equal(a.low,false);
 assert.equal(calc(60,false).low,true);
});
test('Transfert · pas de coefficient implicite ni de fraction de boîte',()=>{
 for(const f of [null,0,10000,1.5])assert.match(calc(1,true,{f}).error,/équivalence/);
 assert.match(calc(1,true,{v:''}).error,/Unité/);
 assert.match(calc(25,false).error,/Aucun arrondi/);
 for(const q of [-1,0,null,undefined,0.25,9999999,NaN])assert.ok(calc(q).error);
});
test('Transfert · les mesures conservent trois décimales sans arrondi',()=>{
 const l={identique:true,u:'Litre',v:'Litre',fraction:true,f:1};
 assert.equal(calc(1.125,true,l).entree,1.125);
 assert.equal(calc(1.125,false,l).sortie,1.125);
 assert.ok(calc(1.1256,true,l).error);
 assert.ok(calc(.5,false,{...l,fraction:false}).error);
 assert.ok(calc(1,true,{...l,f:12}).error);
});
test('Transfert · pas de chemin générique avec recopie de la quantité',()=>{
 const out={};
 for(const n of [1,2]){
  const f='dist/eps-app-v266-'+n+'.js';
  if(!fs.existsSync(f))return;
  out[f]=fs.readFileSync(f,'utf8');
 }
 const mag='dist/eps-app-v266-1.js',forms='dist/eps-app-v266-2.js';
 if(!out[forms].includes('function calculTransfert366'))require('./units366.cjs')(out,read);
 assert.match(out[mag],/boutonTransfert366\(M.id\)/);
 assert.doesNotMatch(out[forms],/dest: \["Magasin intérieur \(côté piste\)"/);
 assert.doesNotMatch(out[forms],/PROV = .*\["Magasin extérieur \(réserve\)"/);
 assert.match(api.boutonTransfert366(1),/data-a="transfert366"/);
 api.ME.role='responsable_comptabilite';assert.equal(api.boutonTransfert366(1),'');
});
