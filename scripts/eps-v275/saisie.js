// Deux étapes, mêmes contrôles lors de l’enregistrement.
function etape275(a,b,review){
  a.hidden=review;b.hidden=!review;
  $("#mf").scrollTop=0;
  for(const t of (review?b:a).querySelectorAll("textarea"))taFit(t);
}
function resume275(node,values){
  node.innerHTML=values.filter(pair=>pair[1]!=null&&pair[1]!=="").map(([l,v])=>`<div><span>${E(l)}</span><b>${E(String(v))}</b></div>`).join("");
}
function titre275(s){
  return s.trim().split(/[\n.!?]/)[0].trim().slice(0,80)||s.trim().slice(0,80);
}
function horaires275(dates,civilite){
  const e=civilite==="Mme"?"e":"",abs=dates.filter(x=>x.kind==="absence"),ret=dates.filter(x=>x.kind==="retard");
  const group=xs=>[...new Set(xs.map(x=>x.team||""))].map(team=>{
    const groupDates=xs.filter(x=>(x.team||"")===team),pl=groupDates.length>1;
    const parts=groupDates.map(x=>fd(x.date)+(x.kind==="retard"?" à "+x.time.replace(":"," h "):""));
    const desc=parts.length===1?parts[0]:parts.slice(0,-1).join(", ")+" et "+parts.at(-1);
    return (pl?"des shifts des ":"du shift du ")+desc+(team?", "+(pl?"auxquels":"auquel")+" l’équipe "+team+" était affectée":"");
  }).join(", ainsi que ");
  const phrases=[];
  if(abs.length){
    const plural=abs.length>1;
    phrases.push("Selon le planning de service et les états de présence disponibles, il a été constaté que vous étiez absent"+e+" lors "+group(abs)+". "+
    (plural?"Ces absences n’ont":"Cette absence n’a")+" fait l’objet d’aucune notification préalable à la hiérarchie, "+
    (plural?"n’ont été autorisées par aucun responsable habilité et demeurent":"n’a été autorisée par aucun responsable habilité et demeure")+" sans justification portée à notre connaissance.");
  }
  if(ret.length){
    const intro=(abs.length?"Il a également été constaté":"Selon le planning de service et les états de présence disponibles, il a été constaté")+" que vous vous êtes présenté"+e;
    const heure=t=>t.replace(":"," h ");
    if(ret.length===1&&ret[0].start){
      const x=ret[0],aff=x.team?" au sein de l’équipe "+x.team:"";
      phrases.push(`${intro} à votre poste le ${fd(x.date)} à ${heure(x.time)}, alors que votre prise de service${aff} était prévue à ${heure(x.start)}.`);
    }else if(ret.some(x=>x.start)){
      const lines=ret.map(x=>"• "+fd(x.date)+" à "+heure(x.time)+(x.start?" (prise de service prévue à "+heure(x.start)+")":"")+(x.team?" — "+x.team:""));
      phrases.push(intro+" en retard aux shifts suivants.\n"+lines.join("\n"));
    }else{
      // Préserver les anciens documents lors de leur réouverture, sans inventer d’horaire.
      phrases.push(intro+" à votre poste après l’heure prévue de prise de service lors "+group(ret)+".");
    }
    for(const x of ret)if(x.motif||x.accord)phrases.push("Le "+fd(x.date)+" — "+[x.motif&&"Motif indiqué : "+x.motif,x.accord&&"Autorisation signalée par "+x.accord].filter(Boolean).join(" · ")+".");
  }
  const subject=[abs.length>0&&(abs.length>1?"Absences non justifiées":"Absence non justifiée"),ret.length>0&&(ret.length>1?"Retards":"Retard")].filter(Boolean).join(" et ").replace("et Retard","et retard");
  return {objet:subject+" – "+(dates.length>1?"Shifts des ":"Shift du ")+dates.map(x=>fd(x.date)).join(", "),faits:phrases.join("\n\n")};
}
async function deHistorique275(a,rows){
  const dates=rows.map(r=>r.date),mat=String(a.matricule);
  const warn=[],fallback=equipeNomLong(a.equipe||"");
  let shifts=[],statuses=[];
  try{
    const [s,h]=await Promise.all([
      sb.from("appels").select("jour,equipe,lignes").in("jour",dates).contains("lignes",JSON.stringify([{m:mat}])),
      sb.from("statuts_jour").select("jour,statut,retard_heure,retard_issue,retard_motif,retard_autorise_par").eq("matricule",mat).in("jour",dates)
    ]);
    shifts=s.data||[];statuses=h.data||[];
  }catch{}
  for(const x of rows){
    const fiches=shifts.filter(s=>s.jour===x.date&&Array.isArray(s.lignes)&&s.lignes.some(l=>String(l.m)===mat));
    const fiche=fiches.length===1?fiches[0]:null;
    const line=fiche?.lignes.find(l=>String(l.m)===mat);
    const st=statuses.find(s=>s.jour===x.date);
    x.team=fiche?equipeNomLong(fiche.equipe):"";
    if(!x.team){
      x.team=fiches.length? "":fallback;
      warn.push(fd(x.date)+" · Affectation à vérifier"+(x.team?" (équipe actuelle proposée).":"."));
    }
    const status=st?.statut||line?.s;
    if(x.kind==="absence"&&status&&status!=="nj"&&st?.retard_issue!=="absent")
      warn.push(fd(x.date)+" · L’appel ne confirme pas une absence non justifiée. Corrigez les faits si nécessaire.");
    if(x.kind==="retard"){
      if(x.start&&x.time<x.start)warn.push(fd(x.date)+" · L’heure d’arrivée précède le début du shift. Vérifiez le passage à minuit ou corrigez les horaires.");
      const time=String(st?.retard_heure||line?.h||"").slice(0,5);
      if(time&&time!==x.time)warn.push(fd(x.date)+" · L’heure enregistrée dans l’appel diffère de la saisie ("+time+").");
      if(status==="nj"||st?.retard_issue==="absent")warn.push(fd(x.date)+" · Une absence est enregistrée. Vérifiez l’heure d’arrivée.");
      x.motif=st?.retard_motif||x.motif;x.accord=st?.retard_autorise_par||x.accord;
    }
  }
  return warn;
}
function deSaisie275(pre){
  const input=$("#deInput275"),review=$("#deReview275"),kind=$("#deKind275"),box=$("#deRows275"),next=$("#deNext275"),ia=$("#deia"),linked=pre?.cas275;
  const cv=$("#decv"),aff=$("#deaf"),post=$("#dePost275"),date=$("#dedf"),sub=$("#deob"),facts=$("#defa");
  let revision=0,previous="",prepared=null,other=$("#defx");
  const add=(row={})=>{
    const div=document.createElement("div");
    div.className="dates275";
    div.innerHTML=`<label>Date du shift<input type="date" max="${today()}" value="${E(row.date||"")}" ${linked?"readonly":""}></label>
      <label>Motif<select><option value="absence">Absence</option><option value="retard">Retard</option></select></label>
      <button class="btn" type="button" aria-label="Retirer la date">×</button>
      <div class="grid275 horaires288">
        <label>Début du shift<input type="time" name="deStart" value="${E(row.start||"")}"></label>
        <label>Arrivée réelle<input type="time" name="deArrival" value="${E(row.time||"")}"></label>
      </div>`;
    const sel=div.querySelector("select"),remove=div.querySelector("button");
    sel.value=row.kind||"absence";div.info=row;
    remove.onclick=()=>{div.remove();sync()};
    sel.onchange=sync;box.append(div);formats275(div);sync();
  };
  function sync(){
    const custom=["autre","consigne"].includes(kind.value);
    $("#deShifts275").hidden=custom;$("#deOther275").hidden=!custom;
    for(const div of box.children){
      const sel=div.querySelector("select");
      if(!custom&&kind.value!=="mix")sel.value=kind.value;
      sel.parentElement.hidden=kind.value!=="mix";
      div.querySelector(".horaires288").hidden=sel.value!=="retard";
      div.querySelector("button").hidden=!!linked||box.childElementCount===1;
    }
  }
  kind.onchange=sync;$("#dePlus275").onclick=()=>add();
  if(linked){kind.value=linked[0].kind;kind.disabled=true;$("#dePlus275").hidden=true;linked.forEach(add)}
  else{kind.value=pre?.faits?"autre":"absence";add({date:pre?.date||today()})}
  $("#dech").agent275=a=>{
    revision++;previous="";prepared=null;
    if(!a){
      vxStop(1);
      if(other.previousElementSibling?.classList.contains("vxb"))other.previousElementSibling.remove();
      const fresh=other.cloneNode(false);
      delete fresh.dataset.vxt;delete fresh.dataset.avant;other.replaceWith(fresh);other=fresh;
      kind.value="absence";box.replaceChildren();add({date:today()});
      other.value=facts.value=sub.value=$("#deco").value=$("#dedl").value=$("#dedk").value=$("#deias").textContent="";
      date.value=today();date.dispatchEvent(new Event("input"));$("#dedk").onchange();post.open=false;
    }
    cv.value=a?.civilite||"";cv.onchange();
    const lieu=String(a?.zone||"").trim()|| (a&&dePoste(a)) || equipeNomLong(a?.equipe||"") || a?.service || "";
    aff.value=DEPOSTES.includes(lieu)?lieu:lieu?"__autre":"";
    $("#deafx").value=aff.value==="__autre"?lieu:"";$("#deafx").style.display=aff.value==="__autre"?"":"none";
    if(a&&(!cv.value||!deAff()))post.open=true;
    if(linked)$("#dech").querySelector("button")?.remove();
  };
  if(pre?.m){DESEL=AG.find(a=>a.matricule==pre.m)||null;if(DESEL)deChip(DESEL)}
  if(linked&&!DESEL){mdClose();toast("Agent du dossier indisponible.");return}
  if(pre?.date)date.value=pre.date;formats275(input);
  if(!linked&&pre?.faits)other.value=pre.faits;
  // Pour les autres motifs uniquement, aide facultative sans substitution d’agent.
  ia.onclick=async()=>{
    const tx=other.value.trim(),rev=revision,st=$("#deias");
    if(!DESEL||tx.length<15)return toast("Choisissez l’agent et décrivez les faits.");
    ia.disabled=next.disabled=true;st.textContent="Rédaction…";
    try{
      const {data,error}=await sb.functions.invoke("ia-texte",{body:{mode:"demande_explication",texte:tx,maintenant:nowL().replace("T"," "),postes:DEPOSTES,postes_detail:DEPDET,agent:DESEL.nom}});
      if(rev!==revision||!ia.isConnected||other.value.trim()!==tx)return;
      const c=data?.champs;if(error||!c?.faits)throw Error();
      other.value=c.faits;prepared={tx:other.value.trim(),objet:c.objet};taFit(other);
      st.textContent="Suggestion modifiable. Vérifiez les faits.";
    }catch{if(rev===revision)st.textContent="Aide indisponible. Vous pouvez continuer avec votre texte."}
    finally{ia.disabled=next.disabled=false}
  };
  $("#deBack275").onclick=()=>etape275(input,review,false);
  next.onclick=async()=>{
    const a=DESEL,rev=revision;
    if(!a)return toast("Sélectionnez un agent.");
    if(!cv.value||!deAff()){post.open=true;return toast("Précisez le poste et la civilité.")}
    if(typeof VX!=="undefined"&&VX)return toast("Terminez la dictée.");
    const custom=["autre","consigne"].includes(kind.value),tx=other.value.trim();
    const rows=custom?[{date:date.value}]:[...box.children].map(d=>{
      const row={...d.info,date:d.querySelector('[type=date]').value,kind:d.querySelector("select").value};
      if(row.kind==="retard")return {...row,start:d.querySelector('[name=deStart]').value,time:d.querySelector('[name=deArrival]').value};
      return {date:row.date,kind:row.kind};
    }).sort((a,b)=>a.date.localeCompare(b.date));
    if(rows.some(r=>!r.date||r.date>today()))return toast("Vérifiez les dates des shifts.");
    if(new Set(rows.map(r=>r.date)).size!==rows.length)return toast("Une seule situation par date de shift.");
    if(rows.some(r=>r.kind==="retard"&&!r.start))return toast("Précisez l’heure de début du shift pour chaque retard.");
    if(rows.some(r=>r.kind==="retard"&&!r.time))return toast("Précisez chaque heure d’arrivée.");
    if(rows.some(r=>r.kind==="retard"&&r.start===r.time))return toast("L’arrivée coïncide avec le début du shift. Vérifiez le retard.");
    if(custom&&!tx)return toast("Indiquez les faits.");
    const delivery=$("#dedk"),k=delivery.value;
    if((k==="autre"&&!$("#dedl").value)||(["chef","sup"].includes(k)&&!$("#dedm").textContent.startsWith("→")))return toast("Vérifiez le destinataire de la remise.");
    next.disabled=true;input.inert=true;next.textContent="Vérification…";
    try{
      const warn=custom?[]:await deHistorique275(a,rows);
      if(rev!==revision||a!==DESEL||!next.isConnected||!$("#md.on"))return;
      const key=JSON.stringify([kind.value,rows,cv.value,custom?tx:""]);
      if(previous!==key){
        const out=custom?{objet:(prepared?.tx===tx&&prepared.objet)||(pre?.faits===tx&&pre.objet)||(kind.value==="consigne"?"Consigne non suivie du "+fd(rows[0].date):titre275(tx)),faits:tx}:horaires275(rows,cv.value);
        sub.value=out.objet;facts.value=out.faits;previous=key;
      }
      date.value=rows.at(-1).date;date.dispatchEvent(new Event("input"));
      $("#deSalute275").textContent=cv.value==="Mme"?"Madame,":"Monsieur,";
      $("#deWarn275").hidden=!warn.length;$("#deWarn275").textContent=warn.join("\n");
      resume275($("#deSummary275"),[["Agent",a.nom+" · "+a.matricule],["Poste",deAff()],["Remise",k==="autre"?$("#dedl").selectedOptions[0].textContent:delivery.selectedOptions[0].textContent],["",k&&k!=="app"?$("#dedm").textContent:""],["Mode",$("#detst")?.checked?"Test":""]]);
      etape275(input,review,true);
    }finally{input.inert=false;next.disabled=false;next.textContent="Relire la demande"}
  };
  $("#mf").scrollTop=0;
}

