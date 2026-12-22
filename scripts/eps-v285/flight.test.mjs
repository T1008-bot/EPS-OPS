import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {display,applyWorker285} from './apply.mjs';

test('PSM, LDM, CPM et décollage, y compris les anciens titres',()=>{
  for(const kind of ['PSM','LDM','CPM']){
    const n={id:12,categorie:'vol',titre:kind+' reçu — NT1804 (GCLP)',corps:'Arrivée prévue à 01:34.',lu:false};
    assert.deepEqual(display.notice(n),{...n,titre:kind+' reçu — NT1804 (LPA)'});
    assert.equal(n.titre,kind+' reçu — NT1804 (GCLP)');
  }
  assert.equal(display.notice({titre:'✈ AT511 a décollé de GMMN'}).titre,'✈ AT511 a décollé de CMN');
  assert.equal(display.notice({titre:'✈ L6115 a décollé de GMMN'}).titre,'✈ L6115 a décollé de CMN');
  assert.equal(display.notice({titre:'PSM reçu — AT511 (CMN)'}).titre,'PSM reçu — AT511 (CMN)');
});

test('rappels et alertes, deux sens et plusieurs escales',()=>{
  assert.equal(display.label({sens:'A',numero:'NT1804',provenance_destination:'gclp'}),'NT1804 (LPA)');
  assert.equal(display.label({sens:'D',numero:'AT510',provenance_destination:'GMMN'}),'AT510 (CMN)');
  assert.equal(display.label({sens:'D',numero:'AT510',provenance_destination:null}),'AT510');
  const n={titre:'Manutention · NT1804 (GCLP)',message:'GCLP → GQNO → GMMN · Départ pour LFPG'};
  assert.deepEqual(display.alert(n),{titre:'Manutention · NT1804 (LPA)',message:'LPA → NKC → CMN · Départ pour CDG'});
  assert.equal(display.notice({categorie:'vol',corps:'Provenance : GOBD · Destination : DXXX'}).corps,'Provenance : DSS · Destination : LFW');
});

test('ne pas inventer de correspondance ni convertir des mots ordinaires',()=>{
  const n={titre:'SM Bagages · relève interrompue',corps:'Déplacement vers PARC',categorie:'info',lien:'profil'};
  assert.deepEqual(display.notice(n),n);
  assert.equal(display.notice({titre:'Vol NT1804 (ZZZZ) · PARC'}).titre,'Vol NT1804 (ZZZZ) · PARC');
  assert.equal(display.notice({titre:'Vol NT1804 (LPA)',corps:null}).corps,null);
});

test('push du worker, destination, lien et compteur conservés',async()=>{
  const handlers={};
  let push,badge,done;
  const self={addEventListener:(type,fn)=>{handlers[type]=fn},
    registration:{showNotification:(title,data)=>{push={title,data}}},
    navigator:{setAppBadge:async n=>{badge=n}}};
  runInNewContext(applyWorker285(readFileSync('sw.js','utf8')),{self});
  const n={titre:'LDM reçu — AT511 (GMMN)',corps:'En provenance de GMMN',lien:'vol:51',id:42,tag:'vol-42',nonlues:4};
  handlers.push({data:{json:()=>n},waitUntil:p=>{done=p}});
  await done;
  assert.equal(push.title,'LDM reçu — AT511 (CMN)');
  assert.equal(push.data.body,'En provenance de CMN');
  assert.equal(push.data.data.lien,n.lien);
  assert.equal(push.data.data.id,n.id);
  assert.equal(push.data.tag,n.tag);
  assert.equal(badge,4);
});
