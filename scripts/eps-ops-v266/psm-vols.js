// Vols • les instantanés du tableau sont en lecture seule, jamais de requête au clic sur le compteur.
let tableauVols = { vols: [], groupes: [], alertes: [], erreur: false };
const libServiceVol = s => s === "cabine" ? "Nettoyage cabine" : s === "manutention" ? "Manutention" : s;
function boutonChevauchements(liste, erreur, vols, groupes) {
  const alertes = liste || [];
  tableauVols = {vols, groupes, alertes, erreur:!!erreur};
  const services = [...new Set(alertes.map(o=>libServiceVol(o.service)))].join(" · ");
  const n = alertes.length, hot = alertes.some(o=>o.niveau==="alerte");
  return '<button type="button" class="card ov271" data-a="ovDetails" aria-haspopup="dialog"><strong class="'+(hot?"hot":"")+'">'+
    (erreur?"!":n)+'</strong><span><b>'+(n===1?"Chevauchement détecté":"Chevauchements détectés")+'</b><small>'+
    (erreur?"Données indisponibles · réessayer":E(services||"Aucun chevauchement significatif"))+'</small></span><i aria-hidden="true">›</i></button>';
}
function detailsChevauchements() {
  const {alertes,erreur}=tableauVols;
  if(erreur)return draw(1);
  const services=new Set(alertes.map(o=>o.service));
  mdOpen('<div class="row"><h2>Chevauchements détectés</h2><button type="button" class="btn" id="no" aria-label="Fermer">✕</button></div>'+
    '<div class="m">'+alertes.length+' créneau'+(alertes.length>1?'x':'')+' · '+services.size+' service'+(services.size>1?'s':'')+'</div>'+
    (alertes.map(o=>'<div class="card ovCard"><div class="row"><b>'+E(libServiceVol(o.service))+'</b>'+
      (o.niveau==="alerte"?'<span class="bd bad">Alerte</span>':'<span class="bd warn">Surveillance</span>')+'</div>'+
      '<b>'+dmy(o.debut)+' · '+hh(o.debut)+' – '+(ymd(o.debut)===ymd(o.fin)?'':dmy(o.fin)+' · ')+hh(o.fin)+'</b>'+
      '<div class="ovNum">'+E(o.vols)+'</div><div class="row"><span><b>'+E(o.nb_vols)+'</b> vols</span><span><b>'+E(o.besoin)+'</b> agents nécessaires</span></div></div>').join("")||'<div class="m">Aucun chevauchement significatif.</div>')+
    '<button type="button" class="btn p" id="ovBack">Retour au programme</button>');
  $("#mf").scrollTop=0;
  $("#ovBack").onclick=$("#no").onclick=mdClose;
}

