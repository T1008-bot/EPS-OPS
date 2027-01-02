// Disposable in-memory catalog-only fixture. No production source/data/secret.
// All 53 function signatures are represented by synthetic bodies whose exact
// textual anchors exercise the same forward transform and reverse DDL.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),{assemble}=require('./assemble-release.cjs'),{snapshotSQL,rollback}=require('./rollback-catalog.cjs');
const db=new PGlite(),read=n=>fs.readFileSync(new URL('../../docs/sql/eps_access_'+n+'_371.DRAFT.sql',import.meta.url),'utf8');
await db.exec(`
create role anon;create role authenticated;create role service_role;
create schema auth;grant usage on schema auth to authenticated,anon,service_role;
create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),'')::jsonb,'{}'::jsonb)$$;
create function auth.uid() returns uuid language sql stable as $$select (auth.jwt()->>'sub')::uuid$$;
create schema storage;create table storage.objects(bucket_id text,name text);alter table storage.objects enable row level security;grant usage on schema storage to authenticated;grant select on storage.objects to authenticated;
`);
await db.exec(fs.readFileSync(new URL('./ci-schema.sql',import.meta.url),'utf8'));
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const roles=['approvisionnement','coordinateur_ops','coordinateur_ops','direction','responsable_comptabilite','responsable_ops','responsable_rh'];
for(let i=0;i<roles.length;i++)await db.exec(`insert into public.profiles values('${id(i+1)}','${roles[i]}',true,false,${i===6},null,null)`);
const seed=roles.slice(0,6).map((r,i)=>[id(i+1),'accounting',r]).concat([[id(7),'planning_extra','responsable_rh'],[id(7),'stores_extra','responsable_rh'],[id(1),'stores_extra','approvisionnement'],[id(5),'stores_extra','responsable_comptabilite']]);
const r=read('rpc'),entries=[...r.matchAll(/\('([^']*)','([^']*)','([a-f0-9]{32})','([^']*)'\)/g)].map(x=>[x[1],x[2],x[3],x[4]]);
assert.equal(entries.length,52);
const anchor={
 distribution_sortie:"perform mouvement_saisir(jsonb_build_object('force', true, 'lignes', mvt));",
 appro_ouverts367:"select eps_appro367.ouverts()",
 rs_vol:"where v.id = p_vol and rs.categorie = p_cat",
 cr_donnees_jour:"from rapports_staff rs where coalesce(rs.envoye_le, rs.recu_le)",
 renforts_shifts:"where acces_ok(array['direction','responsable_ops','coordinateur_ops','responsable_comptabilite','approvisionnement'])",
 commande_compta:"coalesce(nullif(trim(p_note),''), ''), 'cmd', 'cpt:' || p_id || ':' || p_statut",
 conge_gestion:"'finance',a.role in ('direction','responsable_ops','coordinateur_ops','responsable_comptabilite','approvisionnement')\n-- 'pay',a.role='responsable_comptabilite','confirm',a.role='responsable_comptabilite'"
};
for(const [n,args] of [...entries,['conge_gestion','p_action text, p jsonb']]){
 const body='begin\n -- '+(anchor[n]||'synthetic fixture')+'\n return 1;\nend';
 await db.exec(`create function public.${n}(${args}) returns integer language plpgsql security definer as $$${body}$$;`);
 // Explicit anon + authenticated grant (with grant option on one function)
 // tests exact old PUBLIC default & separate role ACL restoration.
 await db.exec(`grant execute on function public.${n}(${args}) to anon,authenticated${n==='commande_compta'?' with grant option':''};`);
}
await db.exec("grant select(montant) on conges to anon;grant select(compta_note) on commandes to authenticated with grant option;insert into grille_salaire values(99);insert into conges(id,montant) values(1,1234);");
const snap=async()=> (await db.query(snapshotSQL())).rows[0].snapshot;
const before=await snap();assert.equal(before.functions.length,53);
const digest=async(n,args)=>(await db.query("select md5(pg_get_functiondef(p.oid)) as digest from pg_proc p where pronamespace='public'::regnamespace and proname=$1 and pg_get_function_identity_arguments(p.oid)=$2",[n,args])).rows[0].digest;
const files=Object.fromEntries(['matrix','mixed','inventory','storage','rpc','edge'].map(n=>[n,read(n)]));
for(const [n,args,h] of entries)files.rpc=files.rpc.replace(h,await digest(n,args));
files.mixed=files.mixed.replace('745e3a8433aa3d4a5dea058ddbc5ff01',await digest('conge_gestion','p_action text, p jsonb'));
files.inventory=files.inventory.replace('32397debdeb1c989c9b0eb42f107ea3f',(await db.query("select md5(pg_get_viewdef('public.stock_actuel'::regclass,true)) as digest")).rows[0].digest);
await db.exec(assemble(seed,{commit:true,read:n=>files[n]}));
const after=await snap();assert.equal(after.functions.length,53);assert.equal(after.privateSchema,true);assert.equal((await db.query('select count(*)::integer n from eps_access371.principals')).rows[0].n,10);assert.ok(after.newFunctions.length>20);
await db.exec(`set role authenticated;set request.jwt.claims='{"role":"authenticated","sub":"${id(2)}"}'`);
assert.equal((await db.query("select public.eps_access_matrix371() as x")).rows[0].x.accounting,true);
await db.exec("reset role;reset request.jwt.claims;");
const undo=rollback(before,after,{commit:true});
// Drift must stop actual rollback without changing any catalog objects.
await db.exec("alter view public.rapports_detail set (security_invoker=false)");
await assert.rejects(()=>db.exec(undo),/catalog drift/);
await db.exec("rollback;alter view public.rapports_detail set (security_invoker=true)");
assert.deepEqual(await snap(),after);
await db.exec(undo);
assert.deepEqual(await snap(),before);
assert.equal((await db.query('select count(*)::integer n from public.grille_salaire')).rows[0].n,1);
assert.equal((await db.query('select montant::integer n from conges where id=1')).rows[0].n,1234);
console.log('Full disposable forward+seed+actual reverse DDL: all 53 synthetic function definitions, 15 exact ACL relations, pre/post policies/triggers/view settings and business fixture rows restored; concurrent drift abort verified.');
await db.close();
