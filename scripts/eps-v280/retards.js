// Discipline · la présence et la décision partagent la même ligne (jour, matricule).
const rtCanTime=()=>!VUE&&TARDV.includes(ME.role)&&APW.includes(ME.role);
const rtCanAct=()=>!VUE&&TARDV.includes(ME.role)&&ME.role!=="responsable_comptabilite";
const rtTeam=x=>/^(Équipe|Manutention) \d$/.test(x.equipe)?apLab(x.equipe):x.equipe||x.service||"";
const rtTags=(text,cls="info")=>`<span class="bd ${cls}">${E(text)}</span>`;
const rtClock=s=>s?String(s).slice(0,5).replace(":"," h "):"Heure à préciser";
const rtCount=rows=>rows.length+" cas · "+new Set(rows.map(x=>x.matricule)).size+" agent"+(new Set(rows.map(x=>x.matricule)).size>1?"s":"");
async function rtRPC(p_action,p_data={}){
 const uid=UID, role=ME.role;
 if(!uid||!TARDV.includes(role)||VUE&&p_action!=="liste")throw Error("Accès indisponible.");
 const {data,error}=await sb.rpc("eps_retards",{p_action,p_data});
 if(uid!==UID||role!==ME.role)throw Error("Compte modifié. Rouvrez la page.");
 if(error)throw Error(error.message||"Relancez la consultation.");
 if(p_action==="liste"||p_action==="jour"){
  if(!Array.isArray(data))throw Error("Liste indisponible.");
  return data.filter(x=>agSvc(x)&&(x.equipe!==AS_TEAM||epsIsmail())&&(!VUE||AG.some(a=>a.matricule===x.matricule)));
 }
 return data;
}
async function discTardifs(){
 if(!TARDV.includes(ME.role))return "";
 let items;
 try{items=(await rtRPC("liste")).filter(x=>x.ouvert)}
 catch(e){return `<button class="btn" data-a="rtList">Retards à traiter · Actualiser</button>`}
 const n=items.length,k=items.filter(x=>!x.heure).length;
 return `<div class="rt280cut">Situations à traiter</div>
 <button type="button" class="card rt280ticket" data-a="rtList"><span aria-hidden="true">⏱️</span>
 <span><b>Retards à traiter</b><span class="m">${rtCount(items)}</span><span class="rt280tags">${k?rtTags(k+" horaire"+(k>1?"s":"")+" à préciser","warn"):""}${n-k?rtTags((n-k)+" à décider"):""}${n?"":'<span class="m">À jour · Voir l’historique</span>'}</span></span>
 <b>${n}</b><span class="m">›</span></button>
 ${rtCanTime()?'<button type="button" class="btn rt280add" data-a="rtNew">＋ Signaler un retard</button>':""}`
}
function rtStatus(x){
 if(x.ouvert)return (x.retard_suite==="de"||x.cas_decision==="de")?"Demande à établir":x.heure?"À décider":"À confirmer";
 if(x.retard_issue==="present")return "Pointage rectifié";
 if(x.retard_issue==="absent")return "Absence confirmée";
 if(x.retard_issue==="justifie")return "Retard justifié";
 if(x.cas_decision==="av_ecrit")return "Avertissement écrit proposé";
 if(x.retard_de_id||x.cas_de_id)return "Demande établie";
 return ({pardonner:"Pardonné",av_verbal:"Avertissement verbal",sans_suite:"Sans suite"})[x.cas_decision]||CASL[x.cas_decision]||RTS[x.retard_suite]||"Traité";
}
function rtFormArgs(x){return {jour:x.jour,matricule:x.matricule,version:x.version}}
async function rtOpen(startNew=false){
 const uid=UID, role=ME.role;
 if(!TARDV.includes(role))return;
 let history=false,rows=[],query="",saving=false,seq=0;
 const active=()=>uid===UID&&ME.role===role&&$("#md").classList.contains("on")&&!!$("#rt280");
 const btn=(id,label,css="")=>`<button class="btn ${css}" data-rt="${E(id)}" type="button">${label}</button>`;
 const title=x=>`<div class="rtName"><b>${E(x.nom)}</b><div class="m">${E(x.matricule)} · ${E(rtTeam(x))}</div></div>`;
 function show(label,content,actions={},back){
   seq++;
   mdOpen(`<div id="rt280"><div class="rtTop">${back?btn("back","←","rtIcon"):""}<h2>${E(label)}</h2>${btn("close","✕","rtIcon")}</div>${content}<div id="rtError" role="alert" hidden></div></div>`);
   const root=$("#rt280");$("#mf").scrollTop=0;
   root.onclick=async e=>{
     const b=e.target.closest("[data-rt]");if(!b||saving||!active())return;
     const key=b.dataset.rt;const cb=key==="close"?mdClose:key==="back"?back:actions[key];
     if(!cb)return;
     try{await cb(b)}catch(err){fail(err)}
   };
 }
 function fail(e){
   if(!active())return;
   const n=$("#rtError");n.hidden=false;n.textContent=e.message||"Erreur de connexion. Actualisez la liste.";n.scrollIntoView({block:"nearest"});
 }
 async function load(){
  const ticket=seq;const result=await rtRPC("liste");
  if(!active()||ticket!==seq)return false;
  rows=result;return true
 }
 const refresh=async()=>{if(await load())list()};
 function list(){
  const source=rows.filter(x=>history||x.ouvert),buckets=new Map();
  for(const x of source){if(!buckets.has(x.matricule))buckets.set(x.matricule,[]);buckets.get(x.matricule).push(x)}
  const groups=[...buckets.values()].sort((a,b)=>b.length-a.length||b[0].jour.localeCompare(a[0].jour));
  const actions={add:form,todo:()=>{history=false;list()},hist:()=>{history=true;list()},refresh};
  const cards=groups.map((g,i)=>{
    const x=g[0];actions["row"+i]=()=>detail(x);
    const date=fd(x.jour)+(x.heure?" · "+rtClock(x.heure):x.ouvert?" · Heure à préciser":"");
    return btn("row"+i,`<span>${title(x)}<span class="rt280tags">${rtTags(date,x.heure?"info":"warn")}${g.length>1?rtTags("+"+(g.length-1)+" autre"+(g.length>2?"s":"")):rtTags(rtStatus(x),x.ouvert?"info":"ok")}</span></span><span class="rtNb">${g.length}<small>cas</small></span> <span class="m">›</span>`,"rtPerson")
  }).join("");
  show("Retards à traiter",`<div class="row"><div class="m">${rtCount(source)}</div>${rtCanTime()?btn("add","＋ Signaler","p"):""}</div>
    <div class="rtTabs">${btn("todo","À traiter ("+rows.filter(x=>x.ouvert).length+")",!history?"p":"")}${btn("hist","Historique",history?"p":"")}${btn("refresh","↻","rtIcon")}</div>
    <input type="search" id="rtFind" placeholder="Nom, matricule ou équipe" aria-label="Rechercher un agent" value="${E(query)}">
    <div class="rtStack">${cards}<div id="rtEmpty" class="m">Aucun cas à afficher.</div></div>
    <div class="m">Touchez un agent pour voir toutes les dates et les décisions précédentes.</div>`,actions);
  const filter=()=>{query=$("#rtFind").value;let count=0;$("#rt280").querySelectorAll(".rtPerson").forEach((b,i)=>{
    const x=groups[i][0];b.hidden=!N([x.nom,x.matricule,x.equipe,rtTeam(x)].join(" ")).includes(N(query.trim()));if(!b.hidden)count++;
  });$("#rtEmpty").hidden=!!count};$("#rtFind").oninput=filter;filter();
 }
 async function commit(action,x,extra,after){
   if(!rtCanAct()||saving)return;
   saving=true;const root=$("#rt280");root.inert=true;
   try{
     await rtRPC(action,{...rtFormArgs(x),...extra});
     APT=0;APP=null;delete VC.disc;
     if(uid===UID&&role===ME.role){
       if(x.jour===apJour())await loadST().catch(()=>{});
       if(NAV==="disc")draw(2);
     }
     if(!active())return;
     try{if(!await load())return}catch(e){show("Enregistré",'<div class="m">Situation enregistrée. Actualisez la liste.</div>'+btn("reload","Actualiser"),{reload:refresh});return}
     const fresh=rows.find(r=>r.matricule===x.matricule&&r.jour===x.jour);
     if(after&&fresh)return after(fresh);
     toast("Décision enregistrée pour le "+fd(x.jour));list()
   }finally{root.inert=false;saving=false}
 }
 function form(){
   if(!rtCanTime())return;
   let people=[],picked=null;
   const save=now=>{
    if(!picked||!picked.matricule)return;
    if(picked.concerne)return openExisting();
    const heure=$("#rtH").value;if(!heure)throw Error("Indiquez l’heure d’arrivée.");
    return commit("signaler",picked,{heure,note:$("#rtNote").value.trim()},fresh=>{
     if(now)return detail(fresh);
     show("Arrivée enregistrée",`<div class="rtGood"><b>Présent depuis ${E(rtClock(fresh.heure))}</b><br>Aucune mesure prise. Ce cas reste à traiter.</div>
      <section>${title(fresh)}<div class="row">Shift <b>${fd(fresh.jour)}</b></div>
      <div class="row">Appel du matin <b>${E(morning(fresh))}</b></div><div class="row">Suivi ${rtTags("Retard à traiter","warn")}</div></section>
      <div class="m">Le pointage initial est conservé. La relève du soir reprend le même dossier.</div>
      ${btn("list","Voir les retards à traiter","p")}${btn("detail","Ouvrir le cas")}`,{list:()=>{history=false;query="";list()},detail:()=>detail(fresh)})
    })
   };
   const openExisting=async()=>{const x=picked;if(await load()){const match=rows.find(r=>r.matricule===x.matricule&&r.jour===x.jour);if(match)detail(match);else list()}};
   show("Signaler un retard",`<section><label>Date du shift<input type="date" id="rtD" max="${apJour()}" value="${apJour()}"></label>
    <label>Agent<select id="rtAgent"></select></label><div class="m" id="rtMorning"></div>
    <label>Heure d’arrivée réelle<input type="time" id="rtH"></label>
    <label>Observation (facultative)<textarea data-novx="1" rows="2" maxlength="1500" id="rtNote"></textarea></label></section>
    <div id="rtInfo" class="rtGood"></div>${btn("existing","Ouvrir le cas existant")}${btn("save","Enregistrer et traiter plus tard","p")}${btn("now","Enregistrer et traiter maintenant")}
    <div class="m">Une seule fiche par agent et par shift. L’appel du matin reste consultable.</div>`,{save:()=>save(false),now:()=>save(true),existing:openExisting},list);
   const day=$("#rtD"),select=$("#rtAgent"),time=$("#rtH"),status=$("#rtInfo");
   const update=()=>{
     picked=people.find(x=>x.matricule===select.value&&x.jour===day.value);
     const duplicate=!!picked?.concerne, blocked=picked&&["j","mp","c"].some(k=>[picked.statut,picked.matin].includes(k));
     $("#rtMorning").textContent=picked?picked.nom+" · "+picked.matricule+" · "+rtTeam(picked)+" · Appel du matin · "+morning(picked):"";
     status.textContent=!picked?"Choisissez un agent.":duplicate?"Un dossier existe déjà pour cet agent et ce shift.":blocked?"Vérifiez le statut protégé dans la situation du staff.":time.value?"Présent depuis "+rtClock(time.value)+" · Retard à traiter":"Indiquez l’heure réelle, même si la décision est reportée.";
     for(const key of ["save","now"]){const b=$('[data-rt="'+key+'"]');b.hidden=duplicate;b.disabled=!!blocked||!picked||!time.value}
     $('[data-rt="existing"]').hidden=!duplicate;
   };
   const reload=async()=>{
    const d=day.value;select.innerHTML='<option value="">Chargement…</option>';people=[];update();
    if(!d||d>apJour())return;
    try{
      const res=await rtRPC("jour",{jour:d});if(!select.isConnected||d!==day.value)return;
      people=res;
      const group=(name,items)=>items.length?`<optgroup label="${name}">${items.map(x=>`<option value="${E(x.matricule)}">${E(x.nom)} · ${E(rtTeam(x))} · ${E(x.matricule)}</option>`).join("")}</optgroup>`:"";
      const absent=x=>!x.concerne&&(x.matin==="nj"||x.statut==="nj");
      select.innerHTML='<option value="">Choisir un agent…</option>'+group("Absents le matin",people.filter(absent))+group("Autres agents",people.filter(x=>!absent(x)&&!x.concerne))+group("Cas existants",people.filter(x=>x.concerne));update()
    }catch(e){if(select.isConnected)fail(e)}
   };
   day.onchange=reload;time.oninput=update;select.onchange=update;return reload()
 }
 function morning(x){return ({p:"Présent",nj:"Absent",j:"Absence justifiée",mp:"Mise à pied",c:"Congé",r:"Retard"})[x.matin]||(!x.matin&&x.statut==="nj"?"Absence signalée":"Aucune exception relevée")}

 function detail(x){
   const all=rows.filter(z=>z.matricule===x.matricule),pending=all.filter(y=>y.ouvert).length;
   const actions={list,abs:()=>absCas(x.matricule)};
   const dates=all.map((y,i)=>{
     actions["date"+i]=()=>detail(y);
     return btn("date"+i,`<span>${fd(y.jour)}<span class="m">${y.heure?E(rtClock(y.heure)):y.ouvert?"Heure à préciser":"—"}</span></span>${rtTags(rtStatus(y),y.ouvert?"warn":"ok")}`,"rtDate"+(x===y?" rtChosen":""))
   }).join("");
   const write=rtCanAct()&&x.ouvert,canTime=write&&rtCanTime();
   const choices={justifie:"Justifier le retard",pardonner:"Pardonner",av:"Avertissement verbal",av_ecrit:"Avertissement écrit",de:"Demande d’explication",sans:"Sans suite",fix:"Rectifier le pointage"};
   let choice;
   const val=()=>$("#rtH")?.value||(!canTime?x.heure:"");
   const pick=k=>{
    choice=k;
    $("#rt280").querySelectorAll(".rtDecision").forEach(b=>b.classList.toggle("rtChosen",b.dataset.rt===k));
    $("#rtError").hidden=true;
    const dest=$("#rtFields");
    dest.innerHTML=`${k==="fix"?'<label>Pointage correct<select id="rtFix"><option value="present">Présent à l’heure</option><option value="corriger">Autre heure d’arrivée</option><option value="absent">Absence confirmée</option></select></label>':""}
      ${k==="justifie"?'<label>Autorisation accordée par<input id="rtWho" maxlength="150" placeholder="Nom du responsable"></label>':""}
      <label>${["fix","justifie","sans"].includes(k)?"Motif obligatoire":"Observation (facultative)"}<textarea data-novx="1" maxlength="1500" id="rtNote" rows="2"></textarea></label>
      <div class="m">${({pardonner:"L’arrivée reste dans l’historique, sans sanction.",av:"Le rappel verbal clôture ce cas.",av_ecrit:"Une demande d’explication ouvre la procédure écrite. L’avertissement reste à décider.",de:"Vous pourrez relire la demande avant de la remettre.",justifie:"Ce retard autorisé ne sera pas compté en paie.",fix:"La correction restera dans l’historique.",sans:"Ce dossier sera classé sans autre mesure."})[k]}</div>
      ${btn("review",["de","av_ecrit"].includes(k)?"Préparer la demande":"Vérifier la décision","p")}`;
    dest.hidden=false;dest.scrollIntoView({block:"nearest"});
   };
   const allowed=k=>canTime||(k==="sans"&&x.statut==="nj")||(["av","pardonner","sans"].includes(k)&&x.retard_issue==="retard"&&x.heure);
   const opts=Object.keys(choices).filter(allowed).map(k=>{actions[k]=()=>pick(k);return btn(k,choices[k],"rtDecision")}).join("");
   actions.review=async()=>{
     const k=$("#rtFix")?.value||choice,note=$("#rtNote").value.trim(),heure=val(),accord=$("#rtWho")?.value.trim();
     if(["fix","justifie","sans"].includes(choice)&&!note)throw Error("Précisez le motif.");
     if(k==="justifie"&&!accord)throw Error("Précisez le responsable ayant autorisé ce retard.");
     if(!["present","absent","sans"].includes(k)&&!heure)throw Error("Indiquez l’heure réelle d’arrivée.");
     if(k==="corriger"&&heure===x.heure)throw Error("Modifiez l’heure d’arrivée.");
     const info={...rtFormArgs(x),heure,note,accord};
     if(["av_ecrit","de"].includes(k)){
       if(!AG.some(a=>a.matricule===x.matricule))await loadAG();
       if(!active()||!rtCanTime())return;
       return denewOpen({m:x.matricule,date:x.jour,cas275:[{kind:"retard",date:x.jour,time:heure}],rt280:{op:k,info}})
     }
     const picktext=$("#rtFix")?.selectedOptions[0].textContent||choices[k];
     const go=()=>commit(k,x,info,k==="corriger"?detail:null);
     const restore=()=>{detail(x);if($("#rtH"))$("#rtH").value=heure;$("#rt280").querySelector('[data-rt="'+choice+'"]').click();$("#rtNote").value=note;if($("#rtFix"))$("#rtFix").value=k;if($("#rtWho"))$("#rtWho").value=accord};
     show("Vérifier la décision",`<section>${title(x)}<b>${E(picktext)}</b><div class="row">Shift <b>${fd(x.jour)}</b></div>
       ${heure&&!["present","absent"].includes(k)?'<div class="row">Arrivée réelle <b>'+E(rtClock(heure))+'</b></div>':""}
       ${accord?'<div>Accord de '+E(accord)+'</div>':""}${note?'<div class="m">'+E(note)+'</div>':""}</section>
       <div class="m">Seul le shift sélectionné sera modifié.</div>${btn("confirm","Confirmer","p")}${btn("edit","Retour")}`,{confirm:go,edit:restore},restore)
   };
   actions.hour=()=>{if(!val())throw Error("Précisez l’heure réelle.");return commit("heure",x,{heure:val(),note:x.retard_motif},fresh=>{detail(fresh);toast("Arrivée enregistrée. Décision en attente.")})};
   show("Retards à traiter",`<div class="row">${title(x)}${rtTags(pending+" à traiter",pending?"warn":"ok")}</div>
    <section><div class="row"><b>Historique des retards</b><span class="m">${all.length} cas</span></div><div class="rtDates">${dates}</div></section>
    <section><div class="row"><b>Shift du ${fd(x.jour)}</b>${rtTags(rtStatus(x),x.ouvert?"warn":"ok")}</div>
     ${x.matin?'<div class="m">Appel du matin · '+E(morning(x))+'</div>':""}
     ${[x.observation!==x.retard_motif&&x.observation,x.retard_motif,x.note,x.retard_autorise_par&&"Accord de "+x.retard_autorise_par,x.auteur&&"Par "+x.auteur].filter(Boolean).map(t=>'<div class="m">'+E(t)+'</div>').join("")}
     ${canTime?`<label class="rtField">Arrivée réelle<input id="rtH" type="time" value="${E((x.heure||"").slice(0,5))}"></label>${btn("hour","Enregistrer l’heure et traiter plus tard")}`:""}
     ${write&&opts?'<b>Suite à donner</b><div class="rtChoices">'+opts+'</div><div id="rtFields" hidden></div><div class="m">La mesure s’applique uniquement à la date sélectionnée.</div>':x.ouvert?'<div class="m">Consultation seule. La présence doit être confirmée par un responsable habilité.</div>':""}${write&&!canTime&&x.statut==="nj"?btn("abs","Mesures sur l’absence"):""}</section>${btn("list","Retour à la liste")}`,actions,list);
   if(canTime){
    const update=()=>{$('[data-rt="hour"]').hidden=!val()||val()===x.heure};
    $("#rtH").oninput=update;update()
   }
 }
 show("Retards à traiter",'<div class="m">Chargement des situations…</div>'+btn("refresh","Actualiser"),{refresh});
 try{if(await load()){if(startNew&&rtCanTime())return await form();list()}}catch(e){fail(e)}
}
queueMicrotask(()=>Object.assign(ACT,{rtList:()=>rtOpen(),rtNew:()=>rtOpen(true)}));
async function rtDocument(pre,document){
 if(!rtCanTime())throw Error("Accès refusé.");
 const {op,info}=pre.rt280;
 const data=await rtRPC(op,{...info,document});
 APT=0;APP=null;delete VC.disc;
 return data;
}
// Reprendre la présence du jour sans réécrire les lignes de l’appel initial.
async function rtEvening(e,jour){
 const {data,error}=await sb.from("statuts_jour").select("matricule,retard_issue,retard_heure,retard_motif,statut").eq("jour",jour).not("retard_issue","is",null);
 if(error)throw Error("Retards indisponibles. Rouvrez l’appel de 17 h.");
 const agents=new Set(apAg(e).map(a=>a.matricule)),values={};
 for(const x of data||[]){
   if(!agents.has(x.matricule))continue;
   if(x.statut==="p"&&x.retard_issue==="retard"&&x.retard_heure)values[x.matricule]={s:"r",h:x.retard_heure.slice(0,5),mo:x.retard_motif||""};
   if(x.statut==="p"&&["justifie","present"].includes(x.retard_issue))values[x.matricule]={s:"p"};
   if(x.statut==="nj"&&x.retard_issue==="absent")values[x.matricule]={s:"nj"};
 }
 return values;
}