const pmCodes=["WCHS","WCHR","WCHC"], pmLib={WCHS:"Escaliers",WCHR:"Longues distances",WCHC:"Jusqu’au siège"};
const pmChiffres=m=>m?.parse?.saisie_wch===true;
const pmEditable=m=>m?.source==="manuel" && m.type==="PSM";
const pmTotal=c=>c.WCHS+c.WCHR+c.WCHC;
const pmLire=m=>Object.fromEntries(pmCodes.map(k=>[k,Number(m?.parse?.ssr?.[k])||0]));
const pmSens=v=>v.sens==="A"?"Arrivée":"Départ";
const pmResume=c=>pmTotal(c)+" WCH · "+pmCodes.map(k=>c[k]+" "+k).join(" · ");
function pmTexte(v,m,a) {
  const c=pmLire(m), st=volSt(v,a), h=st[3]?.endsWith("—")?st[0]:st[3] || volHoraireTexte(v,a);
  return ["PSM — Vol "+v.numero+" · "+pmSens(v)+" du "+dmy(v.heure_prevue),h,
    "Réception · "+dmy(m.recu_le)+" à "+hh(m.recu_le),
    "Total WCH · "+pmTotal(c),...pmCodes.map(k=>k+" · "+c[k])].filter(Boolean).join("\n");
}
function pmPartager(v,m,a) {
  return '<a class="btn pmwa" style="background:#118749;color:#fff;border-color:#118749" href="https://wa.me/?text='+
    encodeURIComponent(pmTexte(v,m,a))+'" target="_blank" rel="noopener noreferrer">WhatsApp</a>';
}
function pmActionsFiche(v,L,a){
  return L.filter(pmEditable).map(m=>'<div class="row" style="flex-wrap:wrap;gap:7px;margin-top:7px"><button type="button" class="btn" data-a="pmEdit" data-i="'+E(v.id)+'" data-msg="'+E(m.id)+'">Modifier</button>'+
    (pmChiffres(m) && L.length>1 ? pmPartager(v,m,a):"")+'</div>').join("");
}
function pmOuvrir(id, msg, choisir=false) {
  const ids=tableauVols.groupes.find(g=>g.includes(id)) || [id];
  return ACT.msgchip({dataset:{i:ids[0],j:ids[1],g:"PSM",leg:id,msg,choisir}});
}
function pmChoisir(id) {
  if(id)return pmOuvrir(id,null,true);
  const choix=tableauVols.vols.filter(v=>!vCargo(v)&&v.statut!=="annule");
  mdOpen('<div class="pm271"><div class="row"><h2>Ajouter un message</h2><button type="button" class="btn" id="no">✕</button></div>'+
    '<b>PSM · Saisie manuelle</b><label for="pmVol">Vol du shift affiché</label><select id="pmVol"><option value="">Choisir le vol</option>'+
    choix.map(v=>'<option value="'+E(v.id)+'">'+E(v.numero)+' · '+pmSens(v)+' · '+dmy(v.heure_prevue)+' '+hh(volMesure(v)||v.heure_estimee||v.heure_prevue)+'</option>').join("")+
    '</select><button type="button" class="btn p" id="pmStart" disabled>Ouvrir le PSM</button>'+
    '<button type="button" class="btn" data-a="msgColler">Coller un PSM / LDM / CPM</button></div>');
  $("#no").onclick=mdClose;
  $("#pmVol").onchange=()=>$("#pmStart").disabled=!$("#pmVol").value;
  $("#pmStart").onclick=()=>pmOuvrir($("#pmVol").value);
}
// Une correction vise exclusivement l’identifiant de l’entrée manuelle, sur le même mouvement.
async function pmSauver(v,ancien,c,recu) {
  if(!MSGR.includes(ME.role)||vCargo(v)|| (ancien && (!pmEditable(ancien)||ancien.vol_id!==v.id)))
    throw Error("Modification impossible pour ce PSM.");
  const p=ancien?.parse||{}, rev=p.revision_wch||0;
  const ssr={...p.ssr,...c};
  const parse={...p,ssr,pmr:pmTotal(c),aucun:false,saisie_wch:true,revision_wch:rev+1,
    modifie_le:new Date().toISOString(),modifie_par:ME.nom};
  if(ancien?.recu_le && Date.parse(ancien.recu_le)-Date.parse(recu)>=0 && Date.parse(ancien.recu_le)-Date.parse(recu)<60000)recu=ancien.recu_le;
  const row={parse,recu_le:recu,brut:"PSM · "+pmSens(v)+" "+v.numero+"\n"+pmResume(c)};
  if (ancien && !pmChiffres(ancien) && !p.aucun) parse.original_manuel=true;
  if (parse.original_manuel) delete row.brut;
  let req;
  if(ancien) {
    req=sb.from("messages_vol").update(row).eq("id",ancien.id).eq("vol_id",v.id).eq("type","PSM").eq("source","manuel");
    req=rev ? req.eq("parse->>revision_wch",String(rev)) : req.is("parse->>revision_wch",null);
  } else {
    const {data,error}=await sb.from("messages_vol").select("id").eq("vol_id",v.id).eq("type","PSM").limit(1);
    if(error) throw error;
    if(data?.length)throw Error("Un PSM existe déjà. Rouvrez la pastille pour le consulter.");
    req=sb.from("messages_vol").insert({...row,vol_id:v.id,type:"PSM",numero:v.numero,jour:ymd(v.heure_prevue),
      station:"NKC",source:"manuel",par:ME.nom,hash:"eps-psm-wch:"+v.id});
  }
  const {data,error}=await req.select("*").maybeSingle();
  if(error?.code==="23505")throw Error("Ce PSM existe déjà. Rouvrez la pastille pour le modifier.");
  if(error)throw error;
  if(!data)throw Error("PSM modifié ailleurs ou accès refusé. Rouvrez le vol pour vérifier.");
  return data;
}

