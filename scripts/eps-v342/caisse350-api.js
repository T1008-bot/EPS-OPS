// Le compte paie est commun à tous les sites. Depuis une autre rubrique,
// revenir à la grille mensuelle pour que le mois d'affectation reste visible.
async function openCaisse350(button){
  if(button.disabled||NAV!=='compta'||!cpRead339()||VUE)return;
  if(CPT==='paie'&&!CPY&&PSEL==='tout'&&cpVisible337())return editCaisse350(button);
  const uid=UID,mois=month342();
  button.disabled=true;
  try{
    await cpIdle337();
    if(uid!==UID||VUE||!cpRead339()||NAV!=='compta'||mois!==month342()||!button.isConnected)return;
    CPT='paie';CPY=false;PSEL='tout';PGO={};
    await draw();
    if(uid!==UID||VUE||!cpRead339()||NAV!=='compta'||mois!==month342())return;
    const btn=$('#openCaisse350');
    if(!btn||!cpVisible337())return toast('Rechargez le mois de paie pour afficher la caisse.');
    await editCaisse350(btn);
  }finally{button.disabled=false}
}

async function rpcCaisse350(mois,modification){
  const uid=UID,id=cpId337(),role=ME?.role;
  const check=()=>{
    if(!uid||uid!==UID||role!==ME?.role||!cpRead339()||VUE||CPY||PSEL!=='tout'||
        !cpVisible337()||id!==cpId337()||mois!==month342())
      throw Error('Rouvrez la situation globale du mois de paie.');
  };
  check();
  if(modification&&role!=='responsable_comptabilite')throw Error('Accès en consultation seule.');
  const {data,error}=await sb.rpc(modification?'paie_caisse_sauver350':'paie_caisse_lire350',{p_mois:mois,...modification});
  if(error)throw error;
  check();
  if(!data||data.mois!==mois||typeof data.version!=='string'||!/^\d+$/.test(data.version)||
    !Array.isArray(data.lignes)||typeof data.ferme!=='boolean'||typeof data.modifiable!=='boolean')
    throw Error('Données de caisse incomplètes. Rechargez le mois de paie.');
  return data;
}
function readCaisse350(mois){return rpcCaisse350(mois)}
function saveCaisse350(mois,version,lignes){return rpcCaisse350(mois,{p_version:version,p_lignes:lignes})}

// La lecture de la caisse doit réussir avant tout export mensuel global.
// Une panne de lecture ne doit jamais apparaître sous la forme d'un total nul.
async function annexesPaie350(mois){
  const [expenses,etat]=await Promise.all([readExpenses342(mois),VUE?null:readCaisse350(mois)]);
  return {expenses,etat};
}
Object.assign(ACT,{caisse350:openCaisse350});
