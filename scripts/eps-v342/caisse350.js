// Encaissements du compte paie. Le mois d’affectation reste celui de la paie affichée.
const modesCaisse350=new Map([['cheque','Chèque'],['virement','Virement'],['cash','Cash'],['autre','Autre']]);

function centimesCaisse350(value){
  const text=String(value??'').trim();
  if(!/^(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:[,.]\d{1,2})?$/.test(text))return null;
  const [units,fraction='']=text.replace(/\s/g,'').split(/[,.]/);
  const cents=Number(units)*100+Number(fraction.padEnd(2,'0'));
  return cents>0&&cents<1e12?cents:null;
}

function ligneCaisse350(x){
  const cents=centimesCaisse350(x.montant),par=x.par.trim(),date=x.date,mode=x.mode;
  const fail=(champ,message)=>{throw Object.assign(Error(message),{champ})};
  if(cents===null)fail('montant','Indiquez un montant positif inférieur à 10 milliards de MRU, avec deux décimales au maximum.');
  const day=new Date(date+'T00:00:00Z');
  if(!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(day.getTime())||day.toISOString().slice(0,10)!==date)
    fail('date','Renseignez la date de l’encaissement.');
  if(!par||par.length>120)fail('par','Complétez le champ « Par » (120 caractères maximum).');
  if(!modesCaisse350.has(mode))fail('mode','Choisissez le mode d’encaissement.');
  const precision_mode=mode==='autre'?x.precision_mode.trim():null;
  if(mode==='autre'&&(!precision_mode||precision_mode.length>120))
    fail('precision_mode','Précisez le mode d’encaissement (120 caractères maximum).');
  return {...(x.id?{id:x.id}:{}),montant:cents/100,date,par,mode,precision_mode};
}

function encaissement350(x,can){
  const field=(name,attrs='')=>`<input data-champ="${name}" ${attrs} value="${E(x[name]??'')}" autocomplete="off">`;
  const details=`<div class="c350grid">
    <label>Montant (MRU)${field('montant','inputmode="decimal" placeholder="0,00" required')}</label>
    <label>Date${field('date','type="date" required')}</label>
    <label>Par${field('par','maxlength="120" placeholder="Nom" required')}</label>
    <label>Mode<select data-champ="mode" required>
      <option value="">Choisir…</option>${[...modesCaisse350].map(([key,text])=>`<option value="${key}"${x.mode===key?' selected':''}>${text}</option>`).join('')}
    </select></label>
    <label data-precision ${x.mode==='autre'?'':'hidden'}>Précisez le mode${field('precision_mode','maxlength="120"')}</label>
  </div>`;
  const view=()=>`<div class="row"><strong>${E(Number(x.montant).toLocaleString('fr-FR'))} MRU</strong><b>${E(fd(x.date))}</b></div>
    <div>${E(x.par)} · ${E(modesCaisse350.get(x.mode))}${x.mode==='autre'?' · '+E(x.precision_mode):''}</div>`;
  return `<section data-entree="${E(x.id||'')}">${can?`<div class="row"><b data-num></b>
    <button type="button" class="btn" data-retirer>Retirer</button></div>${details}`:view()}</section>`;
}

