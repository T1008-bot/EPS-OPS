// Annuaire et fiches d'équipe. Aucune écriture automatique dans les dossiers RH.
const RH310 = (() => {
  const day = () => ymd(shiftStart());
  const key = () => [UID,ME?.id,ME?.role,ME?.matricule,day()].join("/");
  const norm = s => N(s).replace(/[^a-z0-9]+/g," ").trim();
  const labels = {
    bloc:"Bloc technique",ccr:"CCR",centrale:"Centrale",pompier:"Pompier",meteo:"Station météo",
    terminal:"Terminal", exterieur:"Mosquée, devanture et parking", fret:"Fret",
    tri:"Tri bagages",pmr:"Wheelchairs (PMR)",mixte:"Tri bagages et wheelchairs",
    tapis:"Tapis bagages arrivée",litiges:"Litiges bagages",rampe:"Rampe et chargement",
    admin:"Bâtiment administratif", gendarmerie:"Compagnie de la Gendarmerie nationale",
    police:"Commissariat de la Police nationale", sante:"Point de santé de l’aéroport",
    cafm:"CAFM",collecte:"Collecte",pavillon:"Pavillon présidentiel",gse:"GSE",
    desinfection:"Désinfection",vitrerie:"Vitrerie et façades",libre:"À affecter"
  };
  function options(e) {
    if(e==="Chauffeurs")return {};
    if(e==="ASECNA Nettoyage")return {"ASECNA":["bloc","ccr","centrale","pompier","meteo"]};
    if(/^Manutention (?:[1-3]|\(rotatif\))$/.test(e)) return {"Manutention bagages":["tri","pmr","mixte","tapis","litiges","rampe","fret"]};
    if(/^Équipe [1-3]$/.test(e))return {"Nettoyage · 24 h":["terminal","exterieur","fret"]};
    if(e==="Équipe 4")return {"Bâtiment administratif et annexes":["admin","gendarmerie","police","sante"],"Autres postes · 8 h – 16 h":["cafm","collecte","pavillon","gse","desinfection","vitrerie"]};
    return null;
  }
  function infer(a) {
    const z=norm(a.zone), s=norm(a.service), e=a.equipe;
    if(!options(e)||e==="Chauffeurs"||e==="ASECNA Nettoyage")return "";
    if(/^Manut/.test(e)) {
      if(/fret/.test(z+" "+norm(a.fonction))) return "fret";
      if(/wheelchair|pmr/.test(z))return /tri/.test(z)?"mixte":"pmr";
      if(/tri bagage/.test(z))return "tri";
      if(/tapis/.test(z))return "tapis";
      if(/litige/.test(z))return "litiges";
      if(/rampe|chargement/.test(z))return "rampe";
      return "";
    }
    if(e!=="Équipe 4"){
      if(/mosquee|devanture|parking/.test(z))return "exterieur";
      if(/fret/.test(z))return "fret";
      return (!z||z==="terminal")&&s==="terminal"?"terminal":"";
    }
    if(/gendarmerie/.test(z))return "gendarmerie";
    if(/police/.test(z))return "police";
    if(/infirmerie|sante/.test(z))return "sante";
    if(!z&&/batiment administratif/.test(s))return "admin";
    for(const id of ["desinfection","cafm","gse","pavillon","collecte","vitrerie"])
      if((z+" "+s).includes(id))return id;
    return "";
  }
  const fallback=a=>["Chauffeurs","ASECNA Nettoyage"].includes(a.equipe)||/^encadrement/i.test(a.service||"")||!options(a.equipe)?a.zone||a.service||"À affecter":labels.libre;
  let context="",loadedAt=0,seq=0,ready=false,partial=false;
  let posts=new Map(),manual=new Map(),calls=new Map(),locations=new Map(),supervision=null;
  const entry=a=>context===key()&&posts.get(a.matricule)?.equipe===a.equipe?posts.get(a.matricule):null;
  const code=a=>entry(a)?.poste||infer(a);
  const fixed=a=>a.equipe==="Chauffeurs"?(entry(a)?.poste||fallback(a)):labels[code(a)]||fallback(a);
  const place=a=>context===key()&&state(a)==="p"&&locations.get(a.matricule)||fixed(a);
  const directoryRole=a=>role(a,true);
  function role(a,base=false){
    const job=base?infer(a):code(a);
    const f=(a.fonction||"").trim(),s=norm([a.service,a.equipe,f].join(" "));
    if(/chef|superviseur|responsable|directeur/i.test(f))return f;
    if(job==="desinfection"||((base||!entry(a))&&/desinfection/.test(s)))return "Agent de désinfection";
    if(job==="cafm")return "Agent CAFM";
    if(/\bmaintenance\b/.test(s))return "Agent de maintenance";
    if(f&&!/^agent( de nettoyage| de manutention)?$/i.test(f))return f;
    if(/manutention/.test(s))return "Agent de manutention";
    if(/chauffeur/.test(s))return "Chauffeur";
    if(/^Équipe [1-4]$/.test(a.equipe)||/nettoyage/.test(s))return "Agent de nettoyage";
    return f||"Agent";
  }
  function missing(a){
    const n=NNIR.includes(ME.role),i=n&&NNI[a.matricule];
    return [!a.date_embauche&&"date d’embauche",!a.tel?"téléphone":a.tel_a_verifier&&"téléphone à vérifier",
      n&&(!i?.nni?"NNI":i.a_confirmer&&"NNI à confirmer"),
      !a.badge&&!a.zone&&!/^Chauff/.test(a.equipe||"")&&(!a.site||a.site==="asecna")&&"badge"].filter(Boolean);
  }
  function state(a){
    const m=a.matricule,live=context===key(),r=ST[m],c=live&&calls.get(m),v=live&&manual.get(m);
    // Les décisions RH et les absences synchronisées par sync_presences restent prioritaires.
    if(r&&r.statut!=="p")return r.statut;
    if(v?.statut&&(!r?.maj||Date.parse(v.maj)>=Date.parse(r.maj)))return v.statut;
    if(!r&&c&&c!=="p"&&c!=="renfort")return c;
    if(c==="renfort")return "p";
    if(supN(a)&&live&&supervision)return supervision.has(m)?"p":"h";
    if((a.equipe==="Équipe 4"||a.equipe==="Chauffeurs"||a.equipe===AS_TEAM)&&!onDuty(a))return "h";
    if(r||c||live&&locations.has(m))return "p";
    return onDuty(a)?"p":"h";
  }
  const absent=a=>!["p","h"].includes(state(a));
  function person(v){
    const match=norm(typeof v==="object"?v?.m||v?.matricule||v?.nom||v?.n:v);
    if(!match)return;
    const found=AG.filter(a=>a.matricule===match||norm(a.nom)===match||norm(a.matricule+" "+a.nom)===match);
    return found.length===1?found[0]:null;
  }
  function useCalls(rows){
    const sup=new Set(), extra=new Set();
    for(const r of rows){
      const soir=r.soir_fait_le&&(!r.fait_le||Date.parse(r.soir_fait_le)>=Date.parse(r.fait_le));
      if(!soir&&!r.fait_le)continue;
      const lines=soir?r.soir_lignes:r.lignes;
      if(Array.isArray(lines))for(const l of lines){
        if(l?.m&&["p","r","nj","j","mp","c"].includes(l.s))calls.set(String(l.m),l.s==="r"?"p":l.s);
      }
      const renforts=soir?r.soir_renforts:r.renforts;
      for(const v of Array.isArray(renforts)?renforts:[]){
        if(v?.conf===false)continue;const m=person(v)?.matricule;if(m)extra.add(m);
      }
      if(r.equipe==="Équipe "+garde(shiftStart())&&Array.isArray(r.superviseurs))for(const v of r.superviseurs){
        const a=person(v);if(a&&supN(a))sup.add(a.matricule);
      }
    }
    for(const m of extra)if(!calls.has(m))calls.set(m,"renfort");
    supervision=sup.size?sup:null;
  }
  function useDispatch(rows,direct){
    for(const r of rows){
      const answers=Object.values(r.brut?.answers||{}).filter(Boolean);
      const get=re=>answers.find(x=>re.test(norm(x.text)))?.answer;
      const d=get(/debut du shift/);
      if(!d||[d.year,String(d.month).padStart(2,"0"),String(d.day).padStart(2,"0")].join("-")!==day())continue;
      const g=gnum(get(/groupe en service/));if(g!==String(garde(shiftStart())))continue;
      const matches=new Map();
      for(const field of answers){
        let v=field.answer;
        if(typeof v==="string"){try{v=JSON.parse(v)}catch{continue}}
        const t=norm(field.text),zone=/mosquee|devanture|parking/.test(t)?labels.exterieur:/fret/.test(t)?labels.fret:/arrivee|depart|piste|terminal/.test(t)?labels.terminal:null;
        if(!zone||!Array.isArray(v))continue;
        for(const cells of v.filter(Array.isArray)){
          const a=person(cells.filter(Boolean).join(" "));
          if(!a||a.equipe!=="Équipe "+g)continue;
          const m=a.matricule;
          matches.set(m,matches.has(m)&&matches.get(m)!==zone?null:zone);
        }
      }
      matches.forEach((z,m)=>{if(z)locations.set(m,z)});
      break;
    }
    const byAgent=new Map();
    for(const d of direct){
      const z=/^EXT_(MOS|PRK)/.test(d.poste_code)?labels.exterieur:d.poste_code==="FRET"?labels.fret:/^(ARR_|DEP_|PIS|TER)/.test(d.poste_code)?labels.terminal:"";
      if(z){const zones=byAgent.get(d.matricule)||new Set();zones.add(z);byAgent.set(d.matricule,zones)}
    }
    byAgent.forEach((zones,m)=>locations.set(m,[...zones].join(" · ")));
  }
  async function load(){
    const stamp=key(), n=++seq, jour=day(), t=shiftStart().getTime();
    const [db,s,c,d,j]=await Promise.allSettled([
      sb.rpc("eps_rh310",{op:"lire",p:{jour}}),
      sb.from("statuts_jour").select("matricule,statut,justification,maj").eq("jour",jour),
      sb.from("appels").select("equipe,fait_le,soir_fait_le,lignes,soir_lignes,renforts,soir_renforts,superviseurs").eq("jour",jour),
      sb.from("dispatch").select("matricule,poste_code").eq("jour_shift",jour),
      sb.from("rapports_staff").select("recu_le,brut").eq("categorie","dispatching").gte("recu_le",new Date(t-7200000).toISOString()).lt("recu_le",new Date(t+86400000).toISOString()).order("recu_le",{ascending:false})
    ]);
    if(stamp!==key()||n!==seq)return;
    const rows=x=>Array.isArray(x.value?.data)?x.value.data:[];
    const index=ls=>new Map((ls||[]).map(x=>[x.matricule,x]));
    const data=db.value?.data;
    ready=Array.isArray(data?.postes)&&Array.isArray(data?.service)&&Array.isArray(s.value?.data);
    partial=!ready||[c,d,j].some(x=>!Array.isArray(x.value?.data));
    context=stamp;loadedAt=Date.now();posts=index(data?.postes);manual=index(data?.service);
    if(Array.isArray(s.value?.data))ST=Object.fromEntries(index(rows(s)));
    calls=new Map();locations=new Map();useCalls(rows(c));useDispatch(rows(j),rows(d));
  }
  // Les propositions de postes ne modifient ni le dispatching saisi, ni les jours passés.
  async function suggestions(jour,byCode){
    if(jour!==day()||!AG.length)return;
    await load();
    if(!ready||jour!==day())return;
    const equipe="Équipe "+garde(shiftStart());
    for(const [poste,cle] of [["FRET","fret"],["EXT_MOS","exterieur"]]){
      if(!Object.hasOwn(byCode,poste))continue;
      const agents=AG.filter(a=>a.equipe===equipe&&agVis(a));
      const vus=new Set(agents.map(a=>a.matricule));
      const unknown=byCode[poste].filter(a=>!vus.has(a.matricule));
      byCode[poste]=unknown.concat(agents.filter(a=>code(a)===cle).map(a=>({
        matricule:a.matricule,nom:a.nom,statut:state(a),absent:state(a)!=="p"
      }))).sort((x,y)=>x.nom.localeCompare(y.nom,"fr"));
    }
  }
  const fresh=()=>ready&&context===key()&&Date.now()-loadedAt<30000;
  // UI310
  return {load,suggestions,state,absent,role,missing,place,fixed,directoryRole,canWrite,notice,profile,fresh,teamBtn,openTeam,change};
})();
