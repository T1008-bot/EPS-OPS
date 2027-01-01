// Le pointage ne fait jamais partie des lignes CPD. L'import et la validation
// finale continuent de comparer les valeurs d'origine avec le serveur.
function suiviVisible362(){
  return !VUE&&!CPY&&cpRead339()&&cpState346?.view===cpId337()&&cpState346.mois===month342();
}
function indexPointage362(data,mois){
  if(!data||data.mois!==mois||typeof data.ferme!=='boolean'||typeof data.modifiable!=='boolean'||
     typeof data.version!=='string'||!/^\d+$/.test(data.version)||!Array.isArray(data.lignes))
    throw Error('Le suivi est incomplet. Rechargez le mois.');
  const salaire=new Map(),depense=new Map();
  for(const x of data.lignes){
    const table=x?.nature==='salaire'?salaire:x?.nature==='depense'?depense:null;
    if(!table||!x.cle||table.has(x.cle)||![x.prevu,x.realise].every(n=>Number.isFinite(n)&&n>=0))
      throw Error('Ligne de suivi incorrecte. Rechargez la paie.');
    table.set(x.cle,x);
  }
  return {salaire,depense,version:data.version,ferme:data.ferme,modifiable:data.modifiable,revision:data.revision_depenses};
}
async function lirePointage362(mois){
  const {data,error}=await sb.rpc('paie_suivi_lire362',{p_mois:mois});
  if(error)throw Error('Suivi de paie indisponible. Rouvrez le mois.');
  return indexPointage362(data,mois);
}
function libelleConge362(x){
  const c=x.conge349;
  if(!c&&!(+x.conges>0))return '';
  if(c?.projection)return 'Congé · Avance à confirmer';
  if(+x.net<=0)return c?.deduction>0?'Congé · Salaire déjà versé':'Congé · Aucun salaire à verser';
  if(c?.ajout>0)return 'Congé · Salaire de congé inclus';
  if(c?.deduction>0)return 'Congé · Avance déduite, solde à verser';
  return 'Congé · Salaire maintenu';
}
function infoPointage362(x,depense,etat){
  const prevu=Math.max(0,cpMoney337(Number((depense?x.montant:x.net)??0)));
  const cle=String(depense?x.code:x.cle);
  const auto=depense?(x.statut==='payee'?'Facture payée':x.statut==='annulee'?'Facture annulée':''):libelleConge362(x);
  if(!etat)return {realise:null,observation:auto,automatique:auto,motif:'',conflit:false};
  const l=(depense?etat.depense:etat.salaire).get(cle);
  const verrou=depense&&['payee','annulee'].includes(x.statut);
  const realise=verrou?(x.statut==='payee'?prevu:0):Number(l?.realise??(depense?x.realise:0)??0);
  const conflit=realise>prevu||realise<0||(!depense&&realise>0&&realise!==prevu);
  const motif=verrou?'':l?.observation||'';
  const observation=[auto,motif].filter(Boolean).join(' · ');
  return {realise,observation,automatique:auto,motif,conflit};
}
function suiviLigne362(x){
  const suivi=suiviVisible362()?cpState346.suivi:null;
  const item=infoPointage362(x,false,suivi);
  if(suivi?.ferme&&suivi.version==='0')return {...item,realise:null};
  if(!item.conflit)return item;
  return {...item,realise:null,observation:['À vérifier · Net modifié après pointage',item.observation].filter(Boolean).join(' · ')};
}
function suivreVue362(){
  const mois=month342(),id=cpId337(),rows=CPD,rev=cpRev337,uid=UID,role=ME?.role;
  return ()=>{
    if(id!==cpId337()||!cpVisible337()||!suiviVisible362()||CPD!==rows||cpRev337!==rev||cpError337||
      uid!==UID||role!==ME?.role||mois!==month342())throw Error('La paie a changé. Rouvrez le suivi.');
  };
}
function suivreEtat362(index,expenses,check){
  check();
  const modifiable=!!(index.modifiable&&!index.ferme&&cpState346.autorise&&!cpState346.validation&&ME.role==='responsable_comptabilite');
  const salaires=CPD.map(x=>({...x,observationGrille:x.observation||'',...infoPointage362(x,false,index)}));
  const depenses=(expenses?.lignes||[]).filter(x=>x.statut!=='annulee').map(x=>({...x,tel:expContact346(x.note).tel,...infoPointage362(x,true,index)}));
  return {mois:month342(),modifiable,version:index.version,ferme:index.ferme,salaires,depenses,expenses,check};
}
function synchroniser362(index){
  cpState346.suivi=index;
  // Ne pas renouveler la session d'édition ni toucher aux champs de saisie.
  if(document.querySelector('#cp337 tr[data-cp-row]')){
    cpPatch337(CPD);
    void actualiserHeures358();
  }
}
async function chargerSuivi362(){
  await cpIdle337();
  const check=suivreVue362();check();
  const [index,expenses]=await Promise.all([lirePointage362(month342()),PSEL==='tout'?readExpenses342():null]);
  check();
  synchroniser362(index);
  return suivreEtat362(index,expenses,check);
}
async function sauverSuivi362(etat,nature,cle,realise,motif){
  etat.check();
  if(!etat.modifiable||!cpState346.autorise||cpState346.validation||ME.role!=='responsable_comptabilite'||
    !['salaire','depense'].includes(nature)||etat.version!==cpState346.suivi?.version)
    throw Error('Pointage indisponible. Rouvrez le suivi.');
  const dep=nature==='depense',rows=dep?etat.depenses:etat.salaires;
  const x=rows.find(r=>String(dep?r.code:r.cle)===String(cle));
  if(!x||dep&&['payee','annulee'].includes(x.statut))throw Error('Ligne de suivi indisponible.');
  const prevu=Math.max(0,cpMoney337(Number((dep?x.montant:x.net)??0)));
  if(!Number.isFinite(realise)||realise<0||realise>prevu||cpMoney337(realise)!==realise||
    (!dep&&realise>0&&(realise!==prevu||motif!==''))||typeof motif!=='string'||motif.length>500)
    throw Error('Vérifiez le montant et l’observation.');
  const {data,error}=await sb.rpc('paie_suivi_sauver362',{p_mois:etat.mois,p_version:etat.version,
    p_nature:nature,p_cle:String(cle),p_libelle:dep?x.libelle:x.nom,p_prevu:prevu,
    p_realise:realise,p_motif:motif.trim(),p_revision_depenses:dep?etat.expenses.revision:null});
  if(error)throw error;
  etat.check();
  const index=indexPointage362(data,etat.mois);
  synchroniser362(index);
  const expenses=dep&&index.revision!=null?{...etat.expenses,revision:index.revision}:etat.expenses;
  return suivreEtat362(index,expenses,etat.check);
}
async function exportPointage362(rows,expenses){
  const check=suivreVue362();check();
  const index=await lirePointage362(month342());check();
  if(rows!==CPD||expenses&&expenses.mois!==month342())throw Error('Rechargez la période de paie.');
  // Un mois validé avant l'introduction du suivi ne comporte aucun
  // pointage individuel. Éviter d’en déduire des impayés fictifs.
  if(index.ferme&&index.version==='0')return null;
  const salaires=Object.fromEntries(rows.map(x=>[String(x.cle),infoPointage362(x,false,index)]));
  const depenses=Object.fromEntries((expenses?.lignes||[]).map(x=>[x.code,infoPointage362(x,true,index)]));
  return {salaires,depenses,version:index.version};
}
