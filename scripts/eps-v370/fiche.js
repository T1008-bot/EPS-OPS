/* EPS 370 · Actions rapides liées au dossier ouvert. */
function ficheOK370(mat){
  return !!FC?.vis&&!!FC.a&&!!UID&&!!ME&&String(mat)===String(FC.a.matricule)&&dosVis(FC.a);
}
function discPerm370(mat,kind,id=null,fresh=null){
  if(!ficheOK370(mat)||VUE||!Array.isArray(FC.dd)||!(ACC[ME.role]||[]).includes("disc"))return false;
  if(kind==="DE")return id==null&&canCreate367();
  if(!["AVT","MAP"].includes(kind)||!DE_ETAB.includes(ME.role))return false;
  if(id==null)return true;
  const d=fresh||FC.dd.find(x=>String(x.id)===String(id));
  return !!d&&String(d.id)===String(id)&&String(d.matricule)===String(mat)&&d.type==="DE"&&
    ["signee","refus"].includes(d.de_etape)&&d.suite!=="decide"&&d.avis_mesure!=="classement"&&
    !FC.dd.some(x=>String(x.parent_id)===String(id)&&x.statut!=="refuse")&&
    (!/^superviseur_/.test(ME.role)||d.etabli_par===UID||d.avis_par===UID||
      (Array.isArray(d.transmis_a)&&d.transmis_a.includes(UID)));
}
function ficheIcon370(key){
  const icons={
    file:"M6 3h8l4 4v14H6z M13 3v5h5 M9 12h6 M9 16h6",
    scale:"M12 3v17 M6 20h12 M4 6h16 M5 6l-3 8h6z M19 6l-3 8h6z",
    calendar:"M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M8 14h2 M14 14h2 M8 17h2",
    transfer:"M3 8h17l-4-4 M21 16H4l4 4",
    folder:"M3 5h7l2 3h9v12H3z",
    cash:"M2 6h20v12H2z M15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0 M5 12h.1 M19 12h.1",
    pen:"M4 16 17 3l4 4L8 20l-5 1z M14 6l4 4"
  };
  return `<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]||icons.file}"/></svg>`;
}
function ficheRow370(action,label,note="",icon="file"){
  return `<button type="button" data-q370="${E(action)}">${ficheIcon370(icon)}<span>${E(label)}${note?`<small>${E(note)}</small>`:""}</span><span aria-hidden="true">›</span></button>`;
}
function ficheFooter370(){
  const mat=FC.a.matricule;
  if(!ficheOK370(mat))return "";
  const rh=(!VUE&&dmAllowed370(ME.role,"autre"))||Array.isArray(FC.dm);
  const disc=Array.isArray(FC.dd)&&(ACC[ME.role]||[]).includes("disc");
  if(!rh&&!disc)return "";
  const toggle=(k,icon,title)=>`<button type="button" aria-expanded="false" aria-controls="eps-rh-options" data-q370="${k}">${ficheIcon370(icon)}${title}</button>`;
  return `<section id="eps-rh-quick" aria-label="Actions rapides"><div class="svt">Actions rapides</div>
    <div class="q370pair">${rh?toggle("rh","file","Demandes RH"):""}${disc?toggle("disc","scale","Discipline"):""}</div>
    <div id="eps-rh-options" tabindex="-1" hidden></div></section>`;
}
const ficheGroups370={
  perms:["Permissions","permission_depart","permission_jours"],
  conges:["Congés","conge_sans_solde","anticipation_conge"],
  finance:["Prêt ou avance","pret","avance"]
};
function ficheMenu370(mat,key){
  const row=ficheRow370, yes=t=>!VUE&&dmAllowed370(ME.role,t);
  let html="";
  if(key==="rh"){
    if(yes("permission_depart"))html+=row("perms","Permissions","Départ ou absence · avec ou sans solde","calendar");
    if(yes("conge_sans_solde"))html+=row("conges","Congés","Sans solde ou anticipation de congé","calendar");
    if(yes("transfert"))html+=row("transfert","Demande de transfert","Changer de service, de site ou les deux","transfer");
    if(yes("justificatif"))html+=row("justificatif","Justificatif d’absence","Joindre une pièce au dossier");
    if(yes("pret"))html+=row("finance","Prêt ou avance","Préparer une demande financière","cash");
    if(yes("autre"))html+=row("autre","Autre document RH");
    if(Array.isArray(FC.dm))html+=row("history","Voir les demandes","Historique de l’agent","folder");
  }else if(Object.hasOwn(ficheGroups370,key)){
    const [title,...items]=ficheGroups370[key];
    html=`<div class="q370sub"><button class="btn" type="button" data-q370="rh">← Retour</button><b>${E(title)}</b></div>`+
      items.filter(yes).map(t=>row(t,DMT[t],key==="perms"?"Précisez avec ou sans solde":"")).join("");
  }else if(key==="disc"&&Array.isArray(FC.dd)){
    if(discPerm370(mat,"DE"))html+=row("DE",discTypes370.DE,"Ouvrir un nouveau dossier","pen");
    if(discPerm370(mat,"AVT"))html+=row("AVT",discTypes370.AVT,"Après signature ou refus de signer");
    if(discPerm370(mat,"MAP"))html+=row("MAP",discTypes370.MAP,"Depuis une demande ou en saisie manuelle","calendar");
    html+=row("files","Dossiers disciplinaires",FC.dd.length?"Consulter les documents et les suites":"Aucun dossier","folder");
  }
  return html;
}
function discCase370(x){
  const mat=FC.a.matricule, id=+x.id;
  if(!Number.isSafeInteger(id)||!ficheOK370(mat)||String(mat)!==String(x.matricule)||VUE||x.type!=="DE")return "";
  const btn=(kind,txt)=>`<button type="button" class="btn" data-case370="${kind}" data-id370="${id}">${txt}</button>`;
  let s=canAvis367(x)?btn("avis","Avis et suite"):"";
  for(const k of ["AVT","MAP"])if(discPerm370(mat,k,id))s+=btn(k,discTypes370[k]);
  return s?`<div class="q370sub">${s}</div>`:"";
}