async function hdOuvrir275(d){
  d.rapide275=true;d.d="externe";
  mdOpen('<p class="m" id="hdLoading275">Préparation de la complainte…</p>');
  const wait=$("#hdLoading275");
  await sgZones().catch(()=>{});
  if(!wait.isConnected||!$("#md.on")||SGN!==d)return;
  const t=TKX[d.tache_id]||TK.find(x=>x.id==d.tache_id);
  sgEtape2({description:d.t||"",zone:t?.lieu||"",categorie:t?.categorie||""});
}
function hdPda275(){
  return $("#s2c")?.value==="Nettoyage"?$("#hdPda275 input:checked")?.value||"":"";
}
function hdTexte275(s){
  if(!s.sous_categorie?.startsWith("PDA ")&&!s.rapide275)return sigMsg(s);
  return sigMsg(s)+(s.sous_categorie?.startsWith("PDA ")?"\nAppareil destinataire · "+s.sous_categorie:"")+"\nMerci de nous communiquer le numéro de BDM.";
}
function hdSaisie275(){
  const f=$("#mf"),root=document.createElement("div");
  root.className="s275";
  root.innerHTML=`<div class="s275head"><h2>Complainte Help Desk</h2><button class="btn" type="button" id="no">✕</button></div>
  <div id="hdInput275" class="step275">
    <div class="stepNo">1 / 2 · Saisie</div>
    <label id="hdWhat275" for="s2d">Que faut-il signaler ?</label>
    <div class="files275"><label class="btn">Photo<input type="file" id="sgcam" accept="image/*" capture="environment" hidden></label>
    <label class="btn">Joindre<input type="file" id="sgfi" accept="image/*,application/pdf" multiple hidden></label><span class="m">Photo ou PDF</span></div>
    <div id="sgph" class="files275"></div>
    <label id="hdPlace275">Lieu du constat</label>
    <label id="hdCat275">Catégorie</label>
    <fieldset id="hdPda275" hidden><legend>PDA destinataire</legend><div class="options275">${["Ismail","Rama","Aly"].map(n=>`<label><input type="radio" name="pda" value="PDA ${n}"><span>${n}</span></label>`).join("")}</div></fieldset>
    <details id="hdMore275"><summary>Urgence, vol et autres précisions</summary>
    <label id="hdUrg275">Urgence à signaler</label><label>Vol concerné<input id="hdFlight275" placeholder="Numéro de vol, si nécessaire" maxlength="24"></label>${sgVolsCard()}
    <div class="grid275"><label id="hdArea275">Zone</label><label id="hdSpot275">Lieu précis</label></div></details>
    <div class="actions275"><button type="button" class="btn" id="hdNext275">Relire la complainte</button></div>
  </div>
  <div id="hdReview275" class="step275" hidden>
    <div class="stepNo">2 / 2 · Relecture</div>
    <div class="summary275" id="hdSummary275"></div>
    <label id="hdSubject275">Objet</label>
    <label>Message pour le Help Desk<textarea rows="6" data-novx="1" id="hdMessage275"></textarea></label>
    <div class="note274">Après enregistrement, vous pourrez partager ce message sur WhatsApp.</div>
    <div class="actions275" id="hdActions275"></div>
  </div>`;
  const get=id=>root.querySelector("#"+id);
  const desc=$("#s2d"),zone=$("#s2z"),spot=$("#s2l"),place=$("#s2p"),cat=$("#s2c"),urg=$("#s2u"),sub=$("#s2o"),back=$("#s2b"),save=$("#s2ok");
  const more=get("hdMore275"),pane=get("hdInput275"),review=get("hdReview275"),txt=get("hdMessage275");
  const extra=$("#s2cl").closest("details"),assign=$("#s2asw"),test=$("#s2t")?.closest("label");
  get("hdWhat275").after(desc);desc.placeholder="Décrivez le problème…";
  delete desc.dataset.objet;delete desc.dataset.novx;delete desc.dataset.vxt;
  get("hdPlace275").append(place);get("hdCat275").append(cat);
  place.placeholder="Ex. Hall des arrivées, porte 9";
  for(const o of cat.options)o.textContent=o.textContent.replace(/^(Interne|Externe) — /,"");
  get("hdPda275").after($("#s2eqw"));
  get("hdArea275").append(zone);get("hdSpot275").append(spot);
  get("hdUrg275").append(urg);urg.placeholder="Facultatif";
  more.append($("#s2prw"),extra);
  if(assign)more.append(assign);
  if(test)more.after(test);
  get("hdSubject275").append(sub);get("hdActions275").append(back,save);
  back.textContent="Retour";save.textContent="Enregistrer la complainte";get("hdNext275").classList.add("p");
  f.replaceChildren(root);f.onsubmit=e=>e.preventDefault();f.scrollTop=0;
  $("#no").onclick=()=>{vxStop(1);for(const file of SGN.ph)URL.revokeObjectURL(file.u);mdClose()};
  const add=e=>{
    for(const file of e.target.files){
      if(!/^image\/|^application\/pdf$/.test(file.type)||file.size>15728640){toast("Choisissez une image ou un PDF de 15 Mo maximum.");continue}
      SGN.ph.push(Object.assign(file,{u:URL.createObjectURL(file)}));
    }
    e.target.value="";sgPhotos();
  };
  $("#sgcam").onchange=$("#sgfi").onchange=add;sgPhotos();
  if($("#sgvok"))$("#sgvok").onchange=e=>SGN.volsOk=e.target.checked;
  const pda=()=>{get("hdPda275").hidden=cat.value!=="Nettoyage"};
  cat.addEventListener("change",pda);pda();
  const join=()=>[zone.value&&zone.selectedOptions[0]?.textContent,spot.value&&spot.selectedOptions[0]?.textContent,place.value.trim()].filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i).join(" — ");
  let key="";
  get("hdNext275").onclick=()=>{
    if(VX||VREC)return toast("Terminez la dictée.");
    if(!desc.value.trim()||!join()||!cat.value)return toast("Précisez le problème, le lieu et la catégorie.");
    if(cat.value==="Nettoyage"&&!hdPda275())return toast("Choisissez le PDA destinataire.");
    const s={rapide275:true,description:desc.value.trim(),zone:join(),categorie:cat.value,sous_categorie:hdPda275(),urgence:urg.value.trim(),intervention_demandee:$("#s2i").value.trim()};
    const link=sgVolLie(zone.value,s.description+" "+s.zone);
    const flight=get("hdFlight275").value.trim()||link?.numero||"",measure=$("#s2m").value.trim();
    const k=JSON.stringify([s,flight,measure]);
    if(key!==k){
      sub.value=cat.value+" · "+s.zone+(flight?" · "+flight:"");
      txt.value=hdTexte275({...s,description:s.description+(measure?"\nActions immédiates · "+measure:"")+(flight?"\nVol concerné · "+flight:"")});key=k;
    }
    const date=$("#s2cl").value;
    resume275(get("hdSummary275"),[["Destinataire","Help Desk"],["Catégorie",cat.value],["Appareil",s.sous_categorie],["Vol",flight],["Lieu",s.zone],["Constat",date?fd(date)+" à "+date.slice(11,16):""],["Pièces jointes",SGN.ph.length],["Mode",$("#s2t")?.checked?"Test":""]]);
    etape275(pane,review,true);
  };
  back.onclick=()=>etape275(pane,review,false);
}


