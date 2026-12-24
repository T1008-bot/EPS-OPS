  async mail302(){
    if(UID!==SUPPR_UID)return;
    const user=UID, spec=[
      ["mai-transit","Cabine MAI · Transit",1],["mai","Cabine MAI · Autres prestations",1],["afro","Cabine Afroport",1],
      ["wch","Wheelchairs",1],["fo","Flight Ops"],["pest","Désinfection",0,1],["truck","Camion balayeur",0,1],
      ["scrub","Autolaveuse"],["shift-m","Shift · Manutention"],["shift-n","Shift · Nettoyage"]
    ];
    const el=id=>document.getElementById("dm"+id);
    mdOpen('<section id="dm302"><div class="line"><button class="btn" type="button" id="dmBack">← Réglages</button><button class="btn" type="button" id="dmX">Fermer</button></div><h2>Diffusion des rapports</h2><div class="m" id="dmStat" role="status">Chargement…</div><div id="dmErr" role="alert"></div></section>');
    const root=el("302"),current=()=>root===el("302")&&user===UID&&$("#md").classList.contains("on");
    let data,r,busy=false,dirty=false;
    const safe=()=>!busy&&(!dirty||confirm("Quitter sans enregistrer ces modifications ?"));
    el("Back").onclick=()=>{if(safe())ACT.rgl()};
    el("X").onclick=()=>{if(safe())mdClose()};
    const rpc=async(p=null)=>{
      const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),16000);
      try{
        const result=await sb.rpc("eps_diffusion_settings",{p}).abortSignal(ctrl.signal);
        if(result.error)throw Error(result.error.code==="P0001"?result.error.message:"Connexion impossible. Rouvrez les réglages pour vérifier l’enregistrement.");
        return result.data;
      } finally {clearTimeout(timer)}
    };
    try{data=await rpc()}catch(e){if(current()){el("Stat").textContent="Listes indisponibles";el("Err").textContent=e.message}return}
    if(!current())return;
    root.insertAdjacentHTML("beforeend",
     '<label>Type de rapport<select id="dmType"></select></label>'+
     '<div><label for="dmAddress">Destinataires</label><div class="line"><input id="dmAddress" type="email" multiple autocomplete="off" autocapitalize="none" placeholder="nom@exemple.com"><button type="button" class="btn" id="dmAdd">Ajouter</button></div><p class="m">Plusieurs adresses possibles, séparées par une virgule.</p></div>'+
     '<div class="list" id="dmList"></div>'+
     '<div><label>Moment de l’envoi<select id="dmWhen"><option value="validation">À la validation finale</option><option value="signed">À réception du PDF signé</option></select></label><p class="m" id="dmNote"></p></div>'+
     '<label id="dmLangLabel">Version du PDF<select id="dmLang"><option value="fr">Français</option><option value="en">Anglais</option><option value="fr-en">Français et anglais</option></select></label>'+
     '<div class="panel"><label class="line"><span>Activer l’envoi automatique</span><input type="checkbox" id="dmOn"></label><p class="m" id="dmInfo"></p></div>'+
     '<button class="btn p" type="button" id="dmSave">Enregistrer</button><details class="panel"><summary>Aperçu du mail</summary><p id="dmSubject"></p><div class="m" id="dmBody"></div></details><div class="m" id="dmHistory"></div>');
    root.insertBefore(el("Err"),el("Save"));
    const type=el("Type"),address=el("Address"),lang=el("Lang"),when=el("When"),on=el("On"),err=el("Err");
    const currentRule=()=>data.regles.find(x=>x.type===type.value);
    const info=()=>{
      const [id,label,sig,en]=spec.find(x=>x[0]===r.type);
      el("LangLabel").hidden=!en;
      when.options[1].disabled=!sig;when.disabled=!sig||busy;
      const signed=when.value==="signed",links=data.sante.canal==="gmail";
      el("Note").textContent=!sig?(id.startsWith("shift-")?"Dès réception d’un nouveau rapport de shift validé.":"Les brouillons sont exclus."):signed?(id==="wch"?"Dès que toutes les signatures internes sont présentes.":id==="mai-transit"?"Les deux signatures sur la fiche ou le bon signé rattaché au vol sont nécessaires.":"Le bon Jotform signé doit être rattaché au même vol."):"Une signature ajoutée plus tard ne figurera pas sur la copie envoyée.";
      el("Info").textContent="Un mail individuel par destinataire pour les prochains rapports. "+(links?"Lien privé vers le PDF valable 7 jours.":"PDF en pièce jointe ou lien privé pour les fichiers volumineux.");
      el("Subject").textContent="EPS · "+label+" · "+(sig||id==="fo"?"L6114":"Référence")+" · JJ/MM/AAAA";
      el("Body").textContent="Bonjour, rapport "+(signed?"signé":"validé")+" · "+label+" · "+lang.selectedOptions[0].textContent+". "+(links?"Téléchargement disponible pendant 7 jours.":"Vous trouverez le rapport en pièce jointe.");
      const s=r.suivi;
      el("History").textContent=[s.dernier?"Dernier envoi le "+new Date(s.dernier).toLocaleString("fr-FR"):"Aucun envoi enregistré",s.attente?s.attente+" en attente":"",s.signature?s.signature+" en attente de signature":"",s.echecs?s.echecs+" envoi(s) à vérifier":""].filter(Boolean).join(" · ");
    };
    function list(){
      const holder=el("List");holder.replaceChildren();holder.hidden=!r.destinataires.length;
      for(const x of r.destinataires){
        const b=document.createElement("button");b.type="button";b.className="chip";b.setAttribute("aria-label","Retirer "+x);
        b.innerHTML="<span>"+E(x)+"</span><b>×</b>";
        b.onclick=()=>{if(busy)return;r.destinataires=r.destinataires.filter(y=>x!==y);if(!r.destinataires.length)on.checked=false;dirty=true;list();info()};
        holder.append(b);
      }
    }
    function activate(id,status){
      type.replaceChildren();
      for(const [k,title] of spec){
        const a=data.regles.find(x=>x.type===k);
        type.add(new Option(title+(a.actif?" · actif":""),k));
      }
      type.value=id;const t=currentRule();r={...t,destinataires:[...t.destinataires]};
      when.value=r.moment;lang.value=r.langue;on.checked=r.actif;address.value="";err.textContent="";dirty=false;
      const n=data.regles.filter(x=>x.actif).length;
      el("Stat").textContent=(status||"")+n+" / "+spec.length+" envois automatiques actifs"+(data.sante.alerte?" · Vérifier le journal de diffusion":"");
      list();info();
    }
    function add(){
      const a=address.value.trim().toLowerCase().split(/[,;\s]+/).filter(Boolean);
      if(!a.length||a.some(x=>x.length>254||!/^[-a-z0-9._+]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(x))){
        err.textContent="Vérifiez les adresses à ajouter.";address.focus();return false;
      }
      const next=[...new Set([...r.destinataires,...a])];
      if(next.length>25){err.textContent="Limite de 25 destinataires par rapport.";return false}
      r.destinataires=next;address.value="";err.textContent="";dirty=true;list();return true;
    }
    type.onchange=()=>{if(!safe()){type.value=r.type;return}activate(type.value)};
    el("Add").onclick=add;
    address.oninput=()=>{dirty=true};
    address.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();add()}};
    on.onchange=when.onchange=lang.onchange=()=>{dirty=true;info()};
    el("Save").onclick=async()=>{
      if(busy||!current()||address.value.trim()&&!add())return;
      if(on.checked&&!r.destinataires.length){err.textContent="Ajoutez un destinataire avant d’activer l’envoi.";address.focus();return}
      const payload={type:r.type,version:r.version,destinataires:r.destinataires,moment:when.value,langue:lang.value,actif:on.checked};
      busy=true;err.textContent="";el("Save").textContent="Enregistrement…";
      root.querySelectorAll("button,input,select").forEach(x=>x.disabled=true);
      try{
        const updated=await rpc(payload);if(!current())return;
        data=updated;activate(r.type,"Enregistré · ");toast("Diffusion enregistrée");$("#mf").scrollTop=0;
      }catch(e){if(current())err.textContent=e.message}
      finally{busy=false;if(current()){root.querySelectorAll("button,input,select").forEach(x=>x.disabled=false);el("Save").textContent="Enregistrer";info()}}
    };
    activate(spec[0][0]);$("#mf").scrollTop=0;
  },
