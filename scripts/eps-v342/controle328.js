 const wcGroups=[
   ["Propreté du bloc",[
    ["surfaces","Sols, portes et cabines"],
    ["sanitaires","Cuvettes et urinoirs"],
    ["miroirs","Lavabos et miroirs"],
    ["corbeilles","Poubelles vidées et propres"]]],
   ["Disponibilité des consommables",[
    ["hygienique","Papier hygiénique"],
    ["savon_wc","Savon"],
    ["essuie","Essuie-mains"]]],
   ["Conformité du matériel",[
    ["chariots","État et propreté des chariots"],
    ["contenu","Contenu des chariots conforme"]]]
 ]
 const wcLabels=Object.fromEntries(wcGroups.flatMap(([,ls])=>ls))
 const qrPoint=(k,label)=>`<fieldset><legend>${safe(label)}</legend><div class="choices">${Object.entries(status).map(([val,title])=>`<label><input required type="radio" name="${k}" value="${val}"><span>${title}</span></label>`).join('')}</div></fieldset>`
 const wcTemplate=()=>`${wcGroups.map(([heading,rows])=>`<section class="card box form"><h2 class="wcHeading">${heading}</h2>${rows.map(([k,l])=>qrPoint(k,l)).join('')}</section>`).join('')}
 <section class="card box form">
 <label class="legend">Observations<span class="field"><textarea rows="2" maxlength="1200" name="obs" placeholder="Obligatoires en cas d’anomalie sur un contrôle"></textarea></span></label>
 <label class="techLine"><input id="techFlag" type="checkbox" name="tech" aria-controls="techDetails"><span>Signaler une anomalie technique ou de maintenance</span></label>
 <div id="techDetails" hidden><label class="legend">Détail de l’anomalie technique<span class="field"><textarea rows="3" maxlength="1200" name="maintenance" disabled placeholder="Ex. fuite sous le lavabo de la cabine 2"></textarea></span></label></div>
 <small class="wcGuide">Lavabos, plomberie, éclairage, électricité… Ce signalement est conservé dans l’historique du bloc.</small>`
 function historyPoints(r){
   const fields={...labels,...wcLabels}
   return Object.keys(fields).filter(k=>Object.hasOwn(r.points,k)).map(k=>`<p>${safe(fields[k])} · ${safe(status[r.points[k]])}</p>`).join('')+
   (r.observation?`<p class="wcText"><b>Observations</b><br>${safe(r.observation)}</p>`:'')+
   (r.maintenance?`<p class="wcText"><b>Anomalie technique ou maintenance</b><br>${safe(r.maintenance)}</p>`:'')
 }
 async function historyPage(offset=0){
  const q=get(),v=wait('Chargement des inspections…')
  const rows=await rpc('history',{id:q.id,offset});if(seq!==v)return
  view(head()+`<main>${nav(code(q),'show')}<h1>Inspections</h1>
   ${rows.map(r=>`<details class="card box"><summary><b>${safe(r.loc)}</b><p>${date(r.created_at)} · ${safe(r.auteur)}</p><b>${Object.values(r.points).filter(x=>x==='ko').length} anomalie(s) de contrôle${r.maintenance?' · Maintenance signalée':''}</b></summary>
   ${historyPoints(r)}</details>`).join('')||'<div class="card box">Aucune inspection sur cette page.</div>'}
   ${offset?button('history','back','Précédentes','outline full',offset-50):''}${rows.length===50?button('history','next','Suivantes','outline full',offset+50):''}</main>`)
 }
 function inspect(q){
  const key=uuid(),wc=q.dest==='wc',keys=wc?Object.keys(wcLabels):['sol','dechets','etat']
  const standard=()=>`<div class="card box form">${keys.map(k=>qrPoint(k,labels[k])).join('')}
   <label class="legend">Observations<span class="field"><textarea rows="3" maxlength="1200" name="obs" placeholder="Obligatoires en cas d’anomalie"></textarea></span></label>`
  view(head()+`<main>${nav('Scanner','scan',code(q))}<h1>${dest(q)}</h1><div class="card box"><b>${safe(q.loc)}</b><p>${safe(ME.nom)}</p></div>
  <form id="control">${wc?wcTemplate():standard()}
  <div id="warning" role="alert"></div>
  <button class="solid full" type="submit">${ic('check')}Enregistrer l’inspection</button>${wc?'</section>':'</div>'}</form>
  ${info('info','L’heure est enregistrée à la validation. Aucun message Help Desk ne sera envoyé automatiquement.')}</main>`)
  const form=qs('#control')
  if(wc){
    const toggle=qs('#techFlag'),detail=form.elements.maintenance
    toggle.onchange=()=>{
      qs('#techDetails').hidden=detail.disabled=!toggle.checked
      detail.required=toggle.checked
      qs('#warning').textContent=''
    }
  }
  form.onsubmit=async e=>{
   e.preventDefault()
   const fd=new FormData(form),obs=String(fd.get('obs')).trim(),points=Object.fromEntries(keys.map(k=>[k,fd.get(k)]))
   const tech=wc&&fd.has('tech'),maintenance=tech?String(fd.get('maintenance')||'').trim():''
   const warn=qs('#warning'),b=form.querySelector('button')
   if(b.disabled)return
   if(Object.values(points).every(v=>v==='na'))return warn.textContent="Contrôlez au moins un point."
   if(Object.values(points).includes('ko')&&!obs){form.elements.obs.focus();return warn.textContent='Décrivez les anomalies constatées.'}
   if(tech&&!maintenance){form.elements.maintenance.focus();return warn.textContent='Décrivez le problème technique.'}
   b.disabled=true;warn.textContent='Enregistrement…'
   try{
    const saved=await rpc('inspect',{id:q.id,rev:q.rev,key,points,observation:obs,...(wc?{tech,maintenance}:{})})
    if(!b.isConnected)return
    view(head()+`<main><div class="card box"><h2 class="green">Inspection enregistrée</h2><p>${safe(q.loc)}</p><p>${date(saved.date)} · ${safe(ME.nom)}</p>${button('scan','scan','Scanner un autre code','solid full')}${button('home','check','Terminer','outline full')}</div></main>`)
   }catch(err){warn.textContent=errorText(err);b.disabled=false}
  }
 }
