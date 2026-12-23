let epsNotice290=null, epsPrevious290=null;
/* Connexion et association au profil EPS existant. */
const epsMethods289 = {
  google: {name:"Google", origin:"https://accounts.google.com", icon:'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.84C35.9 2.39 30.47 0 24 0 14.61 0 6.49 5.38 2.54 13.22l7.98 6.2C12.4 13.72 17.72 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.39-4.55H24v9.02h12.94c-.58 3.01-2.27 5.56-4.83 7.28l7.73 6C44.36 38.12 46.98 31.94 46.98 24.55Z"/><path fill="#FBBC05" d="M10.53 28.59a14.44 14.44 0 0 1-.01-9.17l-7.98-6.2A23.84 23.84 0 0 0 0 24c0 3.86.92 7.52 2.54 10.78Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.84-5.7l-7.73-6c-2.15 1.45-4.92 2.2-8.11 2.2-6.28 0-11.6-4.22-13.47-9.91l-7.99 6.19C6.49 42.62 14.61 48 24 48Z"/></svg>'},
  apple: {name:"Apple", origin:"https://appleid.apple.com", icon:'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 26"><path fill="currentColor" d="M17.55.64c.19 1.48-.5 3.05-1.36 4.07-.94 1.11-2.45 1.93-3.91 1.82-.22-1.48.56-3.06 1.38-3.99.94-1.09 2.56-1.86 3.89-1.9ZM21.72 8.91a5.43 5.43 0 0 0-2.64 4.61c.03 3.47 3.06 4.61 3.11 4.63-.03.09-.49 1.68-1.6 3.33-.96 1.43-2.01 2.83-3.58 2.85-1.55.03-2.06-.93-3.87-.93-1.8 0-2.37.9-3.86.97-1.52.06-2.71-1.52-3.69-2.95-2.01-2.92-3.55-8.25-1.5-11.87 1.05-1.8 2.91-2.95 4.93-2.98 1.54-.03 2.98 1.04 3.9 1.04.91 0 2.62-1.29 4.42-1.09.78.03 2.92.32 4.38 2.39Z"/></svg>'},
};
const epsKey289 = "eps-social-flow";
let epsCallback289 = (() => {
  const query = new URLSearchParams(location.search);
  const hash = new URLSearchParams(location.hash.slice(1));
  if (!query.has("code") && !query.has("error") && !hash.has("error") && !hash.has("code")) return null;
  history.replaceState(null, "", location.pathname);
  return {code: query.get("code"), error: query.has("error") || hash.has("error")};
})();
function epsAvailable289(settings) {
  if (settings?.disable_signup !== true) return [];
  return Object.keys(epsMethods289).filter(p => settings.external?.[p] === true);
}
async function epsSettings289() {
  const ctrl = new AbortController(), timer = setTimeout(()=>ctrl.abort(),2400);
  try {
    const r = await fetch(sb.supabaseUrl+"/auth/v1/settings", {
      headers:{apikey:sb.supabaseKey}, cache:"no-store", signal:ctrl.signal
    });
    if(!r.ok)return [];
    const settings=await r.json(), available=epsAvailable289(settings);
    if(settings?.passkeys_enabled===true)available.push("passkey");
    return available;
  } catch { return []; } finally { clearTimeout(timer); }
}
function epsHas289(user, provider) {
  return user?.identities?.some(i => i.provider === provider && (!i.user_id || i.user_id === user.id));
}
async function epsBegin289(provider, uid, password, previous=null) {
  const failure = "Ce moyen de connexion est indisponible. Réessayez ou contactez votre administrateur.";
  if (!(await epsSettings289()).includes(provider)) return failure;
  try {
    if (uid) {
      const {data:{user}} = await sb.auth.getUser();
      if (!epsOwner290(uid) || user?.id !== uid || !user.email_confirmed_at || !password) return failure;
      const ids=epsGoogle290(user);
      if (previous ? provider!=="google" || ids.length!==1 || ids[0].identity_id!==previous : epsHas289(user,provider)) {
        return "Vos moyens de connexion ont changé. Rouvrez votre profil.";
      }
      const {data:profile} = await sb.from("profiles").select("actif,must_change").eq("id",uid).maybeSingle();
      if (!profile?.actif || profile.must_change || ME0) return failure;
      const check = await sb.auth.signInWithPassword({email:user.email,password});
      if (check.error || check.data.user?.id !== uid) return "Vérifiez votre mot de passe EPS.";
      if (ME0 || UID !== uid) return failure;
    }
    const args = {provider, options:{redirectTo:location.origin+"/",skipBrowserRedirect:true, ...(uid && provider==="google"?{queryParams:{prompt:"select_account"}}:{})}};
    const {data,error} = uid ? await sb.auth.linkIdentity(args) : await sb.auth.signInWithOAuth(args);
    if (error || !data.url) return failure;
    const url = new URL(data.url);
    if (url.origin !== (uid ? epsMethods289[provider].origin : sb.supabaseUrl) || url.username || url.password) return failure;
    // Only keep the type and expected account. Supabase handles the PKCE verifier.
    sessionStorage.setItem(epsKey289,JSON.stringify({provider,uid,previous,at:Date.now()}));
    location.assign(url.href);
    return "";
  } catch { return failure; }
}
async function epsReturn289() {
  const callback = epsCallback289;
  if (!callback) return null;
  epsCallback289 = null;
  let pending, exchanged = false;
  const rejected = "Connexion non confirmée. Utilisez votre mot de passe EPS puis vérifiez l’association dans Mon profil.";
  try {
    pending = JSON.parse(sessionStorage.getItem(epsKey289));
    sessionStorage.removeItem(epsKey289);
    const age = Date.now() - pending?.at;
    if (!pending || !(age >= 0 && age <= 600000) || !Object.hasOwn(epsMethods289,pending.provider)) {
      toast("La demande de connexion a expiré. Réessayez.");
      return null;
    }
    const {uid,provider} = pending;
    if (uid && (await sb.auth.getUser()).data.user?.id !== uid) return {failed:rejected};
    if (callback.error || !callback.code || !(await epsSettings289()).includes(provider)) throw Error();
    const {data,error} = await sb.auth.exchangeCodeForSession(callback.code);
    if (error || !data.session) throw Error();
    exchanged = true;
    const {data:{user}} = await sb.auth.getUser();
    if (!user?.email_confirmed_at || user.id !== data.session.user.id ||
        (uid && user.id !== uid) || !epsHas289(user,provider)) throw Error();
    if (uid) {
      epsNotice290=null; epsPrevious290=null;
      if (provider==="google" && pending.previous) {
        const ids=epsGoogle290(user);
        if(ids.length===2 && ids.some(i=>i.identity_id===pending.previous)){
          epsPrevious290={uid,id:pending.previous,until:pending.at+600000};
        }else{
          epsNotice290={uid,warning:true,title:"Changement à vérifier",text:"Vérifiez les comptes Google dans votre profil."};
        }
      } else {
        const name=epsMethods289[provider].name;
        epsNotice290={uid,title:"Compte "+name+" associé",text:"Utilisez "+name+" à la prochaine connexion."};
      }
    }
    return {uid:user.id,linked:!!uid};
  } catch {
    if (exchanged) await sb.auth.signOut({scope:"local"}).catch(()=>{});
    else if (pending?.uid) {
      epsNotice290={uid:pending.uid,warning:true,title:"Association non confirmée",text:"Vérifiez les adresses de votre profil. L’adresse choisie est peut-être déjà associée."};
      toast(epsNotice290.title);
      return {uid:pending.uid,linked:true};
    }
    return {failed:rejected};
  }
}
