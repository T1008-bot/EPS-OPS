/* Magasin Ville • préparation vers la réserve. Le service est enregistré
   à l'expédition par le serveur, jamais à la sélection des articles. */
const sendAirport366=b=>[1,2,4].includes(+b?.magasin_id);
const sendStockItem366=b=>sendAirport366(b)&&+b.article_id>0;
const sendAllowed366=()=>!!UID&&!VUE&&DOT_PREP.includes(ME?.role);
const sendRest366=b=>Math.max(0,rxRound(+b.quantite-(+b.qte_servie||0)-(+b.reserved366||0)));
const sendGroup366=b=>b.groupe?'g:'+b.groupe:'b:'+b.id;
const sendRef366=b=>b.groupe||'EB-'+b.id;
const sendReady366=b=>sendStockItem366(b)&&b.statut==='approuve'&&sendRest366(b)>0;
const sendUnit366=s=>String(s||'').trim().toLocaleLowerCase('fr');
function sendArticle366(a,units){
  const local=id=>String(units.get(id+'/'+a.id)||'').trim()||String(a.unite||'').trim();
  const ville=local(3),reserve=local(1);
  return {...a,unite:ville,unitConflict366:!ville||sendUnit366(ville)!==sendUnit366(reserve)};
}
const sendQ366=n=>String(n).replace('.',',');
const sendWorth366=n=>Number.isFinite(n)&&n>=0&&rxRound(n)===n;
function sendPlan366(rows,articles,stock,selected=null){
  const lines=new Map(),issues=[];
  for(const b of [...rows].sort((a,b)=>+a.id-+b.id)){
    if(b.statut!=='approuve')continue;
    const a=articles.get(+b.article_id),label=b.articles?.nom||b.article_libre||'Article '+b.article_id;
    if(!sendAirport366(b)||!a){issues.push(label+' · catalogue à vérifier');continue;}
    if(b.modif_attente!=null){issues.push(label+' · modification en attente');continue;}
    if(a.unitConflict366){issues.push(label+' · unités différentes entre Ville et réserve');continue;}
    if(!sendUnit366(a.unite)||sendUnit366(b.unite)&&sendUnit366(b.unite)!==sendUnit366(a.unite)){
      issues.push(label+' · '+(b.unite||'unité à vérifier')+' demandé, stock en '+(a.unite||'unité à vérifier'));continue;
    }
    const id=+b.article_id;
    const item=lines.get(id)||{id,need:0,chosen:0,notes:[],stock:Math.max(0,stock.get(id)||0)};
    item.need=rxRound(item.need+sendRest366(b));
    item.reserved=rxRound((item.reserved||0)+(+b.reserved366||0));
    item.transit=rxRound((item.transit||0)+(+b.transit366||0));
    item.gap=rxRound((item.gap||0)+(+b.gap366||0));
    if(!selected||selected.has(+b.id))item.chosen=rxRound(item.chosen+sendRest366(b));
    if(b.observation)item.notes.push(b.observation);
    lines.set(id,item);
  }
  for(const r of lines.values()){
    r.max=Math.min(r.need,r.stock);
    r.qty=Math.min(r.chosen,r.max);
  }
  return {lines,issues};
}
let sendCycle366=0;
async function sendNeeds366(){return sendStart366('needs');}
async function sendOpen366(needId=null,selection=null,doc=null){
  return sendStart366(needId?'linked':'direct',needId,selection,doc);
}
async function sendStart366(mode,needId,selection,doc){
  if(!sendAllowed366())return toast('Préparation réservée aux comptes habilités du magasin Ville.');
  const cycle=++sendCycle366,uid=UID,nav=NAV,previous=BOPEN;
  BOPEN=null;
  mdOpen('<div class="send366"><div class="row"><h2>Magasin Ville</h2><button type="button" class="btn" data-close>Fermer</button></div><div class="m" role="status">Lecture des stocks et des demandes…</div></div>');
  const host=$('#mf .send366'),find=q=>host.querySelector(q);
  const current=()=>cycle===sendCycle366&&uid===UID&&nav===NAV&&!!$('#md.on')&&host.isConnected&&sendAllowed366();
  const quit=()=>{++sendCycle366;mdClose();};
  const back=()=>{quit();if(previous)besoinOuvrir(previous);else if(doc)dotVoir(doc.id);};
  find('[data-close]').onclick=quit;
  const qAll=async mk=>{
    const results=[];
    for(let i=0;i<50000;i+=500){
      const {data,error}=await mk().range(i,i+499);
      if(error||!Array.isArray(data))throw Error('Lecture incomplète. Vérifiez la connexion.');
      results.push(...data);
      if(data.length<500)return results;
    }
    throw Error('Trop de résultats. Vérifiez les demandes encore ouvertes.');
  };
  let needs,stock,articles,quotas,history;
  try{
    const [list,counts,active,limits,prepared,shops,balances,units]=await Promise.all([
      qAll(()=>sb.from('besoins').select('id,magasin_id,groupe,demandeur_nom,created_at,statut,article_id,article_libre,unite,quantite,qte_servie,observation,urgence,motif,modif_attente,articles(nom,unite),magasins(nom)').eq('statut','approuve').in('magasin_id',[1,2,4]).order('id',{ascending:false})),
      qAll(()=>sb.from('stock_actuel').select('article_id,stock').eq('magasin_id',3).order('article_id')),
      qAll(()=>sb.from('articles').select('*').eq('actif',true).order('nom').order('id')),
      qAll(()=>sb.from('dotation_quotas').select('article_id,quantite').eq('magasin_id',1).order('article_id')),
      qAll(()=>sb.from('dotations').select('id,numero,statut,besoin_id,eb_groupe,lignes').eq('source_id',3).eq('dest_id',1).in('statut',['brouillon','valide','a_valider','en_transit']).order('id',{ascending:false})),
      qAll(()=>sb.from('magasins').select('*').order('id')),
      sb.rpc('appro_soldes366'),
      qAll(()=>sb.from('magasin_seuils').select('magasin_id,article_id,unite').in('magasin_id',[1,3]).order('magasin_id').order('article_id'))
    ]);
    if(!current())return;
    const stores=shops.filter(x=>x.actif!==false&&magOk(x));
    if(!stores.some(x=>x.central&&+x.id===3)||!stores.some(x=>+x.id===1&&!x.central))throw Error('Magasin Ville ou réserve extérieure indisponible.');
    if(balances.error||!Array.isArray(balances.data))throw Error('Soldes des demandes indisponibles. Réessayez.');
    const allocation=new Map(balances.data.map(s=>[+s.id,s]));
    needs=list.filter(b=>sendRest366(b)>0).map(b=>{
      const v=allocation.get(+b.id);
      return {...b,reserved366:+v?.reserve||0,transit366:+v?.transit||0,gap366:+v?.ecart||0};
    });
    stock=new Map(counts.map(r=>[+r.article_id,+r.stock]));
    const unitMap=new Map(units.map(u=>[u.magasin_id+'/'+u.article_id,u.unite]));
    articles=new Map(active.map(a=>[+a.id,sendArticle366(a,unitMap)]));
    quotas=new Map(limits.map(t=>[+t.article_id,+t.quantite]));
    history=prepared.filter(b=>b.id!=doc?.id);
    AR=active;MG=stores;
  }catch(err){
    if(current())find('[role=status]').textContent=err.message||'Stocks indisponibles. Réessayez.';
    return;
  }

  const groups=new Map();
  for(const b of needs){
    const key=sendGroup366(b);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(b);
  }
  const root=needId?needs.find(b=>+b.id===+needId)||needs.find(b=>doc?.eb_groupe&&b.groupe===doc.eb_groupe):null;
  const linked=mode==='linked';
  const header=name=>`<div class="row"><button class="btn" type="button" data-back>← Retour</button><button class="btn" type="button" data-close aria-label="Fermer">✕</button></div><h2>${name}</h2><div class="m">Magasin Ville → Réserve extérieure</div>`;
  const mount=(html,returnAction=back)=>{
    host.innerHTML=html;
    $('#mf').scrollTop=0;
    find('[data-back]').onclick=returnAction;
    find('[data-close]').onclick=quit;
  };
  const groupButton=rows=>{
    const b=rows.find(sendReady366),h=b||rows[0],label=sendRef366(h);
    const {lines}=sendPlan366(rows,articles,stock);
    const n=Array.from(lines.values()).filter(i=>i.max>0).length;
    return `<button type="button" class="btn s366-item" data-need="${+h.id}">
      <span><strong>${E(label)}${h.urgence==='urgente'?' · Urgent':''}</strong> · ${E(h.magasins?.nom||'Aéroport')}<small>${E(h.motif||h.demandeur_nom)} · ${E(fd(String(h.created_at).slice(0,10)))}</small>
      <small>${E(rows.slice(0,3).map(x=>x.articles?.nom||x.article_libre).join(' · '))}${rows.length>3?'…':''}</small></span>
      <span class="bd ${n?'ok':'warn'}">${n?n+' à servir':'À vérifier'} ›</span></button>`;
  };
  if(mode==='needs'||linked&&!root){
    mount(header('Servir un besoin')+(linked?'<div class="s366-alert">Cette ligne n’est plus à servir. Vérifiez le solde actuel avant de préparer un autre envoi.</div>':'')+
      (groups.size?'<div class="m">Demandes approuvées · Solde à expédier</div>'+Array.from(groups.values(),groupButton).join(''):'<div class="m">Aucun besoin approuvé à servir.</div>')+
      '<button class="btn" type="button" data-new>Envoi libre</button>');
    host.querySelectorAll('[data-need]').forEach(el=>el.onclick=()=>sendOpen366(+el.dataset.need));
    find('[data-new]').onclick=()=>sendOpen366();
    return;
  }
  const rows=root?groups.get(sendGroup366(root)):[];
  const {lines,issues}=sendPlan366(rows,articles,stock,selection?new Set(selection.map(Number)):null);
  const freeLine=(id,q=1,detail='')=>{
    if(!articles.has(id)||lines.has(id))return;
    const max=Math.max(0,stock.get(id)||0);
    lines.set(id,{id,need:0,stock:max,max,qty:Math.min(max,q),detail,notes:[]});
  };
  const existing=history.filter(b=>root&&(rows.some(x=>x.id==b.besoin_id)||root.groupe&&b.eb_groupe===root.groupe));
  const reserved=existing.filter(b=>['brouillon','a_valider','valide'].includes(b.statut));
  if(doc&&linked)for(const item of lines.values())item.qty=0;
  for(const l of doc?.lignes||[]){
    if(!linked)freeLine(+l.a,+l.acc,l.detail);
    const item=lines.get(+l.a);
    if(item){
      if(sendUnit366(l.unite)!==sendUnit366(articles.get(+l.a).unite)){
        item.qty=0;issues.push((l.nom||'Article '+l.a)+' · unité modifiée, ressaisissez la quantité');
      }else item.qty=+l.acc;
      item.detail=l.detail||'';
    }
    else issues.push((l.nom||'Article '+l.a)+' · ligne indisponible du brouillon');
  }
  const existingBon=b=>`<button class="btn" type="button" data-bon="${+b.id}">${E(b.numero)} · ${E(DOT_ST[b.statut]?.[0]||b.statut)} ›</button>`;
  const anchor=rows.find(b=>lines.get(+b.article_id)?.max>0)||root;
  const title=linked?'Servir '+E(sendRef366(root)):'Envoi libre';
  const defaultNature=doc?.nature||(root?.urgence==='urgente'?'Urgence':'Complément');
  const marker=crypto.randomUUID?.()||'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,k=>{
    const r=crypto.getRandomValues(new Uint8Array(1))[0]&15;
    return (k==='x'?r:r&3|8).toString(16);
  });
  let busy=false,check=null;
  mount(header(title)+'<div class="s366-editor">'+
    (doc?`<div class="m">Bon ${E(doc.numero)}${doc.statut==='refuse'?' · Refusé · '+E(doc.commentaire||''):''}</div>`:'')+
    (linked?`<div class="m">${E(root.magasins?.nom||'Aéroport')} · ${E(root.demandeur_nom)}${root.motif?' · '+E(root.motif):''}</div>`:'')+
    (reserved.length?'<div class="s366-alert">Un bon est déjà en préparation. Ouvrez-le pour continuer.</div>':'')+
    (existing.length?`<details open><summary>Bons déjà liés (${existing.length})</summary><div class="s366-stack">${existing.map(existingBon).join('')}</div></details>`:'')+
    (issues.length?`<div class="s366-alert">Lignes à vérifier, exclues de l’envoi<div>${issues.map(E).join('<br>')}</div></div>`:'')+
    (linked?'<div class="row"><small>Seul le solde approuvé est proposé.</small><button class="btn" type="button" data-all>Servir le disponible</button></div>':
      '<div class="s366-select"><label>Article<select data-article></select></label><button class="btn" type="button" data-add>+ Ajouter</button></div>')+
    '<div class="s366-lines"></div><div data-dup></div>'+
    `<details class="s366-config"><summary>Préparation · <span data-nature-name>${E(defaultNature)}</span></summary>
      <div class="s366-meta"><label>Nature<select data-nature>${rxSel(DOT_NAT,defaultNature)}</select></label>
      <label>Date<input type="date" data-date value="${E(doc?.jour||today())}"></label>
      <label>Effectif servi<input type="number" min="0" data-staff value="${E(doc?.effectif??'')}"></label></div>
      </details>
      <label data-reason>Motif du service partiel<input maxlength="300" value="${E(doc?.motif_ecart||'')}" placeholder="Préciser le motif"></label>
      <div class="s366-foot">
        <div role="status" data-info></div>
        <div class="row"><button class="btn" type="button" data-draft>Brouillon</button><button class="btn p" type="button" data-review>Vérifier l’envoi →</button></div>
      </div>
      <div data-more class="row">${!doc?'<button class="btn" type="button" data-switch>'+ (linked?'Autre besoin':'Servir un besoin')+'</button><button class="btn" type="button" data-other>Autres destinations</button>':''}</div></div><section data-check hidden></section>`,
      previous||doc||!linked?back:()=>sendNeeds366());
  const field=q=>find('[data-'+q+']'),reason=find('[data-reason] input'),alert=field('info');
  let manualReason=!!reason.value;
  reason.oninput=()=>{manualReason=true;refresh();};
  field('nature').onchange=()=>{field('nature-name').textContent=field('nature').value;refresh();};
  field('date').oninput=field('staff').oninput=()=>refresh();
  if(field('switch'))field('switch').onclick=()=>sendNeeds366();
  if(field('other'))field('other').onclick=async()=>{await dotLoad();if(current())dotForm(null,null,true);};
  if(field('all'))field('all').onclick=()=>{for(const l of lines.values())l.qty=l.max;rebuild();};
  host.querySelectorAll('[data-bon]').forEach(el=>el.onclick=()=>dotVoir(+el.dataset.bon));
  if(!linked){
    field('add').onclick=()=>{const id=+field('article').value;if(!id)return;freeLine(id);rebuild();};
  }
  function rebuild(){
    if(!linked){
      const choices=Array.from(articles.values()).filter(a=>!lines.has(+a.id)).map(a=>[a.id,a.nom+' · '+(stock.get(+a.id)||0)+' '+a.unite]);
      field('article').innerHTML=rxSel(choices);
      field('add').disabled=!choices.length;
    }
    find('.s366-lines').innerHTML=Array.from(lines.values(),l=>{
      const a=articles.get(l.id),item=E(a.nom),quota=quotas.get(l.id);
      return `<section class="s366-line" data-line="${l.id}">
        <div><b>${item}</b> <small>${E(a.unite)}${quota?' · quota '+sendQ366(quota):''}</small>
          ${l.notes.length?'<div class="m">'+l.notes.map(E).join(' · ')+'</div>':''}
          ${l.reserved?'<div class="m">'+sendQ366(l.reserved)+' déjà en préparation</div>':''}
          ${l.transit?'<div class="m">'+sendQ366(l.transit)+' en route</div>':''}
          ${l.gap?'<div class="m">'+sendQ366(l.gap)+' en écart</div>':''}
          ${rxDetail(a,l.detail||'')}</div>
        <div class="s366-values">
          ${linked?'<span>À servir<b>'+sendQ366(l.need)+'</b></span>':''}
          <span>Ville<b>${sendQ366(l.stock)}</b></span>
          <label>À envoyer<span class="s366-num">
            <button type="button" class="btn" data-minus aria-label="Diminuer · ${item}">−</button>
            <input type="number" inputmode="decimal" min="0" step="0.001" max="${l.max}" aria-label="À envoyer · ${item}" value="${l.qty??''}">
            <button type="button" class="btn" data-plus aria-label="Augmenter · ${item}">+</button>
          </span></label>
          ${linked?'<span>Reste<b data-remain></b></span>':'<button class="btn" type="button" data-remove aria-label="Retirer · '+item+'">✕</button>'}
        </div><div class="s366-error" hidden></div>
      </section>`;
    }).join('');
    host.querySelectorAll('[data-line]').forEach(row=>{
      const l=lines.get(+row.dataset.line),num=row.querySelector('.s366-num input');
      const adjust=step=>{l.qty=Math.min(l.max,Math.max(0,rxRound((+l.qty||0)+step)));num.value=l.qty;refresh();};
      num.oninput=()=>{l.qty=num.valueAsNumber;refresh();};
      row.querySelector('[data-minus]').onclick=()=>adjust(-1);
      row.querySelector('[data-plus]').onclick=()=>adjust(1);
      if(!linked)row.querySelector('[data-remove]').onclick=()=>{lines.delete(l.id);rebuild();};
      const memo=row.querySelector('.rxMemo');
      memo.oninput=()=>{l.detail=memo.value;};
    });
    refresh();
  }
  function refresh(){
    let invalid=false,partial=false,short=false,validate=field('nature').value==='Urgence',positive=0;
    const payload=[];
    for(const l of lines.values()){
      const row=find('[data-line="'+l.id+'"]'),q=l.qty,problem=row.querySelector('.s366-error');
      const conflict=articles.get(l.id).unitConflict366,wrong=conflict||!sendWorth366(q)||q>l.max;
      problem.hidden=!wrong;
      problem.textContent=conflict?'Vérifiez les unités Ville et réserve.':wrong?'Quantité attendue de 0 à '+sendQ366(l.max)+' '+articles.get(l.id).unite+'.':'';
      row.querySelector('.s366-num input').setAttribute('aria-invalid',String(wrong));
      row.querySelector('[data-minus]').disabled=!(q>0);
      row.querySelector('[data-plus]').disabled=q>=l.max;
      if(linked){
        const rest=row.querySelector('[data-remain]');
        rest.textContent=wrong?'—':sendQ366(rxRound(l.need-q));
        rest.className=l.need>q?'s366-wait':'s366-done';
        if(q<l.need)partial=true;
        if(l.stock<l.need)short=true;
      }
      if(wrong)invalid=true;
      if(q>0&&!wrong){
        ++positive;
        const quota=quotas.get(l.id);
        if(quota>0&&q>quota)validate=true;
        payload.push({a:l.id,unite:articles.get(l.id).unite,detail:l.detail||'',dem:linked?l.need:q,acc:q});
      }
    }
    if(!manualReason)reason.value=partial&&short?'Stock Ville insuffisant':'';
    field('reason').hidden=!partial&&!reason.value;
    if(!linked){
      const duplicate=needs.find(b=>lines.get(+b.article_id)?.qty>0);
      const similar=history.filter(b=>!b.besoin_id&&(b.lignes||[]).some(l=>lines.get(+l.a)?.qty>0));
      const dup=field('dup');
      dup.innerHTML=(duplicate?`<div class="s366-alert">Un article figure aussi sur ${E(sendRef366(duplicate))}. L’envoi libre ne réduit pas ce besoin. <button type="button" class="btn" data-link>Servir ce besoin</button></div>`:'')+
        (similar.length?`<details class="s366-alert"><summary>Articles aussi présents sur ${similar.length} bon(s) en cours</summary><div class="s366-stack">${similar.map(existingBon).join('')}</div></details>`:'');
      if(field('link'))field('link').onclick=()=>sendOpen366(duplicate.id);
      dup.querySelectorAll('[data-bon]').forEach(el=>el.onclick=()=>dotVoir(+el.dataset.bon));
    }
    const inputError=reserved.length?'Reprenez le bon existant.':invalid?'Corrigez les quantités signalées.':!positive?(linked?'Aucune quantité disponible à envoyer.':'Ajoutez un article et précisez la quantité.'):!field('date').value||!field('staff').validity.valid?'Vérifiez la date et l’effectif.':'';
    const missing=partial&&!reason.value.trim();
    alert.textContent=inputError||(missing?'Indiquez le motif du service partiel.':(partial?'Envoi partiel · Le solde reste ouvert. ':'')+(validate?'Validation requise avant l’expédition.':'Le stock sera débité à l’expédition.'));
    field('draft').disabled=!!inputError||busy;
    field('review').disabled=!!inputError||missing||busy;
    return {payload,invalid:!!inputError,missing,validate,partial};
  }
  function prepare(saveDraft){
    if(!current()||busy)return;
    const v=refresh();if(v.invalid||!saveDraft&&v.missing)return;
    const p={jour:field('date').value,nature:field('nature').value,source_id:3,dest_id:1,mois:'',effectif:field('staff').value,
      besoin_id:anchor?String(anchor.id):'',motif_ecart:reason.value.trim(),lignes:v.payload,request_id:marker};
    if(saveDraft)return commit(p,false);
    host.querySelector('.s366-editor').hidden=true;
    check=field('check');check.hidden=false;
    check.innerHTML=`<h3>Vérifier l’envoi</h3><div class="m">${E(p.nature)} · ${E(fd(p.jour))}</div>
      ${p.lignes.map(x=>`<div class="s366-review"><strong>${E(articles.get(x.a).nom)}${x.detail?'<small>'+E(x.detail)+'</small>':''}</strong><span>${sendQ366(x.acc)} ${E(articles.get(x.a).unite)}<small>Ville · ${sendQ366(stock.get(x.a))} → ${sendQ366(rxRound(stock.get(x.a)-x.acc))}</small></span></div>`).join('')}
      ${p.motif_ecart?'<p>'+E(p.motif_ecart)+'</p>':''}
      <p class="m">${v.validate?'L’envoi devra être validé avant signature.':'Le bon s’ouvrira pour signature du magasinier. Aucun mouvement avant l’expédition.'}</p>
      <div role="status" class="s366-error"></div>
      <div class="row"><button type="button" class="btn" data-edit>Modifier</button><button type="button" class="btn p" data-commit>${v.validate?'Soumettre à validation':'Préparer le bon'}</button></div>`;
    field('edit').onclick=()=>{check.hidden=true;find('.s366-editor').hidden=false;$('#mf').scrollTop=0;};
    field('commit').onclick=()=>commit(p,true);$('#mf').scrollTop=0;
  }
  async function commit(p,submit){
    if(!current()||busy)return;
    busy=true;
    const controls=[...host.querySelectorAll('input,button,select')].filter(x=>!x.disabled);
    controls.forEach(x=>x.disabled=true);
    const status=submit?check.querySelector('[role=status]'):alert;
    status.textContent='Enregistrement…';
    try{
      const {data,error}=await sb.rpc('appro_preparer366',{p_id:doc?.id||null,p,p_soumettre:submit});
      if(error||!(+data>0)){
        if(!current())return;
        if(error?.code==='P0001'){
          controls.forEach(x=>x.disabled=false);busy=false;
          status.textContent=error.message;return;
        }
        throw Error('Résultat inconnu');
      }
      if(!current())return;
      status.textContent='Bon enregistré.';
      try{await rxSaveDetails(p.lignes);}catch{}
      if(!current())return;
      mdClose();toast(submit?'Bon préparé. Vérifiez son statut avant expédition.':'Brouillon enregistré.');
      try{await dotLoad();if(cycle===sendCycle366&&uid===UID&&nav===NAV&&sendAllowed366()){draw();if(submit)await dotVoir(+data);}}
      catch{toast('Bon enregistré. Consultez le suivi des envois.');}
    }catch{
      if(!current())return;
      status.textContent='Enregistrement non confirmé. Vérifiez les bons existants avant toute nouvelle saisie.';
      find('[data-close]').disabled=false;
    }
  }
  field('review').onclick=()=>prepare(false);field('draft').onclick=()=>prepare(true);
  rebuild();
}
