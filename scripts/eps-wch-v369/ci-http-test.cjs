'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process'),crypto=require('node:crypto');
const {runLocalPsql,cleanPsqlError}=require('../eps-access-v371/psql-local.cjs');
const work=path.resolve(process.argv[2]),status=JSON.parse(fs.readFileSync(path.join(work,'local-status.json'),'utf8'));
const base=status.API_URL||status.api_url,anon=status.ANON_KEY||status.anon_key,service=status.SERVICE_ROLE_KEY||status.service_role_key,dbUrl=status.DB_URL||status.db_url;
const dbParsed=new URL(dbUrl||'about:blank');
if(!['postgres:','postgresql:'].includes(dbParsed.protocol)||!['127.0.0.1','localhost'].includes(dbParsed.hostname)||!dbParsed.port)throw Error('Not a verified local synthetic DB');
if(!base||!/^https?:\/\/(127\.0\.0\.1|localhost):\d+\/?$/.test(base)||!anon||!service)throw Error('Not a verified local fixture endpoint');
const api=base.replace(/\/$/,'');
async function req(route,token=anon,{method='GET',body,headers={}}={}){
 const r=await fetch(api+route,{method,headers:{apikey:anon,Authorization:'Bearer '+token,...(body===undefined?{}:{'Content-Type':'application/json'}),...headers},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(20000)});
 const t=await r.text();let data;try{data=JSON.parse(t)}catch{data=t}return {status:r.status,data};
}
function ok(r,label){if(!(r.status>=200&&r.status<300)){
 const code=typeof r.data?.error_code==='string'&&/^[a-z0-9_]{1,80}$/i.test(r.data.error_code)?r.data.error_code:'';
 const raw=[r.data?.msg,r.data?.message,r.data?.error_description].filter(x=>typeof x==='string').join(' ');
 const tags=raw.match(/custom access token hook|hook (?:execution|validation) (?:failed|error)|permission denied|does not exist|invalid claims|invalid role|database error|unexpected failure|timeout/gi)||[];
 throw Error(label+' HTTP '+r.status+(code?' ['+code+']':'')+(tags.length?' — '+[...new Set(tags)].join(', '):''));
 }return r.data}
