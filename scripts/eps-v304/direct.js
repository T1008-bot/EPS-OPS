function direct304(d){
 return !!d&&!VUE&&d.type==="DE"&&d.etabli_par===UID&&deEmetteur274()&&!d.test&&!d.a_signer_282&&D282.open(d);
}
function bouton304(d){
 return direct304(d)?'<button class="btn p" type="button" data-a="deDirect304" data-i="'+Number(d.id)+'">Envoyer dans l’application</button>':'';
}
async function envoyer304(b){
 if(b.disabled)return;
 const id=+b.dataset.i,user=UID,original=DL.find(x=>+x.id===id);
 if(!direct304(original))return toast("Vérifiez la version de la demande.");
 const args={p_id:id,p_revision:original.revision_282,p_ref:original.ref};
 b.disabled=true;
 try{
  const c=await deRPC274("remise",args);
  const d=await deLoad(id);
  if(!b.isConnected||UID!==user||!direct304(d)||d.revision_282!==args.p_revision||c.mat!==d.matricule||c.ref!==d.ref)throw Error("Le dossier a changé. Actualisez la page.");
  const sig=d.revision_282?null:await D282.signature(d);
  if(!d.revision_282&&!sig)throw Error("Signature d’origine indisponible.");
  if(!b.isConnected||UID!==user||VUE)return;
  mdOpen('<div class="row"><h2>Remise dans l’application</h2><button class="btn" type="button" id="deStop304">Fermer</button></div>'+
    '<div class="card"><b>'+E(c.nom)+' · ID '+E(c.mat)+'</b><p>'+E(d.ref)+'</p><b>'+E(d.objet)+'</b><p>Compte actif et déjà utilisé. L’agent pourra lire la demande, répondre et signer sur son téléphone.</p>'+
    (d.delegue_uid||d.delegue_dir?'<p>Cette remise remplace la remise déléguée. La référence et la signature de l’émetteur sont conservées.</p>':'')+
    '<div id="deMsg304" class="m" role="alert"></div></div><button type="button" class="btn p" id="deGo304">Confirmer l’envoi à l’agent</button>');
  const go=$("#deGo304"),stop=$("#deStop304"),feedback=$("#deMsg304");$("#mf").scrollTop=0;
  stop.onclick=mdClose;
  go.onclick=async()=>{
   if(go.disabled||VUE||user!==UID)return;
   go.disabled=stop.disabled=true;go.textContent="Envoi…";
   try{
    await deRPC274("remise",{...args,p_dest:c.dest,p_signature:sig});
    if(go.isConnected)mdClose();
    toast("Demande envoyée dans l’application · "+c.ref);
    await draw();
   }catch(e){if(go.isConnected){stop.disabled=false;feedback.textContent=e.message||"Envoi à vérifier dans le suivi.";go.textContent="Actualisez la liste avant de réessayer"}}
  }
 }catch(e){toast(e.message||"Compte non vérifié.")}finally{b.disabled=false}
}
async function apercu304(id){
 const user=UID,box=document.createElement("dialog");
 box.style.cssText="margin:auto;padding:0;border:0;max-width:100vw;width:min(100vw,850px);max-height:100dvh;height:100dvh;background:#e5ebf5;color:#13294f";
 box.setAttribute("aria-label","Aperçu de la demande d’explication");
 box.innerHTML='<div style="display:flex;height:100%;flex-direction:column"><div style="display:flex;align-items:center;gap:6px;justify-content:space-between;padding:calc(env(safe-area-inset-top) + 10px) 8px 10px;background:var(--s)"><button type="button" class="btn" id="dr304">← Retour</button><button type="button" class="btn p" id="dl304" disabled>PDF</button><button type="button" class="btn" id="df304">Fermer ✕</button></div><div id="info304" role="status" style="padding:9px">Ouverture du document…</div><iframe title="Demande d’explication" sandbox="allow-same-origin" style="flex:1 1 auto;min-height:0;border:0;width:100%;background:white"></iframe></div>';
 document.body.append(box);
 const q=s=>box.querySelector(s),file=q("#dl304"),info=q("#info304"),frame=q("iframe");
 q("#dr304").onclick=q("#df304").onclick=()=>box.close();
 box.onclose=()=>box.remove();
 box.showModal();
 try{
  const d=await deLoad(id),im=await deImgs(d);
  if(user!==UID||!box.open)return box.remove();
  const html=docHTML(d,im);
  frame.srcdoc=html.replace(/<button class="pb"[^>]*>.*?<\/button>/,"").replace("</head>",'<style>html{background:white}body{overflow-wrap:anywhere}img{max-width:100%!important}@media(max-width:540px){body{padding:14px;font-size:14px}.hd b{font-size:14px}table.in td{padding:5px}}</style></head>');
  info.hidden=true;file.disabled=false;
  file.onclick=async()=>{
   if(user!==UID||file.disabled)return;
   file.disabled=true;info.textContent="Préparation du PDF…";info.hidden=false;
   try{
    let blob;
    if(d.doc_pdf&&d.signe_le&&!d.remise_app_le){
      const {data,error}=await DST().download(d.doc_pdf);
      if(error)throw Error("Le PDF archivé est indisponible.");
      blob=data;
    }else{
      const css=html.match(/<style>([\s\S]*?)<\/style>/)[1],body=html.match(/<body>([\s\S]*)<\/body>/)[1];
      const el=document.createElement("div");
      el.innerHTML='<style>'+css.replace(/@page[^}]*}/,"").replace(/body\{/,".pdfb{")+'</style><div class="pdfb">'+body.replace(/<button class="pb"[^>]*>.*?<\/button>/,"")+'</div>';
      blob=await h2pBlob(el);
    }
    if(box.open&&user===UID)await pdfLivrer(blob,deFichier(d));
    info.hidden=true;
   }catch(e){info.textContent=e.message||"Téléchargement indisponible."}
   finally{file.disabled=false}
  }
 }catch(e){info.textContent="Aperçu indisponible. "+e.message}
}
Object.assign(ACT,{deDirect304:envoyer304});
