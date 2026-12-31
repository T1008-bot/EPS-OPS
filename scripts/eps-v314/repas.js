// Distribution de l'équipe de manutention. La tâche, son créneau et les droits viennent du serveur.
const Repas314=(()=>{
 const is=t=>t?.modele==="m_petit_dejeuner"&&t.service==="manutention"&&!t.test;
 const icons={
  cup:'<path d="M3 9h14v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5ZM17 10h2a3 3 0 0 1 0 6h-2M6 6c2-2-2-2 0-4m4 4c2-2-2-2 0-4m4 4c2-2-2-2 0-4M2 22h17"/>',
  crescent:'<path d="M15 3a9.5 9.5 0 1 0 6 12A8.3 8.3 0 0 1 15 3Z"/><path d="m19 3 .8 2.2L22 6l-2.2.8L19 9l-.8-2.2L16 6l2.2-.8Z"/>',
  user:'<circle cx="9.5" cy="7.5" r="4"/><path d="M2 21v-2a6 6 0 0 1 6-6h3a6 6 0 0 1 3 .8m1 4.2 2.3 2.3L22 15.5"/>',
  bell:'<path d="M6 9a6 6 0 1 1 12 0c0 5 2.5 6 2.5 8h-17C3.5 15 6 14 6 9Zm4 11a2.3 2.3 0 0 0 4 0"/>',
  done:'<circle cx="12" cy="12" r="9.5"/><path d="m7.5 12 3 3.3 6-6.5"/>',
  check:'<path d="m5 12 4.8 5L20 6.8"/>'
 };
 const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[k]}</svg>`;
 const unit=k=>({Sucre:"kg","Café":"sachets",Croissants:"unités"})[k]||"paquets";
 const qty=(d,k)=>d.qte[k]==null?"":Number(d.qte[k]).toLocaleString("fr-FR",{useGrouping:false,minimumFractionDigits:k==="Sucre"?2:0,maximumFractionDigits:3});
 const html=d=>`<div class="meal-top"><div><strong>${E(d.cible)} · ${E(fd(d.jour))}</strong><small>${E(d.debut)} – ${E(d.fin)}</small></div>
 <button type="button" id="no" aria-label="Fermer">✕</button></div>
 <div class="meal-title"><h2>${E(d.titre)}</h2><span>${icon(d.ramadan?"crescent":"cup")}</span></div>`;
 const rpc=async(id,op,p={})=>{
   const {data,error}=await sb.rpc("eps_repas314",{p_id:Number(id),op,p});
   if(error||!data)throw Error(error?.message||"Fiche indisponible. Réessayez.");
   return data;
 };
 let sequence=0;
 function panel(d,body){
  mdOpen(`<section id="meal314">${html(d)}${body}</section>`);
  $("#mf").scrollTop=0;
  $("#no").onclick=mdClose;
 }
 function rec(d){
   const info=(k,v)=>`<div class="meal-kv"><span>${E(k)}</span><b>${E(v)}</b></div>`;
   const closed=d.statut==="fait";
   const fields=d.version?d.produits.map(k=>info(k,qty(d,k)?qty(d,k)+" "+unit(k):"—")).join("")+
    info("Heure de distribution",d.heure||"À confirmer")+
    info("Rupture signalée",d.ruptures.join(", ")||"Aucune")+
    info(closed?"Fait par":"Signalé par",d.auteur+" · "+d.poste)+
    info("Observations",d.remarque||"Aucune"):"";
   const alerts=d.alertes.map(z=>`<div>${E(z.article)} · ${E(z.nom)} · ${E(hm(new Date(z.le)))}</div>`).join("");
   panel(d,`<div class="meal-box">
    <b class="bd ${closed?"ok":"info"}">${closed?"Tâche clôturée":d.statut==="annule"?"Tâche annulée":d.statut==="a_faire"?"À faire":"En cours"}</b>
    ${fields||'<p class="m">Aucune fiche enregistrée pour cette distribution.</p>'}
    ${alerts?`<div class="meal-alert">${icon("bell")}<div><b>Alerte transmise aux opérations et au magasin</b>${alerts}</div></div>`:""}
    ${!closed&&!d.modifiable&&d.statut!=="annule"?'<p class="m">Seuls le superviseur ou le chef d’équipe de manutention en service pour ce shift peuvent compléter la fiche.</p>':""}
   </div><button class="btn p" type="button" id="mealBack">${d.modifiable&&!VUE?"Reprendre la distribution":"Fermer"}</button>`);
   $("#mealBack").onclick=d.modifiable&&!VUE?()=>open(d.id):mdClose;
 }
 function form(d,token,t){
   const sent=new Set(d.ruptures), shortages=new Set(sent);
   const label=k=>({Sucre:"Sucre distribué","Café":"Café distribué"})[k]||k;
   const inputs=d.produits.map((k,i)=>`<label>${E(label(k))}<div class="meal-unit"><input aria-label="${E(k)} en ${unit(k)}" data-q="${i}" type="text" maxlength="${k==="Sucre"?9:5}" inputmode="${k==="Sucre"?"decimal":"numeric"}" value="${qty(d,k)}" placeholder="${k==="Sucre"?"0,00":"0"}" required autocomplete="off"><span>${unit(k)}</span></div></label>`).join("");
   const choices=["Aucune",...d.produits].map((k,i)=>`<button type="button" class="meal-choice" data-p="${i-1}" ${sent.has(k)||(!i&&sent.size)?"disabled":""}>${icon("check")}${E(k)}</button>`).join("");
   panel(d,`<div class="meal-box meal-gap">
     <div class="meal-who">${icon("user")}<div><b>${E(d.acteur)} · ${E(d.fonction)}</b><small>En service · ${E(d.cible)}</small></div></div>
     <div class="meal-quant">${inputs}</div>
     <label class="meal-clock">Heure de distribution<input type="text" inputmode="numeric" maxlength="5" placeholder="hh:mm" id="mealTime" required value="${new Date().toISOString().slice(11,16)}"></label>
    </div>
    <div class="meal-box meal-gap">
     <div><b>Rupture de stock</b><div role="group" aria-label="Produits en rupture" class="meal-choices ${d.ramadan?"meal-many":""}">${choices}</div></div>
     <div id="mealAlert" aria-live="polite"></div>
     <label>Observations <span class="m">· Facultatives</span><textarea data-novx="1" id="mealNote" rows="2" maxlength="500" placeholder="Ajouter une précision…">${E(d.remarque||"")}</textarea></label>
    </div>
    <div id="mealActions"><div id="mealError" role="alert" hidden></div>
    <button type="button" id="mealFinish" class="btn p"></button>
    <button type="button" id="mealOnly" class="btn">Alerter sans clôturer</button></div>`);
   const root=$("#meal314"),current=()=>root.isConnected&&$("#md.on")&&token===sequence;
   const choicesEl=[...root.querySelectorAll("[data-p]")];
   const error=$("#mealError"),end=$("#mealFinish"),only=$("#mealOnly");
   const update=()=>{
    const added=[...shortages].filter(x=>!sent.has(x));
    choicesEl.forEach((b,i)=>b.setAttribute("aria-pressed",String(i?shortages.has(d.produits[i-1]):!shortages.size)));
    error.hidden=true;only.hidden=!added.length;
    end.innerHTML=icon("done")+(added.length?"Alerter et clôturer":"Clôturer la tâche");
    $("#mealAlert").innerHTML=shortages.size?`<div class="meal-alert">${icon("bell")}<div><b>${added.length?"Alerte automatique · "+E(added.join(", ")):"Rupture déjà signalée"}</b><br>Responsable des opérations et magasin (Abderahmane et Ndeye).</div></div>`:'<div class="m">Vous pouvez sélectionner plusieurs produits.</div>';
   };
   choicesEl.forEach((b,i)=>b.onclick=()=>{
    const k=d.produits[i-1];
    if(!i)shortages.clear();else if(shortages.has(k))shortages.delete(k);else shortages.add(k);
    update();
   });
   update();
   $("#mealTime").oninput=({target})=>{if(/^[0-9]{4}$/.test(target.value))target.value=target.value.slice(0,2)+":"+target.value.slice(2)};
   let busy=false;
   async function save(close){
    if(busy||!current()||VUE)return;
    const data={version:d.version,ramadan:d.ramadan,ruptures:[...shortages],qte:{},heure:$("#mealTime").value,remarque:$("#mealNote").value.trim()};
    const fail=(m,field)=>{error.hidden=false;error.textContent=m;if(field)field.focus();else error.scrollIntoView({block:"nearest"})};
    let total=0;
    for(const [i,k] of d.produits.entries()){
      const input=root.querySelector('[data-q="'+i+'"]'),v=input.value.trim().replace(",",".");
      if(!close&&!v)continue;
      if(!(k==="Sucre"?/^\d{1,5}(\.\d{1,3})?$/:/^\d{1,5}$/).test(v))return fail(k+" · Indiquez la quantité en "+unit(k)+" (0 si non distribué).",input);
      total+=Number(v);data.qte[k]=v;
    }
    if(close&&total===0)return fail("Aucune distribution. Signalez la rupture sans clôturer.");
    if(close&&!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(data.heure))return fail("Indiquez l’heure de distribution.",$("#mealTime"));
    busy=true;
    const controls=[...root.querySelectorAll("input,textarea,button:not(:disabled)")];controls.forEach(c=>c.disabled=true);
    try{
      const result=await rpc(d.id,close?"cloturer":"alerter",data);
      if(!current())return;
      for(const cache of [t,TKX[d.id],TK.find(x=>x.id==d.id)])if(cache)cache.statut=result.statut;
      if(t)epDrop(t);rec(result);
      
      draw();
    }catch(e){if(current())fail(e.message||"Enregistrement impossible. Réessayez.")}
    finally{busy=false;controls.forEach(c=>c.disabled=false)}
   }
   end.onclick=()=>save(true);only.onclick=()=>save(false);
   if(t){
     epTools(t);
     const tools=$("#epTools");
     if(tools){
       const details=document.createElement("details");
       details.className="meal-more";details.innerHTML='<summary>Autres actions</summary>';
       tools.replaceWith(details);details.append(tools);
     }
   }
 }
 async function open(id,readOnly=false,t=null){
   const token=++sequence,uid=UID;
   const key="m314-"+token;
   mdOpen(`<div id="${key}" role="status">Ouverture de la fiche…</div><button id="no" type="button" class="btn">Fermer</button>`);
   $("#no").onclick=mdClose;
   const ok=()=>uid===UID&&token===sequence&&$("#md.on")&&$("#"+key);
   try{
    const d=await rpc(id,readOnly||VUE?"lire":"ouvrir");
    if(!ok())return;
    const task=t||TKX[id]||TK.find(x=>x.id==id);
    if(task)task.statut=d.statut;
    if(readOnly||!d.modifiable||VUE)return rec(d);
    form(d,token,task);
   }catch(e){if(ok()){mdClose();toast(e.message||"Fiche indisponible.")}}
 }
 return {is,open};
})();
