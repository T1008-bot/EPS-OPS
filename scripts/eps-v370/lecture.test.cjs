'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=k=>fs.readFileSync(path.resolve(__dirname,'../../dist/eps-app-v266-'+k+'.js'),'utf8');
const a=read(1),b=read(2),s=read(3);
const section=(source,from,to)=>{
  const i=source.indexOf(from),j=source.indexOf(to,i);
  assert.ok(i>=0&&j>i,from);return source.slice(i,j);
};
const one=k=>s.split('\n').find(l=>l.startsWith(k));
const source=[
  section(s,'const DML =','/* photo de l’agent'),
  section(s,'function dmRead370(','async function dmRefresh348('),
  section(a,'function ficheHist()','const renLab ='),
  section(s,'async function demOpen(id, mat)','Object.assign(ACT,'),
  one('const apAbs ='),
  'Object.assign(this,{DMP,dmLi,apAbs,getD:()=>DMO.d})'
].join('\n');
const sample=(type,extra={})=>({
  type:'autre',nature:'demande',sous_type_rh:type,statut:'en_attente',created_at:'2027-01-01',date_debut:'2027-01-02',
  id:17,matricule:'09',agent_nom:'Agent fictif',ref:'REF-TEST',...extra
});
const tr=sample('transfert',{nom_site_origine:'AINO',service_origine:'Nettoyage',nom_site_cible:'<Site>',service_cible:'Administration',motif:'Projet <test>'});
const css=sample('conge_sans_solde',{statut:'validee',date_fin:'2027-01-07',nb_jours:6,regime_solde:'sans_solde',integre_le:'2027-01-01',val_le:'2027-01-01'});
const per=sample(null,{type:'permission_jours',regime_solde:'avec_solde'});
function ctx(){
  const env={UID:'me',VUE:null,ME:{role:'responsable_ops'},AG:[],FC:{a:{matricule:'09'}},
    today:()=> '2027-01-03',fd:String,dmy:String,hm:()=> '10:00',mru:String,
    ymd:t=>new Date(t).toISOString().slice(0,10), E:v=>String(v??'').replaceAll('<','&lt;').replaceAll('>','&gt;'),
    sb:{},APAB:[],APCG:[],equipeNomLong:String,mdOpen:h=>env.html=h,mdClose(){},dmJustifier348(){},$:()=>({}),
    document:{createElement:()=>({style:{}})}, LG_EPS:'',h2pLoad:async()=>{},h2pBlob:async el=>el.innerHTML,pdfLivrer:async html=>env.pdf=html,
    sigPad:()=>({}),toast:msg=>env.msg=msg};
  vm.runInNewContext(source,env);
  return env;
}
test('Décodage limité aux deux sous-types RH et sans modification des anciens documents',()=>{
 const c=ctx();
 for(const d of [tr,css]){
  const r=c.dmRead370(d);
  assert.equal(r.type,d.sous_type_rh);assert.equal(d.type,'autre');assert.equal(c.dmRead370(r),r);
 }
 for(const d of [{...tr,nature:'document'},{...tr,type:'pret'},sample('inconnu'),sample(null)])assert.equal(c.dmRead370(d),d);
 assert.match(c.dmLabel370(per),/Avec solde/);
 assert.match(c.dmLabel370({...per,type:'permission_depart',regime_solde:'sans_solde'}),/Sans solde/);
 assert.match(c.dmLabel370({...per,regime_solde:null}),/non précisé/);
});
test('Fiche, historique, pièces et synthèse distinguent les transferts des absences',()=>{
 const c=ctx(),rows=[tr,css,per];
 c.FC.dm=rows.map(c.dmRead370);
 const h=c.demListe(rows);
 assert.match(h,/Transferts \(1\)/);assert.match(h,/En cours \(1\)/);assert.match(h,/En attente de validation \(1\)/);
 assert.match(h,/&lt;Site&gt;/);assert.doesNotMatch(h,/<Site>|Autre document/);
 assert.match(c.ficheHist().find(x=>x.t.includes('transfert')).l,/Nettoyage → <Site> · Administration/);
 assert.match(c.ficheDocs().map(x=>x.h).join(' '),/Avec solde/);
 assert.match(c.dmFicheStat370(c.FC.dm),/Congé sans solde/);
 assert.match(b,/Dm = .*map\(dmRead370\)/);assert.match(b,/E\(dmLabel370\(x\)\)/);
});
test('Calendrier inclusif du congé et prolongation, sans bloquer la date de transfert',async()=>{
 const c=ctx();
 const api={select(){return this},eq(){return this},in(){return this},or(f){this.filter=f;return this},data:[tr,css]};
 c.sb.from=t=>t==='demandes_agent'?api:{...api,data:[]};
 const dates=await c.dmBloques('09');
 assert.match(api.filter,/sous_type_rh.eq.conge_sans_solde/);
 assert.equal(Object.keys(dates).length,6);assert.match(dates['2027-01-02'],/congé sans solde/i);
 assert.equal(c.dmExtend370(c.dmRead370(css)),true);
 assert.equal(c.dmExtend370(c.dmRead370({...tr,statut:'validee'})),false);
 c.VUE={};assert.equal(c.dmExtend370(c.dmRead370(css)),false);
 c.APAB=[c.dmRead370(css)];assert.equal(c.apAbs('09').lib,'congé sans solde');
 assert.ok(c.DMP.includes('conge_sans_solde'));assert.ok(!c.DMP.includes('transfert'));
});
test('Détail, signatures et PDF affichent les mêmes données RH et échappent les saisies',async()=>{
 const c=ctx();
 for(const [d,expected] of [[tr,/&lt;Site&gt; · Administration/],[css,/congé sans solde/i],[per,/Avec solde/],[{...per,regime_solde:null},/non précisé/]]){
  c.sb.from=()=>({select(){return this},eq(){return this},data:[],maybeSingle:async()=>({data:d})});
  await c.demOpen(17);assert.match(c.html,expected);assert.equal(c.getD().type,d.sous_type_rh||d.type);
  if(d===tr)assert.doesNotMatch(c.html,/demret|demprol|<Site>|<test>/);
  if(d===css){assert.match(c.html,/demret/);assert.match(c.html,/demprol/);assert.doesNotMatch(c.html,/intégrée à la situation de présence et à la paie/i)}
  c.demSigner('agent');assert.match(c.html,expected);
  await c.demPDF();assert.match(c.pdf,expected);assert.doesNotMatch(c.pdf,/<Site>|<test>|Autre document/);
  if(d===tr){assert.match(c.pdf,/Date souhaitée/);assert.equal(c.pdf.split('Nettoyage').length,2)}
 }
});
test('Planning Excel · seule une section contenant un congé sans solde change d’intitulé',()=>{
 const env={AG:[{matricule:'09',nom:'Test',equipe:'Équipe 1',site:'aino_nett'}],MOIS:['Janvier'],ACT:{},window:{},document:{addEventListener(){}},N:x=>String(x).toLowerCase()};
 vm.runInNewContext(section(s,'function cgXlsx(','/* PDF des rapports Jotform'),env);
 const cells=new Map(),ws={getColumn:()=>({}),getRow:r=>({getCell:c=>ws.getCell(r,c)}),getCell(r,c){
   const k=r+':'+c;if(!cells.has(k))cells.set(k,{});return cells.get(k);
 },mergeCells(){}};
 const group=env.cgPlan([{...css,type:'sans_solde',statut:'valide'}],2027,1);
 assert.equal(group.net.length,1);assert.equal(group.net[0].jours,6);
 env.cgXlsx({Workbook:class{addWorksheet(){return ws}}},group);
 const values=Array.from(cells.values(),c=>c.value);
 assert.ok(values.includes('Sans solde'));assert.ok(values.some(v=>/^Planning des congés — Nettoyage/.test(v)));
 assert.ok(values.some(v=>/^Planning des congés annuels — Manutention/.test(v)));
});
