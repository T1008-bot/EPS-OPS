/* Parcours des tâches de service. Les consultations seules et les tâches spéciales restent séparées. */
const epCommun=t=>t?.modele==="n_materiel"&&!t.assigne_uid&&!t.speciale&&["superviseur_bagages","superviseur_nettoyage","superviseur_principal"].includes(ME?.role);
const epNormal=t=>!!t&&!t.speciale&&!TEE(t)&&!VMT(t)&&t.modele!==AS_MODEL&&["M","N"].includes(tSv(t))&&!/^psm:|^cargo:|^vol_/.test(t.modele||"");
const epOuvert=t=>["a_faire","en_cours"].includes(t?.statut);
const epLabel=t=>epsAttente(t)?(t.attente_blocage?"Bloquée":"En attente"):DISTM(t)&&t.fiche_val?.sortie&&epOuvert(t)?"Réception en attente":TS[t.statut];
const epLien=t=>!epOuvert(t)?"Consulter":epsAttente(t)?(t.attente_blocage?"Voir le motif":"Voir la pause"):DISTM(t)&&t.fiche_val?.sortie?(t.fiche_val.sortie.dest_uid===UID?"Réception":"Consulter"):t.statut==="en_cours"?"Reprendre":"Ouvrir";
const epKey=(t,k)=>"eps.266."+UID+"."+t.id+"."+t.jour+"."+k;
function epGet(t,k){try{return JSON.parse(localStorage.getItem(epKey(t,k)))||null}catch{return null}}
function epSet(t,k,v){try{if(v==null)localStorage.removeItem(epKey(t,k));else localStorage.setItem(epKey(t,k),JSON.stringify(v));return true}catch{return false}}
function epDrop(t){for(const k of ["dist","ctrl","cr","zone","appel","intervention","rem","avant"])epSet(t,k,null)}
const epDetail=t=>ACT.tfiche({dataset:{i:t.id}});
const epAction=(t,n,msg=null,motif=null,hold=false)=>sb.rpc("eps_action_tache",{p_id:t.id,p_nature:n,p_message:msg,p_motif:motif,p_attente:hold,p_version:t.attente_le||null});
const epPending=new Set();
async function epOuvrir(id,resume=false){
 if(epPending.has(id))return;
 epPending.add(id);
 try{
  if(epSaving.has(id))await epSaving.get(id)();
  const {data:t,error}=await sb.from("taches").select("*").eq("id",id).single();
  if(error||!t||!epsVisible(t))return toast("Tâche indisponible");
  const before=TKX[id];TKX[id]=t;
  if(!epOuvert(t)){epDrop(t);return epDetail(t)}
  if(!epNormal(t)||VUE||(!domOk(t)&&!epCommun(t)))return epDetail(t);
  if(epsSoirT(t)&&!epsSoir(t.jour,17))return epDetail(t);
  if(epsAttente(t)){
   if(!resume||!before||before.attente_le!==t.attente_le)return epDetail(t);
   const {error:e}=await epAction(t,"reprise");
   if(e)throw e;
   t.attente_le=t.attente_par=t.attente_motif=null;t.attente_blocage=false;
  }
  const et=tEtape(t);
  if(et?.appel&&!et.liens&&(t.jour!==apJour()||!apTeams().includes(et.appel)||!apVis(et.appel)))return epDetail(t);
  const first=t.statut==="a_faire";
  if(first){
    const {error:e}=await epAction(t,"ouvrir");if(e)throw e;
    t.statut="en_cours";
  }
  const cache=TK.find(z=>z.id==id);if(cache)Object.assign(cache,t);
  if(first||resume)draw();
  if(DISTM(t))return await distOuvrir(t);
  if(CTLM.test(t.modele||""))return await ctlOuvrir(t);
  if(TINT(t))return await tInterv(id);
  if(TREM(t)||/^(fauteuils|bilan|besoin|da_)/.test(t.modele||""))return await epDetail(t);
  if(TMEN(t)&&!/^Démarré · /.test(t.commentaire||""))return await tMenage(id);
  if(et){
   if(et.appel&&!et.liens)return await apOpen(et.appel,"matin",t);
   await tEtapeOuvrir(t);
   if($("#md.on")&&$("#mf #no"))epTools(t);
   return;
  }
  if(t.modele==="n_gm_annexes"&&!t.lieu)return epDetail(t);
  return await tCloture(id);
 }catch(e){toast(e.message||"Ouverture impossible. Actualisez la tâche.")}
 finally{epPending.delete(id)}
}
const epSaving=new Map();
function epDraft(t,k,read,anchor){
 const save=()=>{if(!anchor?.isConnected||!$("#md.on"))return;try{
   const ok=epSet(t,k,read());const s=$("#epState");if(s)s.textContent=ok?"✓ Brouillon sur cet appareil":"Stockage indisponible";
 }catch{}};
 for(const event of ["input","change","click"])$("#md").addEventListener(event,ev=>{
  if(anchor.isConnected&&!ev.target.closest("#epTools,#no,#tcxx,#ctOk,#ctS,#tcok,#mnOk,#no2"))queueMicrotask(save)
 },{signal:epSignal(anchor)});
}
function epSignal(anchor){
 const c=new AbortController(),o=new MutationObserver(()=>{if(!anchor.isConnected){c.abort();o.disconnect()}});
 o.observe($("#mf"),{childList:true});return c.signal;
}
function epFields(t,k,ids){
 const old=epGet(t,k)||{};
 for(const id of ids){const e=$("#"+id);if(e&&old[id]!=null){if(e.type==="checkbox")e.checked=old[id];else e.value=old[id];if(id==="mnZ"||id==="mnS")e.onchange?.()}}
 epDraft(t,k,()=>Object.fromEntries(ids.map(id=>{const e=$("#"+id);return [id,e?.type==="checkbox"?e.checked:e?.value]})),$("#"+ids[0]))
}
function epTools(t,bar=null,flush=null){
 const f=$("#mf");
 if(!epNormal(t)||!epOuvert(t)||epsAttente(t)||VUE||f.querySelector("#epTools"))return;
 const group=document.createElement("div");group.id="epTools";group.className="ep266";
 group.innerHTML=`<div class="row" style="gap:5px;flex-wrap:wrap"><button type="button" id="epD" class="btn">Détails</button><button type="button" id="epAlert" class="btn epWarn">⚠ Signaler un problème</button></div><div id="epState" class="m" role="status"></div>`;
 if(bar)group.append(bar);
 const aps=f.querySelector(".aps");
 if(aps){group.style.position="static";aps.prepend(group)}else f.append(group);
 group.querySelector("#epD").onclick=async()=>{if(!flush||await flush())epDetail(t)};
 group.querySelector("#epAlert").onclick=()=>epIncident(t,flush);
 f.scrollTop=0;
}
function epIncident(t,flush){
 if(!t||!epOuvert(t)||epsAttente(t))return;
 const dlg=document.createElement("dialog");dlg.className="epDialog";dlg.setAttribute("aria-label","Signaler un problème");
 const opts=[["pause","Ⅱ","Mettre en attente","Interrompre et reprendre plus tard."],["blocage","!","Impossible de terminer","Signaler un blocage aux responsables."],["note","?","Continuer avec une remarque","Information, question ou clarification."]];
 const motifs=["Matériel indisponible","Accès à la zone impossible","Effectif insuffisant","Autre intervention prioritaire","Attente de consignes","Autre motif"];
 dlg.innerHTML=`<div class="row"><h2>Signaler un problème</h2><button type="button" class="btn" data-cancel aria-label="Fermer">✕</button></div><p class="m">${E(t.titre)}</p>
 ${opts.map(([k,s,l,h])=>`<button type="button" class="epOpt" data-choix="${k}"><span>${s}</span><div><b>${l}</b><small>${h}</small></div></button>`).join("")}
 <label id="epReasonBox">Motif<select id="epReason"><option value="">Choisir un motif…</option>${motifs.map(m=>`<option>${m}</option>`).join("")}</select></label>
 <label id="epTypeBox">Nature du message<select id="epNature"><option value="info">Information</option><option value="question">Question</option><option value="clarification">Clarification</option><option value="justification">Justification</option></select></label>
 <label>Compte rendu<textarea id="epMsg" maxlength="1200" rows="3" placeholder="Précisez le problème et la suite prévue."></textarea></label>
 <p id="epTarget"></p><p id="epErr" role="alert"></p>
 <div class="row"><button type="button" class="btn" data-cancel>Retour</button><button type="button" class="btn p" id="epOK"></button></div>`;
 document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.showModal();
 const get=id=>dlg.querySelector("#"+id),ok=get("epOK"),err=get("epErr");let choice="pause";
 const set=k=>{
  choice=k;const note=k==="note";
  dlg.querySelectorAll("[data-choix]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.choix===k?"true":"false"));
  get("epTypeBox").hidden=!note;get("epReasonBox").hidden=note;
  get("epTarget").textContent=note?"Le message restera dans l’historique. Vous pourrez poursuivre la saisie.":t.test?"Test sans notification.":"Les Opérations et les superviseurs "+(DISTM(t)?"Nettoyage et Manutention":tSv(t)==="M"?"Manutention":"Nettoyage")+" seront avertis. "+(k==="blocage"?"La tâche restera ouverte et marquée « Bloquée ».":"Le brouillon sera conservé.");
  ok.textContent=note?"Enregistrer":k==="blocage"?"Signaler le blocage":"Mettre en attente";ok.style.background=k==="blocage"?"#ac392c":"";err.textContent=""
 };
 dlg.querySelectorAll("[data-choix]").forEach(b=>b.onclick=()=>{if(!ok.disabled)set(b.dataset.choix)});
 dlg.querySelectorAll("[data-cancel]").forEach(b=>b.onclick=()=>{if(!ok.disabled)dlg.close()});
 get("epReason").onchange=get("epMsg").oninput=()=>{err.textContent=""};
 dlg.oncancel=e=>{if(ok.disabled)e.preventDefault()};set("pause");
 ok.onclick=async()=>{
  const note=choice==="note",reason=get("epReason").value,msg=get("epMsg").value.trim();
  if(!note&&!reason){err.textContent="Choisissez un motif.";get("epReason").focus();return}
  if(!msg){err.textContent="Précisez la situation.";get("epMsg").focus();return}
  ok.disabled=true;
  try{
   if(flush&&!await flush())throw Error("Le brouillon n’a pas pu être synchronisé. Vérifiez la connexion ou rouvrez la tâche.");
   const {error}=await epAction(t,note?get("epNature").value:choice==="blocage"?"blocage":"justification",msg,note?null:reason,!note);
   if(error)throw error;
   dlg.close();
   if(!note){mdClose();draw()}
   toast(note?"Message enregistré":choice==="blocage"?"Blocage signalé":"Tâche en attente")
  }catch(e){err.textContent=e.message||"Échec de l’enregistrement. Réessayez.";ok.disabled=false}
 };
}
function epsBtns(t,prim,B,plus){
 if(!epNormal(t)||!epOuvert(t)||VUE)return `<div style="margin-top:8px">${prim}</div><div class="sec2">${B("tnote","💬 Question / info")}<button type="button" class="btn" id="tPl">⋯ Plus</button></div>`;
 if(epsAttente(t))return `<div class="card epHold ${t.attente_blocage?"blocked":""}"><b>${epLabel(t)} · ${E(t.attente_motif)}</b><div>${E(t.attente_par)} · ${dmy(t.attente_le)} à ${hm(new Date(t.attente_le))}</div></div>${B("epsResume","Reprendre la tâche","p tbig")}`;
 if(epsSoirT(t)&&!epsSoir(t.jour,17))return '<div class="m">Ouverture à 17h00</div>';
 const action=t.statut==="a_faire"?B("epOpen","Ouvrir","p tbig"):prim;
 return `<div class="epact"><div>${action}</div></div><div class="epact">${B("epsWait","⚠ Signaler un problème","epwait")}</div>${plus?'<details><summary class="lk">Autres actions</summary><div style="display:grid;gap:6px">'+plus+'</div></details>':""}`
}