// Sur une rotation chaque mouvement conserve ses propres valeurs, y compris pendant la saisie.
function pmPanneau(blocs,messages,options) {
  const drafts=new Map();
  const ids=blocs.map(x=>x.v.id);
  const autorise=MSGR.includes(ME.role);
  const items=blocs.map(x=>{
    const tous=msgOf(x.v,messages,blocs.map(b=>b.v)).filter(m=>m.type==="PSM");
    const manuel=tous.find(m=>m.id===options.msg&&pmEditable(m)) ||
      tous.find(pmChiffres) || x.L.find(pmEditable) || (!x.L.length && tous.find(pmEditable));
    return {...x,manuel};
  });
  const premier=items.find(x=>x.v.id===options.leg)||items[0];
  const bouton=(id,label,style="")=>'<button type="button" class="btn '+style+'" id="'+id+'">'+label+'</button>';
  function afficher(x,modif=false) {
    const {v,manuel:m,allocation:a,L}=x;
    const ed=autorise && !vCargo(v) && (!L.length || m) && (modif || !L.length);
    const legs=items.length<2?"":'<div class="legs">'+items.map((b,i)=>'<button type="button" class="btn '+(b===x?'on':'')+'" data-leg="'+i+'" aria-pressed="'+(b===x)+'">'+
      pmSens(b.v)+' '+(v.numero===b.v.numero?E(volSt(b.v,b.allocation)[3]||volHoraireTexte(b.v,b.allocation)):E(b.v.numero))+'</button>').join("")+'</div>';
    const haut='<div class="pm271"><div class="row"><div><h2>'+(ed&&m?'Modifier le PSM':'PSM')+' · '+E(v.numero)+'</h2><small>'+
      pmSens(v)+' · '+dmy(v.heure_prevue)+' · '+E(volSt(v,a)[3]||volHoraireTexte(v,a))+'</small></div>'+
      bouton("no","✕")+'</div>'+legs;
    const fiche='<button type="button" class="btn" data-a="volfiche" data-i="'+E(ids[0])+'"'+(ids[1]?' data-j="'+E(ids[1])+'"':'')+'>Fiche du vol</button>';
    let contenu="";
    if(ed) {
      const c=pmLire(m);
      const d=drafts.get(v.id)||{c,total:pmTotal(c),fixe:false,date:m?.recu_le?new Date(m.recu_le).toISOString().slice(0,16):nowL()};
      drafts.set(v.id,d);
      const input=(k,val)=>'<input id="pm'+k+'" type="number" inputmode="numeric" step="1" min="0" aria-label="'+(k==='T'?'Total WCH':k)+'" value="'+(Number.isFinite(val)?val:'')+'">';
      contenu=(m&&!m.parse?.aucun?'<small>Saisie manuelle · Les données d’origine sont conservées.</small>':
        '<div class="tabs271"><button type="button" class="btn on" aria-pressed="true">Saisie manuelle</button>'+
        '<button type="button" class="btn" data-a="msgTexte" data-i="'+E(v.id)+'" data-k="PSM">Texte / photo</button></div>')+
        '<label class="row">Réception <input type="datetime-local" id="pmDate" required value="'+E(d.date)+'"></label>'+
        '<div class="sum271 row"><label for="pmT"><b>Total WCH</b><small>Somme des 3 catégories</small></label>'+input('T',d.total)+'</div>'+
        pmCodes.map(k=>'<div class="each271"><label for="pm'+k+'"><b>'+k+'</b><small>'+pmLib[k]+'</small></label><div class="step271">'+
          '<button type="button" class="btn" data-code="'+k+'" data-step="-1" aria-label="Retirer un '+k+'">−</button>'+
          input(k,d.c[k])+'<button type="button" class="btn" data-code="'+k+'" data-step="1" aria-label="Ajouter un '+k+'">+</button></div></div>').join("")+
        '<div id="pmHint" class="msg271" aria-live="polite"></div><div class="pmerror" id="pmErr" role="alert"></div>'+
        '<div class="buttons271">'+bouton("pmAnn","Annuler")+bouton("pmSave",m?"Enregistrer":"Enregistrer le PSM","p save271")+'</div>';
    } else if(pmChiffres(m)) {
      const c=pmLire(m);
      contenu='<div class="row"><b>Saisie manuelle</b><span class="bd ok">Enregistré</span></div>'+
        '<div class="sum271 row"><b>Total WCH</b><strong>'+pmTotal(c)+'</strong></div>'+
        '<div class="stats271">'+pmCodes.map(k=>'<div><small>'+k+'</small>'+c[k]+'</div>').join("")+'</div>'+
        '<small>Réception · '+dmy(m.recu_le)+' à '+hh(m.recu_le)+'</small>'+
        '<div class="buttons271">'+pmPartager(v,m,a)+(autorise?bouton("pmMod","Modifier","p"):"")+'</div>'+
        '<div class="buttons271">'+fiche+'<button type="button" class="btn" data-a="msgcopy" data-t="'+E(pmTexte(v,m,a))+'">Copier</button></div>';
    } else {
      const i=blocs.findIndex(b=>b.v.id===v.id);
      contenu=(L.length?'<div class="row"><span class="bd ok">Reçu</span>'+(m&&autorise?bouton("pmMod","Modifier"):"")+'</div>'+
        '<textarea id="mct'+i+'" rows="8">'+E(waMsg("PSM",v,L,a))+'</textarea>'+
        '<div class="buttons271"><button type="button" class="btn pmwa" data-a="mcwa" data-i="'+i+'">WhatsApp + image</button>'+
        '<button type="button" class="btn" data-a="mccp" data-i="'+i+'">Copier</button></div>':'<div class="m">Aucun PSM reçu pour ce vol.</div>')+fiche;
    }
    mdOpen(haut+contenu+'</div>');
    const form=$("#mf"), panel=form.querySelector(".pm271");
    form.scrollTop=0;
    $("#no").onclick=mdClose;
    panel.querySelectorAll("[data-leg]").forEach(b=>b.onclick=()=>afficher(items[+b.dataset.leg],drafts.has(items[+b.dataset.leg].v.id)));
    if(!ed) {
      if($("#pmMod"))$("#pmMod").onclick=()=>afficher(x,true);
      return;
    }
    const d=drafts.get(v.id), total=$("#pmT"), hint=$("#pmHint"), save=$("#pmSave"), err=$("#pmErr");
    const valide=n=>Number.isSafeInteger(n)&&n>=0&&n<=2147483647;
    function verifier(){
      const ok=pmCodes.every(k=>valide(d.c[k]))&&valide(pmTotal(d.c));
      if(ok&&!d.fixe){d.total=pmTotal(d.c);total.value=d.total}
      const egal=ok&&d.total===pmTotal(d.c);
      if(egal)d.fixe=false;
      hint.classList.toggle("warning",!egal);
      hint.textContent=egal?"La saisie des nombres suffit.":!ok?"Saisissez des nombres entiers positifs ou nuls.":"La somme des catégories est de "+pmTotal(d.c)+" WCH.";
      if(ok&&!egal){
        const utiliser=document.createElement("button");utiliser.type="button";utiliser.textContent="Utiliser le total calculé";
        utiliser.onclick=()=>{d.fixe=false;verifier()};hint.append(utiliser);
      }
      panel.querySelectorAll('[data-step="-1"]').forEach(b=>b.disabled=!(d.c[b.dataset.code]>0));
      save.disabled=!egal||!d.date||!Number.isFinite(Date.parse(d.date+"Z"));
    }
    panel.querySelectorAll('input[type="number"]').forEach(i=>{
      i.onfocus=()=>i.select();
      i.oninput=()=>{if(i===total){d.fixe=true;d.total=i.valueAsNumber}else d.c[i.id.slice(2)]=i.valueAsNumber;verifier()};
    });
    panel.querySelectorAll("[data-step]").forEach(b=>b.onclick=()=>{
      const k=b.dataset.code;
      d.c[k]=Math.max(0,(Math.trunc(d.c[k])||0)+Number(b.dataset.step));
      $("#pm"+k).value=d.c[k];verifier();
    });
    $("#pmDate").oninput=e=>{d.date=e.target.value;verifier()};
    $("#pmAnn").onclick=()=>{drafts.delete(v.id);if(m&&!m.parse?.aucun)afficher(x);else mdClose()};
    verifier();
    save.onclick=async()=>{
      if(save.disabled)return;
      const controls=panel.querySelectorAll("input,button");
      controls.forEach(b=>b.disabled=true);
      err.textContent="";save.textContent="Enregistrement…";
      try {
        const row=await pmSauver(v,m,d.c,fromL(d.date));
        drafts.delete(v.id);
        x.manuel=row;x.L=[row,...L.filter(o=>o.id!==row.id)];
        blocs[items.indexOf(x)].L=x.L;
        if(panel.isConnected && $("#md").classList.contains("on"))afficher(x);
        if(NAV==="vols"||NAV==="tach"||NAV==="shift")draw(1);
      } catch(e) {
        controls.forEach(b=>b.disabled=false);
        save.textContent="Enregistrer";err.textContent=e.message||"Échec de l’enregistrement. Réessayez.";verifier();
      }
    };
  }
  afficher(premier,!!options.msg);
}

