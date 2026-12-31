// La caisse et les dépenses couvrent tous les services d'un même mois.
function situation355(rows,expenses,caisse){
  if(!Array.isArray(rows)||!rows.length||!Array.isArray(expenses?.lignes)||!expenses.lignes.length||!Array.isArray(caisse))
    throw Error('Données de paie incomplètes.');
  const somme=(list,lire)=>list.reduce((n,x)=>{
    const montant=lire(x),cents=Math.round(montant*100);
    if(montant==null||!Number.isSafeInteger(cents)||!Number.isSafeInteger(n+cents))
      throw Error('Montant à vérifier.');
    return n+cents;
  },0)/100;
  const total=somme(rows,r=>r.net);
  const frais=somme(expenseGroups345(expenses),g=>g.total);
  const encaisse=somme(caisse,r=>{
    const amount=parseMoney342(r.montant);
    if(!(amount>0))throw Error('Encaissement à vérifier.');
    return amount;
  });
  const prevision=parseMoney342(expenses.provision)??0;
  return {total,prevision,frais,encaisse,solde:solde355(total,prevision,frais,encaisse)};
}

function montant355(n,unite=true){
  return n.toLocaleString('fr-FR',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2})+(unite?' MRU':'');
}

function ligneSolde355(solde){
  const color=solde<0?'#8a4300':'#075c4b';
  return `<span style="display:inline-flex;align-items:baseline;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;width:100%;color:${color}">
    <span><b>Solde</b> · ${sensSolde355(solde)}</span>
    <strong style="font-size:17px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere">${montantSolde355(solde)} MRU</strong></span>`;
}

function soldeGlobal355(){
  return !CPY&&!VUE&&PSEL==='tout'&&cpRead339();
}

function zoneSolde355(){
  return soldeGlobal355()?'<div id="solde355" aria-live="polite" style="margin:9px 0"></div>':'';
}

function detailSolde355({total,prevision,frais,encaisse,solde},ouvert){
  const poste=(label,value)=>`<div style="display:flex;flex-wrap:wrap;gap:2px 6px;padding-top:6px;align-items:baseline;letter-spacing:-.01em">
    <span>${label}</span><b style="font-variant-numeric:tabular-nums;text-align:right;margin-left:auto;overflow-wrap:anywhere">${montant355(value,false)}</b></div>`;
  return `<div style="border:1px solid var(--b);border-radius:10px;background:${solde<0?'#fff6e9':'#e9f8f3'};color:#183450;padding:10px clamp(8px,2.5vw,13px)">
    <details${ouvert?' open':''} style="margin-bottom:6px"><summary style="cursor:pointer"><b>Récapitulatif</b> · MRU</summary>
    <div style="margin-top:8px;border-top:1px solid var(--b);font-size:clamp(12px,3.35vw,14px)">
    ${poste('Total des alimentations',encaisse)}${poste('− Salaires nets',total)}
    ${poste('− '+libellePrevision356,prevision)}${poste('− Dépenses particulières',frais)}
    </div></details>
    ${ligneSolde355(solde)}
  </div>`;
}

// Le chargement des deux annexes ne bloque ni l’affichage ni les saisies de paie.
let revisionSolde355=0;
async function actualiserSolde355(){
  if(!soldeGlobal355()||!cpVisible337())return;
  const zone=document.getElementById('solde355');
  if(!zone)return;
  const revision=++revisionSolde355,id=cpId337(),role=ME.role,mois=month342();
  const current=()=>zone.isConnected&&revision===revisionSolde355&&id===cpId337()&&
    ME?.role===role&&soldeGlobal355()&&cpVisible337();
  const ouvert=zone.querySelector('details')?.open;
  zone.textContent='Calcul du solde…';
  try{
    if(cpError337)throw Error('Paie à recharger.');
    const {expenses,etat}=await annexesPaie350(mois);
    if(!current())return;
    if(cpError337||expenses?.mois!==mois||etat?.mois!==mois)throw Error('Période à vérifier.');
    zone.innerHTML=detailSolde355(situation355(CPD,expenses,etat.lignes),ouvert);
  }catch{
    if(current())zone.innerHTML=cpError337?'Solde indisponible. Rechargez la paie.':
      '<span class="m">Solde indisponible.</span> <button class="btn" type="button" data-a="solde355">Réessayer</button>';
  }
}
Object.assign(ACT,{solde355:actualiserSolde355});
