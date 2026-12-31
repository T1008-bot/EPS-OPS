if(!ACC.consultant_rh)ACC.consultant_rh=["rh","prof"];
const Vivier309=(()=>{
 const access=()=>!VUE&&ME?.actif!==false&&(ME?.role!=="direction"||ME.poste?.trim().toLowerCase()==="directeur des opérations")&&["direction","responsable_ops","coordinateur_ops","consultant_rh","assistante_rh","responsable_rh"].includes(ME?.role);
 const steps={attente:"À planifier",planifie:"Planifié",fait:"Réalisé",non_fait:"Non réalisé"};
 const outcomes={attente:"En attente",preselection:"Présélectionné",valide:"Validé",selection:"Sélectionné",embauche:"Embauché",non_retenu:"Non retenu",autre:"Autre"};
 const sources={spontanee:"Le candidat lui-même",personne:"Recommandé par une personne",reseaux:"Réseaux sociaux",autre:"Autre"};
 const opt=(o,v)=>Object.entries(o).map(([k,t])=>`<option value="${E(k)}" ${k===v?"selected":""}>${E(t)}</option>`).join("");
 const date=v=>v?String(v).slice(0,10).split("-").reverse().join("/"):"—";
 const today=()=>new Date().toISOString().slice(0,10);
 const style=`<style>
 #cv309{display:grid;gap:14px;min-width:0;text-align:left}#cv309 *{min-width:0;overflow-wrap:anywhere}
 #cv309 h2,#cv309 p{margin:0}#cv309 .title{font-size:21px;font-weight:900;line-height:1.25}
 #cv309 .bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
 #cv309 .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
 #cv309 .block{border:1px solid var(--b);border-radius:14px;padding:13px;display:grid;gap:11px}
 #cv309 h3{margin:0;color:var(--p);font-size:16px}#cv309 label{display:grid;gap:5px;margin:0;font-size:14px}
 #cv309 input,#cv309 select,#cv309 textarea{width:100%;max-width:100%;font:inherit;font-size:16px;padding:11px}
 #cv309 input:disabled,#cv309 select:disabled,#cv309 textarea:disabled{opacity:1;color:inherit;-webkit-text-fill-color:currentColor;background:transparent}
 #cv309 img{max-width:100%;max-height:200px;object-fit:contain}#cv309 [hidden]{display:none!important}
 #cv309 .file{display:flex;flex-wrap:wrap;gap:6px;align-items:center}#cv309 .file label{display:block;position:relative;overflow:hidden;cursor:pointer}
 #cv309 .file input{opacity:0;position:absolute;inset:0;cursor:pointer}
 #cv309 .item{display:grid;text-align:left;padding:13px;border-radius:13px;border:1px solid var(--b);font:inherit;gap:6px;background:transparent;color:inherit;width:100%;margin:9px 0}
 #cv309 [role=alert]{font-weight:700;color:#ba342b}#cv309 [role=alert]:empty{display:none}
 #cv309 .tag{display:inline-block;font-size:12px;color:#154c89;border-radius:8px;background:#e7f2ff;padding:5px 8px;font-weight:800}
 #cv309 .status{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
 #cv309 .actions{position:sticky;bottom:0;display:flex;gap:8px;background:var(--s);padding:10px 0;border-top:1px solid var(--b);justify-content:flex-end}
 #cv309 .stack{display:grid;gap:10px}
 #cv309 .cvLink{font:inherit;font-size:14px;font-weight:700;color:var(--p);cursor:pointer;border:0;background:none;padding:6px 0;min-height:32px;width:fit-content;text-align:left}
 #cv309 .switch{display:flex;background:var(--pl);border-radius:11px;padding:4px;gap:4px}
 #cv309 .switch button{flex:1 1 0;border:none;border-radius:8px;background:none;color:var(--p);font:inherit;font-size:14px;padding:11px 3px;font-weight:700;cursor:pointer}
 #cv309 .switch button[aria-pressed=true]{background:var(--p);color:white;opacity:1}
 #cv309 .cvWho{background:var(--pl);border-radius:12px;display:grid;gap:4px;padding:10px 13px;color:var(--t)}
 #cv309 .cvTel,#cvRefTel{color:var(--p);font-weight:700}
 #cvMatches{font-size:14px;max-height:278px;overflow:auto;overscroll-behavior:contain}
 #cvMatches .item{margin:1px 0 8px;gap:3px;cursor:pointer}
 #cvMatches .item:hover,#cvMatches .item:focus-visible{background:var(--pl)}
 #cvMatches:empty{display:none}
 #cv309 .actions{flex-wrap:wrap;z-index:2;box-shadow:0 20px var(--s)}
 #cv309 select{text-overflow:ellipsis}#cv309 input[type=time],#cv309 input[type=date]{min-height:46px;appearance:none}
 #cv309 label:has(input[readonly]){color:var(--t)}
 @media(max-width:360px){#cv309 .grid{grid-template-columns:1fr}}
 </style>`;
 async function photo(file,k){
   if(!file||file.size>22000000||!file.type.startsWith("image/"))throw Error("Choisissez une photo de moins de 22 Mo.");
   const url=URL.createObjectURL(file),img=new Image();
   try{
    img.src=url;await img.decode();
    const canvas=document.createElement("canvas");
    for(const cap of (k==="carte"?[1800,1500,1280,1000]:[960,800])){
     const f=Math.min(1,cap/Math.max(img.naturalWidth,img.naturalHeight));
     canvas.width=Math.max(1,Math.round(img.naturalWidth*f));canvas.height=Math.max(1,Math.round(img.naturalHeight*f));
     canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
     const data=canvas.toDataURL("image/jpeg",.86);
     if(data.length<=1100000&&data.startsWith("data:image/jpeg"))return data;
    }
    throw Error("Image trop volumineuse.");
   }finally{URL.revokeObjectURL(url)}
 }
 function open(){
  if(!access())return;
  const owner=UID, model={q:"",etat:"",entretien:"",offset:0};
  let seq=0,dirty=false,busy=false,watch,services=[],sites=[];
  mdOpen(`<section id="cv309" autocomplete="off"></section>`);
  const root=$("#cv309"),$c=k=>root.querySelector("#cv"+k);
  const current=()=>owner===UID&&access()&&root.isConnected&&$("#md").classList.contains("on");
  const safe=()=>!busy&&(!dirty||confirm("Quitter sans enregistrer ce dossier ?"));
  const close=()=>{if(safe()){root.replaceChildren();mdClose()}};
  watch=new MutationObserver(()=>{if(!current()){watch.disconnect();root.replaceChildren();seq++}});
  watch.observe($("#md"),{attributes:true,attributeFilter:["class"]});watch.observe($("#mf"),{childList:true});
  const render=body=>{
    dirty=false;root.innerHTML=style+body;$("#mf").scrollTop=0;

  };
  const rpc=async(op,p)=>{
   if(!current())throw Error("Session terminée");
   const {data,error}=await sb.rpc("eps_candidatures309",{op,p});
   if(error)throw Error(error.code==="P0001"?error.message:error.code==="42501"?"Accès refusé.":"Dossier indisponible. Réessayez.");
   return data;
  };
  function list(){
   const token=++seq;
   render(`<div class="bar"><span class="m">Ressources humaines</span><button type="button" class="btn" id="cvX">Fermer</button></div>
    <h2 class="title">Dossiers de candidature</h2>
    <div class="bar"><strong id="cvCount" role="status">Chargement…</strong><button id="cvAdd" type="button" class="btn p" hidden>+ Nouveau dossier</button></div>
    <input type="search" id="cvSearch" aria-label="Rechercher un candidat" placeholder="Nom, poste, téléphone ou NNI complet" value="${E(model.q)}">
    <div class="grid"><select aria-label="Filtrer les entretiens" id="cvStep"><option value="">Entretiens</option>${opt(steps,model.entretien)}</select>
    <select aria-label="Filtrer les décisions" id="cvState"><option value="">Décisions</option>${opt(outcomes,model.etat)}</select></div>
    <div id="cvList"></div><div class="bar"><button type="button" class="btn" id="cvPrev" hidden>Précédent</button><button type="button" class="btn" id="cvNext" hidden>Suivant</button></div>`);
   $c("X").onclick=close;
   let search=0,timer;
   async function load(){
    const id=++search;if(!current()||seq!==token)return;
    try{
     const a=await rpc("liste",{...model});
     if(!current()||seq!==token||search!==id)return;
     services=a.services||[];sites=a.lieux||[];
     $c("Add").hidden=!a.edit;$c("Add").onclick=()=>form({edit:true});
     $c("Count").textContent=a.total+" dossier"+(a.total===1?"":"s")+(a.edit?"":" · Lecture seule");
     $c("List").innerHTML=a.items.map(x=>`<button type="button" class="item" data-id="${E(x.id)}"><div class="bar"><b>${E(x.nom)}</b><span aria-hidden="true">›</span></div><span class="m">${E(x.poste==="Indéfini"?"Tous services":x.poste||"Poste à préciser")}</span><div class="status"><span class="tag">${outcomes[x.etat]}</span><span class="m">${steps[x.entretien]} · ${date(x.date_entretien)}</span></div></button>`).join("")||"<p class=m>Aucun dossier pour cette sélection.</p>";
     $c("Prev").hidden=!model.offset;$c("Next").hidden=model.offset+30>=a.total;
    }catch(e){if(current()&&seq===token)$c("List").textContent=e.message}
   }
   $c("List").onclick=async e=>{
    const el=e.target.closest("button[data-id]");if(!el||busy)return;
    busy=true;el.disabled=true;
    try{const a=await rpc("lire",{id:el.dataset.id});if(current()&&seq===token)form(a)}
    catch(e){if(current())toast(e.message)}finally{busy=false;el.disabled=false}
   };
   for(const [key,k] of [["Search","q"],["Step","entretien"],["State","etat"]])$c(key).oninput=e=>{model[k]=e.target.value;model.offset=0;search++;clearTimeout(timer);timer=setTimeout(load,220)};
   $c("Prev").onclick=()=>{model.offset-=30;load()};$c("Next").onclick=()=>{model.offset+=30;load()};
   load();
  }
  function form(a){
   const token=++seq,edit=a.edit,files={},fields=[];
   const bureau="Bureau EPS",other="__autre__",custom="__saisie__";
   const source=a.source||"spontanee",internal=source==="personne"&&a.lien==="interne",external=source==="personne"&&a.lien==="externe";
   const venue=a.lieu||bureau,local=venue===bureau,known=sites.includes(venue);
   const initial={...a,poste:a.poste||"Indéfini",source,lien:a.lien||"interne",lieu:local?bureau:other,
     site:local?"":known?venue:custom,lieu_libre:local||known?"":venue,
     nom_ext:external?a.recommandant:"",societe:external?a.fonction_ref:"",tel_ext:external?a.tel_ref:"",
     origine_detail:source==="autre"?a.origine_detail:"",reseau:source==="reseaux"?a.origine_detail:""};
   const servicesList=Object.fromEntries([...new Set([...services,initial.poste])].filter(v=>v&&v!=="Indéfini").map(v=>[v,v]));
   const lieux=Object.fromEntries(sites.filter(v=>v!==bureau).map(v=>[v,v]));
   const field=(label,k,type="text",init="")=>{
    const v=initial[k]||init;fields.push(k);
    const attrs=`id="cv${k}" autocomplete="off" ${edit?"":"disabled"}`;
    return `<label id="cvbox${k}"><span>${label}</span>${typeof type==="object"?`<select ${attrs}>${opt(type,v)}</select>`:type==="memo"?`<textarea data-novx="1" data-noia="1" rows="4" maxlength="4000" ${attrs}>${E(v)}</textarea>`:`<input ${attrs} type="${type}" maxlength="${type==="tel"?30:180}" value="${E(v)}">`}</label>`;
   };
   const picture=(k,label)=>`<div><b>${label}</b><div class="file"><img id="cv${k}" alt="${label}" hidden>${edit?["Photographier","Importer"].map((t,i)=>`<label class="btn">${t}<input type="file" accept="image/*" ${i?"":'capture="environment"'} data-photo="${k}"></label>`).join(""):""}</div></div>`;
   let second=!!a.contact2,selected=internal?{ref:a.reference,nom:a.recommandant,poste:a.fonction_ref,tel:a.tel_ref}:null;
   render(`<div class="bar"><button type="button" class="btn" id="cvBack">← Candidatures</button><button id="cvX" class="btn" type="button">Fermer</button></div>
    <div><h2 class="title">${a.id?E(a.nom):"Nouveau dossier"}</h2><p class="m">${a.id?"Ajouté le "+date(a.cree)+" · Modifié le "+date(a.maj):"Ajout daté automatiquement à l’enregistrement"}${edit?"":" · Lecture seule"}</p></div>
    <div class="block"><h3>Identité</h3>${field("Nom et prénom","nom")}${field("N° national d’identité","numero")}${field("Téléphone","contact","tel")}
     ${field("Deuxième téléphone","contact2","tel")}
     ${edit?'<button class="cvLink" id="cvPlus" type="button" aria-controls="cvboxcontact2"></button>':""}
     ${field("Poste recherché","poste",{"Indéfini":"Indéfini – Tous services",...servicesList})}
    </div>
    <div class="block"><h3>Contact d’urgence</h3>${field("Nom et prénom","urgence_nom")}${field("Téléphone","urgence_tel","tel")}</div>
    <div class="block"><h3>Photos confidentielles</h3>${picture("portrait","Portrait")}${picture("carte","Carte d’identité")}</div>
    <div class="block" id="cvOrigin"><h3>Recommandation</h3>${field("Origine de la candidature","source",sources)}
     ${field("Réseau social (facultatif)","reseau")}${field("Précisez l’origine (facultatif)","origine_detail")}
     <div class="stack" id="cvPerson">
      <div class="switch" role="group" aria-label="Type de recommandation">
       <button type="button" id="cvInt" ${edit?"":"disabled"}>Interne EPS</button><button type="button" id="cvExt" ${edit?"":"disabled"}>Externe</button>
      </div>
      <div class="stack" id="cvInternal">
       <div class="stack" id="cvFinder">
        <label>Rechercher dans l’annuaire EPS<input id="cvLookup" type="search" autocomplete="off" maxlength="90" placeholder="Nom ou téléphone" aria-controls="cvMatches"></label>
        <div id="cvMatches" aria-live="polite"></div>
       </div>
       <div class="stack" id="cvChosen">
        <div class="cvWho"><div class="bar"><b id="cvRefName"></b>${edit?'<button type="button" id="cvSwap" class="cvLink">Changer</button>':""}</div>
        <div id="cvRefRole"></div><div id="cvRefTel"></div></div>
        ${field("Téléphone de la personne","tel_manuel","tel")}
       </div>
      </div>
      <div class="stack" id="cvExternal">
       ${field("Nom et prénom","nom_ext")}${field("Société, entité ou poste","societe")}${field("Téléphone de la personne","tel_ext","tel")}
      </div>
     </div>
    </div>
    <div class="block" id="cvMeeting"><h3>Entretien</h3>${field("Suivi","entretien",steps)}<div class="grid">${field('<span id="cvWhen">Date</span>',"date_entretien","date",today())}${field("Heure","heure","time")}</div>
     ${field("Lieu","lieu",{[bureau]:bureau,[other]:"Autre"})}
     ${field("Choisir le lieu","site",{"":"Sélectionner un lieu",...lieux,[custom]:"Saisir un autre lieu…"})}
     ${field("Précisez le lieu","lieu_libre")}${field("Compte rendu de l’entretien","compte_rendu","memo")}
    </div>
    <div class="block"><h3>Décision</h3>${field("Statut de la candidature","etat",outcomes)}${field("Précisez","precision")}${field("Date de décision","date_etat","date",today())}${field("Date d’embauche","date_embauche","date")}</div>
    <div class="actions"><div role="alert" id="cvError"></div>${edit?'<button type="button" id="cvSave" class="btn p">Enregistrer le dossier</button>':""}</div>`);
   $c("X").onclick=close;$c("Back").onclick=()=>{if(safe())list()};
   const value=k=>$c(k).value.trim();
   let scope=initial.lien,timer,request=0;
   const mode=()=>value("source")==="personne"?scope:"";
   function sync(){
    $c("boxcontact2").hidden=!second;
    if(edit){
     $c("Plus").textContent=second?"− Retirer le deuxième numéro":"+ Ajouter un deuxième numéro";
     $c("Plus").setAttribute("aria-expanded",String(second));
    }
    $c("boxreseau").hidden=value("source")!=="reseaux";
    $c("boxorigine_detail").hidden=value("source")!=="autre";
    $c("Person").hidden=!mode();
    $c("Int").setAttribute("aria-pressed",String(scope==="interne"));
    $c("Ext").setAttribute("aria-pressed",String(scope==="externe"));
    $c("External").hidden=mode()!=="externe";
    $c("Internal").hidden=mode()!=="interne";
    $c("Finder").hidden=!!selected||!edit;
    $c("Chosen").hidden=!selected;
    $c("boxtel_manuel").hidden=!!selected?.tel;
    if(selected){
      $c("RefName").textContent=selected.nom;
      $c("RefRole").textContent=selected.poste;
      $c("RefTel").textContent=selected.tel||"";
    }
    $c("boxsite").hidden=value("lieu")!==other;
    $c("boxlieu_libre").hidden=value("lieu")!==other||value("site")!==custom;
    $c("boxprecision").hidden=value("etat")!=="autre";
    $c("boxdate_embauche").hidden=value("etat")!=="embauche";
    $c("When").textContent=({attente:"Date du suivi",planifie:"Date prévue",fait:"Date effective",non_fait:"Date du constat"})[value("entretien")];
   }
   sync();
   for(const k of ["portrait","carte"])if(a[k]?.startsWith("data:image/jpeg;base64,")){$c(k).src=a[k];$c(k).hidden=false}
   if(!edit)return;
   function stopSearch(){
     request++;clearTimeout(timer);
     $c("Lookup").value="";$c("Matches").replaceChildren();
   }
   function changed(){
     dirty=true;$c("Error").textContent="";sync();
   }
   fields.forEach(k=>$c(k).oninput=()=>{
     if(k==="etat")$c("date_etat").value=today();
     if(k==="source")stopSearch();
     changed();
   });
   $c("Plus").onclick=()=>{
     if(second&&value("contact2")&&!confirm("Retirer le deuxième numéro de ce dossier ?"))return;
     second=!second;if(!second)$c("contact2").value="";
     changed();if(second)$c("contact2").focus();
   };
   for(const [id,v] of [["Int","interne"],["Ext","externe"]])$c(id).onclick=()=>{
     if(scope===v)return;
     stopSearch();scope=v;changed();
   };
   $c("Swap").onclick=()=>{
     selected=null;stopSearch();$c("tel_manuel").value="";changed();$c("Lookup").focus();
   };
   $c("Lookup").oninput=()=>{
     const q=value("Lookup"),n=++request,box=$c("Matches");
     clearTimeout(timer);box.replaceChildren();$c("Error").textContent="";
     if(!q)return;
     if(/^[0-9+ ()./-]+$/.test(q)&&q.replace(/\D/g,"").length<2){box.textContent="Saisissez au moins deux chiffres.";return}
     const active=()=>current()&&token===seq&&n===request&&mode()==="interne"&&!selected;
     box.textContent="Recherche…";
     timer=setTimeout(async()=>{
       if(!active())return;
       try{
         const found=await rpc("annuaire",{q});
         if(!active())return;
         box.replaceChildren();
         if(!found.length){box.textContent="Aucun résultat. Essayez un autre nom ou numéro.";return}
         for(const x of found){
           const b=document.createElement("button");b.type="button";b.className="item";
           b.innerHTML=`<b>${E(x.nom)}</b><span class="m">${E(x.poste)}</span><span class="cvTel">${E(x.tel||"Téléphone à compléter")}</span>`;
           b.onclick=()=>{
             if(!active()||busy)return;
             selected=x;stopSearch();changed();
             if(x.tel)$c("Swap").focus({preventScroll:true});else $c("tel_manuel").focus();
           };
           box.appendChild(b);
         }
       }catch(e){if(active())box.textContent=e.message}
     },160);
   };
   const freeze=v=>{busy=v;root.querySelectorAll("input,textarea,select,button").forEach(x=>x.disabled=v)};
   root.querySelectorAll("[data-photo]").forEach(el=>el.onchange=async()=>{
    if(!el.files[0]||busy)return;
    const k=el.dataset.photo;freeze(true);$c("Error").textContent="Préparation de la photo…";
    try{
     const img=await photo(el.files[0],k);
     if(!current()||seq!==token)return;
     files[k]=img;$c(k).src=img;$c(k).hidden=false;dirty=true;$c("Error").textContent="";
    }catch{if(current())$c("Error").textContent="Photo illisible. Choisissez une image JPEG ou PNG."}
    finally{el.value="";if(current()&&token===seq)freeze(false)}
   });
   $c("Save").onclick=async()=>{
    if(busy)return;
    const p={id:a.id,version:a.version,...files};
    for(const k of ["nom","numero","contact","urgence_nom","urgence_tel","poste","source","entretien","date_entretien","heure","compte_rendu","etat","date_etat"])p[k]=value(k);
    const fail=(key,message)=>{
      const el=$c(key);
      $c("Error").textContent=message;
      if(el.hidden)el.parentElement.scrollIntoView({block:"center"});
      else{el.focus({preventScroll:true});el.scrollIntoView({block:"center"})}
    };
    const digits=x=>x.replace(/\D/g,"").replace(/^(?:00)?222(?=\d{8}$)/,"");
    const valid=x=>/^\+?[0-9 ()./-]+$/.test(x)&&/^[0-9]{8,15}$/.test(x.replace(/\D/g,""));
    if(!p.nom)return fail("nom","Indiquez le nom du candidat.");
    if(!/^[A-Z0-9]{5,32}$/.test(p.numero.replace(/[ -]/g,"").toUpperCase()))return fail("numero","Vérifiez le numéro national d’identité.");
    p.contact2=second?value("contact2"):"";
    if(p.contact2&&!p.contact)return fail("contact","Indiquez d’abord le premier numéro.");
    if(p.contact&& !valid(p.contact))return fail("contact","Vérifiez le téléphone du candidat.");
    if(p.contact2&&!valid(p.contact2))return fail("contact2","Vérifiez le deuxième numéro.");
    if(p.contact2&&digits(p.contact2)===digits(p.contact))return fail("contact2","Les deux numéros doivent être différents.");
    if(p.urgence_nom||p.urgence_tel){
      if(!p.urgence_nom)return fail("urgence_nom","Indiquez le nom du contact d’urgence.");
      if(!valid(p.urgence_tel))return fail("urgence_tel","Vérifiez le téléphone du contact d’urgence.");
    }
    for(const k of ["portrait","carte"])if(!a[k]&&!p[k])return fail(k,"À compléter · "+$c(k).alt);
    p.origine_detail=p.source==="reseaux"?value("reseau"):p.source==="autre"?value("origine_detail"):"";
    p.lien=mode();
    if(p.lien==="interne"){
      if(!selected)return fail("Lookup","Sélectionnez la personne dans les résultats EPS.");
      p.reference=selected.ref;p.tel_ref=selected.tel||value("tel_manuel");
      if(!selected.tel&&!valid(p.tel_ref))return fail("tel_manuel","Indiquez le téléphone de la personne.");
    }else if(p.lien==="externe"){
      p.recommandant=value("nom_ext");p.fonction_ref=value("societe");p.tel_ref=value("tel_ext");
      if(!p.recommandant)return fail("nom_ext","Indiquez le nom de la personne.");
      if(!p.fonction_ref)return fail("societe","Indiquez sa société, son entité ou son poste.");
      if(!valid(p.tel_ref))return fail("tel_ext","Vérifiez le téléphone de la personne.");
    }
    p.lieu=bureau;
    if(value("lieu")===other){
      if(!value("site"))return fail("site","Sélectionnez le lieu de l’entretien.");
      p.lieu=value("site")===custom?value("lieu_libre"):value("site");
      if(!p.lieu)return fail("lieu_libre","Précisez le lieu de l’entretien.");
    }
    if(!p.date_entretien)return fail("date_entretien","Indiquez la date du suivi.");
    if(p.entretien==="fait"&&!p.compte_rendu)return fail("compte_rendu","Ajoutez le compte rendu de l’entretien.");
    p.precision=p.etat==="autre"?value("precision"):"";
    p.date_embauche=p.etat==="embauche"?value("date_embauche"):"";
    for(const k of ["precision","date_embauche","date_etat"])if(!$c("box"+k).hidden&&!p[k])return fail(k,"À compléter · "+$c("box"+k).innerText.trim());
    freeze(true);$c("Save").textContent="Enregistrement…";
    try{
     const saved=await rpc("enregistrer",p);
     if(!current()||token!==seq)return;
     busy=false;form(saved);toast("Dossier enregistré");
    }catch(e){if(current()&&seq===token){freeze(false);$c("Save").textContent="Enregistrer le dossier";$c("Error").textContent=e.message}}
   };
  }
  list();
 }
 return {open,access};
})();
ACT.vivier309=()=>Vivier309.open();
