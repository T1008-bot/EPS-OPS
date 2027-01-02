'use strict';
const fs=require('node:fs'),test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const src=fs.readFileSync('scripts/eps-v342/appro367.js','utf8');
const ctx={ACT:{},rxName:l=>l.nom,rxUnit:l=>l.unite,rxPart:()=>'',rxRound:n=>n,nf:String};
vm.runInNewContext(src,ctx);
const d={id:21,lignes:[{a:4,nom:'Papier',acc:6,unite:'colis'},{a:2,acc:4}]};
test('Une deuxième décharge reprend le solde et conserve le bon initial',()=>{
 const view=ctx.apIncoming367(d,{version:1,restant:{4:2}});
 assert.equal(view.lignes.length,1);assert.equal(view.lignes[0].acc,2);
 assert.equal(view.lignes[0].expedie,6);assert.equal(d.lignes[0].acc,6);
 assert.notEqual(view.id,ctx.apIncoming367(d,{version:0,restant:{4:6}}).id);
});
test('Récapitulatif du surplus limité au crédit immédiat',()=>{
 const view=ctx.apIncoming367(d,{version:0,restant:{4:6}});
 const txt=ctx.apReview367(view,{4:{recu:9,motif:'surplus',parts:[{mode:'ext',q:9}]}});
 assert.match(txt,/Réserve 6/);assert.match(txt,/Surplus isolé 3/);
});
test('Les points d’entrée et les contrôles de réception sont intégrés à la compilation',()=>{
 const file=i=>fs.readFileSync('dist/eps-app-v266-'+i+'.js','utf8');
 assert.match(file(1),/apActions367\(0\)/);assert.match(file(2),/apBind367\(d,incoming367,ap\)/);
 assert.match(file(3),/appro_preparer366/);assert.match(file(4),/appro_decider367/);
});
