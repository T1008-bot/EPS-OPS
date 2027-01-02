import fs from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
const db=new PGlite();
const sql=fs.readFileSync(new URL('../../docs/sql/eps_access_matrix_371.DRAFT.sql',import.meta.url),'utf8');
const ids={account:'00000000-0000-4000-8000-000000000001',sameRole:'00000000-0000-4000-8000-000000000002',anna:'00000000-0000-4000-8000-000000000003',supN:'00000000-0000-4000-8000-000000000004',supM:'00000000-0000-4000-8000-000000000005',chiefN:'00000000-0000-4000-8000-000000000006',chiefM:'00000000-0000-4000-8000-000000000007',other:'00000000-0000-4000-8000-000000000008',disabled:'00000000-0000-4000-8000-000000000009',locked:'00000000-0000-4000-8000-000000000010',ops:'00000000-0000-4000-8000-000000000011'};
await db.exec(`
create role anon;create role authenticated;create role service_role;
create schema auth;grant usage on schema auth to authenticated,anon,service_role;
create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),'')::jsonb,'{}'::jsonb)$$;
create function auth.uid() returns uuid language sql stable as $$select (auth.jwt()->>'sub')::uuid$$;
create table profiles(id uuid primary key,role text,actif boolean,sans_acces_app boolean,must_change boolean,site text,matricule text);
create table agents(matricule text,equipe text,service text,site text);
create function eps_ismail_asecna() returns boolean language sql stable as $$select false$$;
create table appels(id int,service text,equipe text);
create table statuts_jour(matricule text);
create table horaires_individuels(matricule text);
create table renforts(service text,equipe text);
create table prises_service(user_id uuid,service text,equipe text);
create table rapports_staff(form_id text,categorie text,service text);
create table wch_rapports(id int,redacteur uuid);
create table fauteuils_situations(id int);
create table situation_cache(id int,service text,groupe text);
create view rapports_detail as select * from situation_cache;
create view situation_staff as select * from situation_cache;
create table taches(id bigint,modele text,statut text,assigne_uid uuid,speciale boolean,fiche_val jsonb);
create function tache_destinataires(t taches) returns uuid[] language sql as $$select array[t.assigne_uid]$$;
`);
const finance=['bons_carburant','depenses_diverses','factures','fournisseurs','grille_salaire','paie_ajustements','personnel_admin','prets_avances','primes_mois','rapports_financiers'];
const stores=['articles','magasins','mouvements_stock','magasin_seuils','bilans_magasin','dotation_quotas','dotations','besoins','besoin_receptions','besoins_historique','stock_verifs'];
for(const t of finance)await db.exec(`create table ${t}(id int);insert into ${t} values (1);`);
for(const t of stores){
 const extra=t==='articles'?",pour_manutention boolean default true,actif boolean default true,nom text default 'TEST',unite text default 'u',seuil numeric default 0":t==='magasins'?",nom text default 'TEST'":t==='besoins'?',demandeur uuid':t==='dotations'?',dest_id int,cree_par uuid,recu_par uuid,statut text':t==='bilans_magasin'?',magasin_id int,fait_par uuid':['mouvements_stock','magasin_seuils','dotation_quotas','stock_verifs'].includes(t)?",magasin_id int default 1,article_id int default 1,saisi_par uuid,par uuid,type text default 'entree',quantite numeric default 10,resolu boolean default false":'';
 await db.exec(`create table ${t}(id int${extra});insert into ${t}(id) values (1);`);
}
await db.exec("create view stock_actuel with (security_invoker=true) as select m.id magasin_id,m.nom magasin,a.id article_id,a.nom article,a.unite,a.seuil,0::numeric stock from magasins m cross join articles a");
await db.exec('create function public.magasin_visible(p_id integer) returns boolean language sql as $$select p_id in (1,2)$$;create function public.eps_besoin_asecna(p_id uuid) returns boolean language sql as $$select false$$;');

