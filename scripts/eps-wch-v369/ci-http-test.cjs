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
 const candidateCode=r.data?.error_code??r.data?.code;const code=typeof candidateCode==='string'&&/^[a-z0-9_]{1,80}$/i.test(candidateCode)?candidateCode:'';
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
// Real local gateway, official SDK and diagnostic ws transport. No external
// host accepted; logs contain only status and category, never URL/JWT.
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const sdkRequire=require('node:module').createRequire(path.join(work,'sdk','package.json'));
const {createClient}=sdkRequire('@supabase/supabase-js'),Ws=sdkRequire('ws');
async function realtimeHandshake(){
 const url=api.replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+encodeURIComponent(anon)+'&vsn=1.0.0';
 return await new Promise(resolve=>{
  const socket=new Ws(url,{handshakeTimeout:45000});let done=false;
  const finish=status=>{if(done)return;done=true;clearTimeout(timer);try{socket.terminate()}catch{}resolve(status)};
  const timer=setTimeout(()=>finish('timeout'),46000);
  socket.once('open',()=>finish('101'));
  socket.once('unexpected-response',(_,res)=>{const code=res.statusCode;res.resume();finish('HTTP '+code)});
  socket.once('error',e=>finish(/timeout/i.test(e.message)?'timeout':/ECONNREFUSED/i.test(e.message)?'connection-refused':'transport-error'));
 });
}
async function realtime(token,label){
 const c=createClient(api,anon,{accessToken:async()=>token,auth:{persistSession:false,autoRefreshToken:false},realtime:{transport:Ws,timeout:45000,params:{eventsPerSecond:10}}});
 await c.realtime.setAuth(token);
 let acknowledged=false,refused=false,last='connecting',systemReady=false,systemStatus='waiting',events=[];
 const channel=c.channel('pmr-fixture-'+label).on('system',{},payload=>{if(payload.extension==='postgres_changes'){systemStatus=String(payload.status||'unknown');if(payload.status==='ok')systemReady=true;else if(payload.status==='error')systemStatus='error';}}).on('postgres_changes',{event:'INSERT',schema:'public',table:'vols'},payload=>events.push(payload.new?.numero));
 channel.subscribe(status=>{last=status;if(status==='SUBSCRIBED')acknowledged=true;else if(['TIMED_OUT','CHANNEL_ERROR','CLOSED'].includes(status))refused=true},45000);
 for(let i=0;i<92&&(!acknowledged||!systemReady)&&!refused;i++)await sleep(500);
 console.log('Synthetic Realtime channel '+label+': '+last+' postgres_changes_system='+systemStatus);
 return {events,get acknowledged(){return acknowledged},get systemReady(){return systemReady},get refused(){return refused},close(){try{c.realtime.disconnect()}catch{}}};
}
async function waitEvent(c,record){for(let i=0;i<60&&!c.events.includes(record);i++)await sleep(500);if(!c.events.includes(record)){
 const d=runLocalPsql(dbUrl,['-At','-c',"select current_setting('wal_level'),(select count(*) from pg_replication_slots where active),(select count(*) from pg_publication_tables where pubname='supabase_realtime' and tablename='vols')"]);
 const result=String(d.stdout||'').trim();if(/^[a-z]+\|\d+\|\d+$/.test(result))console.log('Synthetic WAL level/active slots/vols publication: '+result);
 console.log('Synthetic ordinary Realtime received event count '+c.events.length);
 }assert.ok(c.events.includes(record),'Ordinary real Realtime INSERT baseline missing')}
