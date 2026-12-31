 // Un code par modèle. Aucun vol, identifiant de salarié ou horaire dans le QR.
 const rapportsVol340=[
  ['qrfo','Rapport de vol'],
  ['qrcargo','Rapport Cargo'],
  ['qrmat','Contrôle du matériel et personnel intervenant',true],
  ['qrwch','Assistance fauteuils roulants (PMR)'],
  ['qrcab','Nettoyage cabine · Afroport',true],
  ['qrcaba','MAI · A Transit',true],
  ['qrcabb','MAI · B Night Stop',true,'B'],
  ['qrcabz','MAI · Z Mensuel',true,'Z']
 ]
 for(const [id,label,nettoyage,type] of rapportsVol340){
  const can=()=>permitted()&&!VUE&&access('vols')&&(!nettoyage||CAB.writable())
  add(id,2,'Rapports',label,can,()=>{
   if(!can())return
   // Les interventions B et Z peuvent être réalisées hors vol.
   return type?MAI303.open(null,type):choixVol340(id,label,can)
  })
 }

 async function programmeVol340(id,day){
  const d=new Date(day+'T08:00:00Z'),f=new Date(d.getTime()+24*H)
  const lo=new Date(+d-12*H),hi=new Date(+f+12*H)
  const [vols,aff]=await Promise.all([
   sb.from('vols_horaires_319').select('*').gte('heure_prevue',lo.toISOString()).lt('heure_prevue',hi.toISOString()),
   sb.from('allocation_vol').select('*').gte('jour',ymd(+d-24*H)).lte('jour',ymd(+f+24*H)),
   vregData().catch(()=>null)
  ])
  if(vols.error||aff.error)throw Error()
  const al=aff.data||[],alo=v=>volAllocation(v,al),t=v=>new Date(heureAffichee319(v,alo(v)))
  const actives=uniques324((vols.data||[]).filter(v=>v.statut!=='annule'&&!/CANC/i.test(alo(v)?.statut||'')))
  const shift=new Set(programme317(actives,al,d,f).map(v=>v.id))
  const cabine=id==='qrcaba'||id==='qrcab'
  const scope=programme317(actives,al,lo,hi).filter(v=>{
   if(id==='qrcargo')return vCargo(v)
   if(cabine)return (CAB.keyOf(v.numero)==='mai')===(id==='qrcaba')
   return true
  })
  // Comme sur la fiche du vol, conserver les deux mouvements de la rotation,
  // y compris si elle franchit 08 h. Une annulation n'est jamais proposée.
  const groups=[true,false].flatMap(cargo=>grouper324(scope.filter(v=>!!vCargo(v)===cargo),alo,t))
   .filter(g=>g.r.some(v=>shift.has(v.id))).sort((a,b)=>a.k-b.k)
   .map(g=>volArriveeDabord(g.r))
  const row=(r,doc)=>({r,doc,time:r.map(v=>{
   const h=volHoraireTexte(v,alo(v))
   return dmy(v.heure_prevue)+(h?' · '+h:'')
  }).join(' → ')})
  if(!cabine)return groups.map(r=>row(r))
  // Conserver le vol auquel le brouillon a été initialement rattaché.
  const refs=ids324(groups.flat())
  if(!refs.length)return []
  const docs=await sb.from('cabine_rapports').select('vol_id,statut,numero').in('vol_id',refs)
  if(docs.error)throw Error()
  const saved=new Map((docs.data||[]).map(x=>[x.vol_id,x]))
  return groups.flatMap(r=>{
   const existing=ids324(r).map(i=>saved.get(i)).filter(Boolean)
   return existing.length?existing.map(doc=>row(r,doc)):[row(r)]
  })
 }

 async function choixVol340(id,label,can){
  const owner=UID
  mdOpen(`<section id="volQR340" aria-labelledby="titreVol340">
   <div class="row" style="gap:10px"><h2 id="titreVol340" style="font-size:18px;line-height:1.25;margin:0">${safe(label)}</h2>
   <button type="button" id="exitVol340" class="btn">Fermer</button></div>
   <label style="display:block;margin:14px 0 8px">Vol ou rotation · Shift de 08 h à 08 h
    <input type="date" style="display:block;box-sizing:border-box;width:100%;min-width:0;font-size:16px;margin-top:5px" value="${dstr(0)}" id="jourVol340"></label>
   <div role="status" id="listeVol340" style="display:grid;gap:8px"></div></section>`)
  const pane=document.getElementById('volQR340'),box=pane.querySelector('#listeVol340'),day=pane.querySelector('#jourVol340')
  document.getElementById('mf').scrollTop=0
  let generation=0
  const valid=n=>n===generation&&owner===UID&&pane.isConnected&&document.getElementById('md').classList.contains('on')&&can()
  pane.querySelector('#exitVol340').onclick=()=>{generation++;mdClose()}
  async function load(){
   const n=++generation
   if(!day.value){box.textContent='Choisissez la date du shift.';return}
   box.textContent='Chargement des vols…'
   try{
    const choices=await programmeVol340(id,day.value)
    if(!valid(n))return
    if(!choices.length){box.textContent='Aucun vol correspondant sur ce shift. Choisissez une autre date.';return}
    box.replaceChildren()
    for(const {r,doc,time} of choices){
     const v=r[0],btn=document.createElement('button')
     btn.type='button'
     btn.className='btn'
     btn.style.cssText='display:block;text-align:left;white-space:normal;overflow-wrap:anywhere;padding:11px 13px;line-height:1.35'
     const route=[...r.filter(x=>x.sens==='A').map(x=>ap(x.provenance_destination)),'NKC',...r.filter(x=>x.sens==='D').map(x=>ap(x.provenance_destination))]
     const names=r.map(vNum).join(' / ')
     const badge=doc?[doc.numero,doc.statut==='fait'?'Consulter':'Reprendre le brouillon'].filter(Boolean).join(' · '):''
     btn.innerHTML=`<strong>${safe(names)}</strong> · ${safe(route.join(' → '))}<br><span class="m">${safe(time)}${badge?' · '+safe(badge):''}</span>`
     btn.onclick=async e=>{
      if(!valid(n)){e.preventDefault();return}
      generation++;mdClose()
      try{
       if(id==='qrcargo')return await jf340(label,lienCargo324(r))
       if(id==='qrmat')return await MAI303.materiel(v.id,ids324(r))
       if(id==='qrcab'||id==='qrcaba')return await CAB.open(doc?.vol_id||v.id,id==='qrcaba')
       const action=id==='qrfo'?ACT.foopen:ACT.wchopen
       await action({dataset:{i:v.id,j:r[1]?.id}})
      }catch{toast('Impossible d’ouvrir la fiche. Réessayez.')}
     }
     box.append(btn)
    }
   }catch{
    if(!valid(n))return
    box.innerHTML='<span>Programme indisponible.</span><button type="button" class="btn">Réessayer</button>'
    box.querySelector('button').onclick=load
   }
  }
  day.onchange=load
  await load()
 }
