// Test d'intégration facultatif contre un schéma de test local isolé.
// EPS_DB_FIXTURE contient la préparation du schéma, les fonctions et les rôles factices.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {PGlite}=require(process.env.EPS_PGLITE||'@electric-sql/pglite');
async function main(){
 const db=new PGlite();
 try{
  const fixture=fs.readFileSync(process.env.EPS_DB_FIXTURE,'utf8').split('CREATE OR REPLACE FUNCTION public.eps_distribution(')[0];
  await db.exec(fixture);
  await db.exec(`create table magasin_seuils(magasin_id int,article_id int,unite text,conditionnement text,primary key(magasin_id,article_id));
    alter table articles add column conditionnement text;
    alter table profiles add column sans_acces_app boolean not null default false;
    update profiles set sans_acces_app=true where nom='Test 8';
    insert into magasin_seuils values(1,4,'Colis',null),(2,4,'Rouleau',null);
    insert into mouvements_stock(magasin_id,article_id,type,quantite) values(1,4,'entree',4);
    create trigger t_mv before insert on mouvements_stock for each row execute function public.magasin_avant_insert();
    grant usage on schema auth to authenticated;
    grant execute on function auth.uid() to authenticated;`);
  if(process.env.EPS_DB_DEFS)for(const d of JSON.parse(fs.readFileSync(process.env.EPS_DB_DEFS,'utf8'))){
   if(['mouvement_saisir','mon_role','mon_site','magasin_visible','magasin_avant_insert'].includes(d.name))await db.exec(d.definition);
  }
  await db.exec(fs.readFileSync(path.join(__dirname,'units366.sql'),'utf8'));
  const get=async (sql,args=[])=>(await db.query(sql,args)).rows[0];
  const user=async (n,fn)=>{
   await db.exec("set app.test_user='00000000-0000-0000-0000-"+String(n).padStart(12,'0')+"'; set role authenticated;");
   try{return await fn()}finally{await db.exec('reset role')}
  };
  const rpc=(n,p)=>user(n,()=>get("select public.eps_unites366($1::jsonb) as v",[JSON.stringify(p)]).then(x=>x.v));
  const catalog=async(n=1)=>rpc(n,{action:'lire'});
  const submit=(n,p)=>user(n,()=>get("select public.mouvement_saisir($1::jsonb) as v",[JSON.stringify(p)]).then(x=>x.v));
  const read=async id=>(await catalog()).articles.find(x=>x.a===id);
  const t={magasin_id:1,jour:'2027-01-02',sens:'sortie',destination:'Magasin intérieur (côté piste)',nature:'Ravitaillement du magasin intérieur',
    transfert366:'00000000-0000-4000-b000-123456789123',ref:'AINO-01',force:false,lignes:[{a:4,q:2,entree:24,f:12,u:'Colis',v:'Rouleau',rev:0,obs:'Lot 1'}]};
  const old={magasin_id:2,jour:'2027-01-02',sens:'entree',transfert_de:1,lignes:[{a:4,q:1}]};
  const fmt={action:'format',a:4,u:'Colis',v:'Rouleau',f:12,rev:0,confirme:true,conditionnements:[null,null,null]};
  for(const id of [4,5,8,10])await assert.rejects(catalog(id),/habilités/);
  await assert.rejects(user(3,()=>get('select * from eps_units366.formats')),/permission denied/);
  await assert.rejects(user(3,()=>get("select eps_units366.preparer('{}')")),/permission denied/);
  await assert.rejects(rpc(3,fmt),/responsable/);
  assert.equal((await catalog(3)).config,false);
  assert.equal((await read(4)).f,null);
  await assert.rejects(submit(3,t),/quivalence/);
  await assert.rejects(submit(3,old),/différentes/);
  await assert.rejects(submit(3,{...t,transfert366:undefined}),/différentes/);
  await assert.rejects(rpc(1,{...fmt,f:0}),/entière/);
  const {rev}=await rpc(1,fmt);assert.equal((await read(4)).f,12);
  await assert.rejects(rpc(1,fmt),/modifiés/);
  await assert.rejects(submit(3,t),/quivalence/);
  t.lignes[0].rev=rev;
  const changed=o=>({...t,lignes:[{...t.lignes[0],...o}]});
  await assert.rejects(submit(3,changed({entree:25})),/correspondent/);
  await assert.rejects(submit(3,changed({q:1.5,entree:18})),/incomplet/);
  await assert.rejects(submit(3,changed({q:5,entree:60})),/insuffisant/);
  await assert.rejects(submit(3,{...t,lignes:t.lignes.concat(t.lignes)}),/répété/);
  assert.equal((await read(4)).reserve,4);assert.equal((await read(4)).piste,600);
  assert.equal(await submit(3,t),1);assert.equal(await submit(3,t),0);
  assert.equal((await read(4)).reserve,2);assert.equal((await read(4)).piste,624);
  assert.equal((await get("select count(*)::int n from mouvements_stock where note='Lot 1' and ref='AINO-01'")).n,2);
  await assert.rejects(submit(1,t),/déjà utilisée/);
  await assert.rejects(submit(1,{...t,transfert366:'00000000-0000-4000-b000-123456789124'}),/déjà été enregistré/);
  const y={...changed({q:5,entree:60}),transfert366:'00000000-0000-4000-b000-123456789124',ref:'AINO-02',force:true};
  assert.equal(await submit(3,y),1);assert.equal((await read(4)).reserve,-3);
  assert.equal((await get("select count(*)::int n from stock_verifs where magasin_id=1 and article_id=4")).n,1);
  assert.equal(await submit(3,{...old,lignes:[{a:1,q:0.25}]}),1);
  assert.equal((await read(1)).reserve,11.75);assert.equal((await read(1)).piste,98.25);
  await db.exec("update magasin_seuils set conditionnement='modifié' where article_id=4");
  assert.equal((await read(4)).f,null);
  assert.equal(await submit(3,{magasin_id:2,sens:'sortie',destination:'Terminal',nature:'Usage',lignes:[{a:4,q:1}]}),1);
  assert.equal((await read(4)).piste,683);
  console.log("OK · permissions, catalogue, formats, doubles écritures, anciens clients, stock, alerte, idempotence et annulation atomique.");
 }finally{await db.close()}
}
main().catch(e=>{console.error(e.message,e.detail,e.where,e.position);process.exitCode=1});
