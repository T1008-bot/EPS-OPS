// Un seul clic natif par geste. Les paramètres d'une action ne sont pas des pages.
const epsInFlight295 = new WeakSet();
async function epsClick295(e) {
  const target=e.target?.closest ? e.target : e.target?.parentElement;
  if(!target || e.defaultPrevented)return;
  if(!target.closest("#md"))SXA=target.closest("[data-sx]")?.dataset.sx || null;
  const b=target.closest("[data-a],[data-p]");
  if(!b || b.matches(":disabled") || b.closest("[inert]"))return;
  const {a,p}=b.dataset;
  const registered=a && Object.hasOwn(ACT,a) && typeof ACT[a]==="function";
  if(!registered && !p)return;
  if(epsInFlight295.has(b)){e.preventDefault();return;}
  const uid=UID;
  let timer;
  try {
    let effect;
    if(registered)effect=ACT[a](b);
    else {
      SXA=null;
      if(b.closest("#nv")){NAVH=[];NAV=p;effect=draw();}
      else effect=navGo(p);
    }
    if(!effect || typeof effect.then!=="function")return;
    // Ne pas modifier l’état disabled du formulaire ni bloquer les autres boutons.
    epsInFlight295.add(b);
    if(b.isConnected)b.setAttribute("data-eps-pending","");
    timer=setTimeout(()=>{
      if(b.isConnected && uid===UID && b.getClientRects().length)toast("Action en cours. Vérifiez votre connexion si l’attente continue.");
    },8000);
    await effect;
  }catch{
    if(uid===UID)toast("Action non confirmée. Vérifiez le résultat avant de réessayer.");
  }finally{
    clearTimeout(timer);
    epsInFlight295.delete(b);
    b.removeAttribute("data-eps-pending");
  }
}
document.addEventListener("click",epsClick295);
