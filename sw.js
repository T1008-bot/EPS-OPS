self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
const C="eps-ops-v236";
const CDN="eps-cdn-1"; /* bibliothèques versionnées : conservées d'une version de l'app à l'autre */
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!=C&&k!=CDN&&k!="eps-nav").map(k=>caches.delete(k))))));
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!="GET")return;const u=new URL(r.url);
  /* bibliothèques versionnées (CDN) : cache d'abord */
  if(u.hostname=="cdn.jsdelivr.net"||u.hostname=="cdnjs.cloudflare.com"){e.respondWith(caches.open(CDN).then(c=>c.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok||x.type=="opaque")c.put(r,x.clone());return x;}))));return;}
    /* page de l'app : copie locale immédiate, mise à jour en arrière-plan (prise en compte à l'ouverture suivante) */
  if(r.mode=="navigate"&&u.origin==self.location.origin&&(u.pathname=="/"||u.pathname=="/index.html")){
    const net=fetch(r,{cache:"no-store"}).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put("/",y));}return x;});
    e.respondWith(caches.match("/").then(m=>m||net)); /* copie locale tout de suite ; la version en ligne est téléchargée en arrière-plan pour l'ouverture suivante */
    e.waitUntil(net.catch(()=>{}));return;}
  if(u.origin==self.location.origin&&/\.(png|webmanifest)$/.test(u.pathname)){e.respondWith(caches.open(C).then(c=>c.match(r).then(m=>{const n=fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x;});return m||n;})));}
});
self.addEventListener("push",e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(x){d={titre:"EPS OPS",corps:e.data?e.data.text():""}}
  const w=[self.registration.showNotification(d.titre||"EPS OPS",{body:d.corps||"",icon:"/icon-192.png",badge:"/icon-192.png",tag:d.tag||undefined,renotify:!!d.tag,data:{lien:d.lien||"",id:d.id||null}})];
  if(self.navigator&&self.navigator.setAppBadge&&d.nonlues!=null)w.push(self.navigator.setAppBadge(d.nonlues).catch(()=>{}));
  e.waitUntil(Promise.all(w));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();const d=e.notification.data||{},q=[];if(d.lien)q.push("p="+encodeURIComponent(d.lien));if(d.id)q.push("n="+d.id);
  const u="/"+(q.length?"?"+q.join("&"):"");
  /* la demande est déposée en cache : l'application l'ouvre au démarrage ou dès son retour au premier plan (fiable sur iPhone) */
  e.waitUntil(caches.open("eps-nav").then(c=>c.put("/__nav",new Response(JSON.stringify({lien:d.lien||"",id:d.id||null,t:Date.now()})))).catch(()=>{}).then(()=>self.clients.matchAll({type:"window",includeUncontrolled:true})).then(cs=>{
    for(const c of cs){if("focus" in c){try{c.postMessage({nav:d.lien,id:d.id});}catch(x){}return c.focus().catch(()=>self.clients.openWindow(u));}}
    return self.clients.openWindow(u);
  }));
});