function deny(r,label){assert.ok(r.status>=400&&r.status<500,label+' HTTP '+r.status)}
const profile={'Content-Profile':'pmr_api','Accept-Profile':'pmr_api'},supProfile={'Content-Profile':'pmr_supervisor_api','Accept-Profile':'pmr_supervisor_api'};
const rpc=(name,token,body={},headers=profile)=>req('/rest/v1/rpc/'+name,token,{method:'POST',body,headers});
const uuid=s=>{assert.match(s,/^[a-f0-9-]{36}$/i);return s};
const sql=s=>{const f=path.join(work,'ci-seed.sql');fs.writeFileSync(f,s);const r=runLocalPsql(dbUrl,['-f',f]);if(r.status!==0)throw Error('Local synthetic seed query failed; exit '+r.status+' '+cleanPsqlError(r.stderr,dbUrl))};
async function makeUser(which,pending=false){
 const email='pmr-ci-'+which+'@example.invalid',password=crypto.randomUUID()+'-TEST!';
 const d=ok(await req('/auth/v1/admin/users',service,{method:'POST',headers:{apikey:service},body:{email,password,email_confirm:true,app_metadata:pending?{eps_restricted_pending:true}:{}}}),'Auth admin create');
 return {id:uuid(d.id||d.user?.id),email,password};
}
async function login(u){const d=ok(await req('/auth/v1/token?grant_type=password',anon,{method:'POST',body:{email:u.email,password:u.password}}),'Real Auth password grant');assert.ok(d.access_token);return d.access_token}
function role(jwt){return JSON.parse(Buffer.from(jwt.split('.')[1],'base64url')).role}
// Local synthetic Phoenix protocol, no production subscription or payloads.
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function realtime(token,label){
 const url=api.replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+encodeURIComponent(anon)+'&vsn=1.0.0';
 const ws=new WebSocket(url),events=[];let acknowledged=false,refused=false;
 ws.addEventListener('message',ev=>{try{const m=JSON.parse(ev.data);if(m.event==='phx_reply'&&m.ref==='1'){acknowledged=m.payload?.status==='ok';refused=!acknowledged}
 if(m.event==='postgres_changes'&&m.payload?.data?.table==='vols')events.push(m.payload.data.record?.numero);
 if(m.event==='phx_error'||m.event==='phx_close')refused=true}catch{}});
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Realtime connect timeout '+label)),12000);ws.addEventListener('open',()=>{clearTimeout(timer);resolve()},{once:true});ws.addEventListener('error',()=>{clearTimeout(timer);refused=true;resolve()},{once:true})});
 if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify({topic:'realtime:pmr-fixture-'+label,event:'phx_join',payload:{config:{broadcast:{ack:false,self:false},presence:{key:''},postgres_changes:[{event:'INSERT',schema:'public',table:'vols'}],private:false},access_token:token},ref:'1'}));
 for(let i=0;i<24&&!acknowledged&&!refused;i++)await sleep(500);
 return {ws,events,get acknowledged(){return acknowledged},get refused(){return refused},close(){try{ws.close()}catch{}}};
}
async function waitEvent(c,record){for(let i=0;i<40&&!c.events.includes(record);i++)await sleep(500);assert.ok(c.events.includes(record),'Ordinary real Realtime INSERT baseline missing')}
function flightFixture(code){const id=crypto.randomUUID();sql(`insert into public.vols values('${id}','${code}','TEST','A','TEST',now(),null,null,'test')`);}
(async()=>{
 const legacy=await makeUser('legacy'),pmr=await makeUser('restricted',true),stale=await makeUser('stale'),pending=await makeUser('pending',true);
 const pendingToken=await login(pending);assert.equal(role(pendingToken),'wch_referent');deny(await rpc('legacy_confidential',pendingToken,{},{}),'Pending user default RPC');deny(await rpc('pmr369_me',pendingToken),'Pending user without provisioned membership');
 sql(`insert into public.profiles(id,role,nom,tel,matricule,actif,must_change,site,sans_acces_app) values ('${legacy.id}','superviseur_bagages','SYNTHETIC SUP','','LEGACY',true,false,null,false),('${pmr.id}','referent_wheelchairs','SYNTHETIC PMR','01010101','PMR',true,true,null,false),('${stale.id}','superviseur_bagages','SYNTHETIC STALE','','STALE',true,false,null,false);
 insert into public.agents values('PMR','0000',true);
 insert into pmr369.members(user_id,team,initial_password_hash,enabled) select id,pmr369.team_on(pmr369.shift_day()),encrypted_password,true from auth.users where id='${pmr.id}';`);
 const legacyToken=await login(legacy),token=await login(pmr),staleToken=await login(stale);
 assert.equal(role(legacyToken),'authenticated');assert.equal(role(token),'wch_referent');assert.equal(role(staleToken),'authenticated');
 const before=ok(await rpc('pmr369_me',token),'Restricted first-login identity');assert.equal(before.must_change,true);assert.ok(!before.badge&&!before.nom);
 deny(await rpc('pmr369_bootstrap',token,{p_day:null}),'Pre-password bootstrap');
 deny(await rpc('legacy_confidential',token,{},{}),'Default public RPC');
 deny(await rpc('legacy_confidential',token,{}, {'Content-Profile':'public'}),'Explicit legacy RPC');
 deny(await rpc('pmr369_me',token,{},{}),'Absent profile');
 deny(await rpc('pmr369_me',token,{}, {'Content-Profile':'pmr_api','Accept-Profile':'public'}),'Mismatched profile headers');
 deny(await req('/rest/v1/agents',token),'Legacy table');
 deny(await req('/rest/v1/rpc/pmr369_me',token,{headers:{'Accept-Profile':'pmr_api'}}),'GET restricted RPC');
 ok(await rpc('legacy_confidential',legacyToken,{},{}),'Legacy user retained access');
 // Demonstrate existing anonymous surface separately; this intentionally
 // unguarded synthetic legacy endpoint predates the new role.
 const legacyAnon=await rpc('legacy_confidential',anon,{},{});console.log('Synthetic legacy anon surface:',legacyAnon.status<400?'reachable (existing public endpoint; audit required)':'denied');
 deny(await rpc('pmr369_me',anon),'Anonymous PMR private API');
 const next=crypto.randomUUID()+'-NEW!';
 ok(await req('/auth/v1/user',token,{method:'PUT',body:{password:next}}),'Real Auth password update');
 // Password change may invalidate old token. Authenticate with the new password
 // before the guarded SQL unlock, preserving genuine Auth verification.
 pmr.password=next;const nextToken=await login(pmr);assert.equal(role(nextToken),'wch_referent');
 ok(await rpc('pmr369_unlock',nextToken),'Server verified password unlock');
 const after=ok(await rpc('pmr369_me',nextToken),'Unlocked own profile');assert.equal(after.badge,'0000');assert.equal(after.must_change,false);
 ok(await rpc('pmr369_bootstrap',nextToken,{p_day:null}),'Authorized restricted bootstrap');
 deny(await rpc('pmr369_daily_review',nextToken,{p_day:new Date().toISOString().slice(0,10)},supProfile),'Restricted supervisor API');
 const normalStream=await realtime(legacyToken,'normal'),staleStream=await realtime(staleToken,'stale-before');
 assert.ok(normalStream.acknowledged&&staleStream.acknowledged,'Ordinary Realtime channels not acknowledged');
 const syntheticBaseline='SYNTHETIC-RT1';flightFixture(syntheticBaseline);
 await waitEvent(normalStream,syntheticBaseline);await waitEvent(staleStream,syntheticBaseline);
 sql("update public.profiles set role='referent_wheelchairs' where id='"+stale.id+"'");
 deny(await rpc('legacy_confidential',staleToken,{},{}),'Stale ordinary JWT');
 const staleFresh=await realtime(staleToken,'stale-after'),restrictedStream=await realtime(nextToken,'restricted');
 const syntheticAfter='SYNTHETIC-RT2';flightFixture(syntheticAfter);await waitEvent(normalStream,syntheticAfter);await sleep(2500);
 for(const c of [staleStream,staleFresh,restrictedStream])assert.ok(!c.events.includes(syntheticAfter),'Restricted/converted stale Realtime received published record');
 for(const c of [normalStream,staleStream,staleFresh,restrictedStream])c.close();
 console.log('Synthetic Realtime baseline and denied active stale channel/reconnect/custom role passed.');
 // Edge guard using real local Auth validation, no external AI/data services.
 const edge='/functions/v1/pmr-legacy-fixture';
 ok(await req(edge,legacyToken,{method:'POST',body:{}}),'Legacy Edge');
 deny(await req(edge,nextToken,{method:'POST',body:{}}),'Restricted Edge');
 deny(await req(edge,staleToken,{method:'POST',body:{}}),'Stale profile Edge');
 deny(await req(edge,anon,{method:'POST',body:{}}),'Anonymous Edge fallback');
 // Storage private bucket with synthetic bytes. Baseline must succeed.
 ok(await req('/storage/v1/bucket',service,{method:'POST',headers:{apikey:service},body:{id:'pmr-ci-private',name:'pmr-ci-private',public:false}}),'Synthetic bucket');
 const up=await fetch(api+'/storage/v1/object/pmr-ci-private/test.txt',{method:'POST',headers:{apikey:service,Authorization:'Bearer '+service,'Content-Type':'text/plain'},body:'SYNTHETIC ONLY'});assert.ok(up.ok,'Synthetic upload');
 ok(await req('/storage/v1/object/list/pmr-ci-private',legacyToken,{method:'POST',body:{prefix:'',limit:10}}),'Legacy storage list');
 const restrictedList=await req('/storage/v1/object/list/pmr-ci-private',nextToken,{method:'POST',body:{prefix:'',limit:10}});assert.ok(restrictedList.status>=400||(restrictedList.status===200&&Array.isArray(restrictedList.data)&&restrictedList.data.length===0),'Restricted storage list leak');
 deny(await req('/storage/v1/object/authenticated/pmr-ci-private/test.txt',nextToken),'Restricted exact private object');
 deny(await req('/storage/v1/object/authenticated/pmr-ci-private/test.txt',staleToken),'Stale exact private object');
 // GraphQL: no synthetic data may escape even on HTTP 200 with errors.
 const graph=await req('/graphql/v1',nextToken,{method:'POST',body:{query:'{ agentsCollection { edges { node { matricule badge } } } }'}});
 assert.ok(graph.status>=400||(graph.status===200&&Array.isArray(graph.data?.errors)&&!graph.data?.data?.agentsCollection),'Restricted GraphQL data leak');
 const staleGraph=await req('/graphql/v1',staleToken,{method:'POST',body:{query:'{ volsCollection { edges { node { numero } } } }'}});assert.ok(staleGraph.status>=400||(staleGraph.status===200&&(!staleGraph.data?.data?.volsCollection||staleGraph.data.data.volsCollection.edges.length===0)),'Stale GraphQL data leak');
 console.log('PASS: real local Auth claims + forced password, REST/default/profile headers, stale token, Edge, Storage, GraphQL and Realtime denial.');
})().catch(e=>{console.error('Synthetic acceptance failed:',e.message);process.exitCode=1});
