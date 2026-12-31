const pc=(()=>{
/* OPTIONS */
const cats=categories,types=modes
const allZones=Object.values(zoneMap).flat()
const values=(v,f)=>f==='zone'||v.k===0&&(f==='pest'||f==='type')?[...new Set((v[f]||'').split(' | ').filter(Boolean))]:[v[f]]
let staff={leads:[],agents:[]},catalog=[],busy=false,fetching=false,scrollTimer
const units=item=>Object.keys(measures(catalog.find(a=>a.nom===item)))
const active=()=>k===0&&!!el('pestEntry')
function waiting(){if(busy)say('Attendez la fin de l’import des photos.');return busy}
async function directory(){
 if(fetching)return false
 fetching=true
 try{
  const d=await api.directory()
  staff={leads:d.staff.filter(leader).map(person),agents:d.staff.filter(a=>!leader(a)).map(person)}
  catalog=catalogFor(d.articles)
  return true
 }catch{
  if(temp.drafts[0]){k=0;r=temp.drafts[0];offline()}
  else say('Chargement de l’annuaire et du magasin impossible. Réessayez.')
  return false
 }finally{fetching=false}
}
function offline(){
 screen('Désinfection',back('Interventions')+`<section class="panel flow"><h2>Brouillon conservé</h2>${resumeInfo(r)}<p>Reconnectez-vous pour charger l’annuaire et le magasin.</p>${btn('Réessayer','edit(0)','cta')}</section>`)
}
function resumeInfo(d){
 return `<section class="panel flow"><div class="line"><h2>Rapport en cours</h2>${badge("Brouillon")}</div><b>${fr(d.date,true)} · ${esc(d.start||'—')} – ${esc(d.end||'—')}</b><div class="miniSummary">${[['Zones',d.zones?.length??Number(!!d.zone)],['Agent(s)',d.agents?.length||0],['Produits',d.mats.length],['Photos',d.pics.filter(Boolean).length]].map(([l,n])=>`<div><b>${n}</b><span>${l}</span></div>`).join('')}</div><div class="sub">${esc(d.zones?.join(' · ')||d.zone)}${d.bdm?' · BDM '+esc(d.bdm):d.bdmRequested?' · N° BDM attendu':''}</div><div class="sub">${local?'Sauvegardé sur cet appareil':'En mémoire uniquement'}${d.savedAt?' · '+esc(d.savedAt):''}</div></section>`
}
function snapshot(){
 r.pos=Math.round(scrollY)
 r.savedAt=new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})
 r.expanded=Array.from(el('pestEntry').querySelectorAll('details'),d=>d.open)
 r.pest=r.targets.join(' | ');r.zone=r.zones.join(' | ');r.type=r.types.join(' | ');r.who=r.leads[0]||''
}
function keep(){if(active()&&!validating)save()}
window.addEventListener('pagehide',keep)
document.addEventListener('visibilitychange',()=>{if(document.hidden)keep()})
window.addEventListener('scroll',()=>{
 clearTimeout(scrollTimer)
 if(active())scrollTimer=setTimeout(()=>{if(active()&&Math.round(scrollY)!==r.pos)keep()},420)
},{passive:true})
function upgrade(){
 r.targets??=values(r,'pest');r.gear??=[]
 if(r.pc===283)return
 const legacy=r.who||''
 const selected=staff.leads.find(s=>s.split(' · ')[0]===legacy)
 r.pc=283;r.leads=selected?[selected]:[];r.agents=[]
 r.zones=allZones.includes(r.zone)?[r.zone]:[]
 r.cats=cats.filter(c=>zoneMap[c].includes(r.zone))
 r.types=types.includes(r.type)?[r.type]:[]
 r.pics=r.pics.filter(Boolean)
 r.mats=r.mats.map(m=>{
  const a=catalog.find(x=>x.nom===m.item)
  return {...m,id:a?.id||null,unit:units(m.item).find(x=>x.toLowerCase()===m.unit?.toLowerCase())||m.unit}
 })
 if(r.before||r.after||r.zone&&!r.zones.length||legacy&&!selected&&legacy!==api.nom){
  r.note=[r.note,r.zone&&!r.zones.length?r.zone:'',legacy&&!selected?'Intervenant initial · '+legacy:'',r.before,r.after].filter(Boolean).join('\n')
 }
}
function check(){
 if(waiting())return false
 const fail=(section,msg)=>{el(section)?.scrollIntoView({block:'start'});say(msg);return false}
 if(!r.date||!r.start||!r.end||!dur(r))return fail('intervention','Indiquez la date et les heures de début et de fin.')
 if(!r.types.length)return fail('intervention','Choisissez au moins un type d’intervention.')
 if(!r.zones.length||r.cats.some(c=>!r.zones.some(z=>zoneMap[c].includes(z))))return fail('sector','Sélectionnez au moins une zone par catégorie cochée.')
 if((r.targets.includes('Autre')||r.zones.some(z=>z.startsWith('Autre zone')))&&!r.place?.trim())return fail('sector','Précisez le détail ou l’emplacement.')
 if(!r.leads.length||!r.agents.length)return fail('crew','Sélectionnez un responsable et au moins un agent.')
 if(r.leads.some(x=>!staff.leads.includes(x))||r.agents.some(x=>!staff.agents.includes(x)))return fail('crew','Vérifiez les intervenants qui ont changé dans l’annuaire.')
 if(needsGear(r)&&!r.gear.length)return fail('gear','Sélectionnez le matériel utilisé pour la capture.')
 if(r.gear.includes('Autre matériel')&&!r.gearNote?.trim())return fail('gear','Précisez le matériel utilisé.')
 if(!r.targets.length||!r.method||r.method==='Autre'&&!r.other?.trim())return fail('treatment','Précisez la cible et la méthode.')
 if(r.mats.some(x=>!x.id||!catalog.some(a=>a.id===x.id&&a.nom===x.item)||!units(x.item).includes(x.unit)||!(+x.qty>0)||!Number.isFinite(+x.qty)))return fail('products','Vérifiez les articles, les quantités et les unités du magasin.')
 if(!r.note?.trim()||!r.state)return fail('notes','Complétez le compte rendu et le résultat.')
 if(r.bdmDraft!=null&&r.bdmDraft.trim()!==(r.bdm||'')){bdm();say('Enregistrez le numéro du ticket.');return false}
 if(r.bdmRequested&&!r.bdm){bdm();return false}
 snapshot();return true
}
function bdmLine(){
 const block=el('bdmBlock');if(!block)return
 block.innerHTML=`<button type="button" class="bdmLink" onclick="pc.bdm()">${I('file')}<span>Complainte BDM<small>${r.bdm?'N° '+esc(r.bdm):r.bdmRequested?'N° de ticket attendu':'Demander ou saisir un numéro'}</small></span>${r.bdm?'Modifier':I('r')}</button>`
}
function locationLine(){
 const places=r.zones.map(z=>{
  const c=categories.find(cat=>zoneMap[cat].includes(z))
  const name=z.replace(/ · (Départ|Arrivée)s?$/,(_,direction)=>', '+direction.toLowerCase()+(_.endsWith('s')?'s':''))
  return c+' - '+name
 })
 return 'Lieu: '+places.join(' / ')+(r.place?.trim()?' ('+r.place.trim()+')':'')
}
function message(){
 return ['Bonjour, merci d’ouvrir une complainte BDM pour une intervention de désinfection.','',locationLine(),'','Merci de nous communiquer le n° de ticket.'].join('\n')
}
function bdm(mode){
 mode=mode||r.bdmMode||(r.bdm?'number':'request')
 const request=mode==='request'
 r.bdmMode=mode;save()
 box(`<div class="line"><h2>Complainte BDM</h2>${btn('Fermer','closeBox()','plain')}</div>
 <div class="dbl">${btn('Demander',"pc.bdm('request')",request?'cta':'')}${btn('N° déjà reçu',"pc.bdm('number')",request?'':'cta')}</div>
 ${request?`<label>Message modifiable<textarea id="bdmText" maxlength="2000" rows="7" oninput="r.bdmText=this.value;save()">${esc(r.bdmText??message())}</textarea></label>
 ${btn('Actualiser depuis le rapport','pc.resetMessage()','plain')}
 ${btn('Ouvrir WhatsApp','pc.whatsapp()','pcWa')}
 <p class="sub">Choisissez le destinataire puis confirmez dans WhatsApp. Conservez le brouillon jusqu’à réception du numéro.</p>`:
 `<div class="sub">${esc(locationLine())}<br>Le numéro sera rattaché à ce rapport sans nouvelle demande.</div>`}
 <label>N° de ticket BDM<input id="bdmNum" type="text" maxlength="60" value="${esc(r.bdmDraft??r.bdm??'')}" oninput="r.bdmDraft=this.value;save()" placeholder="À renseigner dès réception"></label>
 <div class="sub" id="bdmError" role="alert">Le numéro figurera dans les deux PDF.</div>
 ${btn('Enregistrer le numéro','pc.setTicket()','cta')}
 ${r.bdmRequested||r.bdm||r.bdmDraft?btn('Retirer le lien BDM','pc.clearTicket()','plain'):''}
 ${!r.bdm?btn('Reprendre le brouillon plus tard','closeBox();leave()','plain'):''}`)
}
function whatsapp(){
 const text=el('bdmText').value.trim()
 if(!text||!r.zones.length){el('bdmError').textContent='Vérifiez le message et les zones du rapport.';return}
 r.bdmRequested=true;if(text===message())delete r.bdmText;else r.bdmText=text;bdmLine();save()
 window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener,noreferrer')
}
function resetMessage(){
 if(!r.bdmText||confirm('Remplacer le message par les données du rapport ?')){delete r.bdmText;el('bdmText').value=message();save()}
}
function clearTicket(){
 if(!confirm('Retirer la référence de ce rapport ? Le ticket Help Desk reste inchangé.'))return
 for(const x of ['bdm','bdmDraft','bdmText','bdmRequested','bdmMode'])delete r[x]
 bdmLine();save();closeBox()
}
function setTicket(){
 const s=el('bdmNum').value.trim()
 if(!s){el('bdmError').textContent='Indiquez le numéro communiqué par le Help Desk.';return}
 r.bdm=s;r.bdmMode='number';delete r.bdmDraft;r.bdmRequested=false;bdmLine();save();closeBox();say('N° BDM rattaché au brouillon.')
}

