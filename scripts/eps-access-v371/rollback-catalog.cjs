'use strict';
// Query generation / private rollback assembly only. Never makes DB calls.
// Objects read are catalog definitions & ACLs, not business data. Keep output
// private because existing function bodies can include integration secrets.
const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict');
const lit=x=>"'"+String(x).replaceAll("'","''")+"'",ident=x=>'"'+String(x).replaceAll('"','""')+'"';
const rpc=fs.readFileSync(path.join(__dirname,'../../docs/sql/eps_access_rpc_371.DRAFT.sql'),'utf8');
const sig=[...rpc.matchAll(/\('([^']*)','([^']*)','([a-f0-9]{32})','([^']*)'\)/g)].map(m=>[m[1],m[2]]).concat([['conge_gestion','p_action text, p jsonb']]);
a.equal(sig.length,53);
const rels=['bons_carburant','depenses_diverses','factures','fournisseurs','grille_salaire','paie_ajustements','personnel_admin','prets_avances','primes_mois','rapports_financiers','rapports_detail','situation_staff','stock_actuel','conges','commandes'];
const affected=[...new Set([...rels,'appels','statuts_jour','horaires_individuels','renforts','prises_service','rapports_staff','wch_rapports','fauteuils_situations','situation_cache','articles','magasins','mouvements_stock','magasin_seuils','bilans_magasin','dotation_quotas','dotations','besoins','besoin_receptions','besoins_historique','stock_verifs','commande_events','notifications','archives_docs'])];
const acl=(expr)=>`coalesce((select jsonb_agg(jsonb_build_array(pg_get_userbyid(x.grantor),case when x.grantee=0 then 'PUBLIC' else pg_get_userbyid(x.grantee) end,x.privilege_type,x.is_grantable) order by x.grantor,x.grantee,x.privilege_type) from aclexplode(case when cardinality(${expr})>0 then ${expr} else null end) x),'[]'::jsonb)`;
function snapshotSQL(){
return `with expected(name,args) as (values ${sig.map(x=>'('+x.map(lit).join(',')+')').join(',')}),
oldfn as(select p.*,n.nspname,pg_get_function_identity_arguments(p.oid) args from pg_proc p join pg_namespace n on n.oid=p.pronamespace join expected e on p.proname=e.name and pg_get_function_identity_arguments(p.oid)=e.args where n.nspname='public'),
oldrel as(select c.* from pg_class c where c.relnamespace='public'::regnamespace and c.relname in (${rels.map(lit).join(',')})),
pol as(select pn.nspname schema,pcl.relname tbl,p.polname name,pg_get_expr(p.polqual,p.polrelid) qual,pg_get_expr(p.polwithcheck,p.polrelid) chk,p.polcmd cmd,p.polpermissive permissive,p.polroles roles from pg_policy p join pg_class pcl on pcl.oid=p.polrelid join pg_namespace pn on pn.oid=pcl.relnamespace where (pn.nspname='public' and pcl.relname in(${affected.map(lit).join(',')})) or (pn.nspname='storage' and pcl.relname='objects')),
trg as(select n.nspname schema,c.relname tbl,t.tgname name,pg_get_triggerdef(t.oid) def from pg_trigger t join pg_class c on c.oid=t.tgrelid join pg_namespace n on n.oid=c.relnamespace where not t.tgisinternal and n.nspname='public' and c.relname in ('conges','commandes'))
select jsonb_build_object(
'functions',(select jsonb_agg(jsonb_build_object('name',f.proname,'args',f.args,'def',pg_get_functiondef(f.oid),'acl',${acl("coalesce(f.proacl,acldefault('f',f.proowner))")}) order by f.proname,f.args) from oldfn f),
'relations',(select jsonb_agg(jsonb_build_object('name',r.relname,'options',coalesce(r.reloptions,'{}'),'viewdef',case when r.relkind='v' then pg_get_viewdef(r.oid,true) end,'acl',${acl("coalesce(r.relacl,acldefault('r',r.relowner))")},'cols',(select coalesce(jsonb_agg(jsonb_build_object('name',c.attname,'acl',${acl("coalesce(c.attacl,'{}'::aclitem[])")}) order by c.attnum),'[]') from pg_attribute c where c.attrelid=r.oid and c.attnum>0 and not c.attisdropped)) order by r.relname) from oldrel r),
'policies',coalesce((select jsonb_agg(to_jsonb(pol) order by schema,tbl,name) from pol),'[]'),
'triggers',coalesce((select jsonb_agg(to_jsonb(trg) order by schema,tbl,name) from trg),'[]'),
'newFunctions',coalesce((select jsonb_agg(jsonb_build_object('schema',n.nspname,'name',p.proname,'args',pg_get_function_identity_arguments(p.oid),'def',pg_get_functiondef(p.oid)) order by n.nspname,p.proname,pg_get_function_identity_arguments(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='eps_access371' or (n.nspname='public' and p.proname in ('eps_access_matrix371','eps_stock_task371','eps_finance_recipients371'))),'[]'),
'newViews',coalesce((select jsonb_agg(jsonb_build_object('name',c.relname,'def',pg_get_viewdef(c.oid,true)) order by c.relname) from pg_class c where c.relnamespace='public'::regnamespace and c.relname in ('eps_conges_read371','eps_commandes_read371') and c.relkind='v'),'[]'),
'privateSchema',to_regnamespace('eps_access371') is not null) snapshot;`;
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),key=x=>JSON.stringify(x.slice(0,3)),grantee=x=>x==='PUBLIC'?'PUBLIC':ident(x);
function aclUndo(before=[],after=[],obj,col=null){
 const b=new Map(before.map(x=>[key(x),x])),c=new Map(after.map(x=>[key(x),x])),out=[];
 for(const [k,x] of c){if(!b.has(k)||(!b.get(k)[3]&&x[3])){const mode=b.has(k)?'REVOKE GRANT OPTION FOR ':'REVOKE ';out.push('SET LOCAL ROLE '+ident(x[0])+'; '+mode+x[2]+(col?' ('+ident(col)+')':'')+' ON '+obj+' FROM '+grantee(x[1])+'; RESET ROLE;')}}
 for(const [k,x] of b){if(!c.has(k)||(x[3]&&!c.get(k)[3]))out.push('SET LOCAL ROLE '+ident(x[0])+'; GRANT '+x[2]+(col?' ('+ident(col)+')':'')+' ON '+obj+' TO '+grantee(x[1])+(x[3]?' WITH GRANT OPTION':'')+'; RESET ROLE;')}
 return out;
}
function rollback(before,after,{commit=false}={}){
 a.equal(before.functions.length,53);a.equal(after.functions.length,53);a.equal(before.relations.length,rels.length);a.equal(after.relations.length,rels.length);
 a.equal(before.privateSchema,false);a.equal(after.privateSchema,true);a.equal(before.newFunctions.length,0);a.equal(before.newViews.length,0);a.equal(after.newViews.length,2);
 // Strict full catalog check immediately within transaction; no broad revoke.
 // JSONB equality ignores object key order; arrays are deterministic.
 const q=snapshotSQL().trim().replace(/;$/,'');
 const tag='$eps_rollback_catalog_guard_372$';a.ok(!JSON.stringify(before).includes(tag)&&!JSON.stringify(after).includes(tag),'Guard marker collision');
 const lines=['BEGIN;','CREATE TEMP TABLE eps_rollback_current ON COMMIT DROP AS '+q+';','DO '+tag+'BEGIN IF (SELECT snapshot FROM eps_rollback_current) IS DISTINCT FROM '+lit(JSON.stringify(after))+'::jsonb THEN RAISE EXCEPTION \'EPS rollback blocked: catalog drift\'; END IF; END'+tag+';'];
 function removeNew(old,now,kind,drop){
  const k=x=>[x.schema,x.tbl,x.name].join('.'),oldMap=new Map(old.map(x=>[k(x),x]));
  for(const x of now)if(!oldMap.has(k(x))){a.ok(x.name.startsWith('access371_'),'Unknown concurrent '+kind);lines.push(drop(x))}
  else a.deepEqual(x,oldMap.get(k(x)),'Existing '+kind+' changed unexpectedly');
  a.ok(old.every(x=>now.some(y=>k(y)===k(x))),'Existing '+kind+' removed unexpectedly');
 }
 removeNew(before.policies,after.policies,'policy',x=>'DROP POLICY '+ident(x.name)+' ON '+ident(x.schema)+'.'+ident(x.tbl)+';');
 removeNew(before.triggers,after.triggers,'trigger',x=>'DROP TRIGGER '+ident(x.name)+' ON '+ident(x.schema)+'.'+ident(x.tbl)+';');
 for(const f of before.functions){const n=after.functions.find(x=>x.name===f.name&&x.args===f.args);a.ok(n);const obj='FUNCTION public.'+ident(f.name)+'('+f.args+')';if(f.def!==n.def)lines.push(f.def.trim().replace(/;?$/,';'));lines.push(...aclUndo(f.acl,n.acl,obj))}
 for(const r of before.relations){const n=after.relations.find(x=>x.name===r.name);a.ok(n);const obj='TABLE public.'+ident(r.name);
  if(r.viewdef!==n.viewdef){a.equal(r.name,'stock_actuel');a.ok(r.options.every(o=>/^(security_invoker|security_barrier|check_option)=(true|false|local|cascaded)$/.test(o)),'Unexpected old view option');lines.push('CREATE OR REPLACE VIEW public.stock_actuel'+(r.options.length?' WITH ('+r.options.join(',')+')':'')+' AS '+r.viewdef.trim().replace(/;?$/,';'))}
  if(!same(r.options,n.options)){a.ok(['rapports_detail','situation_staff','stock_actuel'].includes(r.name));const rest=x=>x.filter(z=>!z.startsWith('security_invoker='));a.deepEqual(rest(r.options),rest(n.options));const old=r.options.find(z=>z.startsWith('security_invoker='));lines.push('ALTER VIEW public.'+ident(r.name)+(old?' SET ('+old+')':' RESET (security_invoker)')+';')}
  lines.push(...aclUndo(r.acl,n.acl,obj));for(const c of r.cols){const d=n.cols.find(x=>x.name===c.name);a.ok(d);lines.push(...aclUndo(c.acl,d.acl,obj,c.name))}
 }
 for(const v of after.newViews)lines.push('DROP VIEW public.'+ident(v.name)+' RESTRICT;');
 lines.push('DROP FUNCTION '+after.newFunctions.map(f=>ident(f.schema)+'.'+ident(f.name)+'('+f.args+')').join(',')+' RESTRICT;','DROP TABLE eps_access371.principals RESTRICT;','DROP SCHEMA eps_access371 RESTRICT;');
 lines.push('CREATE TEMP TABLE eps_rollback_verify ON COMMIT DROP AS '+q+';','DO '+tag+'BEGIN IF (SELECT snapshot FROM eps_rollback_verify) IS DISTINCT FROM '+lit(JSON.stringify(before))+'::jsonb THEN RAISE EXCEPTION \'EPS rollback verification mismatch\'; END IF; END'+tag+';',commit?'COMMIT; -- explicitly reviewed rollback':'ROLLBACK; -- default review only');
 return lines.join('\n')+'\n';
}
module.exports={snapshotSQL,rollback,aclUndo};
if(require.main===module){const [mode,b,c,out,...flags]=process.argv.slice(2);if(mode==='snapshot'){console.log(snapshotSQL())}else{a.equal(mode,'rollback');a.ok(b&&c&&out&&flags.every(x=>x==='--commit'));a.ok(!path.resolve(out).startsWith(path.resolve(__dirname,'../..')+path.sep),'Private SQL outside repo only');fs.writeFileSync(out,rollback(JSON.parse(fs.readFileSync(b,'utf8')),JSON.parse(fs.readFileSync(c,'utf8')),{commit:flags.includes('--commit')}),{mode:0o600,flag:'wx'});console.log('Private rollback SQL assembled; no DB operation')}}
