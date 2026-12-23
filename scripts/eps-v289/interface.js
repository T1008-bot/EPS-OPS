/* Interface de connexion EPS. Les entrées et l'installation conservent leurs identifiants. */
function epsLoginView290(err) {
  return `<div class="auth290 eps-login"><div class="access-panel">
    <div class="brandArt"><div class="brandName"><div><img src="${LG_EPS}" alt="EPS"></div>
      <div><strong>EPS OPERATIONS</strong><small>Nouakchott–Oumtounsy</small></div></div>
      <!-- airport290 -->
    </div>
    <div class="access-form"><h1>Connexion</h1>
    <div class="pk-root" id="epsKeysLogin"></div><p class="welcome291 pk-welcome">Accédez à votre espace de travail.</p>
    ${err ? `<div class="alert290" role="alert">${E(err)}</div>` : ""}
    <form id="lf"><label for="t">Téléphone ou e-mail</label>
    <div class="field290"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4.5 21v-1.5a6 6 0 0 1 6-6h3a6 6 0 0 1 6 6V21"/></svg><input id="t" type="text" inputmode="email" autocomplete="username" placeholder="Votre identifiant" autocapitalize="none" spellcheck="false" required></div>
    <div class="pair290"><label for="pw">Mot de passe</label><button type="button" id="mdpo">Mot de passe oublié ?</button></div>
    <div class="field290"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/></svg><input id="pw" type="password" autocomplete="current-password" placeholder="Votre mot de passe" autocapitalize="none" spellcheck="false" required>
      <button type="button" aria-label="Afficher le mot de passe" id="eye290"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/></svg></button></div>
    <button type="submit" class="enter290 cta">Se connecter <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></button></form>
    <div id="social290" aria-live="polite"><div class="divider290">ou</div><div class="enter290" aria-busy="true"><span class="spin290"></span>Options de connexion…</div></div>
    <div id="help290"></div>
    <div class="access-foot"><button type="button" id="ins" style="display:none"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>Installer l’application</button></div>
    </div></div></div>`;
}
function epsReveal290(input,button) {
  button.onclick=()=>{
    const show=input.type==="password";
    input.type=show?"text":"password";
    button.setAttribute("aria-label",show?"Masquer le mot de passe":"Afficher le mot de passe");
    button.innerHTML=show?'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M2 12Q5 7 7 7m4-2Q17 4 22 12l-2 3M2 12Q8 22 16 18"/></svg>':'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/></svg>';
  };
}
function epsWait290(button,label) {
  const root=button.closest(".auth290") || button.closest("form");
  const buttons=[...root.querySelectorAll("button:not(:disabled)")], original=button.innerHTML;
  root.setAttribute("aria-busy","true");
  buttons.forEach(b=>b.disabled=true);
  button.innerHTML=`<span class="spin290"></span>${E(label)}`;
  const restore=()=>{
    root.removeAttribute("aria-busy");
    button.innerHTML=original;
    buttons.forEach(b=>b.disabled=false);
    removeEventListener("pageshow",restore);
  };
  addEventListener("pageshow",restore,{once:true});
  return restore;
}
// L'état statique du SVG correspond à la fin du décollage.
function epsTakeoff291(scene) {
  if (!scene || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const path=scene.querySelector(".route291"), plane=scene.querySelector(".aircraft291");
  const beacon=scene.querySelector(".beacon"), length=path.getTotalLength();
  const start=performance.now();
  function draw(now) {
    if (!scene.isConnected) return;
    const t=Math.min(1,Math.max(0,(now-start)/2650));
    const d=length*(1-(1-t)**2.25);
    const pos=path.getPointAtLength(d), next=path.getPointAtLength(Math.min(length,d+2));
    const prev=path.getPointAtLength(Math.max(0,d-2));
    const angle=Math.atan2(next.y-prev.y,next.x-prev.x)*180/Math.PI;
    plane.setAttribute("transform",`translate(${pos.x} ${pos.y}) rotate(${angle}) scale(.85)`);
    const count=Math.max(0,Math.floor((d-30)/9));
    path.setAttribute("stroke-dasharray","3 6 ".repeat(count)+"0 500");
    path.style.opacity=count?".95":"0";
    beacon.style.opacity=String(.62+.38*Math.cos(3*Math.PI*t)**2);
    if (t<1) requestAnimationFrame(draw);
  }
  draw(start);
}
async function epsLogin289(anchor) {
  epsTakeoff291($(".eps-login .oum291"));
  epsReveal290($("#pw"),$("#eye290"));
  const box=$("#social290");
  const available = await epsSettings289();
  const methods = ["apple","google"].filter(p=>available.includes(p));
  if(!anchor?.isConnected || !box?.isConnected)return;
  if(available.includes("passkey"))epsMountKeys292($("#epsKeysLogin"),null);
  if(!methods.length){box.replaceChildren();return;}
  box.innerHTML='<div class="divider290">ou</div>'+methods.map(p=>`<button class="enter290 provider290" type="button" data-social="${p}">${epsMethods289[p].icon}Continuer avec ${epsMethods289[p].name}</button>`).join("");
  $("#help290").innerHTML=`<details class="access-help"><summary><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.5 2.6Q12 12 12 14m0 3v.25"/></svg>Première connexion avec ${methods.map(p=>epsMethods289[p].name).join(" ou ")}</summary>
    <p>Connectez-vous d’abord avec votre mot de passe EPS. Dans <b>Mon profil</b>, ouvrez <b>Moyens de connexion</b> puis choisissez <b>Associer</b>.</p></details>`;
  box.onclick=async e=>{
    const b=e.target.closest("button[data-social]");
    if(!b || b.disabled || box.closest('[aria-busy="true"]'))return;
    const restore=epsWait290(b,"Ouverture de "+epsMethods289[b.dataset.social].name+"…");
    const message=await epsBegin289(b.dataset.social,null);
    if(message){restore();toast(message);}
  };
}

function epsGoogle290(user) {
  return (user?.identities||[]).filter(i=>i.provider==="google" && i.user_id===user.id && i.identity_id)
    .sort((a,b)=>(a.created_at||"").localeCompare(b.created_at||""));
}
function epsAddress290(i) {
  const address=i?.identity_data?.email;
  return typeof address==="string" && address.trim()?address.trim():"Adresse non communiquée";
}
function epsOwner290(uid){
  return !!uid && UID===uid && ME?.id===uid && ME.actif && !ME0 && !ME.must_change && !PF?.m;
}

function epsBanner290(user) {
  if(epsNotice290?.uid!==user.id)return "";
  const {title,text,warning}=epsNotice290;
  return `<div class="notice290 ${warning?'warn290':''}" role="status"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 7-7"/></svg><div><b>${E(title)}</b><small>${E(text)}</small></div>
    <button type="button" aria-label="Masquer la confirmation" data-a="epsDismiss290"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>`;
}
async function epsAccount289() {
  const uid=UID;
  if(!epsOwner290(uid))return "";
  const [methods,{data:{user}}]=await Promise.all([epsSettings289(),sb.auth.getUser()]);
  if(!(user?.email_confirmed_at || user?.phone_confirmed_at) || user.id!==uid || !epsOwner290(uid))return "";
  const banner=epsBanner290(user);
  const visible=Object.keys(epsMethods289).filter(p=>methods.includes(p)||epsHas289(user,p));
  const keys=methods.includes("passkey")?'<div class="pk-root" id="epsKeysProfile"></div>':'';
  if(!visible.length && !keys)return banner;
  const row=p=>{
    const ids=p==="google"?epsGoogle290(user):user.identities.filter(i=>i.provider===p&&i.user_id===uid);
    const label=epsMethods289[p].name;
    return `<button type="button" class="accountRow290" data-a="epsLink289" data-provider="${p}">
      <span class="accountLogo290">${epsMethods289[p].icon}</span>
      <span class="accountMain290"><b>${label}</b>${ids.length?'<span class="associated290">✓ Associé</span>':''}
        ${ids.map(i=>`<small>${E(epsAddress290(i))}</small>`).join("")}
        ${ids.length>1?'<small class="warn290">Plusieurs comptes actifs. Choisissez celui à conserver.</small>':''}
      </span>${ids.length?'<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>':'<b>Associer</b>'}
    </button>`;
  };
  return banner+`<section class="card methods290"><h2>Moyens de connexion</h2>${keys}${visible.map(row).join("")}</section>`;
}
function epsPanel290(title,body) {
  mdOpen(`<div class="google290"><div class="gHead290"><h2>${title}</h2><button type="button" id="gClose290" aria-label="Fermer"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
    ${body}<div id="epsErr289" role="alert"></div></div>`);
  const cancel=()=>{mdClose();$("#mf").replaceChildren()};
  $("#gClose290").onclick=cancel;
  if($("#epsCancel289"))$("#epsCancel289").onclick=cancel;
  if($("#epsPass289"))epsReveal290($("#epsPass289"),$("#gEye290"));
}
const epsSecret290=`<label for="epsPass289">Mot de passe EPS</label><div class="gPass290">
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/></svg><input type="password" autocomplete="current-password" id="epsPass289" required placeholder="Votre mot de passe">
  <button type="button" id="gEye290" aria-label="Afficher le mot de passe"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/></svg></button></div>`;
async function epsLink289(button) {
  const provider=button.dataset.provider, uid=UID;
  if(!epsOwner290(uid) || !Object.hasOwn(epsMethods289,provider) || button.disabled)return;
  button.disabled=true;
  let user;
  try{user=(await sb.auth.getUser()).data.user;}catch{}finally{button.disabled=false;}
  if(!button.isConnected || !epsOwner290(uid) || user?.id!==uid || !user.email_confirmed_at)return toast("Session non confirmée. Réessayez.");
  const ids=epsGoogle290(user), name=epsMethods289[provider].name;
  const current=provider==="google"?ids[0]:user.identities.find(i=>i.provider===provider&&i.user_id===uid);
  if(provider==="google" && ids.length>1)return epsReview290(user);
  if(!current)return epsAsk290(provider,uid,null);
  epsPanel290(epsMethods289[provider].icon+"Compte "+name,
    `<div class="id290">${E(epsAddress290(current))}</div>
    <p>Ce compte vous permet de vous connecter à EPS OPERATIONS.</p>
    ${provider==="google"?'<button type="button" class="btn p" id="change290">Changer de compte Google</button>':''}
    <button type="button" class="gMinor290" id="epsCancel289">Fermer</button>`);
  if($("#change290"))$("#change290").onclick=()=>epsAsk290(provider,uid,current.identity_id);
}
function epsAsk290(provider,uid,previous) {
  const name=epsMethods289[provider].name;
  epsPanel290(previous?"Changer de compte":"Associer "+name,`<p>Confirmez votre mot de passe EPS, puis choisissez votre ${previous?"nouveau ":""}compte ${name}.</p>
    ${epsSecret290}<button type="submit" class="btn p" id="epsGo289">Continuer <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></button>
    <button type="button" class="gMinor290" id="epsCancel289">Annuler</button>`);
  const go=$("#epsGo289"), password=$("#epsPass289"), error=$("#epsErr289");
  $("#mf").onsubmit=async e=>{
    e.preventDefault();
    if(go.disabled || !password.value || !go.isConnected || !epsOwner290(uid))return;
    const restore=epsWait290(go,"Vérification…");
    const value=password.value; password.value="";
    const msg=await epsBegin289(provider,uid,value,previous);
    if(msg){restore();error.textContent=msg;}
  };
}
function epsReview290(user) {
  const ids=epsGoogle290(user), uid=user.id;
  const previous=epsPrevious290?.uid===uid && epsPrevious290.until>Date.now() && ids.length===2 ?
    ids.find(i=>i.identity_id===epsPrevious290.id) : null;
  const next=ids.find(i=>i!==previous);
  if (!next || !epsOwner290(uid))return;
  const before=ids.indexOf(previous), after=ids.indexOf(next);
  const option=(id,i)=>`<option value="${i}">${E(epsAddress290(id))}</option>`;
  epsPanel290("Confirmer le changement", previous ?
    `<p>Remplacer <b>${E(epsAddress290(previous))}</b> par cette adresse Google ?</p>
    <div class="id290">${E(epsAddress290(next))}</div>
    <p>Les deux adresses sont actives jusqu’à votre choix. Votre profil, vos droits et votre historique restent inchangés.</p>
    <button class="btn p" type="submit" data-drop="${before}">Confirmer le changement</button>
    <button class="gMinor290" type="submit" data-drop="${after}">Annuler et conserver l’ancienne adresse</button>` :
    `<p>Plusieurs adresses sont associées. Sélectionnez celle à retirer et confirmez avec votre mot de passe EPS.</p>
    <label for="drop290">Adresse à retirer</label><select id="drop290" required><option value="">Choisir une adresse</option>${ids.map(option).join("")}</select>
    ${epsSecret290}<button class="btn p" type="submit" id="remove290">Retirer cette adresse</button>`);
  const error=$("#epsErr289");
  $("#mf").onsubmit=async event=>{
    event.preventDefault();
    const button=event.submitter;
    if(!button || button.disabled || !epsOwner290(uid))return;
    const index=previous?button.dataset.drop:$("#drop290").value;
    if(!index)return;
    const remove=ids[Number(index)], keep=ids.find(i=>i!==remove);
    const password=$("#epsPass289")?.value;
    if($("#epsPass289"))$("#epsPass289").value="";
    const restore=epsWait290(button,"Vérification…");
    try {
      if(previous && !(epsPrevious290?.until>Date.now()))throw Error();
      if(!previous){
        if(!password || !user.email)throw Error();
        const check=await sb.auth.signInWithPassword({email:user.email,password});
        if(check.error || check.data.user?.id!==uid){error.textContent="Vérifiez votre mot de passe EPS.";return;}
      }
      if(!await epsFinish290(uid,keep?.identity_id,remove?.identity_id))throw Error();
      const cancelled=previous && keep===previous;
      epsNotice290={uid,title:cancelled?"Compte initial conservé":"Compte Google modifié",text:"Utilisez Google à la prochaine connexion."};
      epsPrevious290=null;
      mdClose();$("#mf").replaceChildren();
      await draw(1);
    }catch{error.textContent="Modification non confirmée. Rouvrez votre profil et vérifiez les adresses associées."}
    finally{restore()}
  };
}
async function epsFinish290(uid,keep,remove) {
  if(!epsOwner290(uid) || !keep || !remove || keep===remove)return false;
  const [result,profile]=await Promise.all([sb.auth.getUser(),sb.from("profiles").select("actif,must_change").eq("id",uid).maybeSingle()]);
  const user=result.data.user,ids=epsGoogle290(user),drop=ids.find(i=>i.identity_id===remove);
  if(!epsOwner290(uid) || user?.id!==uid || !user.email_confirmed_at || !profile.data?.actif || profile.data.must_change ||
    !drop || !ids.some(i=>i.identity_id===keep))return false;
  const {error}=await sb.auth.unlinkIdentity(drop);
  if(error)return false;
  const updated=(await sb.auth.getUser()).data.user, list=epsGoogle290(updated);
  return epsOwner290(uid) && updated?.id===uid && list.some(i=>i.identity_id===keep) && !list.some(i=>i.identity_id===remove);
}
