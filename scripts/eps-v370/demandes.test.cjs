'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=n=>fs.readFileSync(path.resolve(__dirname,n),'utf8');
const raw=read('../../dist/eps-app-v266-3.js');
const ctxt={E:s=>String(s??'').replaceAll('<','&lt;'),hhmm:()=>'12:00',fd:x=>x};
const line=x=>raw.split('\n').find(l=>l.startsWith(x));
vm.runInNewContext([line('const DML ='),line('const DMRH ='),line('const DMT ='),read('demandes.js'),
  'Object.assign(this,{dmAllowed370,dmSites370,DMT})'].join('\n'),ctxt);
const a={equipe:'Équipe 1',site:'aino_nett',service:'Terminal'};
const sites=ctxt.dmSites370('aino aino_nett aino_manut aino_cabine direction asecna sud global'.split(' ').map(code=>({code,actif:code!=='sud'})));
const valid=(type,rest={})=>({type,date_debut:'2027-01-10',motif:'Démo',...rest});
const check=p=>ctxt.dmCheck370(p,a,sites);
test('Demandes RH · deux permissions avec un choix explicite de rémunération',()=>{
 for(const t of ['permission_jours','permission_depart']){
   const p=valid(t,{heure_depart:'13:40'});
   assert.match(check(p),/solde/);
   for(const regime_solde of ['avec_solde','sans_solde'])assert.equal(check({...p,regime_solde}),'');
   assert.match(check({...p,regime_solde:'inconnu'}),/solde/);
   const initial=ctxt.dmFields370(t,a,sites);
   assert.doesNotMatch(initial,/checked/);
   const extension=ctxt.dmFields370(t,a,sites,{prolonge_de:9,regime_solde:'sans_solde'});
   assert.match(extension,/value="sans_solde" checked/);
   assert.match(extension,/Permission précédente · Sans solde/);
 }
});
test('Congé sans solde · calendrier inclusif et absence de solde implicite',()=>{
 const p=valid('conge_sans_solde',{regime_solde:'avec_solde',date_fin:'2027-01-14',nb_jours:'50'});
 assert.equal(check(p),'');assert.equal(p.regime_solde,'sans_solde');assert.equal(p.nb_jours,'5');
 const single=valid('conge_sans_solde');assert.equal(check(single),'');assert.equal(single.nb_jours,'1');assert.equal(single.date_debut,single.date_fin);
 assert.match(check(valid('conge_sans_solde',{date_fin:'2027-01-01'})),/précède/);
 assert.match(check(valid('conge_sans_solde',{motif:''})),/motif/);
});
test('Transfert · site actif, destination valide et service réellement différent',()=>{
 assert.deepEqual(Array.from(sites,x=>x.code),['aino_nett','direction','asecna']);
 const t=(site_cible,service_cible,params={})=>check(valid('transfert',{site_cible,service_cible,...params}));
 assert.match(t('aino_nett','Nettoyage'),/autre service/);
 assert.match(t('asecna','Transport'),/autre service/);
 assert.match(t('sud','Nettoyage'),/actif/);
 assert.match(t('direction','Administration',{date_debut:''}),/date/);
 assert.equal(t('direction','Administration'),'');
 assert.equal(t('aino_nett','Manutention bagages'),'');
 assert.equal(t('asecna','Nettoyage'),'');
 assert.equal(ctxt.dmOrigin370({site:'aino_manut'}).service,'Manutention bagages');
 assert.equal(ctxt.dmOrigin370({service:'Encadrement Manutention'}).service,'Manutention bagages');
 assert.equal(ctxt.dmOrigin370({equipe:'ASECNA Nettoyage'}).site,'asecna');
 assert.equal(ctxt.dmOrigin370({equipe:'Chauffeurs'}).service,'Transport');
 assert.equal(ctxt.dmOrigin370({equipe:'Cuisine'}).service,'Cuisine / restauration');
 assert.equal(ctxt.dmOrigin370({service:'Unité désinfection'}).service,'Désinfection');
});
test('Demandes RH · accès et documents conservés',()=>{
 for(const t of ['transfert','conge_sans_solde','permission_jours','permission_depart','avance','pret','anticipation_conge']){
   assert.ok(ctxt.DMT[t]);assert.equal(ctxt.dmAllowed370('superviseur_principal',t),true);
   assert.equal(ctxt.dmAllowed370('assistante_rh',t),false);
   assert.equal(ctxt.dmAllowed370('responsable_comptabilite',t),false);
 }
 assert.equal(ctxt.dmAllowed370('assistante_rh','justificatif'),true);
 assert.equal(ctxt.dmAllowed370('agent','justificatif'),false);
 assert.equal(ctxt.dmAllowed370('direction','inconnu'),false);
 assert.match(raw,/function demQuick370\(mat,typ\)/);
 assert.match(raw,/prolonge_de: d.id, regime_solde:d.regime_solde/);
});
test('Récapitulatif avant signature · destinataire, régime et saisie échappée',()=>{
 const p=valid('transfert',{site_cible:'direction',service_cible:'Administration',motif:'<test>'});
 const h=ctxt.dmReadback370(p,a,sites,[]);
 assert.match(h,/Administration/);assert.match(h,/Nettoyage/);assert.match(h,/&lt;test/);
 assert.match(ctxt.dmReadback370(valid('permission_jours',{regime_solde:'sans_solde'}),a,sites,[]),/Sans solde/);
});
