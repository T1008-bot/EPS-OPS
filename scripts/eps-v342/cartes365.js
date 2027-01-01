// Les valeurs du vol sont toujours relues. Le navigateur ne transmet aucune
// heure de mouvement, aucune identité de signataire et aucun statut.
function droitFA365(){
  return !!ME&&!VUE&&VR.includes(ME.role);
}
function candidats365(v,alloc){
  const ids=ids324([v]),j=ymd(v.heure_prevue),code=faCode317(v.numero);
  return alloc.filter(a=>ids.includes(a.vol_id)||(a.sens===v.sens&&faCode317(a.numero)===code&&
    (a.jour===j||(!a.vol_id&&volAllocation(v,[a])))));
}
function probleme365(jambes,alloc){
  for(const v of jambes){
    const liste=candidats365(v,alloc), a=volAllocation(v,alloc);
    if(liste.length>1)return 'Plusieurs affectations correspondent à '+v.numero+'. Vérifie les doublons avant de continuer.';
    if(liste.length===1&&(!a||a!==liste[0]||!ids324([v]).includes(a.vol_id)||!a.revision))
      return 'Affectation à vérifier pour '+v.numero+'. Actualise la fiche avant de continuer.';
    if(v.statut==='annule'||/CANC|ANNUL|^CNL/i.test(a?.statut||''))return 'Vol annulé. Modification indisponible.';
  }
  return '';
}
function commandeFA365(jambes,alloc,erreur,aff){
  if(erreur||!droitFA365())return '';
  const pb=probleme365(jambes,alloc);
  if(pb)return '<div class="al">'+E(pb)+'</div>';
  const n=aff.filter(Boolean).length;
  const ecarts=[];
  const labels={poste:'poste',pbb:'passerelle',tapis:'tapis',porte:'portes',comptoirs:'comptoirs'};
  aff.forEach((a,i)=>{
    for(const k of Object.keys(labels))if(a?.ecarts_import?.[k])ecarts.push(E(jambes[i].numero+' · '+labels[k]+' '+a.ecarts_import[k]));
  });
  const alerte=ecarts.length?'<div class="al">Saisie conservée. Le fichier indique '+ecarts.join(' · ')+'. Vérifie la carte.</div>':'';
  const label=!n?'＋ Créer la carte Flight Allocation':n<jambes.length?'Compléter la carte':'Modifier';
  return alerte+'<button type="button" class="btn '+(!n?'p creer365':'modifier365')+'" data-a="editerFA365">'+label+'</button>';
}
function preparer365(jambes,alloc){
  const aff=jambes.map(v=>volAllocation(v,alloc));
  const legs=jambes.map((v,i)=>{
    const a=aff[i],s=volSt(v,a),h=volHoraire(v,a)||['','—'];
    const date=volMesure(v)||median324(v)?.instant||bloc319(v)?.instant||v.heure_estimee||v.heure_prevue;
    const etat=s[0].replace(/^(Atterri|Parti) \d\d:\d\d/,'$1').replace(/^Live(?: · ETA .*)?$/,'En vol');
    return donneesVol325(v,a,h,s,plan329(v,a),date,etat);
  });
  const v=jambes[0],detail=[vCpx(v)||v.compagnie||vCie(v),jambes.find(x=>x.type_appareil)?.type_appareil,jambes.find(x=>x.immat)?.immat].filter(Boolean).join(' · ');
  return {aff,legs,detail,probleme:probleme365(jambes,alloc)};
}
function erreurFA365(error){
  const m=String(error?.message||'');
  if(/FA365_DROITS|permission denied|row-level security/.test(m))return 'Ce compte ne peut pas modifier les affectations.';
  if(/FA365_(CONFLIT|DOUBLON|VOL|LIAISON|ROTATION)|duplicate key/.test(m))
    return 'Conflit avec une autre affectation ou un vol modifié. Recharge la fiche avant de reprendre.';
  if(/FA365_/.test(m))return 'Vérifie les champs de l’affectation et l’heure d’ouverture.';
  return 'Enregistrement non confirmé. Vérifie ta connexion et actualise la fiche avant de réessayer.';
}
function lignesFA365(entries,jambes,aff){
  return entries.map(row=>{
    const i=jambes.findIndex(v=>v.id===row.vol_id),v=jambes[i],a=aff[i];
    if(!v)throw Error('Conflit sur la sélection des vols.');
    return {...row,jour:ymd(v.heure_prevue),sens:v.sens,numero:v.numero,
      alias:v.alias324?.[0]||null,allocation_id:a?.id||null,revision:a?.revision||null};
  });
}
async function editerFA365(b){
  const fiche=b.closest('[data-vue324]'),mf=$('#mf'),uid=UID;
  if(!fiche||!droitFA365()||mf.querySelector('.editeur365'))return;
  const ids=fiche.dataset.vue324.split(',');
  const actif=()=>uid===UID&&fiche.isConnected&&fiche.closest('#md.on')&&droitFA365();
  let ctx;
  try{ctx=await contexte324(ids)}catch{toast('Impossible de vérifier les affectations.');return}
  if(!actif()||mf.querySelector('.editeur365'))return;
  const {jambes,alloc,erreur}=ctx;
  if(erreur||jambes.map(x=>x.id).join(',')!==fiche.dataset.vue324||probleme365(jambes,alloc)){
    toast('La fiche doit être actualisée avant de continuer.');faRefresh317();return;
  }
  const initial=preparer365(jambes,alloc);
  const el=document.createElement('div');
  function terminer(){
    if(!el.isConnected)return;
    el.remove();mf.scrollTop=0;
    if(history.state?.carteFA365){retourInterne365=true;history.back()}
  }
  function cancel(){
    if(el.getAttribute('aria-busy')==='true')return;
    terminer();faRefresh317();
  }
  async function save(entries){
    if(!actif()||!el.isConnected)throw Error('Session expirée. Rouvre la fiche.');
    const lignes=lignesFA365(entries,jambes,initial.aff);
    let rep;
    try{rep=await sb.rpc('enregistrer_carte_fa365',{p_lignes:lignes})}
    catch(e){throw Error(erreurFA365(e))}
    if(rep.error)throw Error(erreurFA365(rep.error));
    const ok=Array.isArray(rep.data)&&rep.data.length===lignes.length&&lignes.every(l=>
      rep.data.some(r=>r.id&&r.revision&&(r.vol_id===l.vol_id||l.alias&&r.vol_id===l.alias)));
    if(!ok)throw Error('Conflit de vérification. Actualise la fiche avant de poursuivre.');
    if(!actif()||!el.isConnected)return;
    ++faGeneration317;
    VRD=null;delete VC.vols;
    let frais;
    try{frais=await contexte324(ids)}catch{}
    if(!actif()||!el.isConnected)return;
    if(!frais||frais.erreur||frais.jambes.map(v=>v.id).join(',')!==fiche.dataset.vue324||
        !rep.data.every(r=>frais.alloc.some(a=>a.id===r.id&&a.revision===r.revision&&a.vol_id===r.vol_id))){
      throw Error('Carte enregistrée. Conflit à la relecture, actualise la fiche.');
    }
    const html=vue324(frais.jambes,frais.alloc,null);
    const message=lignes.every(l=>l.allocation_id)?'Carte mise à jour':lignes.length===2?'Carte rattachée aux deux vols':'Carte rattachée à '+lignes[0].numero;
    fiche.innerHTML='<div class="ok365" role="status">✓ '+E(message)+'</div>'+html;
    terminer();volActualiserVue();
  }
  el.retour365=()=>{if(!el.fermerApercu365?.())cancel()};
  mf.append(el);
  try{
    monterEditeur365(el,{...initial,save,cancel});
    mf.scrollTop=0;
    try{history.pushState({...history.state,carteFA365:true},'')}catch{}
  }catch(err){el.remove();toast('Impossible d’ouvrir le formulaire.');console.error(err)}
}
function retourFA365(){
  const el=document.querySelector('#md.on #mf>.editeur365');
  if(!el)return false;
  el.retour365();
  if(el.isConnected&&!history.state?.carteFA365){try{history.pushState({...history.state,carteFA365:true},'')}catch{}}
  return true;
}
// La fiche reste montée derrière le formulaire. Le retour n'efface pas les rapports.
document.addEventListener('click',e=>{
  if(e.target.id==='md'&&retourFA365())e.stopImmediatePropagation();
},true);
function importFA365(lignes){
  const uniques=new Map();
  for(const ligne of lignes){
    const code=faCode317(ligne.numero);
    const k=[ligne.jour,ligne.sens,code].join('|'),prev=uniques.get(k);
    const row={...ligne,numero:code};
    if(prev){
      if(['station','heure_prevue','heure_estimee','heure_reelle','poste','pbb','tapis','porte','comptoirs','statut']
         .some(ch=>String(prev[ch]??'').trim()!==String(row[ch]??'').trim()))
        throw Error('Deux lignes différentes pour '+code+' ('+ligne.sens+' · '+ligne.jour+'). Corrige le doublon dans le fichier.');
    }else uniques.set(k,row);
  }
  return [...uniques.values()];
}
let retourInterne365=false;
window.addEventListener('popstate',e=>{
  if(retourInterne365||retourFA365()){retourInterne365=false;e.stopImmediatePropagation()}
},true);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&retourFA365()){e.preventDefault();e.stopImmediatePropagation()}
},true);
