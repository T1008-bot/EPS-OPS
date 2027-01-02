'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const {runLocalPsql,cleanPsqlError}=require('./psql-local.cjs');
const work=path.resolve(process.argv[2]),conf=JSON.parse(fs.readFileSync(path.join(work,'local-status.json'),'utf8'));
for(const [k,proto] of [['API_URL',['http:','https:']],['DB_URL',['postgres:','postgresql:']]]){const u=new URL(conf[k]);assert.ok(proto.includes(u.protocol)&&['127.0.0.1','localhost'].includes(u.hostname)&&u.port,'Not a synthetic loopback URL')}
const api=conf.API_URL.replace(/\/$/,''),anon=conf.ANON_KEY,service=conf.SERVICE_ROLE_KEY;
async function req(route,token=anon,{method='GET',body,headers={}}={}){
 const r=await fetch(api+route,{method,headers:{apikey:anon,Authorization:'Bearer '+token,...(body===undefined?{}:{'Content-Type':'application/json'}),...headers},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(20000)});
 let d;try{d=await r.json()}catch{d=null}return {status:r.status,data:d};
}
function ok(r,label){if(r.status<200||r.status>=300){let code=typeof r.data?.code==='string'&&/^[a-z0-9_]{1,40}$/i.test(r.data.code)?r.data.code:'';throw Error(label+' HTTP '+r.status+(code?' ['+code+']':''))}return r.data}
function deny(r,label){assert.ok(r.status>=400&&r.status<500,label+' expected denial HTTP '+r.status)}
const count=async(route,token,n,label)=>{const a=ok(await req('/rest/v1/'+route,token),label);assert.equal(a.length,n,label+' rows');return a}
const rpc=(name,token,body={},headers={})=>req('/rest/v1/rpc/'+name,token,{method:'POST',body,headers});
function sql(s){const f=path.join(work,'seed.sql');fs.writeFileSync(f,s);const r=runLocalPsql(conf.DB_URL,['-f',f]);if(r.status!==0){const d=cleanPsqlError(r.stderr,conf.DB_URL);throw Error('Synthetic database seed failed (exit '+r.status+') '+d);}}
async function account(k,role){const email='access-fixture-'+k+'@example.invalid',password=crypto.randomUUID()+'-TEST!';const v=ok(await req('/auth/v1/admin/users',service,{method:'POST',headers:{apikey:service},body:{email,password,email_confirm:true}}),'Synthetic Auth creation');const id=v.id||v.user?.id;assert.match(id,/^[a-f0-9-]{36}$/i);const login=ok(await req('/auth/v1/token?grant_type=password',anon,{method:'POST',body:{email,password}}),'Synthetic real login');assert.ok(login.access_token);return {id,token:login.access_token,role};}
(async()=>{
 const users={};for(const [k,r] of Object.entries({finance:'coordinateur_ops',sameRole:'coordinateur_ops',anna:'responsable_rh',supN:'superviseur_nettoyage',supM:'superviseur_bagages',chiefN:'chef_nettoyage',chiefM:'chef_bagages',owner:'assistante_rh',inactive:'direction',pending:'direction',referent:'referent_wheelchairs'}))users[k]=await account(k,r);
 const u=k=>users[k].id,t=k=>users[k].token;
 const profileRows=Object.entries(users).map(([k,r])=>`('${r.id}','${r.role}',${k!=='inactive'},false,${k==='pending'},null,null)`).join(',');
 sql(`insert into profiles values ${profileRows};
 insert into eps_access371.principals values('${u('finance')}','accounting'),('${u('anna')}','planning_extra'),('${u('anna')}','stores_extra'),('${u('inactive')}','accounting');
 insert into grille_salaire values(1);insert into agents values('N','Équipe 1','Terminal',null),('M','Manutention 1','Manutention',null),('AS','ASECNA Nettoyage','Nettoyage','asecna');
 insert into statuts_jour values('N'),('M'),('AS');insert into appels values(1,'nettoyage','Équipe 1'),(2,'manutention','Manutention 1'),(3,'nettoyage','ASECNA Nettoyage');
 insert into situation_cache values(1,'nettoyage','Équipe 1'),(2,'manutention','Manutention 1'),(3,'nettoyage','ASECNA Nettoyage');
 insert into rapports_staff values('252936581138565','wheelchairs','wheelchairs','101'),('253028430321040','pmr_shift','pmr_shift','102'),('261187350381052','shift_nettoyage','shift_nettoyage','103'),('250364290148051','shift_ops','shift_ops','104');insert into balayeur_interventions values('105');
 insert into wch_rapports values(1,'${u('chiefM')}'),(2,'${u('supM')}');
 insert into prises_service values('${u('owner')}','nettoyage','Équipe 1'),('${u('chiefN')}','nettoyage','Équipe 1');
 insert into conges(id,matricule,montant) values(1,'N',1000);
 insert into commandes(id,cree_par,montant_estime,compta_statut,compta_note,compta_nom) values(1,'${u('owner')}',1500,'valide','PRIVATE','SYNTHETIC');
 insert into commande_events values(1,1,'Comptabilité : PRIVATE'),(2,1,'Livraison');
 insert into notifications values(1,'cpt:1:valide','PRIVATE'),(2,'cpt:1:valide',''),(3,'message','ok'),(4,'rf:1','PRIVATE');
 insert into articles values(1,true,true,'TEST','u',0);insert into magasins values(1,'TEST1'),(2,'TEST2');
 insert into mouvements_stock values(1,1,1,'${u('finance')}','entree',10),(2,2,1,'${u('finance')}','entree',8);
 insert into stock_verifs values(1,1,1,'${u('finance')}',false);
 insert into taches values(100,'bilan_mag:1','a_faire','${u('supN')}',false,'{}'),(101,'bilan_mag:1','a_faire','${u('supM')}',false,'{}'),(200,'n_materiel','a_faire',null,false,'{}');`);
 const caps=ok(await rpc('eps_access_matrix371',t('finance')),'Finance caps');assert.equal(caps.accounting,true);
 assert.equal(ok(await rpc('eps_access_matrix371',t('sameRole')),'Same role caps').accounting,false);
 assert.equal(ok(await rpc('eps_access_matrix371',t('inactive')),'Inactive caps').accounting,false);
 await count('grille_salaire?select=id',t('finance'),1,'Exact finance principal');await count('grille_salaire?select=id',t('sameRole'),0,'Same role not listed');deny(await req('/rest/v1/grille_salaire?select=id',anon),'Anon finance table');
 for(const fn of ['f_pl','f_sql','f_atomic']){ok(await rpc(fn,t('finance')),'Authorized '+fn);deny(await rpc(fn,t('sameRole')),'Same role '+fn);deny(await rpc(fn,anon),'Anonymous '+fn);}
 await count('appels?select=id',t('supN'),2,'Cleaning supervisor both services no ASECNA');await count('appels?select=id',t('supM'),2,'Handling supervisor both services');await count('appels?select=id',t('chiefN'),1,'Cleaning chief scoped');await count('appels?select=id',t('chiefM'),1,'Handling chief scoped');
 await count('rapports_detail?select=id',t('chiefN'),1,'Presence view scoped');
 await count('prises_service?select=user_id',t('owner'),1,'Own clock-in retained');
 await count('rapports_staff?select=form_id',t('supN'),2,'Non-PMR reports preserved');await count('rapports_staff?select=form_id',t('supM'),4,'Authorized PMR history');await count('wch_rapports?select=id',t('chiefN'),0,'Cleaning no WCH');await count('wch_rapports?select=id',t('chiefM'),2,'Handling WCH read');
 const x=(await count('eps_conges_read371?select=montant',t('anna'),1,'Anna leave without financial value'))[0];assert.equal(x.montant,null);deny(await req('/rest/v1/conges?select=montant',t('anna')),'Direct sensitive leave column');
 const y=(await count('eps_commandes_read371?select=montant_estime,compta_statut,compta_note',t('owner'),1,'Operational request projection'))[0];assert.equal(+y.montant_estime,1500);assert.equal(y.compta_statut,'valide');assert.equal(y.compta_note,null);
 deny(await req('/rest/v1/commandes?id=eq.1',t('owner'),{method:'PATCH',body:{compta_note:'BAD'}}),'Unauthorized financial note mutation');
 ok(await req('/rest/v1/commandes?id=eq.1',t('owner'),{method:'PATCH',body:{montant_estime:1600}}),'Owner legitimate estimate');
 await count('commande_events?select=id',t('owner'),1,'Private accounting history');await count('notifications?select=id',t('owner'),2,'Generic operational decision retained');
 await count('stock_actuel?select=magasin_id',t('finance'),2,'Full stock view');await count('stock_actuel?select=magasin_id',t('supN'),0,'No general inventory');await count('mouvements_stock?select=id',t('supN'),0,'No general movements');
 const inv=ok(await rpc('eps_stock_task371',t('supN'),{p_mid:1,p_tache:100}),'Assigned inventory');assert.equal(+inv.stock['1'],10);
 for(const b of [{p_mid:1,p_tache:null},{p_mid:1,p_tache:101},{p_mid:2,p_tache:100}])deny(await rpc('eps_stock_task371',t('supN'),b),'Wrong/unassigned inventory');
 const spoof={magasin_id:2,sens:'sortie',nature:'Distribution quotidienne',ref:'distrib:200',force:true,lignes:[]};
 deny(await rpc('mouvement_saisir',t('supM'),{p:spoof},{'eps_access371.distribution_id':'200','x-eps-access371-distribution-id':'200'}),'Fake HTTP marker no authority');
 deny(await rpc('set_config',t('supM'),{setting_name:'eps_access371.distribution_id',new_value:'200',is_local:true}),'No arbitrary setter RPC');
 ok(await rpc('distribution_sortie',t('supM'),{p_id:200,p_magasin:2,p_lignes:[],p_obs:null,p_force:true}),'Actual authorized task marker path');
 for(const [id,m] of [[999,2],[200,3]])deny(await rpc('distribution_sortie',t('supM'),{p_id:id,p_magasin:m,p_lignes:[],p_obs:null,p_force:true}),'Wrong task or depot');
 ok(await rpc('mouvement_saisir',t('finance'),{p:spoof}),'Full warehouse principal direct general movement');
 for(const [bucket,file] of [['wch-cartes','x/test.txt'],['archives','paie/test.txt'],['commandes-pj','depenses/test.txt'],['commandes-pj','dotations/test.txt']]){
  const create=await req('/storage/v1/bucket',service,{method:'POST',headers:{apikey:service},body:{id:bucket,name:bucket,public:false}});if(create.status!==400)ok(create,'Synthetic bucket');
  const upload=await fetch(api+'/storage/v1/object/'+bucket+'/'+file,{method:'POST',headers:{apikey:service,Authorization:'Bearer '+service,'Content-Type':'text/plain'},body:'SYNTHETIC ONLY'});assert.ok(upload.ok,'Synthetic object upload');
 }
 const list=(bucket,prefix,token)=>req('/storage/v1/object/list/'+bucket,token,{method:'POST',body:{prefix,limit:10}});
 assert.equal(ok(await list('wch-cartes','x',t('supM')),'Authorized WCH image').length,1);
 assert.equal(ok(await list('wch-cartes','x',t('supN')),'Unauthorized WCH image').length,0);
 assert.equal(ok(await list('archives','paie',t('finance')),'Finance archive').length,1);
 assert.equal(ok(await list('archives','paie',t('anna')),'Anna no payroll archive').length,0);
 assert.equal(ok(await list('commandes-pj','depenses',t('owner')),'Owner no expense proof').length,0);
 assert.equal(ok(await list('commandes-pj','dotations',t('owner')),'Operational proof retained').length,1);
 await count('notifications?select=id&ref=like.rf:*',t('owner'),0,'Old finance notice hidden');
 await count('notifications?select=id&ref=like.rf:*',t('finance'),1,'Approved finance notice');
 const recipients=ok(await rpc('eps_finance_recipients371',service,{}, {apikey:service}),'Trusted scheduler finance recipients');assert.deepEqual(recipients,[u('finance')]);
 deny(await rpc('eps_finance_recipients371',t('finance')),'User cannot invoke scheduler recipient listing');
 deny(await rpc('eps_finance_recipients371',anon),'Anon scheduler recipients');
 const edge=(token,scope,sid)=>req('/functions/v1/eps-scope-fixture',token,{method:'POST',body:{scope,sid}});
 for(const k of ['pending','inactive','referent'])deny(await edge(t(k),'active'),'Edge deny '+k);
 deny(await edge(anon,'active'),'Edge anon denied');
 for(const [k,scope,sid,form] of [['owner','active'],['finance','accounting'],['chiefM','pmr'],['supM','report','101','252936581138565'],['supN','report','103','261187350381052'],['supN','report','105','251694254803056']]){
  const result=ok(await edge(t(k),scope,sid),'Authorized Edge '+k+' '+scope);assert.equal(result.providerMock,true);if(form)assert.equal(result.formId,form);
 }
 for(const [k,scope,sid] of [['sameRole','accounting'],['chiefN','pmr'],['supN','report','101'],['owner','report','105'],['supM','report','999']])deny(await edge(t(k),scope,sid),'Edge scoped deny');
 const cron=(token,headers={})=>req('/functions/v1/eps-cron-fixture',token,{method:'POST',body:{},headers});
 deny(await cron(anon),'No secret cron denied');deny(await cron(t('sameRole')),'Unauthorized interactive cron denied');
 assert.equal(ok(await cron(t('finance')),'Approved interactive cron').mock,true);
 assert.equal(ok(await cron(anon,{'x-rf-token':'TEST_FIXTURE_ONLY_NOT_A_REAL_TOKEN'}),'Existing scheduler secret path mock').mock,true);
 console.log('Synthetic real Edge guard, original sweeper lookup, active generic IA path, and service-only finance recipients passed; no provider contacted.');
 console.log('Real synthetic Auth JWT, REST identity/row/column scope, task marker spoof rejection, owner estimate, PMR, and private Storage acceptance passed.');
})().catch(e=>{console.error('Synthetic access acceptance failed:',e.message);process.exitCode=1});
