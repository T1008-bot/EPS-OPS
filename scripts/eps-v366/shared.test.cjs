'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test');
const source=fs.readFileSync('dist/eps-app-v266-2.js','utf8');
const slice=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i);assert(i>=0&&j>i);return source.slice(i,j)};
const d={id:21,ref:'FICTIF',type:'DE',etabli_par:'issuer',de_etape:'redigee',statut:'propose',delegue_uid:'chefA',delegue2_uid:'chefB',tache_id:101,tache2_id:102,revision_282:0};
const nodes=[{hidden:true,textContent:''}];
let opened=[],notices=[],modal=false,personal=[{signature:null},{signature:'done'},{signature:null}],filter='';
const ctx=vm.createContext({UID:'chefA',ME:{role:'chef_nettoyage'},VUE:false,ACT:{},DE_DIRN:[],DE_ETAB:[],flight285:{notice:x=>x},ntRouteOk:()=>true,ntDetail:()=>{},mdClose:()=>{modal=false},bdmLookup:async()=>null,document:{querySelector:()=>modal?{}:null,querySelectorAll:()=>nodes},toast:x=>notices.push(x),deLoad:async()=>d,deRemise:async(id,rev)=>{opened.push([id,rev]);modal=true},deLire274:async id=>{opened.push(['personal',id]);modal=true},deRPC274:async()=>personal,sb:{from:()=>({select:()=>({or:q=>{filter=q;return {maybeSingle:async()=>({data:d})}}})})}});
vm.runInContext(slice('const D282=(()=>{','async function deRemise(id,expectedRevision) {')+'\nglobalThis.shared=D282;',ctx);
vm.runInContext(slice('async function ntOuvrir(raw) {','let NTA=null,NTP=null')+'\nglobalThis.openNotice=ntOuvrir;',ctx);
vm.runInContext(slice('let countEpoch366=0;','const seen366=new WeakSet();')+'\nglobalThis.refresh=refreshDE366;',ctx);
ctx.ACT.tfiche=async b=>{assert.equal(await ctx.shared.linked({id:+b.dataset.i}),true)};
test('notification delegated chef A opens exact same DE even revision zero',async()=>{ctx.UID='chefA';opened=[];assert.equal(await ctx.openNotice({lien:'tach',ref:'101'}),true);assert.deepEqual(opened,[[21,0]]);assert.equal(filter,'tache_id.eq.101,tache2_id.eq.101')});
test('secondary chef B opens same DE directly using secondary task ID',async()=>{ctx.UID='chefB';opened=[];assert.equal(await ctx.openNotice({lien:'tach',ref:'102'}),true);assert.deepEqual(opened,[[21,0]]);assert.equal(filter,'tache_id.eq.102,tache2_id.eq.102')});
test('denied actor cannot open delegated DE, closed DE cannot reopen signing',async()=>{ctx.UID='other';opened=[];await ctx.shared.linked({id:102});assert.deepEqual(opened,[]);ctx.UID='chefA';d.de_etape='signee';await ctx.shared.linked({id:101});assert.deepEqual(opened,[]);d.de_etape='redigee'});
test('personal deep link kept separate; badge includes unsigned personal demands only',async()=>{ctx.UID='chefB';opened=[];assert.equal(await ctx.openNotice({lien:'prof',ref:'de-app:20'}),true);assert.deepEqual(opened,[['personal',20]]);await ctx.refresh();assert.equal(nodes[0].textContent,'2');assert.equal(nodes[0].hidden,false);personal=[{signature:'done'}];await ctx.refresh();assert.equal(nodes[0].hidden,true)});

test('cold start cached notification and warm notification share exact route and recipient guard',async()=>{
 let cached=null,seen=[],state={};
 ctx.sessionStorage={getItem:k=>state[k]||null,setItem:(k,v)=>state[k]=v,removeItem:k=>delete state[k]};
 ctx.caches={open:async()=>({match:async()=>cached?{json:async()=>cached}:undefined,delete:async()=>{cached=null}})};
 ctx.ntSafe=x=>x;
 ctx.ntCount=()=>{};ctx.URL=URL;ctx.location={href:'https://example.test/?n=11'};ctx.history={replaceState:()=>{}};
 ctx.sb={from:t=>{
   if(t==='discipline')return {select:()=>({or:q=>({maybeSingle:async()=>({data:d})})})};
   let id,uid;const q={select:()=>q,eq:(k,v)=>{if(k==='id')id=v;if(k==='user_id')uid=v;return q},maybeSingle:async()=>{seen.push([id,uid]);return {data:{id,ref:id==='11'?'102':'de-app:20',lien:id==='11'?'tach':'prof',lu:true}}}};
   return q;
 }};
 vm.runInContext('let NTP=null,NTLAST="",NTR=0;const NTKEY="pending",NTDONE="done";function ntKeepLocal(x){NTP=x;if(x)sessionStorage.setItem(NTKEY,JSON.stringify(x));else sessionStorage.removeItem(NTKEY)};globalThis.ntKeep=ntKeepLocal;'+slice('async function ntRead(){','function ntCapture(){')+'\nglobalThis.readNotice=ntRead;',ctx);
 ctx.UID='chefB';d.de_etape='redigee';opened=[];
 cached={id:'11',cle:'cold1',t:Date.now()};await ctx.readNotice();assert.deepEqual(opened,[[21,0]]);assert.deepEqual(seen,[['11','chefB']]);
 opened=[];vm.runInContext('ntKeep({id:"12",cle:"warm2",t:Date.now()})',ctx);await ctx.readNotice();assert.deepEqual(opened,[['personal',20]]);assert.deepEqual(seen,[['11','chefB'],['12','chefB']]);
});
