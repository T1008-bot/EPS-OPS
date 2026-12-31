// Fiche de rotation. Les données opérationnelles gardent leurs identifiants d'origine.
let lecture323=0;
const ids323=vols=>[...new Set(vols.flatMap(v=>[v.id,...(v.alias323||[])]))];
function cargoUrl323(vols){
 const v=vols[0], date=ymd(v.heure_prevue), compagnie=vCpx(v);
 const fields={volN:[...new Set(vols.map(x=>vAlias(x.numero)))].join(" / "),
  "date[day]":date.slice(8,10),"date[month]":date.slice(5,7),"date[year]":date.slice(0,4),
  "natureDu[0]":vols.length>1?"Transit A/D":v.sens==="A"?"Arrivée":"Départ",
  compagnie:["DHL","Swiftair"].includes(compagnie)?compagnie:"",
  typeDavion:vols.find(x=>x.type_appareil)?.type_appareil,
  immatriculation:vols.find(x=>x.immat)?.immat};
 const u=new URL("https://form.jotform.com/EPS_RO/ops-cargo");
 for(const [k,val] of Object.entries(fields))if(val)u.searchParams.set(k,val);
 return u.href;
}
function messages323(v,jambes,mg,AL0,mouvements){
 const ML=msgOf(v,mg,jambes).sort((x,y)=>Date.parse(x.recu_le)-Date.parse(y.recu_le));
 ML.forEach(m=>MSGS[m.id]=m);
 /*MESSAGES*/
 const rend=ficheMouvement276(mcard,v,mouvements);
 if(jambes.length===2&&v.sens==="D"&&!ML.some(m=>m.type==="CPM"))return "";
 return rend?`<div class="r323msg">${jambes.length>1&&v.sens==="D"?'<b>CPM · '+E(v.numero)+'</b>':""}${rend}</div>`:"";
}
function vue323(jambes,alloc,erreur){
 const debut=jambes[0], fin=jambes[1], route=[debut.sens==="A"?ap(debut.provenance_destination):null,"NKC",fin?ap(fin.provenance_destination):debut.sens==="D"?ap(debut.provenance_destination):null].filter(Boolean);
 const titre=[...new Set(jambes.map(x=>x.numero))].join(" / ");
 const avion=[vCpx(debut)||vCie(debut),jambes.find(x=>x.type_appareil)?.type_appareil,jambes.find(x=>x.immat)?.immat].filter(Boolean);
 const lignes=jambes.map(v=>{
  const a=volAllocation(v,alloc),A=v.sens==="A",st=volSt(v,a),h=volHoraire(v,a);
  const p=volHeureConnue(a?.heure_prevue)||volHeureConnue(v.heure_prevue),est=volHeureConnue(v.heure_estimee)||volHeureConnue(a?.heure_estimee);
  const detail=[(p&&p!==h?.[1]&&(v.source!=="fr24"||a?.heure_prevue))?(A?"STA ":"STD ")+p:"",
   est&&est!==h?.[1]&&st[2]!==5?(A?"ETA ":"ETD ")+est:"",v.verif_le?"Vérifié à "+hm(v.verif_le):""].filter(Boolean).join(" · ");
  return `<div class="r323line" data-suivi318="${E(v.id)}">
    <div><small>${A?"Arrivée":"Départ"}${ymd(v.heure_prevue)!==ymd(debut.heure_prevue)?" · "+dmy(v.heure_prevue):""}</small><b>${E(v.numero)}</b></div>
    <div><small>${E(h?.[0]||"Horaire")}</small><b>${E(h?.[1]||"—")}</b></div>
    <div class="r323status"><span class="bd ${st[1]}">${E(st[0].replace(/^Atterri \d\d:\d\d/,"Atterri").replace(/^Parti \d\d:\d\d/,"Parti").replace(/^Live · ETA .*/,"En vol"))}</span></div>
    ${detail?`<div class="m r323sub">${E(detail)}</div>`:""}</div>`;
 }).join("");
 const aa=jambes.map(v=>volAllocation(v,alloc));
 const positions=[["Poste","poste"],["Passerelle","pbb"],["Tapis","tapis"],["Porte","porte"],["Comptoirs","comptoirs"]].map(([label,k])=>{
   const vals=aa.map((a,i)=>((k==="tapis"&&jambes[i].sens!=="A")||(["porte","comptoirs"].includes(k)&&jambes[i].sens!=="D"))?null:a?.[k]);
   if(!vals.some(Boolean))return "";
   let val=vals.find(Boolean);
   if(fin&&["poste","pbb"].includes(k)&&vals[0]!==vals[1])val=vals.map(x=>x||"—").join(" → ");
   return `<span>${label} <b>${E(val)}</b></span>`;
 }).join("");
 const outils=jambes.map((v,i)=>{
   const bloc=document.createElement("template");
   bloc.innerHTML=suivi318(v,aa[i]);
   const actions=bloc.content.querySelector('.card .row')?.outerHTML||"";
   const aff=document.createElement("template");
   aff.innerHTML=faCarte317(v,aa[i],erreur);
   const card=aff.content.firstElementChild;
   card.querySelector(":scope > b")?.remove();
   card.className="r323detail";
   const titres=`<strong>${E(v.numero)} · ${v.sens==="A"?"Arrivée":"Départ"}</strong>`;
   return `<div class="r323tools">${titres}${actions}${card.outerHTML}</div>`;
 }).join("");
 return `<section class="r323head">
 <div class="row"><span class="r323tag">${fin?"Rotation":debut.sens==="A"?"Arrivée":"Départ"} · ${dmy(debut.heure_prevue)}</span><span class="m">${E(route.join(" → "))}</span></div>
 <h2>${E(titre)}</h2><div class="m">${E(avion.join(" · "))}</div>
 <div class="r323times">${lignes}</div>
 ${erreur?'<div class="al">Affectations indisponibles. Réessayez.</div>':positions?`<div class="r323pos">${positions}</div>`:'<div class="m r323pos">Aucune affectation importée.</div>'}
 <details class="r323more"><summary>${VR.includes(ME.role)?"Actualiser ou corriger les horaires":"Détail des affectations"}</summary>${outils}</details></section>`;
}
async function rapports323(jambes,all,tk,erreur){
 const v=jambes[0],A=v.sens==="A",d=new Date(v.heure_prevue), cargo=jambes.some(vCargo)||tk.length>0;
 const CL={wheelchairs:"Wheelchairs",flight_ops:"Rapport de vol",cargo:"Cargo",cabin:"Nettoyage cabine",pmr_shift:"PMR Shift"};
 /*LIENS*/
 const rel=jambes.length===2?' data-j="'+E(jambes[1].id)+'"':"";
 const btn=(act,txt)=>`<button type="button" class="btn ${act==="foopen"?"p":""}" data-a="${act}" data-i="${E(v.id)}"${rel}>${txt}</button>`;
 const joindre=(url,label,css="")=>`<a class="btn ${css}" href="${E(url)}" target="_blank" rel="noopener">${E(label)}</a>`;
 const lien=r=>/^https:\/\//i.test(r.pdf_url||"")?r.pdf_url:null;
 const recu=all.find(r=>r.categorie==="cargo"&&lien(r));
 const outil=cargo?joindre(recu?lien(recu):cargoUrl323(jambes),recu?"Cargo · PDF":"Rapport Cargo","r323cargo"):"";
 const cabines=CAB.writable()?{}:await CAB.byVol(ids323(jambes));
 const ficheCab=ids323(jambes).find(id=>cabines?.[id]?.statut==="fait");
 const autres=`${btn("wchopen","Wheelchairs")}/*CABINE*/`;
 const statut=t=>({a_faire:"À faire",en_cours:"En cours",fait:"Fait"})[t.statut]||t.statut;
 const taches=tk.map(t=>`<button type="button" data-a="tfiche" data-i="${E(t.id)}" class="btn">${E(t.titre)} · ${E(statut(t))}</button>`).join("");
 return `<section class="r323rap"><h3>${jambes.length>1?"Rapports de la rotation":"Rapports du vol"}</h3>
 <div class="r323buttons">${btn("foopen","Rapport de vol")}${outil}${cargo?"":autres}</div>
 ${taches?`<details><summary>Tâche Cargo · ${new Set(tk.map(statut)).size===1?E(statut(tk[0])):"Suivi"}</summary><div class="r323buttons">${taches}</div></details>`:""}
 <details><summary>Autres formulaires</summary><div class="r323buttons">${cargo?autres:""}${joindre(uo,"Ancien formulaire Flight Ops")}${joindre(uw,"Ancien formulaire Wheelchairs")}</div></details>
 <details class="r323pdf"><summary>Rapports reçus · ${all.length}</summary>
 ${all.map(r=>`<div class="row"><span>${E(CL[r.categorie]||r.categorie)} · ${dmy(r.jour_vol)}</span>${lien(r)?joindre(lien(r),"Ouvrir le PDF"):'<span class="m">PDF indisponible</span>'}</div>`).join("")||'<div class="m">Aucun rapport reçu.</div>'}</details>
 ${erreur?'<div class="al">Lecture partielle des rapports. Vérifiez avant de soumettre.</div>':""}</section>`;
}

