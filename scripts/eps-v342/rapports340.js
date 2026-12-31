 // Rapports ouverts exclusivement depuis le registre EPS et les actions du compte.
 const form340=(id,label,allow,run)=>add(id,2,'Rapports',label,()=>permitted()&&!VUE&&allow(),run)
 const jforms340=new Set(['/253028430321040','/252713614895060','/252725750332050','/261955678678582','/250186863087566','/EPS_RO/ops-cargo','/EPS_RO/staff-dispatching-','/EPS_RO/rapport-de-shift_Nett','/261187350381052'])
 function jf340(title,raw){
  const url=new URL(raw)
  if(!permitted()||VUE||url.origin!=='https://form.jotform.com'||url.username||url.password||!jforms340.has(url.pathname))throw Error('Formulaire non reconnu.')
  const dlg=document.createElement('dialog'),owner=UID
  dlg.setAttribute('aria-label',title)
  dlg.style.cssText='position:fixed;width:100vw;max-width:100vw;height:100%;height:100dvh;max-height:100%;box-sizing:border-box;padding:0;margin:auto;border:none;background:white;color:#142d51'
  dlg.innerHTML=`<div style="display:flex;height:100%;flex-direction:column">
    <div class="row" style="gap:8px;flex-wrap:wrap;padding:calc(env(safe-area-inset-top) + 9px) 12px 9px">
    <strong style="flex:1;min-width:110px;line-height:1.22">${safe(title)}</strong>
    <a target="_blank" rel="noopener noreferrer" style="font-size:13px">Lien direct</a>
    <button type="button" class="btn">Fermer</button></div>
    <iframe style="border:0;width:100%;flex:1;min-height:0;padding-bottom:env(safe-area-inset-bottom)" referrerpolicy="no-referrer" title="${safe(title)}"></iframe>
    </div>`
  dlg.querySelector('a').href=url.href
  dlg.querySelector('iframe').src=url.href
  const exit=()=>{if(dlg.open)dlg.close();dlg.remove();clearInterval(guard)}
  const guard=setInterval(()=>{if(!dlg.isConnected||owner!==UID||!permitted()||VUE)exit()},500)
  dlg.querySelector('button').onclick=exit
  dlg.onclose=exit
  document.body.append(dlg)
  dlg.showModal()
 }

 const canStaff340=sv=>access('shift')&&APON&&APW.includes(ME.role)&&(!svcRole()||svcRole()===sv)
 function staff340(sv){
  const j=apJour(),owner=UID,choices=[]
  for(const team of apTeams().filter(e=>e!==AS_TEAM&&apSv(e)===sv&&apVis(e))){
   choices.push({team,mo:'matin'})
   if(team!=='Équipe 4'&&epsSoir(j,17))choices.push({team,mo:'soir'})
  }
  if(!choices.length)return toast('Aucune équipe accessible pour ce shift.')
  const title='Situation du staff · '+(sv==='M'?'Manutention':'Nettoyage')
  mdOpen(`<div class="row"><h2>${safe(title)}</h2><button id="staffClose340" type="button" class="btn">Fermer</button></div>
   <p>Shift du ${safe(fd(j))} · Choisissez l’équipe et l’appel à reprendre dans le formulaire.</p>
   <div id="staff340" style="display:grid;gap:9px">${choices.map(x=>`<button type="button" class="btn">${safe(apLab(x.team))} · ${x.mo==='soir'?'17 h':'08 h 30'}</button>`).join('')}</div>`)
  const panel=document.getElementById('staff340')
  document.getElementById('staffClose340').onclick=mdClose
  let busy=false
  panel.querySelectorAll('button').forEach((btn,n)=>btn.onclick=async()=>{
   if(busy)return
   busy=true;btn.disabled=true
   try{
    const {team,mo}=choices[n]
    const r=await sb.from('appels').select('*').eq('jour',j).eq('equipe',team).maybeSingle()
    if(owner!==UID||!panel.isConnected||!document.getElementById('md').classList.contains('on')||!permitted()||!canStaff340(sv)||!apVis(team))return
    if(apJour()!==j)return toast('Le shift a changé. Scannez de nouveau le code.')
    if(r.error)throw Error()
    const a=apSlot308(r.data,mo)
    jf340(title,a?apURL(a):apURLmin(team,j))
    mdClose()
   }catch{toast('Appel indisponible. Veuillez réessayer.')}
   finally{busy=false;btn.disabled=false}
  })
 }
 const shiftAccess340=sv=>access('tach')&&[...EQOPS,'superviseur_principal',...(sv==='M'?SVM:SVN)].includes(ME.role)
 async function task340(model,fn){
  const owner=UID,j=dstr(0)
  const {data,error}=await sb.from('taches').select('*').eq('jour',j).eq('modele',model).neq('statut','annule')
  if(error)throw error
  if(owner!==UID||!permitted()||VUE||j!==dstr(0))return
  const list=(data||[]).filter(t=>t.jour===j&&t.modele===model&&(domOk(t)||epCommun(t))&&epsVisible(t)&&!t.speciale)
  const open=list.filter(t=>epOuvert(t)&&!epsAttente(t))
  const rows=open.length?open:list.filter(t=>t.statut==='fait')
  if(!rows.length)return toast('Aucune fiche disponible pour le shift en cours.')
  if(rows.length===1)return fn(rows[0])
  mdOpen(`<div class="row"><h2>Shift du ${safe(fd(j))}</h2><button type="button" id="closeTask340" class="btn">Fermer</button></div><div id="tasks340" style="display:grid;gap:8px">${rows.map(t=>`<button class="btn" type="button">${safe([t.ref,t.cible||t.titre].filter(Boolean).join(' · '))}</button>`).join('')}</div>`)
  document.getElementById('closeTask340').onclick=mdClose
  document.querySelectorAll('#tasks340 button').forEach((btn,i)=>btn.onclick=async()=>{
   if(owner!==UID||!permitted()||VUE||j!==dstr(0))return
   mdClose()
   try{await fn(rows[i])}catch{toast('Fiche indisponible. Réessayez.')}
  })
 }
 function incident340(){
  // Créer le brouillon uniquement après saisie et confirmation de l’objet.
  const owner=UID
  mdOpen(`<div class="row"><h2>Rapport d’incident</h2><button type="button" id="cancelIR340" class="btn">Fermer</button></div>
   <label>Objet de l’incident<input id="subjectIR340" required maxlength="220" style="font-size:16px;width:100%"></label>
   <button type="button" class="btn p" style="margin-top:12px" id="saveIR340">Créer le brouillon et continuer</button>`)
  document.getElementById('cancelIR340').onclick=mdClose
  const input=document.getElementById('subjectIR340'),ok=document.getElementById('saveIR340')
  ok.onclick=async()=>{
   if(owner!==UID||!permitted()||VUE||!canIR340()||ok.disabled)return
   const objet=input.value.trim()
   if(!objet){input.focus();return toast('Précisez l’objet du rapport.')}
   ok.disabled=true
   try{await irCreate({objet})}catch{toast('Création impossible. Réessayez.')}finally{ok.disabled=false}
  }
 }
 const canIR340=()=>access('ir')&&[...EQOPS,'superviseur_principal','superviseur_nettoyage','superviseur_bagages'].includes(ME.role)
 form340('qrir','Rapport d’incident',canIR340,incident340)
 form340('qrsig','Signalement interne',()=>access('sig'),()=>ACT.signew({dataset:{c:'interne'}}))
 form340('qrtech','Intervention sur le matériel',()=>access('tech')&&ME.role==='responsable_technique',async()=>{
  const owner=UID
  const {data,error}=await sb.from('equipements').select('*').eq('actif',true).order('code')
  if(owner!==UID||!permitted()||VUE||ME.role!=='responsable_technique')return
  if(error)throw error
  if(!data?.length)return toast('Aucun matériel disponible.')
  EQ=data
  return ACT.eqint({dataset:{}})
 })
 form340('qrfau','Situation des fauteuils roulants',()=>access('fau')&&fauW(),()=>ACT.faugo({dataset:{j:dstr(0)}}))
 form340('qrpmr','Rapport PMR du shift',()=>access('rap')&&rapSvcs().includes('M')&&access('vols'),()=>jf340('Rapport PMR du shift','https://form.jotform.com/253028430321040'))
 form340('qrdispatch','Dispatching nettoyage',()=>shiftAccess340('N'),()=>jf340('Dispatching nettoyage','https://form.jotform.com/252713614895060'))
 form340('qrshiftm','Rapport de shift manutention',()=>access('shift')&&SHRR.includes(ME.role),()=>shmModal(dstr(0)))
 form340('qrshiftn','Rapport de shift nettoyage',()=>shiftAccess340('N'),()=>task340('n_rapport_shift',t=>jf340('Rapport de shift nettoyage',shrPrefill(shrCleanBase(t.jour),'N',t.jour))))
 for(const [sv,kind] of [['M','manutention'],['N','nettoyage']]){
  const key=sv.toLowerCase()
  form340('qrstaff'+key,'Situation du staff '+kind,()=>canStaff340(sv),()=>staff340(sv))
  form340('qrctl'+key,'Contrôle du matériel de '+kind,()=>shiftAccess340(sv),()=>task340(key+'_controle_materiel',t=>ctlOuvrir(t)))
 }
