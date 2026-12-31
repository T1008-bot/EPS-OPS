// Vérification de l'instantané en base, sans déclencher d'appel radar additionnel.
let veille320=null,attente320=false,faTimer317=null,faGeneration317=0;
function etat320(v){
 return JSON.stringify([v.heure_prevue,v.heure_bloc_eps,v.heure_reelle,v.heure_estimee,v.phase,v.statut,
  v.fr24_reperes?.bloc,v.verif_le,v.numero,v.sens,v.immat,v.type_appareil,v.confirme]);
}
function memoriser320(vols,d,f,al){
 veille320={uid:UID,jour:VD,debut:new Date(+d-12*H).toISOString(),fin:new Date(+f+12*H).toISOString(),
  j0:ymd(+d-864e5),j1:ymd(+f+864e5),refs:new Map(vols.map(v=>[v.id,etat320(v)])),aff:empreinte323(al)};
}
const empreinte323=al=>(al||[]).map(a=>JSON.stringify([a.id,a.vol_id,a.importe_le,a.heure_prevue,a.heure_estimee,a.heure_reelle,a.tapis,a.porte,a.poste,a.pbb,a.comptoirs,a.statut])).sort().join();
function visible320(m){
 return ME&&NAV==="vols"&&VM==="prog"&&!document.hidden&&navigator.onLine!==false&&
 m===veille320&&m?.uid===UID&&m?.jour===VD;
}
async function verifier320(){
 const m=veille320,fiche=document.querySelector('#md.on [data-vue323]');
 if(attente320||document.hidden||!ME||navigator.onLine===false)return;
 if(!visible320(m)){if(fiche)faRefresh317();return}
 attente320=true;
 try{
  const [v,a]=await Promise.all([
   sb.from("vols_horaires_319").select("id,numero,sens,heure_prevue,heure_bloc_eps,heure_reelle,heure_estimee,phase,statut,fr24_reperes,verif_le,immat,type_appareil,confirme")
    .gte("heure_prevue",m.debut).lt("heure_prevue",m.fin),
   sb.from("allocation_vol").select("id,vol_id,importe_le,heure_prevue,heure_estimee,heure_reelle,tapis,porte,poste,pbb,comptoirs,statut").gte("jour",m.j0).lte("jour",m.j1)
  ]);
  if(!visible320(m))return;
  if((!v.error&&v.data&&(v.data.length!==m.refs.size||v.data.some(x=>m.refs.get(x.id)!==etat320(x))))||
     (!a.error&&a.data&&m.aff!==empreinte323(a.data)))faRefresh317();
 }catch{/* conserver le dernier instantané lisible */}
 finally{attente320=false}
}
setInterval(verifier320,60000);
function faRefresh317(){
 VRD=null;delete VC.vols;
 volActualiserVue();
 clearTimeout(faTimer317);
 const g=++faGeneration317;
 faTimer317=setTimeout(async()=>{
  if(!ME||document.hidden||navigator.onLine===false)return;
  const el=document.querySelector('#md.on [data-vue323]'),uid=UID;
  if(!el)return;
  const actif=()=>g===faGeneration317&&uid===UID&&el.isConnected&&el.closest('#md.on');
  try{
   const {jambes,alloc,erreur}=await contexte323(el.dataset.vue323.split(','));
   if(!actif())return;
   if(erreur||jambes.map(x=>x.id).join(",")!==el.dataset.vue323)throw Error("Lecture partielle");
   const ouvert=el.querySelector('details')?.open,scroll=$("#mf").scrollTop;
   el.innerHTML=vue323(jambes,alloc,null);
   el.querySelector('details').open=!!ouvert;
   $("#mf").scrollTop=scroll;
  }catch{
   if(actif()&&!el.querySelector('.faErr317'))el.insertAdjacentHTML('beforeend','<div class="al faErr317">Actualisation interrompue. Dernières données conservées.</div>');
  }
 },400);
}
