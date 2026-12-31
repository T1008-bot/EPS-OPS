function cpRows341(wb,snapshot,filename=""){
  const all=wb.SheetNames.map(name=>wb.Sheets[name]);
  // Les exports précédents utilisent les colonnes M ou O pour leurs identifiants.
  const marker=s=>[s.Y1?.v,s.M1?.v,s.O1?.v].find(v=>typeof v==='string'&&v.startsWith('EPS341|'));
  const hasKey=s=>[s.Y8,s.M8,s.O8].some(c=>c?.v==='Clé');
  const first=snapshot?.[0];
  if(!first||!all.length)throw Error("Rechargez la paie avant l’import.");
  const dates=first.periode_debut+'|'+first.periode_fin;
  const periodErr=()=>{throw Error("Ce fichier ne correspond pas à la période de paie affichée.")};
  if(!all.some(marker)){
    const match=filename.match(/^Paie_.*_(\d{4}-\d\d-\d\d)_au_(\d{4}-\d\d-\d\d)(?:\s*\(\d+\))?\.xlsx?$/i);
    if(match&&match.slice(1).join('|')!==dates)periodErr();
    if(/^Paie_.*_annee_\d{4}/i.test(filename))throw Error("Le cumul annuel est en lecture seule.");
    if(hasKey(all[0]))throw Error("La période de ce classeur est absente.");
    return XLSX.utils.sheet_to_json(all[0],{defval:""});
  }
  const rows=[],seen=new Set(),people=new Map(snapshot.map(x=>[String(x.cle).trim(),x]));
  const cols={A:"Matricule",B:"Nom et prénom",D:"Salaire de base",F:"Prime",I:"Retenue prêts",J:"Autres retenues",L:"Observation"};
  for(const s of all){
    const meta=marker(s);
    if(!meta){if(hasKey(s))throw Error("La période manque sur une feuille.");continue}
    const [,kind,mode,from,to]=meta.split('|');
    if(mode==='A')throw Error("Le cumul annuel est en lecture seule.");
    if(mode!=='M'||from+'|'+to!==dates)periodErr();
    if(kind==='JOURS'||kind==='TOTAL')continue;
    const columns=s.Y1?.v===meta?{...cols,M:'Téléphone',Y:'Clé'}:{...cols,M:'Clé'};
    if(kind!=='PAIE'||Object.entries(columns).some(([k,v])=>s[k+8]?.v!==v))throw Error("Vérifiez les colonnes de l’onglet de paie.");
    for(const r of XLSX.utils.sheet_to_json(s,{range:7,defval:""})){
      const k=String(r["Clé"]??'').trim();
      if(!k){if(r["Nom et prénom"])throw Error("Une ligne de paie a perdu son identifiant.");continue}
      if(seen.has(k))throw Error("Une ligne de paie est présente plusieurs fois.");
      seen.add(k);
      const x=people.get(k);
      if(!x)throw Error("Une équipe manque dans la sélection. Affichez le même périmètre que lors de l’export.");
      if(String(x.matricule??'').trim()!==String(r.Matricule??'').trim()||String(x.nom??'').trim()!==String(r["Nom et prénom"]??'').trim())throw Error("Le matricule ou le nom ne correspond plus à la ligne de paie.");
      for(const c of ['D','F','I','J','L']){
        const cell=s[c+(r.__rowNum__+1)],v=r[cols[c]];
        if(cell?.t==='e'||(cell?.f&&(cell.v===undefined||cell.v===null)))throw Error("Une cellule à importer contient une erreur de calcul.");
        if(c!=='L'&&v!==''&&!Number.isFinite(Number(String(v).replace(/\s/g,'').replace(',','.'))))throw Error("Un montant de la paie est invalide.");
      }
      rows.push(r);
    }
  }
  if(!rows.length)throw Error("Choisissez un classeur de paie mensuel contenant le détail des agents.");
  return rows;
}

function cpPhones346(profiles){
  // En cas de matricule partagé, ne jamais attribuer un numéro au hasard.
  const byId=new Map();
  for(const a of profiles){
    const id=String(a.matricule??'').trim();
    if(id)byId.set(id,byId.has(id)?'':String(a.tel||a.telephone||'').trim());
  }
  return r=>byId.get(String(r.matricule??'').trim())||'';
}

function cpStaffOrder343(entries){
  const profiles=new Map(AG.map(a=>[String(a.matricule),a]));
  const people=entries.map(entry=>{
    const r=entry.r,a=profiles.get(String(r.matricule));
    return {entry,nom:String(r.nom||''),fonction:r.fonction,badge:a?.badge,zone:a?.zone};
  });
  // Ne pas retrier arbitrairement une liste sans dossier RH accessible.
  if(!entries.some(e=>profiles.has(String(e.r.matricule))))return entries;
  return clsOrdre(people,/^Équipe [1-3]$/.test(entries[0].team)).map(a=>a.entry);
}

