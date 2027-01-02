import test from 'node:test';import assert from 'node:assert/strict';
import {handler,digest,rasterOK} from './core.mjs';
const vol='00000000-0000-4000-8000-000000000010',id='00000000-0000-4000-8000-000000000020',day='2000-01-01';
const key='team/1/'+day+'/'+vol+'/'+id+'.png',base64='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aZ1sAAAAASUVORK5CYII=';
const data=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
function req(q){return new Request('https://fixture.invalid',{method:'POST',body:JSON.stringify(q),headers:{'content-type':'application/json'}})}
const add={action:'add',day,vol,kind:'boarding',mime:'image/png',base64},get={action:'get',day,vol,photo:id};
function fx(opts={}){
 const calls=[];let image;const m={key,mime:'image/png',size:data.length};
 const d={authorize:async()=>opts.actor===undefined?{role:'wch_referent'}:opts.actor,
 prepare:async(a,q)=>{calls.push('scope');assert.equal(q.p_day,day);assert.equal(q.p_vol,vol);assert.equal(q.p_size,data.length);assert.equal(q.p_sha256,await digest(data));if(opts.scopeFail)throw Error();return{id,key}},
 upload:async(k,b,mime)=>{calls.push('upload');assert.equal(k,key);assert.equal(mime,'image/png');image=b;if(opts.uploadFail)throw Error()},
 commit:async i=>{calls.push('commit');if(opts.commitFail)throw Error();return{id:i,kind:'boarding',title:'Carte d’embarquement'}},
 fail:async()=>{calls.push('retain')},
 meta:async(a,q)=>{calls.push('meta');assert.equal(q.p_photo,id);if(opts.scopeFail)throw Error();return{...m,sha256:await digest(data)}},
 download:async()=>{calls.push('download');return opts.corrupt?new Uint8Array(data.length):data}};
 return {fn:handler(d),calls};
}
test('valid PNG only; upload and ready metadata, private response',async()=>{assert.equal(rasterOK(data,'image/png'),true);assert.equal(rasterOK(data,'image/jpeg'),false);const x=fx();const r=await x.fn(req(add));assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'private, no-store');assert.deepEqual(x.calls,['scope','upload','commit']);assert.equal((await r.json()).id,id)});
test('pending, no user, reviewer upload and invalid MIME blocked before privileged calls',async()=>{for(const actor of [null,{role:'wch_referent',pending:true},{role:'authenticated'},{role:'anon'}]){const x=fx({actor});assert.equal((await x.fn(req(add))).status,403);assert.deepEqual(x.calls,[])}const x=fx();assert.equal((await x.fn(req({...add,mime:'image/jpeg'}))).status,400);assert.deepEqual(x.calls,[])});
test('scope denial never reaches Storage; failures retained and never deleted',async()=>{let x=fx({scopeFail:true});assert.equal((await x.fn(req(add))).status,409);assert.deepEqual(x.calls,['scope']);for(const opt of ['uploadFail','commitFail']){x=fx({[opt]:true});assert.equal((await x.fn(req(add))).status,409);assert.deepEqual(x.calls,opt==='uploadFail'?['scope','upload','retain']:['scope','upload','commit','retain'])}});
test('reviewer exact authorization then verified bytes; corrupt object is not returned',async()=>{for(const opts of [{actor:{role:'authenticated'}},{actor:{role:'wch_referent'}}]){const x=fx(opts);const r=await x.fn(req(get));assert.equal(r.status,200);assert.deepEqual(await r.json(),{mime:'image/png',base64});assert.deepEqual(x.calls,['meta','download'])}for(const opt of ['scopeFail','corrupt']){const x=fx({[opt]:true});assert.equal((await x.fn(req(get))).status,403);assert.deepEqual(x.calls,opt==='scopeFail'?['meta']:['meta','download'])}});
test('oversized payload rejected before privileged calls',async()=>{const x=fx();assert.equal((await x.fn(req({...add,base64:'A'.repeat(2800001)}))).status,400);assert.deepEqual(x.calls,[])});