// Fiche du vol : conserver les actions de consultation et de partage du rendu natif.
// Extraire les choix avant affichage, afin d'avoir un seul menu pour la rotation.
function ficheMouvement276(html,v,mouvements){
  const page=document.createElement("template");
  page.innerHTML=html;
  const carte=page.content.querySelector('[data-a="msgColler"]')?.closest('.card');
  if(!carte)return html;
  const lignes=[...carte.querySelectorAll(':scope > div > .bd')];
  const types=lignes.map(b=>{
    const k=b.textContent.trim(), ligne=b.parentElement;
    const present=!!ligne.querySelector('[data-a="msgcopy"]');
    const aucun=!present&&!ligne.querySelector('[data-a="msgnone"]');
    return {k,ligne,present,aucun};
  });
  const attendus=MT.filter(k=>volMessageAttendu(v,k));
  // Si le modèle de la fiche évolue, garder tous les contrôles natifs.
  if(types.length!==attendus.length||types.some((t,i)=>t.k!==attendus[i]))return html;
  const horaire=page.content.querySelector('h2 + .m b')?.textContent || volSt(v)[3] || volHoraireTexte(v);
  mouvements.push({v,horaire,types:types.map(({k,present,aucun})=>({k,present,aucun}))});
  const lus=types.filter(t=>t.present||t.aucun);
  if(lus.length){
    const lecture=document.createElement('details');
    lecture.className='lu276';
    lecture.innerHTML='<summary>Messages du vol '+lus.map(t=>'<span class="bd ok">'+t.k+(t.present?'':' · aucun')+'</span>').join('')+'</summary>';
    for(const t of lus)lecture.append(t.ligne);
    page.content.append(lecture);
  }
  const manquants=types.filter(t=>!t.present&&!t.aucun).map(t=>t.k);
  if(mdue(v)&&manquants.length){
    const alerte=document.createElement("div");
    alerte.className="m";
    alerte.innerHTML='<span class="bd bad">Non reçu</span> '+manquants.join(' · ');
    page.content.append(alerte);
  }
  carte.remove();
  return page.innerHTML;
}

