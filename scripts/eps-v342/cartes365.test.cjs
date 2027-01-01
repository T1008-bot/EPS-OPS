'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'../../dist/eps-app-v266-1.js'),'utf8');
function part(start,end){
  const i=src.indexOf(start),j=src.indexOf(end,i+1);
  assert.ok(i>=0&&j>i,start);
  return src.slice(i,j);
}
const code=[
 part('const nvol =','\n'),
 part('const vAlias =','\n'),
 part('const volHeureConnue =','function horaires330('),
 part('function plan329(v,a){','function faLire317('),
 part('function volMesure(v) {','const SJS ='),
 part('function heure319(','let veille320='),
 part('const delaiComptoir325=3;','const iconeFA325'),
 part('function droitFA365()','async function editerFA365('),
 part('function importFA365(','let retourInterne365=')
].join('\n');
const jour='2027-01-01',iso=h=>jour+'T'+h+':00Z';
const dep={id:'d',numero:'AF537',heure_prevue:iso('23:55'),sens:'D',provenance_destination:'CDG',source:'prevision'};
const ref={jour:'2026-12-25',numero:dep.numero,sens:'D',station:'CDG',heure_prevue:'23:55'};
const aff={...ref,jour,id:'one',vol_id:'d',revision:'v1',poste:'5',porte:'G1, G2'};
function engine(){
 const e={ME:{role:'direction'},VR:['direction'],VUE:null,H:36e5,VRD:{},vCargo:()=>false,vCpx:()=>'',vCie:()=>'',ap:String,E:String,
   ids324:list=>list.flatMap(v=>[v.id,...(v.alias324||[])]),ymd:v=>new Date(v).toISOString().slice(0,10),
   hh:d=>d.toISOString().slice(11,16),dmy:v=>new Date(v).toISOString().slice(0,10),
   Date:class extends Date{static now(){return Date.parse(iso('19:00'))}}};
 vm.runInNewContext(code,e);
 e.VRD.cal=e.calendrier330([ref],[dep]);
 return e;
}
test('La fiche ne propose l’éditeur qu’en écriture et si la lecture a réussi',()=>{
 const e=engine(),cmd=()=>e.commandeFA365([dep],[],null,[null]);
 assert.match(cmd(),/Créer la carte/);
 assert.match(e.commandeFA365([dep],[aff],null,[aff]),/Modifier/);
 assert.equal(e.commandeFA365([dep],[],Error('réseau'),[null]),'');
 e.VUE={};assert.equal(cmd(),'');e.VUE=null;e.ME.role='lecture';assert.equal(cmd(),'');
});
test('Une seule carte par mouvement, y compris les alias radar et les dates voisines',()=>{
 const e=engine(),alias={...dep,alias324:['radar']};
 const attached={...aff,jour:'2027-01-02',vol_id:'radar'};
 assert.equal(e.volAllocation(alias,[attached]),attached);
 assert.equal(e.volAllocation(dep,[attached]),null);
 assert.match(e.probleme365([alias],[aff,attached]),/doublons/);
 assert.match(e.probleme365([{...dep,statut:'annule'}],[]),/annulé/);
 assert.match(e.probleme365([dep],[{...aff,vol_id:'autre'}]),/vérifier/);
});
test('L’import ignore les lignes identiques et interrompt les variantes contradictoires',()=>{
 const e=engine();
 assert.equal(e.importFA365([aff,{...aff,numero:'AF 0537'}]).length,1);
 assert.equal(e.importFA365([{...aff,numero:'SIV372'},{...aff,numero:'D0372'}]).length,1);
 assert.equal(e.importFA365([ref,aff]).length,2);
 assert.throws(()=>e.importFA365([aff,{...aff,poste:'7'}]),/doublon/);
});
test('Création sans allocation, synchronisation et ouverture explicitement fixée',()=>{
 const e=engine();
 const init=e.preparer365([dep],[]).legs[0];
 assert.equal(e.heuresFA325(init).heure,'20:55');
 assert.equal(init.etat,'Indicatif');
 const update=e.preparer365([{...dep,heure_estimee:iso('23:57')}],[{...aff,heure_prevue:'23:40',ouverture_manuelle:'20:15'}]).legs[0];
 assert.equal(update.prefixe,'ETD');assert.equal(update.heure,'23:57');
 assert.equal(e.heuresFA325(update).heure,'20:40');
 assert.equal(e.heuresFA325(update,update.ouvertureEPS).info,'Heure enregistrée');
 assert.equal(e.heuresFA325(update,'20:20').info,'Saisie pour ce partage');
});
test('Révision initiale transmise sans écrire les horaires du vol',()=>{
 const e=engine();
 const [row]=e.lignesFA365([{vol_id:'d',poste:'6'}],[dep],[aff]);
 assert.equal(row.revision,'v1');assert.equal(row.allocation_id,'one');
 assert.equal(row.poste,'6');assert.equal(row.jour,jour);
 assert.equal(Object.keys(row).some(k=>k.startsWith('heure_')),false);
 assert.match(e.erreurFA365({message:'FA365_CONFLIT'}),/Conflit/);
});
