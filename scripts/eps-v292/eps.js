// EPS still uses supabase-js 2.45 for its PWA. Use the hosted Auth REST endpoints
// and the existing client for sessions; no second, competing storage listener.
async function epsKeysRequest292(owner, op, payload) {
  const sign=op==='authentication/options'||op==='authentication/verify';
  const headers={apikey:sb.supabaseKey, 'Content-Type':'application/json'};
  if (!sign) {
    if (!epsOwner290(owner)) throw Error('session');
    const {data:{session}}=await sb.auth.getSession();
    if (!session?.access_token || session.user.id!==owner) throw Error('session');
    const {data:{user}}=await sb.auth.getUser(session.access_token);
    if (!user || user.is_anonymous || user.id!==owner || !(user.email_confirmed_at || user.phone_confirmed_at))
      throw Error('session');
    if (op!=='list') {
      const {data:profile}=await sb.from('profiles').select('actif,must_change').eq('id',owner).maybeSingle();
      if (!profile?.actif || profile.must_change) throw Error('session');
    }
    if (!epsOwner290(owner)) throw Error('session');
    headers.Authorization='Bearer '+session.access_token;
  } else if (owner) throw Error('session');
  const path=sb.supabaseUrl+'/auth/v1/passkeys';
  let method='POST',url=path;
  if (op==='list') method='GET';
  else if (op==='delete' && /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(payload?.id)) {
    url+='/'+payload.id;method='DELETE';
  } else if(sign || op==='registration/options' || op==='registration/verify') url+='/'+op;
  else throw Error('request');
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
  try {
    const res=await fetch(url,{method,headers,signal:controller.signal,cache:'no-store',redirect:'error',
      body:method==='POST'?JSON.stringify(payload||{}):undefined});
    if (!res.ok) throw Error(res.status===429?'rate':res.status===401?'session':'request');
    if (method==='DELETE')return true;
    return await res.json();
  } finally {clearTimeout(timeout)}
}
async function epsKeysSession292(tokens) {
  if(!tokens?.access_token || !tokens.refresh_token || !tokens.user?.id) throw Error('session');
  const uid=tokens.user.id;
  const {data:{user}}=await sb.auth.getUser(tokens.access_token);
  if(!user || user.id!==uid || user.is_anonymous || !(user.email_confirmed_at||user.phone_confirmed_at))
    throw Error('session');
  const {data,error}=await sb.auth.setSession({
    access_token:tokens.access_token,refresh_token:tokens.refresh_token
  });
  if(error || data.session?.user.id!==uid) throw Error('session');
  // Always read actif and must_change from the server on a new sign-in.
  await start(uid);
}
function epsMountKeys292(el,owner) {
  if(!el || (owner && !epsOwner290(owner))) return;
  epsKeys292(el,{app:'EPS OPERATIONS',profile:!!owner,
    api:(op,data)=>epsKeysRequest292(owner,op,data),
    complete:epsKeysSession292,
    logout:async()=>{
      if(!epsOwner290(owner))throw Error('session');
      if(typeof pushOK==='function' && pushOK()){
        const sub=await (await navigator.serviceWorker.ready).pushManager.getSubscription();
        if(sub)await sb.from('push_abonnements').delete().eq('endpoint',sub.endpoint);
      }
      if((await sb.auth.signOut({scope:'local'})).error) throw Error('session');
      location.reload();
    }
  });
}
