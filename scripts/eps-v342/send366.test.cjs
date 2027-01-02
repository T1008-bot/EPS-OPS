'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const src=require('node:fs').readFileSync(__dirname+'/send366.js','utf8');
const articles=new Map([[1,{unite:'colis'}],[2,{unite:'carton'}]]);
const stocks=new Map([[1,6],[2,0]]);
const eb={statut:'approuve',magasin_id:1,article_id:1,id:101,unite:'colis',quantite:10,qte_servie:0};
const eng={N:s=>s.toLowerCase(),rxRound:x=>Math.round(x*1000)/1000,UID:'u',ME:{role:'approvisionnement'},DOT_PREP:['approvisionnement'],VUE:null};
vm.runInNewContext(src+'\nObject.assign(this,{sendAllowed366,sendReady366,sendPlan366,sendGroup366,sendWorth366})',eng);
test('Unité commune des deux magasins prioritaire sur le catalogue',()=>{
 const a={id:1,unite:'Rouleau'},units=new Map([['3/1','Colis'],['1/1','colis']]);
 const ok=eng.sendArticle366(a,units);
 assert.equal(ok.unite,'Colis');assert.equal(ok.unitConflict366,false);
 units.delete('1/1');assert.equal(eng.sendArticle366(a,units).unitConflict366,true);
});
const plan=(bs,select)=>eng.sendPlan366(bs,articles,stocks,select);
test('Ville • servir uniquement les quantités approuvées et disponibles',()=>{
 const {lines}=plan([eb,{...eb,id:102,article_id:2,unite:'carton'},{...eb,id:103,statut:'demande'}]);
 assert.equal(lines.get(1).need,10);assert.equal(lines.get(1).qty,6);assert.equal(lines.get(2).qty,0);
 assert.equal(plan([{...eb,qte_servie:4,reserved366:3,transit366:2}]).lines.get(1).qty,3);
 assert.equal(eng.sendReady366({...eb,qte_servie:10}),false);
});
test('Ville • un article répété est regroupé, les sélections individuelles sont conservées',()=>{
 const {lines}=plan([{...eb,quantite:4.125},{...eb,quantite:2,id:102}],new Set([101]));
 assert.equal(lines.size,1);assert.equal(lines.get(1).qty,4.125);assert.equal(lines.get(1).need,6.125);
 assert.equal(eng.sendWorth366(2.0001),false);assert.equal(eng.sendWorth366(2.001),true);
 assert.equal(eng.sendWorth366(NaN),false);assert.equal(eng.sendWorth366(-1),false);
});
test('Ville • aucune assimilation implicite des unités, articles absents ou sites non concernés',()=>{
 const {lines,issues}=plan([{...eb,unite:'carton'},{...eb,article_id:9876},{...eb,magasin_id:9}]);
 assert.equal(lines.size,0);assert.equal(issues.length,3);
 assert.notEqual(eng.sendGroup366(eb),eng.sendGroup366({...eb,groupe:'101'}));
});
test('Ville • préparation réservée au rôle habilité en mode écriture',()=>{
 assert.equal(eng.sendAllowed366(),true);eng.VUE='autre';assert.equal(eng.sendAllowed366(),false);
 eng.VUE=null;eng.ME.role='chef_nettoyage';assert.equal(eng.sendAllowed366(),false);
});