for(const t of [...finance,...stores,'appels','statuts_jour','horaires_individuels','renforts','prises_service','rapports_staff','wch_rapports','fauteuils_situations','situation_cache']){
 await db.exec(`alter table ${t} enable row level security;grant select,insert,update,delete on ${t} to authenticated,anon;create policy baseline on ${t} for all to authenticated using(true) with check(true);`);
}
await db.exec('grant select on rapports_detail,situation_staff,stock_actuel to authenticated,anon');
const roles={account:'coordinateur_ops',sameRole:'coordinateur_ops',anna:'responsable_rh',supN:'superviseur_nettoyage',supM:'superviseur_bagages',chiefN:'chef_nettoyage',chiefM:'chef_bagages',other:'assistante_rh',disabled:'direction',locked:'direction',ops:'responsable_ops'};
for(const [k,v] of Object.entries(ids)) await db.exec(`insert into profiles values('${v}','${roles[k]}',${k!=='disabled'},false,${k==='locked'},null,null)`);
await db.exec(sql.replace('rollback; -- hard guard','commit; -- synthetic only'));
await db.exec(`insert into eps_access371.principals values ('${ids.account}','accounting'),('${ids.anna}','planning_extra'),('${ids.anna}','stores_extra'),('${ids.disabled}','accounting'),('${ids.locked}','accounting');
insert into agents values('N','Équipe 1','Terminal',null),('M','Manutention 1','Manutention',null),('AS','ASECNA Nettoyage','Nettoyage','asecna'),('C','Chauffeurs','Chauffeurs',null);
insert into appels values(1,'nettoyage','Équipe 1'),(2,'manutention','Manutention 1'),(3,'nettoyage','ASECNA Nettoyage');
insert into statuts_jour values('N'),('M'),('AS'),('C');insert into horaires_individuels values('N'),('M'),('AS'),('C');
insert into renforts values('nettoyage','Équipe 1'),('manutention','Manutention 1'),('nettoyage','ASECNA Nettoyage');
insert into prises_service values('${ids.other}','nettoyage','Équipe 1'),('${ids.chiefN}','nettoyage','Équipe 2'),('${ids.chiefM}','manutention','Manutention 1');
insert into rapports_staff values('252936581138565','wheelchairs','wheelchairs'),('253028430321040','pmr_shift','pmr_shift'),('261187350381052','shift_nettoyage','shift_nettoyage'),('250364290148051','shift_ops','shift_ops'),('252936581138565','erreur_api','wheelchairs');
insert into wch_rapports values(1,'${ids.chiefM}'),(2,'${ids.supM}');insert into fauteuils_situations values(1);
insert into situation_cache values(1,'nettoyage','Équipe 1'),(2,'manutention','Manutention 1'),(3,'nettoyage','ASECNA Nettoyage');`);
const as=async k=>{await db.exec('reset role');await db.exec("set role authenticated;set request.jwt.claims='"+JSON.stringify({role:'authenticated',sub:ids[k]})+"'");};
const count=async(t,n)=>{let x=await db.query('select count(*)::int n from '+t);if(x.rows[0].n!==n)throw Error(t+' expected '+n+' actual '+x.rows[0].n)};
const caps=async(k,expected)=>{await as(k);let x=(await db.query('select public.eps_access_matrix371() as x')).rows[0].x;for(const [a,b] of Object.entries(expected))if(x[a]!==b)throw Error(k+' '+a+' mismatch');};
await caps('account',{accounting:true,planningGlobal:true,storesFull:true,pmr:true});for(const t of finance)await count(t,1);
await caps('sameRole',{accounting:false,planningGlobal:true,storesFull:true,pmr:true});for(const t of finance)await count(t,0);
await caps('anna',{accounting:false,planningGlobal:true,storesFull:true,pmr:false});await count('statuts_jour',4);await count('rapports_staff',2);
await caps('supN',{accounting:false,planningGlobal:true,storesFull:false,pmr:false});await count('statuts_jour',3);await count('appels',2);await count('rapports_detail',2);await count('rapports_staff',2);
await caps('supM',{accounting:false,planningGlobal:true,storesFull:false,pmr:true});await count('statuts_jour',3);await count('wch_rapports',2);
await caps('chiefN',{accounting:false,planningGlobal:false,planningService:'nettoyage',storesFull:false,pmr:false});await count('statuts_jour',1);await count('appels',1);await count('situation_staff',1);await count('rapports_staff',2);await count('wch_rapports',0);
await caps('chiefM',{accounting:false,planningGlobal:false,planningService:'manutention',storesFull:false,pmr:true});await count('statuts_jour',1);await count('appels',1);await count('wch_rapports',2);
let x=await db.query('update wch_rapports set id=99 where id=2 returning id');if(x.rows.length!==0)throw Error('chief updated another owner report');
x=await db.query('update wch_rapports set id=90 where id=1 returning id');if(x.rows.length!==1)throw Error('chief own write rejected');
await caps('other',{accounting:false,planningGlobal:false,storesFull:false,pmr:false});await count('prises_service',1);await count('statuts_jour',0);
await caps('disabled',{accounting:false,planningGlobal:false,storesFull:false,pmr:false});await caps('locked',{accounting:false,planningGlobal:false,storesFull:false,pmr:false});
await db.exec("reset role;set role anon;set request.jwt.claims='{}'");
let denied=false;try{await db.query('select * from rapports_detail')}catch{denied=true}if(!denied)throw Error('anonymous view allowed');
console.log('Access matrix synthetic policy fixture passed: exact identity vs same role, disabled/locked, global supervisors, chief service ownership, PMR archive unchanged non-PMR, Anna named grant, anon view denial.');
// Apply the exact guard engine to synthetic function bodies; live digest list
// is not replayed here because it is intentionally bound to production code.
const rpc=fs.readFileSync(new URL('../../docs/sql/eps_access_rpc_371.DRAFT.sql',import.meta.url),'utf8');
await db.exec("reset role;reset request.jwt.claims;");
const inv=fs.readFileSync(new URL('../../docs/sql/eps_access_inventory_371.DRAFT.sql',import.meta.url),'utf8').replace(/^do \$\$begin if md5\(pg_get_viewdef.*$/m,'').replace('rollback; -- hard guard','commit;');
await db.exec(inv);
await db.exec(`insert into taches values(100,'bilan_mag:1','a_faire','${ids.supN}',false,'{}'),(101,'bilan_mag:1','a_faire','${ids.supM}',false,'{}'),(200,'n_materiel','a_faire',null,false,'{}')`);
await db.exec(rpc.split('do $$declare x record; f oid; h text;begin')[0].replace('begin;','begin;')+'commit;');
await db.exec(`
create function public.f_pl() returns integer language plpgsql security definer as $$begin
 return 42;
end$$;
create function public.f_sql() returns integer language sql security definer as $$select 43$$;
create function public.f_atomic() returns integer language sql BEGIN ATOMIC SELECT 44; END;
grant execute on function f_pl(),f_sql(),f_atomic() to anon,authenticated,service_role;
select eps_access371.apply_guard('public.f_pl()'::regprocedure,'accounting');
select eps_access371.apply_guard('public.f_sql()'::regprocedure,'accounting');
select eps_access371.apply_guard('public.f_atomic()'::regprocedure,'accounting');
`);
await as('account');
for(const [fn,n] of [['f_pl',42],['f_sql',43],['f_atomic',44]]){const r=await db.query('select '+fn+'() n');if(r.rows[0].n!==n)throw Error(fn+' authorized return changed')}
await as('sameRole');
for(const fn of ['f_pl','f_sql','f_atomic']){let denied=false;try{await db.query('select '+fn+'()')}catch{denied=true}if(!denied)throw Error(fn+' same-role unauthorized return')}
await db.exec("reset role;set role anon;set request.jwt.claims='{}'");
for(const fn of ['f_pl','f_sql','f_atomic']){let denied=false;try{await db.query('select '+fn+'()')}catch{denied=true}if(!denied)throw Error(fn+' anon unauthorized return')}
console.log('RPC guard engine synthetic PL/pgSQL, SQL text, SQL atomic verified preserving authorized return and denying same-role/anon.');

await db.exec("reset role;reset request.jwt.claims");
await db.exec(`
create table public.commandes(id bigint,ref text,categorie text,sous_categorie text,sous_categorie_autre text,motif text,objet text,description text,references_txt text,quantite text,equipement_id bigint,urgence text,destinataire text,statut text,vue_le timestamp with time zone,vue_par text,decide_le timestamp with time zone,decide_par text,decision_comm text,commande_le timestamp with time zone,commande_par text,commande_comm text,recue_le timestamp with time zone,recue_par text,recue_comm text,preuve_chemin text,cree_par uuid,cree_nom text,cree_role text,created_at timestamp with time zone,montant_estime numeric,fournisseur_id bigint,compta_statut text,compta_note text,compta_par uuid,compta_nom text,compta_le timestamp with time zone,site text,seuil_ref text,magasin_id bigint,article_id bigint,planifie_le timestamp with time zone,planifie_par text);
create table public.conges(id bigint,matricule text,date_debut date,date_fin date,type text,statut text,motif text,cree_par uuid,cree_nom text,cree_le timestamp with time zone,valide_par uuid,valide_nom text,valide_le timestamp with time zone,date_fin_initiale date,retour_nom text,retour_motif text,paiement_le date,nom_libre text,fonction_libelle text,section text,jours integer,anticipe boolean,montant numeric);
create table commande_events(id bigint,commande_id bigint,commentaire text);
create table notifications(id bigint,ref text,corps text);
create table archives_docs(classeur text);
create schema storage;grant usage on schema storage to authenticated;
create table storage.objects(id int,bucket_id text,name text);
create function public.cmd_voit(c commandes) returns boolean language sql stable as $$select c.cree_par=auth.uid() or c.cree_par is not null and eps_access371.accounting()$$;
`);
for(const t of ['conges','commandes','commande_events','notifications','archives_docs','storage.objects'])await db.exec(`alter table ${t} enable row level security;grant select,insert,update,delete on ${t} to authenticated,anon;create policy baseline on ${t} for all to authenticated using(true) with check(true)`);
await db.exec(`insert into conges(id,matricule,montant) values(1,'N',1000);insert into commandes(id,cree_par,montant_estime,compta_statut,compta_note,compta_nom) values(1,'${ids.other}',1500,'valide','PRIVATE','ACCOUNT');insert into commande_events values(1,1,'Comptabilité : PRIVATE'),(2,1,'Livraison');insert into notifications values(1,'cpt:1:valide','PRIVATE'),(2,'cpt:1:valide',''),(3,'message','ok');insert into archives_docs values('paie'),('courrier');insert into storage.objects values(1,'wch-cartes','x/test.jpg'),(2,'archives','paie/test.pdf'),(3,'commandes-pj','depenses/test.pdf'),(4,'commandes-pj','dotations/test.jpg')`);
const mixed=fs.readFileSync(new URL('../../docs/sql/eps_access_mixed_371.DRAFT.sql',import.meta.url),'utf8');
await db.exec(mixed.split('-- Shared leave service explicitly separates financial privilege from HR edit.')[0]+'commit;');
await db.exec(fs.readFileSync(new URL('../../docs/sql/eps_access_storage_371.DRAFT.sql',import.meta.url),'utf8').replace('rollback; -- hard guard','commit;'));
await as('account');
let q=await db.query('select montant from eps_conges_read371');if(q.rows[0].montant!=1000)throw Error('finance leave amount absent');
q=await db.query('select montant_estime,compta_note from eps_commandes_read371');if(q.rows[0].compta_note!=='PRIVATE')throw Error('finance command note absent');
await count('commande_events',2);await count('notifications',3);await count('archives_docs',2);await count('storage.objects',4);
await as('anna');q=await db.query('select montant from eps_conges_read371');if(q.rows[0].montant!==null)throw Error('Anna sees leave amount');
let bad=false;try{await db.query('select montant from conges')}catch{bad=true}if(!bad)throw Error('direct sensitive leave column exposed');
bad=false;try{await db.query('update conges set montant=777 where id=1')}catch{bad=true}if(!bad)throw Error('unauthorized leave amount update accepted');
await as('other');q=await db.query('select montant_estime,compta_statut,compta_note,compta_nom from eps_commandes_read371');if(q.rows[0].montant_estime!=1500||q.rows[0].compta_statut!=='valide'||q.rows[0].compta_note!==null||q.rows[0].compta_nom!==null)throw Error('owner decision/masking failed');
bad=false;try{await db.query("update commandes set compta_note='BAD' where id=1")}catch{bad=true}if(!bad)throw Error('unauthorized accounting note write accepted');
q=await db.query('update commandes set montant_estime=1600 where id=1 returning id');if(q.rows.length!==1)throw Error('owner operational estimate write rejected');
await count('commande_events',1);await count('notifications',2);await count('archives_docs',1);await count('storage.objects',1);
await as('supM');await count('storage.objects',2);
console.log('Mixed column projection, owner estimate and status, private notes, historic generic decision notification, and targeted storage scope verified.');
await as('supN');await count('stock_actuel',0);await count('mouvements_stock',0);
let invread=await db.query('select eps_stock_task371(1,100) x');if(invread.rows[0].x.stock['1']!==10)throw Error('Assigned inventory task failed');
for(const badTask of [null,101]){let denied=false;try{await db.query('select eps_stock_task371(1,'+(badTask===null?'null':badTask)+')')}catch{denied=true}if(!denied)throw Error('Unassigned inventory exposed')}
await as('account');await count('stock_actuel',1);
console.log('Full stock overview vs actual assigned inventory verified; no arbitrary unassigned inventory.');
await db.exec("reset role;reset request.jwt.claims;");
await db.exec(`
create function public.mouvement_saisir(p jsonb) returns integer language plpgsql security definer as $$begin return 45;end$$;
create function public.distribution_sortie(p_id bigint,p_magasin integer,p_lignes jsonb,p_obs text,p_force boolean) returns void language plpgsql security definer as $$
declare mvt jsonb:='[]';
begin
 if p_force then
  perform mouvement_saisir(jsonb_build_object('magasin_id',p_magasin,'sens','sortie','nature','Distribution quotidienne','ref','distrib:'||p_id,'force', true, 'lignes', mvt));
 end if;
end $$;
grant execute on function public.mouvement_saisir(jsonb),public.distribution_sortie(bigint,integer,jsonb,text,boolean) to authenticated,anon;
select eps_access371.apply_guard('public.mouvement_saisir(jsonb)'::regprocedure,'movement');
select eps_access371.apply_guard('public.distribution_sortie(bigint,integer,jsonb,text,boolean)'::regprocedure,'distribution');
`);
await as('supM');
let deniedM=false;try{await db.query(`select mouvement_saisir('{"magasin_id":2,"sens":"sortie","nature":"Distribution quotidienne","ref":"distrib:200","force":true}')`)}catch{deniedM=true}if(!deniedM)throw Error('Direct spoof movement succeeded');
await db.query("select distribution_sortie(200,2,'[]',null,true)");
for(const [id,m] of [[999,2],[200,3]]){let denied=false;try{await db.query("select distribution_sortie("+id+","+m+",'[]',null,true)")}catch{denied=true}if(!denied)throw Error('Wrong distribution task/depot accepted')}
console.log('Existing distribution task marker transformation verified, spoof ref and wrong task/store denied.');



await db.close();
