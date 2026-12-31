function month342(p=PAIE){return `${p.a}-${String(p.m).padStart(2,'0')}-01`}

async function readExpenses342(month=month342()){
  if(!cpRead339()||!cpVisible337()||PSEL!=='tout'||CPY||month!==month342())throw Error("Affichez le mois et tous les services dans Paie.");
  const id=cpId337(),uid=UID;
  const {data,error}=await sb.rpc('paie_depenses_lire342',{p_mois:month});
  if(error)throw error;
  if(!data||data.mois!==month||!data.lignes?.length||!cpVisible337()||id!==cpId337()||uid!==UID||!cpRead339())throw Error("Rechargez le mois de paie.");
  return data;
}

function changes342(d,values){
  const data={p_mois:d.mois,p_revision:d.revision,p_titre:titreParticulier343(String(values.titre||'').trim()),p_provision:parseMoney342(values.provision),p_lignes:[]};
  const notes=[],same=(a,b)=>String(a??'')===String(b??'');
  if(!data.p_titre)throw Error('Renseignez le titre de la première rubrique.');
  if(!same(data.p_titre,titreParticulier343(d.titre)))notes.push('Titre de la rubrique · '+data.p_titre);
  const fmt=v=>v==null?'vide':v.toLocaleString('fr-FR')+' MRU';
  if(data.p_provision!==parseMoney342(d.provision))notes.push(provisionLabel342(d)+' · '+fmt(data.p_provision));
  for(const x of d.lignes){
    const y=values.lignes.get(x.code);
    if(!y)throw Error("Ligne de dépense manquante. Téléchargez à nouveau le classeur.");
    const libelle=String(y.libelle||'').trim(),montant=parseMoney342(y.montant),note=String(y.note||'').trim();
    const planned=x.rubrique==='autres';
    const realise=planned?parseMoney342(y.realise):null;
    if(planned&&parseMoney342(x.realise)!==realise)
      notes.push(libelle+' · réalisé '+fmt(parseMoney342(x.realise))+' → '+fmt(realise));
    const fournisseur=String(y.fournisseur||'').trim()||null;
    if(!libelle)throw Error("Indiquez le libellé de la ligne "+x.libelle+".");
    if(!same(x.fournisseur,fournisseur)){
      if(x.code!=='pneus'||x.fournisseur)throw Error('Le fournisseur de cette ligne est déjà défini dans EPS.');
      if(fournisseur)notes.push('Compte fournisseur de pneus · '+fournisseur);
    }
    if(x.facturable&&montant>0&&!fournisseur)throw Error('Renseignez le nom du fournisseur pour '+libelle+'.');
    if(parseMoney342(x.montant)!==montant){
      if(x.facture&&(x.statut!=='a_payer'||!montant))throw Error("Facture liée à vérifier dans Fournisseurs pour "+libelle+".");
      notes.push(libelle+' · '+fmt(parseMoney342(x.montant))+' → '+fmt(montant)+(x.facturable&&montant>0?(x.facture?' · mise à jour de la facture ':' · création de facture pour ')+fournisseur:''));
    }else if(!same(x.libelle,libelle)||!same(x.note,note))notes.push(libelle+' · texte modifié');
    data.p_lignes.push({code:x.code,libelle,montant,note,fournisseur,...(planned?{realise}:{})});
  }
  if(notes.length&&!d.editable)throw Error("Vous n’avez pas le droit de modifier les dépenses.");
  return notes.length?{data,notes}:null;
}

