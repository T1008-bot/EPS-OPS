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

test('Confirmation et annulation ne retirent que le compte Google choisi',async()=>{
  for (const [keep,drop] of [['first','second'],['second','first']]) {
    const ctx=scenario().c;
    const removed=[];
    const me={id:'agent',actif:true,email_confirmed_at:'2026-01-01',identities:[
      {identity_id:'first',user_id:'agent',provider:'google'},
      {identity_id:'second',user_id:'agent',provider:'google'},
      {identity_id:'mail',user_id:'agent',provider:'email'},
      {identity_id:'other',user_id:'someone',provider:'google'},
    ]};
    Object.assign(ctx,{ME:me,UID:me.id,ME0:null,PF:{m:''}});
    ctx.sb.from=()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:me})})})});
    ctx.sb.auth.getUser=async()=>({data:{user:me}});
    ctx.sb.auth.unlinkIdentity=async row=>{
      removed.push(row.identity_id);
      me.identities=me.identities.filter(i=>i!==row);
      return {error:null};
    };
    runInNewContext(fs.readFileSync(new URL('interface.js',import.meta.url),'utf8'),ctx);
    for(const id of [keep,'mail','other',null]){
      assert.equal(await ctx.epsFinish290(me.id,keep,id),false);
    }
    ctx.ME0={id:'admin'};
    assert.equal(await ctx.epsFinish290(me.id,keep,drop),false);
    ctx.ME0=null;
    assert.equal(await ctx.epsFinish290(me.id,keep,drop),true);
    assert.equal(await ctx.epsFinish290(me.id,keep,drop),false);
    assert.deepEqual(removed,[drop]);
  }
});

test('Connexion v291 : mot de passe en premier, Google en dernier, uniquement les fournisseurs activés', async () => {
  const nodes={'#pw':{},'#eye290':{},'#help290':{},'#social290':{isConnected:true,replaceChildren(){this.innerHTML=''}}};
  const ctx={LG_EPS:'logo', $:key=>nodes[key], epsMethods289:{google:{name:'Google',icon:''},apple:{name:'Apple',icon:''}}};
  runInNewContext(fs.readFileSync(new URL('interface.js',import.meta.url),'utf8'),ctx);
  const markup=ctx.epsLoginView290();
  assert.ok(markup.includes('</form>') && markup.indexOf('</form>') < markup.indexOf('id="social290"'));
  for (const methods of [[],['google'],['apple'],['google','apple']]) {
    ctx.epsSettings289=async()=>methods;
    await ctx.epsLogin289({isConnected:true});
    const html=nodes['#social290'].innerHTML;
    const expected=['apple','google'].filter(k=>methods.includes(k));
    assert.deepEqual(Array.from(html.matchAll(/data-social="(\w+)"/g),m=>m[1]),expected);
    if(expected.length) assert.ok(html.startsWith('<div class="divider290">ou</div>'));
    else assert.equal(html,'');
  }
});
