'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.resolve(__dirname,f),'utf8');
function context(){
  const ctx={VUE:null,UID:'a',ME:{role:'direction'},FC:{a:{matricule:'0123'},vis:true,dm:[],dd:[]},
    ACC:{direction:['disc'],superviseur_principal:['disc']},DE_ETAB:['direction','superviseur_principal'],
    discTypes370:{DE:'Demande d’explication',AVT:'Avertissement écrit',MAP:'Mise à pied'},
    dosVis:()=>true,E:String,canCreate367:()=>true,dmAllowed370:()=>true};
  vm.runInNewContext(read('fiche.js'),ctx);
  return ctx;
}
test('Les deux entrées se replient et respectent la visibilité du dossier',()=>{
  const x=context(),s=x.ficheFooter370();
  assert.equal(s.match(/aria-expanded="false"/g).length,2);
  assert.ok(s.includes('Demandes RH')&&s.includes('Discipline'));
  assert.ok(x.ficheMenu370('0123','rh').includes('Demande de transfert'));
  x.VUE=true;assert.doesNotMatch(x.ficheMenu370('0123','disc'),/Mise à pied/);
  assert.doesNotMatch(x.ficheMenu370('0123','rh'),/transfert/);
  x.FC.vis=false;assert.equal(x.ficheFooter370(),'');
});
test('Décision liée à une demande du bon agent sans décision active ni classement',()=>{
  const x=context(), d={id:7,matricule:'0123',type:'DE',de_etape:'signee'};
  x.FC.dd=[d];const ok=()=>x.discPerm370('0123','AVT',7);
  assert.ok(ok());assert.ok(!x.discPerm370('123','AVT',7));
  assert.ok(!x.discPerm370('0123','AVT',7,{...d,matricule:'123'}));
  d.de_etape='redigee';assert.ok(!ok());d.de_etape='refus';assert.ok(ok());
  d.avis_mesure='classement';assert.ok(!ok());d.avis_mesure=null;
  x.FC.dd.push({parent_id:7,statut:'en_attente'});assert.ok(!ok());
  x.FC.dd[1].statut='refuse';assert.ok(ok());
  x.ME.role='superviseur_principal';assert.ok(!ok());d.transmis_a=['a'];assert.ok(ok());
  x.VUE=true;assert.ok(!ok());
});
test('La fiche compilée conserve le panneau de congés et le changement de document',()=>{
  const app=read('../../dist/eps-app-v266-1.js');
  assert.match(app,/conges369\.button\('Congés'/);
  assert.match(app,/function ficheBind370\(/);
  assert.doesNotMatch(app,/\+ Demande \/ justificatif \/ autre/);
  assert.ok(read('../../dist/index.html').includes('id="styles370"'));
});