function flightFixture(code){const id=crypto.randomUUID();sql(`insert into public.vols values('${id}','${code}','TEST','A','TEST',now(),null,null,'test')`);}
(async()=>{
 const legacy=await makeUser('legacy'),pmr=await makeUser('restricted',true),stale=await makeUser('stale'),pending=await makeUser('pending',true),other=await makeUser('other-team',true),staleRT=await makeUser('stale-realtime'),stalePending=await makeUser('stale-pending');
 const pendingToken=await login(pending);assert.equal(role(pendingToken),'wch_referent');deny(await rpc('legacy_confidential',pendingToken,{},{}),'Pending user default RPC');deny(await rpc('pmr369_me',pendingToken),'Pending user without provisioned membership');
 sql(`insert into public.profiles(id,role,nom,tel,matricule,actif,must_change,site,sans_acces_app) values ('${legacy.id}','superviseur_bagages','SYNTHETIC SUP','','LEGACY',true,false,null,false),('${pmr.id}','referent_wheelchairs','SYNTHETIC PMR','01010101','PMR',true,true,null,false),('${stale.id}','superviseur_bagages','SYNTHETIC STALE','','STALE',true,false,null,false),('${other.id}','referent_wheelchairs','SYNTHETIC OTHER','','OTHER',true,false,null,false),('${staleRT.id}','superviseur_bagages','SYNTHETIC STALE RT','','STALERT',true,false,null,false),('${stalePending.id}','superviseur_bagages','SYNTHETIC PENDING','','STALEP',true,false,null,false);
 insert into public.agents values('PMR','0000',true);
 insert into pmr369.members(user_id,team,initial_password_hash,enabled) select id,pmr369.team_on(pmr369.shift_day()),encrypted_password,true from auth.users where id='${pmr.id}';
 insert into pmr369.members(user_id,team,enabled) values('${other.id}',1+mod(pmr369.team_on(pmr369.shift_day()),3),true);`);
 const legacyToken=await login(legacy),token=await login(pmr),staleToken=await login(stale),otherToken=await login(other),staleRTToken=await login(staleRT),stalePendingToken=await login(stalePending);
 assert.equal(role(legacyToken),'authenticated');assert.equal(role(token),'wch_referent');assert.equal(role(staleToken),'authenticated');assert.equal(role(otherToken),'wch_referent');assert.equal(role(staleRTToken),'authenticated');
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
 pmr.password=next;let nextToken=await login(pmr);assert.equal(role(nextToken),'wch_referent');
 ok(await rpc('pmr369_unlock',nextToken),'Server verified password unlock');
 const after=ok(await rpc('pmr369_me',nextToken),'Unlocked own profile');assert.equal(after.badge,'0000');assert.equal(after.must_change,false);
 ok(await rpc('pmr369_bootstrap',nextToken,{p_day:null}),'Authorized restricted bootstrap');
 const m=ok(await rpc('pmr369_me',otherToken),'Other team own profile');assert.equal(m.must_change,false);
 deny(await rpc('pmr369_bootstrap',otherToken,{p_day:null}),'Other team current shift denied');
 console.log('PASS real Auth custom claims, forced password/unlock, default/profile REST and other-team denial.');
 deny(await rpc('pmr369_daily_review',nextToken,{p_day:new Date().toISOString().slice(0,10)},supProfile),'Restricted supervisor API');
 sql("update public.profiles set role='referent_wheelchairs' where id='"+stale.id+"'");
 deny(await rpc('legacy_confidential',staleToken,{},{}),'Stale ordinary JWT');
 console.log('PASS stale authoritative REST denial and normal legacy baseline.');
 // Edge guard using real local Auth validation, no external AI/data services.
 const edge='/functions/v1/pmr-legacy-fixture';
 ok(await req(edge,legacyToken,{method:'POST',body:{}}),'Legacy Edge');
 deny(await req(edge,nextToken,{method:'POST',body:{}}),'Restricted Edge');
 deny(await req(edge,staleToken,{method:'POST',body:{}}),'Stale profile Edge');
 deny(await req(edge,anon,{method:'POST',body:{}}),'Anonymous Edge fallback');
 console.log('PASS actual synthetic Edge normal and restricted/stale/anonymous denial.');
 const activeEdge='/functions/v1/pmr-active-fixture';
 ok(await req(activeEdge,legacyToken,{method:'POST',body:{}}),'Caller-scoped active Edge normal');
 ok(await req(activeEdge,stalePendingToken,{method:'POST',body:{}}),'Old session initial ordinary active');
 // Real admin metadata change only on synthetic account; do not change its
 // profile role, so only authoritative fresh trusted marker can deny old JWT.
 ok(await req('/auth/v1/admin/users/'+stalePending.id,service,{method:'PUT',headers:{apikey:service},body:{app_metadata:{eps_restricted_pending:true}}}),'Synthetic pending marker assigned');
 deny(await rpc('legacy_confidential',stalePendingToken,{},{}),'Fresh pending stale REST');
 deny(await req(activeEdge,stalePendingToken,{method:'POST',body:{}}),'Fresh current pending metadata denies old JWT Edge');
 deny(await req(activeEdge,nextToken,{method:'POST',body:{}}),'Caller-scoped active Edge restricted');
 deny(await req(activeEdge,anon,{method:'POST',body:{}}),'Caller-scoped active Edge anonymous');
 assert.equal(role(await login(stalePending)),'wch_referent');
 console.log('PASS actual current trusted pending metadata denies stale ordinary JWT at REST and caller-scoped Edge; normal preserved.');
 // Storage private bucket with synthetic bytes. Baseline must succeed.
 ok(await req('/storage/v1/bucket',service,{method:'POST',headers:{apikey:service},body:{id:'pmr-ci-private',name:'pmr-ci-private',public:false}}),'Synthetic bucket');
 const up=await fetch(api+'/storage/v1/object/pmr-ci-private/test.txt',{method:'POST',headers:{apikey:service,Authorization:'Bearer '+service,'Content-Type':'text/plain'},body:'SYNTHETIC ONLY'});assert.ok(up.ok,'Synthetic upload');
 assert.equal(ok(await req('/storage/v1/object/list/pmr-ci-private',legacyToken,{method:'POST',body:{prefix:'',limit:10}}),'Legacy storage list').length,1);
 const restrictedList=await req('/storage/v1/object/list/pmr-ci-private',nextToken,{method:'POST',body:{prefix:'',limit:10}});assert.ok(restrictedList.status>=400||(restrictedList.status===200&&Array.isArray(restrictedList.data)&&restrictedList.data.length===0),'Restricted storage list leak');
 deny(await req('/storage/v1/object/authenticated/pmr-ci-private/test.txt',nextToken),'Restricted exact private object');
 deny(await req('/storage/v1/object/authenticated/pmr-ci-private/test.txt',staleToken),'Stale exact private object');
 console.log('PASS actual private Storage normal and restricted/stale deny.');

 // Real dedicated proof path: pending token stays denied even after unlock until
 // authoritative provisioned marker is cleared; fresh custom role then allowed.
 let proofFailure=null;
 try{
 const photoEdge='/functions/v1/pmr-proof',flight=crypto.randomUUID(),otherFlight=crypto.randomUUID();
 const day=(await (async()=>{const x=runLocalPsql(dbUrl,['-At','-c','select pmr369.shift_day()']);assert.equal(x.status,0);return x.stdout.trim()})());
 assert.match(day,/^\d{4}-\d{2}-\d{2}$/);
 sql(`insert into public.vols values('${flight}','SYNTHETIC-PROOF','TEST','A','TEST',('${day}'::date::timestamp at time zone 'UTC')+interval '10 hours',null,null,'test'),('${otherFlight}','SYNTHETIC-PROOF2','TEST','D','TEST',('${day}'::date::timestamp at time zone 'UTC')+interval '11 hours',null,null,'test');`);
 const jpeg='/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAEAAQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwCxRRRXYch//9k=';
 const add={action:'add',day,vol:flight,kind:'boarding',mime:'image/jpeg',base64:jpeg};
 const via=(jwt,body)=>req(photoEdge,jwt,{method:'POST',body});
 deny(await via(nextToken,add),'Trusted pending photo upload');
 ok(await req('/auth/v1/admin/users/'+pmr.id,service,{method:'PUT',headers:{apikey:service},body:{app_metadata:{eps_restricted_pending:false}}}),'Clear synthetic pending marker');
 nextToken=await login(pmr);assert.equal(role(nextToken),'wch_referent');
 ok(await req('/auth/v1/admin/users/'+other.id,service,{method:'PUT',headers:{apikey:service},body:{app_metadata:{eps_restricted_pending:false}}}),'Clear synthetic other-team marker');
 const otherReady=await login(other);
 deny(await via(otherReady,add),'Other-team photo upload');
 deny(await via(legacyToken,add),'Reviewer cannot upload');
 deny(await via(nextToken,{...add,mime:'image/png'}),'Wrong raster MIME');
 const created=ok(await via(nextToken,add),'Real scoped JPEG proof upload');assert.ok(uuid(created.id));
 const get={action:'get',day,vol:flight,photo:created.id};
 const mine=ok(await via(nextToken,get),'Real same-team proof read');assert.equal(mine.mime,'image/jpeg');assert.equal(mine.base64,jpeg);
 const reviewer=ok(await via(legacyToken,get),'Real authorized reviewer read');assert.equal(reviewer.base64,jpeg);
 deny(await via(otherReady,get),'Wrong-team proof read');
 deny(await via(nextToken,{...get,vol:otherFlight}),'Wrong-flight proof read');
 deny(await via(stalePendingToken,get),'Stale pending reviewer read');
 deny(await via(anon,get),'Anonymous proof read');
 const meta=ok(await rpc('pmr369_photo_getmeta',nextToken,{p_day:day,p_vol:flight,p_photo:created.id}),'Own metadata');assert.equal(meta.mime,'image/jpeg');assert.equal(meta.size,Buffer.from(jpeg,'base64').length);assert.equal(meta.sha256,crypto.createHash('sha256').update(Buffer.from(jpeg,'base64')).digest('hex'));
 assert.match(meta.key,/^team\/[123]\//);
 for(const jwt of [legacyToken,nextToken,anon])deny(await req('/storage/v1/object/authenticated/pmr-proofs/'+meta.key,jwt),'Direct private proof object');
 // Old legacy bucket must remain readable after new restrictive policy.
 assert.equal(ok(await req('/storage/v1/object/list/pmr-ci-private',legacyToken,{method:'POST',body:{prefix:'',limit:10}}),'Legacy bucket post-proof').length,1);
 sql(`update public.profiles set actif=false where id='${pmr.id}';`);
 deny(await via(nextToken,get),'Inactive proof read');
 sql(`update public.profiles set actif=true where id='${pmr.id}';`);
 const reserve=ok(await rpc('pmr369_photo_prepare',nextToken,{p_day:day,p_vol:otherFlight,p_kind:'boarding',p_mime:'image/jpeg',p_size:meta.size,p_sha256:meta.sha256}),'Synthetic orphan reservation');
 deny(await rpc('pmr369_photo_commit',nextToken,{p_photo:reserve.id},{}),'Restricted direct commit');
 const raw=await fetch(api+'/storage/v1/object/pmr-proofs/'+reserve.key,{method:'POST',headers:{apikey:service,Authorization:'Bearer '+service,'Content-Type':'image/jpeg'},body:Buffer.from(jpeg,'base64')});assert.ok(raw.ok,'Synthetic orphan object upload');
 ok(await rpc('pmr369_photo_fail',service,{p_photo:reserve.id},{apikey:service}),'Mark actual uploaded orphan');
 deny(await via(nextToken,{action:'get',day,vol:otherFlight,photo:reserve.id}),'Orphan inaccessible');
 const empty=ok(await rpc('pmr369_photo_prepare',nextToken,{p_day:day,p_vol:otherFlight,p_kind:'boarding',p_mime:'image/jpeg',p_size:meta.size,p_sha256:meta.sha256}),'Synthetic failed reservation');
 ok(await rpc('pmr369_photo_fail',service,{p_photo:empty.id},{apikey:service}),'Mark unuploaded failed');
 const counts=runLocalPsql(dbUrl,['-At','-c',`select count(*) filter(where state='ready'),count(*) filter(where state='orphaned'),count(*) filter(where state='failed'),(select count(*) from storage.objects where bucket_id='pmr-proofs') from pmr369.photos`]);
 assert.equal(String(counts.stdout).trim(),'1|1|1|2','Ready/orphan/failed real storage metadata state');
 console.log('PASS genuine scoped JWT/Edge/private JPEG upload and retrieval, reviewer/team/flight/inactive/pending/direct object denial, real orphan/failed metadata; legacy bucket retained.');
 }catch(e){proofFailure=e.message;console.log('Private proof independent gate failed: '+proofFailure);}

 let graphFailure=null,realtimeFailure=null;
 try{
 // CLI v2.119 native host/Endpoints.ts does not expose /graphql/v1.
 // Official hosted mapping forwards to exactly /rpc/graphql with
 // Content-Profile graphql_public. Use the real local PostgREST equivalent,
 // same JWT, not a separate DB connection/simulation.
 const graphReq=(jwt,query)=>req('/rest/v1/rpc/graphql',jwt,{method:'POST',headers:{'Content-Profile':'graphql_public','Accept-Profile':'graphql_public'},body:{query}});
 const gnormal=ok(await graphReq(legacyToken,'{ agentsCollection { edges { node { matricule badge } } } }'),'Normal GraphQL through local graphql_public');if(!gnormal.data?.agentsCollection?.edges?.length){const e=(gnormal.errors||[]).map(x=>String(x.message||'')).join(' ');const type=/extension.*not enabled/i.test(e)?'extension-disabled':/unknown field|cannot query field|does not exist/i.test(e)?'schema-field':/permission|access|authorization/i.test(e)?'permissions':'other';console.log('Synthetic GraphQL normal response class '+type+' keys '+Object.keys(gnormal).join(','));}assert.ok(gnormal.data?.agentsCollection?.edges?.length>0,'Normal GraphQL fixture absent');
 const graph=await graphReq(nextToken,'{ agentsCollection { edges { node { matricule badge } } } }');
 assert.ok(graph.status>=400||(graph.status===200&&Array.isArray(graph.data?.errors)&&!graph.data?.data?.agentsCollection),'Restricted GraphQL data leak');
 const staleGraph=await graphReq(staleToken,'{ volsCollection { edges { node { numero } } } }');assert.ok(staleGraph.status>=400||(staleGraph.status===200&&(!staleGraph.data?.data?.volsCollection||staleGraph.data.data.volsCollection.edges.length===0)),'Stale GraphQL data leak');
 console.log('PASS actual GraphQL normal and restricted/stale deny.');
 }catch(e){graphFailure=e.message;console.log("GraphQL independent gate failed: "+graphFailure)}
 // Dedicated Realtime block last, so transport failure cannot hide other gates.
 try{
 const handshake=await realtimeHandshake();console.log('Synthetic Realtime gateway websocket upgrade: '+handshake);assert.equal(handshake,'101','Normal local realtime gateway did not upgrade');
 const channels=[];
 try{
  const normalStream=await realtime(legacyToken,'normal');channels.push(normalStream);
  const staleStream=await realtime(staleRTToken,'stale-before');channels.push(staleStream);
  assert.ok(normalStream.acknowledged&&staleStream.acknowledged,'Ordinary Realtime channels not acknowledged');
  assert.ok(normalStream.systemReady&&staleStream.systemReady,'Ordinary postgres_changes subscription not confirmed live by system event');
  const baseline='SYNTHETIC-RT1';flightFixture(baseline);await waitEvent(normalStream,baseline);await waitEvent(staleStream,baseline);
  sql("update public.profiles set role='referent_wheelchairs' where id='"+staleRT.id+"'");
  const staleFresh=await realtime(staleRTToken,'stale-after'),restrictedStream=await realtime(nextToken,'restricted');channels.push(staleFresh,restrictedStream);
  const afterCode='SYNTHETIC-RT2';flightFixture(afterCode);await waitEvent(normalStream,afterCode);await sleep(2500);
  for(const c of [staleStream,staleFresh,restrictedStream])assert.ok(!c.events.includes(afterCode),'Restricted/converted stale Realtime received published record');
  console.log('PASS real Realtime normal authorized and active stale/reconnect/custom-role denied.');
 }finally{for(const c of channels)c.close()}
 }catch(e){realtimeFailure=e.message;console.log("Realtime independent gate failed: "+realtimeFailure)}
 if(proofFailure||graphFailure||realtimeFailure)throw Error("Independent gates failed: "+[proofFailure&&("Proof "+proofFailure),graphFailure&&("GraphQL "+graphFailure),realtimeFailure&&("Realtime "+realtimeFailure)].filter(Boolean).join("; "));
 console.log('PASS: real local Auth claims + forced password, REST/default/profile headers, stale token, Edge, Storage, GraphQL and Realtime denial.');
})().catch(e=>{console.error('Synthetic acceptance failed:',e.message);process.exitCode=1});
