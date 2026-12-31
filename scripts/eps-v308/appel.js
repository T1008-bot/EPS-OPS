/* Appels ordinaires. Chaque action reste liée à la fiche, au créneau et à la version ouverts. */
const AP308=(()=>{
  const period=m=>m==="soir"?"Soir":"Matin";
  const title=m=>"RAPPORT DE PRESENCE - "+period(m);
  function shift(a){
    const start=new Date(a.jour+"T08:00:00Z");
    const end=new Date(start.getTime()+(a.equipe==="Équipe 4"?8:24)*3600000);
    const label=d=>d.toISOString().slice(0,10).split("-").reverse().join("-")+" "+d.toISOString().slice(11,13)+"h00";
    return label(start)+" à "+label(end);
  }
  const file=a=>"Rapport de Présence - Shift de "+shift(a)+" - "+period(a.moment)+" - "+apLab(a.equipe)+".pdf";
  const person=a=>[a.nom,a.matricule].filter(Boolean).join(" · ");
  function matches(people,value){
    const q=N(value).trim().replace(/\s+/g," ");
    if(!q)return [];
    const score=a=>{
      const n=N(a.nom),id=N(a.matricule);
      if(q===id||q===n)return 0;
      if(id.startsWith(q)||n.startsWith(q))return 1;
      if(n.split(/[\s’'-]/).some(w=>w.startsWith(q)))return 2;
      if(a.badge&&N(a.badge).startsWith(q))return 3;
      return n.includes(q)||id.includes(q)?4:5;
    };
    return people.filter(a=>score(a)<5).sort((a,b)=>score(a)-score(b));
  }
  // Aucune requête d’annuaire supplémentaire. Les résultats restent limités à la liste autorisée.
  function suggest(input,people,select,filter){
    const box=document.createElement("div");
    box.id=input.id+"-choix";box.hidden=true;box.className="apChoix";
    box.style.cssText="max-height:190px;overflow:auto;overscroll-behavior:contain;border-radius:10px;background:var(--s);box-shadow:0 0 0 1px var(--b)";
    input.after(box);input.autocomplete="off";input.setAttribute("aria-controls",box.id);
    input.setAttribute("aria-expanded","false");
    const close=()=>{box.hidden=true;input.setAttribute("aria-expanded","false")};
    const show=()=>{
      const q=input.value.trim(),rows=matches(people,q);
      if(filter)filter(q?rows:people);
      if(!q)return close();
      box.replaceChildren();
      for(const a of rows.slice(0,6)){
        const b=document.createElement("button");
        b.type="button";b.className="btn";b.textContent=person(a);
        b.style.cssText="display:block;text-align:left;width:100%;white-space:normal;min-height:44px;padding:8px 10px;border:0;border-radius:0;border-bottom:1px solid var(--b)";
        b.onclick=()=>{close();select(a);input.blur()};
        box.append(b);
      }
      if(!rows.length)box.innerHTML='<div class="m" style="padding:10px">Aucune correspondance</div>';
      box.hidden=false;input.setAttribute("aria-expanded","true");
    };
    input.addEventListener("input",show);
    input.onkeydown=e=>{
      if(e.key==="Escape"&&!box.hidden){e.preventDefault();e.stopPropagation();close()}
      if(e.key==="Enter"&&!e.isComposing){e.preventDefault();if(!box.hidden)box.querySelector("button")?.click()}
      if(e.key==="ArrowDown"&&!box.hidden){e.preventDefault();box.querySelector("button")?.focus()}
    };
    box.onkeydown=e=>{
      if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close();input.focus()}
      if(e.key==="ArrowDown"||e.key==="ArrowUp"){
        e.preventDefault();
        (e.key==="ArrowDown"?e.target.nextElementSibling:e.target.previousElementSibling||input)?.focus();
      }
    };
    let touching=false;
    box.onpointerdown=()=>touching=true;
    box.onpointerup=box.onpointercancel=()=>touching=false;
    const leave=()=>setTimeout(()=>{if(!touching&&document.activeElement!==input&&!box.contains(document.activeElement))close()},140);
    input.addEventListener("blur",leave);box.addEventListener("focusout",leave);
    return close;
  }
  function search(input,people,container,selector,getId){
    const filter=rows=>{
      const ids=new Set(rows.map(x=>String(x.matricule)));
      for(const r of container.querySelectorAll(selector))r.style.display=ids.has(getId(r))?"":"none";
    };
    input.type="search";input.setAttribute("aria-label","Chercher un nom ou un matricule");
    const clear=document.createElement("button");
    clear.type="button";clear.className="btn";clear.textContent="Tout afficher";clear.style.display="none";
    input.after(clear);
    const close=suggest(input,people,a=>{
      input.value=person(a);filter([a]);clear.style.display="";
    },r=>{filter(r);clear.style.display=input.value?"":"none"});
    clear.onclick=()=>{input.value="";close();filter(people);clear.style.display="none"};
    input.onfocus=()=>input.select();
  }
  function setup(f,L){
    const agent=f.querySelector("#apq");
    search(agent,L,$("#apl"),".apr",r=>r.id.slice(4));
    // Les champs de justification sont recréés lors de chaque changement de statut.
    const box=$("#apl");
    box.addEventListener("focusin",e=>{
      const input=e.target;
      if(input.dataset.apf!=="jp"||input.hasAttribute("aria-controls"))return;
      input.id="apJustif"+input.dataset.apm;
      const personnes=AG.filter(a=>enc(a)||/chef|superviseur|responsable/i.test(a.fonction||""));
      if(ME.nom&&!personnes.some(a=>a.nom===ME.nom))personnes.unshift(ME);
      suggest(input,personnes,a=>{
        input.value=person(a);
        APX.s[input.dataset.apm].jp=input.value;
        input.dispatchEvent(new Event("change",{bubbles:true}));
      });
    });
  }
  const rh=()=>["responsable_rh","assistante_rh"].includes(ME.role);
  async function loadRH(){
    const user=UID, jour=apJour();
    const {data,error}=await sb.from("appels")
      .select("id,jour,equipe,service,fait_nom,fait_le,fait_par,lignes,renforts,presents,effectif,superviseurs,chefs,soir_fait_nom,soir_fait_par,soir_fait_le,soir_lignes,soir_renforts,soir_presents")
      .eq("jour",jour).in("equipe",apTeams());
    if(error || UID!==user || jour!==apJour() || !rh())throw Error("Appels indisponibles");
    APL=data||[];
  }
  async function request(a,action,image=null){
    const {data,error}=await sb.rpc("eps_visa_appel308",{
      p_id:a.id,p_moment:a.moment==="soir"?"soir":"matin",p_le:a.fait_le,p_action:action,p_image:image
    });
    if(error||!data)throw Error(error?.code==="P0001"?error.message:"Connexion indisponible. Réessayez.");
    return data;
  }
  function tel(raw){
    const n=String(raw||"").replace(/[\s().-]/g,"");
    const local=n.match(/^(?:(?:\+|00)?222)?([234]\d{7})$/);
    if(local)return "+222"+local[1];
    if(/^(?:\+|00)(?!222)[1-9]\d{7,14}$/.test(n))return n.replace(/^00/,"+");
    return "";
  }
  function contact(l){
    const numbers=[...new Set((l.numeros||[]).map(tel).filter(Boolean))];
    const label=E(l.n||"Agent")+" <span class='m'>· "+E(String(l.m))+"</span>";
    return `<div data-agent="${E(String(l.m))}" style="border-top:1px solid var(--b);padding-top:10px">
      <b>${numbers.length?`<a href="tel:${numbers[0]}" style="color:inherit;text-decoration:underline;text-underline-offset:3px">${label}</a>`:label}</b>
      ${l.verifier?'<div class="m">Coordonnées à vérifier</div>':""}
      ${numbers.map(n=>`<div class="row" style="margin-top:7px;gap:6px">
        <a class="btn" href="tel:${n}" style="padding:9px 10px;color:var(--apLink,#1955a3)" aria-label="Appeler ${E(l.n)} au ${n}">☎  ${n.startsWith("+222")?n.slice(4).match(/../g).join(" "):n}</a>
        <a class="btn" href="https://wa.me/${n.slice(1)}" target="_blank" rel="noopener noreferrer" style="padding:9px 10px;color:var(--apWA,#09774c)" aria-label="WhatsApp · ${E(l.n)}">WhatsApp</a>
      </div>`).join("")||'<div class="m">Aucun numéro utilisable dans l’annuaire.</div>'}
    </div>`;
  }
  function block(a){
    const count=(a.lignes||[]).filter(l=>l.s==="nj").length;
    return `<style>[data-theme=nuit] #ap308{--apLink:#a4c8ff;--apWA:#65e6ad}</style><section id="ap308" style="min-width:0;display:grid;gap:10px">
      <button type="button" class="btn" id="apSuivi" aria-expanded="false" aria-controls="apContacts" style="display:flex;justify-content:space-between;color:var(--apLink,#1955a3);border-color:var(--apLink,#1955a3)">
        <span>Suivre les absences <span class="bd ${count?"bad":"ok"}">${count}</span></span><span aria-hidden="true">⌄</span>
      </button>
      <div id="apContacts" hidden aria-live="polite"></div>
      <div id="apVisa" aria-live="polite" style="min-width:0"><span class="m">Vérification de la signature…</span></div>
    </section>`;
  }
  async function png(pad){
    const src=pad.used()&&pad.png();
    if(!src)throw Error("Signez ou ajoutez une photo de votre signature.");
    const img=new Image(); img.src=src; await img.decode();
    const cv=document.createElement("canvas");cv.width=720;cv.height=200;
    const ctx=cv.getContext("2d"),r=Math.min(712/img.width,192/img.height);
    ctx.drawImage(img,(720-img.width*r)/2,(200-img.height*r)/2,img.width*r,img.height*r);
    const d=ctx.getImageData(0,0,720,200).data;
    let lo=720,hi=0;
    for(let i=0;i<d.length;i+=4)if(d[i+3]>48&&d[i]+d[i+1]+d[i+2]<620){
      const x=i/4%720;lo=Math.min(lo,x);hi=Math.max(hi,x);
    }
    if(hi-lo<65)throw Error("Signature trop courte ou illisible. Recommencez le tracé.");
    const out=cv.toDataURL("image/png");
    if(out.length>300000)throw Error("Image trop lourde. Recadrez la photo autour de la signature.");
    return out;
  }
  function bind(a){
    const f=$("#mf"), root=f.querySelector("#ap308");
    f.scrollTop=0;
    const key=a.id+":"+(a.moment||"matin");
    APID[key]=a;
    f.querySelectorAll('[data-a="appdf"],[data-a="apshare"]').forEach(b=>b.dataset.i=key);
    const btn=root.querySelector("#apSuivi"), list=root.querySelector("#apContacts"), visa=root.querySelector("#apVisa");
    btn.onclick=async()=>{
      list.hidden=!list.hidden;
      btn.setAttribute("aria-expanded",String(!list.hidden));
      btn.lastElementChild.textContent=list.hidden?"⌄":"⌃";
      if(list.hidden){list.replaceChildren();return}
      btn.disabled=true;list.textContent="Chargement des contacts…";
      try{
        const lines=await request(a,"suivi");
        list.innerHTML=lines.length?`<div style="display:grid;gap:12px"><div class="m">Absences non justifiées de cet appel</div><input id="apSuiviRecherche" placeholder="Nom ou matricule…" hidden>${lines.map(contact).join("")}</div>`:"Aucune absence non justifiée sur cet appel.";
        if(lines.length>1){
          const input=list.querySelector("#apSuiviRecherche");
          input.hidden=false;
          search(input,lines.map(l=>({nom:l.n,matricule:l.m})),list,"[data-agent]",r=>r.dataset.agent);
        }
      }catch(err){list.textContent=err.message}
      finally{btn.disabled=false}
    };
    const display=info=>{
      const name=E(info.nom||a.fait_nom)+(info.matricule?" · "+E(info.matricule):"");
      if(info.signe_le){
        visa.innerHTML=`<span class="bd ok">✓ Rapport signé</span> <span class="m">${name}</span>`;
        return;
      }
      if(!info.peut_signer||VUE||!APW.includes(ME.role)||a.fait_par!==UID){
        visa.innerHTML=`<span class="m">Rapport non signé · ${name}</span>`;return;
      }
      visa.innerHTML='<button type="button" class="btn" style="width:100%">Signer le rapport</button>';
      visa.firstElementChild.onclick=()=>{
        visa.innerHTML=`<div class="card" style="margin:0;padding:12px;display:grid;gap:8px;min-width:0">
          <label for="apAuteur">Rapport fait par</label>
          <input id="apAuteur" type="search" placeholder="Votre nom ou matricule…" value="${name}">
          <small class="m">Seul l’auteur de cet appel peut signer.</small>
          <label>Votre signature au doigt ou au stylet</label>
          <canvas aria-label="Votre signature" style="border:1px dashed #1955a3;border-radius:10px;width:100%;height:140px;min-width:0;background:#fff"></canvas>
          <div class="row"><button type="button" class="btn" data-clear>Effacer</button><button type="button" class="btn" data-cancel>Annuler</button></div>
          <div class="m" role="alert"></div>
          <button type="button" class="btn p" data-save>Signer et enregistrer</button>
        </div>`;
        const pad=sigPad(visa.querySelector("canvas")),save=visa.querySelector("[data-save]"),err=visa.querySelector("[role=alert]");
        const auteur=visa.querySelector("#apAuteur"),user={nom:info.nom||a.fait_nom,matricule:info.matricule};
        auteur.onfocus=()=>auteur.select();
        suggest(auteur,[user],()=>{auteur.value=person(user);err.textContent=""});
        const cv=visa.querySelector("canvas");
        cv.addEventListener("pointerdown",()=>err.textContent="");
        visa.addEventListener("change",()=>err.textContent="",{once:true});
        visa.querySelector("[data-clear]").onclick=()=>{pad.clear();visa.querySelector(".sgxp")?.replaceChildren();err.textContent=""};
        visa.querySelector("[data-cancel]").onclick=()=>display(info);
        save.onclick=async()=>{
          const panel=save.parentElement;
          if(panel.inert)return;
          if(auteur.value!==person(user)){
            err.textContent="Sélectionnez votre nom et matricule dans la suggestion.";
            auteur.focus();return;
          }
          panel.inert=true;save.disabled=true;err.textContent="Enregistrement…";
          try{
            if(panel.querySelector(".sgxp input"))throw Error("Confirmez la photo ou effacez-la avant de signer.");
            const result=await request(a,"signer",await png(pad));
            display(result);
            if(root.isConnected)toast("Signature enregistrée dans le PDF");
          }catch(e){err.textContent=e.message}
          finally{panel.inert=false;save.disabled=false}
        };
        visa.scrollIntoView({block:"nearest"});
      };
    };
    async function refresh(){
      try{display(await request(a,"info"))}
      catch(e){
        visa.innerHTML=`<div class="m">Signature indisponible. ${E(e.message)}</div><button type="button" class="btn">Réessayer</button>`;
        visa.lastElementChild.onclick=refresh;
      }
    }
    refresh();
  }
  async function pdf(a,roster){
    const visa=await request(a,"pdf");
    const data=visa.rapport;
    const rapport=data?{...data.appel,effectif:data.effectif,chefs:data.chefs,superviseurs:data.superviseurs}:{...a,position_relevee:visa.position_relevee};
    return apPdfRendu({...rapport,visa308:visa},data?.roster||roster,LG_EPS);
  }
  function history(a,back){
    if(!a?.soir_fait_le)return;
    const base=a.base308||a;
    const target=a.moment==="soir"?"matin":"soir";
    const other=apSlot308(base,target);
    if(!other)return;
    const button=document.createElement("button");
    button.type="button";button.className="btn";
    button.textContent="Voir le rapport du "+target;
    button.onclick=()=>apVoir(a.equipe,target,{...other,base308:base},back);
    $("#ap308").append(button);
  }
  return {rh,loadRH,block,bind,pdf,title,file,setup,shift,history};
})();

