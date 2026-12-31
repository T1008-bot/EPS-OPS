// État du mois affiché. La base décide quel compte peut attester du paiement.
let cpState346=null;
async function cpData346(params){
  if(VUE)return sb.rpc("paie_periode",params);
  const view=cpId337(),annual=CPY,uid=UID;
  const {data,error}=await sb.rpc('paie_lire346',params);
  if(error)throw error;
  if(!Array.isArray(data?.lignes))throw Error('Données de paie indisponibles.');
  if(!annual&&view===cpId337()&&uid===UID&&data.mois===month342()){
    cpState346={view,mois:data.mois,autorise:data.autorise===true,validation:data.validation};
  }
  return {data:data.lignes};
}
function cpCan346(){
  return !VUE&&!CPY&&PSEL==='tout'&&ME?.role==='responsable_comptabilite'&&
    cpState346?.view===cpId337()&&cpState346.mois===month342()&&cpState346.autorise&&!cpState346.validation;
}
function cpPanel346(){
  if(CPY||VUE||cpState346?.view!==cpId337()||cpState346.mois!==month342())return '';
  const v=cpState346.validation;
  if(!v)return cpCan346()?`<div class="row" style="flex-wrap:wrap;margin:8px 0">
    <button type="button" id="paiement346" class="btn p" style="background:#09604e;color:white" data-a="payer346">VALIDER LE PAIEMENT</button>
    <span class="m">À confirmer après les virements de ${E(period342(month342()))}.</span></div>`:'';
  const time=new Date(v.valide_le).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short',timeZone:'Africa/Nouakchott'});
  const download=['responsable_comptabilite','direction','responsable_ops'].includes(ME?.role);
  return `<section role="status" style="border-left:4px solid #14755c;background:#edf8f4;color:#154a3c;padding:12px;margin:9px 0;border-radius:8px">
    <b>Paiement validé · Virements confirmés</b><div>${E(v.auteur)} · ${E(time)} · ${v.effectif} personnes · ${Number(v.net).toLocaleString('fr-FR')} MRU</div>
    <div>${v.archive?'Classeur archivé sur Drive':'Classeur conservé dans EPS · Copie Drive en attente'}</div>
    ${v.modifie?'<b style="color:#8a4300">Les données ont changé depuis la validation. La confirmation concerne le classeur validé.</b>':''}
    ${download?'<div style="margin-top:6px"><button type="button" class="btn" data-a="final346">Télécharger l’Excel validé</button></div>':''}
  </section>`;
}
async function cpFinal346(button){
  const mois=month342(),id=cpId337();
  if(VUE||CPY||!cpVisible337()||!cpState346?.validation)return;
  button.disabled=true;
  try{
    const {data,error}=await sb.rpc('paie_fichier346',{p_mois:mois});
    if(error)throw error;
    if(!data||VUE||!cpVisible337()||id!==cpId337())throw Error('Rechargez le mois validé.');
    const url=URL.createObjectURL(new Blob([b64ToBuf(data)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
    const a=document.createElement('a');a.href=url;a.download='EPS-Paie-'+mois.slice(0,7)+'-validee.xlsx';document.body.append(a);
    try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
  }catch(e){toast(e.message)}finally{button.disabled=false}
}
async function cpPay346(button){
  if(!cpCan346()||!cpVisible337()||button.disabled)return;
  button.disabled=true;
  try{
    await cpIdle337();
    const id=cpId337(),mois=month342(),L=CPD,rev=cpRev337;
    function check(){
      if(!cpCan346()||!cpVisible337()||CPD!==L||id!==cpId337()||cpError337||rev!==cpRev337||!L?.length)
        throw Error('Rechargez et vérifiez la paie avant validation.');
    }
    check();
    const {expenses,etat}=await annexesPaie350(mois);check();
    if(!etat?.modifiable||etat.ferme)throw Error('La caisse est clôturée ou indisponible. Rechargez le mois.');
    const caisse=etat.lignes;
    const annexes={...expenses,caisse350:{version:etat.version,lignes:caisse}};
    const {total,prevision,frais,encaisse,solde}=situation355(L,expenses,caisse);
    const missing=L.filter(x=>x.salaire_base==null||Number(x.salaire_base)===0).length;
    const period={a:PAIE.a,m:PAIE.m};
    const params={annual:false,period,scope:pSelLab(),month:MOIS[period.m-1],expenses,caisse};
    mdOpen(`<div id="confirm346" style="display:grid;gap:14px">
      <div class="row"><h2 style="margin:0">Valider le paiement</h2><button type="button" class="btn" id="no" aria-label="Fermer">✕</button></div>
      <div><strong>${E(period342(mois))} · Tous les services</strong><br>Du ${E(fd(L[0].periode_debut))} au ${E(fd(L[0].periode_fin))}</div>
      <div style="padding:12px;background:#edf5ff;color:#173a60;border-radius:10px"><div>${L.length} personnes · Net de la paie</div>
        <strong style="font-size:24px">${total.toLocaleString('fr-FR')} MRU</strong>
        <div style="margin-top:7px;display:flex;flex-wrap:wrap;gap:2px 6px;font-size:clamp(12px,3.35vw,14px)"><span>${libellePrevision356}</span><span style="margin-left:auto">${montant355(prevision)}</span></div>
        <div style="margin-top:7px">Dépenses particulières · ${montant355(frais)}</div>
        <div style="margin-top:7px;color:#09604e">Alimentation de caisse · <strong>${montant355(encaisse)}</strong></div>
        <div style="margin-top:9px;padding-top:8px;border-top:1px solid #c7d9ed">${ligneSolde355(solde)}</div></div>
      ${missing?`<div style="background:#fff1da;color:#7d3900;padding:10px;border-radius:9px"><b>${missing} salaire(s) de base manquant(s) ou nul(s).</b> Vérifiez ces lignes avant de confirmer.</div>`:''}
      <div>Cette action enregistre votre nom, la date et le classeur définitif pour archivage. Elle ne déclenche aucun virement bancaire et ne règle aucune facture.</div>
      <label style="display:flex;align-items:flex-start;gap:10px;font-size:16px"><input type="checkbox" id="transfer346" style="width:21px;height:21px;flex-shrink:0"><span>Je valide cette situation de paie et je confirme que les virements ont été effectués.</span></label>
      <div role="status" id="status346" aria-live="polite"></div>
      <button id="ok346" class="btn p" type="button" disabled>Confirmer le paiement</button>
    </div>`);
    const root=$('#confirm346'),ok=$('#ok346'),box=$('#transfer346'),cancel=$('#no'),status=$('#status346');
    let busy=false;
    const active=()=>root.isConnected&&$('#md').classList.contains('on');
    cancel.onclick=()=>{if(!busy)mdClose()};
    box.onchange=()=>{ok.disabled=busy||!box.checked};
    ok.onclick=async()=>{
      if(busy||!active()||!box.checked)return;
      busy=true;ok.disabled=box.disabled=cancel.disabled=true;
      try{
        status.textContent='Préparation et vérification du classeur…';
        await cpIdle337();check();await xjLoad();check();
        params.heures354=await cpHeures354(L);check();
        const exp=createPaie341(window.ExcelJS,L,params,{groupOf:pGrp,sectionOf:pBloc,sectionList:PB,siteOf:siteNom,statusOf:s=>STAT[s]||s,staffOrder:cpStaffOrder343,phoneOf:cpPhones346(AG)});
        const file=await exp.build('book');check();
        if(!active()||!box.checked)return;
        status.textContent='Enregistrement de la validation…';
        const result=await sb.rpc('paie_valider346',{p_mois:mois,p_lignes:L,p_depenses:annexes,p_classeur:bufToB64(file),p_virements:true});
        if(result.error)throw result.error;
        if(!result.data?.valide_le||result.data.mois!==mois)throw Error('Réponse incomplète. Rechargez le mois pour vérifier.');
        if(active())mdClose();
        if(id===cpId337()&&cpVisible337()){
          cpState346=null;toast('Paiement confirmé · Classeur enregistré dans EPS');await draw();
        }
      }catch(err){
        status.textContent=err.message||'Validation non confirmée. Rechargez la paie.';
        busy=false;box.checked=false;cancel.disabled=box.disabled=false;
      }
    };
  }catch(e){toast(e.message)}finally{button.disabled=false}
}
Object.assign(ACT,{payer346:cpPay346,final346:cpFinal346});
