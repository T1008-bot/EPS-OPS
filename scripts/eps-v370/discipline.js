/* Fiche d'un seul agent. Aucun changement de document n'effectue d'écriture. */
const discTypes370={DE:"Demande d’explication",AVT:"Avertissement écrit",MAP:"Mise à pied"};
const discFlow370={active:null,owner:"",drafts:new Map(),timer:null};
function discForget370(){
  clearTimeout(discFlow370.timer);
  discFlow370.active=null;discFlow370.owner="";discFlow370.drafts.clear();
}
function discAlive370(c){
  return !!c&&c===discFlow370.active&&c.user===UID&&!!UID&&!VUE&&c.nav===NAV&&
    c.node===$("#mf")?.firstElementChild&&(!c.open||!!$("#md.on"))&&
    discPerm370(c.mat,c.kind,c.id);
}
function discLinked370(c,d){
  if(!d||String(c.mat)!==String(d.matricule)||String(c.id)!==String(d.id)||
     d.type!=="DE"||!["signee","refus"].includes(d.de_etape)||d.suite==="decide"||d.avis_mesure==="classement"||
     !discPerm370(c.mat,c.kind,c.id,d))return false;
  c.key=JSON.stringify([c.kind,c.id,d.revision_282,d.avis_le,d.signe_le,d.ref]);
  return true;
}
// Liste positive de champs. Ne jamais copier un fichier, une signature ou un destinataire.
function discRead370(c){
  const keys=c.kind==="DE"?["deKind275","dedf","defx","decv","deaf","deafx","deob","defa","detst"]:
    c.kind==="AVT"?["dcfa","dcqu"]:c.id?["dcj","dcd","dcf","dcco"]:
    ["mpCv370","mpDate370","mpObj370","mpFacts370","mpQual370","mpPost370","mpDays370","mpNote370","mpTest370"];
  const values={};
  for(const k of keys){
    const el=$("#"+k);
    if(el)values[k]=el.type==="checkbox"?el.checked:el.value;
  }
  if(c.kind==="DE"){
    values.shifts=Array.from(document.querySelectorAll("#deRows275 .dates275"),row=>
      Array.from(row.querySelectorAll("input,select"),el=>el.value));
    values.review=c.review;
  }
  return values;
}
function discSet370(el,v){
  if(v==null||!el)return;
  if(el.type==="checkbox")el.checked=v;
  else el.value=v;
  el.dispatchEvent(new Event("input",{bubbles:true}));
}
function discRestore370(c,v){
  if(!v)return;
  if(v.shifts){
    const box=$("#deRows275");
    for(let i=box.childElementCount;i<v.shifts.length;i++)$("#dePlus275").click();
    v.shifts.forEach((line,i)=>box.children[i]?.querySelectorAll("input,select").forEach((el,j)=>discSet370(el,line[j])));
  }
  for(const [k,x] of Object.entries(v)){
    if(["shifts","deob","defa","review"].includes(k))continue;
    const el=$("#"+k);discSet370(el,x);
    if(["deKind275","decv","deaf"].includes(k))el?.onchange?.({target:el});
  }
  if(c.kind==="MAP"&&c.id)$("#dcf").oninput();
}
function discReview370(c,key,sub,facts){
  c.review=key;
  if(c.values?.review===key){sub.value=c.values.deob;facts.value=c.values.defa;}
  c.values=null;
}
function discSave370(c){
  const saved=discRead370(c);
  if(c.values?.review&&!c.review)Object.assign(saved,{review:c.values.review,deob:c.values.deob,defa:c.values.defa});
  discFlow370.drafts.set(c.key,saved);
  clearTimeout(discFlow370.timer);
  discFlow370.timer=setTimeout(()=>discFlow370.drafts.clear(),15*60*1000);
}
function discBind370(c){
  const form=$("#mf"),head=form.querySelector(".s275head")||form.firstElementChild;
  const change=Object.keys(discTypes370).filter(k=>k!==c.kind&&discPerm370(c.mat,k));
  head.style.display="none";
  const panel=document.createElement("div");
  panel.className="disc370";panel.innerHTML=`<div class="d370Row"><button type="button" class="btn" id="d370Back">← Retour</button>
    ${change.length?'<button type="button" class="btn" id="d370Switch" aria-expanded="false" aria-controls="d370Menu">Changer ▾</button>':""}</div>
    <div id="d370Menu" hidden>${change.map(k=>`<button type="button" class="btn" data-disc-kind="${k}">${discTypes370[k]}</button>`).join("")}</div>
    <h2>${c.kind==="MAP"&&!c.id?"Proposition de mise à pied":discTypes370[c.kind]}</h2>
    <div class="m" id="d370Msg" role="status"></div>`;
  form.prepend(panel);
  c.node=panel;c.open=true;
  const busy=()=>["#deok","#dcok","#mpSave370","#deNext275"].some(id=>$(id)?.disabled);
  c.values=discFlow370.drafts.get(c.key);
  discRestore370(c,c.values);
  if(c.values)$("#d370Msg").textContent="Saisie reprise. Vérifiez les champs et la remise.";
  const initial=JSON.stringify(discRead370(c));
  const leave=(kind,discard=false)=>{
    if(!discAlive370(c)||busy())return;
    if(typeof VX!=="undefined"&&VX)return toast("Terminez la dictée avant de quitter.");
    if(discard){
      if((c.values||discFlow370.drafts.has(c.key)||JSON.stringify(discRead370(c))!==initial)&&!confirm("Abandonner la saisie de ce document ?"))return;
      discFlow370.drafts.delete(c.key);
    }else{
      if(c.kind==="DE"&&($("#dedk").value||$("#deco").value)&&!confirm("En revenant, vous devrez choisir de nouveau la remise et ressaisir sa consigne. Continuer ?"))return;
      if(c.values||discFlow370.drafts.has(c.key)||JSON.stringify(discRead370(c))!==initial)discSave370(c);
    }
    discFlow370.active=null;
    return kind?discChoose370(c.mat,kind):ficheQuick370(c.mat,"disc");
  };
  $("#d370Back").onclick=()=>leave();
  if($("#no"))$("#no").onclick=()=>leave();
  if($("#no2"))$("#no2").onclick=()=>leave(null,true);
  const sw=$("#d370Switch"),menu=$("#d370Menu");
  if(sw)sw.onclick=()=>{
    menu.hidden=!menu.hidden;sw.setAttribute("aria-expanded",String(!menu.hidden));
    sw.textContent=menu.hidden?"Changer ▾":"Changer ▴";
  };
  menu.querySelectorAll("[data-disc-kind]").forEach(b=>b.onclick=()=>leave(b.dataset.discKind));
  form.scrollTop=0;
}
async function discOpen370(mat,kind,id=null){
  mat=String(mat||"");
  if(!Object.hasOwn(discTypes370,kind)||!mat||!UID||VUE||kind==="DE"&&id!=null||kind==="AVT"&&id==null||
     id!=null&&(!Number.isSafeInteger(+id)||+id<1)||!discPerm370(mat,kind,id))return toast("Document indisponible pour cette fiche.");
  const agent=AG.find(a=>String(a.matricule)===mat);
  if(!agent)return toast("Agent indisponible.");
  const owner=JSON.stringify([UID,ME.role,mat,NAV]);
  if(owner!==discFlow370.owner)discForget370();
  discFlow370.owner=owner;
  const c={mat,kind,id,user:UID,nav:NAV,key:kind,node:$("#mf")?.firstElementChild,open:!!$("#md.on")};
  discFlow370.active=c;
  try{
    if(kind==="MAP"&&id==null)return discManual370(c,agent);
    const signed=await maSig();
    if(!discAlive370(c))return;
    if(!signed){
      toast("Enregistrez d’abord votre signature.");
      return msigOpen(()=>{if(c===discFlow370.active&&UID===c.user&&NAV===c.nav)discOpen370(mat,kind,id)});
    }
    if(kind==="DE")return await denewOpen({m:mat,quick370:c,done:()=>discForget370()});
    return await deDecider(id,kind,c);
  }catch(e){if(c===discFlow370.active)toast(e.message||"Ouverture impossible. Réessayez.");}
}
// Proposition seulement. La décision et les dates effectives relèvent de la validation existante.
function discManual370(c,a){
  mdOpen(`<h2>Proposition de mise à pied</h2>
    <div class="m"><b>${E(a.nom)} · ${E(c.mat)}</b><br>Saisie manuelle sans demande liée. Une validation sera nécessaire.</div>
    <div class="fc"><label>Civilité<select id="mpCv370"><option value="">Choisir…</option><option>M.</option><option>Mme</option></select></label>
    <label>Date des faits<input type="date" id="mpDate370" max="${today()}" required></label></div>
    <label>Objet<input id="mpObj370" required></label>
    <label>Faits constatés<textarea rows="3" id="mpFacts370" data-objet="#mpObj370" data-doc="Proposition de mise à pied" required></textarea></label>
    <label>Qualification des faits<textarea rows="2" id="mpQual370"></textarea></label>
    <label>Affectation<input id="mpPost370" value="${E(a.zone||a.equipe||a.service||"")}"></label>
    <label>Durée proposée en jours<input type="number" id="mpDays370" min="1" max="30" step="1" required></label>
    <label>Consignes à la reprise<textarea rows="2" id="mpNote370"></textarea></label>
    ${tstCase("mpTest370")}
    <div class="d370Submit"><button type="button" class="btn" id="no2">Annuler</button><button type="button" class="btn p" id="mpSave370">Soumettre la proposition</button></div>`);
  $("#mpCv370").value=a.civilite||"";
  discBind370(c);
  const b=$("#mpSave370");
  b.onclick=async()=>{
    if(b.disabled||!discAlive370(c))return;
    const v=discRead370(c),j=+v.mpDays370;
    if(!v.mpCv370||!v.mpDate370||v.mpDate370>today()||!v.mpObj370.trim()||!v.mpFacts370.trim()||!Number.isInteger(j)||j<1||j>30)
      return toast("Vérifiez la civilité, la date, l’objet, les faits et la durée de 1 à 30 jours.");
    if(!confirm((v.mpTest370?"ESSAI · ":"")+"Soumettre pour validation une proposition de mise à pied de "+j+" jour(s) pour "+a.nom+" ("+c.mat+") ?"))return;
    b.disabled=true;
    try{
      const {data,error}=await sb.from("discipline").insert({
        type:"MAP",matricule:c.mat,civilite:v.mpCv370,date_faits:v.mpDate370,objet:v.mpObj370.trim(),faits:v.mpFacts370.trim(),
        qualification:v.mpQual370.trim()||null,affectation:v.mpPost370.trim()||null,consignes:v.mpNote370.trim()||null,
        mp_jours_propose:j,de_ref:null,test:!!v.mpTest370
      }).select("ref").single();
      if(error)throw error;
      if(!discAlive370(c))return;
      discForget370();mdClose();toast("Proposition soumise · "+data.ref);await draw();
    }catch(e){if(discAlive370(c))toast(e.message||"Vérifiez les dossiers avant toute nouvelle tentative.");}
    finally{b.disabled=false;}
  };
}
