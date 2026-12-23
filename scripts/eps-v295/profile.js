// Une indisponibilité du réseau ne révoque pas la session des autres appareils.
async function epsProfile295(uid) {
  for (let attempt=0; attempt<2; attempt++) {
    const ac=new AbortController(), timer=setTimeout(()=>ac.abort(),8500);
    try {
      const r=await sb.from("profiles").select("*").eq("id",uid).abortSignal(ac.signal).maybeSingle();
      if (!r.error) return r;
      if (r.status>=400 && r.status<500 && ![408,429].includes(r.status)) return r;
    } catch {} finally {clearTimeout(timer);}
    if (!attempt) await new Promise(resolve=>setTimeout(resolve,450));
  }
  return {error:true};
}
function epsRetry295() {
  const app=$("#app");
  app.innerHTML='<div class="card" role="alert" style="max-width:420px;margin:12vh auto;padding:22px"><h2>Connexion interrompue</h2><p>Impossible de vérifier votre profil. Vérifiez le réseau puis réessayez.</p><button class="btn p" type="button">Réessayer</button></div>';
  const retry=app.querySelector("button");
  retry.onclick=()=>{retry.disabled=true;location.reload();};
}
function epsSlow295(g,mn) {
  clearTimeout(epsSlow295.timer);
  epsSlow295.timer=setTimeout(()=>{
    if(g!==DG || !mn.isConnected)return;
    const waiting=mn.querySelector(":scope > .ld");
    if(!waiting || waiting.querySelector("button"))return;
    const retry=document.createElement("button");
    retry.type="button";retry.className="btn";retry.textContent="Recharger la page";
    retry.onclick=()=>{
      if(g===DG && waiting.isConnected && !document.querySelector("#md.on,dialog[open]") && !mn.querySelector("input,textarea,select,[contenteditable]"))location.reload();
    };
    waiting.appendChild(retry);
  },12000);
}
