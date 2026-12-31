const mi343Allowed=()=>ME?.role==='responsable_comptabilite'&&!VUE&&!CPY&&PSEL==='tout';
const mi343Month=()=>month342();
const mi343Button=()=>mi343Allowed()?'<button type="button" class="btn" data-a="missing343" id="missing343" aria-label="Informations manquantes">Informations manquantes <span data-mi-badge class="bd warn" aria-live="polite">…</span></button>':'';
let mi343Serial=0;
function mi343Current(b,id,uid){return !!b?.isConnected&&mi343Allowed()&&cpRead339()&&cpVisible337()&&id===cpId337()&&uid===UID}
function mi343Items(data){
  if(!Array.isArray(data)||data.some(x=>!x||!['source','supplier','salary'].includes(x.kind)||typeof x.label!=='string'||typeof x.done!=='boolean'||typeof x.id!=='number'))throw Error('État des informations indisponible.');
  return data;
}
async function mi343Read(b){
  const id=cpId337(),uid=UID;
  if(!mi343Current(b,id,uid))return null;
  const serial=++mi343Serial;
  const {data,error}=await sb.rpc('paie_infos_manquantes343',{p_mois:mi343Month()});
  if(!mi343Current(b,id,uid)||serial!==mi343Serial)return null;
  const badge=b.querySelector('[data-mi-badge]');
  if(error){badge.textContent='?';throw Error('Informations indisponibles. Réessayez.')}
  const items=mi343Items(data);
  const count=items.filter(x=>!x.done).length;
  badge.textContent=String(count);
  badge.classList.toggle('warn',count>0);
  b.hidden=items.length===0;
  return items;
}
function mi343Refresh(root=document){
  const b=root.querySelector('#missing343');
  if(!b||!mi343Current(b,cpId337(),UID))return;
  mi343Read(b).catch(()=>{if(b.isConnected)b.querySelector('[data-mi-badge]').textContent='?'});
}
async function mi343Open(b){
  try{
    await cpIdle337();
    const id=cpId337(),uid=UID,items=await mi343Read(b);
    if(!items||!mi343Current(b,id,uid))return;
    const title=items.filter(x=>!x.done).length;
    mdOpen(`<div id="mi343Dialog" style="display:grid;gap:12px;min-width:0">
      <div class="row"><h2 style="margin:0;font-size:18px">Informations manquantes · ${title}</h2><button type="button" id="mi343Close" class="btn">Fermer</button></div>
      <div class="m">${E(period342(mi343Month()))} · données de la période, vérifiées à chaque ouverture.</div>
      ${items.map(x=>`<div class="card" style="margin:0;min-width:0;overflow-wrap:anywhere"><div class="row" style="flex-wrap:wrap"><b>${E(x.label)}</b><span class="bd ${x.done?'':'warn'}">${x.done?'Renseigné':'À compléter'}</span></div>${!x.done&&x.kind==='source'?'<div class="m">Intégrer les données du classeur source dans Dépenses particulières. Ne pas utiliser le classeur de paie généré comme justificatif.</div>':''}${!x.done?'<button type="button" class="btn" data-mi-open="'+x.id+'">'+(x.kind==='salary'?'Ouvrir la ligne de paie':'Ouvrir les dépenses')+'</button>':''}${!x.done&&x.kind==='source'?'<label class="m">Référence du classeur source effectivement reçu et intégré<input data-mi-ref="'+x.id+'" maxlength="180" placeholder="Nom / référence du fichier source" style="display:block;width:100%;font-size:16px;box-sizing:border-box"></label><button type="button" class="btn" data-mi-confirm="'+x.id+'">Confirmer la réception et l’intégration</button>':''}</div>`).join('')}
      <div id="mi343Error" role="status" style="color:#93330d"></div></div>`);
    const root=$('#mi343Dialog');
    $('#mi343Close').onclick=mdClose;
    for(const btn of root.querySelectorAll('[data-mi-open]'))btn.onclick=()=>{
      if(!mi343Current(b,id,uid))return mdClose();
      const item=items.find(x=>x.id===Number(btn.dataset.miOpen));
      mdClose();
      if(item.kind!=='salary'){const e=$('#dep342');if(e)editExpenses342(e);return}
      const row=[...document.querySelectorAll('[data-cp-row]')].find(r=>r.dataset.cpRow===item.target);
      if(!row)return toast('Ligne de paie introuvable. Rechargez la période.');
      row.scrollIntoView({block:'center',behavior:'smooth'});
      row.querySelector('[data-cf="salaire_base"]')?.focus({preventScroll:true});
    };
    for(const btn of root.querySelectorAll('[data-mi-confirm]'))btn.onclick=async()=>{
      if(!mi343Current(b,id,uid))return mdClose();
      const ref=root.querySelector('[data-mi-ref="'+btn.dataset.miConfirm+'"]').value.trim();
      const error=root.querySelector('#mi343Error');
      if(!ref){error.textContent='Indiquez la référence du document source.';return}
      btn.disabled=true;
      try{
        const res=await sb.rpc('paie_infos_confirmer_source343',{p_id:Number(btn.dataset.miConfirm),p_reference:ref});
        if(res.error)throw res.error;
        if(mi343Current(b,id,uid)&&root.isConnected){mdClose();await mi343Open(b)}
      }catch(e){error.textContent='Confirmation refusée. Vérifiez le document et les dépenses enregistrées.'}finally{btn.disabled=false}
    };
  }catch(e){toast(e.message)}
}
Object.assign(ACT,{missing343:mi343Open});
