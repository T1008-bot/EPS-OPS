import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const full=[1,2,3].map(n=>readFileSync(new URL('../../dist/eps-app-v266-'+n+'.js',import.meta.url),'utf8')).join('');
function between(a,b){
 const i=full.indexOf(a),j=full.indexOf(b,i+1);assert(i>=0&&j>i,a);
 return full.slice(i,j);
}
const startup=between('async function epsProfile295','/* envoi des mesures');
function fixture(responses){
 const state={events:[],attempts:0};
 const sb={
 auth:{getSession:async()=>({data:{session:{user:{id:'test'}}}}),signOut:async options=>state.events.push('logout')},
 rpc:async()=>({data:true}),
 from(name){
  assert.equal(name,'profiles');
  return {select(){return this},eq(k,id){assert.equal(id,'test');return this},abortSignal(){return this},async maybeSingle(){state.attempts++;return responses.shift();}};
 }
 };
 const context={sb,URLSearchParams,localStorage:{removeItem(){}},location:{search:''},AbortController,clearTimeout,
 setTimeout:(f,n)=>n===450?setTimeout(f,0):setTimeout(f,n),
 epsReturn289:async()=>null,__mk(){},pageLogin:()=>state.events.push('login'),shell:()=>state.events.push('home'),pageChange:()=>state.events.push('change')};
 const start=runInNewContext('let ME,UID;'+startup+';epsRetry295=()=>state.events.push("retry");start',{...context,state});
 return {state,start};
}
const active={data:{id:'test',actif:true}};
const lost={error:{message:'offline'},status:0};
test('Coupure transitoire, lecture retentée sans révocation',async()=>{
 const {state,start}=fixture([lost,active]);await start();
 assert.deepEqual(state.events,['home']);assert.equal(state.attempts,2);
});
test('Hors ligne persistant, aucune ouverture de session ni déconnexion',async()=>{
 const {state,start}=fixture([lost,lost]);await start();
 assert.deepEqual(state.events,['retry']);
});
test('Profil inactif ou absent, refus maintenu',async()=>{
 for(const r of [{data:null},{data:{id:'test',actif:false}}]){
  const {state,start}=fixture([r]);await start();assert.deepEqual(state.events,['logout','login']);
 }
});
test('L’identité et le changement de mot de passe restent contrôlés',async()=>{
 let x=fixture([active]);await x.start('autre');assert.deepEqual(x.state.events,['login']);assert.equal(x.state.attempts,0);
 x=fixture([{data:{...active.data,must_change:true}}]);await x.start();assert.deepEqual(x.state.events,['change']);
});
test('Une navigation dépassée ne remplit pas le cache de la page suivante',async()=>{
 const section=between('if(ref!=="shift")await BOOT;','if (!["shift","presd","tach","prof"].includes(ref)');
 let release;let calls=0;
 const ctx={BOOT:new Promise(resolve=>release=resolve),DG:1,NAV:"vols",VC:{},V:{vols(){calls++;return "vols"},prof(){calls++;return "profil"}}};
 const draw=runInNewContext('(async function(){const g=DG,ref=NAV;let h;'+section+'})',ctx);
 const first=draw();ctx.NAV="prof";ctx.DG++;const second=draw();release();await Promise.all([first,second]);assert.equal(calls,1);assert.deepEqual(ctx.VC,{});
});
test('Filtre du retard en JSON avec matricule texte',()=>{
 const filter=between('.select("jour,equipe,lignes,fait_nom").contains(','.order("jour"');
 const api={select(){return this},contains(key,val){assert.equal(key,'lignes');return val}};
 const value=runInNewContext('api'+filter,{api,mat:'0098'});
 assert.deepEqual(JSON.parse(value),[{m:'0098',s:'r'}]);
});