function ficheQuick370(mat,group){
  if(!ficheOK370(mat))return;
  ficheDraw();
  const toggle=$("#eps-rh-quick [data-q370='"+(group==="rh"?"rh":"disc")+"']");
  toggle?.click();
}
function ficheBind370(){
  const root=$("#eps-rh-quick"), mat=String(FC.a.matricule), user=UID, current=FC;
  const close=()=>{discForget370();mdClose()};
  $("#no").onclick=close;
  $("#no").setAttribute("aria-label","Fermer la fiche");
  if(!root)return;
  const ok=()=>current===FC&&user===UID&&root.isConnected&&ficheOK370(mat);
  const opts=$("#eps-rh-options"), toggles=[...root.querySelectorAll(".q370pair button")];
  const msg=()=>toast("Cette action n’est plus disponible. Rouvrez la fiche.");
  const detail=k=>{
    ficheDraw(k);
    $("#fx").scrollIntoView({block:"start"});
  };
  $("#fx").addEventListener("click",event=>{
    const b=event.target.closest("[data-case370]");
    if(!b)return;
    if(!ok()||VUE)return msg();
    const id=+b.dataset.id370,k=b.dataset.case370,d=FC.dd?.find(x=>+x.id===id&&String(x.matricule)===mat);
    if(!d)return msg();
    if(k==="avis"&&canAvis367(d))return avisRoute367(id);
    if(discPerm370(mat,k,id))return discOpen370(mat,k,id);
    msg();
  });
  root.onclick=event=>{
    const b=event.target.closest("[data-q370]");
    if(!b)return;
    if(!ok())return msg();
    const k=b.dataset.q370;
    if(k==="files"&&FC.dd)return detail("disc");
    if(k==="history"&&FC.dm)return detail("dem");
    if(Object.hasOwn(discTypes370,k))return discChoose370(mat,k);
    if(Object.hasOwn(DMT,k))return !VUE&&dmAllowed370(ME.role,k)?demQuick370(mat,k):msg();
    const collapse=b.getAttribute("aria-expanded")==="true";
    toggles.forEach(t=>t.setAttribute("aria-expanded",String(!collapse&&t.dataset.q370===(k==="disc"?"disc":"rh"))));
    opts.innerHTML=collapse?"":ficheMenu370(mat,k);
    opts.hidden=!opts.innerHTML;
    if(!opts.hidden){
      opts.focus({preventScroll:true});
      root.scrollIntoView({block:root.offsetHeight>$("#mf").clientHeight?"start":"nearest"});
    }
  };
}
function discChoose370(mat,kind){
  if(!discPerm370(mat,kind))return toast("Document indisponible pour cette fiche.");
  if(kind==="DE")return discOpen370(mat,kind);
  const list=FC.dd.filter(d=>discPerm370(mat,kind,d.id));
  if(kind==="AVT"&&list.length===1)return discOpen370(mat,kind,+list[0].id);
  if(kind==="MAP"&&!list.length)return discOpen370(mat,kind);
  const user=UID, current=FC;
  mdOpen(`<section class="q370chooser"><div class="q370sub"><button class="btn" id="q370back" type="button">← Retour</button></div>
    <h2>${discTypes370[kind]}</h2><b>${E(FC.a.nom)} · ${E(mat)}</b>
    <p>${list.length?"Choisissez la demande d’explication à laquelle rattacher ce document.":"Aucune demande disponible. Un avertissement exige une demande signée ou un refus de signer enregistré."}</p>
    ${list.map(d=>ficheRow370(String(d.id),d.ref+" · "+d.objet,(d.de_etape==="refus"?"Refus de signer":"Signée")+(d.test?" · ESSAI":""),"folder")).join("")}
    ${kind==="MAP"?ficheRow370("manual","Saisie manuelle","Proposition à faire valider","pen"):
      !list.length&&discPerm370(mat,"DE")?ficheRow370("new","Créer une demande d’explication","","pen"):""}
    </section>`);
  const box=$(".q370chooser");
  $("#mf").scrollTop=0;
  $("#q370back").onclick=()=>{if(user===UID&&current===FC)ficheQuick370(mat,"disc")};
  box.onclick=event=>{
    const b=event.target.closest("[data-q370]");
    if(!b||user!==UID||current!==FC||!box.isConnected)return;
    const k=b.dataset.q370;
    if(k==="manual"&&kind==="MAP")return discOpen370(mat,"MAP");
    if(k==="new")return discOpen370(mat,"DE");
    if(list.some(x=>String(x.id)===k))return discOpen370(mat,kind,+k);
  };
}