async function importExpenses342(wb){
  const sheets=wb.SheetNames.map(n=>wb.Sheets[n]);
  const found=sheets.filter(s=>String(s.G1?.v||'').startsWith('DEP342|'));
  if(!found.length){
    if(wb.SheetNames.includes('Dépenses particulières'))throw Error("L’identifiant du mois de dépenses est manquant.");
    return null;
  }
  if(found.length!==1)throw Error("Plusieurs feuilles de dépenses.");
  const sh=found[0],[,month,rev]=sh.G1.v.split('|');
  if(month!==month342())throw Error("Mauvaise période pour les dépenses.");
  const d=await readExpenses342(month);
  if(String(d.revision)!==rev)throw Error('Les dépenses de ce mois ont changé. Utilisez un export à jour.');
  function val(cell){
    if(cell?.f||cell?.t==='e')throw Error("Saisissez des valeurs dans les champs de dépenses modifiables.");
    return cell?.v??'';
  }
  const values={lignes:new Map(),provision:d.provision},known=new Map(d.lignes.map(x=>[x.code,x]));
  for(const k of Object.keys(sh).filter(x=>/^G\d+$/.test(x)&&x!=='G1')){
    const i=k.slice(1),code=sh[k]?.v;
    if(!code)continue;
    if(code==='TITRE342'){values.titre=titreParticulier343(val(sh['A'+i]));continue}
    if(values.lignes.has(code))throw Error('Une ligne de dépense est en double.');
    const item=known.get(code);
    if(!item)throw Error('Les lignes du modèle ont changé. Utilisez un export à jour.');
    const third=val(sh['C'+i]);
    const field=item.rubrique==='autres'?{realise:third,fournisseur:item.fournisseur}:{fournisseur:third};
    values.lignes.set(code,{libelle:val(sh['B'+i]),...field,montant:val(sh['D'+i]),note:val(sh['E'+i])});
  }
  if(values.lignes.size!==d.lignes.length)throw Error("La liste des dépenses a changé. Utilisez un export à jour.");
  const syn=sheets.find(x=>String(x.M1?.v||'').startsWith('EPS341|TOTAL|'));
  const k=syn&&Object.keys(syn).find(c=>/^M\d+$/.test(c)&&syn[c].v==="PROVISION342");
  if(!k)throw Error('Ligne de prévision manquante en fin de synthèse.');
  values.provision=val(syn['K'+k.slice(1)]);
  return changes342(d,values);
}

async function saveExpenses342(change,rows=[]){
  if(!cpRead339()||VUE||!cpVisible337()||CPY||PSEL!=='tout'||month342()!==change.data.p_mois)throw Error("Rechargez le mois de paie avant d’enregistrer.");
  const {data,error}=await sb.rpc("paie_depenses_sauver342",{...change.data,p_paie:rows});
  if(error)throw error;
  return "Dépenses enregistrées"+(data?.creees?' · '+data.creees+' facture(s) créée(s)':'')+(data?.mises_a_jour?' · '+data.mises_a_jour+' facture(s) actualisée(s)':'')+(rows.length?' · Paie mise à jour':'');
}

