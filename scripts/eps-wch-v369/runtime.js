const sbPMR=supabase.createClient("https://gkvavxjwcdyicvqgqzut.supabase.co","sb_publishable_zrClb2fGhN8rmOp4w3a9kw_LN9t2eqU");
let S=null,serverSnapshot=null,page="home",filter="all",back="home",chairBack="home",keyBack="home",saving=false,saveAgain=false,saveTimer=null,saveFailure=null,firstUnlock=false,authEpoch=0;
const dataUrls=new Map();let proofPending=0;
let readyPMR=false;
const pRpc=async(name,args={})=>{const r=await sbPMR.schema("pmr_api").rpc(name,args);if(r.error)throw Error(r.error.message||'Accès indisponible');return r.data};
function pmrStatus(t){const x=document.getElementById('pmrSave');if(x)x.textContent=t}
function lockPMR(message){readyPMR=false;document.querySelector('.shell').hidden=true;document.getElementById('bottom').hidden=true;document.querySelector('.top').style.display='none';const x=document.createElement('main');x.id='pmrGate';x.style.cssText='max-width:480px;margin:40px auto;padding:20px';x.textContent=message;document.getElementById('pmrGate')?.remove();document.body.append(x);return x}
async function bootPMR(){
 const marker=++authEpoch;
 try{
  const {data:{session}}=await sbPMR.auth.getSession();if(!session){lockPMR('Connectez-vous à EPS OPS.');return}
  const me=await pRpc('pmr369_me');if(marker!==authEpoch)return;
  if(me.must_change){const g=lockPMR('Choisissez un nouveau mot de passe avant de poursuivre.');
   const form=document.createElement('form'),a=document.createElement('input'),b=document.createElement('input'),btn=document.createElement('button');a.type=b.type='password';a.placeholder='Nouveau mot de passe';b.placeholder='Confirmer';a.autocomplete=b.autocomplete='new-password';a.required=b.required=true;a.minLength=b.minLength=8;btn.textContent='Enregistrer';form.append(a,b,btn);g.append(form);form.onsubmit=async e=>{e.preventDefault();if(a.value!==b.value||a.value.length<8)return alert('Mot de passe invalide');btn.disabled=true;try{const r=await sbPMR.auth.updateUser({password:a.value});if(r.error)throw r.error;await pRpc('pmr369_unlock');firstUnlock=true;await bootPMR()}catch(err){btn.disabled=false;alert(err.message||'Modification non confirmée')}};return}
  let data;
  try{data=await pRpc('pmr369_bootstrap',{p_day:null})}
  catch(err){if(!/Vacation hors affectation/.test(err.message))throw err;data={profile:me,day:me.shift_day,team:me.team,flights:[],shift:{state:{},revision:0},readOnly:true,offDuty:true}}
  if(marker!==authEpoch)return;S=hydrate(data);S.offDuty=!!data.offDuty;serverSnapshot=structuredClone(S);readyPMR=true;
  document.getElementById('pmrGate')?.remove();document.querySelector('.shell').hidden=false;document.getElementById('bottom').hidden=false;document.querySelector('.top').style.display='';render();
  document.getElementById('profile').textContent=String(S.profile.nom||'PMR').split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
  try{document.documentElement.classList.toggle('pmr-dark',localStorage.getItem('pmr-theme:'+S.profile.id)==='dark')}catch{}
  if(firstUnlock){firstUnlock=false;nav('profile');pmrStatus('Mot de passe changé. Activez les notifications si vous le souhaitez.');if('Notification' in window&&Notification.permission==='default'){const a=document.getElementById('main');const box=document.createElement('div');box.className='panel';box.style.padding='12px';box.innerHTML='<b>Recevoir les alertes PMR sur ce téléphone ?</b> <button class="btn primary" data-local="push">Activer</button> <button class="btn" data-local="pushLater">Plus tard</button>';a.prepend(box)}}
  await refreshAlerts(); await openPushRoute();
 }catch(e){lockPMR('Accès à la vacation indisponible : '+e.message)}
}
function persist(){if(!readyPMR||S.readOnly)return;saveAgain=true;clearTimeout(saveTimer);saveTimer=setTimeout(flushPMR,350);pmrStatus('Enregistrement en attente…')}
async function flushPMR(){
 if(saving||!readyPMR)return;saving=true;
 try{while(saveAgain){saveAgain=false;const sent=structuredClone(S),batch=delta(serverSnapshot,sent);for(const o of batch){let result;if(o.kind==='shift'){result=await pRpc('pmr369_shift_save',{p_day:sent.day,p_revision:serverSnapshot.shiftRevision,p_action:o.action,p_data:o.data});serverSnapshot.shiftRevision=S.shiftRevision=result.revision}else{const old=serverSnapshot.flights.find(f=>f.id===o.id),live=S.flights.find(f=>f.id===o.id);result=await pRpc('pmr369_flight_save',{p_day:sent.day,p_vol:o.id,p_revision:old.revision,p_action:o.action,p_data:o.data});old.revision=live.revision=result.revision;if(result.ref)live.ref=result.ref}}
  sent.shiftRevision=S.shiftRevision;for(const f of sent.flights){const live=S.flights.find(v=>v.id===f.id);f.revision=live.revision;f.ref=live.ref}serverSnapshot=sent;
 }saveFailure=null;pmrStatus('Enregistrement serveur confirmé.')}
 catch(e){saveFailure=e.message;pmrStatus('Échec : '+e.message+'. Modification non confirmée. Actualisez avant de reprendre.');alert(e.message+' — les modifications non confirmées ne doivent pas être considérées comme enregistrées.');readyPMR=false;lockPMR('Enregistrement non confirmé. Rechargez la page pour retrouver la version serveur.')}
 finally{saving=false}
}
// Decode and re-encode accepted raster files locally to drop EXIF, original
// file names and non-image attachments. The server checks size and signatures.
async function normaliseEvidence(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>2097152||file.size===0)throw Error('Image JPEG/PNG/WebP, 2 Mo maximum');
 const img=await createImageBitmap(file);try{if(!img.width||!img.height||img.width*img.height>24000000)throw Error('Image trop grande');const r=Math.min(1,1600/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*r));c.height=Math.max(1,Math.round(img.height*r));c.getContext('2d').drawImage(img,0,0,c.width,c.height);const b=await new Promise((resolve,reject)=>c.toBlob(x=>x?resolve(x):reject(Error('Image non décodable')),'image/jpeg',.84));if(b.size>2097152)throw Error('Image trop volumineuse');return b;}finally{img.close()}
}
async function proofRpc(action,args){const r=await sbPMR.functions.invoke("pmr-proof",{body:{action,...args}});if(r.error||r.data?.error)throw Error(r.data?.error||"Justificatif non confirmé. Actualisez avant de réessayer.");return r.data}
async function uploadEvidence(input){
 const [kind,id]=input.dataset.group.split(':');if(!readyPMR||S.readOnly||!['position','zone','boarding'].includes(kind)||getF(id)?.actual)return alert('Justificatif non autorisé');
 proofPending++;try{for(const file of input.files){try{const blob=await normaliseEvidence(file),buffer=new Uint8Array(await blob.arrayBuffer());let str='';for(let i=0;i<buffer.length;i+=4096)str+=String.fromCharCode(...buffer.slice(i,i+4096));const r=await proofRpc('add',{day:S.day,vol:id,kind,mime:blob.type,base64:btoa(str)});evidenceGroup(input.dataset.group).push({id:r.id,name:r.title,added:r.at,source:'serveur'});refreshPhotos(input.dataset.group)}catch(e){alert(e.message)}}}finally{proofPending--;input.value=''}
}
async function refreshArchive(id){
 const f=getF(id);if(!f||!readyPMR)return false;
 try{const x=await pRpc('pmr369_archive_status',{p_day:S.day,p_vol:id});f.archive=x;if(page==='jotform:'+id)render();return true}catch{pmrStatus('Statut des archives indisponible.');return false}
}
// Returning from historical Jotform only refreshes linked archive metadata.
// Never equate opening another site, a PDF import or a tab return with send.
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&readyPMR&&page.startsWith('jotform:'))refreshArchive(page.split(':')[1])});
document.addEventListener('click',e=>{const a=e.target.closest('a[data-jotform-open="existing"]');if(a&&!confirm('Un rapport historique est déjà lié. Ceci ouvre un formulaire de nouvelle saisie, pas une modification du rapport existant. Ouvrir uniquement après rapprochement ?'))e.preventDefault()},true);
async function copyObservations(id){
 const f=getF(id);if(!f?.actual||!f.ref||typeof f.obs!=='string')return;
 // Explicit user click only; never automatically copy or send free text.
 try{await navigator.clipboard.writeText(f.obs);pmrStatus('Observations copiées. Collez-les dans le formulaire autorisé.')}
 catch{const x=document.getElementById('pmrCopyObs');if(x){x.focus();x.select()}pmrStatus('Sélectionnez puis copiez les observations manuellement.')}
}
async function viewProof(k,id){const [kind,vol]=k.split(':');if(!evidenceGroup(k).some(x=>x.id===id))return;try{const x=await proofRpc('get',{day:S.day,vol,photo:id});if(!['image/jpeg','image/png','image/webp'].includes(x.mime))throw Error('Format invalide');const blob=new Blob([Uint8Array.from(atob(x.base64),c=>c.charCodeAt(0))],{type:x.mime}),url=URL.createObjectURL(blob),d=document.createElement('dialog'),img=document.createElement('img'),btn=document.createElement('button');img.src=url;img.alt='Justificatif privé';img.style.cssText='max-width:100%;max-height:72vh';btn.textContent='Fermer';btn.onclick=()=>d.close();d.append(img,btn);document.body.append(d);d.onclose=()=>{URL.revokeObjectURL(url);d.remove()};d.showModal()}catch(e){alert(e.message)}}
async function removeEvidence(k,id){const [kind,vol]=k.split(':');if(!readyPMR)return;try{await pRpc('pmr369_photo_remove',{p_day:S.day,p_vol:vol,p_photo:id});S.evidence[k]=evidenceGroup(k).filter(x=>x.id!==id);refreshPhotos(k)}catch(e){alert(e.message)}}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-local]');if(!b||!readyPMR)return;e.stopImmediatePropagation();if(b.dataset.local==='archiveRefresh'){refreshArchive(b.dataset.id);return}if(b.dataset.local==='copyObs'){copyObservations(b.dataset.id);return}if(b.dataset.local==='viewProof'){viewProof(b.dataset.group,b.dataset.id);return}if(b.dataset.local==='logout'){sbPMR.auth.signOut().then(r=>{if(r.error)return alert(r.error.message);readyPMR=false;S=null;serverSnapshot=null;document.querySelectorAll('dialog').forEach(d=>d.close());location.href='/'});return}if(b.dataset.local==='push'){optInPush();return}if(b.dataset.local==='pushOff'){optOutPush();return}if(b.dataset.local==='pushLater'){b.closest('.panel')?.remove();return}if(b.dataset.local==='messages'){openMessages();return}if(b.dataset.local==='history'){openHistory();return}if(b.dataset.local==='conversation'){openConversation(b.dataset.id);return}if(b.dataset.local==='msgSend'){sendMessage(b.dataset.id);return}if(b.dataset.local==='historyDay'){openHistoryDay(b.dataset.day);return}if(b.dataset.local==='today'){bootPMR();return}if(b.dataset.local==='theme'){document.documentElement.classList.toggle('pmr-dark');try{localStorage.setItem('pmr-theme:'+S.profile.id,document.documentElement.classList.contains('pmr-dark')?'dark':'light')}catch{}}if(b.dataset.local==='password'){passwordView();return}},true);
document.addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(b&&proofPending&&['reportSend','confirmPosition','skipPosition','zoneConfirm'].includes(b.dataset.action)){e.stopImmediatePropagation();alert('Attendez la fin de l’enregistrement des justificatifs.');return}if(b&&(!readyPMR||S?.readOnly)){e.stopImmediatePropagation();alert('Vacation en lecture seule.')}},true);