// Ne réunir un planning et un relevé que s'il existe un unique partenaire plausible.
function volsUniques323(rows){
 const plan=rows.filter(v=>v.source==="prevision"),reel=rows.filter(v=>v.source==="fr24"&&volMesure(v));
 const compat=(v,w)=>v.sens===w.sens&&v.statut!=="annule"&&w.statut!=="annule"&&
  (!v.immat||!w.immat||nvol(v.immat)===nvol(w.immat))&&
  (!v.provenance_destination||!w.provenance_destination||ap(v.provenance_destination)===ap(w.provenance_destination))&&
  faCode317(v.numero)===faCode317(w.numero)&&Math.abs(Date.parse(v.heure_prevue)-Date.parse(w.heure_prevue))<=6*H;
 const cache=new Set(), map=new Map();
 for(const p of plan){
  const c=reel.filter(r=>compat(p,r));
  if(c.length!==1||plan.filter(o=>compat(o,c[0])).length!==1)continue;
  const r=c[0];
  // Le planning est la référence des tâches. Garder la saisie validée sur cette référence.
  const manuel=p.fr24_reperes?.saisie_eps||p.verif_le&&r.verif_le&&Date.parse(p.verif_le)>Date.parse(r.verif_le);
  map.set(p,{...p,alias323:[r.id],heure_reelle:manuel&&volMesure(p)||volMesure(r),
   heure_bloc_eps:p.heure_bloc_eps||r.heure_bloc_eps,phase:p.sens==="A"?"atterri":"parti",
   type_appareil:r.type_appareil||p.type_appareil,immat:r.immat||p.immat,
   confirme:true,verif_le:manuel?p.verif_le:r.verif_le||p.verif_le});
  cache.add(r);
 }
 return rows.filter(v=>!cache.has(v)).map(v=>map.get(v)||v);
}
async function contexte323(ids){
 const {data:base,error}=await sb.from("vols_horaires_319").select("*").in("id",ids);
 if(error||!base?.length)throw Error("Vol indisponible. Réessayez.");
 const ts=base.map(v=>Date.parse(v.heure_prevue));
 const lo=Math.min(...ts),hi=Math.max(...ts);
 const [v,a]=await Promise.all([
  sb.from("vols_horaires_319").select("*").gte("heure_prevue",new Date(lo-9*H).toISOString()).lt("heure_prevue",new Date(hi+9*H).toISOString()),
  sb.from("allocation_vol").select("*").gte("jour",ymd(lo-864e5)).lte("jour",ymd(hi+864e5))
 ]);
 const tous=volsUniques323(v.error?base:v.data||base);
 const index=tous.filter(x=>ids323([x]).some(i=>ids.includes(i)));
 if(index.length!==new Set(ids).size)throw Error("Le vol a changé. Rechargez le programme.");
 let jambes=index;
 if(index.length===1&&ids.length===1&&index[0].statut!=="annule"){
  const liste=tous.filter(x=>x.statut!=="annule"&&vCargo(x)===vCargo(index[0])).sort((x,y)=>Date.parse(x.heure_prevue)-Date.parse(y.heure_prevue));
  const couple=grouper323(liste,x=>volAllocation(x,a.data||[]),x=>new Date(heureAffichee319(x))).find(x=>x.r.includes(index[0]));
  if(couple)jambes=couple.r;
 }
 return {jambes:volArriveeDabord(jambes),alloc:a.data||[],erreur:a.error};
}
async function ouvrir323(b){
 const seq=++lecture323,uid=UID,nav=NAV;
 const ids=[b.dataset.i,b.dataset.j].filter(Boolean);
 try{
  const {jambes,alloc,erreur}=await contexte323(ids);
  const refs=ids323(jambes), nums=[...new Set(jambes.flatMap(v=>[nvol(v.numero),vAlias(v.numero)]))];
  const dates=[...new Set(jambes.map(v=>ymd(v.heure_prevue)))];
  const selection="submission_id,categorie,pdf_url,jour_vol,vol_id,numeros_vol";
  const autorise=MSGR.includes(ME.role);
  const [rp,assoc,msg,tc]=await Promise.all([
   sb.from("rapports_staff").select(selection).in("vol_id",refs).order("jour_vol",{ascending:false}),
   sb.from("rapports_staff").select(selection).is("vol_id",null).in("jour_vol",dates).overlaps("numeros_vol",nums),
   autorise?sb.from("messages_vol").select("*").or("vol_id.in.("+refs.join(",")+"),jour.in.("+dates.join(",")+")"):{data:[]},
   jambes.some(vCargo)?sb.from("taches").select("*").in("modele",refs.map(i=>"cargo:"+i)):{data:[]}
  ]);
  if(seq!==lecture323||uid!==UID||nav!==NAV)return;
  const tk=(tc.data||[]).filter(t=>t.statut!=="annule"&&epsVisible(t));
  const seen=new Set(),all=[...(rp.data||[]),...(assoc.data||[])].filter(r=>{
   const k=r.submission_id||r.pdf_url;
   if(k&&seen.has(k))return false;
   if(k)seen.add(k);
   return true;
  });
  const rapports=await rapports323(jambes,all,tk,rp.error||assoc.error||tc.error);
  if(seq!==lecture323||uid!==UID||nav!==NAV)return;
  const mouvements=[];
  let messages="";
  if(autorise&&!msg.error){
   messages=jambes.map(v=>messages323(v,jambes,msg.data||[],volAllocation(v,alloc),mouvements)).join("");
   if(!messages){
    const types=[...new Set(mouvements.flatMap(x=>x.types.map(t=>t.k)))];
    messages=`<div class="m">${types.join(" · ")} — Aucun message reçu.</div>`;
   }
  }else if(autorise)messages='<div class="al">Messages indisponibles. Réessayez.</div>';
  const partie=`<div class="r323"><div data-vue323="${E(jambes.map(x=>x.id).join(","))}">${vue323(jambes,alloc,erreur)}</div>
   ${rapports}${messages?`<section><h3>Messages${jambes.length===2?" · "+E(jambes[0].numero)+" à l’arrivée":""}</h3>${messages}</section>`:""}</div>`;
  finFiche276($("#mf"),mouvements,[partie]);
 }catch(e){if(seq===lecture323&&uid===UID){console.warn("Fiche de vol",e);toast("Lecture du vol impossible. Réessayez.")}}
}

