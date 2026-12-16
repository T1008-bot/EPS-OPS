async function distOuvrir(t){
 const id=t.id,uid=UID,key=epKey(t,"dist");
 if(epSaving.has(id))await epSaving.get(id)();
 const {data:d,error}=await sb.rpc("eps_distribution",{p_id:id});
 if(uid!==UID)return;
 if(error||!d)return toast(error?.message||"Distribution indisponible.");
 if(d.attente)return epDetail(t);
 t.fiche_val=d.fiche;t.statut=d.statut;TKX[id]=t;
 const SO=d.fiche?.sortie,RC=d.fiche?.reception,lu=!!SO||!epOuvert(t),moiDest=SO&&!RC&&SO.uid!==UID&&(!SO.dest_uid||SO.dest_uid===UID);
 const cat=(d.catalogue||[]).filter(a=>!/^Sacs? poubelle/i.test(a.nom)||String(a.id)==="22");
 const article=a=>cat.find(x=>x.id==(a==="sac"?22:a))||{nom:a==="sac"?"Sac poubelle":"Article indisponible",unite:"Unité"};
 const names=l=>l.l||article(l.a).nom, units=l=>UNO(article(l.a).unite), measure=l=>units(l).find(x=>x[0]===l.u)||units(l)[0];
 let rev=d.version,stash=epGet(t,"dist"),local=stash?.v===rev&&stash?.draft,initial=lu?d.fiche:(local||d.contenu||d.fiche||{});
 let L=(Array.isArray(initial?.lignes)?initial.lignes:DISTH).filter(l=>l&&typeof l==="object").map(l=>({a:l.a,l:typeof l.l==="string"?l.l:"",q:Math.max(0,Number(l.q)||0),u:l.u}));
 let dest=[];
 if(!lu){
   const {data:r,error:er}=await sb.rpc("destinataires_taches");
   if(er)return toast(er.message);
   dest=(r||[]).filter(x=>x.id!==UID&&/^(chef|superviseur)/.test(x.role||""));
 }
 if(uid!==UID)return;
 const when=v=>dmy(v)+" à "+hm(new Date(v));
 const recap=SO?`<div class="card"><div>Sortie · <b>${E(SO.nom||"")}</b> · ${when(SO.le)}</div><div>Réception · ${RC?`<b>${E(RC.nom)}</b> · ${when(RC.le)}${RC.ecart?'<div class="bd warn">Écart · '+E(RC.ecart)+'</div>':' · Conforme'}`:`En attente de <b>${E(SO.dest_nom||"confirmation")}</b>`}</div></div>`:"";
 const receipt=moiDest?' <div class="epPair"><button class="btn" type="button" id="dsE">Reçu avec écart</button><button class="btn p" type="button" id="dsR">Confirmer la réception</button></div>':"";
 mdOpen(`<div class="row"><button type="button" class="btn" id="no">← Tâches</button><span class="bd ${RC?"ok":"info"}">${E(epLabel(t))}</span></div>
 <h2>Distribution du matériel et des consommables</h2>
 <div class="m">${fd(t.jour)} · ${E(t.cible||"")} · Nettoyage et Manutention</div>${recap}
 <div class="card epDist"><label>Magasin de départ<select id="dsM" ${lu?"disabled":""}><option value="2">Magasin intérieur · Côté piste</option><option value="1">Magasin extérieur · Réserve</option></select></label>
 <b>${lu?"Quantités sorties":"Quantités à distribuer"}</b>
 ${lu?"":'<div class="m">Corrigez les quantités préremplies. Saisissez 0 pour un article non distribué.</div>'}
 <div id="dsL"></div>${lu?"":'<button class="btn" type="button" id="dsA">＋ Ajouter un article</button>'}</div>
 ${lu?(initial?.obs?'<div class="card"><b>Observation</b><div>'+E(initial.obs)+'</div></div>':'')+receipt:
 `<div class="card epDist"><label>Remis à<select id="dsD"><option value="">Choisir le destinataire</option>${dest.map(x=>`<option value="${E(x.id)}">${E(x.nom)}</option>`).join("")}</select></label>
 <label>Observation (facultatif)<textarea id="dsO" rows="2" maxlength="1500" placeholder="Précision sur la distribution">${E(initial.obs||"")}</textarea></label></div>`}`);
 const root=$("#dsL"),mag=$("#dsM"),obs=$("#dsO"),receiver=$("#dsD");
 const active=()=>uid===UID&&root.isConnected;
 mag.value=initial?.magasin==1?"1":"2";if(receiver)receiver.value=initial.dest||"";
 $("#no").onclick=mdClose;
 const options=a=>cat.map(ar=>`<option value="${Number(ar.id)}" ${ar.id==a?"selected":""}>${E(ar.nom)}</option>`).join("")+'<option value="new">＋ Autre article / matériel…</option>';
 const draw0=()=>{
  root.innerHTML=L.map((l,i)=>{const u=measure(l);return `<div class="epItem">
  <div class="epName">${lu||l.a==="sac"?`<b>${E(names(l))}</b>`:`<select data-da="${i}" aria-label="Article ${i+1}">${options(l.a)}</select>`}
  ${lu||units(l).length===1?`<div class="m">${E(lu?l.u||u[0]:u[0])}</div>`:`<select data-du="${i}" aria-label="Unité ${i+1}">${units(l).map(o=>`<option ${o[0]===u[0]?"selected":""}>${E(o[0])}</option>`).join("")}</select>`}</div>
  ${lu?`<b>${l.q}</b>`:`<div class="epCount"><button type="button" data-dq="${i}" data-d="-1" aria-label="Diminuer">−</button><input aria-label="Quantité ${i+1}" type="number" inputmode="decimal" step="any" min="0" data-dv="${i}" value="${l.q}"><button type="button" data-dq="${i}" data-d="1" aria-label="Augmenter">+</button></div><button type="button" class="epRemove" aria-label="Supprimer la ligne ${i+1}" data-dx="${i}">×</button>`}
  </div>`}).join("")
 };
 draw0();
 if(lu){
  epDrop(t);
  if(moiDest){
    const fin=async ec=>{const {error}=await sb.rpc("distribution_reception",{p_id:id,p_ecart:ec||null});if(error)return toast(error.message);toast("Réception confirmée · distribution terminée");mdClose();draw()};
    $("#dsR").onclick=async()=>{if(confirm("Confirmer la réception conforme et clôturer la distribution ?"))await fin(null)};
    $("#dsE").onclick=()=>ask("Reçu avec écart",[{k:"x",l:"Écart constaté",t:"ta",r:1}],v=>fin(v.x.trim()),()=>distOuvrir(t));
  }
  if(!RC&&moiDest)epTools(t);
  return;
 }
 let serial=0,synced=0,inFlight=null,timer,failed=false,pending;
 function status(msg){if(active()&&$("#epState"))$("#epState").textContent=msg}
 function schedule(){
  if(!active())return;
  serial++;pending=JSON.parse(JSON.stringify({magasin:+mag.value,lignes:L,dest:receiver.value,obs:obs.value}));
  epSet(t,"dist",{v:rev,draft:pending});status("Enregistrement…");clearTimeout(timer);timer=setTimeout(flush,350);
 }
 function flush(){
  clearTimeout(timer);
  if(inFlight)return inFlight;
  if(failed||UID!==uid)return Promise.resolve(false);
  if(synced===serial)return Promise.resolve(true);
  inFlight=(async()=>{
   try{
    while(synced!==serial&&uid===UID){
     const n=serial;
     const {data:r,error:er}=await sb.rpc("eps_distribution",{p_id:id,p_contenu:pending,p_version:rev});
     if(er||!r)throw er||Error("Enregistrement non confirmé");
     synced=n;rev=r.version;
     if(uid===UID){
       if(n===serial)epSet(t,"dist",null);else epSet(t,"dist",{v:rev,draft:pending});
     }
    }
    status("✓ Brouillon enregistré");return synced===serial;
   }catch(e){failed=/modifié|déjà traitée|indisponible/.test(e.message||"");status(failed?e.message:"Synchronisation impossible. Réessayez avant de quitter.");return false}
  })().finally(()=>{inFlight=null});
  return inFlight
 }
 epSaving.set(id,flush);
 const bar=document.createElement("div");bar.className="epPair";
 bar.innerHTML='<button type="button" class="btn" id="dsExit">Quitter</button><button type="button" class="btn p" id="dsOk">Valider la sortie</button>';
 epTools(t,bar,flush);
 if(!bar.isConnected)return;
 if(local)schedule();else if(d.contenu)status("✓ Brouillon partagé repris");
 const leave=async()=>{if(await flush()||confirm("Le brouillon n’est pas synchronisé. Quitter et recharger la dernière version partagée ?")){if(failed)epSet(t,"dist",null);epSaving.delete(id);mdClose();draw()}};
 $("#no").onclick=$("#dsExit").onclick=leave;
 root.onclick=e=>{const b=e.target.closest("[data-dq],[data-dx]");if(!b)return;
   if(b.dataset.dx!=null){L.splice(+b.dataset.dx,1);draw0()}
   else{const i=+b.dataset.dq;L[i].q=Math.max(0,Math.round((L[i].q+Number(b.dataset.d))*1000)/1000);root.querySelector('[data-dv="'+i+'"]').value=L[i].q}
   schedule()
 };
 root.oninput=e=>{const x=e.target;if(x.dataset.dv!=null){L[+x.dataset.dv].q=Math.max(0,+x.value||0);schedule()}};
 root.onchange=async e=>{const x=e.target;
  if(x.dataset.da!=null){const i=+x.dataset.da;
   if(x.value==="new"){
    x.value=String(L[i].a);if(!await flush())return;
    return ask("Autre article ou matériel",[{k:"n",l:"Nom",r:1},{k:"c",l:"Catégorie",o:["Matériel","Consommables","Produits d’entretien","EPI / tenues"].map(v=>[v,v])},{k:"u",l:"Unité",o:["Unité","Litre","Bouteille","Paquet","Rouleau","Bidon","Kg","Paire"].map(v=>[v,v])}],async v=>{
     const {data:a,error:err}=await sb.rpc("distribution_article",{p_nom:v.n,p_unite:v.u,p_categorie:v.c});
     if(!err&&a){L[i]={a,q:L[i].q};const {error:e}=await sb.rpc("eps_distribution",{p_id:id,p_version:rev,p_contenu:{magasin:+mag.value,lignes:L,dest:receiver.value,obs:obs.value}});if(e)toast(e.message)}
     else toast(err?.message||"Article non enregistré");return distOuvrir(t)
    },()=>distOuvrir(t))
   }
   L[i]={a:+x.value,q:L[i].q};draw0()
  }else if(x.dataset.du!=null)L[+x.dataset.du].u=x.value;else return;
  schedule()
 };
 mag.onchange=obs.oninput=receiver.onchange=schedule;
 $("#dsA").onclick=()=>{if(!cat.length)return toast("Catalogue indisponible");L.push({a:cat[0].id,q:1});draw0();schedule();root.lastElementChild.querySelector("select")?.focus()};
 const ok=$("#dsOk");
 ok.onclick=async()=>{
  const P=L.filter(l=>l.q>0).map(l=>{const [u,f]=measure(l);return {a:l.a,q:l.q,u,f,l:names(l),d:l.a==="sac"?(l.l||"").replace(/^Sac poubelle — /,""):""}});
  if(!P.length||Array.from(root.querySelectorAll("input")).some(x=>!x.checkValidity()||x.value===""))return toast("Vérifiez les quantités à distribuer");
  const destName=dest.find(x=>x.id===receiver.value)?.nom;
  if(!destName){receiver.focus();return toast("Choisissez le destinataire")}
  if(!confirm("Valider la sortie du "+mag.selectedOptions[0].text+" ?\n\n"+P.map(l=>l.l+" · "+l.q+" "+l.u).join("\n")+"\n\nRemis à "+destName+". La réception clôturera la distribution."))return;
  const f=$("#mf");f.inert=true;ok.disabled=true;
  try{
   if(!await flush())return toast("Brouillon non synchronisé. Rouvrez la distribution.");
   const args={p_id:id,p_magasin:+mag.value,p_lignes:P,p_obs:obs.value.trim()||null,p_force:false,p_dest:receiver.value,p_version:rev};
   let {error:err}=await sb.rpc("eps_distribution_valider",args);
   if(err&&args.p_magasin===2&&err.message==="Stock insuffisant"){
    if(!await distConfirmerStock())return;
    ({error:err}=await sb.rpc("eps_distribution_valider",{...args,p_force:true}))
   }
   if(err)throw err;
   epSaving.delete(id);epDrop(t);toast("Sortie validée · réception en attente");mdClose();draw()
  }catch(e){toast(e.message||"Enregistrement non confirmé. Actualisez la tâche.")}
  finally{f.inert=false;ok.disabled=false}
 };
}
