/* Demandes RH · conserver les pièces « autre » historiques et lire les deux nouveaux sous-types. */
function dmRead370(d){
  if(d?.type!=='autre'||d.nature!=='demande'||!['transfert','conge_sans_solde'].includes(d.sous_type_rh))return d;
  return {...d,type:d.sous_type_rh};
}
function dmRegimeText370(d){
  if(d.type==='conge_sans_solde')return 'Sans solde';
  if(!dmPerm370(d.type))return '';
  return Object.hasOwn(dmRegimes370,d.regime_solde)?dmRegimes370[d.regime_solde]:'Régime non précisé';
}
function dmLabel370(row){
  const d=dmRead370(row),name=Object.hasOwn(DMT,d.type)?DMT[d.type]:'Document RH';
  return dmPerm370(d.type)?name+' · '+dmRegimeText370(d):name;
}
const dmLeave370 = d => d?.type==='conge_sans_solde'||d?.type==='anticipation_conge';
function dmLeaveLabel370(d){
  return d.type==='conge_sans_solde'?'Congé sans solde':'Congé anticipé';
}
function dmLocation370(d,k){
  const site=d['nom_site_'+k]||d['site_'+k],service=d['service_'+k];
  return [site,service].filter(Boolean).join(' · ')||'Non renseigné';
}
function dmPath370(d){
  return dmLocation370(d,'origine')+' → '+dmLocation370(d,'cible');
}
function dmSummary370(d){
  if(d.type==='transfert')return dmPath370(d)+(d.date_debut?' · Date souhaitée '+fd(d.date_debut):'');
  return dmPer(d);
}
function dmDetails370(d,td){
  const rows=[];
  if(d.type==='transfert'){
    rows.push(['Affectation d’origine',dmLocation370(d,'origine')],['Destination souhaitée',dmLocation370(d,'cible')]);
  }else if(d.objet&&d.type!=='conge_sans_solde')rows.push(['Objet',d.objet]);
  if(dmRegimeText370(d))rows.push(['Rémunération',dmRegimeText370(d)]);
  const per=dmPer(d);
  if(per)rows.push([demFinance328(d)?'Montant':d.type==='transfert'?'Date souhaitée':'Date / période',per]);
  if(d.type==='transfert')rows.push(['Affectation','La validation du transfert ne modifie pas automatiquement la fiche de l’agent.']);
  if(td&&d.retour_le)rows.push(['Reprise anticipée',fd(d.retour_le)+(d.date_fin_initiale?' · Fin initialement prévue le '+fd(d.date_fin_initiale):'')]);
  return rows.map(([k,v])=>td?
    `<tr><td style="${td}">${E(k)}</td><td style="${td};overflow-wrap:anywhere">${E(v)}</td></tr>`:
    `<div class="li" style="flex-wrap:wrap;gap:4px 12px;overflow-wrap:anywhere"><div class="m">${E(k)}</div><b>${E(v)}</b></div>`
  ).join('');
}
function dmFicheStat370(L){
  const t=today(),valid=L.filter(d=>DMP.includes(d.type)&&d.statut==='validee');
  const active=valid.find(d=>d.date_debut<=t&&dmFin(d)>=t),future=valid.filter(d=>d.date_debut>t).length;
  const pending=L.filter(d=>d.statut==='en_attente').length;
  const counts=[future&&future+' à venir',pending&&pending+' en attente'].filter(Boolean).join(' · ');
  const text=active?dmLeave370(active)?dmLeaveLabel370(active):'Permission · '+dmRegimeText370(active):
    L.length?L.length+' au total':'Aucune';
  return (active?'<span style="color:#0b7f58">'+E(text)+'</span>':E(text))+(counts?'<small>'+E(counts)+'</small>':'');
}
function dmExtend370(d){
  return !VUE&&d.statut==='validee'&&dmJour370(d.type)&&!d.retour_le&&dmFin(d)>=today()&&
    (DML.includes(ME.role)||DMRH.includes(ME.role));
}
function dmInt370(d){
  if(d.type==='transfert'||!d.integre_le)return '';
  const date=dmy(d.integre_le)+' à '+hm(d.integre_le);
  if(d.type==='conge_sans_solde')return 'Congé sans solde inscrit au planning et pris en compte dans la présence le '+date+'.';
  if(d.type==='permission_jours')return 'Permission intégrée à la situation de présence le '+date+'. Elle est prioritaire sur la situation saisie par les équipes.';
  if(d.type==='justificatif')return 'Pointages et paie mis à jour le '+date+(d.val_nom?' par '+d.val_nom:'')+'.';
  return 'Intégrée à la situation de présence et à la paie le '+date+
    (d.type==='anticipation_conge'?' (et au planning des congés)':'')+'. Elle est prioritaire sur la situation saisie par les équipes.';
}