function creation275(fields,save){
  const field=k=>fields.find(x=>x.k===k);
  const sel=k=>`<select name="${k}">${field(k).o.map(item=>{
    const [code,label]=Array.isArray(item)?item:[item,item];
    return `<option value="${E(code)}">${E(k==="ci"?equipeNomLong(label):label)}</option>`;
  }).join("")}</select>`;
  mdOpen(`<div class="s275">
    <div class="s275head"><h2>Nouvelle tâche</h2><button type="button" class="btn" id="no">✕</button></div>
    <div id="taskInput275" class="step275"><div class="stepNo">1 / 2 · Saisie</div>
    
    <div><label for="taskText275">Que faut-il faire ?</label><textarea id="taskText275" rows="3" name="de" placeholder="Écrivez ou dictez la consigne…"></textarea></div>
    <label>Catégorie${sel("ca")}</label>
    <label>Équipe concernée${sel("ci")}</label>
    <div class="grid275"><label>Date<input type="date" name="j" value="${E(field("j").v)}"></label><label>Heure limite<input type="time" name="limit"></label></div>
    <fieldset><legend>Priorité</legend><div class="options275"><label><input type="radio" name="pr" value="normale" checked><span>Normale</span></label><label><input type="radio" name="pr" value="haute"><span>Haute</span></label></div></fieldset>
    <details><summary>Affectation, lieu et répétition</summary>
    <label>Assigner à${sel("as")}</label>
    <label>Agent précis<input name="q" placeholder="Matricule ou nom"></label>
    <label>Lieu<input name="li"></label>
    <label>Heure de début<input name="h" placeholder="Ex. 14 h 30"></label>
    <label>Échéance à une autre date<input type="date" name="due"></label>
    ${tsAuteur()?'<label>Type de tâche<select name="type275"><option value="reg">Régulière</option><option value="mission">Mission spéciale</option></select></label><div id="mOptions275" hidden><label>Élément de la fiche<input name="check275"></label><label><input type="checkbox" style="width:auto" name="help275"> Demander une complainte Help Desk</label></div>':""}
    <label>Nombre de jours<input type="number" min="1" max="31" value="1" name="n"></label>
    <label>Mode${sel("tst")}</label>
    </details>
    <button type="button" class="btn p wide275" id="taskNext275">Relire la tâche</button>
    </div>
    <div id="taskReview275" class="step275" hidden><div class="stepNo">2 / 2 · Vérifier la tâche</div>
    <div id="taskSummary275" class="summary275"></div>
    <label>Titre de la tâche<textarea name="ti" rows="2" data-novx="1"></textarea></label>
    <label>Consigne<textarea rows="5" data-novx="1" id="taskReviewText275"></textarea></label>
    <div class="actions275"><button type="button" class="btn" id="taskBack275">Retour</button><button type="button" class="btn p" id="taskSave275">Créer la tâche</button></div>
    </div></div>`);
  const form=$("#mf"),pane=$("#taskInput275"),review=$("#taskReview275"),button=$("#taskSave275"),txt=$("#taskReviewText275");
  formats275(pane);const at=k=>form.elements.namedItem(k);
  $("#no").onclick=mdClose;form.scrollTop=0;
  if(at("type275"))at("type275").onchange=()=>{
    const mission=at("type275").value==="mission";
    $("#mOptions275").hidden=!mission;
    for(const k of ["n","q","h","tst"])at(k).closest("label").hidden=mission;
    at("pr")[0].closest("fieldset").hidden=mission;
    $("#taskNext275").textContent=mission?"Relire la mission":"Relire la tâche";
  };
  let draft,lastTitle="";
  $("#taskNext275").onclick=()=>{
    if(VX||VREC)return toast("Terminez la dictée.");
    const v=Object.fromEntries(new FormData(form));v.de=v.de.trim();
    if(!v.de||!v.ca||!v.j)return toast("Indiquez la consigne, la catégorie et la date.");
    if(v.due&&(!v.limit||v.due<v.j))return toast("Vérifiez la date et l’heure de l’échéance.");
    if(v.type275!=="mission"&&(!Number.isInteger(+v.n)||+v.n<1||+v.n>31))return toast("Indiquez entre 1 et 31 jours.");
    if(v.type275==="mission"&&tsAuteur()){
      if(v.tst)return toast("Une mission spéciale ne peut pas être envoyée en mode test.");
      if(v.as==="me")return toast("Choisissez un destinataire de mission ou une équipe.");
      if(v.j!==today()&&!v.limit)return toast("Indiquez une heure limite pour cette date de mission.");
      if(v.ci&&!MS_EQ.includes(v.ci))return toast("Choisissez une équipe de mission ou une personne.");
      return tsNew({...v,e:v.limit?(v.due||v.j)+"T"+v.limit:""});
    }
    const agents=v.q.trim()?findAg(v.q):[];
    if(v.q.trim()&&agents.length!==1)return toast("Précisez le matricule de l’agent.");
    v.e=v.limit?(v.due||v.j)+"T"+v.limit:"";
    draft=v;
    if(!at("ti").value.trim()||at("ti").value===lastTitle)at("ti").value=lastTitle=titre275(v.de);
    txt.value=v.de;
    resume275($("#taskSummary275"),[["Catégorie",v.ca],["Équipe",equipeNomLong(v.ci)||"Non précisée"],["Assignation",v.as?at("as").selectedOptions[0].textContent:at("as").options[0].textContent.includes("Moi-même")?"Moi-même":"Équipe ou service"],["Agent",agents[0]?.nom],["Lieu",v.li],["Date",fd(v.j)+(v.h?" · "+v.h:"")],["Échéance",v.e?fd(v.e)+" à "+v.limit:"Non précisée"],["Priorité",v.pr==="haute"?"Haute":"Normale"],["Répétition",+v.n>1?v.n+" jours":""],["Mode",v.tst?"Test":""]]);
    button.textContent=+v.n>1?"Créer "+v.n+" tâches":"Créer la tâche";
    etape275(pane,review,true);
  };
  $("#taskBack275").onclick=()=>{at("de").value=txt.value;etape275(pane,review,false)};
  button.onclick=async()=>{
    if(!draft||button.disabled||review.hidden)return;
    if(!txt.value.trim()||!at("ti").value.trim())return toast("Précisez le titre et la consigne.");
    button.disabled=form.inert=true;
    try{await save({...draft,de:txt.value.trim(),ti:at("ti").value.trim()})}
    catch(e){toast("Création impossible. "+e.message)}
    finally{form.inert=button.disabled=false}
  };
}
async function pieces275(id,phase,files,pos){
  for(const file of files){
    if(file.envoye275)continue;
    await tUpPhotos(id,phase,[file],null,pos);
    file.envoye275=true;
  }
}
function cloture275(t,files,rem,finish){
  const form=$("#mf"),root=document.createElement("div"),close=$("#no"),quit=$("#tcxx"),ok=$("#tcok"),place=$("#tcl"),text=$("#tcx"),filesBox=$("#tcp"),gps=$("#tcg"),tools=$("#epTools"),quick=$("#tcQuick275");
  const eligible=!!tools&&epNormal(t)&&!epsAttente(t);
  root.className="s275";
  root.innerHTML=`<div class="s275head"><h2>Compte rendu de tâche</h2></div>
    <div class="summary275" id="tcSummary275"></div>
    <div class="step275" id="tcInput275"><div class="stepNo">1 / 2 · Saisie</div>
    ${eligible?`<fieldset><legend>État de la tâche</legend><div class="options275">
    ${[["fait","Terminée"],["pause","En attente"],["blocage","Bloquée"]].map(([val,label],i)=>`<label><input type="radio" name="etat275" value="${val}" ${i===0?"checked":""}><span>${label}</span></label>`).join("")}</div></fieldset>`:""}
    <div id="tcHold275" hidden><label>Motif<select id="tcReason275"><option value="">Choisir…</option>${["Matériel indisponible","Accès à la zone impossible","Effectif insuffisant","Autre intervention prioritaire","Attente de consignes","Autre motif"].map(m=>`<option>${m}</option>`).join("")}</select></label>
    <div class="note274 ambre">La tâche restera ouverte. Précisez la situation et la suite prévue.</div></div>
    <div id="tcText275"><label for="tcx">Compte rendu bref${rem?" (facultatif)":""}</label></div>
    <div id="tcFiles275"></div><div id="tcAgents275"></div>
    <details id="tcMore275"><summary>Lieu et position</summary><label>Lieu de l’intervention</label></details>
    <div class="actions275" id="tcActions275"><button type="button" class="btn p" id="tcNext275">Relire le compte rendu</button></div>
    <div id="tcBottom275"></div>
    </div>
    <div class="step275" id="tcReview275" hidden><div class="stepNo">2 / 2 · Relecture</div>
    <div id="tcDetails275" class="summary275"></div>
    <label>Compte rendu<textarea id="tcFinal275" rows="4" data-novx="1"></textarea></label>
    <div class="note274" id="tcNote275"></div>
    <div class="actions275" id="tcButtons275"><button type="button" class="btn" id="tcBack275">Retour</button></div>
    </div>`;
  const get=id=>root.querySelector("#"+id),pane=get("tcInput275"),review=get("tcReview275"),reason=get("tcReason275"),final=get("tcFinal275");
  root.querySelector(".s275head").append(close);get("tcText275").append(text);
  get("tcFiles275").append(filesBox);
  if(quick)get("tcAgents275").append(quick);
  get("tcMore275").querySelector("label").append(place);get("tcMore275").append(gps.parentElement);
  get("tcActions275").prepend(quit);get("tcButtons275").append(ok);
  if(tools)get("tcBottom275").append(tools);
  form.replaceChildren(root);form.scrollTop=0;
  resume275(get("tcSummary275"),[["Tâche",t.titre],["Équipe",equipeNomLong(t.assigne_equipe||tEq(t)||t.cible)],["Échéance",t.echeance?dt(t.echeance):""]]);
  const state=()=>get("tcInput275").querySelector("[name=etat275]:checked")?.value||"fait";
  const update=()=>{
    const hold=state()!=="fait";get("tcHold275").hidden=!hold;
    get("tcMore275").hidden=hold;
    text.placeholder=hold?"Situation et suite prévue…":"Résumez l’intervention…";
    const mob=quick?.querySelector('[data-a="tmob"]');
    if(mob){
      mob.textContent="Agents mobilisés ("+(t.agents_mobilises?.length||0)+") · Modifier";
      let ls=get("tcPeople275");
      if(!ls){ls=document.createElement("small");ls.id="tcPeople275";quick.after(ls)}
      ls.textContent=(t.agents_mobilises||[]).map(a=>a.n||a.m).join(" · ");
    }
  };
  const draft=()=>({tcx:text.value,tcl:place.value,tcg:gps.checked,state:state(),reason:reason.value});
  if(eligible){
    const old=epGet(t,"cr")||{};
    text.value=old.tcx??text.value;place.value=old.tcl??place.value;gps.checked=old.tcg??gps.checked;
    reason.value=old.reason||"";
    for(const radio of pane.querySelectorAll("[name=etat275]")){
      if(old.state===radio.value)radio.checked=true;
      radio.onchange=update;
    }
    epDraft(t,"cr",draft,root);
    const mob=quick?.querySelector('[data-a="tmob"]');
    if(mob)mob.onclick=e=>{
      e.stopPropagation();epSet(t,"cr",draft());
      const top=form.scrollTop;
      ACT.tmob({dataset:mob.dataset,retour275:()=>{
        form.replaceChildren(root);form.scrollTop=top;update();epDraft(t,"cr",draft,root);
      }});
    };
  }
  update();
  get("tcNext275").onclick=()=>{
    if(VX||VREC)return toast("Terminez la dictée.");
    const hold=state()!=="fait";
    if(hold&&!reason.value)return toast("Précisez le motif.");
    if((hold||!rem)&&!text.value.trim())return toast("Précisez la situation et la suite prévue.");
    
    const label=hold?state()==="pause"?"En attente":"Bloquée":"Terminée";
    resume275(get("tcDetails275"),[["État",label],["Motif",hold?reason.value:""],["Lieu",!hold?place.value:""],["Position",!hold?(gps.checked?"Demandée":"Non jointe"):""],["Agents",(t.agents_mobilises||[]).map(a=>a.n||a.m).join(", ")],["Fichiers",files.map(x=>x.f.name).join(", ")]]);
    final.value=text.value;
    get("tcNote275").textContent=hold?(t.test?"Essai sans notification.":"Les Opérations et les superviseurs du service seront avertis. La tâche restera ouverte."):"La tâche passera dans les tâches faites.";
    ok.textContent=hold?state()==="pause"?"Mettre en attente":"Signaler le blocage":"Clôturer la tâche";
    etape275(pane,review,true);
  };
  const copy=()=>{text.value=final.value;if(eligible)epSet(t,"cr",draft())};
  final.oninput=copy;
  get("tcBack275").onclick=()=>{copy();etape275(pane,review,false)};
  ok.onclick=async()=>{
    if(ok.disabled||review.hidden)return;
    copy();
    const mode=state(),tx=text.value.trim();
    if((mode!=="fait"||!rem)&&!tx)return toast("Indiquez le compte rendu.");
    if(mode!=="fait"&&tx.length>1200)return toast("Limitez le compte rendu à 1 200 caractères.");
    root.inert=true;ok.disabled=true;
    try{
      if(mode==="fait")return await finish();
      if(!eligible||!reason.value)return;
      await pieces275(t.id,"incident",files,null);
      const {error}=await epAction(t,mode==="pause"?"justification":"blocage",tx,reason.value,true);
      if(error)throw error;
      epSet(t,"cr",{...draft(),state:"fait",reason:""});
      mdClose();toast(mode==="pause"?"Tâche en attente":"Blocage signalé");draw();
    }catch(e){toast(e.message||"Échec de l’enregistrement. Réessayez.")}
    finally{root.inert=ok.disabled=false}
  };
}


function formats275(root){
  for(const el of root.querySelectorAll('input[type=date],input[type=time]')){
    if(el.parentElement.classList.contains("date275"))continue;
    const wrap=document.createElement("span"),label=document.createElement("span");
    wrap.className="date275";label.setAttribute("aria-hidden","true");el.before(wrap);wrap.append(el,label);
    const update=()=>{label.textContent=el.type==="date"?(fd(el.value)||"jj/mm/aaaa"):(el.value||"– – : – –")};
    el.addEventListener("input",update);el.addEventListener("change",update);update();
  }
}

