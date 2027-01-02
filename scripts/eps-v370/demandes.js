/* Demandes RH · les deux points d’entrée partagent le formulaire et le circuit de signature EPS. */
const dmRegimes370 = { avec_solde:'Avec solde', sans_solde:'Sans solde' };
const dmPerm370 = t => t==='permission_depart'||t==='permission_jours';
const dmPiece370 = t => t==='justificatif'||t==='autre';
const dmJour370 = t => t==='permission_jours'||t==='anticipation_conge'||t==='conge_sans_solde';
const dmAllowed370 = (role,t) => Object.hasOwn(DMT,t)&&(DML.includes(role)||(DMRH.includes(role)&&dmPiece370(t)));
const dmAirport370 = ['Nettoyage','Manutention bagages','Transport','Cuisine / restauration','Désinfection'];
const dmServices370 = site => !site?[]:site==='direction'?['Administration']:site==='aino_nett'?dmAirport370:['Nettoyage'];
const dmSites370 = data => data.filter(s=>s.code&&!['aino','aino_manut','aino_cabine','global'].includes(s.code)&&s.actif!==false);
const dmSiteName370 = (code,sites) => code==='aino_nett'?'Aéroport AINO':sites.find(s=>s.code===code)?.nom||code;
function dmOrigin370(a){
  // La colonne service contient souvent un sous-service ou une zone.
  const team=a.equipe||'',detail=a.service||'';
  let site=String(a.site||'').trim()||'aino_nett';
  if(/^aino(_|$)/.test(site))site=/^ASECNA/i.test(team)?'asecna':'aino_nett';
  const service=site==='direction'?'Administration':site!=='aino_nett'?'Nettoyage':
    /^Manut/i.test(team)||a.site==='aino_manut'||/manut/i.test(detail)?'Manutention bagages':
    /^Chauff/i.test(team)||/^(Chauff|Transport)/i.test(detail)?'Transport':
    /^Cuisine/i.test(team)||/^Cuisine/i.test(detail)?'Cuisine / restauration':
    /sinfection/i.test(team+' '+detail)?'Désinfection':'Nettoyage';
  return {site,service};
}
function dmTargets370(a,site){
  const curr=dmOrigin370(a);
  return dmServices370(site).filter(s=>site!==curr.site||s!==curr.service);
}
function dmCheck370(p,a,sites){
  const t=p.type;
  if(dmPerm370(t)&&!Object.hasOwn(dmRegimes370,p.regime_solde))return 'Précisez si la permission est avec ou sans solde.';
  if(dmPerm370(t)||dmJour370(t)){
    if(!p.date_debut)return 'Choisissez la date dans le calendrier.';
    if(t==='permission_depart'&&!p.heure_depart)return 'Indiquez l’heure de départ.';
    if(dmJour370(t)){
      p.date_fin=p.date_fin||p.date_debut;
      if(p.date_fin<p.date_debut)return 'La date de fin précède la date de début.';
      const n=(Date.parse(p.date_fin)-Date.parse(p.date_debut))/86400000+1;
      if(!Number.isInteger(n)||n<1)return 'Période invalide.';
      if(t==='conge_sans_solde'){
        p.regime_solde='sans_solde';
        p.nb_jours=String(n);
      }
      if(!p.nb_jours)p.nb_jours=String(n);
      if(!(Number(p.nb_jours)>0&&Number(p.nb_jours)<=n&&Number.isInteger(Number(p.nb_jours)*2)))
        return 'Vérifiez le nombre de jours demandé pour cette période.';
    }
  }
  if(t==='transfert'){
    if(!sites.some(s=>s.code===p.site_cible))return 'Choisissez un site de destination actif.';
    if(!dmTargets370(a,p.site_cible).includes(p.service_cible))return 'Choisissez un autre service ou un autre site.';
    if(!p.date_debut)return 'Indiquez la date souhaitée du transfert.';
  }
  if(p.date_fin&&p.date_debut&&p.date_fin<p.date_debut)return 'La date de fin précède la date de début.';
  if(t==='avance'){
    const montant=Number(p.montant),n=Number(p.nb_echeances);
    if(!Number.isFinite(montant)||montant<=0||montant>=1e10||!/^[0-9]{1,10}([.][0-9]{1,2})?$/.test(p.montant))
      return 'Indiquez un montant positif en MRU avec deux décimales au maximum.';
    if(!Number.isSafeInteger(n)||n<1||n>2147483647)return 'Indiquez un nombre entier de retenues supérieur ou égal à 1.';
  }
  if(t==='pret'&&!(+p.montant>0))return 'Indiquez le montant.';
  if(!dmPiece370(t)&&!p.motif)return 'Indiquez le motif.';
  if(t==='justificatif'&&(!p.objet||!p.date_debut))return 'Indiquez la nature et la date de l’absence.';
  if(t==='autre'&&!p.objet)return 'Indiquez l’objet du document.';
  return '';
}
function dmReadback370(p,a,sites,files){
  const t=p.type,org=dmOrigin370(a);
  const lines=[['Document',DMT[t]]];
  if(p.regime_solde)lines.push(['Rémunération',dmRegimes370[p.regime_solde]]);
  if(t==='transfert')lines.push(['Départ',dmSiteName370(org.site,sites)+' · '+org.service],
    ['Destination',dmSiteName370(p.site_cible,sites)+' · '+p.service_cible]);
  if(p.date_debut)lines.push([t==='transfert'?'Date souhaitée':p.date_fin?'Période':'Date',
    fd(p.date_debut)+(p.date_fin&&p.date_fin!==p.date_debut?' au '+fd(p.date_fin):'')+(p.nb_jours?' · '+p.nb_jours+' j':'')]);
  if(p.heure_depart)lines.push(['Départ',p.heure_depart]);
  if(p.heure_retour)lines.push(['Retour prévu',p.heure_retour]);
  if(p.montant)lines.push(['Montant',mru(p.montant)],['Échéances',p.nb_echeances||'—']);
  if(p.objet)lines.push(['Objet',p.objet]);
  if(p.motif)lines.push(['Motif',p.motif]);
  if(p.note)lines.push(['Note',p.note]);
  if(files.length)lines.push(['Pièces jointes',files.map(f=>f.name).join(' · ')]);
  return '<div class="dmSummary370">'+lines.map(([k,v])=>'<div><span class="m">'+E(k)+'</span><b>'+E(v)+'</b></div>').join('')+'</div>';
}
function dmFields370(t,a,sites,pre){
  const f=(id,l,ty='text',attrs='')=>`<div><label for="${id}">${l}</label><input id="${id}" type="${ty}" ${attrs}></div>`;
  const cal='<div id="dmcal"></div><input type="hidden" id="dmd"><input type="hidden" id="dmf">';
  const sel=(id,l,html)=>`<div><label for="${id}">${l}</label><select id="${id}">${html}</select></div>`;
  let regime='';
  if(dmPerm370(t)){
    const prev=pre?.regime_solde;
    regime=`<fieldset class="dmReg370"><legend>Rémunération de la permission</legend><div>${Object.entries(dmRegimes370).map(([k,name])=>
      `<label><input type="radio" name="dmreg370" value="${k}" ${prev===k?'checked':''}><span>${name}</span></label>`).join('')}</div>
      ${pre?.prolonge_de?'<div class="m">Permission précédente · '+E(dmRegimes370[prev]||'régime non précisé')+'</div>':''}</fieldset>`;
  }
  if(t==='permission_depart')return regime+'<div><label>Jour de la permission</label>'+cal+'</div><div class="dmCols370">'+
    f('dmhd','Heure de départ','time','value="'+E(hhmm())+'"')+f('dmhr','Retour prévu (facultatif)','time')+'</div>';
  if(dmJour370(t)){
    const free=t==='conge_sans_solde';
    return regime+(free?'<div class="dmMark370">Congé sans solde · Non rémunéré</div>':'')+
      '<div><label>Période souhaitée</label><div class="m">Touchez le premier jour, puis le dernier si nécessaire.</div>'+cal+'</div>'+
      f('dmj',free?'Nombre de jours calendaires':'Nombre de jours','number',free?'readonly':'min="0.5" step="0.5"');
  }
  if(t==='transfert'){
    const org=dmOrigin370(a);
    const opts=sites.filter(s=>dmTargets370(a,s.code).length).map(s=>
      `<option value="${E(s.code)}">${E(dmSiteName370(s.code,sites))}${s.code===org.site?' · changer de service':''}</option>`).join('');
    return '<div class="dmMark370"><b>Affectation actuelle</b><br>'+E(dmSiteName370(org.site,sites))+' · '+E(org.service)+'</div>'+
      sel('dmSite370','Site de destination','<option value="">Choisir un site</option>'+opts)+
      sel('dmService370','Service de destination','<option value="">Choisir le site d’abord</option>')+
      f('dmd','Date de transfert souhaitée','date')+
      '<div class="m">L’envoi de la demande conserve l’affectation actuelle de l’agent.</div>';
  }
  if(t==='avance')return f('dmm','Montant demandé (MRU)','number','min="0.01" step="0.01" inputmode="decimal"')+
    f('dme','Nombre de retenues sur salaire','number','min="1" step="1" value="1" inputmode="numeric"');
  if(t==='pret')return f('dmm','Montant demandé (MRU)','number','min="0" step="100"')+
    f('dme','Nombre d’échéances de remboursement','number','min="1" step="1" value="1"');
  if(t==='justificatif')return f('dmo','Nature de l’absence (maladie, décès, convocation…)')+
    '<div class="dmCols370">'+f('dmd','Absence du','date','value="'+today()+'"')+f('dmf','Au (facultatif)','date')+'</div>';
  return f('dmo','Objet du document')+f('dmd','Date concernée (facultatif)','date');
}
function dmInfo370(t){
  if(dmPiece370(t))return 'Le document est classé dans la fiche de l’agent et les RH sont prévenues.';
  if(demFinance328({type:t}))return t==='avance'?
    'Les RH approuvent l’avance et la Direction générale signe la demande. La retenue sur salaire est programmée après confirmation du versement par la comptabilité.':
    'Les RH et la Direction générale examinent la demande. La comptabilité confirme ensuite le versement du prêt.';
  const next='Le responsable des opérations valide la demande. Les RH sont informées et peuvent donner un avis.';
  return next+(t==='transfert'?' La demande ne modifie pas l’affectation.':
    t==='conge_sans_solde'?' Ce congé est demandé sans solde.':t==='anticipation_conge'?' Le congé validé est inscrit au planning.':'');
}
function demQuick370(mat,typ){return demNew(mat,typ,null,true)}
let dmCycle370=0;
async function demNew(mat,typ,pre,quick=false){
  const a=AG.find(x=>x.matricule==mat),user=UID,role=ME?.role,nav=NAV;
  const T=typ||(DML.includes(role)?'permission_depart':'justificatif');
  if(!a||!user||VUE||!dmAllowed370(role,T))return toast('Création indisponible pour ce compte.');
  const ticket=++dmCycle370,isDem=!dmPiece370(T);
  const options=Object.entries(DMT).filter(([k])=>dmAllowed370(role,k));
  const returnTo=()=>quick?ficheQuick370(mat,'rh'):pre?.prolonge_de?demOpen(pre.prolonge_de,mat):fiche(mat,'dem');
  const action=(id,s,cls='')=>`<button type="button" class="btn ${cls}" id="${id}">${s}</button>`;
  const note=(s)=>`<div class="m" role="status">${E(s)}</div>`;
  mdOpen(`<section class="dm370"><div class="row">${action('dmback370','← Retour')}<h2>${pre?.prolonge_de?'Prolongation':'Demandes RH'}</h2>
    <button type="button" class="btn" id="no" aria-label="Fermer">✕</button></div>
    <div class="dmAgent370"><b>${E(a.nom)}</b> · ${E(a.matricule)}<div class="m">${E([equipeNomLong(a.equipe||''),a.service].filter(Boolean).join(' · '))}</div></div>
    <div id="dmBody370">${note('Chargement…')}</div></section>`);
  const host=$('#dmBody370'),root=host.parentElement;
  const live=()=>ticket===dmCycle370&&user===UID&&role===ME?.role&&nav===NAV&&!VUE&&host.isConnected&&!!$('#md.on');
  const top=()=>{$('#mf').scrollTop=0};
  top();
  let busy=false,sites=[],dirty=false,bl={};
  const back=()=>{if(!live()||busy)return;if(dirty&&!confirm('Quitter sans enregistrer cette saisie ?'))return;++dmCycle370;returnTo()};
  $('#no').onclick=$('#dmback370').onclick=back;
  const draw=()=>demNew(mat,T,pre,quick);
  try{
    if(T==='transfert'){
      const r=await sb.from('sites').select('code,nom').eq('actif',true).order('ordre');
      if(!live())return;
      sites=dmSites370(r.data||[]);
      if(r.error||!sites.some(s=>dmTargets370(a,s.code).length))throw Error('Aucune destination disponible. Vérifiez la liste des sites actifs.');
    }
    if(dmPerm370(T)||dmJour370(T)){
      bl=await dmBloques(mat);
      if(!live())return;
      DMB={mat,t:Date.now(),bl};
    }
  }catch(e){
    if(!live())return;
    host.innerHTML=note(e.message||'Chargement impossible.')+action('dmRetry370','Réessayer');
    $('#dmRetry370').onclick=draw;return;
  }
  if(!live())return;
  host.innerHTML=`<div class="dmStep370" id="dmEntry370">
    <div><label for="dmt">Type de document</label><select id="dmt" ${pre?.prolonge_de?'disabled':''}>${options.map(([k,l])=>`<option value="${k}" ${k===T?'selected':''}>${E(l)}</option>`).join('')}</select></div>
    ${dmFields370(T,a,sites,pre)}
    <div><label for="dmmo">${isDem?'Motif':'Note (facultatif)'}</label><textarea id="dmmo" rows="3"></textarea></div>
    <div><label for="dmpj">${isDem?'Pièces jointes (facultatif)':'Fichier(s) à joindre'}</label><input id="dmpj" type="file" multiple accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx"></div>
    <div role="alert" id="dmWarn370"></div>
    <div class="dmFoot370">${action('dmx','Annuler')}${action('dmReview370',isDem?'Vérifier la demande →':'Vérifier le document →','p')}</div></div>
    <div class="dmStep370" id="dmConfirm370" hidden></div>`;
  const entry=$('#dmEntry370'),review=$('#dmConfirm370'),sel=$('#dmt');
  $('#dmx').onclick=back;
  entry.oninput=e=>{if(e.target!==sel)dirty=true};
  entry.onclick=e=>{if(e.target.closest('[data-d]'))dirty=true};
  sel.onchange=()=>{
    if(!live()||pre?.prolonge_de||busy)return;
    if(dirty&&!confirm('Changer de document et effacer les champs saisis ?')){sel.value=T;return}
    demNew(mat,sel.value,null,quick);
  };
  if(pre?.motif)$('#dmmo').value=pre.motif;
  if(T==='transfert'){
    const site=$('#dmSite370'),service=$('#dmService370');
    service.disabled=true;
    site.onchange=()=>{
      const values=dmTargets370(a,site.value);
      service.innerHTML=(values.length===1?'':'<option value="">'+(site.value?'Choisir un service':'Choisir le site d’abord')+'</option>')+
        values.map(s=>'<option value="'+E(s)+'">'+E(s)+'</option>').join('');
      service.disabled=values.length<2;
    };
  }
  if($('#dmcal'))dmCal($('#dmcal'),{a,bl,d0:pre?.debut,mode:T==='permission_depart'?'un':'periode',
    onChange:(d0,d1)=>{
      if(!live())return;
      $('#dmd').value=d0||'';$('#dmf').value=T==='permission_depart'?'':d1||'';
      if($('#dmj'))$('#dmj').value=d0&&d1?Math.round((Date.parse(d1)-Date.parse(d0))/864e5)+1:d0?1:'';
    }
  });
  $('#dmReview370').onclick=()=>{
    if(!live()||busy||sel.value!==T)return;
    const v=id=>entry.querySelector('#'+id)?.value||'';
    const p={prolonge_de:pre?.prolonge_de||'',matricule:mat,type:T,objet:v('dmo').trim(),date_debut:v('dmd'),date_fin:v('dmf'),
      heure_depart:v('dmhd'),heure_retour:v('dmhr'),nb_jours:v('dmj'),montant:v('dmm'),nb_echeances:v('dme'),
      motif:isDem?v('dmmo').trim():'',note:isDem?'':v('dmmo').trim()};
    if(dmPerm370(T))p.regime_solde=entry.querySelector('[name="dmreg370"]:checked')?.value||'';
    if(T==='transfert'){p.site_cible=v('dmSite370');p.service_cible=v('dmService370')}
    const files=Array.from($('#dmpj').files||[]);
    const message=dmCheck370(p,a,sites)||(!isDem&&!files.length?'Joignez au moins un fichier.':
      files.some(f=>f.size>15e6)?'Fichier trop lourd (15 Mo au maximum).':'');
    $('#dmWarn370').textContent=message;
    if(message){toast(message);return}
    dirty=true;
    entry.hidden=true;review.hidden=false;
    review.innerHTML=`<div class="row"><h2>Avant l’envoi</h2>${action('dmEdit370','Modifier')}</div>
      ${dmReadback370(p,a,sites,files)}<div class="m">${E(dmInfo370(T))}</div>
      ${isDem?`<div class="svt">Signatures</div>
      <label>Signature de l’agent</label><canvas id="dmpa"></canvas>
      <div class="row"><span class="m">L’agent peut aussi signer plus tard.</span>${action('dmpacl','Effacer')}</div>
      <label>Votre signature</label><div id="dmsw">${note('Chargement…')}</div>`:''}
      <div role="alert" id="dmSubmitError370"></div>
      <div class="dmFoot370">${action('dmCancel370','Annuler')}${action('dmok',isDem?'Lancer la demande':'Enregistrer','p')}</div>`;
    top();
    const b=$('#dmok'),sw=$('#dmsw');
    const current=()=>live()&&b.isConnected&&!review.hidden;
    let pa=null,ps=null,maS=null;
    $('#dmCancel370').onclick=back;
    $('#dmEdit370').onclick=()=>{
      if(!current()||busy)return;
      if((pa?.used()||ps?.used())&&!confirm('Modifier les informations et effacer les signatures tracées ?'))return;
      review.replaceChildren();review.hidden=true;entry.hidden=false;top();
    };
    if(isDem){
      pa=sigPad($('#dmpa'));$('#dmpacl').onclick=()=>pa.clear();
      b.disabled=true;
      const pad=()=>{
        if(!current()||busy)return;
        sw.innerHTML='<canvas id="dmps"></canvas>'+action('dmpscl','Effacer');
        ps=sigPad($('#dmps'));$('#dmpscl').onclick=()=>ps.clear();maS=null;
      };
      maSig().then(u=>{
        if(!current())return;
        if(!u)return pad();
        maS=u;
        sw.innerHTML=`<div style="${SGBG};padding:8px;text-align:center"><img src="${E(u)}" style="max-height:80px;max-width:100%"></div>
          <div class="row"><label><input type="checkbox" id="dmms" checked> Apposer ma signature enregistrée</label>${action('dmmp','Signer au doigt')}</div>`;
        $('#dmmp').onclick=pad;
      }).catch(pad).finally(()=>{if(current())b.disabled=false});
    }
    b.onclick=async()=>{
      if(!current()||busy||b.disabled||!dmAllowed370(role,T))return;
      const sa=pa?.used()&&pa.png(),ss=maS&&$('#dmms')?.checked?maS:ps?.used()&&ps.png();
      busy=true;b.disabled=true;b.textContent='Envoi…';
      let saved=null;
      try{
        const {data:d,error}=await sb.rpc('demande_creer',{p});
        if(error)throw error;
        if(!d?.id)throw Error('Réponse incomplète. Vérifiez la fiche avant de réessayer.');
        saved=d;DMB=null;
        const checkUser=()=>{if(user!==UID||VUE||role!==ME?.role)throw Error('Le compte actif a changé.')};
        const sign=async(who,name,png)=>{
          checkUser();
          const path='dem/'+d.id+'/'+name+'.png';
          const upload=await DST2().upload(path,await dURL2blob(png),{upsert:true,contentType:'image/png'});
          if(upload.error)throw upload.error;
          checkUser();
          const signed=await sb.rpc('demande_signer',{p_id:d.id,p_qui:who,p_chemin:path});
          if(signed.error)throw signed.error;
        };
        if(sa)await sign('agent','agent',sa);
        if(ss)await sign('sup','superviseur',ss);
        for(const x of files){checkUser();await dmUp(d.id,x)}
        checkUser();
        const notice=await sb.rpc('demande_notifier_creation',{p_id:d.id});
        if(notice.error)throw notice.error;
        if(!current())return;
        dirty=false;toast((isDem?'Demande lancée · ':'Document enregistré · ')+d.ref);
        demOpen(d.id,mat);
      }catch(e){
        if(!current())return;
        busy=false;
        if(saved){
          dirty=false;
          const text='Référence '+saved.ref+' enregistrée. Vérifiez les signatures, les pièces jointes et la notification avant de poursuivre.';
          review.innerHTML=note(text)+action('dmSaved370','Ouvrir le dossier','p');
          $('#dmSaved370').onclick=()=>demOpen(saved.id,mat);
          return;
        }
        $('#dmSubmitError370').textContent=e.message||'Création impossible.';
        b.disabled=false;b.textContent=isDem?'Lancer la demande':'Enregistrer';
      }
    };
  };
}
