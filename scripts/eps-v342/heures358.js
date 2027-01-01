// Garder les lignes reçues intactes pour le contrôle avant paiement et l'import.
// Les HS validées sont déjà incluses dans la prime source. Les déplacer une
// fois en présentation, sans les additionner au net ni changer les écritures.
function fraisGardiennage362(h){
  return /^\s*(?:frais\s+(?:de\s+)?)?gardiennage\b/i.test(String(h.motif||'').split('\n')[0]);
}
function repartition362(r,heures){
  let total=0,part=0,nb=0;
  const vide={montant:0,transport:0,nb:0};
  for(const h of heures){
    if(h.statut!=='valide'||String(h.matricule)!==String(r.cle))continue;
    const cents=centimes359(Number(h.montant));
    if(cents<0||!Number.isSafeInteger(cents))return vide;
    total+=cents;
    if(!cents||fraisGardiennage362(h))continue;
    part+=cents;
    const trajet=transports359(r,[h]);
    nb+=trajet?trajet/100:1;
  }
  if(!part||total>centimes359(Number(r.prime||0)))return vide;
  return {montant:part/100,transport:transports359(r,heures),nb};
}
const ventilation359=new WeakMap();
function lignesVisibles359(rows){
  return ventilation359.get(rows)?.vue||rows;
}
async function preparerRenforts359(rows){
  if(!rows.length||VUE||!cpRead339())return rows;
  let timer;
  try{
    const heures=await Promise.race([cpHeures354(rows),new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(Error('Délai de lecture dépassé')),5000);
    })]);
    const parAgent=new Map();
    for(const h of heures){
      const id=String(h.matricule);
      if(!parAgent.has(id))parAgent.set(id,[]);
      parAgent.get(id).push(h);
    }
    const vue=rows.map(r=>{
      const {montant:part,transport,nb}=repartition362(r,parAgent.get(String(r.cle))||[]);
      if(!part)return r;
      return {...r,part362:part,transport359:transport,shifts_renfort:Number(r.shifts_renfort||0)+nb,
        montant_renforts:cpMoney337(Number(r.montant_renforts||0)+part),
        prime:cpMoney337(Number(r.prime)-part)};
    });
    cpAlerts349(vue,cpAlerts349(rows));
    ventilation359.set(rows,{heures,vue});
  }catch{
    ventilation359.set(rows,{erreur:true});
  }finally{clearTimeout(timer)}
  return rows;
}
function montantSaisi359(rows,cle,champs){
  if(!Object.hasOwn(champs,'prime'))return champs;
  const part=lignesVisibles359(rows).find(x=>x.cle===cle)?.part362;
  return part?{...champs,prime:cpMoney337(Number(champs.prime||0)+part)}:champs;
}

