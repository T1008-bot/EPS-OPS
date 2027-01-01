// Pointage des versements déjà effectués. Aucun appel à la validation mensuelle ici.
const vueSuivi362=(()=>{
  const key=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const cents=n=>{
    const c=Math.round((Number(n??0)+Number.EPSILON)*100);
    if(!Number.isSafeInteger(c))throw Error('Montant de suivi incorrect. Rechargez la paie.');
    return c;
  };
  const fmt=n=>(n/100).toLocaleString('fr-FR',{maximumFractionDigits:2}).replaceAll('\u202f','\u00a0');
  const mru=n=>fmt(n)+' MRU';
  const option=(v,title)=>`<option value="${E(v)}">${E(title)}</option>`;
  const unique=values=>[...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr',{numeric:true}));
  const labels={nc:'Encadrement nettoyage',mc:'Encadrement manutention',drv:'Chauffeurs',ops:'Opérations',
    dir:'Direction et administration',an:'ASECNA Nettoyage',am:'ASECNA Manutention'};
  function equipe(x){
    const bloc=pBloc(x),g=groupePaie362(x,bloc);
    const service=({ops:'Manutention',manut:'Manutention',nett:'Nettoyage',asecna:'ASECNA'})[bloc]||'Sites ville';
    const groupe=/^[nm]\d$/.test(g)?g.toUpperCase():labels[g]||pGrp(x);
    return {service,groupe};
  }
  function ligne(x,salaire,phone){
    const cle=String((salaire?x.cle:x.code)??'');
    if(!cle)throw Error('Identifiant de suivi manquant. Rechargez la paie.');
    const nom=(salaire?x.nom:x.libelle)||cle;
    const brut=cents(salaire?x.net:x.montant),prevu=Math.max(0,brut);
    const enregistre=cents(x.realise),motif=String(x.motif||'').trim();
    const conflit=!!x.conflit||enregistre<0||enregistre>prevu||(salaire&&enregistre>0&&enregistre!==prevu);
    const realise=conflit?0:enregistre,reste=prevu-realise;
    const statut=conflit?'conflit':!prevu?'nul':!reste?'paye':realise?'partiel':motif?'bloque':'attente';
    const verrou=!salaire&&['payee','annulee'].includes(x.statut);
    const tel=(salaire?x.tel||phone(x):x.tel||expContact346(x.note).tel)||'';
    const {service,groupe}=salaire?equipe(x):{service:'',groupe:''};
    const auto=String(x.automatique||'').trim();
    const obs=String(x.observation||'').trim();
    const grille=String(x.observationGrille??'').trim();
    const detail=[grille&&grille!==auto&&grille!==motif?grille:'',obs&&!motif&&!auto&&obs!==grille?obs:auto].filter(Boolean).join(' · ');
    const ident=salaire?[x.matricule,service].filter(Boolean).join(' · '):[x.fournisseur,x.facture?'Facture '+x.facture:''].filter(Boolean).join(' · ');
    return {cle,nom,ident,tel,brut,prevu,realise,reste,enregistre,salaire,conflit,motif,detail,statut,verrou,service,groupe,
      recherche:key([nom,ident,tel,groupe,x.fonction,detail,motif].join(' '))};
  }
  function synthese(lignes){
    const t={prevu:0,realise:0,reste:0,nb:0,paye:0,partiel:0,conflit:0};
    for(const r of lignes){
      if(r.conflit)t.conflit++;
      if(!r.prevu)continue;
      t.nb++;
      t.prevu+=r.prevu;t.realise+=r.realise;t.reste+=r.reste;
      if(r.statut==='paye')t.paye++;
      if(r.statut==='partiel')t.partiel++;
    }
    t.taux=t.prevu?Math.round(t.realise*1000/t.prevu)/10:0;
    if(t.reste>0)t.taux=Math.min(99.9,t.taux);
    return t;
  }
  function equipes(lignes,service){
    const choices=lignes.filter(r=>!service||r.service===service).map(r=>r.groupe);
    return unique(choices).filter(g=>service==='Nettoyage'?/^N[1-4]$/.test(g):service==='Manutention'?/^M[1-3]$/.test(g):true);
  }
  function match(r,statut){
    return !statut||r.statut===statut||(statut==='du'&&r.reste>0);
  }
  function montant(v,max){
    const s=String(v??'').trim();
    if(!/^(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:[,.]\d{1,2})?$/.test(s))return null;
    const n=Number(s.replace(/\s/g,'').replace(',','.'));
    const c=Math.round(n*100);
    return Number.isSafeInteger(c)&&c<=max?c:null;
  }
  function progression(t,global){
    const box=(label,n,style='')=>`<div>${label}<b class="${style}">${fmt(n)} <small>MRU</small></b></div>`;
    return `<div class="sp362progress"><div class="sp362row">Avancement ${global?'du mois':'de la sélection'}<b>${t.taux.toLocaleString('fr-FR')} %</b></div>
      <div class="sp362track" role="progressbar" aria-label="Montant réalisé" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${t.taux}"><div style="width:${t.taux}%"></div></div>
      <div class="sp362tags"><span>${t.paye}/${t.nb} lignes soldées</span><span>${t.partiel} partielle${t.partiel===1?'':'s'}</span><span>${t.nb-t.paye-t.partiel} en attente</span></div>
      </div><div class="sp362figures">${box('Total prévu',t.prevu)}${box('Réalisé',t.realise,'sp362ok')}${box('Reste à payer',t.reste,t.reste?'sp362warn':'sp362ok')}</div>`;
  }
  function row(r,i,modifiable,historique){
    const can=modifiable&&!r.verrou;
    const action=(op,txt,style='')=>`<button type="button" class="${style}" data-op="${op}" data-index="${i}" aria-label="${E(txt+' · '+r.nom)}">${E(txt)}</button>`;
    const title=`<b>${E(r.nom)}</b><small>${E(r.ident)}</small>`;
    const phone=`<td class="sp362phone">${E(r.tel)||'—'}</td>`;
    const conflict=r.conflit?`<div class="sp362warn">À vérifier · ${mru(r.enregistre)} enregistrés hors total</div>`:'';
    const detail=r.detail?`<div class="sp362detail">${E(r.detail)}</div>`:'';
    const canNote=can&&r.reste&&!r.conflit;
    const note=conflict+detail+(canNote?action('note',r.motif||(r.salaire?'Ajouter un motif':'Ajouter une observation'),r.motif?'sp362warn':'sp362edit'):
      r.motif?`<div class="sp362warn">${E(r.motif)}</div>`:'');
    const correct=can?action('corriger','Vérifier','sp362correct'):'À vérifier';
    if(r.salaire){
      const paid=r.statut==='paye';
      const field=historique?'—':r.conflit?correct:!r.prevu?'0 · Non dû':
        `<label class="sp362check ${paid?'sp362ok':''}"><input type="checkbox" data-op="pointer" data-index="${i}" aria-label="Paiement de ${E(r.nom)}" ${paid?'checked':''} ${can?'':'disabled'}>${paid?fmt(r.realise):'À payer'}</label>`;
      return `<tr><td class="sp362name">${title}</td><td class="sp362team"><span>${E(r.groupe)}</span></td>
        <td class="sp362num" data-title="Net estimé">${fmt(r.brut)}</td><td data-title="Réalisé">${field}</td>
        <td class="sp362obs">${note}</td>${phone}</tr>`;
    }
    const paid=r.statut==='paye';
    const inconnu=historique&&!r.realise;
    const done=inconnu?'—':r.conflit?correct:`<div class="sp362amount">
      ${can&&r.prevu?action('montant',fmt(r.realise)+' ✎','sp362edit'):fmt(r.realise)}
      ${paid?'<span class="sp362ok">Soldé</span>':can&&r.prevu?action('solder','Solder','sp362settle'):''}</div>`;
    return `<tr><td class="sp362name">${title}${note}</td>
      <td class="sp362num" data-title="Prévu">${fmt(r.brut)}</td>
      <td class="sp362num" data-title="Réalisé">${done}</td>
      <td class="sp362num" data-title="Reste à réaliser"><span class="${r.reste||r.conflit?'sp362warn':'sp362ok'}">${inconnu?'—':r.conflit?'À vérifier':fmt(r.reste)}</span></td>${phone}</tr>`;
  }

  async function ouvrir(button){
    if(button.disabled||!suiviVisible362()||!cpVisible337())return;
    const uid=UID,role=ME?.role,id=cpId337(),mois=month342(),global=PSEL==='tout';
    const courant=()=>uid===UID&&role===ME?.role&&!!PAIE&&id===cpId337()&&cpVisible337()&&suiviVisible362()&&!cpError337;
    const cible=button.dataset.dep??button.dataset.cle;
    let salaires=button.dataset.dep==null,focus=cible,filtre='',busy=false,etat,rows;
    const md=$('#md'),mf=$('#mf'),dansModale=mf.contains(button);
    button.disabled=true;
    let rev,copie;
    try{
      await cpIdle337();
      if(!courant())throw Error('Rechargez la paie avant le suivi.');
      rev=cpRev337;copie=CPD;
      etat=await chargerSuivi362();
      if(!courant()||rev!==cpRev337||copie!==CPD||etat.mois!==mois)throw Error('La paie a changé. Rouvrez le suivi.');
      if(dansModale!==md.classList.contains('on')||(dansModale&&!mf.contains(button)))return;
    }catch(e){
      if(UID===uid)toast(e.message||'Suivi indisponible. Rechargez la paie.');
      return;
    }finally{button.disabled=false}
    const actual=()=>courant()&&rev===cpRev337&&copie===CPD;
    mdOpen(`<div id="suivi362" role="dialog" aria-modal="true" aria-labelledby="sp362title">
      <div class="sp362head">
        <button type="button" id="no"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Retour à la paie</button>
        <div class="sp362row"><div><h2 id="sp362title">Suivi de paie</h2><small>${E(period342(mois))} · ${E(global?'Tous les sites':pSelLab())}</small></div>
        <button type="button" id="sp362export" data-a="paiexls">PDF / Excel</button></div>
      </div>
      <div id="sp362summary" aria-live="polite"></div>
      <div id="sp362notice"></div>
      <div class="sp362list">
        <div id="sp362tabs"></div><div id="sp362states"></div>
        <div id="sp362filters">
          <div class="sp362search"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Zm-2 5 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><input id="sp362q" type="search" autocomplete="off" aria-label="Rechercher"></div>
          <select id="sp362service" aria-label="Service"></select><select id="sp362team" aria-label="Équipe"></select>
          <span id="sp362count" aria-live="polite"></span>
        </div>
        <div id="sp362focus"></div>
        <div id="sp362table"></div>
        <div id="sp362hint"></div>
      </div>
      <dialog id="sp362dialog" aria-labelledby="sp362caption"></dialog>
    </div>`);
    const root=$('#suivi362'),get=token=>root.querySelector('#sp362'+token);
    const dlg=get('dialog'),q=get('q'),service=get('service'),team=get('team'),tabs=get('tabs');
    const historique=()=>etat.ferme&&etat.version==='0';
    const editable=()=>etat.modifiable===true&&!etat.ferme&&role==='responsable_comptabilite';
    const active=()=>root.isConnected&&md.classList.contains('on');
    function leave(){
      watch.disconnect();
      if(dlg.open)dlg.close();
      if(root.isConnected){mdClose();root.remove()}
    }
    // Fermer aussi sur Retour du téléphone, changement de compte, période ou rubrique.
    const watch=new MutationObserver(()=>{
      if(!active()||!actual())leave();
    });
    watch.observe(md,{attributes:true,attributeFilter:['class']});
    watch.observe(mf,{childList:true});
    if($('#mn'))watch.observe($('#mn'),{childList:true});
    function guard(){
      if(active()&&actual())return true;
      leave();
      if(uid===UID)toast('La paie a changé. Rouvrez le suivi.');
      return false;
    }
    function reset(){
      filtre='';focus=null;q.value='';service.value='';team.value='';
      update();
    }
    function update(){
      const phone=cpPhones346(AG);
      const sal=etat.salaires.map(x=>ligne(x,true,phone));
      const dep=global?etat.depenses.filter(x=>x.statut!=='annulee'&&(x.montant>0||x.realise||x.conflit)).map(x=>ligne(x,false)):[];
      if(!global)salaires=true;
      rows=salaires?sal:dep;
      const t=synthese(sal.concat(dep));
      get('summary').hidden=!!historique();
      get('summary').innerHTML=historique()?'':progression(t,global);
      get('notice').innerHTML=(historique()?'<div class="sp362old"><b>Paie validée avant la mise en place du suivi</b><br>Consultation seule. Un zéro ou un montant non renseigné ne signifie pas qu’un paiement reste dû.</div>':editable()?'':'<div>Consultation seule</div>')+
        (!global?'<div>Pour suivre les dépenses particulières, ouvrez « Tous les sites ».</div>':'')+
        (t.conflit?`<div class="sp362warn">${t.conflit} ligne${t.conflit>1?'s':''} à vérifier. Montants réalisés exclus des totaux jusqu’à correction.</div>`:'');
      const tab=(v,txt,n)=>`<button type="button" data-tab="${v}" aria-pressed="${v===salaires}">${txt} <span>${n}</span></button>`;
      tabs.innerHTML=tab(true,'Salaires',sal.length)+(global?tab(false,'Dépenses particulières',dep.length):'');
      q.placeholder=salaires?'Nom ou matricule':'Désignation';
      service.hidden=team.hidden=!salaires;
      const old=service.value;
      service.innerHTML=option('','Tous les services')+unique(sal.map(r=>r.service)).map(s=>option(s,s)).join('');
      if(sal.some(r=>r.service===old))service.value=old;
      get('hint').textContent=(editable()?(salaires?'Cochez Réalisé uniquement après le versement. ':'Saisissez le cumul déjà versé ou utilisez Solder. Le pointage ne règle aucune facture fournisseur. '):'')+
        (!historique()&&salaires?'Les salaires sans montant dû sont exclus du décompte. ':'')+'Les exports portent sur tout le périmètre de paie sélectionné.';
      options();
    }
    function options(){
      const old=team.value,choices=equipes(rows,service.value);
      team.innerHTML=option('','Toutes les équipes')+choices.map(t=>option(t,t)).join('');
      if(choices.includes(old))team.value=old;
      render();
    }
    function render(){
      const term=key(q.value.trim());
      const base=rows.filter(r=>(focus==null||r.cle===focus)&&r.recherche.includes(term)&&
        (!salaires||((!service.value||service.value===r.service)&&(!team.value||team.value===r.groupe))));
      const states=[['','Tous'],['du','À payer'],['paye',salaires?'Déjà payés':'Soldées'],['bloque','Blocage'],salaires?['nul','Sans versement']:['partiel','Partiel']];
      if(rows.some(r=>r.conflit)||filtre==='conflit')states.push(['conflit','À vérifier']);
      get('states').innerHTML=historique()?'':states.map(([k,label])=>`<button type="button" data-state="${k}" aria-pressed="${filtre===k}">${label} <b>${base.filter(r=>match(r,k)).length}</b></button>`).join('');
      const visible=base.filter(r=>match(r,filtre)),s=synthese(visible);
      get('count').textContent=visible.length+' ligne'+(visible.length===1?'':'s')+' · MRU';
      get('focus').innerHTML=focus==null?'':'<button type="button" data-clear>Afficher toutes les lignes ×</button>';
      const heads=salaires?['Agent','Équipe','Net estimé','Réalisé','Observation','Téléphone']:['Désignation','Prévu','Réalisé','Reste à réaliser','Téléphone'];
      const html=visible.map(r=>row(r,rows.indexOf(r),editable(),historique())).join('');
      get('table').innerHTML=html?`<table class="${salaires?'sp362sal':'sp362dep'}">
        <thead><tr>${heads.map(h=>'<th scope="col">'+h+'</th>').join('')}</tr></thead><tbody>${html}</tbody></table>
        ${historique()?'':'<div class="sp362total"><b>Total affiché</b> <span>'+mru(s.realise)+' / '+mru(s.prevu)+'</span><b>Reste à payer · '+mru(s.reste)+'</b></div>'}`:
        '<div class="sp362empty">Aucune ligne à afficher. <button type="button" data-clear>Effacer les filtres</button></div>';
    }
    function modifier(r,op){
      if(!editable()||r.verrou||(!r.prevu&&!r.conflit)||busy||dlg.open||!guard())return;
      const salaire=r.salaire,retirer=salaire&&r.statut==='paye',corriger=r.conflit;
      const motifSeul=salaire&&op==='note',saisie=!salaire&&op!=='solder';
      const titre=corriger?'Vérifier le montant':motifSeul?'Signaler un empêchement':saisie?'Suivi de la dépense':
        retirer?'Retirer la confirmation ?':salaire?'Salaire déjà versé ?':'Solder la dépense ?';
      const somme=(label,n)=>`<div class="sp362row"><span>${label}</span><b>${mru(n)}</b></div>`;
      const precision=corriger?'Le montant prévu a changé. Vérifiez le versement réel avant de corriger le suivi.':
        motifSeul?'Un motif signale un blocage. Effacez-le pour remettre cette ligne en attente.':
        saisie?'Indiquez le total déjà réglé, tous versements compris.':
        retirer?'Le réalisé repassera à zéro et la ligne reviendra en attente.':
        salaire?'Confirmez uniquement si le salaire a déjà été versé. Le montant sera enregistré dans Réalisé.'+(r.motif?' La confirmation lèvera le blocage.':''):
        'Confirmez uniquement si le solde a déjà été réglé.';
      const note=motifSeul||saisie;
      const btn=note?'Enregistrer':retirer?'Retirer':salaire?'Marquer comme payé':'Confirmer le solde';
      dlg.innerHTML=`<div class="sp362editor">
        <h3 id="sp362caption">${titre}</h3>
        <div class="sp362info"><b>${E(r.nom)}</b><small>${E([r.ident,period342(mois)].filter(Boolean).join(' · '))}</small>
          ${somme(salaire?'Net estimé':'Montant prévu',r.brut)}
          ${corriger||op==='solder'?somme('Déjà enregistré',r.enregistre):''}
          ${op==='solder'?somme('Complément à confirmer',r.reste):''}
        </div>
        ${r.detail?'<div class="sp362detail">'+E(r.detail)+'</div>':''}
        ${r.motif&&!note?'<div class="sp362warn">'+E(r.motif)+'</div>':''}
        <div class="${corriger?'sp362warn':''}">${precision}</div>
        ${saisie?`<label>Cumul réalisé (MRU)<input id="sp362amount" type="text" inputmode="decimal" autocomplete="off" maxlength="24" value="${fmt(r.enregistre)}"></label>
          <div class="sp362row">Reste à réaliser <b id="sp362balance"></b></div>`:''}
        ${note?`<label>${salaire?'Motif du non-paiement':'Observation'}<textarea rows="3" data-novx="1" id="sp362note" maxlength="500" placeholder="${salaire?'Ex. Coordonnées bancaires à corriger':'Ex. Facture à recevoir'}">${E(r.motif)}</textarea></label>`:''}
        <small>Aucun virement ni validation mensuelle. Le pointage concerne uniquement cette ligne.</small>
        <div id="sp362err" role="alert"></div>
        <div class="sp362buttons"><button id="sp362cancel" type="button">Annuler</button>
          ${corriger&&salaire?'<button id="sp362zero" type="button">Repasser à zéro</button>':''}
          ${!corriger||!salaire||r.prevu?`<button type="button" id="sp362save">${btn}</button>`:''}</div>
      </div>`;
      const amount=get('amount'),save=get('save'),zero=get('zero'),cancel=get('cancel'),err=get('err');
      if(amount){
        const refresh=()=>{
          const val=montant(amount.value,r.prevu);
          const balance=get('balance');
          balance.textContent=val==null?'Montant à corriger':mru(r.prevu-val);
          balance.className=val===r.prevu?'sp362ok':'sp362warn';
          save.disabled=val==null;
        };
        amount.oninput=refresh;refresh();
      }
      const before=etat;
      async function valider(reset){
        if(!guard()||busy||!dlg.open||before!==etat||!editable())return;
        const paye=reset||retirer||motifSeul?0:saisie?montant(amount.value,r.prevu):r.prevu;
        const motif=note?get('note').value.trim():salaire?'':r.motif;
        if(paye===null){err.textContent='Indiquez un montant entre 0 et '+mru(r.prevu)+'.';return}
        if(motifSeul&&!motif&&!r.motif){err.textContent='Précisez le motif du non-paiement.';return}
        if(motif.length>500){err.textContent='Le motif est limité à 500 caractères.';return}
        if(!corriger&&paye===r.realise&&motif===r.motif){dlg.close();return}
        busy=true;
        dlg.querySelectorAll('button,input,textarea').forEach(b=>b.disabled=true);
        err.textContent='Enregistrement…';
        try{
          const next=await sauverSuivi362(before,salaire?'salaire':'depense',r.cle,paye/100,motif);
          if(!guard())return;
          if(next?.mois!==mois)throw Error('Rechargez la période pour vérifier le pointage.');
          etat=next;
          update();dlg.close();toast('Suivi de paie enregistré');
        }catch(e){
          if(!guard())return;
          err.textContent=e.message||'Confirmation indisponible. Rouvrez le suivi pour vérifier le résultat.';
          dlg.querySelectorAll('button,input,textarea').forEach(b=>b.disabled=false);
        }finally{busy=false}
      }
      cancel.onclick=()=>{if(!busy)dlg.close()};
      if(save)save.onclick=()=>valider(false);
      if(zero)zero.onclick=()=>valider(true);
      dlg.showModal();
      if(amount&&op==='montant')amount.select();
      if(op==='note')get('note').focus();
    }
    root.addEventListener('click',e=>{
      const b=e.target.closest('button,input[type=checkbox]');
      if(!b||dlg.contains(b))return;
      if(b.type==='checkbox')e.preventDefault();
      if(b.id==='no'){leave();return}
      if(busy||!guard()){e.preventDefault();return}
      if(b===get('export')){mdClose();return}
      if(b.hasAttribute('data-tab')){salaires=b.dataset.tab==='true';reset()}
      else if(b.hasAttribute('data-clear'))reset();
      else if(b.hasAttribute('data-state')){filtre=b.dataset.state;render()}
      else if(b.dataset.op){
        const r=rows[Number(b.dataset.index)];
        if(r)modifier(r,b.dataset.op);
      }
    });
    dlg.oncancel=e=>{if(busy)e.preventDefault()};
    dlg.onkeydown=e=>{
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(!busy)dlg.close()}
    };
    q.oninput=()=>{if(guard())render()};
    service.onchange=()=>{if(guard())options()};
    team.onchange=()=>{if(guard())render()};
    try{update();mf.scrollTop=0;root.querySelector('#no').focus({preventScroll:true})}
    catch(e){leave();toast(e.message||'Impossible de lire le suivi.')}
  }
  return {ouvrir,ligne,synthese,equipes,match,montant};
})();
Object.assign(ACT,{suivi362:vueSuivi362.ouvrir});
