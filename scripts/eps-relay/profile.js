/* Relais SM Bagages · le relais Gmail existant reste indépendant. */
function sm272Owner(){return UID===SUPPR_UID && ME?.id===UID && !VUE}
function sm272Card(){
 if(!sm272Owner())return "";
 return '<div class="card sm272card"><div class="row"><h2 style="margin:0">SM Bagages</h2><span class="bd info">Relais direct</span></div>'+
 '<div class="m">Réception des PSM, LDM et CPM</div><button type="button" class="btn p" data-a="sm272Open">Gérer la connexion</button>'+
 '<div class="m">Le relais Gmail continue de fonctionner séparément.</div></div>';
}
const sm272Errors={
 password:'Saisissez le mot de passe de la boîte SM Bagages.',
 auth:'Connexion refusée. Vérifiez le mot de passe de SM Bagages avant de réessayer.',
 denied:'Accès réservé au titulaire du compte. Reconnectez-vous à EPS Opérations.',
 rate:'Trop de tests rapprochés. Attendez dix minutes avant de recommencer.',
 conflict:'La configuration a changé. Fermez puis rouvrez la rubrique.',
 login_disabled:'Le serveur demande une autre méthode de connexion. Contactez votre hébergeur.',
 inbox:'La boîte de réception est inaccessible en lecture seule.',
 tls:'Connexion sécurisée au serveur indisponible. Vérifiez le service IMAP.',
 timeout:'Le serveur de messagerie tarde à répondre. Réessayez dans un instant.',
 network:'Connexion interrompue. Actualisez le statut avant de réessayer.',
 db:'Impossible de confirmer l’enregistrement. Actualisez le statut du relais.',
 ingest:'Import interrompu. Le relais reprendra au dernier message traité.',
 stale:'Le dernier contrôle est ancien. Vérifiez le relais.',
 protocol:'Le serveur IMAP a envoyé une réponse inattendue.'
};
const sm272Error=code=>Object.hasOwn(sm272Errors,code)?sm272Errors[code]:'Relais indisponible pour le moment. Réessayez plus tard.';
async function sm272Call(action,extra={}){
 if(!sm272Owner())throw 'denied';
 let res;try{res=await sb.functions.invoke("eps-sm-relay",{body:{action,...extra}})}catch{throw 'network'}
 if(res.error){let code;try{code=(await res.error.context.json()).error}catch{}throw code||'network'}
 if(!res.data || !sm272Owner())throw 'denied';
 if(action!=='state'&&!res.data.ok)throw res.data.error||'network';
 return res.data;
}
function sm272Open(){
 if(!sm272Owner()||document.querySelector("#sm272"))return;
 const d=document.createElement("dialog");
 d.id="sm272";d.setAttribute("aria-labelledby","sm272title");
 d.innerHTML='<div class="smhead"><h2 id="sm272title">Messages de vol</h2><button class="btn" type="button" data-x="close" aria-label="Fermer">✕</button></div>'+
 '<div class="m">PSM · LDM · CPM</div><div class="smtabs"><button class="btn p" type="button" data-x="connect">Connexion</button><button class="btn" type="button" data-x="log">Journal des imports</button></div>'+
 '<div class="smview"></div>';
 document.body.append(d);
 const view=d.querySelector('.smview'),btn=(name,label,cls='')=>'<button class="btn '+cls+'" type="button" data-x="'+name+'">'+label+'</button>';
 const row=(l,r)=>'<div class="smline"><span>'+l+'</span><b>'+E(r)+'</b></div>';
 const tip=(s,c='')=>'<div class="smnote '+c+'">'+E(s)+'</div>';
 const when=x=>x?dt(x)+' min '+p2(new Date(x).getUTCSeconds())+' s':'—';
 let state,busy=false,history=false,ready=false,expiry;
 const field=()=>d.querySelector('#sm272password');
 const clear=()=>{clearTimeout(expiry);if(field())field().value='';ready=false;};
 const hide=()=>{clear();d.close();d.remove()};
 const visibility=()=>{if(!sm272Owner())hide()};
 const lock=on=>{busy=on;d.querySelectorAll('button:not([data-x="close"])').forEach(e=>e.disabled=on);if(field())field().disabled=on;};
 const status=(s,cls='')=>{const el=d.querySelector('[role="status"]');if(el)el.innerHTML=s?tip(s,cls):''};
 const render=()=>{
   clear();if(!d.open||!sm272Owner())return hide();
   for(const k of ['log','connect']){const tab=d.querySelector('[data-x="'+k+'"]');const on=(k==='log')===history;tab.classList.toggle('p',on);tab.setAttribute('aria-pressed',String(on))}
   if(history){
     const labels={ok:'Importé',duplicate:'Doublon ignoré',format:'Format à vérifier',large:'Message volumineux',mime:'Lecture impossible',removed:'Message retiré',reset:'Boîte réinitialisée',notification_failed:'Alerte non envoyée'};
     const lines=state.history.map(x=>{
       const t=x.received?Math.round((Date.parse(x.at_time)-Date.parse(x.received))/1000):null;
       return '<div class="smevent"><div class="smline"><b>'+E([x.kind,x.flight].filter(Boolean).join(' · ')||'Relais')+'</b><span>'+E(labels[x.outcome]||'À vérifier')+'</span></div>'+
       (x.received?row('Reçu',when(x.received)):'')+row('Traité',when(x.at_time))+(t!=null&&t>=0?row('Délai',Math.floor(t/60)+' min '+t%60+' s'):'')+'</div>';
     }).join('');
     view.innerHTML='<p class="m">Relais direct · Heure de Nouakchott</p>'+btn('refresh','Actualiser')+(lines||tip('Aucun message traité par le relais direct pour le moment.'));
     return;
   }
   const enabled=state.enabled;
   const err=state.error||(enabled&&Date.now()-Date.parse(state.checked)>200000?'stale':null);
   const badge=!enabled?'À configurer':err?'À vérifier':state.idle?'En direct':'Actif';
   view.innerHTML='<div class="smline smfirst"><div><h3>SM Bagages</h3><div class="m">'+E(state.mailbox)+'</div></div><span class="bd '+(err?'warn':enabled?'ok':'info')+'">'+badge+'</span></div>'+
    row('Serveur IMAP',state.server)+row('Port et sécurité',state.security)+
    row('Réception',enabled?(state.idle?'IMAP IDLE':'Toutes les 60 s'):'En direct si disponible')+
    (enabled?row('Dernier contrôle réussi',when(state.checked)):'')+
    (err?tip(sm272Error(err)+(state.retry?' Nouvelle tentative à '+hm(new Date(state.retry))+'.':''),'warn'):'')+
    tip('Lecture seule. Vos messages restent dans Outlook avec leur statut lu ou non lu.')+
    (enabled?btn('refresh','Actualiser le statut')+btn('change','Modifier le mot de passe'):'')+
    '<div id="sm272fields" '+(enabled?'hidden':'')+'><label for="sm272password">Mot de passe de SM Bagages</label>'+
    '<input id="sm272password" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="512" placeholder="Mot de passe IMAP">'+
    '<div class="m">Le test ne conserve rien. Après activation, le mot de passe est chiffré sur le serveur.</div>'+
    '<div role="status" aria-live="polite"></div>'+btn('test','Tester la connexion','p')+
    '<div id="sm272enable" hidden>'+btn('activate','Enregistrer et activer','p')+'</div></div>'+
    (enabled?btn('disable','Désactiver le relais direct','smdanger'):'')+
    '<div class="smgmail"><b>Archives Gmail</b><div class="m">Relais existant</div>Le transfert actuel reste en place. Les copies identiques sont ignorées.</div>';
   field().oninput=()=>{ready=false;clearTimeout(expiry);d.querySelector('#sm272enable').hidden=true;status('')};
   field().onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(!busy&&!ready)d.querySelector('[data-x="test"]').click()}};
 };
 async function refresh(){
   clear();view.innerHTML='<p class="m" role="status">Vérification du relais…</p>';lock(true);
   try{state=await sm272Call('state');render()}
   catch(code){if(d.open)view.innerHTML=tip(sm272Error(code),'warn')+btn('refresh','Réessayer')}
   finally{lock(false)}
 }
 d.oncancel=e=>{e.preventDefault();hide()};
 d.addEventListener('close',()=>{clear();d.remove();window.removeEventListener('pagehide',hide);document.removeEventListener('visibilitychange',visibility);clearInterval(guard)},{once:true});
 const guard=setInterval(visibility,1500);
 window.addEventListener('pagehide',hide);document.addEventListener('visibilitychange',visibility);
 d.onclick=async e=>{
   const action=e.target.closest('[data-x]')?.dataset.x;
   if(!action)return;
   if(action==='close'||!sm272Owner())return hide();
   if(busy)return;
   if(action==='connect'||action==='log'||action==='refresh'){
     if(action!=='refresh')history=action==='log';
     return refresh();
   }
   if(action==='change'){d.querySelector('#sm272fields').hidden=false;field().focus();return}
   if(action==='disable'){
     if(!confirm('Désactiver la relève directe et supprimer le mot de passe enregistré ? Le relais Gmail reste en place.'))return;
     clear();lock(true);
     try{await sm272Call('disable',{revision:state.revision});if(d.open)await refresh()}
     catch(code){if(d.open)view.innerHTML=tip(sm272Error(code),'warn')+btn('refresh','Actualiser le statut')}
     finally{lock(false)}return;
   }
   if(action!=='test'&&action!=='activate')return;
   if(!field()?.value){status(sm272Error('password'),'warn');field()?.focus();return}
   if(action==='activate'&&!ready)return;
   if(action==='activate'&&!confirm('Activer la relève directe de SM Bagages pour les prochains messages ? Le relais Gmail restera actif.'))return;
   clearTimeout(expiry);lock(true);
   ready=false;d.querySelector('#sm272enable').hidden=true;
   status(action==='test'?'Test de connexion en lecture seule…':'Enregistrement en cours…');
   try{
     const r=await sm272Call(action,{password:field().value,revision:state.revision});
     if(!d.open)return;
     if(action==='test'){
       ready=true;
       status('Connexion réussie. '+(r.idle?'Réception en direct disponible.':'Relève toutes les 60 secondes.')+' Confirmez pour activer.','good');
       d.querySelector('#sm272enable').hidden=false;
       d.querySelector('[data-x="activate"]').scrollIntoView({block:'nearest'});
       expiry=setTimeout(()=>{clear();d.querySelector('#sm272enable').hidden=true;status('Test expiré. Veuillez recommencer.')},120000);
     }else{
       clear();toast('Relais direct activé · Gmail conservé');await refresh();
     }
   }catch(code){clear();if(d.open)status(sm272Error(code),'warn')}
   finally{lock(false)}
 };
 d.showModal();refresh();
}
queueMicrotask(()=>Object.assign(ACT,{sm272Open}));
