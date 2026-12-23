import test from 'node:test';
import assert from 'node:assert/strict';
import {useKey} from './keys.mjs';

const hostname='test.example.org';
const options={challenge:'AQID',rp:{id:hostname},user:{id:'BAUG'},rpId:hostname};
const ac=new AbortController();
function browser(credentials){
  Object.defineProperties(globalThis,{
    location:{configurable:true,value:{hostname}},
    navigator:{configurable:true,value:{credentials}},
    PublicKeyCredential:{configurable:true,value:class {}}
  });
}
test('Domain mismatch, cancellation or aborted challenge never reaches verification',async()=>{
  let verified=0;
  browser({get(){throw new DOMException('Annulé','NotAllowedError')}});
  const api=async(path,rpId=hostname)=>{
    if(!path.endsWith('options'))verified++;
    return {challenge_id:'c',options:{...options,rpId}};
  };
  await assert.rejects(useKey(path=>api(path,'other.example.org'),false,ac.signal),/domain/);
  await assert.rejects(useKey(api,false,ac.signal),{name:'NotAllowedError'});
  await assert.rejects(useKey(api,true,AbortSignal.abort()),{name:'AbortError'});
  assert.equal(verified,0);
});
test('Registration and sign-in on older browsers require verification and preserve binary fields',async()=>{
  const raw=new Uint8Array([255,254]).buffer;
  const credential={id:'__4',rawId:raw,type:'public-key',getClientExtensionResults:()=>({})};
  const received=[];
  browser({
    create({publicKey:p}){
      assert.deepEqual([...p.user.id],[4,5,6]);
      assert.equal(p.authenticatorSelection.userVerification,'required');
      assert.equal(p.authenticatorSelection.residentKey,'required');
      return {...credential,response:{attestationObject:raw,clientDataJSON:raw}};
    },
    get({publicKey:p}){
      assert.deepEqual([...p.challenge],[1,2,3]);
      assert.equal(p.userVerification,'required');
      return {...credential,response:{authenticatorData:raw,clientDataJSON:raw,signature:raw,userHandle:raw}};
    }
  });
  const api=async(path,body)=>{
    if(path.endsWith('options'))return {options,challenge_id:'local-id'};
    assert.equal(body.challenge_id,'local-id');
    assert.equal(body.credential.rawId,'__4');
    received.push([path,body.credential.response]);
  };
  await useKey(api,true,ac.signal);
  await useKey(api,false,ac.signal);
  assert.deepEqual(received,[['registration/verify',{attestationObject:'__4',clientDataJSON:'__4'}],
    ['authentication/verify',{authenticatorData:'__4',clientDataJSON:'__4',signature:'__4',userHandle:'__4'}]]);
});
