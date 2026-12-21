function deEmetteur274(){
  return !VUE && ["direction","superviseur_principal","superviseur_nettoyage","superviseur_bagages"].includes(ME.role);
}
function deAcces274(){
  return VUE||!UID?"":'<button type="button" class="btn boite274" data-a="mesDE">Mes demandes d’explication <span aria-hidden="true">›</span></button>';
}
async function deRPC274(nom,args){
  if(VUE||!UID)throw Error("Ouvrez votre propre compte.");
  const uid=UID;
  const {data,error}=await sb.rpc("de_app_"+nom,args);
  if(uid!==UID||VUE)throw Error("Compte modifié. Rouvrez la demande.");
  if(error)throw Error(error.code==="42501"?"Accès refusé à cette demande.":error.message);
  return data;
}
async function deChoix274(a){
  const sel=$("#dedk"),info=$("#de274info"),option=sel?.querySelector('option[value="app"]');
  if(!option||!info)return;
  const request=sel.check274={};
  if(sel.value==="app")sel.value="";
  option.disabled=true;
  sel.onchange();
  info.className="m";
  info.textContent=a?"Vérification du compte…":"Choisissez l’agent pour vérifier son accès.";
  if(!a)return;
  try{
    const dest=await deRPC274("compte",{p_mat:String(a.matricule)});
    if(!sel.isConnected||sel.check274!==request||DESEL!==a)return;
    option.disabled=!dest;
    if(dest)Object.assign(request,{dest,mat:String(a.matricule),uid:UID,nonce:crypto.randomUUID()});
    info.className=dest?"note274 vert":"m";
    info.textContent=dest?"✓ Compte actif et déjà utilisé · lié au matricule "+a.matricule:
      "Remise directe indisponible. Il faut un compte personnel actif, déjà utilisé et lié à ce matricule.";
  }catch(e){
    if(sel.check274===request)info.textContent="Compte non vérifié. Sélectionnez à nouveau l’agent pour réessayer.";
  }
}
async function deEnvoyer274(pre,objet,faits){
  const sel=$("#dedk"), c=sel.check274, b=$("#deok"), a=DESEL;
  if(b.disabled)return;
  if(!deEmetteur274()||!c?.dest||c.uid!==UID||c.mat!==String(a.matricule))return toast("Vérifiez le compte destinataire.");
  if($("#detst")?.checked)return toast("Une demande de test ne peut pas être envoyée à un employé.");
  const cv=$("#decv").value,jour=$("#dedf").value;
  if(!jour||jour>today())return toast("Vérifiez la date des faits.");
  if(!confirm("Envoyer cette demande signée sur le compte de "+a.nom+" (matricule "+c.mat+") ?"))return;
  const args={p_dest:c.dest,p_action:c.nonce,p_mat:c.mat,p_civilite:cv,p_date:jour,p_objet:objet,
    p_faits:faits,p_qualif:DEQ(cv),p_affect:deAff()};
  const controls=[...$("#mf").querySelectorAll("input,textarea,button,select")].filter(el=>!el.disabled);
  controls.forEach(el=>el.disabled=true);
  b.textContent="Envoi…";
  let d;
  try{
    const sig=await maSig();
    if(!sig)throw Error("Votre signature est indisponible.");
    if(!sel.isConnected||sel.check274!==c||c.uid!==UID||a!==DESEL||!deEmetteur274())throw Error("Sélection modifiée.");
    d=await deRPC274("envoyer",{...args,p_signature:sig});
  }catch(e){
    controls.forEach(el=>el.disabled=false);
    b.textContent="Établir et envoyer";
    return toast(e.message||"Envoi non confirmé. Réessayez.");
  }
  if(sel.isConnected)mdClose();
  toast("Demande envoyée · "+d.ref);
  try{await pre?.done?.(d.id)}catch(e){toast("Demande envoyée. Vérifiez le suivi de la tâche initiale.")}
  await draw();
}
function deEntete274(title){
  return `<div class="row"><h2>${title}</h2><button type="button" class="btn" data-a="deFermer274" aria-label="Fermer">✕</button></div>`;
}
function deFenetre274(html){
  mdOpen('<div class="de274">'+html+'</div>');
  $("#mf").scrollTop=0;
}
async function deBoite274(){
  try{
    const liste=await deRPC274("boite",{p_id:null});
    deFenetre274(deEntete274("Mes demandes d’explication")+(liste.length?liste.map(d=>`<button type="button" class="card item274" data-a="deLire274" data-i="${d.id}"><span class="bd ${d.signature?'ok':'warn'}">${d.signature?'Réponse signée':d.lecture?'Réponse attendue':'Nouvelle demande'}</span><b>${E(d.objet)}</b><small>${E(d.ref)} · ${E(dt(d.envoi))}</small></button>`).join(""):'<div class="card m">Aucune demande reçue dans l’application.</div>'));
  }catch(e){toast(e.message)}
}
async function deLire274(id){
  try{
    const d=await deRPC274("boite",{p_id:id});
    deFenetre274(`<div class="row"><button type="button" class="btn" data-a="mesDE">← Mes demandes</button>
    <span class="bd ${d.signature?"ok":"warn"}">${d.signature?"Réponse signée":"Réponse attendue"}</span></div>
    ${deEntete274("Demande d’explication")}
    <div class="card"><small>${E(d.ref)} · ${E(dt(d.envoi))}</small>
    <h3>${E(d.objet)}</h3><small>${E(d.auteur)} · ${E(d.fonction||"")}</small>
    <div class="m">${E(fd(d.date_faits))} · ${E(d.affectation)}</div>
    <p class="texte274">${E(d.faits)}</p><p>${E(d.qualification)}</p>
    <p class="m">${E(DEFIN)} ${E(DEREFUS)}</p>
    ${d.signature?"":'<label class="lu274"><input type="checkbox" id="lu274"> J’ai pris connaissance de la demande.</label>'}</div>
    ${d.signature?`<div class="card"><b>Ma réponse</b><p class="texte274">${E(d.reponse)}</p><div class="note274 vert">Réponse signée et envoyée le ${E(dt(d.signature))}</div></div>`:
    `<div class="card"><label for="rep274">Ma réponse</label><textarea id="rep274" data-novx="1" rows="5" maxlength="8000" placeholder="Saisissez ou dictez votre réponse au clavier"></textarea>
      <div class="row"><label for="sig274">Ma signature</label><button type="button" class="btn" id="clear274">Effacer</button></div>
      <canvas id="sig274" data-noext="1" aria-label="Signer au doigt"></canvas>
      <div id="err274" role="alert"></div>
      <button type="button" class="btn p" id="send274">Envoyer ma réponse</button></div>`}`);
    if(d.signature)return;
    const s=sigPad($("#sig274")),btn=$("#send274"),err=$("#err274"),rep=$("#rep274"),lu=$("#lu274"),uid=UID;
    const clearError=()=>{err.textContent=""};
    $("#sig274").addEventListener("pointerdown",clearError);
    rep.oninput=lu.onchange=clearError;
    $("#clear274").onclick=()=>s.clear();
    btn.onclick=async()=>{
      if(btn.disabled||UID!==uid||VUE)return;
      err.textContent=!lu.checked?"Confirmez la prise de connaissance.":!rep.value.trim()?"Renseignez votre réponse.":!s.used()?"Signez votre réponse.":"";
      if(err.textContent||!confirm("Envoyer votre réponse signée ? Elle ne pourra plus être modifiée."))return;
      btn.disabled=true;
      btn.textContent="Envoi…";
      const panel=btn.closest(".de274");
      panel.inert=true;
      try{
        await deRPC274("repondre",{p_id:id,p_lu:true,p_reponse:rep.value.trim(),p_signature:s.png()});
        if(btn.isConnected){
          panel.inert=false;
          btn.textContent="Réponse envoyée";
          await deLire274(id);
        }
      }catch(e){panel.inert=false;btn.disabled=false;btn.textContent="Envoyer ma réponse";err.textContent=e.message}
    };
  }catch(e){toast(e.message)}
}
async function deSuivi274(id){
  if(!UID||VUE)return;
  try{
    const uid=UID,d=await deLoad(id);
    if(!d.remise_app_le||uid!==UID||VUE)return;
    const stages=[["Envoyée dans l’application",d.remise_app_le],["Consultée par l’agent",d.lecture_app_le],["Réponse signée",d.signe_le]];
    deFenetre274(deEntete274("Suivi de la demande")+`<small>${E(d.ref)}</small>
    <div class="card"><b>${E(d.agents?.nom||d.matricule)}</b><h3>${E(d.objet)}</h3>
    ${stages.map(([t,date])=>`<div class="row"><span>${date?'✓':'○'} ${t}</span><small>${date?E(dt(date)):"En attente"}</small></div>`).join("")}</div>
    ${d.signe_le?`<div class="card"><b>Réponse de l’agent</b><p class="texte274">${E(d.reponse)}</p>
    <div class="note274 vert">Réponse jointe à la demande</div></div>`:""}
    <button type="button" class="btn" data-a="deprev" data-i="${id}">Consulter le document</button>
    ${d.signe_le&&!d.avis_mesure&&(d.etabli_par===UID||DE_AV.includes(ME.role))?`<button type="button" class="btn p" data-a="deavis" data-i="${id}">Avis et suite</button>`:""}`);
  }catch(e){toast("Dossier indisponible ou accès refusé.")}
}
async function deDocument274(d,partager){
  try{
    if(VUE)return;
    const uid=UID,blob=await dePDF(d.id);
    if(!blob||VUE||uid!==UID)return;
    const file=new File([blob],deFichier(d),{type:"application/pdf"});
    if(partager&&navigator.canShare?.({files:[file]})){
      try{return await navigator.share({files:[file]})}catch(e){if(e.name==="AbortError")return}
    }
    const link=document.createElement("a");
    link.href=URL.createObjectURL(file);link.download=file.name;document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  }catch(e){toast("PDF indisponible. "+e.message)}
}
Object.assign(ACT,{mesDE:deBoite274,deFermer274:mdClose,
  deLire274:b=>deLire274(+b.dataset.i),deSuivi274:b=>deSuivi274(+b.dataset.i)});
