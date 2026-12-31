self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
const C="eps-ops-v342-paie-services";
const CDN="eps-cdn-1"; /* bibliothèques versionnées : conservées d'une version de l'app à l'autre */
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!=C&&k!=CDN&&k!="eps-nav").map(k=>caches.delete(k))))));
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!="GET")return;const u=new URL(r.url);
  /* bibliothèques versionnées (CDN) : cache d'abord */
  if(u.hostname=="cdn.jsdelivr.net"||u.hostname=="cdnjs.cloudflare.com"){e.respondWith(caches.open(CDN).then(c=>c.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok||x.type=="opaque")c.put(r,x.clone());return x;}))));return;}
    /* page de l'app : copie locale immédiate, mise à jour en arrière-plan (prise en compte à l'ouverture suivante) */
  if(r.mode=="navigate"&&u.origin==self.location.origin&&(u.pathname=="/"||u.pathname=="/index.html")){
    const net=fetch(r,{cache:"no-store"}).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put("/",y));}return x;});
    const local=()=>caches.match("/");
    const note=u.searchParams.has("code")||u.searchParams.has("error")||u.searchParams.has("n")||u.searchParams.has("nt");
    e.respondWith(note?net.catch(()=>local().then(m=>m||Response.error())):local().then(m=>m||net)); /* copie locale tout de suite ; la version en ligne est téléchargée en arrière-plan pour l'ouverture suivante */
    e.waitUntil(net.catch(()=>{}));return;}
  if(u.origin==self.location.origin&&/\.(png|webmanifest|webp|js)$/.test(u.pathname)){e.respondWith(caches.open(C).then(c=>c.match(r).then(m=>{const n=fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x;});return m||n;})));}
});
self.addEventListener("push",e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(x){d={titre:"EPS OPS",corps:e.data?e.data.text():""}}
  const w=[self.registration.showNotification(d.titre||"EPS OPS",{body:d.corps||"",icon:"/icon-192.png",badge:"/icon-192.png",tag:d.tag||undefined,renotify:!!d.tag,data:{lien:d.lien||"",id:d.id||null}})];
  if(self.navigator&&self.navigator.setAppBadge&&d.nonlues!=null)w.push(self.navigator.setAppBadge(d.nonlues).catch(()=>{}));
  e.waitUntil(Promise.all(w));
});
self.addEventListener("notificationclick",e=>{
 e.notification.close();
 const d=e.notification.data||{},t=Date.now();
 const id=/^\d{1,19}$/.test(String(d.id??""))?String(d.id):"";
 const lien=/^[a-z][a-z0-9_]{0,29}$/.test(String(d.lien??""))?String(d.lien):"";
 const cle=id+":"+t+":"+Math.random().toString(36).slice(2,9),u=new URL("/",self.location.origin);
 if(lien)u.searchParams.set("p",lien);
 if(id)u.searchParams.set("n",id);
 if(id||lien)u.searchParams.set("nt",cle);
 e.waitUntil((async()=>{
  const payload={nav:lien,id,t,cle};
  let saved=false;
  try{if(id||lien){
   const c=await caches.open("eps-nav");
   const v=await c.match("/__nav");
   if(v&&(await v.json()).t>t)return;
   await c.put("/__nav",new Response(JSON.stringify({id,lien,t,cle})));saved=true;
  }}catch{}
  const cs=await self.clients.matchAll({type:"window",includeUncontrolled:true});
  const apps=cs.filter(c=>{const loc=new URL(c.url);return "focus" in c&&loc.origin===u.origin&&["/","/index.html"].includes(loc.pathname)&&!loc.searchParams.has("code")&&!loc.searchParams.has("error");});
  apps.sort((a,b)=>Number(b.focused)-Number(a.focused)||Number(b.visibilityState==="visible")-Number(a.visibilityState==="visible"));
  for(const c of apps){
   try{
    const client=await c.focus()||c;
    if(typeof MessageChannel==="undefined"){client.postMessage(payload);return;}
    const channel=new MessageChannel();
    const ack=new Promise(resolve=>{
      const timer=setTimeout(()=>resolve(false),950);
      channel.port1.onmessage=e=>{clearTimeout(timer);resolve(e.data===cle);};
    });
    client.postMessage(payload,[channel.port2]);
    const received=await ack;channel.port1.close();
    if(received)return;
    if(saved){
      const r=await (await caches.open("eps-nav")).match("/__nav");
      if(!r||(await r.json()).cle!==cle)return;
    }
    // L’ancienne fenêtre ne répond pas. Ne pas la recharger si elle contient une saisie.
    break;
   }catch{}
  }
  await self.clients.openWindow(u.href);
 })());
});