function bytes64url(s){return Uint8Array.from(atob(String(s).replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=')),c=>c.charCodeAt(0))}
async function optInPush(){
 try{if(!('Notification' in window)||!('serviceWorker' in navigator)||!('PushManager' in window))throw Error('Notifications indisponibles sur cet appareil. Sur iPhone, installer EPS OPS sur l’écran d’accueil.');
 const permission=await Notification.requestPermission();if(permission!=='granted'){pmrStatus('Notifications non activées.');return}
 const reg=await navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'});await navigator.serviceWorker.ready;
 const key=await pRpc('pmr369_vapid');let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes64url(key)});
 const j=sub.toJSON();await pRpc('pmr369_push',{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth,p_device:navigator.userAgent,p_enable:true});
 pmrStatus('Notifications activées sur cet appareil.');
 }catch(e){pmrStatus('Activation non confirmée : '+e.message)}
}
async function optOutPush(){
 try{const reg=await navigator.serviceWorker.getRegistration('/');const sub=await reg?.pushManager.getSubscription();if(sub){await pRpc('pmr369_push',{p_endpoint:sub.endpoint,p_p256dh:'',p_auth:'',p_device:'',p_enable:false});await sub.unsubscribe()}pmrStatus('Notifications désactivées sur cet appareil.')}
 catch(e){pmrStatus('Désactivation non confirmée : '+e.message)}
}
async function refreshAlerts(){try{S.alerts=(await pRpc('pmr369_notifications')).map(n=>({id:String(n.id),title:n.titre,desc:n.corps,ref:n.ref,read:n.lu,action:'alerts'}));if(page==='alerts'||page==='home')render()}catch(e){pmrStatus('Alertes indisponibles.')} }
function refreshBell(){const b=document.getElementById('bell');if(b)b.innerHTML=I('bell')+(S.alerts.filter(a=>!a.read).length?'<span class="notifyBadge">'+S.alerts.filter(a=>!a.read).length+'</span>':'')}
async function openNotice(id){
 const n=S.alerts.find(x=>String(x.id)===String(id));if(!n)return false;
 try{const r=String(n.ref||'');let m,opened=false;
 if((m=r.match(/^msg:(\d+):(\d+)$/)))opened=await openConversation(m[1],m[2]);
 else if((m=r.match(/^pmr:(flight|zone|position|report):([a-f0-9-]{36})$/i))&&getF(m[2])){const dest=m[1]+':'+m[2];nav(dest);opened=page===dest}
 else if((m=r.match(/^pmr:(chairs|key|handover|tasks)$/))){nav(m[1]);opened=page===m[1]}
 if(!opened){pmrStatus('Fiche exacte indisponible. La notification reste non lue.');return false}
 await pRpc('pmr369_notification_read',{p_id:Number(id)});n.read=true;refreshBell();return true;
 }catch(e){pmrStatus(e.message);return false}
}
async function openPushRoute(){const qs=new URLSearchParams(location.search);const id=qs.get('n');if(id&&/^\d+$/.test(id)){await refreshAlerts();if(S.alerts.some(x=>x.id===id)&&await openNotice(id)){const u=new URL(location.href);for(const k of ['p','n','nt'])u.searchParams.delete(k);history.replaceState(history.state,'',u.pathname+u.search+u.hash)}}}
function pmrPanel(title,html){document.getElementById('main').innerHTML='<div id="pmrSave" role="status"></div>'+header(title,'EPS OPS · Référent PMR')+panel(title,'<div class="pad">'+html+'</div>')}
async function openMessages(){try{page='messages';const list=await pRpc('pmr369_conversations');pmrPanel('Messagerie',list.map(c=>'<button class="btn full" data-local="conversation" data-id="'+Number(c.id)+'">'+esc(c.nom||'Conversation')+'</button>').join('')||'<p>Aucune conversation accessible.</p>')}catch(e){pmrStatus(e.message)}}
async function openConversation(id,target){try{
 page='messages';const convs=await pRpc('pmr369_conversations'),conv=convs.find(c=>Number(c.id)===Number(id));
 if(!conv)throw Error('Conversation indisponible');
 const list=await pRpc('pmr369_messages',{p_conv:Number(id)});
 pmrPanel(String(conv.nom||'Conversation'),'<button class="btn" data-local="messages">Retour</button>'+list.map(m=>'<div class="inventory-row" id="msg-'+Number(m.id)+'"><div><b>'+esc(m.auteur_nom)+'</b><p>'+esc(m.texte)+'</p><small>'+esc(shownStamp(m.created_at))+'</small></div></div>').join('')+'<label for="pmrMsg">Message</label><textarea id="pmrMsg"></textarea><button class="btn primary" data-local="msgSend" data-id="'+Number(id)+'">Envoyer</button>');
 if(target){const m=document.getElementById('msg-'+Number(target));if(!m){pmrStatus('Message exact indisponible dans la conversation.');return false}m.scrollIntoView({block:'center'})}return true
 }catch(e){pmrStatus(e.message);return false}}
async function sendMessage(id){const t=document.getElementById('pmrMsg')?.value.trim();if(!t)return;try{await pRpc('pmr369_message_send',{p_conv:Number(id),p_text:t});await openConversation(id)}catch(e){pmrStatus(e.message)}}
async function openHistory(){try{const ds=await pRpc('pmr369_history');pmrPanel('Historique',ds.map(d=>'<button class="btn full" data-local="historyDay" data-day="'+esc(d.shift_day)+'">'+esc(d.shift_day)+'</button>').join('')||'<p>Aucun rapport archivé.</p>')}catch(e){pmrStatus(e.message)}}
async function openHistoryDay(day){if(saving||saveAgain){pmrStatus('Attendez la fin de la sauvegarde.');return}try{S=hydrate(await pRpc('pmr369_bootstrap',{p_day:day}));serverSnapshot=structuredClone(S);nav('reports');pmrStatus('Historique en lecture seule.')}catch(e){pmrStatus(e.message)}}
function passwordView(){pmrPanel('Modifier le mot de passe','<label>Nouveau mot de passe</label><input type="password" id="pw1" autocomplete="new-password"><label>Confirmer</label><input type="password" id="pw2" autocomplete="new-password"><button class="btn primary" id="pwc">Changer</button>');document.getElementById('pwc').onclick=async()=>{const a=document.getElementById('pw1').value,b=document.getElementById('pw2').value;if(a.length<8||a!==b)return pmrStatus('Mot de passe invalide');const r=await sbPMR.auth.updateUser({password:a});pmrStatus(r.error?r.error.message:'Mot de passe modifié.');document.getElementById('pw1').value=document.getElementById('pw2').value=''}}

// Warm push from the same-origin service worker. Resolve IDs through scoped
// notification RPC (never trust a route or record supplied by the browser).
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',async e=>{
 if(!readyPMR||e.source!==navigator.serviceWorker.controller)return;
 const d=e.data||{},id=String(d.id||'');if(!/^\d{1,19}$/.test(id))return;
 await refreshAlerts();if(!S.alerts.some(n=>String(n.id)===id))return;
 if(await openNotice(id)&&e.ports?.[0]&&typeof d.cle==='string')e.ports[0].postMessage(d.cle);
});