Object.assign(icons,{box:'M3 7 12 2l9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',v:'M6 9l6 6 6-6',x:'M6 6l12 12M18 6 6 18',find:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',users:'M15 20v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 6.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M16 3a3.5 3.5 0 0 1 0 7m1 3q5 .5 5 7',tool:'M9 3h6m-5 0v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M8 14h8',edit:'M4 16 17 3l4 4-13 13H4zM14 6l4 4',save:'M5 5h16v16H3V5h2m2 0v6h10V5M7 21v-6h10v6',trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',shield:'M12 2l8 3v6c0 6-5 9-8 11-3-2-8-5-8-11V5zM8 11l3 3 5-5'})
const select=(list,val,placeholder='Choisir…')=>`<option value="">${placeholder}</option>`+list.map(x=>`<option ${val===x?'selected':''}>${esc(x)}</option>`).join('')
const input=(f,l,t='text',extra='')=>`<label>${l}<input maxlength="${f==='instructions'?1200:90}" data-field="${f}" type="${t}" value="${esc(r[f])}" ${extra}></label>`
const dropdown=(f,l,options)=>`<label>${l}<select data-field="${f}">${select(options,r[f])}</select></label>`
const lbl=(t,n)=>`<div class="line"><h3>${t}</h3><span class="sub">${n}</span></div>`
const tie=(arr,x)=>arr.includes(x)?arr.filter(y=>y!==x):arr.concat(x)
const sect=(ico,title,extra='')=>`<div class="line"><h2 class="left">${I(ico)} ${title}</h2>${extra}</div>`
const count=n=>badge(String(n))
function choices(f,options){return options.map((x,i)=>`<button type="button" aria-pressed="${r[f].includes(x)}" onclick="pc.toggle('${f}',${i})">${r[f].includes(x)?I('check'):''}${x}</button>`).join('')}
function toggle(f,i){
 const arr=f==='types'?types:cats,x=arr[i]
 const next=tie(r[f],x)
 if(f==='cats'&&r.cats.includes(x)&&r.zones.some(z=>zoneMap[x].includes(z))){
   box(`<h2>Retirer ${x} ?</h2><p>Les zones cochées dans cette catégorie seront également retirées.</p><div class="dbl">${btn('Annuler','closeBox()')}${btn('Retirer','pc.removeCat('+i+')','cta')}</div>`)
   return
 }
 r[f]=next;el(f).innerHTML=choices(f,arr);if(f==='cats')updateList('zones');if(f==='types')gearState();save()
}
function removeCat(i){closeBox();r.zones=r.zones.filter(x=>!zoneMap[cats[i]].includes(x));toggle('cats',i)}
const labels={targets:'Cibles',gear:'Matériel utilisé',zones:'Zones d’intervention',leads:'Superviseur / Chef d’équipe',agents:'Agent(s)'}
function updateList(f){
 const vals=r[f],isZone=f==='zones',needsCategory=isZone&&k===0&&!r.cats.length
 el(f).innerHTML=`<div class="line"><h3>${labels[f]}</h3>${count(vals.length)}</div>
 <button type="button" class="multi" onclick="pc.picker('${f}')" ${needsCategory?'disabled':''}>
 <span class="multiInner ${isZone?'multiZone':''}">${vals.length?vals.map(x=>`<span>${esc(x)}</span>`).join(''):(needsCategory?'Choisissez une catégorie':isZone?'Choisir les zones':f==='targets'?'Choisir les cibles':f==='gear'?'Choisir le matériel':'Sélectionner dans l’annuaire')}</span>${I('v')}</button>`
}
let pending,which,groups
function picker(f){
 which=f;pending=f==='products'?[]:[...r[f]]
 if(f==='zones')groups=k===0?cats.filter(c=>r.cats.includes(c)).map(c=>[c,zoneMap[c]]):[['Zones d’intervention',serviceZones]]
 else if(f==='targets')groups=[['Choix multiples',targets]]
 else if(f==='gear')groups=[['Choix multiples',gear]]
 else if(f==='products'){
  const items=catalog.filter(a=>!r.mats.some(m=>m.id===a.id))
  groups=[['Magasin EPS',items.filter(a=>typeof a.id==='number').map(a=>a.nom)],['Autres produits de traitement',items.filter(a=>typeof a.id==='string').map(a=>a.nom)]]
 }else groups=[['À retirer de la sélection',pending.filter(x=>!staff[f].includes(x))],['Annuaire',staff[f]]]
 box(`<div class="line"><h2>${labels[f]||"Ajouter des produits"}</h2>${btn('Annuler','closeBox()','plain')}</div>
 <label class="search">${I('find')}<input aria-label="Rechercher" placeholder="Rechercher ${({zones:'une zone',targets:'une cible',gear:'du matériel',products:'un produit'})[f]||'un nom'}…" oninput="pc.filterChoices(this.value)"></label>
 <div class="optionRows" id="choices"></div>
 <button id="applyChoices" type="button" class="cta" onclick="pc.confirmChoices()"></button>`)
 filterChoices('')
}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
function filterChoices(q){
 el('choices').innerHTML=groups.map(([title,arr])=>{
 const html=arr.filter(s=>norm(s+' '+title).includes(norm(q))).map(x=>`<label class="option"><input type="checkbox" value="${esc(x)}" ${pending.includes(x)?'checked':''} onchange="pc.choose(this.value)"><span>${esc(x)}</span></label>`).join('')
 return html?`<h3>${title}</h3>${html}`:''
 }).join('')||'<p class="sub">Aucun résultat</p>';syncCount()
}
function syncCount(){el('applyChoices').textContent='Confirmer la sélection ('+pending.length+')'}
function confirmChoices(){
 if(which==='products'){
  if(r.mats.length+pending.length>24)return say('24 produits maximum par rapport.')
  const start=r.mats.length
  for(const item of pending)r.mats.push({id:catalog.find(a=>a.nom===item).id,item,qty:'',unit:units(item)[0]})
  closeBox();materials();save()
  if(pending.length)el('rows').querySelectorAll('input')[start].focus()
  return
 }
 r[which]=pending
 if(which==='zones')r.zone=r.zones.join(' | ')
 closeBox();updateList(which)
 if(which==='gear')gearState()
 save()
}
function gearState(){
 el('gearExtra').hidden=!r.gear.includes('Autre matériel')
 el('gearHint').hidden=!needsGear(r)||r.gear.length>0
}
function form(resume){
 upgrade();const y=resume?r.pos:0
 screen('Désinfection',`<div class="line"><h1>Rapport d’intervention</h1>${btn('Fiche vide','fresh()','plain')}</div>
 <form id="pestEntry" class="form" onsubmit="event.preventDefault()">
 <section class="panel" id="intervention">
 ${sect('clock','Intervention',badge('<span id="duration">'+(dur(r)?hm(dur(r)):'—')+'</span>'))}
 <div class="when">${input('date','Date','date')}${input('start','Début','time')}${input('end','Fin','time')}</div>
 ${lbl('Type d’intervention','Choix multiples')}<div class="toggle" id="types">${choices('types',types)}</div>
 </section>
 <section class="panel" id="sector">${sect('pin','Localisation')}
 ${lbl('Catégories','Choix multiples')}<div class="toggle" id="cats">${choices('cats',cats)}</div>
 <div id="zones" class="multiField"></div>${input('place','Emplacement ou détail','text','placeholder="Poste, porte, secteur…"')}
 </section>
 <section id="crew" class="panel">${sect('users','Équipe d’intervention')}<div id="leads" class="multiField"></div><div id="agents" class="multiField"></div></section>
 <section id="treatment" class="panel">${sect('shield','Traitement')}
 <div class="multiField" id="targets"></div>${dropdown('method','Méthode',methods)}
 <div id="customMethod" ${r.method==='Autre'?'':'hidden'}>${input('other','Préciser la méthode')}</div>
 ${dropdown('freq','Fréquence',['Ponctuelle','Quotidienne','Hebdomadaire','Mensuelle'])}
 <details class="fold"><summary>Bon de travail, consignes et codes</summary><div class="flow">${input('order','N° de bon de travail')}${input('instructions','Consignes particulières')}<div class="dbl">${input('tcode','Code traitement')}${input('ecode','Code matériel')}</div></div></details></section>
 <section class="panel"><div id="gear" class="multiField"></div>
 <div class="sub" id="gearHint" hidden>Indiquez au moins un matériel pour la capture.</div>
 <div id="gearExtra" hidden>${input('gearNote','Préciser le matériel')}</div></section>
 <div id="bdmBlock"></div>
 <section class="panel" id="products"><div id="prodTitle"></div><div id="rows"></div>${btn(I('plus')+'Ajouter des produits',"pc.picker('products')",'soft')}</section>
 <section class="panel" id="photos"><div id="photoTitle"></div><div id="frames"></div>
 <div class="photoBtns">${btn(I('camera')+'Prendre une photo','pc.capture()','soft')}${btn(I('upload')+'Téléverser','el("upload").click()')}</div>
 <input type="file" id="upload" multiple accept="image/*" hidden onchange="pc.addFiles(this)">
 <p class="sub">Les prises sur place incluent la date, l’heure et la position GPS. Les imports sont identifiés séparément.</p>
 </section>
 <section class="panel" id="notes">${sect('file','Compte rendu')}
 <label>Travaux réalisés et observations<textarea data-field="note" maxlength="4000" rows="4" placeholder="Décrivez brièvement l’intervention…">${esc(r.note)}</textarea></label>
 <div class="dbl">${dropdown('state','Résultat',['Conforme','À surveiller','À reprendre'])}${input('next','Prochain contrôle','date')}</div>
 <details class="fold"><summary>Signature du responsable</summary><canvas class="sign" id="sig" width="720" height="204"></canvas>${btn('Effacer le tracé','eraseSign()','plain')}</details>
 </section>
 <div class="sticky"><div class="line statusLine"><span id="saved"></span><span class="sampleMark">Sur cet appareil</span></div>
 ${btn('Quitter','leave()')}${btn(I('eye')+'Aperçu','review()','cta')}</div></form>`)
 Object.keys(labels).forEach(updateList);gearState();materials();photos();signPad()
 bdmLine()
 el('pestEntry').querySelectorAll('details').forEach((d,i)=>{d.open=!!r.expanded?.[i];d.ontoggle=()=>{if(d.isConnected)keep()}})
 el('pestEntry').addEventListener('input',e=>{
  const f=e.target.dataset.field;if(!f)return;r[f]=e.target.value
  el('duration').textContent=dur(r)?hm(dur(r))+(r.end<r.start?' · J+1':''):'—'
  if(f==='method'){el('customMethod').hidden=r.method!=='Autre';gearState()}
  save()
 })
 scrollTo(0,y||0);keep()
}


