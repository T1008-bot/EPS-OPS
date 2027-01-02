/* Transfert AINO. Le formulaire canonique envoie toujours la sortie en unité
   réserve, accompagnée du montant côté piste recalculé et vérifié en base. */
function boutonTransfert366(mid){
  return ME.role==="responsable_comptabilite"||![1,2].every(id=>MG.some(m=>m.id===id))
    ? "" : `<button type="button" class="btn w" data-a="transfert366" data-m="${mid}">Transfert réserve → piste</button>`;
}
function calculTransfert366(r,depuisReserve) {
  const n=Number(r.q),f=Number(r.f);
  if(!r.u||!r.v)return {error:"Unité manquante dans les seuils du magasin."};
  if(!Number.isInteger(f)||f<1||f>9999||r.identique&&f!==1)
    return {error:"Vérifier le conditionnement sur l’emballage et confirmer l’équivalence."};
  if(!Number.isFinite(n)||n<=0||n>999999||(r.fraction?Math.abs(Math.round(n*1000)-n*1000)>1e-7:!Number.isInteger(n)))
    return {error:r.fraction?"Quantité positive, trois décimales maximum.":"Saisir un nombre entier positif jusqu’à 999 999."};
  if(!depuisReserve&&!r.identique&&n%f)
    return {error:"Emballage incomplet. Saisir un multiple de "+f+" "+r.v+". Aucun arrondi."};
  const sortie=depuisReserve?n:n/f,entree=depuisReserve?n*f:n;
  if(entree>999999)return {error:"L’entrée dépasse 999 999. Fractionner le transfert."};
  return {sortie,entree,low:sortie>r.reserve};
}
async function transfertAino366(button) {
  const actor=UID;
  if(!actor||!boutonTransfert366(1))return toast("Transfert hors périmètre.");
  mdOpen('<section class="u366" aria-label="Transfert AINO"><div class="urow"><b>Lecture des deux stocks…</b><button type="button" class="btn">Fermer</button></div></section>');
  const host=$("#mf>.u366"), here=()=>host.isConnected&&$("#md")?.classList.contains("on")&&actor===UID;
  host.querySelector("button").onclick=mdClose;
  const rpc=async (name,p)=>{
    if(!here())throw Error("Saisie interrompue.");
    const {data,error}=await sb.rpc(name,{p});
    if(error)throw Error(error.message||"Impossible de joindre EPS.");
    if(!here())throw Error("Saisie interrompue.");
    return data;
  };
  let state;
  try{
    state=await rpc("eps_unites366",{action:"lire"});
    if(!Array.isArray(state?.articles)||!state.articles.length)throw Error("Aucun article actif disponible.");
  }catch(err){if(here()){mdClose();toast("Transfert indisponible · "+err.message)}return}
  const catalog=state.articles, key=crypto.randomUUID();
  const node=k=>host.querySelector("#ut-"+k);
  const btn=(act,label,style="",attr="")=>`<button type="button" data-u="${act}" class="btn ${style}" ${attr}>${label}</button>`;
  const num=n=>Number(n).toLocaleString("fr-FR",{maximumFractionDigits:3});
  const amount=(q,u)=>num(q)+" "+uPl(q,u);
  const ratio=r=>r.identique?"Même unité":r.f?"1 "+r.u+" = "+amount(r.f,r.v):"Définir l’équivalence";
  const desc=r=>`<b>${E(r.nom)}</b><small>${E(r.u||"Unité inconnue")} → ${E(r.v||"Unité inconnue")}</small>`;
  const result=r=>calculTransfert366(r,from);
  const title=(name,back=false)=>`<div class="urow">${back?btn("edit","← Retour"):""}<h2>${name}</h2>${btn("close","✕","","aria-label=\"Fermer\"")}</div>`;
  let rows=[],from=button.dataset.m!=="2",jour=today(),reference="",obs="",details=false,active=null,busy=false;
  const err=m=>{if(here()){node("err").hidden=false;node("err").textContent=m}};
  const view=s=>{host.innerHTML=s+'<div id="ut-err" role="alert" class="ubad" hidden></div>';$("#mf").scrollTop=0};
  function row(r){
    const side=left=>{
      const u=left?r.u:r.v, name=E(r.nom);
      return `<div class="uquant"><span class="umobile">${left?"Sortie réserve":"Entrée piste"}</span>${left===from?
      `<div class="ustep"><button type="button" data-u="minus" aria-label="Diminuer ${name}">−</button><input type="number" inputmode="${r.fraction?"decimal":"numeric"}" min="${r.fraction?".001":"1"}" max="999999" step="${r.fraction?".001":"1"}" id="ut-q${r.a}" aria-label="${name} en ${E(u)}" value="${E(r.q)}"><button type="button" data-u="plus" aria-label="Augmenter ${name}">+</button></div><div class="uunit" id="ut-unit${r.a}"></div>`:
      `<div class="ucomputed ${left?"":"utar"}" id="ut-value${r.a}"></div>`}
      <small id="ut-${left?"left":"right"}${r.a}"></small></div>`;
    };
    const modifiable=!r.identique&&state.config&&r.u&&r.v;
    const format=modifiable?`<button type="button" class="${r.f?"":"uwarn"}" data-u="rate">${E(ratio(r))} ✎</button>`:E(!r.f?"Équivalence à confirmer":ratio(r));
    return `<article class="ugrid" data-article="${r.a}">
      <div class="uarticle"><strong>${E(r.nom)}</strong><button type="button" class="utext" data-u="note">${E(r.memo||"Détail facultatif")} ✎</button></div>
      ${side(true)}<div class="urate">${format}<small>${r.identique?"Sans conversion":r.f?"Format confirmé":modifiable?"Format non renseigné":"Responsable habilité requis"}</small></div>${side(false)}
      ${btn("remove","✕","uremove",'aria-label="Retirer '+E(r.nom)+'"')}
      <div class="ubad" id="ut-error${r.a}" hidden></div></article>`;
  }
  function update(){
    let blocked=!jour||!rows.length, low=false;
    for(const r of rows){
      const z=result(r),val=from?z.entree:z.sortie;
      if(z.error)blocked=true;
      if(z.low)low=true;
      node("unit"+r.a).textContent=uPl(r.q,from?r.u:r.v);
      node("value"+r.a).textContent=z.error?"—":amount(val,from?r.v:r.u);
      node("left"+r.a).textContent="Stock "+num(r.reserve)+(z.error?"":" → "+num(r.reserve-z.sortie));
      node("right"+r.a).textContent="Stock "+num(r.piste)+(z.error?"":" → "+num(r.piste+z.entree));
      const error=node("error"+r.a);
      error.hidden=!z.error&&!z.low;
      error.textContent=z.error||(z.low?"Stock de réserve insuffisant. Confirmation physique requise.":"");
    }
    node("review").disabled=blocked;
    node("hint").textContent=!rows.length?"Choisissez un article.":!jour?"Date à renseigner.":blocked?"Lignes à compléter avant le transfert.":low?"Vérifier le stock physique.":"Une seule confirmation pour les deux magasins.";
  }
  function main(){
    const choices=btn("source","Sortie réserve","",'aria-pressed="'+from+'"')+btn("target","Entrée piste","",'aria-pressed="'+!from+'"');
    view(title("Transfert entre magasins")+`<div class="ucard uroute upad"><div><small>Sortie</small><b>Réserve extérieure</b></div>→<div><small>Entrée</small><b class="utar">Intérieur côté piste</b></div><label>Date du transfert<input id="ut-day" type="date" value="${E(jour)}" required></label></div>
      <section class="ucard"><div class="urow upad"><h3>Articles · ${rows.length}</h3><div class="uswitch" role="group" aria-label="Saisie par">${choices}</div></div>
      ${rows.length?'<div class="ugrid uhead"><span>Article</span><span>Sortie réserve</span><span>Conditionnement</span><span>Entrée piste</span></div>':""}
      ${rows.map(row).join("")}
      <div class="upad utools"><div class="urow">${btn("add","+ Ajouter un article","",rows.length>=catalog.length?"disabled":"")}${btn("meta","Réf. et observation","","aria-expanded=\""+details+"\"")}</div>
      <div class="umeta" id="ut-info" ${details?"":"hidden"}><label>Référence du bon<input id="ut-ref" maxlength="50" placeholder="Automatique" value="${E(reference)}"></label><label>Observation<input id="ut-obs" maxlength="300" value="${E(obs)}"></label></div></div></section>
      <div class="urow ufoot"><span id="ut-hint" role="status" class="umuted"></span>${btn("check","Vérifier le transfert →","p",'id="ut-review"')}</div>`);
    update();
  }
  function pick(){
    view(title("Ajouter un article",true)+'<div class="ucard upad"><label>Rechercher dans le catalogue<input id="ut-search" type="search" autocomplete="off"></label><div class="upick" id="ut-choices"></div></div>');
    const filter=()=>{
      const q=node("search").value.trim().toLowerCase();
      node("choices").innerHTML=catalog.filter(r=>!rows.some(l=>l.a===r.a)&&r.nom.toLowerCase().includes(q)).map(r=>btn("choose",desc(r),"",'data-article="'+r.a+'"')).join("")||'<p>Aucun article disponible.</p>';
    };
    node("search").oninput=filter;filter();
  }
  function format(r){
    active=r;
    view(title("Conditionnement",true)+`<div class="ucard upad usub">${desc(r)}
      <label>Nombre de ${E(uPl(2,r.v))} par ${E(r.u)} complet<input id="ut-factor" type="number" min="1" max="9999" step="1" inputmode="numeric" value="${r.f||""}"></label>
      <div id="ut-example" class="uok" role="status"></div>
      <label class="uconfirm"><input id="ut-confirm" type="checkbox">J’ai vérifié le conditionnement sur l’emballage. Je confirme cette règle pour les prochains transferts.</label>
      ${btn("apply","Enregistrer le format","p",'id="ut-save" disabled')}</div>`);
    const calc=()=>{
      const f=node("factor").valueAsNumber,ok=Number.isInteger(f)&&f>0&&f<=9999;
      node("save").disabled=!ok||!node("confirm").checked;
      node("example").textContent=ok?ratio({...r,f}):"Indiquer une équivalence entière de 1 à 9 999.";
    };
    node("factor").oninput=()=>{node("confirm").checked=false;calc()};
    node("confirm").onchange=calc;calc();
  }
  function check(){
    const low=rows.some(r=>result(r).low);
    view(title("Vérifier le transfert",true)+`<div class="ucard"><div class="upad"><b>${E(jour.split("-").reverse().join("/"))} · ${E(reference.trim()||"Référence automatique")}</b><div class="urow"><small>Réserve extérieure</small><small>Entrée piste</small></div></div>
      ${rows.map(r=>{const z=result(r);return `<div class="upad ucheck"><b>${E(r.nom)}</b><div class="urow"><strong>− ${E(amount(z.sortie,r.u))}</strong>→<strong class="utar">+ ${E(amount(z.entree,r.v))}</strong></div><small>${E(ratio(r))}${r.memo?" · "+E(r.memo):""}</small></div>`}).join("")}
      ${obs?'<div class="upad ucheck">'+E(obs)+'</div>':""}</div>
      ${low?'<div class="ubad">Stock insuffisant en réserve. La sortie exceptionnelle déclenchera un contrôle d’inventaire.</div><label class="uconfirm"><input type="checkbox" id="ut-force">Je confirme que le matériel a réellement quitté la réserve.</label>':'<div class="uok">Les deux mouvements seront enregistrés ensemble.</div>'}
      <div class="urow ufoot">${btn("edit","Modifier la saisie")}${btn("submit","Confirmer le transfert","p",'id="ut-submit" '+(low?"disabled":""))}</div>`);
    if(low)node("force").onchange=()=>node("submit").disabled=!node("force").checked;
  }
  function payload(){
    return {magasin_id:1,sens:"sortie",jour,nature:"Ravitaillement du magasin intérieur",destination:"Magasin intérieur (côté piste)",
      transfert366:key,ref:reference.trim()||"TR-"+key,note:obs,force:!!node("force")?.checked,
      lignes:rows.map(r=>{
        const z=result(r);
        return {a:r.a,q:z.sortie,entree:z.entree,f:r.f,u:r.u,v:r.v,rev:r.rev,obs:[r.memo,obs,ratio(r)].filter(Boolean).join(" · ")};
      })};
  }
  host.oninput=e=>{
    const t=e.target;
    if(t.id==="ut-day"){jour=t.value;update()}
    if(t.id==="ut-ref")reference=t.value;
    if(t.id==="ut-obs")obs=t.value;
    if(t.id.startsWith("ut-q")){const r=rows.find(x=>x.a===+t.closest("[data-article]").dataset.article);r.q=t.value;update()}
  };
  host.onclick=async e=>{
    const b=e.target.closest("[data-u]");if(!b||b.disabled||busy||!here())return;
    const act=b.dataset.u, id=Number(b.closest("[data-article]")?.dataset.article),r=rows.find(x=>x.a===id);
    if(act==="close")return mdClose();
    if(act==="edit")return main();
    if(act==="add")return pick();
    if(act==="meta"){details=!details;node("info").hidden=!details;b.setAttribute("aria-expanded",String(details));return}
    if(act==="choose"){const item=catalog.find(x=>x.a===id);if(!item||r)return;rows.push({...item,q:"",memo:""});main();node("q"+id).focus();return}
    if(act==="remove"){rows=rows.filter(x=>x!==r);main();return}
    if(act==="source"||act==="target"){
      const next=act==="source";if(next===from)return;
      if(rows.some(r=>r.q!==""&&result(r).error))return err("Compléter ou effacer les quantités en erreur avant de changer de sens de saisie.");
      for(const row of rows)if(row.q!==""){const z=result(row);row.q=next?z.sortie:z.entree}
      from=next;main();return
    }
    if(act==="plus"||act==="minus"){
      r.q=Math.min(999999,Math.max(0,Math.round(((Number(r.q)||0)+(act==="plus"?1:-1))*1000)/1000));node("q"+id).value=r.q;update();return
    }
    if(act==="rate"){format(r);return}
    if(act==="note"){
      active=r;view(title("Détail de l’article",true)+`<div class="ucard upad"><label>${E(r.nom)}<input id="ut-memo" maxlength="60" value="${E(r.memo)}" placeholder="Lot, marque, format…"></label>${btn("memo","Appliquer","p")}</div>`);return
    }
    if(act==="memo"){active.memo=node("memo").value.trim();main();return}
    if(act==="check"){check();return}
    if(act!=="apply"&&act!=="submit")return;
    busy=true;b.disabled=true;
    try{
      if(act==="apply"){
        const {a,u,v,rev,conditionnements}=active,f=node("factor").valueAsNumber;
        const saved=await rpc("eps_unites366",{action:"format",a,u,v,rev,conditionnements,f,confirme:node("confirm").checked});
        if(saved?.f!==f||!saved.rev)throw Error("Format non confirmé. Rouvrez le transfert.");
        Object.assign(active,saved);Object.assign(catalog.find(x=>x.a===a),saved);main();toast("Format enregistré.");return
      }
      const n=await rpc("mouvement_saisir",payload());
      if(n!==0&&n!==rows.length)throw Error("Réponse inattendue. Vérifier le journal.");
      mdClose();toast(n===0?"Transfert déjà enregistré.":"Transfert enregistré dans les deux magasins.");draw();
    }catch(ex){if(here())err(ex.message||"Échec de l’enregistrement. Vérifier le journal.");}
    finally{busy=false;if(b.isConnected)b.disabled=false}
  };
  main();
}
ACT.transfert366=transfertAino366;
