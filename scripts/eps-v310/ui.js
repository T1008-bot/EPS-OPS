  const statuses={...SL,h:"Hors service",nj:"Abs. non just.",j:"Abs. justifiée"};
  const canWrite=()=>ready&&!partial&&context===key()&&!VUE&&WR.includes(ME.role);
  const canAssign=()=>ready&&context===key()&&!VUE&&AGW.includes(ME.role);
  const notice=()=>partial?'<div class="m" role="status">Données du shift incomplètes. Actualisez avant toute correction.</div>':"";
  function profile(a){
    const poste=fixed(a),actuel=place(a);
    const prevu=ready&&context===key();
    return `<div class="fch aff312"><small>Affectation</small><b>${prevu?E(poste):"À actualiser"}</b>${prevu&&actuel!==poste?`<small>Ce shift · ${E(actuel)}</small>`:""}</div>`;
  }
  async function change(mat,statut){
    const a=AG.find(x=>x.matricule===mat),stamp=key();
    const reset=()=>{if($("#el"))setEl()};
    if(!canWrite()||!a||!agVis(a)||!Object.hasOwn(statuses,statut)){reset();return}
    if(state(a)===statut)return;
    const original=ST[mat],revision=manual.get(mat)?.maj||null;
    reset();
    const run=async motif=>{
      if(stamp!==key()||!canWrite())return toast("Shift ou session modifié. Actualisez.");
      try{
        const {error}=await sb.rpc("eps_rh310",{op:"statut",p:{jour:day(),matricule:mat,equipe:a.equipe,statut,motif,avant:original?.statut||null,maj:original?.maj||null,revision}});
        if(error)throw error;
        toast(a.nom+" · "+statuses[statut]);
      }catch(err){toast(err.message||"Statut non enregistré")}
      if(stamp===key()){await load();reset()}
    };
    if(["p","nj","h"].includes(statut))return run("");
    ask(statuses[statut]+" — "+a.nom,[{k:"motif",l:"Motif ou justification",r:1}],q=>run(q.motif),reset);
  }
  function teamBtn(e,A){
    if(!options(e)||!A.length)return "";
    return `<button type="button" class="btn" style="flex:none;padding:8px 13px;background:#fff;color:#184c93;font-weight:800" data-a="postes310" data-e="${E(e)}">${canAssign()?"Modifier":"Consulter"}</button>`;
  }
  function openTeam(e){
    const A=(e===AS_TEAM?asPeople():AG).filter(a=>a.equipe===e&&agVis(a)).sort((a,b)=>a.nom.localeCompare(b.nom,"fr"));
    if(!A.length||!options(e))return;
    const write=canAssign(),stamp=key(),initial=A.map(a=>entry(a));
    const opt=(k,l,selected)=>`<option value="${k}" ${k===selected?"selected":""}>${E(l)}</option>`;
    mdOpen(`<div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><div><h2 style="margin:0">Affectations</h2><div class="m">${E(eqNom(e))} · ${A.length} agents</div></div><button type="button" class="btn" id="r310close">Fermer</button></div>
      <div class="m">${!ready?"Affectations enregistrées indisponibles. ": ""}${e==="Chauffeurs"?"Saisissez le poste de chaque chauffeur. Laissez le champ vide pour reprendre l’affectation d’origine.":"Le poste automatique reprend l’organisation de l’équipe. Le dispatching du jour reste prioritaire pour le shift."}</div>
      <input type="search" id="r310search" placeholder="Nom, matricule ou poste" aria-label="Rechercher dans l’équipe">
      <div id="r310rows">${A.map((a,i)=>{
        const selected=initial[i]?.poste||"",def=labels[infer(a)]||fallback(a);
        return `<div style="padding:10px 0;border-bottom:1px solid var(--b)"><b>${E(a.nom)}</b> <span class="m">${E(a.matricule)}</span><div class="m">${E(role(a))}</div>
          ${write&&e==="Chauffeurs"?`<input data-i="${i}" maxlength="80" aria-label="Poste de ${E(a.nom)}" value="${E(selected)}" placeholder="${E(def)}">`:write?`<select style="margin:5px 0 0;width:100%;text-overflow:ellipsis" aria-label="Poste de ${E(a.nom)}" data-i="${i}">${opt("","Auto · "+def,selected)}${opt("libre",labels.libre,selected)}${Object.entries(options(e)).map(([group,ids])=>`<optgroup label="${E(group)}">${ids.map(k=>opt(k,labels[k],selected)).join("")}</optgroup>`).join("")}</select>`:`<b>${E(fixed(a))}</b>`}</div>`;
      }).join("")}</div>
      ${write?'<div style="position:sticky;bottom:0;background:var(--s);padding:10px 0"><div role="status" id="r310msg"></div><button type="button" style="width:100%" disabled class="btn p" id="r310save">Enregistrer les affectations</button></div>':""}`);
    const rows=$("#r310rows"),save=$("#r310save"),close=$("#r310close");
    close.onclick=()=>{if(!write||!edits().length||confirm("Fermer sans enregistrer les affectations ?"))mdClose()};
    $("#r310search").oninput=ev=>Array.from(rows.children).forEach((row,i)=>{
      const a=A[i];row.hidden=!norm([a.nom,a.matricule,fixed(a),role(a),row.querySelector("select")?.selectedOptions[0]?.text,row.querySelector("input")?.value].join(" ")).includes(norm(ev.target.value));
    });
    if(!write)return;
    const fields=[...rows.querySelectorAll("[data-i]")];
    const edits=()=>fields.flatMap(({value},i)=>value===(initial[i]?.poste||"")?[]:[{matricule:A[i].matricule,poste:value.trim()||null,version:initial[i]?.version||0}]);
    rows.oninput=rows.onchange=()=>{
      const n=edits().length;save.disabled=!n;
      save.textContent="Enregistrer les affectations"+(n?" ("+n+")":"");
    };
    save.onclick=async()=>{
      if(!canAssign()||key()!==stamp)return toast("Session modifiée. Actualisez.");
      save.disabled=close.disabled=true;
      fields.forEach(x=>x.disabled=true);
      try{
        const {error}=await sb.rpc("eps_rh310",{op:"affecter",p:{equipe:e,postes:edits()}});
        if(error)throw error;
        if(key()!==stamp)return;
        mdClose();toast("Affectations enregistrées");await draw();
      }catch(err){
        if($("#r310msg"))$("#r310msg").textContent=err.message||"Postes non enregistrés";
        fields.forEach(x=>x.disabled=false);save.disabled=close.disabled=false;
      }
    };
  }