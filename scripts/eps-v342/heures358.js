// Ventiler les compléments déjà calculés par le serveur, sans modifier les lignes de paie.
function bilanHeures358(rows,heures){
  const agents=new Map(),groupes=new Map();
  const totaux=()=>({inclus:0,attente:0,ecart:0});
  const total=totaux();
  const selection=new Map(rows.map(x=>[String(x.cle),x]));
  for(const h of heures){
    const id=String(h.matricule),r=selection.get(id);
    if(!r||!['valide','propose'].includes(h.statut))continue;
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
    const nom=pGrp(a.r),cle=pBloc(a.r)+'|'+nom;
    if(!groupes.has(cle))groupes.set(cle,{...totaux(),nom,agents:[]});
    const g=groupes.get(cle);
    g.agents.push(a);
    for(const k of Object.keys(total)){g[k]+=a[k];total[k]+=a[k]}
  }
  return {agents,groupes,total};
}
function montantsHeures358(v,court=false){
  const m=cents=>(cents/100).toLocaleString('fr-FR')+' MRU';
  return [
    v.inclus?'<b class="hs358-ok">'+(court?'HS · ':'')+m(v.inclus)+'</b>':'',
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
    groupesTries.map(g=>'<details class="hs358-group"'+(chauffeurs(g)||agents.size<=8?' open':'')+'><summary><strong>'+E(g.nom)+'</strong><span class="hs358-val">'+montantsHeures358(g)+'</span></summary>'+
      g.agents.map(personne).join('')+'</details>').join('')+'</section>';
}
let revisionHeures358=0;
async function actualiserHeures358(){
  const panel=document.getElementById('hs358');
  if(!panel||VUE||CPY||!cpVisible337()||!cpRead339())return;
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
    const heures=await cpHeures354(liste);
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
Object.assign(ACT,{hs358:actualiserHeures358});
