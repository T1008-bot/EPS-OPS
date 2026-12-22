const IV281=(()=>{
 const cols="id,ref,service,jour,debut,fin,zone,lieu,nature,operateur,cible,machine,resultat,valide_le,anglais,archive_etat"
 const names=["Désinfection","Camion balayeur","Autolaveuse"]
 const enabled=()=>!ME0&&!!sxHost("bal")
// Traduction sur cet appareil. Aucune observation envoyée au fournisseur du modèle.
 let worker,release,chain=Promise.resolve(),jobs=new Set(),lastCheck=0
 async function call(body,actor){
  const {data:{session}}=await sb.auth.getSession()
  if(!session||session.user.id!==actor||UID!==actor||!enabled())throw Error('Session expirée')
  const response=await fetch('https://gkvavxjwcdyicvqgqzut.supabase.co/functions/v1/eps-interventions',{method:'POST',headers:{Authorization:'Bearer '+session.access_token,'Content-Type':'application/json',apikey:sb.supabaseKey},body:JSON.stringify(body)})
  if(response.ok&&response.headers.get('content-type')?.includes('application/pdf'))return response.arrayBuffer()
  const out=await response.json().catch(()=>({}))
  if(!response.ok||out.erreur)throw Error(out.erreur||'Session ou connexion indisponible. Le brouillon est conservé.')
  return out
 }
 function tidy(){if(worker)worker.terminate();worker=null;clearTimeout(release)}
 function translate(words,k){
  if(!words.length)return Promise.resolve([])
  return new Promise((resolve,reject)=>{
   clearTimeout(release)
   worker??=new Worker('/eps-traduction-281.js')
   const fail=()=>{tidy();reject(Error('Traduction en attente'))}
   release=setTimeout(fail,240000)
   worker.onerror=fail
   worker.onmessage=({data})=>{
    clearTimeout(release)
    if(!data?.fields)return fail()
    release=setTimeout(tidy,60000);resolve(data.fields)
   }
   worker.postMessage({words,k})
  })
 }
 function queue(id,k){
  if(jobs.has(id))return chain
  const actor=UID
  jobs.add(id)
  chain=chain.then(async()=>{
   const task=await call({id,action:'textes'},actor)
   if(task.done)return
   const fields=await translate(task.words,task.service??k)
   await call({id,action:'anglais',fields},actor)
  }).catch(()=>{if(actor===UID)toast("Version anglaise en attente. Réessayez depuis le rapport.")}).finally(()=>jobs.delete(id))
  return chain
 }
 async function resume(){
  if(!enabled()||Date.now()-lastCheck<60000)return
  lastCheck=Date.now()
  try{const {ids}=await call({action:'reprise'},UID);ids.forEach(id=>queue(id))}catch{}
 }


 async function pages(table,fields,filter=q=>q){
  const rows=[]
  for(let i=0;;i+=500){
   const {data,error}=await filter(sb.from(table).select(fields)).order("jour",{ascending:false}).order("debut",{ascending:false}).order(table==="eps_passages"?"submission_id":"id").range(i,i+499)
   if(error)throw error;rows.push(...data);if(data.length<500)return rows
  }
 }
 const tiles=()=>enabled()?[["🛡️","Désinfection","interventions et statistiques",0],["🫧","Autolaveuse","utilisation et rapports",2],["📋","Rapports","historique et PDF",-1]].map(([ic,l,st,k])=>`<button class="mtile" data-a="iv281" data-k="${k}"><span class="mti">${ic}</span><b>${l}</b><span class="m">${st}</span></button>`).join(""):""
 async function summary(k){
  if(!enabled())return ""
  if(k===0)resume();const now=today(),before=(d,n)=>ymd(Date.parse(d)-n*864e5),week=lundi(now),w1=before(week,7),w2=before(week,14),m0=now.slice(0,8)+"01",m1=before(m0,1).slice(0,8)+"01"
  const rows=await pages("eps_interventions","id,jour,debut,fin,zone,operateur",q=>q.eq("service",k)),last=rows[0]
  const cap=d=>new Date(d+"T00:00Z").toLocaleString("fr-FR",{month:"long",timeZone:"UTC"}).replace(/^./,c=>c.toUpperCase())
  const box=(title,from,to,n,hint)=>`<button class="btn" data-a="iv281" data-k="${k}" data-period="${n}" style="background:var(--pl);display:grid;justify-items:start;text-align:left;gap:1px;padding:8px;border:none;min-width:0"><span class="m" style="font-size:11.5px;font-weight:700">${title}</span><b style="font-size:24px;line-height:1.1">${rows.filter(x=>x.jour>=from&&x.jour<to).length}</b><span class="m" style="font-size:11px">${hint||fd(from).slice(0,5)+" → "+fd(before(to,1)).slice(0,5)}</span></button>`
  return `<section class="card" style="border-left:4px solid var(--n)"><button class="btn" data-a="iv281" data-k="${k}" style="background:transparent;border:0;padding:0 0 9px;display:flex;width:100%;justify-content:space-between;font-size:16px"><b>${k===0?"🛡️":"🫧"} ${names[k]}</b> ›</button><div style="display:grid;grid-template-columns:1fr 1fr;gap:7px">${box("Semaine dernière",w1,week,2)}${box("Semaine d’avant",w2,w1,3)}${box(cap(m0),m0,before(now,-1),0,"mois en cours")}${box(cap(m1),m1,m0,4,"mois passé")}</div><p class="m" style="overflow-wrap:anywhere">${last?'<b>Dernière intervention</b> · '+fd(last.jour)+' · '+E(last.debut)+'–'+E(last.fin)+' · '+E(last.zone)+' · '+E(last.operateur):"Aucune intervention enregistrée"}</p>${add(k)}</section>`
 }
 function add(k){return enabled()?`<button class="btn p" style="width:100%" data-a="iv281" data-k="${k}" data-edit="1">＋ Nouveau rapport</button>`:""}
 async function archive(since){
  if(!enabled())return []
  const rows=await pages("eps_interventions",cols,q=>q.gte("jour",since.slice(0,10)))
  return rows.map(x=>({k:"int",t:names[x.service]+" · "+x.zone,d:x.jour+"T"+x.debut+":00Z",x:x.operateur+" · "+x.ref+(x.anglais==="pret"?" · FR / EN":""),a:'data-a="iv281" data-id="'+x.id+'"',b:"Consulter"}))
 }
 function open(k,id,edit=false,period=0){
  if(!enabled())return toast("Accès indisponible dans cette vue.")
  if(document.getElementById('epsInterventions'))return
  const actor=UID,frame=document.createElement("iframe"),lock=document.body.style.overflow
  frame.id='epsInterventions';frame.title='Rapports d’intervention';frame.allow="camera 'self'; geolocation 'self'"
  frame.style.cssText="position:fixed;inset:0;border:0;width:100%;height:100%;height:100dvh;background:var(--bg,#eef3fb);z-index:2147483645"
  const close=()=>{if(!frame.isConnected)return;frame.remove();document.body.style.overflow=lock;if(["tachx","bal","rap"].includes(NAV))draw()}
  const protect=()=>{if(!frame.isConnected||actor!==UID||!enabled())throw Error("Session modifiée. Rouvrez le rapport.")}
  frame.onload=async()=>{
   try{
    protect()
    await frame.contentWindow.initEPS({actor,k,id,edit,period,nom:ME.nom,close,
     plan(){close();navGo('bal').then(()=>{BALT='plan';draw()})},jf(sid){if(/^\d+$/.test(sid)){close();rpdf(sid)}},
     async load(){protect();resume();const [rows,jf]=await Promise.all([pages('eps_interventions',cols),pages('eps_passages','submission_id,jour,debut,fin,zone,conducteur,type',q=>q.eq('retire',false).not('submission_id','like','eps-%'))]);protect();return {rows,jf:jf.map(x=>({...x,zone:bz(x.zone),type:bty(x.type)}))}},
     async directory(){
      protect()
      async function all(table,fields,key){
       const all=[]
       for(let i=0;;i+=500){
        const {data,error}=await sb.from(table).select(fields).eq("actif",true).order("nom").order(key).range(i,i+499)
        if(error)throw error
        all.push(...data);if(data.length<500)return all
       }
      }
      const [staff,articles]=await Promise.all([all("agents","matricule,nom,fonction,masque_listes","matricule"),all("articles","id,nom,categorie,unite,choix_stock","id")])
      protect()
      return {staff:staff.filter(a=>!a.masque_listes&&a.nom),articles}
     },
     async lookup(id){protect();const {data,error}=await sb.from('eps_interventions').select(cols).eq('id',id).single();if(error)throw error;return data},
     queue,
     async call(body){
      protect();const out=await call(body,actor)
      if(out instanceof ArrayBuffer)return new frame.contentWindow.Blob([out],{type:'application/pdf'})
      if(body.action==='valider'&&out.row?.anglais==='attente')queue(out.row.id,out.row.service)
      return out
     }})
   }catch{close();toast("Impossible d’ouvrir les interventions. Rechargez la page.")}
  }
  frame.src="/interventions-281.html?v=283";document.body.style.overflow="hidden";document.body.appendChild(frame)
 }
 ACT.iv281=b=>open(Number(b.dataset.k||0),b.dataset.id,b.dataset.edit==='1',Number(b.dataset.period||0))
 return {summary,tiles,add,archive,open,enabled,resume}
})()