async function editExpenses342(b){
  const id=cpId337(),role=ME.role;b.disabled=true;
  try{
    await cpIdle337();
    if(!cpVisible337()||id!==cpId337())return;
    const d=await readExpenses342(),can=d.editable&&!VUE;
    const valid=()=>id===cpId337()&&cpVisible337()&&role===ME?.role&&cpRead339();
    if(!valid())return;
    const input=(attr,value,options='')=>`<input ${attr} value="${E(value)}" ${options} ${can?'':'disabled'} style="width:100%;min-width:0;box-sizing:border-box;font-size:16px">`;
    const markup=expenseGroups345(d).map(g=>`<section data-exp-group="${E(g.key)}" style="min-width:0">
      <div style="background:#e6f2ff;color:#153962;padding:9px;border-radius:9px;font-weight:800">${g.key==='bagagiste'?`<label>Titre de rubrique ${input('id="title342"',g.label,'maxlength="100"')}</label><div class="m">Ce titre ne change aucun salaire.</div>`:E(g.label)}</div>
      ${g.items.map((x,index)=>{
        const code=E(x.code),f=x.fournisseur;
        return `<div data-exp-row="${code}" style="padding:10px 0;border-bottom:1px solid #dce6ef;min-width:0">
          <label>${index+1}. Libellé ${input('data-exp-label',x.libelle,'maxlength="160"')}</label>
          ${x.code==='pneus'&&!f?`<label>Fournisseur de pneus ${input('data-exp-vendor','','maxlength="110" placeholder="Nom du vendeur"')} </label><div class="m">Le nom renseigné sera repris pour les prochains mois.</div>`:f?`<div style="margin:6px 0"><b>${E(f)}</b> · ${E(invoiceLabel342(x))}</div>`:''}
          ${x.code==='magam'?'<div class="m">Contrat de deux rotations par semaine. Le passage est actuellement prévu le dimanche. Tarif à préciser.</div>':''}
          <div style="display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:8px">
          <label>${g.planned?'Prévu':'Montant'} (MRU) ${input(`data-exp-amount="${code}"`,x.montant??'',`inputmode="decimal" ${x.facture&&x.statut!=='a_payer'?'readonly':''}`)}</label>
          ${g.planned?`<label>Réalisé (MRU) ${input('data-exp-paid',x.realise??'','inputmode="decimal"')}</label>`:''}
          <label style="grid-column:1/-1">${g.planned?'Observation':'Fonction, téléphone ou mode de paiement'} ${input('data-exp-note',x.note||'','maxlength="400"')}</label></div>
          ${g.planned?'<div class="m">Reste à réaliser · <span data-exp-left></span></div>':''}</div>`;
      }).join('')}
      <div style="text-align:right;padding:5px;font-weight:700">${g.planned?'Prévu':'Sous-total'} · <span data-exp-sub></span>${g.planned?'<div>Réalisé · <span data-exp-sub-paid></span></div><div>Reste à réaliser · <span data-exp-sub-left></span></div>':''}</div></section>`).join('');
    mdOpen(`<div id="editor342" style="min-width:0;display:grid;grid-template-columns:minmax(0,1fr);gap:12px">
      <div class="row"><h2 style="font-size:18px;margin:0">Dépenses particulières</h2><button type="button" id="no" class="btn">Fermer</button></div>
      <div><b>${E(period342(d.mois))}</b> · ${can?'Le montant saisi pour un fournisseur crée ou actualise sa facture à payer lors de l’enregistrement.':'Consultation seule.'}</div>
      <div class="m">${d.lignes.length} lignes · Le total hors paie reprend le montant prévu des autres dépenses. Les montants réalisés diminuent le reste à réaliser.</div>
      ${markup}
      <label>${E(provisionLabel342(d))} (MRU) ${input('id="provision342"',d.provision??'','inputmode="decimal"')}</label>
      <div class="m">Les renforts de manutention sont réglés en fin de service. Cette prévision figure uniquement en fin de synthèse.</div>
      <div style="position:sticky;bottom:0;background:white;padding:9px 0;border-top:1px solid #cbd9ea;z-index:3">
      <div class="row"><b>Total hors paie · <span id="total342"></span></b>${can?'<button type="button" id="save342" class="btn p">Enregistrer le mois</button>':''}</div>
      <div role="status" id="err342" style="color:#93330d;font-size:14px"></div></div></div>`);
    const root=$('#editor342'),err=$('#err342');
    const fmt=t=>(t/100).toLocaleString('fr-FR',{maximumFractionDigits:2})+' MRU';
    const totals=()=>{
      let total=0;
      try{for(const section of root.querySelectorAll('section')){
        let sub=0,paid=0;
        for(const row of section.querySelectorAll('[data-exp-row]')){
          const amount=parseMoney342(row.querySelector('[data-exp-amount]').value);
          const cents=Math.round((amount||0)*100);
          sub+=cents;
          const input=row.querySelector('[data-exp-paid]');
          if(!input)continue;
          const actual=parseMoney342(input.value),used=Math.round((actual||0)*100);
          paid+=used;
          row.querySelector('[data-exp-left]').textContent=actual==null&&amount==null?'—':fmt(cents-used);
        }
        if(section.dataset.expGroup==='autres'){
          section.querySelector('[data-exp-sub-paid]').textContent=fmt(paid);
          section.querySelector('[data-exp-sub-left]').textContent=fmt(sub-paid);
        }
        section.querySelector('[data-exp-sub]').textContent=fmt(sub);total+=sub;
      }$('#total342').textContent=fmt(total);err.textContent=''}catch(e){$('#total342').textContent='—';err.textContent=e.message}
    };
    root.oninput=totals;totals();$('#no').onclick=mdClose;
    if(can)$('#save342').onclick=async()=>{
      const ok=$('#save342'),no=$('#no');ok.disabled=no.disabled=true;
      try{
        const values={titre:$('#title342').value,provision:$('#provision342').value,lignes:new Map()};
        for(const r of root.querySelectorAll('[data-exp-row]')){
          const code=r.dataset.expRow;
          values.lignes.set(code,{libelle:r.querySelector('[data-exp-label]').value,montant:r.querySelector('[data-exp-amount]').value,
            realise:r.querySelector('[data-exp-paid]')?.value,note:r.querySelector('[data-exp-note]').value,fournisseur:r.querySelector('[data-exp-vendor]')?.value??d.lignes.find(x=>x.code===code).fournisseur});
        }
        const change=changes342(d,values);
        if(!change){err.textContent='Aucune modification.';return}
        if(!valid())throw Error('La période a changé.');
        const result=await saveExpenses342(change);
        if(valid()&&root.isConnected){mdClose();toast(result)}
      }catch(e){err.textContent=e.message}finally{ok.disabled=no.disabled=false}
    };
  }catch(e){toast(e.message)}finally{b.disabled=false}
}
