function cpRows341(wb,snapshot,filename=""){
  const all=wb.SheetNames.map(name=>wb.Sheets[name]);
  const marker=s=>[s.M1?.v,s.O1?.v].find(v=>typeof v==='string'&&v.startsWith('EPS341|'));
  const first=snapshot?.[0];
  if(!first||!all.length)throw Error("Rechargez la paie avant l’import.");
  const dates=first.periode_debut+'|'+first.periode_fin;
  const periodErr=()=>{throw Error("Ce fichier ne correspond pas à la période de paie affichée.")};
  if(!all.some(marker)){
    const match=filename.match(/^Paie_.*_(\d{4}-\d\d-\d\d)_au_(\d{4}-\d\d-\d\d)(?:\s*\(\d+\))?\.xlsx?$/i);
    if(match&&match.slice(1).join('|')!==dates)periodErr();
    if(/^Paie_.*_annee_\d{4}/i.test(filename))throw Error("Le cumul annuel est en lecture seule.");
    if(all[0].M8?.v==='Clé'||all[0].O8?.v==='Clé')throw Error("La période de ce classeur est absente.");
    return XLSX.utils.sheet_to_json(all[0],{defval:""});
  }
  const rows=[],seen=new Set(),people=new Map(snapshot.map(x=>[String(x.cle).trim(),x]));
  const cols={A:"Matricule",B:"Nom et prénom",D:"Salaire de base",F:"Prime",I:"Retenue prêts",J:"Autres retenues",L:"Observation",M:"Clé"};
  for(const s of all){
    const meta=marker(s);
    if(!meta){if(s.M8?.v==="Clé"||s.O8?.v==="Clé")throw Error("La période manque sur une feuille.");continue}
    const [,kind,mode,from,to]=meta.split('|');
    if(mode==='A')throw Error("Le cumul annuel est en lecture seule.");
    if(mode!=='M'||from+'|'+to!==dates)periodErr();
    if(kind==='JOURS'||kind==='TOTAL')continue;
    if(kind!=='PAIE'||Object.entries(cols).some(([k,v])=>s[k+8]?.v!==v))throw Error("Vérifiez les colonnes de l’onglet de paie.");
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

async function cpExcel341(b){
  const id=cpId337(),role=ME?.role,view=VUE;
  await cpIdle337();
  const L=CPD,rev=cpRev337;
  const current=()=>cpVisible337()&&!cpError337&&cpView337===id&&cpRead339()&&ME?.role===role&&VUE===view&&CPD===L&&cpRev337===rev;
  if(!current())return toast("Rechargez la paie avant l’export.");
  if(!L?.length)return toast("Aucune donnée à exporter");
  const params={annual:!!CPY,period:{a:PAIE.a,m:PAIE.m},scope:pSelLab(),month:MOIS[PAIE.m-1]};
  const make=()=>createPaie341(window.ExcelJS,L,params,{groupOf:pGrp,sectionOf:pBloc,sectionList:PB,siteOf:siteNom,statusOf:s=>STAT[s]||s});
  let cfg;
  try{cfg=make()}catch(err){return toast(err.message)}
  const n=cfg.teams.length,count=L.length,missing=L.filter(x=>x.salaire_base==null).length;
  const options=cfg.teams.map((t,i)=>`<option value="${i}">${E(t.title)} (${t.people.length})</option>`).join("");
  mdOpen(`<div id="export341" style="display:grid;gap:12px;min-width:0">
    <div class="row"><h2 style="margin:0">Exporter la paie</h2><button id="no" type="button" class="btn" aria-label="Fermer">✕</button></div>
    <div><strong>${E(cfg.tag)} · ${E(params.scope)}</strong><div class="m">${E(cfg.dates)}<br>${count} personne${count>1?'s':''} · ${n} groupe${n>1?'s':''}</div></div>
    ${missing?`<div style="background:#fff1d7;color:#804000;border-radius:9px;padding:9px 12px">${missing} salaire${missing>1?'s':''} de base à renseigner</div>`:''}
    <div style="display:grid;gap:6px">
      <button id="pack341" type="button" class="btn p" style="white-space:normal">Un fichier Excel par équipe · ZIP</button>
      <div class="m">Une synthèse et ${n} classeur${n>1?'s':''} avec les onglets Paie et Présences.</div>
    </div>
    <button id="book341" type="button" class="btn" style="white-space:normal">Un seul classeur avec un onglet par équipe</button>
    <div style="border-top:1px solid #cad8e8;padding-top:10px;display:grid;gap:7px;min-width:0">
      <label for="team341" style="margin:0">Une seule équipe</label>
      <select id="team341" style="width:100%;min-width:0">${options}</select>
      <button class="btn" id="one341" type="button" style="white-space:normal">Télécharger cette équipe · Excel</button>
    </div>
    <div id="info341" class="m" role="status" aria-live="polite">${params.annual?'Le cumul annuel est en lecture seule.':'Pour réimporter les modifications, choisissez un fichier Excel individuel ou le classeur complet. Décompressez le ZIP au préalable.'}</div>
  </div>`);
  const root=$("#export341"), status=$("#info341"), pick=$("#team341");
  let busy=false,closed=false;
  const valid=()=>!closed&&root.isConnected&&$("#md").classList.contains("on");
  $("#no").onclick=()=>{closed=true;mdClose()};
  const check=()=>{if(!valid()||!current())throw Error("La paie a changé. Rouvrez l’export.")};
  const wait=()=>new Promise(resolve=>setTimeout(resolve,0));
  async function save(mode){
    if(busy||!valid())return;
    busy=true;
    const index=+pick.value,controls=root.querySelectorAll("button:not(#no),select");
    controls.forEach(x=>x.disabled=true);
    status.textContent="Préparation du fichier Excel…";
    try{
      await cpIdle337();check();await xjLoad();check();
      const exp=make(),t=exp.teams[index],zip=mode==="pack";
      const bytes=zip?await exp.pack(async(i,n)=>{check();status.textContent=`Préparation du classeur ${i} sur ${n}…`;await wait()}):await exp.build(mode,mode==="one"?t:null);
      check();
      const a=document.createElement("a");
      a.download=mode==="one"?t.file:exp.output+(zip?"_par_equipe.zip":".xlsx");
      a.href=URL.createObjectURL(new Blob([bytes],{type:zip?"application/zip":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}));
      document.body.appendChild(a);
      try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
      closed=true;mdClose();toast(zip?"Archive prête · "+n+" classeur"+(n>1?"s":"")+" et une synthèse":"Classeur Excel prêt");
    }catch(err){if(valid())status.textContent="Export impossible. "+err.message}
    finally{busy=false;controls.forEach(x=>x.disabled=false)}
  }
  for(const mode of ["pack","book","one"])$("#"+mode+"341").onclick=()=>save(mode);
}