queueMicrotask(()=>{
  const standard=ACT.volfiche;
  ACT.volfiche=async b=>{
    if(!MSGR.includes(ME.role))return standard(b);
    const ids=[b.dataset.i,b.dataset.j].filter(Boolean);
    const {data,error}=await sb.from("vols").select("*").in("id",ids);
    if(error||!data?.length)return toast(error?"Lecture du vol impossible. Réessayez.":"Vol introuvable");
    const jambes=volArriveeDabord(data),mouvements=[],parts=[];
    for(const v of jambes){
      const html=await ACT.fichehtml(v.id,v,jambes);
      if(html)parts.push(ficheMouvement276(html,v,mouvements));
    }
    if(!parts.length)return toast("Vol introuvable");
    finFiche276($("#mf"),mouvements,parts);
  };
  const coller=ACT.msgColler;
  ACT.msgColler=b=>{
    const resultat=coller(b);
    if(b?.dataset?.cargo==="1"){
      const titre=$("#mf h2");
      if(titre) titre.textContent="Ajouter un LDM / CPM";
    }
    return resultat;
  };
});
function finFiche276(f,mouvements,parts){
  const titre=MT.filter(k=>mouvements.some(x=>x.types.some(t=>t.k===k))).join(" / ");
  f.innerHTML=parts.join('<hr style="margin:20px 0;border:0;border-top:2px solid var(--b)">') +
    '<div class="fin276"><button type="button" class="btn" id="no">Fermer</button>'+
    (titre?'<button type="button" class="btn p" id="ouvrir276">＋ Ajouter '+titre+'</button>':'')+'</div>';
  f.onsubmit = e => e.preventDefault();
  $("#md").classList.add("on");
  const fermer = f.querySelector("#no");
  fermer.onclick=mdClose;
  f.scrollTop=0;
  const ouvrir=f.querySelector("#ouvrir276");
  if(!ouvrir||!mouvements.length||!MSGR.includes(ME.role))return;
  ouvrir.onclick=()=>{
    if(!MSGR.includes(ME.role))return;
    const pos=f.scrollTop, fiche=document.createDocumentFragment();
    while(f.firstChild) fiche.append(f.firstChild);
    const retour=()=>{
      f.replaceChildren(fiche);
      ouvrir.focus({preventScroll:true});
      f.scrollTop=pos;
    };
    const afficher=(i)=>{
      const {v,types}=mouvements[i];
      const chevron='<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
      const clip='<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><rect x="5" y="5" width="14" height="16" rx="2"/><rect x="9" y="2" width="6" height="5" rx="1" fill="var(--pl)"/><path d="M9 12h6M9 16h4"/></svg>';
      const option=(action,code,titre,description,cle='')=>'<button type="button" class="opt276" data-a="'+action+'" data-i="'+E(v.id)+'"'+(cle?' data-k="'+cle+'"':'')+'><span class="ico276" aria-hidden="true">'+code+'</span><span><strong>'+titre+'</strong><span class="m">'+description+'</span></span>'+chevron+'</button>';
      const attente=types.filter(t=>!t.present&&!t.aucun);
      const absentes=types.filter(t=>!t.present&&t.aucun);
      const leg=(x)=>pmSens(x.v)+' · '+E(x.v.numero);
      const quand=(x)=>dmy(x.v.heure_prevue)+' · '+E(x.horaire);
      f.innerHTML='<div class="msg276"><div class="row"><button class="btn" type="button" id="retour276">← Fiche du vol</button><button type="button" class="btn" id="no" aria-label="Fermer">✕</button></div>'+
        '<h2>Ajouter un message</h2>'+
        (mouvements.length>1?'<div class="mv276">'+mouvements.map((x,j)=>'<button type="button" data-mv276="'+j+'" class="btn '+(i===j?'p':'')+'" aria-pressed="'+(i===j)+'">'+leg(x)+'<span>'+quand(x)+'</span></button>').join("")+'</div>':'<div><b>'+leg(mouvements[i])+'</b> · '+quand(mouvements[i])+'</div>')+
        '<div class="options276">'+attente.map(({k})=>option('msgman',k,'Ajouter le '+k,k==='PSM'?'Saisie manuelle, texte ou photo':'Texte ou photo',k)).join('')+
        option('msgColler',clip,'Coller un message','Un ou plusieurs messages à la fois')+'</div>'+
        (types.some(t=>t.present)?'<div class="m">Déjà reçu sur ce vol · '+types.filter(t=>t.present).map(t=>t.k).join(' · ')+'</div>':'')+
        (absentes.length?'<div class="m">Absence confirmée · '+absentes.map(t=>t.k).join(' · ')+'</div>':'')+
        (attente.length?'<details><summary>Confirmer l’absence d’un message</summary><div class="none276">'+attente.map(({k})=>'<button type="button" class="btn" data-a="msgnone" data-i="'+E(v.id)+'" data-k="'+k+'">Aucun '+k+'</button>').join('')+'</div></details>':'')+
        '</div>';
      if(vCargo(v))f.querySelector('[data-a="msgColler"]').dataset.cargo="1";
      f.querySelector("#retour276").onclick=retour;
      f.querySelector("#no").onclick=mdClose;
      f.querySelectorAll("[data-mv276]").forEach(b=>b.onclick=()=>afficher(+b.dataset.mv276));
      f.scrollTop=0;
      (f.querySelector('[data-mv276][aria-pressed="true"]')||f.querySelector("#retour276")).focus({preventScroll:true});
    };
    afficher(0);
  };
}
