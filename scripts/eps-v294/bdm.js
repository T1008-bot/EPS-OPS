/* Lecture d'une BDM et partage volontaire. Aucun destinataire ou téléphone du plaignant. */
function bdmWhen(t,ref) {
 if(!t)return "Non précisée";
 const d=new Date(t); if(!Number.isFinite(+d))return "Non précisée";
 const iso=d.toISOString();
 return (ref&&new Date(ref).toISOString().slice(0,10)===iso.slice(0,10)?"":iso.slice(0,10).split("-").reverse().slice(0,2).join("/")+" · ")+iso.slice(11,16);
}
function bdmSummary(row) {
 const x=row.smartfm,t=x.registered||row.recu_le,person=x.requester||{};
 const start=bdmWhen(t),by=bdmWhen(x.due,t),internal=bdmWhen(x.internal,t);
 const sla=[x.responseMin?x.responseMin+" min":"",x.respond?bdmWhen(x.respond,t):""].filter(Boolean).join(" · ")||"Non précisé";
 const finish=x.finishMin||x.slaMin;
 const label=x.priority==="P3"?"P3 · Moyenne":x.priority||"Non indiquée";
 const group=x.service==="manutention"?"Manutention bagages":"Nettoyage";
 const who=person.origin==="eps"?"Demande EPS":person.origin==="external"?"Demande externe":"Origine à vérifier";
 const removePrivate=value=>{
   let out=String(value||"").replace(/[\w.+-]+@[\w.-]+\.\w+/g,"[courriel]").replace(/(?:\+?\d[() .-]?){8,}/g,"[téléphone]");
   for(const name of [person.name,person.alias,x.registeredBy].filter(Boolean)){
     const escaped=name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
     out=out.replace(new RegExp("(?<![\\p{L}\\p{N}])"+escaped+"(?![\\p{L}\\p{N}])","giu"),"[nom]");
   }
   return out;
 };
 const lines=["*URGENT · "+x.ref+"*",group+" · "+who,""];
 if(x.zone)lines.push("*"+removePrivate(x.zone)+"*");
 lines.push(removePrivate(x.place||"Lieu à préciser"),removePrivate(x.fr||"Original à traduire · "+x.desc),"",
   (x.registered?"Ouverture · ":"Réception · ")+start.replace(" · "," à ")+" GMT",
   "Priorité SmartFM · "+(x.priority==="P3"?"P3 (moyenne)":label));
 if(!x.respond&&!x.responseMin&&!x.due&&!finish)lines.push("SLA et fin demandée non précisés");
 else lines.push("SLA de prise en charge · "+sla+(x.respond?" GMT":""),"Fin demandée · "+by+(x.due?" GMT":"")+(finish?" ("+finish+" min)":""));
 if(x.internal&&!x.due)lines.push("Objectif interne EPS · "+internal+" GMT");
 lines.push("","Merci de confirmer la prise en charge, puis la fin de l’intervention.");
 return {text:lines.join("\n"),label,group,start,by,sla,internal,finish};
}
function bdmCard(row) {
 const x=row.smartfm,r=x.requester||{}, {text,label,group,start,by,sla,internal,finish}=bdmSummary(row);
 const inside=r.origin==="eps"&&r.name,outside=r.origin==="external";
 const subtitle=inside?[r.team,r.alias].filter(Boolean).join(" · "):outside?"Aucune correspondance EPS":"Identité à vérifier";
 const extra=[r.alias&&"Demandeur · "+r.alias,x.mode&&"Contact · "+x.mode,x.registeredBy&&"Enregistrement par "+x.registeredBy,
  x.nature,[x.contract&&"Contrat "+x.contract,x.contractName].filter(Boolean).join(" · ")].filter(Boolean);
 return `<div class="bm294">
 <div class="bmHead"><span>HELP DESK &nbsp;/&nbsp; ${E(group.toUpperCase())}</span><button class="bmX" type="button" aria-label="Fermer" data-a="bdmClose">×</button></div>
 <div class="bmLine"><strong>${E(x.ref)}</strong><b class="bmAlert">Urgent</b></div>
 <div class="bmDim">${x.registered?"Ouverture":"Réception"} · ${E(start)} GMT</div>
 <div class="bmWho"><span class="${inside?"bmIn":outside?"bmOut":"bmCheck"}">${inside?"Interne EPS":outside?"Externe":"À confirmer"}</span><div><b>${E(inside?r.name:r.alias||"Demandeur non renseigné")}</b><div class="bmDim">${E(subtitle)}</div></div></div>
 <section class="bmPlace"><div>${E(x.zone||x.place||"Lieu à confirmer")}</div>${x.zone&&x.place?`<small>${E(x.place)}</small>`:""}<p>${E(x.fr||x.desc)}</p>${x.fr?"":'<small>Texte original · traduction à vérifier avant partage</small>'}</section>
 <div class="bmLine"><span>Priorité SmartFM</span><b>${E(label)}</b></div>
 <div class="bmLine"><span>SLA de prise en charge</span><b>${E(sla)}</b></div>
 <div class="bmLine ${x.due?"bmGoal":""}"><span>Fin demandée</span><b>${E(by)}${finish?" · "+E(finish)+" min":""}</b></div>
 ${x.internal&&!x.due?`<div class="bmLine bmGoal"><span>Objectif interne EPS</span><b>${E(internal)} · 1 h</b></div>`:""}
 <details><summary>Message original et détails SmartFM</summary><p>${E(x.desc)}</p>${extra.map(a=>`<div>${E(a)}</div>`).join("")}</details>
 <div class="bmFoot"><button type="button" class="btn p" data-a="bdmTask" data-i="${E(row.tache_id)}">Ouvrir la tâche</button><a class="btn" data-bdm-share target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${encodeURIComponent(text)}">WhatsApp</a></div>
 <button type="button" class="bmCopy" data-a="bdmCopy">Copier le message</button></div>`;
}
async function bdmLookup(key,id) {
 if(!/^\d+$/.test(String(id))||!["id","signalement_id","tache_id"].includes(key))return null;
 const {data,error}=await sb.from("bdm_recus").select("id,smartfm,recu_le,tache_id,signalement_id").eq(key,id).not("smartfm","is",null).limit(1).maybeSingle();
 if(error)throw error;
 return data;
}
function bdmShow(row) {
 mdOpen(bdmCard(row));
 // Si un modèle de traduction est déjà installé dans le navigateur, tout reste sur l’appareil.
 if(!row.smartfm.fr&&globalThis.Translator){
   const panel=$("#mf .bm294");
   (async()=>{
     const params={sourceLanguage:"en",targetLanguage:"fr"};
     if(await Translator.availability(params)!=="available")return;
     const translator=await Translator.create(params);
     try{
       const fr=await translator.translate(row.smartfm.desc);
       if(fr&&fr.trim()&&panel?.isConnected)bdmShow({...row,smartfm:{...row.smartfm,fr:fr.trim()}});
     }finally{translator.destroy();}
   })().catch(()=>{});
 }
 $("#mf [data-a='bdmCopy']").onclick=async e=>{e.stopPropagation();try{await navigator.clipboard.writeText(bdmSummary(row).text);toast("Message copié");}catch{toast("Copie indisponible sur cet appareil");}};
}
Object.assign(ACT,{
 bdmClose(){mdClose()},
 async bdmTask(b){return ACT.tfiche({dataset:{i:b.dataset.i}})},
 async bdmView(b){const row=await bdmLookup("signalement_id",b.dataset.i);if(row)bdmShow(row);else toast("Fiche BDM indisponible");}
});
function bdmAdminTile(){
 if(!sm272Owner())return "";
 return '<div class="card"><h2>Relais BDM · SmartFM</h2><div class="m">Relève directe en lecture seule</div><button type="button" class="btn p" data-a="bdmAdmin">Gérer les trois boîtes</button></div>';
}
async function bdmAdminApi(body) {
 if(!sm272Owner())throw Error("Accès refusé.");
 const {data,error}=await sb.functions.invoke("eps-bdm-relay",{body});
 if(error||data?.error||!data)throw Error("Connexion non confirmée. Vérifiez les paramètres de la boîte puis réessayez.");
 return data;
}
ACT.bdmAdmin=async()=>{
 if(!sm272Owner())return;
 try{
 const state=await bdmAdminApi({action:"state"});
 if(!sm272Owner())return;
 mdOpen(`<div class="row"><h2>Relais BDM</h2><button type="button" data-a="bdmClose" class="btn">Fermer</button></div><div class="m">mail.eps.mr · IMAP 993 · TLS · Gmail reste indépendant. Seuls les nouveaux messages BDM de SmartFM sont traités après activation. Chaque nouveau ticket crée une tâche urgente et une notification pour l’équipe. Le partage sur WhatsApp reste manuel.</div>
 <details><summary>Voir un exemple avant activation</summary><div id="bdmSample" inert></div></details>
 ${state.boxes.map(b=>`<details class="card" data-bdmbox="${E(b.box)}"><summary><b>${E(b.box)}@eps.mr</b> · ${!b.enabled?"À connecter":b.code?"À vérifier":!b.last_ok?"En attente de relève":Date.now()-Date.parse(b.last_ok)>180000?"Relève à vérifier":"Connectée"}</summary>
 <div class="m">Dernière relève réussie · ${b.last_ok?E(bdmWhen(b.last_ok)):"Aucune"}</div>
 <div class="m">Dernière BDM · ${b.last_bdm?E(bdmWhen(b.last_bdm)):"Aucune"}</div>
 <label>Mot de passe IMAP<input autocomplete="new-password" type="password" maxlength="512"></label>
 <div class="row"><button class="btn" type="button" data-do="test">Tester</button><button class="btn p" type="button" data-do="activate" disabled>Activer</button>${b.enabled?'<button type="button" class="btn" data-do="disable">Désactiver</button>':""}</div><small role="status"></small></details>`).join("")}`);
 const demo={tache_id:0,smartfm:{ref:"NKC-BDM-0000",requester:{origin:"eps",name:"Agent de démonstration",team:"Équipe 1"},zone:"Couloir des arrivées",place:"Terminal passagers · Rez-de-chaussée",priority:"P3",registered:"2026-01-01T10:00Z",internal:"2026-01-01T11:00Z",fr:"Vider la poubelle qui déborde dans le couloir des arrivées.",desc:"Overflowing waste bin in the corridor at Arrival."}};
 const preview=$("#bdmSample");
 preview.innerHTML=bdmCard(demo);
 preview.querySelector("a").removeAttribute("href");
 for(const button of preview.querySelectorAll("button"))button.disabled=true;
 const modal=$("#md");
 const wipe=()=>{for(const e of modal.querySelectorAll("[data-bdmbox] input")){e.value="";e.closest("details").querySelector('[data-do="activate"]').disabled=true;}};
 const clear=()=>{if(document.hidden||!modal.classList.contains("on"))wipe();if(!preview.isConnected||!modal.classList.contains("on")){observer.disconnect();document.removeEventListener("visibilitychange",clear);}};
 const observer=new MutationObserver(clear);
 observer.observe(modal,{attributes:true,attributeFilter:["class"]});observer.observe($("#mf"),{childList:true});
 document.addEventListener("visibilitychange",clear);
 for(const box of document.querySelectorAll("[data-bdmbox]")){
  const item=state.boxes.find(b=>b.box===box.dataset.bdmbox);
  const pwd=box.querySelector("input"),status=box.querySelector("small"),activate=box.querySelector('[data-do="activate"]');
  pwd.oninput=()=>{activate.disabled=true;status.textContent="";};
  box.ontoggle=()=>{if(!box.open){pwd.value="";activate.disabled=true;}};
  for(const btn of box.querySelectorAll("[data-do]"))btn.onclick=async()=>{
   const action=btn.dataset.do;
   if(action==="disable"&&!confirm("Désactiver la relève de "+item.box+"@eps.mr ?"))return;
   if(action!=="disable"&&!pwd.value)return status.textContent="Saisissez le mot de passe dans EPS.";
   if(action==="activate"&&activate.disabled)return;
   const buttons=box.querySelectorAll("button,input");
   buttons.forEach(n=>n.disabled=true);status.textContent="Vérification…";
   let tested=false;
   try{
    const res=await bdmAdminApi({action,box:item.box,revision:item.revision,password:action==="disable"?undefined:pwd.value});
    if(!res.ok)throw Error("Connexion non confirmée.");
    if(action==="test"){tested=true;status.textContent="Test réussi. Vous pouvez activer cette boîte.";}
    else {pwd.value="";toast(action==="disable"?"Relève désactivée":"Relève activée");if(box.isConnected&&modal.classList.contains("on"))await ACT.bdmAdmin();}
   }catch(e){status.textContent=e.message;pwd.value="";}
   finally{buttons.forEach(n=>n.disabled=false);activate.disabled=!tested||!pwd.value;}
  };
 }
 }catch(e){toast(e.message);}
};
