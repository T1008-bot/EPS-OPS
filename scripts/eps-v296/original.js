// Le comparatif reste dans la même fiche. Retour conserve les saisies non validées.
function ebOriginal296(host,ctx) {
  const {id,ref,uid,canEdit,direct,read,save,done}=ctx;
  const home=host.querySelector(".ebHome"), view=host.querySelector(".ebView"), btn=home.querySelector(".ebSee");
  const connected=()=>host.isConnected && ctx.current() && uid===UID;
  const jump=()=>{host.scrollTop=0;view.querySelector("h2")?.focus({preventScroll:true});};
  let offset=0;
  const back=()=>{
    view.hidden=true;home.hidden=false;view.replaceChildren();
    host.scrollTop=offset;btn.focus({preventScroll:true});
  };
  const plural=n=>n+" article"+(n>1?"s":"");
  const unit=x=>E(x.unite || "");
  const value=x=>x?`<b>${E(String(x.quantite).replace(".",","))} ${unit(x)}</b>${x.observation?`<span>${E(x.observation)}</span>`:""}`:"Indisponible";
  const status=(s,msg)=>{s.textContent=msg;s.hidden=!msg;};
  const row=x=>`<div class="ebLine">
    <div class="ebName">${E(x.nom)}${x.attente?'<span>Proposition en attente</span>':""}</div>
    <div class="ebValues"><div>${value(x.initial)}</div><div>${value(x.actuel)}</div></div></div>`;
  function render(data) {
    const rows=data.lignes, changed=rows.filter(x=>x.modifie), rest=rows.filter(x=>!x.modifie), n=changed.length;
    const pending=rows.some(x=>x.attente);
    const reason=rows.some(x=>!x.initial)?"Original incomplet. La réinitialisation est indisponible."
      : !n?"Les valeurs enregistrées correspondent déjà à l’original."
      : !canEdit?"Consultation seule pour ce compte."
      : changed.some(x=>x.attente)?"Une modification sur un article à rétablir attend une décision."
      : changed.some(x=>x.service>0||!["demande","approuve"].includes(x.statut))?"Un article modifié a déjà été servi ou clôturé. Vérifiez le suivi de cet article."
      :"";
    view.innerHTML=`<div class="ebHead"><button type="button" class="btn ebBack">← Retour</button><small>${E(ref)}</small></div>
      <h2 tabindex="-1">Demande originale</h2>
      <div class="ebSummary">${n?plural(n)+" à rétablir sur "+rows.length:plural(rows.length)}</div>
      <div class="ebTable">
        <div class="ebLabels"><b>À l’envoi</b><b>Actuellement</b></div>
        ${changed.map(row).join("")}
        ${rest.length && n?`<details><summary>${rest.length===1?"Voir l’autre article":"Voir les autres articles ("+rest.length+")"}</summary>${rest.map(row).join("")}</details>`:rest.map(row).join("")}
      </div>
      ${pending?'<p class="ebNote">Les propositions en attente sont conservées.</p>':""}
      <div class="ebFoot">
        <div class="ebStatus" role="status" hidden></div>
        ${reason?`<p class="ebNote">${reason}</p>`:`<div class="ebFirst">
          <button type="button" class="btn p ebReset">Réinitialiser</button></div>
          <div class="ebConfirm" hidden>
          <strong>${direct?"Rétablir":"Proposer de rétablir"} ${plural(n)} ?</strong>
          <p>${direct?"Les quantités, unités et observations d’origine seront rétablies.":"Le responsable des opérations devra valider les modifications."} Le stock et l’historique restent intacts.</p>
          <div><button type="button" class="btn ebCancel">Annuler</button><button type="button" class="btn p ebYes">${direct?"Confirmer":"Soumettre"}</button></div></div>`}
      </div>`;
    const find=s=>view.querySelector(s), result=find(".ebStatus"), close=find(".ebBack");
    close.onclick=back;
    if(reason)return;
    const first=find(".ebFirst"), confirm=find(".ebConfirm"), reset=find(".ebReset"), cancel=find(".ebCancel"), yes=find(".ebYes");
    reset.onclick=()=>{
      first.hidden=true;confirm.hidden=false;cancel.focus({preventScroll:true});
      confirm.scrollIntoView({block:"nearest"});
    };
    cancel.onclick=()=>{first.hidden=false;confirm.hidden=true;reset.focus({preventScroll:true});};
    yes.onclick=async()=>{
      if(!connected()||yes.disabled||confirm.hidden)return;
      yes.disabled=close.disabled=cancel.disabled=true;
      yes.textContent="En cours…";
      let ack;
      try{
        ack=await save(id,data.version);
        if(!ack?.nombre)throw Error();
      }catch(e){
        if(!connected())return;
        close.disabled=false;confirm.hidden=true;
        status(result,e?.code==="P0001"?e.message:"Résultat non confirmé. Revenez à la demande et vérifiez son état.");
        return;
      }
      if(!connected())return;
      confirm.hidden=true;
      const msg=ack.proposition?"Réinitialisation soumise à validation.":("Demande réinitialisée. "+plural(ack.nombre)+(ack.nombre>1?" rétablis.":" rétabli."));
      status(result,msg);
      try{await done(msg);}catch{}
      if(connected()){close.disabled=false;status(result,msg+" Rouvrez la demande pour l’actualiser.");}
    };
  }
  btn.onclick=async()=>{
    if(!connected()||btn.disabled)return;
    offset=host.scrollTop;btn.disabled=true;btn.textContent="Chargement…";
    const error=home.querySelector(".ebError");status(error,"");
    try{
      const data=await read(id);
      if(!connected())return;
      if(!data?.lignes?.length)throw Error();
      render(data);
      home.hidden=true;view.hidden=false;jump();
    }catch{if(connected())status(error,"Original indisponible. Vérifiez la connexion et réessayez.");}
    finally{btn.disabled=false;btn.textContent="Voir l’original";}
  };
}

function ebMount296(rows,k){
  const root=$("#mf"), home=root.querySelector(".ebHome"), first=rows[0], uid=UID;
  ebOriginal296(root,{
    id:String(first.id),ref:first.groupe||"EB-"+first.id,uid,
    current:()=>home.isConnected && !!$("#md.on") && BOPEN===k,
    canEdit:!VUE && (UID===SUPPR_UID || ME.role==="superviseur_principal" || rows.every(b=>b.demandeur===UID)),
    direct:UID===SUPPR_UID,
    async read(id){
      const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),12000);
      try{
        const {data,error}=await sb.rpc("eps_besoin_original",{p_id:id}).abortSignal(ac.signal);
        if(error)throw error;
        return data;
      }finally{clearTimeout(timer);}
    },
    async save(id,version){
      if(VUE||uid!==UID)throw Error();
      const {data,error}=await sb.rpc("eps_besoin_reinitialiser",{p_id:id,p_version:version});
      if(error)throw error;
      return data;
    },
    async done(msg){
      toast(msg);
      if(NAV==="magb"||NAV==="mag")draw(1).catch(()=>{});
      await besoinOuvrir(k);
    }
  });
}
