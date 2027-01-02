'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const ui={ACT:{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'supply366.js'),'utf8'),ui);
const products=new Map([[1,{name:'Javel',u:'Litre'}],[2,{name:'Papier',u:'Colis'}]]);
test('Ville · préremplir le solde de chaque ligne de commande sans arrondir à l’unité',()=>{
 const rows=ui.supplyRows366([{id:11,article_id:1,unite:'litre',quantite:8},{id:12,article_id:2,unite:'Colis',quantite:3}],products,{11:{q:2.75,a:1},12:{q:3,a:2}});
 assert.equal(rows.length,1);
 assert.equal(rows[0].q,5.25);assert.ok(ui.supplyLegal366(rows[0]));
 assert.ok(!ui.supplyLegal366({...rows[0],q:5.251}));
});
test('Ville · contrôler article, unité et choix déjà lié sans deviner de facteur',()=>{
 const rows=ui.supplyRows366([{id:1,article_id:2,unite:'Rouleau',quantite:1},{id:2,unite:'Colis',quantite:3},{id:3,unite:'Colis',quantite:4}],products,{3:{a:2,q:1}});
 assert.equal(rows[0].blocked,true);assert.equal(rows[0].q,0);
 assert.equal(rows[1].missing,true);assert.equal(rows[2].a,2);assert.equal(rows[2].q,3);
 for(const r of rows.slice(0,2))assert.equal(ui.supplyLegal366({...r,q:1}),false);
});
test('Approvisionnement local · rejeter les quantités incohérentes',()=>{
 for(const q of [NaN,-1,Infinity,0.0001,1e12])assert.equal(ui.supplyLegal366({a:1,q}),false);
 assert.equal(ui.supplyLegal366({a:1,q:2.125}),true);
});
