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
  const depenses=totalDepenses359(total,prevision,frais);
  return {total,prevision,frais,depenses,encaisse,solde:solde355(total,prevision,frais,encaisse)};
}

function montant355(n){
  return n.toLocaleString('fr-FR',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2});
}

function ligneSolde355(solde){
  const color=solde<0?'#8a4300':'#075c4b',fond=solde<0?'#fff4e2':'#e4f6ee';
  return `<div style="display:flex;align-items:center;flex-wrap:wrap;gap:2px 8px;background:${fond};color:${color};padding:9px var(--marge359);margin-top:5px">
    <span style="display:flex;flex-wrap:wrap;align-items:baseline;gap:0 8px;flex:1;min-width:min-content"><b style="font-size:15px">Solde</b><span>${sensSolde355(solde)}</span></span>
    <strong style="font-size:clamp(14px,4vw,17px);margin-left:auto;overflow-wrap:anywhere">${montantSolde355(solde)} MRU</strong></div>`;
}

function soldeGlobal355(){
  return !CPY&&!VUE&&PSEL==='tout'&&cpRead339();
}

function zoneSolde355(){
  return soldeGlobal355()?'<div id="solde355" aria-live="polite" style="margin:9px 0"></div>':'';
}

function detailSolde355({total,prevision,frais,depenses,encaisse,solde},ouvert=false,confirmation=false){
  const poste=(label,value,style='')=>`<div style="display:flex;flex-wrap:wrap;gap:2px 6px;padding:5px var(--marge359) 0;align-items:baseline;letter-spacing:-.01em;${style}">
    <span>${label}</span><b style="text-align:right;margin-left:auto;overflow-wrap:anywhere">${montant355(value)}</b></div>`;
  const titre='<b>Récapitulatif</b> · MRU';
  const entete='padding:8px var(--marge359);background:#edf4ff;font-size:15px;color:#184d92';
  const detail=`${poste('Total des salaires nets',total,'font-weight:700')}
    ${poste('Dépenses particulières',frais,'margin-top:1.3em')}
    ${poste(libellePrevision356,prevision,'margin-bottom:1.3em')}`;
  return `<div style="--marge359:clamp(8px,2.5vw,13px);border:1px solid var(--b);border-radius:12px;overflow:hidden;background:white;color:#183450;font-size:clamp(12px,3.35vw,14px);line-height:1.3;font-variant-numeric:tabular-nums">
    ${confirmation?`<div style="${entete}">${titre}</div>${detail}`:
      `<details${ouvert?' open':''}><summary style="${entete};cursor:pointer">${titre}</summary>${detail}`}
    ${poste('Total global des dépenses',depenses,'border-top:1px solid var(--b);font-weight:800')}
    ${poste('Alimentation de caisse',encaisse)}
    ${ligneSolde355(solde)}${confirmation?'':'</details>'}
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
