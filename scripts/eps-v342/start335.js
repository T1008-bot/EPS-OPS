// Santé de la connexion et ouverture. Aucune lecture des pages sans profil actif vérifié.
const net335=(()=>{
 const host="https://gkvavxjwcdyicvqgqzut.supabase.co";
 const reads=new Set(["profiles","agents","agents_nni","config_alertes","statuts_jour","situation_staff","rapports_staff","prises_service","notifications","alertes","rapports_detail","alerte_checks","messages_vol","vols"]);
 const query=new Set(["noms_sans_acces_app","login_par_email"]);
 let failures=0, blockedUntil=0;
 function failed(){
  failures=Math.min(5,failures+1);
  blockedUntil=Math.max(blockedUntil,Date.now()+Math.min(180000,5000*(2**failures)));
 }
 function available(){return !document.hidden && navigator.onLine!==false && Date.now()>=blockedUntil}
 async function request(input,options={}){
  const url=new URL(typeof input==='string'?input:input.url||input,location.href);
  if(url.origin!==host)return fetch(input,options);
  const method=String(options.method||input.method||'GET').toUpperCase(),path=url.pathname;
  const auth=path==='/auth/v1/token'||path==='/auth/v1/user'||path==='/auth/v1/settings';
  const read=(method==='GET'||method==='HEAD')&&path.startsWith('/rest/v1/')&&reads.has(path.slice(9));
  const rpc=path.startsWith('/rest/v1/rpc/')&&query.has(path.slice(13));
  if(!auth&&!read&&!rpc)return fetch(input,options);
  // Délais propres aux accès de démarrage. Les écritures métier gardent leur comportement.
  const ms=auth?8500:(rpc?8500:(path==='/rest/v1/profiles'?6500:18000));
  const ac=new AbortController(),old=options.signal||input.signal;
  const cancel=()=>ac.abort();
  if(old?.aborted)cancel();else old?.addEventListener('abort',cancel,{once:true});
  const timeout=setTimeout(cancel,ms);
  try{
   const r=await fetch(input,{...options,signal:ac.signal});
   if(r.status>=500||r.status===429||r.status===408)failed();
   else if(r.ok&&path==='/rest/v1/profiles'){failures=0;blockedUntil=0}
   return r
  }catch(e){
   if(!old?.aborted)failed();
   throw e
  }finally{clearTimeout(timeout);old?.removeEventListener('abort',cancel)}
 }
 return {request,available};
})();

let reprise335=0, timer335=0, waiting335=null;
function epsRetry295(uid=null){
 const app=$("#app");
 if(!app||$("#pg"))return;
 clearTimeout(timer335);
 const delay=[8000,18000,35000,65000,120000][Math.min(4,reprise335++)]+Math.round(Math.random()*2500);
 app.innerHTML='<div id="eps-reprise" class="card" role="status" style="width:min(calc(100% - 32px),400px);align-self:center;margin:auto;padding:24px;box-sizing:border-box;max-height:88dvh;overflow:auto"><div style="font-size:12px;letter-spacing:1.6px;color:#2356a2;font-weight:800;margin-bottom:10px">EPS OPERATIONS</div><h2>Connexion en attente</h2><p></p><button class="btn p" type="button" style="min-height:46px;width:100%;margin-top:6px">Réessayer maintenant</button></div>';
 const box=$("#eps-reprise"),btn=box.querySelector('button'),info=box.querySelector("p");
 const restart=()=>{
  if(!box.isConnected||waiting335!==restart||btn.disabled)return;
  if(navigator.onLine===false||document.hidden){info.textContent=navigator.onLine===false?'Hors connexion. EPS reprendra dès le retour du réseau.':'Reprise à la réouverture.';return}
  clearTimeout(timer335);
  waiting335=null;btn.disabled=true;btn.textContent='Connexion en cours…';info.textContent='Vérification de votre accès à EPS.';
  start(uid).catch(()=>{if(box.isConnected)epsRetry295(uid)});
 };
 info.textContent=navigator.onLine===false?'Hors connexion. EPS reprendra dès le retour du réseau.':'Le service EPS tarde à répondre. L’application réessaie automatiquement.';
 waiting335=restart;btn.onclick=restart;
 timer335=setTimeout(restart,delay)
}
function clear335(){clearTimeout(timer335);reprise335=0;waiting335=null}
window.addEventListener("online",()=>waiting335?.());
document.addEventListener("visibilitychange",()=>{if(!document.hidden)waiting335?.()});
async function session335(){
 // Une seule demande de session. Une vérification trop longue ne donne aucun accès.
 let timer;
 try{
  const pending=session335.pending ||= Promise.resolve().then(()=>sb.auth.getSession()).finally(()=>{session335.pending=null});
  return await Promise.race([pending,new Promise(resolve=>{timer=setTimeout(()=>resolve({error:{status:503}}),8900)})])
 }catch{return {error:{status:503}}}finally{clearTimeout(timer)}
}
let poll335=null,active335=false,open335=false,checked335=0;
function startPoll335(){
 clearInterval(poll335);
 const who=UID;
 const tick=async()=>{
  if(who!==UID||!ME||open335||active335||!net335.available())return;
  active335=true;
  try{await Promise.allSettled([loadST(),loadAL()])}finally{active335=false;checked335=Date.now()}
 };
 if(startPoll335.visible){
  document.removeEventListener('visibilitychange',startPoll335.visible);
  window.removeEventListener('online',startPoll335.visible);
 }
 startPoll335.visible=()=>{if(Date.now()-checked335>60000)tick()};
 document.addEventListener('visibilitychange',startPoll335.visible);
 window.addEventListener('online',startPoll335.visible);
 poll335=setInterval(tick,60000)
}
let lastRA335=0;
async function shiftRA335(){
 if(open335||active335||Date.now()-lastRA335<1400)return;
 return loadRA()
}
