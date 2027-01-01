// L'éditeur ne crée aucun mouvement et ne réécrit jamais les horaires.
// Sa durée de vie est celle de la fiche, y compris pendant son actualisation.
function monterEditeur365(el, context) {
  if (el.actualiser365) return el.actualiser365(context);
  const {save, cancel, aff} = context;
  let {legs, detail} = context;
  const by = selector => el.querySelector(selector);
  const field = name => by('[data-field365="'+name+'"]');
  const scroll = () => { const p = el.closest('#mf'); if (p) p.scrollTop = 0; };
  const icons = {
    back:'M20 12H4m6 6-6-6 6-6', close:'M6 6l12 12M6 18 18 6',
    eye:'M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    link:'M10 13a5 5 0 0 0 7.3 0l3-3a5 5 0 0 0-7.1-7.1L11 5M14 11a5 5 0 0 0-7.3 0l-3 3a5 5 0 0 0 7.1 7.1L13 19',
    ok:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M7.5 12l3 3 6-6',
    pen:'M14 5l5 5M4 20l5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L5 15Z'
  };
  const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[name]+'"/></svg>';
  const button = (key, text, cls='', image='', attr='') =>
    '<button type="button" data-act365="'+key+'" class="'+cls+'" '+attr+'>'+(image?icon(image):'')+text+'</button>';
  const clean = x => String(x ?? '').trim();
  const val = (a,k) => clean(a?.[k]);
  const a = legs.findIndex(l=>l.arr), d = legs.findIndex(l=>!l.arr);
  const rotation = a>=0 && d>=0;
  const divergent = rotation && aff[a] && aff[d] &&
    ['poste','pbb'].some(k=>val(aff[a],k)!==val(aff[d],k));
  const joint = k => val(aff[a],k) || val(aff[d],k);
  const matching = {poste:joint('poste'), pbb:joint('pbb')};
  // Deux postes différents constituent deux affectations à éditer séparément.
  const values = divergent ? aff.map(row=>({poste:val(row,'poste'),pbb:val(row,'pbb')})) : legs.map(()=>matching);
  const extra = {tapis:val(aff[a],'tapis'), comptoirs:val(aff[d],'comptoirs')};
  let opening = val(aff[d],'ouverture_manuelle').slice(0,5);
  const originalGates = val(aff[d],'porte');
  let gates = originalGates ? originalGates.split(/\s*[,;]\s*/).filter(Boolean) : [];
  let gatesEdited = false;
  let mode = rotation&&!divergent ? 'r' : legs[0].arr?'a':'d';
  let busy = false, blocked = false;
  const idx = () => mode==='r' ? [a,d] : [mode==='a'?a:d];
  const common = () => values[idx()[0]];
  const parse = s => clean(s).toUpperCase().split(/[\s,;/]+/).filter(Boolean).map(k=>/^\d+[A-Z]?$/.test(k)?'G'+k:k);
  const tokens = () => [...new Set([...gates,...parse(field('porte')?.value)])];
  const gateText = () => gatesEdited || field('porte')?.value ? tokens().join(', ') : originalGates;
  const entries = () => idx().map(i=>({
    vol_id:legs[i].id, poste:clean(values[i].poste), pbb:clean(values[i].pbb),
    tapis:legs[i].arr?clean(extra.tapis):null,
    porte:legs[i].arr?null:gateText(),
    comptoirs:legs[i].arr?null:clean(extra.comptoirs),
    ouverture_manuelle:legs[i].arr?null:opening||null
  }));
  const heading = () => {
    const n = idx().filter(i=>aff[i]).length;
    return !n ? 'Créer la carte' : n===idx().length ? 'Modifier la carte' : 'Compléter la carte';
  };
  const action = () => {
    const n = idx().filter(i=>aff[i]).length;
    return !n ? 'Créer et rattacher' : n===idx().length ? 'Enregistrer' : 'Compléter et rattacher';
  };
  function choices() {
    if (!rotation) return '';
    const choice = (id,title,sub) => button(id,title+'<small>'+E(sub)+'</small>','','',
      'aria-pressed="'+(mode===id)+'"'+(id==='r'&&divergent?' disabled':''));
    return '<fieldset><legend>Rattacher à</legend><div class="seg365">'+
      choice('r','Rotation',legs[a].num+' + '+legs[d].num)+choice('a','Arrivée',legs[a].num)+
      choice('d','Départ',legs[d].num)+'</div></fieldset>'+
      (divergent?'<p class="hint365">Les affectations diffèrent. Modifie chaque vol séparément.</p>':'');
  }
  function input(name,title,placeholder,value,full=false) {
    return '<label class="'+(full?'wide365':'')+'"><span>'+title+'</span>'+
      '<input type="text" data-field365="'+name+'" maxlength="40" autocomplete="off" value="'+E(value)+'" placeholder="'+placeholder+'"></label>';
  }
  function chips(){
    return gates.map((g,i)=>button('remove'+i,E(g)+icon('close'),'','','aria-label="Retirer '+E(g)+'"')).join('');
  }
  function gateField() {
    return '<div class="wide365"><label for="porte365">Portes d’embarquement</label>'+
      '<div class="gates365">'+chips()+'<input type="text" id="porte365" data-field365="porte" '+
      'autocapitalize="characters" enterkeyhint="done" maxlength="40" autocomplete="off" placeholder="'+
      (gates.length?'+ Ajouter':'G1, G2…')+'"></div></div>';
  }
  function commitGates() {
    const box=field('porte');
    if (!box) return;
    if (box.value) {
      gates=tokens();
      gatesEdited=true;
      box.value='';
    }
    el.querySelectorAll('.gates365 button').forEach(node=>node.remove());
    box.insertAdjacentHTML('beforebegin',chips());
    box.placeholder=gates.length?'+ Ajouter':'G1, G2…';
  }
  function clock() {
    return '<div class="open365"><div><strong>Ouverture des comptoirs</strong>'+
      '<small data-basis365></small>'+button('resetTime','Revenir au calcul automatique')+'</div>'+
      '<label><b aria-hidden="true"></b>'+icon('pen')+
      '<input type="time" lang="fr-FR" step="60" aria-label="Ouverture des comptoirs" data-field365="ouverture_manuelle"></label></div>';
  }
  function form() {
    const arr=mode!=='d', dep=mode!=='a', both=arr&&dep;
    const focused=by(':focus')?.dataset.act365;
    el.innerHTML='<div class="top365">'+
      button('cancel','','','back','aria-label="Retour à la fiche" title="Retour à la fiche"')+
      '<div><h2>'+heading()+' Flight Allocation</h2><small data-date365></small></div></div>'+
      '<div class="body365"><div class="fields365">'+choices()+
      '<div class="recap365 narrow365"></div><h3>Affectation</h3><div class="grid365">'+
      input('poste','Poste','Ex. 5',common().poste)+input('pbb','Passerelle','Ex. 5',common().pbb)+
      (dep?gateField():'')+
      (arr?input('tapis','Tapis <em>· arrivée</em>','Non renseigné',extra.tapis,!both):'')+
      (dep?input('comptoirs','Comptoirs <em>· départ</em>','Non renseignés',extra.comptoirs,!both):'')+
      '</div>'+(dep?clock():'')+'</div>'+
      '<div class="preview365"><h3>'+icon('eye')+'Aperçu de la carte</h3><div class="spec365"></div></div></div>'+
      '<div class="foot365"><div class="error365" role="alert" hidden></div><div class="buttons365">'+
      '<small>'+(both?'Une carte pour les deux vols':'Une carte pour '+E(legs[idx()[0]].num))+' · Aucun envoi automatique</small>'+
      '<div>'+button('cancel','Annuler','large365')+button('preview','Aperçu','narrow365','eye')+
      button('closePreview','Retour','','back')+
      button('save',action(),'primary365',idx().every(i=>aff[i])?'ok':'link')+
      '</div></div></div>';
    refresh();
    if (focused) by('[data-act365="'+focused+'"]')?.focus({preventScroll:true});
  }
  function status(l) {
    const tone=['live','ok','warn','info','bad'].includes(l.tone)?l.tone:'info';
    return '<span class="status365 tone365-'+tone+'">'+E(l.etat)+'</span>';
  }
  function preview(c,o) {
    return '<div class="bar365"><b>EPS OPERATIONS</b> FLIGHT ALLOCATION</div>'+
      '<div class="card365"><div class="route365">'+(c.legs.length===2?'Rotation':'Vol')+' · '+E(c.ville)+'</div>'+
      '<h2>'+E(c.titre)+'</h2><small>'+E(c.detail)+'</small>'+
      '<div class="legs365">'+c.legs.map(l=>{
        const plan=ligneFA325(l);
        return '<div><div><small>'+E(l.sens)+' · '+E(l.jour)+'</small><b>'+E(l.num)+'</b></div>'+
          '<div><small>'+E(l.prefixe)+'</small><b>'+E(l.heure)+'</b></div><div>'+status(l)+
          (plan?'<small>'+E(plan)+'</small>':'')+'</div></div>';
      }).join('')+'</div><h3>Affectation</h3><div class="values365">'+
      (c.champs.map(([k,v])=>'<div><small>'+E(k==='Porte'&&v.includes(',')?'Portes':k)+'</small><b>'+E(v)+'</b></div>').join('')||
        '<small>Les informations saisies apparaîtront ici.</small>')+'</div>'+
      (o?'<div class="open365"><div><strong>Ouverture des comptoirs</strong><small>'+E(o.info)+'</small></div><b>'+E(o.valeur)+'</b></div>':'')+
      '<small class="zone365">Heures de Nouakchott (UTC)</small></div>';
  }
  function refresh() {
    const rows=entries();
    const shown=idx().map((i,k)=>({...legs[i],champs:rows[k]}));
    const card=blocFA325(shown,detail);
    const dep=shown.find(l=>!l.arr);
    const o=heuresFA325(dep,opening||undefined);
    if (o && opening) o.info='Heure saisie manuellement';
    const block=by('.fields365 .open365');
    if (block) {
      block.hidden=!o;
      if (o) {
        const clockInput=field('ouverture_manuelle');
        if (clockInput!==document.activeElement && clockInput.value!==o.heure) clockInput.value=o.heure;
        by('[data-basis365]').textContent=o.info+(o.veille?' · '+o.jour:'');
        by('[data-act365="resetTime"]').hidden=!opening;
        by('.open365 label b').textContent=o.heure||'—';
      }
    }
    by('[data-date365]').textContent=[detail,[...new Set(shown.map(l=>l.jour))].join(' → '),'Nouakchott (UTC)'].filter(Boolean).join(' · ');
    by('.recap365').innerHTML=shown.map(l=>'<div><b>'+E(l.num)+'</b>'+status(l)+
      '<strong>'+E([l.prefixe,l.heure].filter(Boolean).join(' '))+'</strong></div>').join('');
    by('.spec365').innerHTML=preview(card,o);
  }
  function error(message,conflict=false) {
    const report=by('.error365');
    report.textContent=message;
    report.hidden=!message;
    if (conflict) {
      blocked=true;
      report.append(' ');
      report.insertAdjacentHTML('beforeend',button('cancel','Actualiser la fiche'));
      by('[data-act365="save"]').disabled=true;
      el.querySelectorAll('.seg365 button').forEach(b=>{ b.disabled=true;delete b.dataset.lock365; });
    }
  }
  function invalid() {
    const rows=entries();
    const keys=['poste','pbb','tapis','porte','comptoirs'];
    const over=keys.find(k=>rows.some(r=>r[k]?.length>40 || /[\x00-\x1f\x7f<>]/.test(r[k])));
    if (over) return [over,'Utilise une ligne de 40 caractères maximum, sans chevrons.'];
    const missing=rows.findIndex((r,i)=>!aff[idx()[i]] && !keys.some(k=>r[k]));
    if (missing>=0) {
      const num=legs[idx()[missing]].num;
      return ['poste','Renseigne au moins un élément de l’affectation pour '+num+'.'];
    }
    return null;
  }
  function setBusy(flag) {
    busy=flag;
    el.setAttribute('aria-busy',String(flag));
    el.querySelectorAll('input, button').forEach(b=>{
      if (flag && !b.disabled) { b.disabled=true; b.dataset.lock365='1'; }
      if (!flag && b.dataset.lock365) { b.disabled=false; delete b.dataset.lock365; }
    });
    const submit=by('[data-act365="save"]');
    if (!submit) return;
    submit.innerHTML=flag?'Enregistrement…':icon(idx().every(i=>aff[i])?'ok':'link')+action();
    if (blocked) submit.disabled=true;
  }
  function closePreview() {
    if (!el.classList.contains('show365')) return false;
    el.classList.remove('show365');
    scroll();
    by('[data-act365="preview"]')?.focus({preventScroll:true});
    return true;
  }
  async function submit() {
    if (busy||blocked) return;
    commitGates();
    const fail=invalid();
    if (fail) {
      closePreview();
      error(fail[1]);
      field(fail[0])?.focus();
      return;
    }
    error('');
    setBusy(true);
    try {
      await save(entries());
    } catch(e) {
      const message=e?.message || 'Impossible d’enregistrer la carte. Réessaie.';
      error(message,/conflit/i.test(message));
    } finally {
      setBusy(false);
    }
  }
  el.classList.add('editeur365');
  el.fermerApercu365=closePreview;
  el.actualiser365=next=>{
    const ordered=legs.map(l=>next.legs.find(m=>m.id===l.id&&m.arr===l.arr));
    if (!ordered.every(Boolean) || next.legs.length!==legs.length) {
      error('La rotation a changé. Actualise la fiche avant de continuer.',true);
      return;
    }
    // La version de départ et le brouillon ne suivent pas les mises à jour automatiques.
    legs=ordered;
    detail=next.detail;
    refresh();
    if (!busy&&!blocked) {
      const change=aff.some((old,i)=>old?.revision!==next.aff[i]?.revision||old?.id!==next.aff[i]?.id);
      if (next.probleme||change)
        error(next.probleme||'Conflit de modification. Ton brouillon reste visible. Actualise la fiche pour reprendre.',true);
    }
  };
  el.addEventListener('input',e=>{
    const k=e.target.dataset.field365;
    if (!k||busy) return;
    if (!blocked) error('');
    if (k==='porte') {
      if (!e.isComposing&&/[,;\s/]$/.test(e.target.value)) commitGates();
    } else if (k==='ouverture_manuelle') {
      opening=e.target.value.slice(0,5);
    } else if (k==='poste'||k==='pbb') common()[k]=e.target.value;
    else if (k==='tapis'||k==='comptoirs') extra[k]=e.target.value;
    refresh();
  });
  el.addEventListener('focusout',e=>{
    if (busy||e.target!==field('porte')||!e.target.value.trim()||e.relatedTarget?.closest('.gates365')) return;
    commitGates();
    refresh();
  });
  el.addEventListener('keydown',e=>{
    if (e.isComposing) return;
    if (e.key==='Escape') {
      e.stopPropagation(); e.preventDefault();
      if (!busy&&!closePreview()) cancel();
    } else if (e.key==='Enter'&&e.target.dataset.field365) {
      e.preventDefault();
      if (!busy&&e.target===field('porte')) { commitGates();refresh(); }
    }
  });
  el.addEventListener('click',e=>{
    const cmd=e.target.closest('[data-act365]')?.dataset.act365;
    if (busy) return;
    if (!cmd) {
      if (e.target.matches('.gates365')) field('porte').focus();
      return;
    }
    e.preventDefault();
    if (cmd==='cancel') {
      if (e.target.closest('.top365')&&closePreview()) return;
      cancel();
      return;
    }
    if (cmd==='closePreview') { closePreview(); return; }
    if (cmd==='save') { submit(); return; }
    if (cmd==='preview') {
      commitGates();
      refresh();
      el.classList.add('show365');
      scroll();
      by('[data-act365="closePreview"]').focus({preventScroll:true});
      return;
    }
    if (cmd.startsWith('remove')) {
      gates.splice(Number(cmd.slice(6)),1); gatesEdited=true; commitGates();
      field('porte').focus();
      if (!blocked) error('');
      refresh();
      return;
    }
    if (cmd==='resetTime') {
      opening='';refresh();return;
    }
    if (rotation&&['r','a','d'].includes(cmd)&&!blocked&&!(cmd==='r'&&divergent)&&mode!==cmd) {
      commitGates();
      mode=cmd;
      form();
    }
  });
  form();
  scroll();
}
