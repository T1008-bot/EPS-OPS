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
    return r.ok ? epsAvailable289(await r.json()) : [];
  } catch { return []; } finally { clearTimeout(timer); }
}
function epsHas289(user, provider) {
  return user?.identities?.some(i => i.provider === provider && (!i.user_id || i.user_id === user.id));
}
async function epsLogin289(anchor) {
  const methods = await epsSettings289();
  if (!methods.length || !anchor?.isConnected) return;
  const box = document.createElement("div");
  box.style.cssText = "border-top:1px solid var(--b);padding-top:12px;margin-top:6px";
  box.innerHTML = `<div style="display:flex;gap:8px;flex-wrap:wrap">${methods.map(p =>
    `<button class="btn" type="button" style="display:flex;align-items:center;justify-content:center;gap:7px;flex:1" aria-label="Continuer avec ${epsMethods289[p].name}" data-social="${p}">${epsMethods289[p].icon}${epsMethods289[p].name}</button>`
  ).join("")}</div><p class="m" style="margin:10px 0 0">Première utilisation ? Utilisez votre mot de passe puis ouvrez « Mon profil » pour associer votre compte.</p>`;
  anchor.after(box);
  box.onclick = async e => {
    const b = e.target.closest("button[data-social]");
    if (!b || b.disabled) return;
    const buttons = box.querySelectorAll("button");
    buttons.forEach(el => el.disabled = true);
    const message = await epsBegin289(b.dataset.social, null);
    if (message) {
      buttons.forEach(el => el.disabled = false);
      toast(message);
    }
  };
}
async function epsAccount289() {
  if (!UID || ME0 || ME?.id !== UID || ME.must_change || !ME.actif) return "";
  const methods = await epsSettings289();
  if (!methods.length) return "";
  const {data:{user}} = await sb.auth.getUser();
  if (!user?.email_confirmed_at || user.id !== UID || ME0) return "";
  const row = p => epsHas289(user,p)
    ? `<span class="m">✓ ${epsMethods289[p].name} associé</span>`
    : `<button type="button" class="btn" data-a="epsLink289" data-provider="${p}">Associer ${epsMethods289[p].name}</button>`;
  return `<section class="card"><h2>Moyens de connexion</h2><div class="row" style="flex-wrap:wrap;gap:8px;justify-content:flex-start">${methods.map(row).join("")}</div></section>`;
}
function epsLink289(button) {
  const provider = button.dataset.provider;
  if (ME0 || !UID || UID !== ME?.id || PF?.m || !Object.hasOwn(epsMethods289,provider)) return;
  const name = epsMethods289[provider].name, uid = UID;
  mdOpen(`<h2>Associer ${name}</h2><p>Confirmez votre mot de passe EPS, puis sélectionnez votre propre compte ${name}. Vous conserverez vos accès actuels.</p>
    <label for="epsPass289">Mot de passe EPS</label><input type="password" autocomplete="current-password" id="epsPass289" required>
    <p id="epsErr289" class="m" role="alert"></p>
    <div class="row"><button type="button" class="btn" id="epsCancel289">Annuler</button><button type="submit" class="btn p" id="epsGo289">Continuer</button></div>`);
  const password = $("#epsPass289"), go = $("#epsGo289"), cancel = $("#epsCancel289"), error = $("#epsErr289");
  cancel.onclick = () => { password.value=""; mdClose(); };
  $("#mf").onsubmit = async e => {
    e.preventDefault();
    if (go.disabled || !password.value || !go.isConnected) return;
    go.disabled = cancel.disabled = true;
    const value = password.value;
    password.value = "";
    const message = await epsBegin289(provider, uid, value);
    if (message) { go.disabled = cancel.disabled = false; error.textContent = message; }
  };
}
async function epsBegin289(provider, uid, password) {
  const failure = "Ce moyen de connexion est indisponible. Réessayez ou contactez votre administrateur.";
  if (!(await epsSettings289()).includes(provider)) return failure;
  try {
    if (uid) {
      const {data:{user}} = await sb.auth.getUser();
      if (ME0 || UID !== uid || user?.id !== uid || !user.email_confirmed_at || !password || epsHas289(user,provider)) return failure;
      const {data:profile} = await sb.from("profiles").select("actif,must_change").eq("id",uid).maybeSingle();
      if (!profile?.actif || profile.must_change || ME0) return failure;
      const check = await sb.auth.signInWithPassword({email:user.email,password});
      if (check.error || check.data.user?.id !== uid) return "Vérifiez votre mot de passe EPS.";
      if (ME0 || UID !== uid) return failure;
    }
    const args = {provider, options:{redirectTo:location.origin+"/",skipBrowserRedirect:true}};
    const {data,error} = uid ? await sb.auth.linkIdentity(args) : await sb.auth.signInWithOAuth(args);
    if (error || !data.url) return failure;
    const url = new URL(data.url);
    if (url.origin !== (uid ? epsMethods289[provider].origin : sb.supabaseUrl) || url.username || url.password) return failure;
    // Only keep the type and expected account. Supabase handles the PKCE verifier.
    sessionStorage.setItem(epsKey289,JSON.stringify({provider,uid,at:Date.now()}));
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
    if (uid) toast(epsMethods289[provider].name+" est associé à votre compte EPS.");
    return {uid:user.id,linked:!!uid};
  } catch {
    if (exchanged) await sb.auth.signOut({scope:"local"}).catch(()=>{});
    else if (pending?.uid) {
      toast("Association non confirmée. Vérifiez vos moyens de connexion.");
      return {uid:pending.uid,linked:true};
    }
    return {failed:rejected};
  }
}
