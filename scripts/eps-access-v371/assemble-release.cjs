'use strict';
// Offline assembly only. No DB connection. Private seed supplied out-of-band.
// Default SQL ends ROLLBACK. Never commit private output or user identifiers.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const order=['matrix','mixed','inventory','storage','rpc','edge'];
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const expected={accounting:['approvisionnement','coordinateur_ops','coordinateur_ops','direction','responsable_comptabilite','responsable_ops'],planning_extra:['responsable_rh'],stores_extra:['approvisionnement','responsable_comptabilite','responsable_rh']};
function assemble(seed,{commit=false,read=n=>fs.readFileSync(path.join(__dirname,'../../docs/sql/eps_access_'+n+'_371.DRAFT.sql'),'utf8')}={}){
 assert.ok(Array.isArray(seed)&&seed.length===10,'Missing approved seed mapping');
 for(const x of seed){assert.ok(Array.isArray(x)&&x.length===3&&UUID.test(x[0])&&Object.hasOwn(expected,x[1])&&expected[x[1]].includes(x[2]),'Invalid private seed record')}
 assert.equal(new Set(seed.map(x=>x[0])).size,7);assert.equal(new Set(seed.map(x=>x[0]+' '+x[1])).size,10);
 for(const [cap,roles] of Object.entries(expected))assert.deepEqual(seed.filter(x=>x[1]===cap).map(x=>x[2]).sort(),roles);
 for(const x of seed.filter(x=>x[1]==='stores_extra'))assert.ok(seed.some(y=>y[0]===x[0]&&y[2]===x[2]&&y[1]===(x[2]==='responsable_rh'?'planning_extra':'accounting')));
 const values=seed.map(([id,cap,role])=>"('"+id+"'::uuid,'"+cap+"','"+role+"')").join(',\n');
 const seedSQL=`create temporary table eps_access_release_seed(user_id uuid,capability text,expected_role text,primary key(user_id,capability)) on commit drop;
insert into eps_access_release_seed values ${values};
do $$begin
 if (select count(*) from eps_access_release_seed s join public.profiles p on p.id=s.user_id and p.role=s.expected_role and p.actif and not coalesce(p.sans_acces_app,false) and (s.expected_role='responsable_rh' or not coalesce(p.must_change,false)))<>10 then raise exception 'EPS access principal preflight mismatch';end if;
end $$;
insert into eps_access371.principals(user_id,capability) select user_id,capability from eps_access_release_seed;
do $$begin
 if (select count(*) from eps_access371.principals)<>10 then raise exception 'EPS access principal count mismatch';end if;
end $$;
`;
 const parts=order.map(n=>{const source=read(n);assert.equal([...source.matchAll(/^begin;\s*$/gmi)].length,1,'Outer BEGIN drift '+n);assert.equal([...source.matchAll(/^rollback; -- hard guard[^\n]*$/gmi)].length,1,'Outer ROLLBACK drift '+n);return source.replace(/^begin;\s*$/mi,'').replace(/^rollback; -- hard guard[^\n]*$/mi,'')});
 const anchor='revoke all on table eps_access371.principals from public,anon,authenticated;';assert.equal(parts[0].split(anchor).length,2);
 parts[0]=parts[0].replace(anchor,()=>anchor+'\n'+seedSQL);
 return 'begin;\n'+parts.join('\n\n')+'\n'+(commit?'commit; -- explicit reviewed release only':'rollback; -- default review only')+'\n';
}
module.exports={assemble};
if(require.main===module){const [seedFile,output,...flags]=process.argv.slice(2);assert.ok(seedFile&&output&&flags.every(x=>x==='--commit')&&flags.length<=1,'Usage: node assemble-release.cjs PRIVATE_SEED_JSON PRIVATE_OUTPUT_SQL [--commit]');assert.ok(!path.resolve(output).startsWith(path.resolve(__dirname,'../..')+path.sep),'Private SQL output must not be inside public repository');fs.writeFileSync(output,assemble(JSON.parse(fs.readFileSync(seedFile,'utf8')),{commit:flags.includes('--commit')}),{mode:0o600,flag:'wx'});console.log('Private atomic SQL assembled; no DB call; '+(flags.includes('--commit')?'explicit COMMIT requested':'default ROLLBACK'))}
