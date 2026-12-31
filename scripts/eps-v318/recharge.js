let demande318=false;
async function recharger318(b){
 if(demande318)return toast("Vérification déjà en cours.");
 const id=b.dataset.i||null;
 const original=b.textContent;
 demande318=true;
 b.disabled=true;b.textContent="Vérification…";
 let timer;
 try{
  const res=await Promise.race([
   sb.functions.invoke("fr24-live",{body:{vol_id:id}}),
   new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("timeout")),30000)})
  ]);
  const etat=res?.error?"erreur":res?.data?.etat;
  const messages={
   ok:id?"Vérification Flightradar24 terminée.":"Programme vérifié auprès de Flightradar24.",
   erreur:"Flightradar24 indisponible. Dernières données conservées.",
   partiel:"Vérification partielle. Certaines données restent à confirmer.",
   recent:"Vérification récente. Patientez 15 secondes avant une nouvelle demande.",
   absent:"Aucun nouvel horaire transmis par Flightradar24.",
   hors_plage:"Aucun vol à vérifier dans la période de suivi.",
   conflit:"L’heure saisie diffère du relevé radar. La saisie a été conservée."
  };
  if(NAV==="vols"&&VM==="prog"&&ME){
   VRD=null;delete VC.vols;
   if(!document.hidden&&!document.querySelector('#md.on'))await draw(1);
   else faRefresh317();
  }
  toast(messages[etat]||messages.erreur);
 }catch(e){toast(e.message==="timeout"?"Flightradar24 tarde à répondre. Les horaires restent à vérifier.":"Vérification interrompue. Contrôlez votre connexion.");}
 finally{
  clearTimeout(timer);demande318=false;
  if(b.isConnected){b.disabled=false;b.textContent=original;}
 }
}
