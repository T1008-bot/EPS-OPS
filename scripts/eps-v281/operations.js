// Page d'interventions interne, chargée exclusivement depuis EPS.
let api,db,k=0,r=null,period=0,zone='',breakdown='zone',a='',z='',previous,validating=false,local=false,watch
const temp={drafts:{}},historyData=[],ranges=[],clone=structuredClone
const today=()=>new Date().toISOString().slice(0,10)
async function home(){
 if(validating)return
 if(pc.active()){
  if(pc.waiting())return
  await save()
  if(!local)return say('Brouillon non enregistré. Gardez cette page ouverte et libérez de l’espace.')
 }
 stopCam();api.close()
}
function planning(){api.plan()}
function dbAction(mode,op){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('drafts',mode),req=op(tx.objectStore('drafts'))
  tx.oncomplete=()=>resolve(req.result);tx.onerror=tx.onabort=()=>reject(new Error('Stockage indisponible'))
 })
}
const draftKey=i=>api.actor+':'+i
async function initDrafts(){
 try{
 db=await new Promise((resolve,reject)=>{const req=indexedDB.open('EPS.interventions',1);req.onupgradeneeded=()=>req.result.createObjectStore('drafts');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})
 for(let i=0;i<3;i++){
  const x=await dbAction('readonly',s=>s.get(draftKey(i)))
  if(x)temp.drafts[i]=x
 }
 local=true
 }catch{local=false}
}
function mark(msg,style){if(el('saved'))el('saved').innerHTML=badge(msg,style)}
let seq=0
function save(){
 if(!r||validating)return
 if(k===0&&pc.active())pc.snapshot()
 temp.drafts[k]=r;const rev=++seq
 mark('Enregistrement…','gray')
 return dbAction('readwrite',s=>s.put(r,draftKey(k))).then(()=>{
  local=true;if(rev===seq)mark('✓ Brouillon enregistré','green')
 }).catch(()=>{local=false;mark('Non sauvegardé','gray');say('Stockage local indisponible. Gardez cette page ouverte.')})
}
async function leave(){if(pc.waiting())return;await save();if(k===0&&!local)return say('Brouillon non enregistré. Gardez cette page ouverte.');dash(k);say(local?'Brouillon enregistré sur cet appareil.':'Brouillon en mémoire uniquement.')}
function fresh(){if(pc.waiting())return;
 box('<h2>Partir d’une fiche vide ?</h2><p>Le brouillon actuel de ce service sera effacé sur cet appareil.</p>'+pair(btn('Annuler','closeBox()'),btn('Effacer','blank()','cta')))
}
function blank(){r={id:crypto.randomUUID(),k,date:today(),who:'',boss:k===2?api.nom:'',zone:'',state:'',type:'',pics:[],mats:[],start:'',end:''};save();form(true)}
async function edit(n){
 if(n===0&&!await pc.directory())return
 k=n;previous=()=>dash(k);r=temp.drafts[k];if(r)form(true);else blank()
}
const asRow=x=>({k:x.service,id:x.id,ref:x.ref,zone:x.zone,date:x.jour,start:x.debut,end:x.fin,who:x.operateur,state:x.resultat,type:x.nature,pest:x.cible,machine:x.machine,en:x.anglais,drive:x.archive_etat})
function openDoc(id){
 const x=k,h=el('title').textContent==='Rapports'
 const v=historyData.find(item=>item.id===id);if(!v)return say('Rapport indisponible.')
 if(v.jf)return api.jf(v.jf)
 previous=()=>{clearTimeout(watch);k=x;h?archive(x):stats(true)}
 r=clone(v);k=r.k;ready()
}
function review(){
 if(k===0&&!pc.check())return
 if(k!==0&&!r.zones?.length){el('zones').scrollIntoView({block:'center'});return say('Sélectionnez au moins une zone.')}
 if(!dur(r))return say('Vérifiez l’heure de début et de fin.')
 if(!r.who?.trim()||!r.note?.trim())return say('Indiquez le nom et les travaux réalisés.')
 if(k===0&&r.next&&r.next<r.date)return say('Le prochain contrôle doit suivre l’intervention.')
 if([r.type,...(r.zones||[r.zone]),r.machine,r.pest].includes('Autre')&&!r.place?.trim())return say('Précisez votre choix dans Emplacement ou détail.')
 save();buildReport(0)
 screen('Aperçu du rapport',`<div class="line">${back('Modifier','form(true)')}${badge('A4 vertical')}</div>
 <div class="stage" id="stage" tabindex="0"></div>${btn('Agrandir','zoomDoc(this)','plain')}
 <div class="sticky">${btn('Modifier','form(true)')}${btn(I('check')+'Valider','confirmReport()','cta')}</div>`)
 el('stage').innerHTML=el('paper').innerHTML;sizeDoc()
}
function confirmReport(){
 const dup=historyData.some(x=>x.k===k&&r.date===x.date&&x.start===r.start&&pc.values(x,'zone').some(z=>r.zones.includes(z)))
 box(`<h2>Valider le rapport ?</h2><p>${names[k]} · ${fr(r.date,true)} · ${hm(dur(r))}<br>${esc(r.zone)} · ${esc(r.who)}</p>
 ${dup?'<div class="notice">Une intervention existe déjà au même endroit et à la même heure. Vérifiez qu’il s’agit bien d’un autre passage.</div>':''}
 <div class="hint">${I('info')}<span>Le rapport validé ne pourra plus être modifié. ${k===2?'Le PDF français sera disponible.':'La traduction se fera sur cet appareil. Le premier chargement du modèle peut utiliser environ 120 Mo.'}</span></div>
 ${btn('Confirmer la validation','finish()','cta')}${btn('Retour','closeBox()')}`)
}
async function finish(){
 if(validating)return;validating=true
 const modal=el('modal');modal.innerHTML='<h2>Enregistrement du rapport…</h2>'
 try{
 const {row}=await api.call({action:'valider',id:r.id,report:k===0?await pc.submission():r})
 if(!row?.id)throw Error('Impossible de vérifier la validation.')
 const x=asRow(row)
 delete temp.drafts[k];await dbAction('readwrite',s=>s.delete(draftKey(k))).catch(()=>{})
 try{await reload()}catch{if(!historyData.some(m=>m.id===x.id))historyData.unshift(x)}
 r=x;ready()
 }catch(e){closeBox();say(e.message||'Erreur de validation. Reprenez le brouillon.')}finally{validating=false}
}
async function getPdf(en,view){
 if(validating)return
 const doc=r;box('<p>Ouverture du rapport…</p>')
 try{
 const blob=await api.call({action:'pdf',id:doc.id,en})
 if(!(blob instanceof Blob)||blob.type!=='application/pdf')throw Error('PDF indisponible.')
 const url=URL.createObjectURL(blob),file='EPS-'+doc.ref+'-'+(en?'EN':'FR')+'.pdf'
 closeBox()
 if(view){
  box(`<h2>${esc(file)}</h2><a href="${url}" target="_blank" rel="noopener" class="cta">Ouvrir le PDF</a><a download="${esc(file)}" href="${url}" class="cta">Télécharger</a>${btn('Fermer','closeBox()')}`)
 }else{
  const link=document.createElement('a');link.href=url;link.download=file;link.target='_blank';document.body.append(link);link.click();link.remove()
 }
 setTimeout(()=>URL.revokeObjectURL(url),180000)
 }catch(e){closeBox();say(e.message)}
}
function ready(attempt=0){
 clearTimeout(watch)
 const doc=r
 screen('Rapports',`${back('Retour','previous()')}<section class="panel flow">
 <div class="left"><span class="okmark">${I('check')}</span><div><h2>Rapport enregistré</h2><div class="sub">${esc(r.ref)}</div></div></div>
 <div class="thin section"><h2>${em[k]} ${names[k]}</h2><div class="sub"><b>${esc(r.zone)}</b> · ${fr(r.date,true)}<br>${r.start}–${r.end} · ${hm(dur(r))} · ${esc(r.who)}</div></div></section>
 <section class="panel flow"><h2>Documents à télécharger</h2>${[0,1].slice(0,r.en==='pret'?2:1).map(en=>`<div class="section">${btn(`<span class="pdficon">PDF</span><span><b>${en?['Pest Control','Sweeping Truck'][k]:names[k]}</b><span class="sub">${en?'Anglais · EN':'Français · FR'} · A4</span></span>${I('down')}`,'getPdf('+en+',false)','docbtn')}${btn('Consulter le PDF '+(en?'EN':'FR'),'getPdf('+en+',true)','plain')}</div>`).join('')}
 ${k!==2?`<div class="hint">${I('info')}<div><strong>${r.en==='pret'?'Version anglaise disponible':'Traduction sur l’appareil en cours'}</strong><br>${r.drive==='archive'?'Archivée sur le Drive EPS.':'Archivage Drive en attente.'}</div></div>${r.drive!=='archive'?btn('Actualiser',"if(r.en==='attente')api.queue(r.id,k);refreshDoc(true)",'plain'):''}`:''}</section>
 ${btn(I('chart')+'Consulter les statistiques','dash(k)','cta')}${btn('Tous les rapports','archive()')}`,!attempt)
 if(attempt<55&&r.en==='attente')watch=setTimeout(()=>refreshDoc(false,attempt+1),4000)
}
async function refreshDoc(manual,attempt=1){
 const doc=r
 try{
  const x=await api.lookup(doc.id)
  if(doc!==r||!el('app').querySelector('.docbtn')||el('modal').open)return
  Object.assign(doc,asRow(x));const old=historyData.find(y=>y.id===doc.id);if(old)Object.assign(old,doc)
  ready(attempt)
 }catch{if(manual)say('Vérifiez la connexion.')}
}
async function reload(){
 const {rows,jf}=await api.load()
 historyData.splice(0,historyData.length,...rows.map(asRow),...jf.filter(x=>/^\d+$/.test(x.submission_id)).map(x=>({k:1,id:'jf'+x.submission_id,jf:x.submission_id,zone:x.zone,type:x.type,state:'Jotform',date:x.jour,who:x.conducteur||'—',start:x.debut?.slice(0,5)||'',end:x.fin?.slice(0,5)||''})))
}
el('modal').addEventListener('cancel',e=>{if(validating)e.preventDefault()})
window.initEPS=async bridge=>{
 if(api)return;api=bridge
 const now=today(),m=now.slice(0,8)+'01',m0=dd(m,-1).slice(0,8)+'01',mon=dd(now,-((new Date(now).getUTCDay()+6)%7))
 ranges.push([m,now],[dd(now,-6),now],[dd(mon,-7),dd(mon,-1)],[dd(mon,-14),dd(mon,-8)],[m0,dd(m,-1)])
 previous=home
 await initDrafts()
 try{
  await reload()
  for(const x of Object.values(temp.drafts))if(historyData.some(v=>v.id===x.id)){delete temp.drafts[x.k];if(db)await dbAction('readwrite',s=>s.delete(draftKey(x.k)))}
  if(bridge.id){const v=historyData.find(x=>x.id===bridge.id);if(!v)throw Error('Rapport introuvable');k=v.k;r=v;ready()}
  else if(bridge.k<0)archive()
  else if(bridge.edit)edit(bridge.k)
  else dash(bridge.k,bridge.period)
 }catch{
  if(bridge.k===0&&temp.drafts[0]&&!bridge.id){k=0;r=temp.drafts[0];return pc.offline()}
  screen('Interventions',back('Retour')+'<div class="panel">Impossible de charger les rapports. Vérifiez la connexion puis rouvrez la rubrique.</div>')}
}
