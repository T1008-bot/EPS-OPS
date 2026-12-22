import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {runInNewContext} from 'node:vm';
const js = fs.readFileSync(new URL('auth.js',import.meta.url),'utf8');

function scenario({reject=false, uid='agent', current='agent', result='agent', enabled=true,
  provider='google', returned='google', at=Date.now(), error=false}={}) {
  const events=[];
  const user=id=>({id,email_confirmed_at:'2026-12-20',identities:[{provider:returned,user_id:id}]});
  let exchanged=false;
  const c = {
    location:{search:error?'?error=cancel':'?code=local',hash:'',pathname:'/'},
    history:{replaceState:(_a,_b,path)=>events.push(path)},
    toast(){},URLSearchParams,AbortController,setTimeout,clearTimeout,
    sessionStorage:{
      getItem:()=>JSON.stringify({provider,uid,at}),
      removeItem:()=>events.push('used')
    },
    fetch:async()=>({ok:true,json:async()=>({external:{google:true,apple:true},disable_signup:enabled})}),
    sb:{auth:{
      getUser:async()=>({data:{user:user(exchanged?result:current)}}),
      exchangeCodeForSession:async code=>{
        events.push(code);exchanged=true;
        return {data:{session:{user:user(result)}},error:reject};
      },
      signOut:async ({scope})=>events.push(scope)
    }}
  };
  runInNewContext(js,c);
  return {c,events};
}
test('Mot de passe seul tant que les inscriptions publiques restent possibles',()=>{
  const {c}=scenario();
  for(const input of [null,{}, {external:{google:true}},{disable_signup:false,external:{apple:true}}])
    assert.equal(c.epsAvailable289(input).length,0);
  assert.deepEqual([...c.epsAvailable289({disable_signup:true,external:{google:false,apple:true}})],['apple']);
});
test('Le retour nettoie l’URL et ne peut être consommé qu’une fois',async()=>{
  for(const uid of ['agent',null]) {
    const {c,events}=scenario({uid});
    assert.equal((await c.epsReturn289()).linked,!!uid);
    assert.equal(await c.epsReturn289(),null);
    assert.deepEqual(events,['/','used','local']);
  }
});
test('Aucun échange après annulation, expiration, changement de session ou désactivation',async()=>{
  for(const values of [{error:true},{at:0},{current:'other'},{provider:'unknown'},{enabled:false}]){
    const {c,events}=scenario(values);
    await c.epsReturn289();
    assert.deepEqual(events,['/','used']);
  }
});
test('Un profil différent ou une identité manquante entraîne une déconnexion locale',async()=>{
  for(const values of [{result:'other'},{returned:'apple'}]){
    const {c,events}=scenario(values);
    assert.ok((await c.epsReturn289()).failed);
    assert.deepEqual(events,['/','used','local','local']);
  }
});
