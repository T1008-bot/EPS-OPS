function buildReport(en=0){
 const tr=v=>esc(v||'—'),t=f=>f
 const code=t('FR','EN'),doc=el('paper');doc.innerHTML='';doc.style.cssText='display:block;position:absolute;left:-9999px;top:0;visibility:hidden'
 const cls=['pest','truck','scrub'][k],title=t(['Désinfection et lutte antiparasitaire','Camion balayeur','Autolaveuse'][k],['Pest Control','Sweeping Truck'][k])
 const datestr=date=>en?new Date(date+'T00:00:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',day:'2-digit',month:'short',year:'numeric'}):fr(date,true)
 const heading=`<div class="brand"><img src="${logo}" alt="EPS"><div class="ref"><span>${t('Aperçu','Specimen')}</span><b>${'EPS · NKC'}</b></div></div>
 <div class="band"><div><div class="kicker">${t('Rapport d’intervention','Intervention report')} · NKC</div><div class="doctitle">${title}</div></div><div class="lang">${code}</div></div>`
 const timing=`<div class="timing">${[[t('Date','Date'),datestr(r.date)],[t('Début','Start'),r.start],[t('Fin','End'),r.end+(r.end<r.start?' +1':'')],[t('Durée','Duration'),en?dur(r)+' min':hm(dur(r))]].map(([a,b])=>`<div><span class="lab">${a}</span><b>${b}</b></div>`).join('')}</div>`
 const part=(n,s)=>`<div class="part"><em>0${n}</em>${s}</div>`
 const data=(l,cl='')=>`<div class="data ${cl}">${l.map(([label,val])=>`<div><span class="lab">${label}</span><b>${val||'—'}</b></div>`).join('')}</div>`
 const result=`<span class="chip">${tr(r.state)}</span>`
 const loc=r.zones?.length>1?data([['Zones d’intervention',tr(r.zones.join(' / '))]],'single')+data([['Emplacement',tr(r.place)],['Type d’intervention',tr(r.type)]]):data([[t('Zone d’intervention','Service area'),tr(r.zone)],[t('Emplacement','Location'),tr(r.place)],[t('Type d’intervention','Service type'),tr(r.type)]],'wide')
 const agent=[k===0?'Responsable':t(roles[k],['Technician','Driver'][k]),esc(r.who)]
 const people=k===0?data([agent,[t('Fréquence','Frequency'),tr(r.freq)],[t('Bon de travail','Work order'),esc(r.order)]],'wide'):k===1?data([agent,['Badge',esc(r.badge)],[t('Résultat','Result'),result]],'wide'):data([agent,['Superviseur',esc(r.boss)],['Chef d’équipe',esc(r.lead)]],'wide')
 const blocks=[]
 if(k===0){
  const row=(label,v)=>data([[label,v]],'single')
  blocks.push(part(1,'Lieu et personnel')+row('Type d’intervention',tr(r.types.join(' · '))))
  for(const c of r.cats)blocks.push(row(c,tr(r.zones.filter(z=>pc.map[c].includes(z)).join(' / '))))
  if(r.place)blocks.push(row('Emplacement',tr(r.place)))
  for(const [label,arr] of [['Superviseur / Chef d’équipe',r.leads],['Agent(s)',r.agents]]){
   for(let i=0;i<arr.length;i+=8)blocks.push(row(label,tr(arr.slice(i,i+8).join(' / '))))
  }
  if(r.bdm)blocks.push(row('N° de ticket BDM',tr(r.bdm)))
  if(r.order)blocks.push(row('Bon de travail',tr(r.order)))
  blocks.push(data([['Méthode',tr(r.method==='Autre'?r.other:r.method)],['Fréquence',tr(r.freq)]]))
 }else blocks.push(part(1,t('Lieu et personnel','Location and personnel'))+loc+people)
 if(k===0){
 blocks.push(part(2,t('Contrôle et travaux réalisés','Inspection and work performed'))+
 data([['Cibles',tr(r.targets.join(' / '))]],'single')+data([[t('Résultat','Result'),result],[t('Prochain contrôle','Next inspection'),r.next?datestr(r.next):'—']],'wide'))
 if(r.gear.length)blocks.push(data([['Matériel utilisé',tr(r.gear.map(g=>g==='Autre matériel'?r.gearNote:g).join(' / '))]],'single'))
 if(r.tcode||r.ecode)blocks.push(data([[t('Code traitement','Treatment code'),esc(r.tcode)],[t('Code matériel','Equipment code'),esc(r.ecode)]]))
 if(r.instructions)blocks.push(`<div class="work">${t('Consignes','Instructions')} · ${tr(r.instructions)}</div>`)
 r.mats.forEach(m=>blocks.push(data([[t('Produit utilisé','Product used'),tr(m.item)],[t('Quantité','Quantity'),esc(m.qty)],[t('Unité','Unit'),tr(m.unit)]],'wide')))
 }else if(k===1)blocks.push(part(2,t('Travaux réalisés et observations','Work performed and observations')))
 else{blocks.push(part(2,'Utilisation et état du matériel')+data([['Autolaveuse',esc(r.machine)],['État avant / après',esc(r.s1)+' → '+esc(r.s2)],['Batterie',esc(r.from)+' % → '+esc(r.to)+' %']]))}
 if(r.note){const note=tr(r.note);blocks.push(`<div class="work">${note}</div>`)}
 const shot=i=>{
 const p=r.pics[i]
 if(!k)return `<div class="shot"><div class="pic">${picMarkup(p)}<div class="pts">${stamp(p)}</div></div></div>`
 const caption=i<2?tr(i?r.after:r.before):esc(i===2?r.from:r.to)+' %'
 return `<div class="shot"><div class="pic">${p?picMarkup(p):`<div class="nop">${t('Aucune photo','No photo')}</div>`}<span class="tag">${i%2?t('Après','After'):t('Avant','Before')}</span>${p?`<div class="pts">${stamp(p,en)}</div>`:''}</div>${caption&&caption!=='—'?`<div class="caption">${caption}</div>`:''}</div>`}
 if(k===0){
  for(let i=0;i<r.pics.length;i+=2)blocks.push(part(3,i?'Photos (suite)':'Photos')+`<div class="wrapphotos">${shot(i)}${r.pics[i+1]?shot(i+1):''}</div>`)
 }else if(r.pics[0]||r.pics[1]||r.before||r.after)blocks.push(part(3,t('Photos de l’intervention','Photographic record'))+`<div class="wrapphotos">${shot(0)}${shot(1)}</div>`)
 if(k===2&&(r.pics[2]||r.pics[3]))blocks.push(part(4,'Photos de la batterie')+`<div class="wrapphotos">${shot(2)}${shot(3)}</div>`)
 const sign=`<div class="signatures"><div><span class="lab">${t('Compte rendu de','Reported by')}</span><b>${esc(r.who)}</b> · ${agent[0]}</div><div><span class="lab">${t('Signature','Signature')}</span>${r.signature?`<img src="${esc(r.signature)}" alt="">`:'<span style="color:#657992;font-size:12px">'+t('Non signée','Unsigned sample')+'</span>'}</div></div>`
 blocks.push(sign)
 let page
 function newPage(){
 page=document.createElement('section');page.className='sheet '+cls;page.lang=en?'en':'fr'
 page.innerHTML=heading+(doc.childElementCount?'':timing)+'<div class="docfoot"><b>EPS · NKC</b><span>'+t('Nouakchott · Horaires UTC','Sample data and images · All times UTC')+'</span><span></span></div>';page.lastChild.style.marginTop='auto';doc.appendChild(page)
 }
 newPage()
 function place(html){
 const item=document.createElement('div');item.className='chunk';item.style.flexShrink='0';item.innerHTML=html
 const tail=page.lastChild;page.insertBefore(item,tail)
 if(item.firstChild.classList.contains('signatures')){tail.style.marginTop='0';item.style.marginTop='auto'}
 const fits=()=>page.lastChild.getBoundingClientRect().bottom<=page.getBoundingClientRect().bottom-19
 if(fits())return
 if(item.firstChild.classList.contains('signatures'))tail.style.marginTop='auto'
 item.remove()
 if(item.firstChild.classList.contains('work')&&item.textContent.length>240){
 const s=item.textContent;let j=s.lastIndexOf(' ',Math.floor(s.length/2));if(j<50)j=Math.floor(s.length/2);place('<div class="work">'+esc(s.slice(0,j))+'</div>');place('<div class="work">'+esc(s.slice(j))+'</div>');return
 }
 newPage();page.insertBefore(item,page.lastChild)
 }
 blocks.forEach(place)
 Array.from(doc.children).forEach((p,i)=>{p.querySelector('.docfoot span:last-child').textContent=code+'    ·    '+(i+1)+' / '+doc.childElementCount})
 doc.removeAttribute('style')
}
function sizeDoc(){const s=el('stage');if(s)s.querySelectorAll('.sheet').forEach(p=>p.style.zoom=s.dataset.large?1:(s.clientWidth-9)/793)}
window.addEventListener('resize',sizeDoc)
function zoomDoc(b){const s=el('stage');s.dataset.large=s.dataset.large?'':'1';b.textContent=s.dataset.large?'Réduire':'Agrandir';sizeDoc()}