function materials(){
 el('prodTitle').innerHTML=sect('box','Produits utilisés',count(r.mats.length))
 el('rows').innerHTML=r.mats.map((v,i)=>`<div class="product">
  <div class="line"><h3>Article ${i+1}</h3>${btn('Retirer','pc.delProduct('+i+')','plain')}</div>
  ${v.item&&(!units(v.item).includes(v.unit)||!catalog.some(a=>a.id===v.id&&a.nom===v.item))?`<div class="notice">Ancienne saisie · ${esc(v.item)} · ${esc(v.qty)} ${esc(v.unit)}. Vérifiez l’article et la quantité.</div>`:""}<select aria-label="Article ${i+1}" onchange="pc.changeProduct(${i},this.value)">${select(catalog.filter(a=>a.id===v.id||!r.mats.some(m=>m.id===a.id)).map(x=>x.nom),v.item,'Choisir un article…')}</select>
  <div class="dbl"><label>Quantité<input aria-label="Quantité ${i+1}" inputmode="decimal" type="number" step="any" min="0" value="${esc(v.qty)}" oninput="r.mats[${i}].qty=this.value;save()"></label>
  <label>Unité<select aria-label="Unité ${i+1}" onchange="pc.changeUnit(${i},this.value)" ${units(v.item).length<=1?'disabled':''}>${select(units(v.item),v.unit,'—').replace('<option value="">','<option disabled value="">')}</select></label></div>
 </div>`).join('')||'<p class="sub">Facultatif pour une intervention sans produit.</p>'
}
function delProduct(i){r.mats.splice(i,1);materials();save()}
function changeProduct(i,v){r.mats[i]={item:v,id:catalog.find(x=>x.nom===v)?.id,unit:units(v)[0]||'',qty:''};materials();save()}
function changeUnit(i,v){
 const a=r.mats[i],scale=measures(catalog.find(x=>x.nom===a.item))
 if(a.qty)a.qty=scale[a.unit]&&scale[v]?String(Number((+a.qty*scale[a.unit]/scale[v]).toFixed(8))):''
 a.unit=v;materials();save()
}
function photoText(p,long=false){
 if(p.upload)return 'Téléversée'+(long?' · Date et GPS non vérifiés':'')
 return long?fr(p.stamp,true)+' · '+p.stamp.slice(11,19)+' UTC<br>'+esc(p.gps):p.stamp.slice(11,16)+' · GPS'
}
function photos(){
 el('photoTitle').innerHTML=sect('camera','Photos',count(r.pics.length))
 el('frames').innerHTML=`<div class="gallery">${r.pics.map((p,i)=>`<button type="button" aria-label="Voir la photo ${i+1}" class="photo" onclick="pc.viewPic(${i})">${picMarkup(p)}<span class="photoinfo">${photoText(p)}</span></button>`).join('')}</div>`
 el('frames').hidden=!r.pics.length
}
function viewPic(i){
 const p=r.pics[i]
 box(`<div class="line"><h2>Photo ${i+1} sur ${r.pics.length}</h2>${btn('Fermer','closeBox()','plain')}</div><div class="photo large">${picMarkup(p)}</div><b>${photoText(p,true)}</b>${btn('Retirer cette photo','r.pics.splice('+i+',1);pc.photos();save();closeBox()','del')}`)
}
async function addFiles(input){if(waiting())return;
 const files=Array.from(input.files);if(!files.length)return
 busy=true;let errors=0
 for(const f of files){
  const u=URL.createObjectURL(f)
  try{const img=new Image();img.src=u;await img.decode();r.pics.push({src:freeze(img,img.naturalWidth,img.naturalHeight),upload:true});photos();await save()}catch{errors++}finally{URL.revokeObjectURL(u)}
 }
 input.value='';busy=false;if(errors)say('Certaines images sont illisibles. Essayez le format JPEG ou PNG.')
}
function capture(){if(waiting())return;
 box(`<h2>Prendre une photo</h2><div id="camera"><p>La date, l’heure et votre position GPS seront jointes à la prise de vue.</p></div>${btn(I('camera')+'Activer la caméra','startCam(0)','cta')}${btn('Téléverser','closeBox();el("upload").click()')}${btn('Annuler','closeBox()','plain')}`)
}
function setPhoto(p){
 if(!active())return
 r.pics.push(p);photos();save()
}