// Une ligne dans les tâches de vol. Chaque fiche de tâche d'origine reste accessible dans le suivi.
function tachesCargo323(entries,rows){
 const cargo=entries.filter(x=>x.key.startsWith("cargo:"));
 if(cargo.length<2)return entries;
 const vols=volsUniques323(rows.filter(v=>v.statut!=="annule"&&vCargo(v))).sort((a,b)=>Date.parse(a.heure_prevue)-Date.parse(b.heure_prevue));
 const groupes=grouper323(vols,()=>null,v=>new Date(heureAffichee319(v)));
 const aMasquer=new Set();
 for(const {r} of groupes){
  const refs=ids323(r);
  const groupe=cargo.filter(x=>refs.includes(x.id));
  if(groupe.length<2)continue;
  // Ne pas clore une tâche ni changer son échéance. Le premier travail non terminé a priorité.
  groupe.sort((a,b)=>Number(a.done)-Number(b.done)||a.due-b.due);
  const [principal,...autres]=groupe;
  const vols=r.map(v=>v.numero).join(" / ");
  principal.title="Rapport Cargo · "+vols;
  principal.num=vCpx(r[0])||principal.num;
  principal.pdf=null;
  for(const autre of autres)aMasquer.add(autre);
 }
 return entries.filter(x=>!aMasquer.has(x));
}
