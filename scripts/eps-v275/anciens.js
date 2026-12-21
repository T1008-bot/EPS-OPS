// Les dossiers archivés restent hors du cache actif jusqu'à confirmation de la reprise.
async function exEmployes(){
  const user=UID, role=ME.role, canWrite=()=>user===UID&&role===ME.role&&!VUE&&AGW.includes(role);
  const fields="matricule,nom,tel,fonction,service,zone,site,equipe,date_embauche,date_depart,motif_depart,depart_a_confirmer,masque_listes,interdit_service";
  const icons={
    back:'M19 12H5m6-7-7 7 7 7',next:'m9 5 7 7-7 7',close:'M6 6l12 12M18 6 6 18',
    edit:'m15 5 4 4M4 20l5-1L21 7l-4-4L5 15z',restore:'M3 4v6h6M3 10a9 9 0 1 1 2 8 M12 7v5l3 2',
    check:'m5 12 4 4 10-10',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6'
  };
  const icon=k=>k?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>':"";
  const bt=(key,text,ico,primary=false)=>'<button type="button" class="btn '+(primary?'p':'')+'" data-rh="'+key+'" aria-label="'+E(text)+'">'+icon(ico)+(key==="close"||key==="back"?"":E(text))+'</button>';
  const pill=(text,ok=false)=>'<span class="bd '+(ok?'ok':'info')+'">'+E(text)+'</span>';
  const rows=values=>'<dl>'+values.map(([l,x])=>'<div><dt>'+E(l)+'</dt><dd>'+E(x||"—")+'</dd></div>').join("")+'</dl>';
  const dt=d=>d?fd(d):"—", eq=e=>equipeNomLong(e), unique=xs=>[...new Set(xs)];
  const options=(values,val,format=x=>x)=>values.map(x=>'<option value="'+E(x)+'" '+(x===val?'selected':'')+'>'+E(format(x))+'</option>').join("");
  const actions=(l,r)=>'<div class="r-acts">'+l+r+'</div>';
  const note=(s,ok=false)=>'<div class="r-note '+(ok?'good':'')+'">'+(ok?icon("check"):"")+E(s)+'</div>';
  const msg=e=>e?.message||"Lecture impossible. Réessayez.";
  let q="", archived=[], a, busy=false, listPos=0, choice, teams=[], modes, reviewData, hist=[];
  mdOpen('<section class="rh277"><div class="m">Chargement des anciens employés…</div></section>');
  const form=$("#mf"), root=form.querySelector(".rh277"), get=s=>root.querySelector(s);
  const live=()=>root.isConnected&&$("#md").classList.contains("on")&&UID===user&&ME?.role===role;
  const inside=x=>siteOk(x)&&agVis(x);
  function page(title,content,back){
    if(!live())return;
    root.innerHTML='<div class="r-head">'+bt("back","Retour","back")+'<b>'+E(title)+'</b>'+bt("close","Fermer","close")+'</div>'+content+'<div class="r-err" role="alert"></div>';
    get('[data-rh=back]').onclick=back;get('[data-rh=close]').onclick=mdClose;
    form.scrollTop=0;
    form.onsubmit=e=>{e.preventDefault();if(!busy)get('[data-rh=save]')?.click()};
  }
  function fail(text){if(!live())return;const box=get(".r-err");if(!box)return toast(text);box.textContent=text;box.scrollIntoView({block:"nearest"})}
  function identity(x){
    const abbr=x.nom.trim().split(/\s+/).slice(0,2).map(n=>n[0]).join("").toUpperCase();
    return '<div class="r-id"><span class="r-initial">'+E(abbr)+'</span><div><b>'+E(x.nom)+'</b><div class="m">Matricule '+E(x.matricule)+' · '+E(eq(x.equipe))+'</div></div></div>';
  }
  function warnings(x){
    const flags=[];
    if(/D$/i.test(x.matricule))flags.push("Le matricule "+x.matricule+" sera conservé avec son suffixe D. Il est exclu du récapitulatif de paie actuel. Vérifiez ce point avec la comptabilité.");
    if(x.masque_listes)flags.push("Le masquage existant de certaines listes reste en place.");
    if(x.interdit_service)flags.push("L’interdiction de service reste en vigueur.");
    return flags.length?'<div class="r-alert">'+flags.map(E).join("<br>")+'</div>':"";
  }
  function filter(){
    const terms=N(q).trim().split(/\s+/);
    const list=archived.filter(x=>terms.every(t=>N([x.nom,x.matricule,eq(x.equipe),x.equipe,x.tel].join(" ")).includes(t)));
    get(".r-list").innerHTML=list.map(x=>'<button type="button" class="card r-person" data-mat="'+E(x.matricule)+'"><span><b>'+E(x.nom)+'</b><span class="m">'+E(x.matricule)+' · '+E(eq(x.equipe))+'</span><span class="r-row">'+E(x.motif_depart||(x.depart_a_confirmer?"Départ à confirmer":"Motif non renseigné"))+'<small>'+E(dt(x.date_depart))+'</small></span></span>'+icon("next")+'</button>').join("")||'<div class="card m">Aucun ancien employé trouvé.</div>';
    get(".bd").textContent=list.length+(list.length>1?" dossiers":" dossier");
  }
  function list(){
    page("Effectifs & annuaire",'<div class="r-row"><h2>Anciens employés</h2>'+pill("Dossiers")+'</div><label class="r-search">'+icon("search")+'<input type="search" autocomplete="off" placeholder="Nom, matricule ou équipe" aria-label="Rechercher un ancien agent" value="'+E(q)+'"></label><div class="r-list"></div>',mdClose);
    filter();form.scrollTop=listPos;
    get("input").oninput=e=>{q=e.target.value;listPos=0;filter()};
  }
  async function reload(){
    page("Effectifs & annuaire",'<div class="m">Chargement des dossiers…</div>',mdClose);
    try{
      const found=await allRows(()=>sb.from("agents").select(fields).eq("actif",false).order("date_depart",{ascending:false,nullsFirst:false}).order("matricule"));
      if(!live())return;
      archived=found.filter(inside);list();
    }catch(e){fail(msg(e))}
  }
  async function details(x,saved=false){
    a=x;
    const h='<details class="card"><summary>Historique de l’agent</summary><div class="r-past">Chargement…</div></details>';
    page("Anciens employés",'<div class="r-row"><h2>Fiche de l’agent</h2>'+pill("Inactif")+'</div>'+
      (saved?note("Fiche enregistrée. L’agent reste inactif.",true):"")+
      '<div class="card r-flow">'+identity(x)+rows([["Fonction",x.fonction],["Affectation",x.service],...(x.zone?[["Zone",x.zone]]:[]),["Téléphone",x.tel],["Embauche initiale",dt(x.date_embauche)]])+'</div>'+
      '<div class="card"><b>Dernier départ</b>'+rows([["Date de départ",dt(x.date_depart)],["Motif",x.motif_depart||(x.depart_a_confirmer?"Départ à confirmer":"Non renseigné")]])+'</div>'+
      (canWrite()?actions(bt("edit","Modifier","edit"),bt("return","Réintégrer","restore",true)):"")+h,list);
    const slot=get(".r-past");
    try{
      const {data,error}=await sb.from("parcours_agent").select("type,date_effet,note,de,vers").eq("matricule",x.matricule).order("date_effet",{ascending:false}).order("id",{ascending:false});
      if(!live()||!slot.isConnected)return;
      if(error)throw error;
      hist=data||[];
      const lib={embauche:"Embauche",reprise:"Reprise",depart:"Départ",autre:"Note",changement_poste:"Changement de poste",affectation:"Affectation",promotion:"Promotion",regression:"Changement de fonction"};
      slot.innerHTML=hist.map(p=>'<div class="r-hist"><b>'+E(dt(p.date_effet))+' · '+E(lib[p.type]||p.type)+'</b><div class="m">'+E([p.de,p.vers].filter(Boolean).map(eq).join(" → "))+'</div>'+E(p.note)+'</div>').join("")||'<div class="m">Aucun autre événement accessible.</div>';
    }catch(e){if(slot.isConnected)slot.textContent="Historique indisponible."}
  }
  const field=(name,label,v,type="text",attrs="")=>'<label>'+E(label)+'<input name="'+name+'" type="'+type+'" value="'+E(v)+'" '+attrs+'></label>';
  const back=()=>details(a);
  function edit(){
    page("Fiche de l’agent",'<h2>Modifier la fiche</h2><div class="card r-flow"><div class="r-row"><b>Matricule '+E(a.matricule)+'</b>'+pill("Inactif")+'</div>'+
      field('nom','Nom et prénom',a.nom,'text','required maxlength="200"')+field('tel','Téléphone',a.tel,'tel','maxlength="60"')+
      field('fonction','Fonction',a.fonction,'text','maxlength="150"')+field('service','Affectation',a.service,'text','maxlength="150"')+
      field('zone','Zone',a.zone,'text','maxlength="150"')+
      field('date_embauche','Date d’embauche initiale',a.date_embauche,'date',(a.date_embauche?'required ':'')+'max="'+E(a.date_depart||today())+'"')+'</div>'+
      note("Ces corrections ne remettent pas l’agent dans l’effectif.")+
      actions(bt("cancel","Annuler"),bt("save","Enregistrer",null,true)),back);
  }
  function affectation(){
    const group=teams.filter(x=>x.equipe===choice.equipe);
    if(!group.length||choice.equipe===a.equipe){get(".r-team").innerHTML="";return}
    const services=unique(group.map(x=>x.service));
    if(!services.includes(choice.service))choice.service=services.length===1?services[0]:"";
    const jobs=unique(group.map(x=>x.fonction).filter(Boolean));
    const selections=(arr,key,label,fmt=x=>x)=>'<label>'+label+'<select name="'+key+'" required><option value="">Choisir</option>'+options(arr.filter(Boolean),choice[key],fmt)+'</select></label>';
    get(".r-team").innerHTML=selections(services,"service","Affectation")+
      (jobs.length?selections(unique([...jobs,...(a.fonction?[a.fonction]:[])]),"fonction","Fonction"):field("fonction","Fonction",choice.fonction,"text",'maxlength="150"'))+
      field("zone","Zone",choice.zone,"text",'maxlength="150"');
  }
  function restore(){
    const reprise=choice.kind==="reprendre";
    const radio=(k,title,sub)=>'<label class="r-radio"><input type="radio" name="kind" value="'+k+'" '+(choice.kind===k?'checked':'')+'><span>'+title+'<small>'+sub+'</small></span></label>';
    page("Fiche de l’agent",'<h2>Réintégrer l’agent</h2><div class="card r-flow">'+identity(a)+'<div class="m">'+E(a.motif_depart||"Départ")+(a.date_depart?' le '+E(dt(a.date_depart)):"")+'</div></div><div class="r-flow">'+
      radio("reprendre","Reprise du travail","Le départ reste dans l’historique.")+
      radio("annuler","Départ saisi par erreur","Le retrait est annulé et la correction est tracée.")+'</div>'+
      (reprise?'<div class="card r-flow">'+
       (a.date_depart?"":field("depart","Date du dernier départ",choice.depart,"date",'required max="'+today()+'"'))+
       field("reprise","Date de reprise",choice.reprise,"date",'required min="'+E(a.date_depart||a.date_embauche||"")+'" max="'+today()+'"')+
       '<label>Équipe d’affectation<select name="equipe">'+options(unique([a.equipe,...teams.map(x=>x.equipe)]),choice.equipe,eq)+'</select></label><div class="r-flow r-team"></div></div>':
       '<div class="card r-flow"><label>Motif de la correction<textarea required maxlength="500" rows="2" name="justification" placeholder="Ex. Mauvais matricule sélectionné">'+E(choice.justification)+'</textarea></label><div class="m">Affectation conservée · '+E(eq(a.equipe))+'</div></div>')+
      '<div class="m">Même matricule et même dossier. Les accès au compte restent inchangés.</div>'+warnings(a)+
      actions(bt("cancel","Annuler"),bt("verify","Vérifier",null,true)),back);
    if(reprise)affectation();
  }
  function review(){
    if(!form.reportValidity())return;
    // Inclure aussi les valeurs saisies par le sélecteur natif ou la dictée.
    for(const [key,val] of new FormData(form))if(Object.hasOwn(choice,key))choice[key]=val;
    const reprise=choice.kind==="reprendre",changed=reprise&&choice.equipe!==a.equipe;
    if(reprise&&(!choice.reprise||choice.reprise<choice.depart||choice.reprise>today()))return fail("Vérifiez les dates de départ et de reprise.");
    if(!reprise&&!choice.justification.trim())return fail("Saisissez le motif de la correction.");
    reviewData=reprise?{reprise:choice.reprise,equipe:choice.equipe,...(!a.date_depart?{depart:choice.depart}:{}),...(changed?{service:choice.service,fonction:choice.fonction,zone:choice.zone}:{})}:{justification:choice.justification.trim()};
    const values=[["Dernier départ",dt(reprise?choice.depart:a.date_depart)],["Motif initial",a.motif_depart],
      reprise?["Date de reprise",dt(choice.reprise)]:["Correction",choice.justification],
      ["Équipe retenue",eq(reprise?choice.equipe:a.equipe)]];
    if(changed)values.push(["Affectation",choice.service],["Fonction",choice.fonction],["Zone",choice.zone]);
    page("Réintégration",'<h2>'+(reprise?"Confirmer la reprise ?":"Annuler le départ ?")+'</h2><div class="card r-flow">'+identity(a)+rows(values)+'</div>'+
      note(reprise?"L’agent reviendra dans l’effectif et les listes d’appel de "+eq(choice.equipe)+". Son départ et sa reprise resteront dans son parcours.":"Le retrait sera annulé. La correction restera dans l’historique sans créer une nouvelle interruption.")+
      '<div class="r-alert">Cette action ne réactive pas un ancien compte utilisateur.</div>'+warnings(a)+
      actions(bt("revise","Retour"),bt("confirm","Confirmer","check",true)),restore);
  }
  async function submit(action,values){
    if(!live()||busy||!canWrite())return;
    const target=a, editOnly=action==="corriger";
    busy=true;const clicked=get(editOnly?'[data-rh=save]':'[data-rh=confirm]'),previous=clicked.innerHTML;
    const lock=[...root.querySelectorAll("button,input,textarea,select")];
    lock.forEach(b=>b.disabled=true);clicked.textContent="Enregistrement…";
    get(".r-err").textContent="";
    try{
      const {data,error}=await sb.rpc("eps_rh_ancien_agent",{p_matricule:target.matricule,p_action:action,p_avant:target,p_valeurs:values});
      if(error)throw error;
      if(!data||data.matricule!==target.matricule||data.actif!==!editOnly)throw Error("Réponse inattendue. Actualisez la fiche.");
    }catch(e){
      busy=false;lock.forEach(b=>b.disabled=false);clicked.innerHTML=previous;
      fail(msg(e));return;
    }
    busy=false;
    if(editOnly){
      if(!live())return;
      try{
        const {data,error}=await sb.from("agents").select(fields).eq("matricule",target.matricule).eq("actif",false).maybeSingle();
        if(!live())return;
        if(error||!data)throw Error();
        archived=archived.map(x=>x.matricule===data.matricule?data:x);
        return details(data,true);
      }catch{
        if(!live())return;
        toast("Correction enregistrée. Rechargement de la liste…");
        return reload();
      }
    }
    archived=archived.filter(x=>x.matricule!==target.matricule);
    const reprise=action==="reprendre";
    const active={...target,equipe:reprise?values.equipe:target.equipe};
    if(live()){
      page("Effectifs & annuaire",'<div class="r-row"><h2>Fiche de l’agent</h2>'+pill("Actif",true)+'</div>'+
        note("Réintégration enregistrée dans "+eq(active.equipe)+".",true)+
        '<div class="card r-flow">'+identity(active)+rows([["Embauche initiale",dt(target.date_embauche)],["Départ enregistré",dt(target.date_depart||values.depart)],
        reprise?["Reprise",dt(values.reprise)]:["Retrait annulé",values.justification]])+'</div>'+warnings(target)+bt("list","Retour aux anciens employés",null,true),list);
    }
    if(user!==UID)return;
    try{
      await loadAG();
      if(user!==UID)return;
      if(!AG.some(x=>x.matricule===target.matricule))throw Error();
      await draw(1);
    }catch{toast("Réintégration enregistrée. Rechargez l’annuaire pour actualiser les listes.")}
  }
  root.oninput=e=>{const t=e.target;if(choice&&t.name&&t.name!=="kind"&&t.name!=="equipe")choice[t.name]=t.value};
  root.onchange=e=>{
    const t=e.target;if(!choice)return;
    if(t.name==="kind"){choice.kind=t.value;restore()}
    if(t.name==="equipe"){
      choice.equipe=t.value;choice.service=a.service;choice.zone="";choice.fonction=a.fonction||"";
      if(!teams.some(x=>x.equipe===choice.equipe&&x.fonction===a.fonction))choice.fonction="";
      affectation();
    }
  };
  root.onclick=async ev=>{
    const b=ev.target.closest("button");if(!b||busy||!live())return;
    if(b.dataset.mat){
      const x=archived.find(p=>p.matricule===b.dataset.mat);if(!x)return;
      listPos=form.scrollTop;choice=null;return details(x);
    }
    const key=b.dataset.rh;
    if(key==="list")return list();
    if(!canWrite())return;
    if(key==="cancel")return back();
    if(key==="edit"){choice=null;return edit()}
    if(key==="save"&&form.reportValidity()){
      const values=Object.fromEntries(new FormData(form));
      if(!values.nom?.trim())return fail("Le nom est obligatoire.");
      return submit("corriger",values);
    }
    if(key==="return"){
      teams=AG.filter(x=>(x.site||null)===(a.site||null)&&x.equipe);
      choice={kind:"reprendre",depart:a.date_depart||"",reprise:today(),equipe:a.equipe,service:a.service,zone:a.zone||"",fonction:a.fonction||"",justification:""};
      return restore();
    }
    if(key==="verify")return review();
    if(key==="revise")return restore();
    if(key==="confirm")return submit(choice.kind,reviewData);
  };
  await reload();
}