// Le texte WhatsApp et les préférences d'affichage restent sur l'appareil.
// Réduire les photos uniquement sur la copie à envoyer si la requête dépasse la limite.
async function submission(){
 const {bdmText,bdmDraft,bdmMode,pos,expanded,savedAt,before,after,pics,...report}=r
 const budget=8200000,cap=Math.min(2050000,Math.floor(budget/Math.max(pics.length,1)))
 if(pics.reduce((s,p)=>s+p.src.length,0)<=budget&&pics.every(p=>p.src.length<=2050000))return {...report,pics}
 report.pics=[]
 for(const photo of pics){
  let src=photo.src
  if(src.length>cap){
   const img=new Image();img.src=src;await img.decode()
   const canvas=document.createElement('canvas')
   for(let step=0;step<8&&src.length>cap;step++){
    const factor=Math.pow(.8,step)
    canvas.width=Math.ceil(img.naturalWidth*factor);canvas.height=Math.ceil(img.naturalHeight*factor)
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
    src=canvas.toDataURL('image/jpeg',.78)
   }
   if(src.length>cap)throw Error('Photos trop volumineuses. Retirez quelques images du brouillon.')
  }
  report.pics.push({...photo,src})
 }
 return report
}
function choose(value){pending=tie(pending,value);syncCount()}
return {submission,directory,offline,form,check,active,waiting,snapshot,resumeInfo,values,map:zoneMap,zones:allZones,
 toggle,removeCat,picker,filterChoices,choose,confirmChoices,updateList,serviceZones,delProduct,changeProduct,changeUnit,
 capture,addFiles,viewPic,setPhoto,photos,bdm,whatsapp,clearTicket,setTicket,resetMessage}
})()