async function cpExcel341(){
  const id=cpId337(),role=ME?.role,view=VUE,uid=UID;
  await cpIdle337();
  const L=CPD,rev=cpRev337;
  const current=()=>uid===UID&&cpVisible337()&&!cpError337&&cpView337===id&&cpRead339()&&ME?.role===role&&VUE===view&&CPD===L&&cpRev337===rev;
  if(!current())return toast("Rechargez la paie avant l’export.");
  if(!L?.length)return toast("Aucune donnée à exporter");
  const params={annual:!!CPY,period:{a:PAIE.a,m:PAIE.m},scope:pSelLab(),month:MOIS[PAIE.m-1]};
  const make=()=>createPaie341(window.ExcelJS,L,params,{groupOf:pGrp,sectionOf:pBloc,sectionList:PB,siteOf:siteNom,statusOf:s=>STAT[s]||s,staffOrder:cpStaffOrder343,phoneOf:cpPhones346(AG)});
  let cfg;
  try{cfg=make()}catch(err){return toast(err.message)}
  const ns=cfg.services,missing=L.filter(x=>x.salaire_base==null).length;
  const expenses=!params.annual&&PSEL==="tout";
  mdOpen(`<div id="export341" style="display:grid;gap:14px;min-width:0">
    <div class="row"><h2 style="margin:0">Exporter la paie</h2><button id="no" type="button" class="btn" aria-label="Fermer">✕</button></div>
    <div><strong>${E(cfg.tag)} · ${E(params.scope)}</strong><div class="m">${E(cfg.dates)}<br>${L.length} personne${L.length>1?'s':''} · ${ns} service${ns>1?'s':''}</div></div>
    ${missing?`<div style="background:#fff1d7;color:#804000;border-radius:9px;padding:9px 12px">${missing} salaire${missing>1?'s':''} de base à renseigner</div>`:''}
    <div style="display:grid;gap:6px">
      <button id="pdf343" type="button" class="btn p" style="white-space:normal">PDF · Imprimer en une fois</button>
      <div class="m">Un seul document A4 pour toute la sélection.</div>
    </div>
    <div style="display:grid;gap:6px">
      <button id="book341" type="button" class="btn" style="white-space:normal">Excel · Un onglet par service</button>
      <div class="m">Équipes regroupées dans chaque feuille.${params.annual?' Cumul annuel en lecture seule.':' Modifiable et réimportable dans EPS.'}</div>
    </div>
    <div id="info341" class="m" role="status" aria-live="polite">${expenses?'Les deux formats incluent la synthèse et les dépenses particulières.'+(!VUE?' Les encaissements se modifient dans EPS uniquement.':''):params.annual?'Synthèse annuelle et détail des services.':'Pour inclure les dépenses particulières et la caisse, sélectionnez tous les sites et services.'}</div>
  </div>`);
  const root=$("#export341"),status=$("#info341");
  let busy=false,closed=false;
  const valid=()=>!closed&&root.isConnected&&$("#md").classList.contains("on");
  $("#no").onclick=()=>{closed=true;mdClose()};
  const check=()=>{if(!valid()||!current())throw Error("La paie a changé. Rouvrez l’export.")};
  async function save(pdf){
    if(busy||!valid())return;
    busy=true;
    const controls=root.querySelectorAll("button:not(#no)");
    controls.forEach(x=>x.disabled=true);
    status.textContent=pdf?"Préparation du PDF…":"Préparation du classeur Excel…";
    try{
      await cpIdle337();check();
      if(!pdf){await xjLoad();check()}
      if(expenses){
        const annexes=await annexesPaie350(month342(params.period));check();
        params.expenses=annexes.expenses;
        params.caisse=annexes.etat?.lignes;
      }
      const exp=make(),bytes=await (pdf?exp.pdf():exp.build("book"));
      check();
      const a=document.createElement("a");
      a.download=exp.output+(pdf?"_impression.pdf":"_par_service.xlsx");
      a.href=URL.createObjectURL(new Blob([bytes],{type:pdf?"application/pdf":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}));
      document.body.appendChild(a);
      try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
      closed=true;mdClose();toast(pdf?"PDF prêt à imprimer":"Classeur Excel prêt");
    }catch(err){if(valid())status.textContent="Export impossible. "+err.message}
    finally{busy=false;controls.forEach(x=>x.disabled=false)}
  }
  $("#pdf343").onclick=()=>save(true);
  $("#book341").onclick=()=>save(false);
}
