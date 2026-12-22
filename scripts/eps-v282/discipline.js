// Les écritures de la correction, de la signature et des présences sont contrôlées par eps_discipline_282.
const D282=(()=>{
 const open=d=>!!d.etabli_par && d.de_etape==="redigee" &&
    (d.type==="DE"?["propose","valide"].includes(d.statut):d.type==="MAP"&&d.statut==="valide") &&
    [d.remise_app_le,d.lecture_app_le,d.signe_le,d.sig_agent,d.sig_temoin,d.recueilli_par,d.refus_motif,
     d.reponse,d.avis_le,d.avis_mesure].every(x=>x==null)&&!d.explication_attestee;
 const can=d=>open(d)&&DE_ETAB.includes(ME.role)&&(UID===d.etabli_par||
    (d.type==="DE"?DE_ETAB.slice(0,7):["direction","responsable_ops","responsable_rh"]).includes(ME.role));
 const btn=(k,label,c="")=>`<button type="button" class="btn ${c}" id="dx${k}">${label}</button>`;
 const dx=k=>$("#dx"+k);
 const buttons=d=>{
   const action=(k,label,c="")=>`<button class="btn ${c}" type="button" data-a="dx${k}" data-i="${d.id}">${label}</button>`;
   let b="";
   if(can(d)){
     if(d.a_signer_282&&d.etabli_par===UID)b+=action("Sign","Signer la version corrigée","p");
     b+=action("Edit","Modifier");
   }
   if(d.revision_282)b+=action("History","Historique · "+d.revision_282);
   return b;
 };
 const day=86400000,ms=s=>Date.parse(s+"T00:00:00Z");
 function plus(s,n){
   const t=ms(s)+n*day;
   return Number.isFinite(t)&&t>=ms("0001-01-01")&&t<=ms("9999-12-31")?new Date(t).toISOString().slice(0,10):"";
 }
 const period=d=>`Du ${fd(d.mp_debut)} au ${fd(d.mp_fin)} · ${d.mp_jours} jour${d.mp_jours>1?"s":""}`;
 const shifts=dates=>dates.map(x=>fd(x.date)+(x.time?" à "+x.time:"")).join(" · ");
 const facts=d=>E(d.dates_282?.length?"Faits du "+shifts(d.dates_282):"Faits du "+fd(d.date_faits));
 const info=d=>`<div class="dxInfo"><b>${E(d.agents?.nom||d.matricule)}</b><span>${E(d.ref)} · ${E(equipeNomLong(d.agents?.equipe||""))}</span></div>`;
 const fields=[["objet","Objet"],["dates_282","Dates et arrivées"],["date_faits","Date des faits"],["faits","Exposé des faits"],["qualification","Qualification"],["affectation","Affectation"],["consigne_delegation","Consigne de remise"]];
 const lines=(d,old)=>fields.filter(([k])=>!(k==="date_faits"&&d.dates_282?.length)&&
   (old?JSON.stringify(old[k])!==JSON.stringify(d[k]):d[k])).map(([k,t])=>{
     const val=k==="dates_282"?shifts(d[k]||[]):k==="date_faits"?fd(d[k]):d[k];
     return `<div class="dxLine"><b>${t}</b><div>${E(val||"—")}</div></div>`;
   }).join("");
 function historyCard(a,b){
   const dates=x=>`<div>${E(period(x))}</div><div>Reprise le ${fd(x.reprise)}</div>`;
   return `<div class="dxBox"><b>Avant</b>${a.mp_debut?dates(a):lines(a,b)}<b>Après</b>${b.mp_debut?dates(b):lines(b,a)}</div>`;
 }
 async function history(d){
   const {data,error}=await sb.from("discipline_revisions_282").select("revision,nom,modifie_le,avant,apres,signe_le")
     .eq("dossier",d.id).order("revision",{ascending:false});
   if(error||!data?.length)throw Error("Historique indisponible.");
   mdOpen(`<div id="dxForm"><div class="row"><h2>Historique</h2>${btn("Close","Fermer")}</div>${info(d)}
     ${data.map(h=>`<details ${h.revision===d.revision_282?"open":""}><summary>Correction ${h.revision} · ${fd(h.modifie_le)} à ${hm(h.modifie_le)}</summary>
       <p>${E(h.nom)} · ${h.signe_le?"Signée le "+fd(h.signe_le)+" à "+hm(h.signe_le):"Sans signature de l’émetteur"}</p>
       ${historyCard(h.avant,h.apres)}</details>`).join("")}</div>`);
   dx("Close").onclick=mdClose;$("#mf").scrollTop=0;
 }
 async function signature(d){
   if(!d.revision_282)return stURL(d.sig_etab);
   if(d.a_signer_282)return null;
   const {data,error}=await sb.from("discipline_revisions_282").select("signature").eq("dossier",d.id).eq("revision",d.revision_282).single();
   if(error||!data?.signature)throw Error("Signature indisponible. Réessayez avant d’éditer le document.");
   return data.signature;
 }
 function mapForm(d){
   dx("Fields").innerHTML=`<div class="dxGrid">
    <label>Début du créneau<input type="date" id="dxStart" value="${E(d.mp_debut)}"></label>
    <label>Durée en jours<input type="number" inputmode="numeric" min="1" step="1" id="dxDays" value="${E(d.mp_jours)}"></label>
    <label>Fin incluse<input type="date" id="dxEnd" value="${E(d.mp_fin)}"></label>
    <label>Reprise prévue<input id="dxBack" readonly></label></div>
    <div class="dxInfo"><b>Ancienne période</b><span>${E(period(d))}</span><b>Nouvelle période</b><span id="dxPeriod"></span></div>
    <div class="m">La durée inclut le premier et le dernier jour. Les présences seront mises à jour à l’enregistrement.</div>`;
   const a=dx("Start"),z=dx("End"),days=dx("Days");
   function sync(e){
     const n=+days.value;
     if(e?.target===z){
       const count=1+(ms(z.value)-ms(a.value))/day;
       days.value=count>0?count:"";
     }else z.value=n>0&&Number.isInteger(n)?plus(a.value,n-1):"";
     dx("Back").value=days.value?fd(plus(z.value,1)):"";
     dx("Period").textContent=dx("Back").value?period({mp_debut:a.value,mp_fin:z.value,mp_jours:+days.value}):"Vérifiez la période.";
   }
   a.oninput=z.oninput=days.oninput=sync;sync();
   return ()=>{
     if(!dx("Back").value||!a.value||!z.value||Number(days.value)<1||!days.checkValidity())throw Error("Vérifiez les dates et la durée.");
     if(a.value===d.mp_debut&&z.value===d.mp_fin)throw Error("La période reste inchangée.");
     return {mp_debut:a.value,mp_fin:z.value,mp_jours:+days.value};
   };
 }
 // Lire les dates du modèle EPS existant. Un texte libre n’est jamais remplacé sans accord.
 function initialDates(d){
   if(d.dates_282?.length)return d.dates_282;
   const suffix=d.objet?.match(/ – Shifts? (?:du|des) ([\d/, ]+)$/);
   const listed=suffix?.[1].match(/\d{2}\/\d{2}\/\d{4}/g)?.map(x=>x.split("/").reverse().join("-"))||[];
   const dates=listed.includes(d.date_faits)?listed:[d.date_faits];
   return dates.map(date=>{
     const part=String(d.faits).split(fd(date))[1]||"";
     const m=part.match(/^\s+à\s+(\d{1,2})\s*[:h]\s*(\d{2})/i);
     return {date,time:m?m[1].padStart(2,"0")+":"+m[2]:""};
   });
 }
 function deForm(d){
   const input=(k,title,t=false)=>`<label>${title}${t?`<textarea rows="5" id="dx${k}">${E(d[k])}</textarea>`:`<input id="dx${k}" value="${E(d[k])}">`}</label>`;
   dx("Fields").innerHTML=`${input("objet","Objet")}<div id="dxRows"></div>${btn("Add","＋ Ajouter une date","dxLight")}
   ${input("faits","Exposé des faits",true)}<div class="m" id="dxHint" hidden>Vérifiez les dates et les heures dans le texte. Cette correction ne modifie pas l’appel.</div>
   <details><summary>Affectation, qualification et consignes</summary>
   ${input("affectation","Affectation")}${input("qualification","Qualification",true)}
   ${input("consigne_delegation","Consigne de remise")}</details>`;
   const box=dx("Rows"),orig=initialDates(d),obj=dx("objet"),body=dx("faits");
   const rows=()=>Array.from(box.children,x=>({date:x.querySelector("input").value,time:x.querySelector('[type="time"]').value}));
   const team=d.faits?.match(/l’équipe ([^\n,]+?) était affectée/)?.[1]||"";
   const model=list=>horaires275(list.map(x=>({...x,kind:x.time?"retard":"absence",team})),d.civilite);
   let previous=model(orig);
   const standard=obj.value===previous.objet&&body.value===previous.faits;
   const lateOnly=standard&&orig.every(x=>x.time);
   const explain=()=>{
     dx("Hint").hidden=false;
     dx("Hint").textContent=lateOnly?"Précisez chaque heure d’arrivée pour les retards.":standard?"Dans le modèle EPS, une date sans heure correspond à une absence.":"Relisez les dates et les heures dans votre texte libre. L’appel reste inchangé.";
   };
   function refresh(){
     const list=rows();
     for(const x of box.children)x.querySelector("button").hidden=list.length<2;
     if(list.some(x=>!x.date)||lateOnly&&list.some(x=>!x.time))return explain();
     const proposed=model(list);
     if(obj.value===previous.objet)obj.value=proposed.objet;
     if(body.value===previous.faits)body.value=proposed.faits;
     if(!standard||list.length>1||body.value!==proposed.faits||obj.value!==proposed.objet)explain();
     previous=proposed;
   }
   function append(x){
     const row=document.createElement("div");row.className="dxGrid";
     row.innerHTML=`<label>Date du shift<input type="date" max="${today()}" value="${E(x.date)}"></label>
       <label>Arrivée réelle<input type="time" value="${E(x.time)}"></label>
       <button type="button" aria-label="Retirer cette date" class="btn" hidden>Retirer la date</button>`;
     box.append(row);row.oninput=refresh;row.querySelector("button").onclick=()=>{row.remove();refresh()};
     for(const el of box.children)el.querySelector("button").hidden=box.children.length<2;
   }
   orig.forEach(append);
   dx("Add").onclick=()=>{append({date:"",time:""});box.lastElementChild.querySelector("input").focus()};
   return ()=>{
     const dates=rows();
     if(dates.some(x=>!x.date||x.date>today()))throw Error("Vérifiez les dates des shifts.");
     if(lateOnly&&dates.some(x=>!x.time))throw Error("Précisez chaque heure d’arrivée.");
     if(new Set(dates.map(x=>x.date)).size!==dates.length)throw Error("Une seule ligne par date de shift.");
     const data={dates};
     for(const [k] of fields)if(dx(k))data[k]=dx(k).value.trim();
     if(!data.objet||data.faits.length<25)throw Error("Indiquez l’objet et au moins 25 caractères pour les faits.");
     if(!data.affectation&&d.affectation)throw Error("Précisez le poste d’affectation.");
     if(JSON.stringify(orig)===JSON.stringify(dates)&&Object.keys(data).every(k=>k==="dates"||data[k]===(d[k]||"").trim()))throw Error("Aucune modification à enregistrer.");
     return data;
   };
 }

 const freehand=()=>`<canvas id="dxPad" data-noext="1" aria-label="Tracer votre signature"></canvas>${btn("Clear","Effacer le tracé")}`;
 const mapSigning=()=>`<section id="dxSigning" aria-labelledby="dxSigner">
   <h3 id="dxSigner">Signature de l’émetteur</h3>
   <div class="dxModes" role="group" aria-label="Mode de signature">
     <button type="button" id="dxStored" aria-pressed="true">
       <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#2f6fd0"/><path d="m5.6 10 3 3 5.9-6" stroke="white" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"/></svg>
       Ma signature enregistrée
     </button>
     <button type="button" id="dxHand" aria-pressed="false">
       <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"><path d="m3 21 4.6-1L21 6.6a2.15 2.15 0 0 0 0-3l-.6-.6a2.16 2.16 0 0 0-3 0L4 16.4 3 21Zm12-15.7 3.7 3.7M13 21h8"/></svg>
       Au doigt
     </button>
   </div>
   <div id="dxProfile" hidden>
     <img id="dxSample" alt="Aperçu de votre signature enregistrée">
     <small><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#138457" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3"><path d="M12 2 3.5 5v6c0 4.9 3.9 8.7 8.5 11 4.6-2.3 8.5-6.1 8.5-11V5L12 2Z"/><path d="m8.5 11.6 2.4 2.5 4.7-5"/></svg>Signature chargée depuis votre profil</small>
   </div>
   <div id="dxLoad" role="status"></div>
   <section id="dxDraw" hidden>${freehand()}</section>
 </section>`;

 // Même format que le tracé au doigt. Réduire uniquement une copie si la photo
 // de profil excède les 700 000 caractères acceptés par eps_de_app.png.
 async function profilePNG(){
   const raw=await maSig();
   if(!raw||!/^data:[^,]*;base64,iVBORw0KGgo/.test(raw))return null;
   const img=new Image();
   let png="data:image/png;base64,"+raw.slice(raw.indexOf(",")+1);
   img.src=png;await img.decode();
   if(png.length>700000){
     const cv=document.createElement("canvas");
     for(let size=960;png.length>700000&&size>=240;size=Math.floor(size*.8)){
       const scale=Math.min(1,size/Math.max(img.naturalWidth,img.naturalHeight));
       cv.width=Math.max(1,Math.round(img.naturalWidth*scale));
       cv.height=Math.max(1,Math.round(img.naturalHeight*scale));
       cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);
       png=cv.toDataURL("image/png");
     }
   }
   return png.length>=110&&png.length<=700000?png:null;
 }

 function signing(d,save,error){
   const map=d.type==="MAP",hand=dx("Hand"),stored=dx("Stored"),load=dx("Load");
   let pad,profile=null,useProfile=false,fetching=false;
   function manual(){
     error("");
     if(map){
       useProfile=false;
       stored.setAttribute("aria-pressed","false");hand.setAttribute("aria-pressed","true");
       dx("Profile").hidden=true;dx("Draw").hidden=false;
       load.textContent="";save.disabled=false;
     }
     // Mesurer le canvas une fois visible et garder le tracé en changeant de mode.
     if(!pad){pad=sigPad(dx("Pad"));dx("Clear").onclick=()=>{pad.clear();error("")}}
   }
   async function selectProfile(){
     if(UID!==d.etabli_par||save!==dx("Save"))return;
     error("");useProfile=true;
     stored.setAttribute("aria-pressed","true");hand.setAttribute("aria-pressed","false");
     dx("Draw").hidden=true;
     if(!profile){
       save.disabled=true;load.textContent="Chargement de votre signature…";
       if(fetching)return;
       fetching=true;
       const png=await profilePNG().catch(()=>null);
       fetching=false;
       // Une lecture tardive ne doit ni rouvrir une fiche ni remplacer un tracé.
       if(save!==dx("Save")||!$("#md").classList.contains("on")||dx("ReviewPanel").hidden||UID!==d.etabli_par)return;
       profile=png;
       if(!useProfile)return;
       if(!profile){
         manual();
         load.textContent="Signature indisponible. Signez au doigt ou touchez « Ma signature enregistrée » pour réessayer.";
         return;
       }
     }
     dx("Sample").src=profile;dx("Profile").hidden=false;
     load.textContent="";save.disabled=false;
   }
   if(map){stored.onclick=selectProfile;hand.onclick=manual;selectProfile()}
   else manual();
   return {
     png:()=>useProfile?profile:pad?.used()?pad.png():null,
     lock(b){if(map){stored.disabled=hand.disabled=dx("Clear").disabled=b;dx("Pad").style.pointerEvents=b?"none":""}}
   };
 }

 function editor(d,signOnly){
   const own=UID===d.etabli_par,map=d.type==="MAP";
   if(!can(d)||signOnly&&(!d.a_signer_282||!own))throw Error("Dossier verrouillé ou modifié. Actualisez la liste.");
   const title=signOnly?"Signer la version corrigée":map?"Modifier la mise à pied":"Modifier la demande d’explication";
   mdOpen(`<div id="dxForm">
     <div class="row">${btn("Close","← Dossier")}<span class="bd info">${d.a_signer_282?"À signer":"À remettre"}</span></div>
     <h2 id="dxTitle">${title}</h2>${info(d)}
     <section id="dxInput"><div id="dxFields" class="dxBox"></div>
     <div class="dxNote">La correction conserve la référence et l’historique. L’émetteur devra signer la version corrigée avant remise.</div>
     <div class="dxGrid">${btn("Cancel","Annuler")}${btn("Review","Vérifier les changements","p")}</div></section>
     <section id="dxReviewPanel" hidden></section><div role="alert" id="dxError" hidden></div></div>`);
   const error=msg=>{dx("Error").hidden=!msg;dx("Error").textContent=msg;if(msg)dx("Error").scrollIntoView({block:"nearest"})};
   const collect=signOnly?()=>({}):map?mapForm(d):deForm(d);
   const top=()=>{$("#mf").scrollTop=0;error("")};
   dx("Close").onclick=dx("Cancel").onclick=mdClose;
   function review(){
     let a;
     try{a=collect()}catch(e){return error(e.message)}
     const recheck=!map&&!signOnly&&!dx("Hint").hidden;
     const next=signOnly?d:{...d,...a,...(map?{reprise:plus(a.mp_fin,1)}:{dates_282:a.dates,date_faits:a.dates[0].date})};
     dx("Input").hidden=true;dx("ReviewPanel").hidden=false;
     dx("Title").textContent=signOnly?title:"Vérifier les changements";
     dx("ReviewPanel").innerHTML=`<div class="dxBox">
       ${recheck?'<div class="dxNote">Vérifiez que les dates et les heures correspondent aux faits décrits.</div>':""}
       ${map?`${signOnly?"":`<div><b>Ancienne période</b><br>${E(period(d))}</div>`}<div class="dxInfo"><b>Période retenue</b>${E(period(next))}<b>Reprise le ${fd(next.reprise)}</b></div>`:""}
       ${lines(next)}${next.consignes?`<div class="dxLine"><b>Consignes</b>${E(next.consignes)}</div>`:""}</div>
       ${own?(map?mapSigning():`<label>Nouvelle signature de l’émetteur</label>${freehand()}`):
       `<div class="dxNote">La remise restera bloquée jusqu’à la signature de ${E(d.etabli_nom||"l’émetteur")}.${map?" Les présences seront ajustées dès l’enregistrement.":""}</div>`}
       <div class="dxGrid">${btn("Prev",signOnly?"Annuler":"← Corriger")}${btn("Save",own?"Signer et enregistrer":"Enregistrer","p")}</div>`;
     top();
     const save=dx("Save");
     const signer=own?signing(d,save,error):null;
     dx("Prev").onclick=signOnly?mdClose:()=>{dx("Title").textContent=title;dx("Input").hidden=false;dx("ReviewPanel").hidden=true;dx("ReviewPanel").replaceChildren();top()};
     save.onclick=async()=>{
       if(save.disabled||save!==dx("Save"))return;
       if(own&&UID!==d.etabli_par)return error("Compte modifié. Rouvrez le dossier.");
       const png=signer?.png()||null;
       if(own&&!png)return error("Tracez votre signature avant de valider.");
       signer?.lock(true);
       save.disabled=dx("Prev").disabled=dx("Close").disabled=true;
       const label=save.textContent;save.textContent="Enregistrement…";error("");
       try{
         const {data,error:err}=await sb.rpc("eps_discipline_282",{p_id:d.id,p_version:d.revision_282,p_action:signOnly?"signer":"corriger",p_data:{...a,signature:png}});
         if(err)throw err;
         if(dx("Save")===save)mdClose();
         toast(data?.a_signer?"Correction enregistrée. Signature de l’émetteur attendue.":"Version signée et enregistrée. La remise reste à faire.");
         draw();
       }catch(e){
         if(dx("Save")!==save)return;
         signer?.lock(false);
         save.disabled=dx("Prev").disabled=dx("Close").disabled=false;save.textContent=label;
         error(e.message||"Enregistrement impossible. Vérifiez la connexion.");
       }
     };
   }
   dx("Review").onclick=review;top();if(signOnly)review();
 }
 for(const action of ["Edit","Sign","History"])ACT["dx"+action]=async b=>{
   if(b.disabled)return;b.disabled=true;
   try{
     const d=await deLoad(+b.dataset.i);
     if(action==="History")await history(d);else editor(d,action==="Sign");
   }catch(e){toast(e.message||"Impossible de charger le dossier.")}finally{b.disabled=false}
 };
 return {open,buttons,facts,signature};
})();
