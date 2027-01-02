/* Réception physique du fournisseur. La preuve commerciale reste sur la commande. */
ACT.supplyOrder366=b=>supplyOpen366(3,+b.dataset.i);
function supplyRows366(lines,articles,received){
  return lines.map(l=>{
    const old=received[l.id], a=+(l.article_id||old?.a||0), art=articles.get(a);
    const limit=Math.round((+l.quantite-(+old?.q||0))*1000)/1000;
    const unit=(l.unite||'').trim();
    const missing=!a, blocked=!unit||(!missing&&(!art||unit.toLowerCase()!==art.u.toLowerCase()));
    return {l:+l.id,a,missing,blocked,unit,name:l.libelle,limit,q:blocked||missing?0:limit};
  }).filter(x=>x.limit>0);
}
function supplyLegal366(r){
  return Number.isFinite(r.q)&&r.q>=0&&r.q<=999999999&&Math.abs(Math.round(r.q*1000)-r.q*1000)<.00001
   && (r.limit==null||r.q<=r.limit)&&(!r.q||(!!r.a&&!r.blocked));
}
async function supplyOpen366(mid,orderId=null){
  mid=Number(mid);
  const city=mid===3,fromOrder=!!orderId,uid=UID,nav=NAV;
  if(!(city?MCEN.includes(ME.role):mid===1&&MVW.includes(ME.role)&&!SVM.includes(ME.role)&&ME.role!=='responsable_comptabilite'))return toast('Accès magasin refusé.');
  mdOpen('<div id="sf366"><p>Chargement des bons et des unités…</p><button type="button" class="btn" id="sfExit366">Fermer</button></div>');
  const root=$('#sf366'), get=sel=>root.querySelector(sel);
  const active=()=>uid===UID&&nav===NAV&&root.isConnected&&$('#md').classList.contains('on');
  const back=()=>fromOrder?ACT.cmo({dataset:{i:orderId}}):mdClose();
  get('#sfExit366').onclick=back;
  let info,units,orders,products;
  try{
    const [state,stock,catalog,lg]=await Promise.all([
      sb.rpc('supply366_etat',{p_magasin:mid}),
      mAll(()=>sb.from('magasin_seuils').select('article_id,unite').eq('magasin_id',mid).order('article_id')),
      mAll(()=>sb.from('articles').select('id,nom,unite').eq('actif',true).order('nom').order('id')),
      city?mAll(()=>sb.from('commande_lignes')
        .select('id,article_id,libelle,quantite,unite,c:commandes!inner(id,ref,objet,compta_statut,statut,magasin_id,recue_le)')
        .eq('c.magasin_id',mid).in('c.statut',['approuvee','commandee']).is('livre_le',null).order('id',{ascending:false})):[]]);
    if(!active())return;
    if(state.error||!state.data)throw state.error||Error('Journal indisponible');
    info=state.data;
    units=new Map(stock.map(l=>[+l.article_id,(l.unite||'').trim()]));
    products=new Map(catalog.map(a=>[+a.id,{name:a.nom,u:units.get(+a.id)||(a.unite||'').trim()}]));
    orders=new Map();
    for(const line of lg){
      const c=line.c;
      if(!c||c.compta_statut==='refuse'||c.recue_le||+c.magasin_id!==3)continue;
      const rows=supplyRows366([line],products,info.soldes);
      if(!rows.length)continue;
      if(!orders.has(+c.id))orders.set(+c.id,{label:(c.ref||'#'+c.id)+' · '+c.objet,rows:[]});
      orders.get(+c.id).rows.unshift(rows[0]);
    }
    if(fromOrder&&!orders.has(+orderId))throw Error('Cette commande n’a plus de ligne à créditer en Ville. Vérifiez les bons enregistrés.');
  }catch(e){if(active()){get('p').textContent=e.message||'Chargement impossible. Réessayez.';get('#sfExit366').textContent='← Retour'}return}
  const title=city?'Entrée Ville':'Entrée locale · Réserve';
  const options=(lst)=>lst.map(([i,t])=>`<option value="${i}">${E(t)}</option>`).join('');
  const btn=(id,t,k='')=>`<button class="btn ${k}" type="button" id="${id}">${t}</button>`;
  const history=info.bons.length?`<details><summary>Réceptions récentes · ${info.bons.length}</summary>${info.bons.map(b=>`<article><b>${E(b.reference)} · ${E(b.fournisseur)}</b>
      <div class="m">Signé par ${E(b.nom)} · ${E(dt(b.signe_le))}</div>
      ${b.lignes.map(x=>E(products.get(+x.a)?.name||'#'+x.a)+' · '+qU(+x.q,x.u)).join('<br>')}
      ${b.observation?'<div class="m">'+E(b.observation)+'</div>':''}</article>`).join('')}</details>`:'';
  root.innerHTML=`<div class="sfHead"><h2>${title}</h2>${btn('sfClose',fromOrder?'← Retour':'Fermer')}</div>
  <div class="m">${city?'Livraison d’un fournisseur au magasin central':'Achat local uniquement. Pour un envoi de Ville, ouvrir le bon dans Réceptionner.'}</div>
  <div id="sfForm">
   ${orders.size?`<label>Source<select id="sfOrder" ${fromOrder?'disabled':''}><option value="0">Sans commande</option>${options([...orders].map(([i,c])=>[i,c.label]))}</select></label>`:''}
   <div class="sfCols">
    <label>Fournisseur<input id="sfVendor" maxlength="120" placeholder="Nom du fournisseur" autocomplete="off"></label>
    <label>Bon de livraison<input id="sfRef" maxlength="80" placeholder="Référence unique" autocomplete="off"></label>
   </div>
   <div id="sfAddRow" class="sfAdd"><label>Article<select id="sfProduct"></select></label>${btn('sfAdd','+ Ajouter')}</div>
   <div id="sfLines"></div>
   <label>Observation facultative<textarea id="sfObs" maxlength="600" rows="2" placeholder="État, reliquat, contexte…"></textarea></label>
   <div class="sfRow"><span class="m" id="sfSummary" aria-live="polite"></span>${btn('sfReview','Vérifier l’entrée','p')}</div>
   ${history}
  </div>
  <div id="sfCheck" hidden></div>`;
  const manual=[],select=get('#sfOrder'),key=()=>+(select?.value||0),rows=()=>orders.get(key())?.rows||manual;
  if(select&&fromOrder)select.value=String(orderId);
  const val=id=>get(id).value.trim();
  const itemOptions=(filter)=>options([...products].filter(([i,a])=>a.u&&filter(i,a)).map(([i,a])=>[i,a.name+' · '+a.u]));
  function refresh(){
    const lines=rows();
    let valid=!!val('#sfRef')&&!!val('#sfVendor'),n=0;
    const notices=[];
    for(const [i,r] of lines.entries()){
      const ok=supplyLegal366(r), out=get('#sfAfter'+i);
      if(!ok)valid=false;
      if(r.q>0&&ok)n++;
      out.textContent=r.blocked?'Unité ou article à corriger':r.missing&&!r.a?'À associer':!ok?'À corriger':
        r.limit!=null?'Reste '+nf(Math.round((r.limit-r.q)*1000)/1000):r.q?'+'+nf(r.q):'Non ajouté';
      out.classList.toggle('sfBad',!ok||r.blocked||r.missing&&!r.a);
    }
    if(!val('#sfRef')||!val('#sfVendor'))notices.push('Fournisseur et référence obligatoires.');
    if(lines.some(r=>!supplyLegal366(r)))notices.push('Vérifiez les quantités.');
    if(lines.some(r=>r.blocked))notices.push('Vérifiez la fiche article ou l’unité de la commande avant de créditer cette ligne.');
    if(!notices.length)notices.push(n?n+' article'+(n>1?'s':'')+' à créditer':'Ajoutez une quantité reçue.');
    get('#sfSummary').textContent=notices.join(' ');
    get('#sfReview').disabled=!(valid&&n);
  }
  function build(){
    get('#sfAddRow').hidden=!!key();
    get('#sfProduct').innerHTML='<option value="">Choisir un article…</option>'+itemOptions(i=>!manual.some(x=>x.a===i));
    get('#sfLines').innerHTML=rows().map((r,i)=>{
      const a=products.get(r.a);
      const map=r.missing&&!r.blocked?`<label>Article reçu<select data-map="${i}"><option value="">Associer au catalogue</option>${itemOptions((id,p)=>p.u.toLowerCase()===r.unit.toLowerCase())}</select></label>`:'';
      return `<div class="sfLine"><div class="sfInfo"><div><b>${E(r.name)}</b>
       <div class="m">${r.limit!=null?'Attendu · '+qU(r.limit,r.unit):E(a.u)}</div>
       ${map}${r.blocked?'<div class="m">Stock · '+E(a?.u||'article inconnu')+'</div>':''}</div>
       ${r.limit==null?`<button type="button" class="btn" data-del="${i}" aria-label="Retirer ${E(r.name)}">×</button>`:''}</div>
       <label>Reçu ${stpH('sfQty',r.q,`data-idx="${i}" aria-label="Reçu · ${E(r.name)}"`)}</label>
       <div id="sfAfter${i}" class="sfState"></div></div>`;
    }).join('');
    for(const b of root.querySelectorAll('[data-del]'))b.onclick=()=>{manual.splice(+b.dataset.del,1);build()};
    for(const a of root.querySelectorAll('[data-map]')){
      const r=rows()[+a.dataset.map];a.value=r.a?String(r.a):'';
      a.onchange=()=>{r.a=+a.value;r.q=0;build()};
    }
    for(const inp of root.querySelectorAll('.sfQty')){
      const r=rows()[+inp.dataset.idx];
      if(r.blocked||!r.a)for(const control of inp.closest('.stp').querySelectorAll('button,input'))control.disabled=true;
      inp.oninput=()=>{r.q=inp.valueAsNumber;refresh()};
    }
    refresh();
  }
  if(select)select.onchange=build;
  get('#sfVendor').oninput=get('#sfRef').oninput=refresh;
  get('#sfClose').onclick=back;
  get('#sfAdd').onclick=()=>{
    const a=+get('#sfProduct').value;
    if(!a||manual.some(r=>r.a===a))return toast('Choisissez un article.');
    manual.push({a,name:products.get(a).name,q:1,l:null});
    build();
  };
  get('#sfReview').onclick=()=>{
    if(!active())return;refresh();if(get('#sfReview').disabled)return;
    const p={id:crypto.randomUUID(),magasin:mid,commande:key()||null,fournisseur:val('#sfVendor'),reference:val('#sfRef'),observation:val('#sfObs'),
      lignes:rows().filter(r=>r.q>0).map(r=>({l:r.l,a:r.a,q:r.q,u:products.get(r.a).u}))};
    const remaining=key()&&rows().some(r=>r.limit>r.q);
    get('#sfForm').hidden=true;
    const panel=get('#sfCheck');panel.hidden=false;
    panel.innerHTML=`<div class="sfNote"><b>${E(p.fournisseur)} · ${E(p.reference)}</b>
    ${key()?'<div>'+E(orders.get(key()).label)+'</div>':''}
    ${remaining?'<div>Réception partielle · le solde reste à recevoir.</div>':''}
    ${p.observation?'<div>'+E(p.observation)+'</div>':''}</div>
    <div class="sfReview">${p.lignes.map(x=>`<div class="sfRow"><b>${E(products.get(x.a).name)}</b><span class="sfState">+ ${qU(x.q,x.u)}</span></div>`).join('')}</div>
    ${key()?'<div class="m">La preuve commerciale signée reste à joindre sur la commande.</div>':''}
    <label>Signature · ${E(ME.nom)}</label><canvas id="sfPad" data-noext="1" aria-label="Signature du réceptionnaire"></canvas>
    <div class="sfRow">${btn('sfEdit','← Modifier')}${btn('sfClear','Effacer')}${btn('sfSave','Signer et créditer','p')}</div><p class="sfBad" role="alert" id="sfError"></p>`;
    $('#mf').scrollTop=0;
    const pad=sigPad(get('#sfPad'));
    get('#sfClear').onclick=()=>pad.clear();
    get('#sfEdit').onclick=()=>{get('#sfForm').hidden=false;panel.hidden=true;panel.innerHTML=''};
    get('#sfSave').onclick=async()=>{
      if(!active())return;
      if(!pad.used())return toast('Signez dans le cadre.');
      if(get('#sfSave').disabled)return;
      p.signature=pad.png();
      const controls=root.querySelectorAll('button');
      controls.forEach(b=>b.disabled=true);get('#sfPad').style.pointerEvents='none';
      let result;
      try{
        const {data,error}=await sb.rpc('supply366_credit',{p});
        if(error||!data?.id)throw error||Error('Réponse indisponible. Vérifiez le journal.');
        result=data;
      }catch(e){
        if(active()){controls.forEach(b=>b.disabled=false);get('#sfPad').style.pointerEvents='';get('#sfError').textContent=e.message||'Réception non confirmée. Vérifiez le journal.'}
        return;
      }
      if(uid!==UID)return;
      const ok=(result.deja?'Déjà crédité':'Stock crédité')+' · '+p.reference;
      if(active()){
        root.innerHTML=`<h2>${E(ok)}</h2><div class="sfNote">${p.lignes.map(x=>E(products.get(x.a).name)+' + '+qU(x.q,x.u)).join('<br>')}</div>
          ${remaining?'<div class="m">Le solde sera proposé lors de la prochaine livraison.</div>':''}
          <div class="sfRow">${btn('sfDone',fromOrder?'← Commande':'Fermer')}
           ${city?btn('sfServe','Servir un besoin','p'):''}</div>`;
        $('#mf').scrollTop=0;
        get('#sfDone').onclick=async()=>{mdClose();if(fromOrder){await cmLoad();back()}};
        if(city)get('#sfServe').onclick=()=>{mdClose();sendNeeds366()};
      }else toast(ok);
      draw();
    };
  };
  build();
}
