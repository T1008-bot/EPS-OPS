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
  function pay(){
    const real=choice.kind==="reprendre";
    const date=real?choice.reprise:a.date_depart||today();
    if(!date||date>today()||(real&&date<choice.depart))return '<div class="r-alert">Vérifiez la date de reprise.</div>';
    const day=new Date(date+"T00:00:00Z"),y=day.getUTCFullYear(),m=day.getUTCMonth()+Number(day.getUTCDate()>25);
    const iso=(month,n)=>new Date(Date.UTC(y,month,n)).toISOString().slice(0,10);
    const start=iso(m-1,26),end=iso(m,25),short=d=>dt(d).slice(0,5);
    const month=new Date(end).toLocaleDateString("fr-FR",{month:"long",year:"numeric",timeZone:"UTC"});
    const debut=real?date:(a.date_embauche&&a.date_embauche>start?a.date_embauche:start);
    const n=1+(Date.parse(end)-Date.parse(debut))/86400000;
    const before=real&&choice.depart>=start&&choice.depart<date;
    let bars="";
    for(let j=26;iso(m-1,j)<=end;j++)bars+='<i class="'+(iso(m-1,j)>=debut?'r-covered':'')+'"></i>';
    return '<div class="card r-pay"><div class="r-row"><b>Paie · '+E(month)+'</b>'+pill(!real&&debut===start?"Mois complet":n+(n>1?" jours":" jour")+(before?" de reprise":""),true)+'</div>'+
      '<strong>'+E(real?"À partir du "+dt(date):"Du "+short(debut)+" au "+dt(end))+'</strong><div class="r-bars" aria-hidden="true">'+bars+'</div>'+
      '<div class="r-row r-scale">'+E(short(start))+'<b>'+(real?'Reprise le '+E(short(date)):'Retrait annulé')+'</b>'+E(short(end))+'</div>'+
      '<div class="m">'+(real?'Inscription automatique au récapitulatif dès la reprise.'+(before?' Les jours dus avant le départ restent acquis.':''):'Aucune réduction de paie liée à ce retrait.')+'</div></div>';
  }
  let request=0;
  function band(){
    if(a.site&&!["aino","aino_nett","aino_manut"].includes(a.site))return a.site;
    if(/chef|supervis/i.test(choice.fonction||"")||/^Encadrement/i.test(choice.service||""))return "encadrement";
    return /^Manutention/.test(choice.equipe)?"manutention":"nettoyage";
  }
  let checked=null,timer;
  function numberMarkup(){
    const canStrip=/^[0-9]+D$/i.test(a.matricule);
    return '<div class="r-mat"><div class="r-row"><label for="rhNumber">Matricule</label>'+
      bt("initial","Reprendre "+a.matricule)+'</div>'+
      '<div class="r-row r-number"><div class="r-input"><input id="rhNumber" name="matricule" inputmode="numeric" aria-describedby="rhMatHelp" value="'+E(choice.matricule)+'" required autocomplete="off" spellcheck="false">'+icon("edit")+'</div>'+
      (canStrip?bt("sans","Sans D"):"")+bt("free","N° libre")+'</div>'+
      '<div id="rhMatHelp" class="m r-mat-msg" role="status"></div></div>';
  }
  function feedback(text,state){
    const input=get("#rhNumber"),status=get("#rhMatHelp");
    checked=state==="ok"||state==="initial"?input.value.trim().toUpperCase():null;
    input.setAttribute("aria-invalid",String(state==="bad"));
    status.className="m r-mat-msg r-"+state;
    status.textContent=text;
    get('[data-rh=verify]').disabled=!checked;
    get('[data-rh=free]').disabled=state==="suggest";
    for(const b of root.querySelectorAll(".r-number button"))b.setAttribute("aria-pressed",String(b.dataset.rh===choice.method));
    if(state==="retry")status.insertAdjacentHTML("beforeend",bt("retry","Réessayer"));
  }
  function verifyNumber(wait=0){
    clearTimeout(timer);
    const seq=++request,input=get("#rhNumber");
    if(!input)return;
    get(".r-err").textContent="";
    const m=input.value.trim().toUpperCase(),target=a;
    if(m===target.matricule)return feedback("Saisissez un numéro libre, même hors série, ou utilisez les boutons.","initial");
    if(!/^[0-9]+$/.test(m))return feedback("Indiquez un numéro ou reprenez le matricule initial.","bad");
    const current=()=>live()&&seq===request&&input.isConnected&&canWrite();
    feedback("Vérification du matricule…","pending");
    timer=setTimeout(async()=>{
      if(!current())return;
      try{
        const {data,error}=await sb.rpc("eps_rh_ancien_agent",{p_matricule:target.matricule,p_action:"verifier_matricule",p_avant:target,p_valeurs:{matricule:m}});
        if(!current())return;
        if(error)throw error;
        if(data?.matricule!==m||typeof data.disponible!=="boolean")throw Error("Vérification indisponible.");
        if(!data.disponible)return feedback(m+" est déjà attribué ou réservé. Saisissez un autre numéro ou touchez « N° libre ».","bad");
        feedback(choice.method==="sans"?"✓ Numéro disponible. Seul le D est retiré.":choice.method==="free"?"✓ N° libre dans la série de "+eq(choice.equipe)+".":"✓ Numéro disponible. La saisie libre est autorisée hors série.","ok");
      }catch(e){if(current())feedback(msg(e),"retry")}
    },wait);
  }
  function pick(method,mat){
    choice.method=method;
    choice.series=method==="free"?band():"";
    get("#rhNumber").value=choice.matricule=mat;
    verifyNumber();
  }
  async function suggest(){
    const seq=++request,input=get("#rhNumber"),series=band();
    clearTimeout(timer);
    choice.method="free";choice.series="";
    feedback("Recherche du prochain numéro de la série…","suggest");
    try{
      const {data,error}=await sb.rpc("agent_matricule_suivant",{p_service:series});
      if(seq!==request||!live()||!input.isConnected)return;
      if(error||!data)throw Error(error?"Recherche indisponible. Réessayez ou saisissez un numéro.":"Série complète. Saisissez un numéro libre ou reprenez le matricule initial.");
      pick("free",String(data));
    }catch(e){
      if(seq!==request||!live()||!input.isConnected)return;
      pick("initial",a.matricule);
      fail(msg(e));
    }
  }
  function updateSeries(){
    if(choice.method==="free"&&choice.series!==band())suggest();
  }
  function restore(){
    const real=choice.kind==="reprendre";
    const radio=(k,title)=>'<label class="r-radio"><input type="radio" name="kind" value="'+k+'" '+(choice.kind===k?'checked':'')+'><span>'+title+'</span></label>';
    page("Anciens employés",'<h2>Réintégrer l’agent</h2><div class="card r-flow">'+identity(a)+'<div class="r-row r-depart">'+E(a.motif_depart||"Départ")+'<b>'+E(dt(a.date_depart))+'</b></div></div><div class="r-mode">'+
      radio("reprendre","Reprise du travail")+radio("annuler","Départ par erreur")+'</div>'+
      '<div class="card r-flow">'+(real?
       (a.date_depart?"":field("depart","Date du dernier départ",choice.depart,"date",'required max="'+today()+'"'))+
       field("reprise","Date de reprise",choice.reprise,"date",'required min="'+E(a.date_depart||a.date_embauche||"")+'" max="'+today()+'"'):
       '<label>Motif de la correction<textarea data-novx="1" required maxlength="500" rows="2" name="justification" placeholder="Ex. Mauvais dossier sélectionné">'+E(choice.justification)+'</textarea></label>')+
       '<label>Équipe d’affectation<select name="equipe">'+options(unique([a.equipe,...teams.map(x=>x.equipe)]),choice.equipe,eq)+'</select></label><div class="r-flow r-team"></div>'+
       numberMarkup()+'</div>'+
       '<div class="r-preview">'+pay()+'</div>'+warnings(a)+actions(bt("cancel","Annuler"),bt("verify","Vérifier",null,true)),back);
    affectation();
    if(choice.method==="free"&&choice.series!==band())suggest();else verifyNumber();
    get("#rhNumber").onfocus=e=>e.target.select();
  }
  function review(){
    if(!form.reportValidity())return;
    if(!checked||get("#rhNumber").value.trim().toUpperCase()!==checked)return verifyNumber();
    for(const [key,val] of new FormData(form))if(Object.hasOwn(choice,key))choice[key]=val;
    const real=choice.kind==="reprendre",changed=choice.equipe!==a.equipe;
    if(real&&(!choice.reprise||choice.reprise<choice.depart||choice.reprise>today()))return fail("Vérifiez les dates de départ et de reprise.");
    if(!real&&!choice.justification.trim())return fail("Saisissez le motif de la correction.");
    const m=choice.matricule.trim().toUpperCase();
    reviewData={matricule:m,equipe:choice.equipe,...(changed?{service:choice.service,fonction:choice.fonction,zone:choice.zone}:{}),
      ...(real?{reprise:choice.reprise,...(!a.date_depart?{depart:choice.depart}:{})}:{justification:choice.justification.trim()})};
    const change=(old,v)=>old===v?v:old+" → "+v;
    const values=[["Équipe",change(eq(a.equipe),eq(choice.equipe))],["Matricule",change(a.matricule,m)],
      ["Dernier départ",dt(real?choice.depart:a.date_depart)],["Motif initial",a.motif_depart],
      real?["Date de reprise",dt(choice.reprise)]:["Correction",choice.justification]];
    if(changed)values.push(["Affectation",choice.service],["Fonction",choice.fonction],["Zone",choice.zone]);
    page("Réintégration",'<h2>'+(real?"Confirmer la reprise ?":"Annuler le départ ?")+'</h2><div class="card r-flow">'+identity(a)+rows(values)+'</div>'+pay()+
      note((real?"Le départ et la reprise seront conservés.":"L’annulation restera dans l’historique sans créer d’interruption.")+" Les accès au compte restent inchangés.")+warnings(a)+
      actions(bt("revise","Modifier"),bt("confirm","Confirmer","check",true)),restore);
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
      if(!data||data.matricule!==(editOnly?target.matricule:values.matricule)||data.actif!==!editOnly)throw Error("Réponse inattendue. Actualisez la fiche.");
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
    const active={...target,equipe:values.equipe,matricule:values.matricule};
    if(live()){
      page("Effectifs & annuaire",'<div class="r-row"><h2>Fiche de l’agent</h2>'+pill("Actif",true)+'</div>'+
        note("Réintégration enregistrée dans "+eq(active.equipe)+".",true)+
        '<div class="card r-flow">'+identity(active)+rows([...(active.matricule!==target.matricule?[["Ancien matricule",target.matricule]]:[]),["Embauche initiale",dt(target.date_embauche)],["Départ enregistré",dt(target.date_depart||values.depart)],
        reprise?["Reprise",dt(values.reprise)]:["Retrait annulé",values.justification]])+'</div>'+pay()+warnings(target)+bt("list","Retour aux anciens employés",null,true),list);
    }
    if(user!==UID)return;
    try{
      await loadAG();
      if(user!==UID)return;
      if(!AG.some(x=>x.matricule===active.matricule))throw Error();
      await draw(1);
    }catch{toast("Réintégration enregistrée. Rechargez l’annuaire pour actualiser les listes.")}
  }
  root.oninput=e=>{const t=e.target;if(choice&&t.name&&t.name!=="kind"&&t.name!=="equipe")choice[t.name]=t.value;
    if(t.name==="matricule"){choice.method="manual";choice.series="";verifyNumber(260)}
    if(choice&&(t.name==="fonction"||t.name==="service"))updateSeries();
    if(t.name==="reprise"||t.name==="depart")get(".r-preview").innerHTML=pay();
  };
  root.onchange=e=>{
    const t=e.target;if(!choice)return;
    if(t.name==="kind"){choice.kind=t.value;restore()}
    if(t.name==="equipe"){
      choice.equipe=t.value;choice.service=a.service;choice.zone="";choice.fonction=a.fonction||"";
      if(!teams.some(x=>x.equipe===choice.equipe&&x.fonction===a.fonction))choice.fonction="";
      if(choice.equipe===a.equipe){choice.fonction=a.fonction;choice.zone=a.zone||""}
      affectation();updateSeries();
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
      choice={method:"initial",series:"",matricule:a.matricule,kind:"reprendre",depart:a.date_depart||"",reprise:today(),equipe:a.equipe,service:a.service,zone:a.zone||"",fonction:a.fonction||"",justification:""};
      return restore();
    }
    if(key==="free")return suggest();
    if(key==="initial")return pick("initial",a.matricule);
    if(key==="sans"&&/^[0-9]+D$/i.test(a.matricule))return pick("sans",a.matricule.slice(0,-1));
    if(key==="retry")return verifyNumber();
    if(key==="verify")return review();
    if(key==="revise")return restore();
    if(key==="confirm")return submit(choice.kind,reviewData);
  };
  await reload();
}
