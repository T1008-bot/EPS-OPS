'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../../dist/eps-app-v266-1.js'),'utf8');
function part(from,to){
  const i=source.indexOf(from),j=source.indexOf(to,i+from.length);
  assert.ok(i>=0&&j>i,from);
  return source.slice(i,j);
}
const code=[
  part('const volHeureConnue =','function horaires330('),
  part('function plan329(v,a){','function faLire317('),
  part('function heure319(','let veille320='),
  part('function volMesure(v) {','const SJS ='),
  part('const delaiComptoir325=3;','const iconeFA325')
].join('\n');
const jour='2027-01-01', iso=h=>jour+'T'+h+':00Z';
const arr={id:'a',numero:'AF594',sens:'A',provenance_destination:'CDG',source:'prevision',heure_prevue:iso('21:35'),phase:'live',heure_estimee:iso('21:27')};
const dep={id:'b',numero:'AF537',sens:'D',provenance_destination:'CDG',source:'prevision',heure_prevue:iso('23:55')};
const ref={jour:'2026-12-25',numero:dep.numero,sens:'D',station:'CDG',heure_prevue:'23:55'};
const affect={jour,numero:dep.numero,sens:'D',vol_id:dep.id,station:'CDG',statut:'Affectation manuelle',poste:'5',pbb:'5',porte:'G1, G2'};
function engine(alloc=[],vols=[arr,dep]){
  const context={H:36e5,VRD:{},VILLE:{CDG:'Paris'},E:String,vNum:v=>v.numero,nvol:String,vAlias:String,ap:String,
    mchips:()=>'',vCargo:()=>false,ymd:v=>new Date(v).toISOString().slice(0,10),hh:d=>d.toISOString().slice(11,16),
    dmy:d=>new Date(d).toISOString().slice(0,10),Date:class extends Date{static now(){return Date.parse(iso('19:00'))}}};
  vm.runInNewContext(code+'\nthis.volSt=volSt;',context);
  context.VRD.cal=context.calendrier330(alloc,vols);
  context.html=(v,a)=>context.mouvement364(v,a,context.volSt(v,a),'').replace(/<[^>]+>/g,'');
  context.opening=(v,a)=>context.heuresFA325(context.donneesVol325(v,a,context.volHoraire(v,a)||[],context.volSt(v,a),'',v.heure_prevue,''));
  return context;
}
test('Rotation · deux boutons et deux couples statut / horaire, sans doublon',()=>{
  const e=engine([ref]);
  const html=e.listeVols364([{r:[arr,dep]}],()=>null,[]);
  assert.equal((html.match(/data-j="b"/g)||[]).length,3);
  assert.equal((html.match(/<button/g)||[]).length,2);
  assert.match(html.replace(/<[^>]+>/g,''),/AF594En vol•ETA 21:27AF537Indicatif•STD ≈ 23:55CDG → NKC → CDG/);
  assert.doesNotMatch(html,/Live|21:35/);
  assert.match(e.listeVols364([],()=>null,[]),/Aucun vol/);
});
test('Mise à jour du même vol · programmé, estimé puis réel pour les deux sens',()=>{
  const e=engine();
  for(const v of [arr,dep]){
    const x={...v,phase:null,source:'manuel',heure_estimee:null};
    const code=v.sens, h=x.heure_prevue.slice(11,16);
    assert.equal(e.html(x),x.numero+'Prévu•ST'+code+' '+h);
    x.heure_estimee=iso(h.slice(0,2)+':30');
    assert.match(e.html(x),new RegExp('•ET'+code+' '+h.slice(0,2)+':30$'));
    x.heure_reelle=iso(h.slice(0,2)+':34');
    assert.equal(e.html(x),x.numero+(code==='D'?'Parti · en avance':'Atterri')+'•AT'+code+' '+h.slice(0,2)+':34');
  }
});
test('Sans horaire fiable, ni créneau technique ni estimation d’un vol annulé',()=>{
  const e=engine();
  assert.equal(e.html(dep),'AF537À confirmer•—');
  assert.equal(e.html({...arr,statut:'annule'}),'AF594Annulé•—');
  assert.equal(e.html({...arr,statut:'annule',source:'manuel'}),'AF594Annulé•STA 21:35');
  assert.equal(e.html({...arr,heure_estimee:iso('22:18'),source:'manuel'}),'AF594En vol · retard•ETA 22:18');
});
test('Affectation seule · une liaison ne transforme pas le programme indicatif en STD confirmée',()=>{
  const d={...dep,confirme:true}, e=engine([ref,affect]);
  assert.equal(e.volAllocation(d,[ref,affect]),affect);
  assert.equal(e.html(d,affect),'AF537Indicatif•STD ≈ 23:55');
  assert.equal(e.opening(d,affect).valeur,'20:55');
  assert.match(e.opening(d,affect).info,/indicative/);
  assert.equal(engine([affect]).opening(d,affect).valeur,'À confirmer');
  assert.equal(engine([{...ref,station:'LPA'},affect]).html(d,affect),'AF537À confirmer•—');
  assert.equal(e.opening({...d,statut:'annule'},affect),null);
});
test('Le programme daté remplace la proposition, l’ETD ne décale pas l’ouverture',()=>{
  const d={...dep,confirme:true,heure_prevue:iso('23:40'),heure_estimee:iso('23:50'),fr24_reperes:{programme329:{sta:iso('23:40')}}};
  const e=engine([ref,affect],[d]);
  assert.equal(e.html(d,affect),'AF537Prévu•ETD 23:50');
  assert.equal(e.opening(d,affect).valeur,'20:40');
  assert.doesNotMatch(e.opening(d,affect).info,/indicative/);
  const a={...affect,heure_prevue:'01:30'};
  assert.equal(e.opening({...dep,heure_prevue:iso('01:30')},a).valeur,'22:30 · 2026-12-31');
});
