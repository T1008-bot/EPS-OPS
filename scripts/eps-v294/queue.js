let NTA=null,NTP=null,NTMP=false,NTR=0,NTWAIT=0,NTREADY=false,NTAGAIN=false,NTLAST="";
const NTKEY="eps_push_pending_v2",NTDONE="eps_push_done_v2";
function ntSafe(d) {
 if(!d||!Number.isFinite(+d.t)||Date.now()-d.t>1800000||+d.t>Date.now()+60000)return null;
 const id=/^\d{1,19}$/.test(String(d.id??""))?String(d.id):"";
 const lien=/^[a-z][a-z0-9_]{0,29}$/.test(String(d.lien??""))?String(d.lien):"";
 if(!id&&!lien)return null;
 const cle=/^[\w:-]{1,90}$/.test(String(d.cle||""))?String(d.cle):id+":"+d.t;
 return {id,lien,cle,t:+d.t};
}
const ntRouteOk=l=>!!l&&accSite(ACC[ME.role]||[]).includes(l)&&Object.hasOwn(P,l);
function ntKeep(d){NTP=d;try{if(d)sessionStorage.setItem(NTKEY,JSON.stringify(d));else sessionStorage.removeItem(NTKEY);}catch{}}
function ntRecu(raw){
 const d=ntSafe(raw);
 if(!d||NTP&&NTP.t>d.t)return;
 if(NTP?.cle!==d.cle){NTR=0;clearTimeout(NTWAIT);NTWAIT=0;ntKeep(d);}
 return ntAttente();
}
function ntAttente(){
 if(!NTREADY||!UID||!ME||!$("#mn")||document.visibilityState==="hidden")return;
 if(NTA){NTAGAIN=true;return NTA;}
 NTA=ntRead().catch(()=>{
   if(NTR>=4){
    if(NTP)mdOpen('<h2>Notification en attente</h2><p>Impossible de charger la fiche. Vérifiez votre connexion.</p><button class="btn p" type="button" data-a="ntRetry">Réessayer</button>');
   }else if(!NTWAIT)NTWAIT=setTimeout(()=>{NTWAIT=0;ntAttente();},[350,1000,2500,5000][NTR++]);
 }).finally(()=>{NTA=null;if(NTAGAIN){NTAGAIN=false;setTimeout(ntAttente,0);}});
 return NTA;
}
ACT.ntRetry=()=>{NTR=0;mdClose();ntAttente();};
async function ntRead(){
 let c,cached,prev,done=NTLAST;
 try{prev=ntSafe(JSON.parse(sessionStorage.getItem(NTKEY)));done=sessionStorage.getItem(NTDONE)||done;}catch{}
 try{c=await caches.open("eps-nav");const v=await c.match("/__nav");if(v)cached=ntSafe(await v.json());}catch{}
 const d=[NTP,prev,cached].map(ntSafe).filter(Boolean).sort((a,b)=>b.t-a.t)[0];
 if(!d){if(NTP&&!ntSafe(NTP))ntKeep(null);return;}
 const uid=UID;
 if(d.cle!==done){
  ntKeep(d);
  let n=null,ok=false;
  if(d.id){
   const response=await sb.from("notifications").select("id,titre,corps,lien,ref,created_at,lu,categorie").eq("id",d.id).eq("user_id",uid).maybeSingle();
   if(response.error)throw response.error;
   if(uid!==UID||NTP?.cle!==d.cle)return;
   n=response.data;
   if(n)ok=await ntOuvrir(n);
   else ntDetail({titre:"Notification indisponible",corps:"Cette notification a expiré ou concerne un autre compte."});
  }else if(ntRouteOk(d.lien)){mdClose();SXA=null;await navGo(d.lien);}
  else await ACT.nthist();
  if(uid!==UID||NTP?.cle!==d.cle)return;
  if(ok&&!n.lu)sb.from("notifications").update({lu:true}).eq("id",d.id).eq("user_id",uid).then(()=>ntCount(),()=>{});
  NTLAST=d.cle;NTR=0;
  try{sessionStorage.setItem(NTDONE,d.cle);}catch{}
 }
 if(NTP?.cle===d.cle)ntKeep(null);
 try{
  const u=new URL(location.href),q=u.searchParams;
  if(q.has("n")||q.has("nt")){for(const k of ["p","n","nt"])q.delete(k);history.replaceState(history.state,"",u.pathname+u.search+u.hash);}
 }catch{}
 try{if(cached?.cle===d.cle){const v=await c.match("/__nav");if(ntSafe(v&&await v.json())?.cle===d.cle)await c.delete("/__nav");}}catch{}
}
function ntCapture(){
 const q=new URLSearchParams(location.search);
 if(q.has("n")||q.has("nt")){
  const cle=q.get("nt"),stamp=Number(cle?.split(":")[1]);
  ntRecu({id:q.get("n"),lien:q.get("p"),cle,t:stamp||Date.now()});
 }
 if("serviceWorker" in navigator&&!NTMP){
  NTMP=true;
  navigator.serviceWorker.addEventListener("message",e=>{
   const d=e.data||{};if(d.nav===undefined&&!d.id)return;
   if(d.t){ntRecu({lien:d.nav,id:d.id,t:d.t,cle:d.cle});if(NTP?.cle===d.cle)e.ports?.[0]?.postMessage(d.cle);}
   else ntAttente();
  });
 }
}
ntCapture();
for(const ev of ["focus","pageshow","online","visibilitychange"])addEventListener(ev,()=>setTimeout(ntAttente,120));