async function editCaisse350(button){
  if(button.disabled||VUE||CPY||PSEL!=='tout'||!cpRead339()||!cpVisible337())return;
  const id=cpId337(),mois=month342(),uid=UID,role=ME.role;
  const current=()=>uid===UID&&role===ME?.role&&!VUE&&!CPY&&PSEL==='tout'&&cpRead339()&&cpVisible337()&&id===cpId337()&&mois===month342();
  button.disabled=true;
  try{
    await cpIdle337();
    if(!current())return;
    const d=await readCaisse350(mois);
    if(!current()||$('#md').classList.contains('on'))return;
    const can=d.modifiable===true&&!d.ferme;
    const fmt=cents=>(cents/100).toLocaleString('fr-FR')+' MRU';
    const initial=can&&!d.lignes.length?[{}]:d.lignes;
    mdOpen(`<div id="caisse350" role="dialog" aria-labelledby="title350" aria-modal="true">
      <style>
      #mf:has(#caisse350){max-width:810px;scroll-padding-block:12px 118px}
      #caisse350{min-width:0;overflow-wrap:anywhere;font-size:14px}
      #caisse350 h2{font-size:19px;line-height:1.25;margin:0 0 2px}
      #caisse350 .c350head{flex-wrap:nowrap;margin-bottom:14px}
      #caisse350 .btn{font-size:14px;min-height:42px;padding:8px 12px}
      #caisse350 .btn:disabled{opacity:.55;cursor:default}
      #caisse350 section{border:1px solid var(--b);border-radius:13px;padding:12px;margin-bottom:10px}
      #caisse350 [data-num]{font-size:14px;color:var(--t)}
      #caisse350 [data-retirer]{border:0;color:var(--red);font-size:13px;min-height:36px;margin:-6px -6px 0 0}
      #caisse350 .c350grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(166px,1fr) minmax(0,1.35fr) minmax(0,1fr);gap:9px}
      #caisse350 label{font-size:13px;color:var(--m);margin:0;min-width:0}
      #caisse350 [data-precision]{grid-column:1/-1}
      #caisse350 [hidden]{display:none}
      #caisse350 :is(input,select){display:block;margin:4px 0 0;width:100%;min-width:0;font-size:16px;font-weight:500;height:44px;padding:6px 8px}
      #caisse350 [aria-invalid=true]{border-color:var(--red)}
      #caisse350 #add350{color:var(--p);background:var(--pl);border-color:transparent}
      #caisse350 .c350foot{position:sticky;bottom:0;z-index:1;background:var(--s);border-top:1px solid var(--b);margin-top:14px;padding-top:10px;box-shadow:0 12px 0 10px var(--s)}
      #caisse350 #total350{display:block;font-size:20px;font-variant-numeric:tabular-nums}
      #caisse350 #error350{color:var(--red);font-weight:600}
      #caisse350 #error350:not(:empty){margin-bottom:8px}
      @media(max-width:800px){#caisse350 .c350grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media(max-width:390px){#caisse350 .c350grid{grid-template-columns:minmax(0,1fr) minmax(145px,1fr)}#caisse350 :is(select,input){padding-inline:4px}}
      @media(max-width:345px){#caisse350 .c350grid{grid-template-columns:minmax(0,1fr)}}
      </style>
      <div class="row c350head"><div><h2 id="title350">Alimentation de caisse</h2>
        <div class="m">Compte paie · ${E(period342(mois))}</div></div>
        <button class="btn" type="button" id="no">Fermer</button></div>
      ${!can?`<p class="m">${d.ferme?'Paie validée. ':''}Consultation seule.</p>`:''}
      <div id="entries350">${initial.map(x=>encaissement350(x,can)).join('')}</div>
      <p class="m" id="empty350" ${initial.length?'hidden':''}>Aucun encaissement pour ce mois.</p>
      ${can?'<button type="button" class="btn" id="add350">+ Encaissement</button>':''}
      <div class="c350foot"><div role="alert" id="error350"></div>
      <div class="row"><div><span class="m">Total encaissé</span>
      <strong id="total350" aria-live="polite">${fmt(d.lignes.reduce((sum,x)=>sum+Math.round(x.montant*100),0))}</strong></div>
      ${can?'<button type="button" class="btn p" id="save350" disabled>Enregistrer</button>':''}</div></div>
    </div>`);
    const root=$('#caisse350'),close=$('#no');
    $('#mf').scrollTop=0;
    close.onclick=mdClose;
    if(!can)return;
    const list=$('#entries350'),add=$('#add350'),save=$('#save350'),err=$('#error350'),empty=$('#empty350'),total=$('#total350');
    const active=()=>root.isConnected&&$('#md').classList.contains('on')&&current();
    const rows=()=>[...list.children];
    let busy=false,dirty=false;
    const field=(row,key)=>row.querySelector('[data-champ="'+key+'"]');
    function refresh(){
      const entries=rows();
      let cents=0;
      for(const row of entries){
        const val=field(row,'montant').value;
        if(val.trim())cents+=centimesCaisse350(val)??NaN;
      }
      total.textContent=Number.isSafeInteger(cents)?fmt(cents):'—';
      save.disabled=busy||!dirty;
      add.disabled=busy||entries.length>=500;
      empty.hidden=entries.length>0;
    }
    function number(){
      rows().forEach((row,i)=>{
        row.querySelector('[data-num]').textContent='Encaissement '+(i+1);
        row.querySelector('[data-retirer]').setAttribute('aria-label','Retirer l’encaissement '+(i+1));
      });
      refresh();
    }
    function changed(e){
      if(busy)return;
      err.textContent='';
      e.target.removeAttribute('aria-invalid');
      if(e.target.dataset.champ==='mode'){
        const row=e.target.closest('[data-entree]'),other=e.target.value==='autre';
        row.querySelector('[data-precision]').hidden=!other;
        field(row,'precision_mode').required=other;
      }
      dirty=true;
      refresh();
    }
    list.oninput=list.onchange=changed;
    list.onclick=e=>{
      const remove=e.target.closest('[data-retirer]');
      if(!remove||busy)return;
      const row=remove.closest('[data-entree]');
      if(row.dataset.entree&&!confirm('Retirer cet encaissement du compte paie de '+period342(mois)+' ? La suppression prendra effet à l’enregistrement.'))return;
      row.remove();dirty=true;err.textContent='';number();
    };
    add.onclick=()=>{
      if(add.disabled||busy)return;
      list.insertAdjacentHTML('beforeend',encaissement350({},true));
      err.textContent='';number();field(list.lastElementChild,'montant').focus();
    };
    close.onclick=()=>{if(!busy&&(!dirty||confirm('Fermer sans enregistrer les modifications ?')))mdClose()};
    number();
    save.onclick=async()=>{
      if(busy||save.disabled)return;
      if(!active()){err.textContent='Rechargez la période avant d’enregistrer.';return}
      const lines=[];
      for(const row of rows()){
        const values={id:row.dataset.entree};
        for(const el of row.querySelectorAll('[data-champ]'))values[el.dataset.champ]=el.value;
        try{lines.push(ligneCaisse350(values))}catch(e){
          err.textContent='Encaissement '+(lines.length+1)+' · '+e.message;
          const el=field(row,e.champ);
          if(el){el.setAttribute('aria-invalid','true');el.focus()}
          return;
        }
      }
      const controls=[...root.querySelectorAll('input,select,button')];
      busy=true;controls.forEach(el=>el.disabled=true);save.textContent='Enregistrement…';err.textContent='';
      try{
        await saveCaisse350(mois,d.version,lines);
        if(active()){mdClose();toast('Alimentation de caisse enregistrée · '+period342(mois));void actualiserSolde355()}
      }catch(e){err.textContent=e.message||'Enregistrement impossible. Vérifiez le mois et réessayez.'}
      finally{busy=false;controls.forEach(el=>el.disabled=false);save.textContent='Enregistrer';refresh()}
    };
  }catch(e){if(current())toast(e.message)}
  finally{button.disabled=false}
}