// Ventiler les compléments déjà calculés par le serveur, sans modifier les lignes de paie.
function bilanHeures358(rows,heures){
  const agents=new Map(),groupes=new Map();
  const totaux=()=>({inclus:0,attente:0,ecart:0});
  const total=totaux();
  const transports=new Map(lignesVisibles359(rows).map(x=>[String(x.cle),x.transport359||0]));
  const selection=new Map(rows.map(x=>[String(x.cle),x]));
  for(const h of heures){
    const id=String(h.matricule),r=selection.get(id);
    if(!r||fraisGardiennage362(h)||!['valide','propose'].includes(h.statut))continue;
    const cents=Math.round(Number(h.montant)*100);
    if(h.montant==null||!Number.isSafeInteger(cents)||cents<0)throw Error('Montant HS incorrect');
    if(!cents)continue;
    if(!agents.has(id))agents.set(id,{...totaux(),r,motifs:[]});
    const a=agents.get(id);
    a[h.statut==='valide'?'inclus':'attente']+=cents;
    if(h.motif)a.motifs.push(String(h.motif));
  }
  for(const a of agents.values()){
    const prime=Math.round(Number(a.r.prime)*100);
    // Même contrôle que le classeur : une saisie manuelle peut avoir modifié le total.
    if(a.inclus&&(!Number.isSafeInteger(prime)||a.inclus>prime)){
      a.ecart=a.inclus;a.inclus=0;
    }
    a.transport=transports.get(String(a.r.cle))||0;
    const nom=pGrp(a.r),cle=pBloc(a.r)+'|'+nom;
    if(!groupes.has(cle))groupes.set(cle,{...totaux(),nom,agents:[]});
    const g=groupes.get(cle);
    g.agents.push(a);
    for(const k of Object.keys(total)){g[k]+=a[k];total[k]+=a[k]}
  }
  for(const g of groupes.values())g.transport=g.agents.reduce((s,a)=>s+a.transport,0);
  total.transport=[...groupes.values()].reduce((s,g)=>s+g.transport,0);
  return {agents,groupes,total};
}
function montantsHeures358(v,court=false){
  const m=cents=>(cents/100).toLocaleString('fr-FR')+' MRU';
  const nb=v.transport/100;
  const titre=nb&&v.inclus===v.transport*100?nb+' renfort'+(nb>1?'s':''):'HS';
  return [
    v.inclus?'<b class="hs358-ok">'+(court?titre+' · ':'')+m(v.inclus)+'</b>':'',
    v.attente?'<b class="hs358-att">'+(court?'HS ':'')+'en attente · '+m(v.attente)+'</b>':'',
    v.ecart?'<b class="hs358-att">'+(court?'HS ':'')+'à vérifier · '+m(v.ecart)+'</b>':''
  ].filter(Boolean).join(' ');
}
function panneauHeures358({agents,groupes,total}){
  if(!agents.size)return '';
  const personne=a=>{
    const motif=a.motifs.join('\n');
    const libelle='<span>'+E(a.r.nom||a.r.matricule)+'</span><span class="hs358-val">'+montantsHeures358(a)+'</span>';
    return motif?'<details class="hs358-item"><summary>'+libelle+'</summary><div class="hs358-note">'+E(motif)+'</div></details>':
      '<div class="hs358-item">'+libelle+'</div>';
  };
  const chauffeurs=g=>/^chauffeurs?$/i.test(g.nom);
  const groupesTries=[...groupes.values()].sort((a,b)=>Number(chauffeurs(b))-Number(chauffeurs(a))||a.nom.localeCompare(b.nom,'fr'));
  return '<section class="card hs358-panel" aria-label="Heures supplémentaires"><div class="hs358-heading"><strong>Heures supplémentaires</strong><span>'+E(MOIS[PAIE.m-1])+' '+PAIE.a+'</span></div>'+
    '<div class="hs358-totaux">'+(total.inclus?'Incluses dans le net · ':'')+montantsHeures358(total)+'</div>'+
    (total.transport?'<div class="m" style="margin-bottom:6px">Dont '+total.transport.toLocaleString('fr-FR')+' MRU comptés en renforts pour les chauffeurs.</div>':'')+
    groupesTries.map(g=>'<details class="hs358-group"><summary><strong>'+E(g.nom)+'</strong><span class="hs358-val">'+montantsHeures358(g)+'</span></summary>'+
      g.agents.map(personne).join('')+'</details>').join('')+'</section>';
}
let revisionHeures358=0;
async function actualiserHeures358(){
  const panel=document.getElementById('hs358');
  if(!panel||VUE||!cpVisible337()||!cpRead339())return;
  const infos=ventilation359.get(CPD);
  if(infos?.erreur){
    panel.innerHTML='Ventilation des renforts indisponible. <button type="button" class="btn" data-a="hs359">Réessayer</button>';
    return;
  }
  if(CPY)return;
  const liste=CPD,id=cpId337(),uid=UID,role=ME.role,rev=++revisionHeures358;
  const actif=()=>rev===revisionHeures358&&panel.isConnected&&CPD===liste&&id===cpId337()&&
    uid===UID&&role===ME?.role&&!VUE&&!CPY&&cpVisible337()&&cpRead339();
  const root=document.getElementById('cp337');
  const badges=root.querySelectorAll('[data-hs358],[data-hsg358]');
  for(const el of badges)el.textContent='';
  if(cpError337){panel.textContent='Heures supplémentaires indisponibles. Rechargez la paie.';return}
  if(!liste?.length){panel.textContent='';return}
  panel.textContent='Chargement des heures supplémentaires…';
  try{
    const heures=infos?.heures||await cpHeures354(liste);
    if(!actif()||cpError337)return;
    const bilan=bilanHeures358(liste,heures);
    panel.innerHTML=panneauHeures358(bilan);
    for(const el of badges){
      const {hs358,hsg358}=el.dataset;
      const v=hs358===undefined?bilan.groupes.get(hsg358):bilan.agents.get(hs358);
      if(v)el.innerHTML=montantsHeures358(v,true);
    }
  }catch{
    if(actif())panel.innerHTML='Heures supplémentaires indisponibles. <button type="button" class="btn" data-a="hs358">Réessayer</button>';
  }
}
Object.assign(ACT,{hs358:actualiserHeures358,hs359:()=>draw()});
