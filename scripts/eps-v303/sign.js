(async()=>{
 const box=document.querySelector('main'),token=location.hash.slice(1);
 history.replaceState(null,'',location.pathname);
 const rpc=async extra=>{
  const resp=await fetch(api+'/rest/v1/rpc/eps_mai_signer',{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({jeton:token,...extra}),credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(18000)});
  const data=await resp.json();
  if(!resp.ok)throw Error(data.code==='P0001'?data.message:'Lien indisponible. Demandez un nouveau lien à EPS.');
  return data;
 };
 try{
  if(!/^[a-f0-9]{64}$/.test(token))throw Error('Lien de signature incomplet. Rouvrez le lien reçu.');
  const v=await rpc({}),doc=v.doc;doc.type='Z';
  box.innerHTML='<h1>Réception MAI · Type Z</h1><p>Nettoyage mensuel · '+roles.Z[v.index]+'</p>'+readMAI(doc)+
   '<section><h2>'+roles.Z[v.index]+'</h2><p>Vérifiez les contrôles avant de signer pour votre service.</p><label>Nom et prénom<input id="name" maxlength="55" autocomplete="name"></label><canvas aria-label="Signature" width="960" height="306"></canvas><aside><small>Au doigt ou au stylet</small><button id="reset">Effacer</button></aside></section><p role="alert" id="warn"></p><button class="primary" id="send">Signer et confirmer la réception</button>';
  const $=id=>document.getElementById(id);
  let ink='',busy=false;
  const ready=()=>{if(busy)return false;if($('name').value.trim().length>=2)return true;$('warn').textContent='Renseignez d’abord votre nom.';$('name').focus();return false};
  const clear=pad(document.querySelector('canvas'),'',s=>{ink=s},ready);
  $('name').oninput=clear;$('reset').onclick=clear;
  $('send').onclick=async()=>{
   if(!ready())return;
   if(!ink){$('warn').textContent='Signez dans le cadre avant de confirmer.';return}
   busy=true;
   for(const el of box.querySelectorAll('button,input'))el.disabled=true;
   try{
    const r=await rpc({nom:$('name').value.trim(),trace:ink});
    if(!r.ok)throw Error('Signature non enregistrée.');
    box.innerHTML='<section><h1>Signature enregistrée</h1><p>'+roles.Z[v.index]+' · '+escapeMAI(doc.reg)+'</p><p>Vous pouvez fermer cette page.</p></section>';
   }catch(e){
    busy=false;
    for(const el of box.querySelectorAll('button,input'))el.disabled=false;
    $('warn').textContent=e.message||'Vérifiez votre connexion puis réessayez.';
   }
  };
 }catch(e){box.textContent=e.message||'Connexion indisponible. Rouvrez le lien reçu.'}
})();
