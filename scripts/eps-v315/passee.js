// Complainte déjà envoyée. Les heures saisies sont celles de Nouakchott.
function hdInit315({root,get,more,urg,assign,test,save,review,txt}){
 const past=get("hdPast315"),panel=get("hdPanel315"),sent=get("hdSent315"),number=get("hdBdm315"),received=get("hdDate315"),notice=review.querySelector(".note274");
 const flight=get("hdFlight275").closest("label"),live=flight.nextElementSibling,when=get("s2cl"),normal=notice.textContent;
 const flag=get("s2t");
 let oldTime=when.value,previous="",oldUrgency="",oldTest=false;
 if(SGN.tache_id){past.closest("label").hidden=true;past.disabled=true;}
 const limits=()=>{
   sent.max=received.max=nowL(); received.min=sent.value; when.max=past.checked?sent.value:"";
   received.closest("label").hidden=!number.value.trim();
 };
 number.oninput=sent.oninput=limits;
 past.onchange=()=>{
   const active=past.checked;
   if(active&&flag?.checked){past.checked=false;return toast("Quittez le mode test avant d’ajouter une complainte passée.");}
   if(active){oldTime=when.value;oldUrgency=urg.value;oldTest=!!flag?.checked;}
   else previous=when.value;
   when.value=active?previous:oldTime;
   panel.hidden=!active; limits();
   for(const el of [live,flight,test,assign,get("hdUrg275")])if(el)el.hidden=active;
   if(flag)flag.checked=active?false:oldTest;
   urg.value=active?"":oldUrgency;
   more.querySelector("summary").textContent=active?"Zone, auteur et précisions":"Urgence, vol et autres précisions";
   get("hdWhat275").textContent=active?"Quel problème a été signalé ?":"Que faut-il signaler ?";
   txt.parentNode.firstChild.nodeValue=active?"Message déjà transmis ou résumé":"Message pour le Help Desk";
   notice.textContent=active?"Ce signalement sera ajouté à l’historique. Aucun message ne sera renvoyé.":normal;
   save.textContent=active?"Enregistrer dans l’historique":"Enregistrer la complainte";
 };
 return ()=>{
   if(!past.checked)return null;
   const envoi=sent.value,bdm=number.value.trim().toUpperCase(),retour=bdm&&received.value;
   if(!envoi||envoi>nowL()){toast("Indiquez la date et l’heure de l’envoi passé.");sent.focus();return false}
   if(when.value&&when.value>envoi){more.open=true;when.closest("details").open=true;when.focus();toast("Le constat doit précéder l’envoi ou avoir la même heure.");return false}
   if(bdm&&!/^(NKC-BDM-)?[0-9]{1,12}$/.test(bdm)){toast("Indiquez le numéro BDM ou laissez ce champ vide.");number.focus();return false}
   if(retour&&(retour<envoi||retour>nowL())){toast("Vérifiez la date de réception du BDM.");received.focus();return false}
   return {envoi,bdm,bdm_le:retour,canal:get("hdChannel315").value};
 };
}
async function hdSave315({saisie,b,de,zone,ca,cl,texte275,pda275}){
 const field=id=>$("#"+id).value.trim(),p=saisie.history315,review=$("#hdReview275"),close=$("#no");
 close.disabled=true;
 let data;
 try{
   const out=await sb.rpc("eps_hd_passee315",{p:{
     ...p,envoi:fromL(p.envoi),bdm_le:p.bdm_le?fromL(p.bdm_le):null,
     constat:fromL(cl||p.envoi),zone,categorie:ca,sous_categorie:pda275,
     objet:field("s2o"),description:de,message:texte275,auteur:field("s2ca"),source:field("s2so"),
     consequences:field("s2co"),intervention:field("s2i"),mesures:field("s2m")
   }});
   if(out.error||!out.data?.id)throw out.error||new Error("Vérifiez la liste avant de réessayer.");
   data=out.data;
 }catch(e){
   close.disabled=false;review.inert=false;b.disabled=false;b.textContent="Enregistrer dans l’historique";
   return toast(e.message||"Enregistrement non confirmé. Vérifiez la liste avant de réessayer.");
 }
 let warning="";
 if(saisie.ph.length){
   SO=data.id;b.textContent="Ajout des pièces…";
   try{await pjUpload(saisie.ph)}catch{warning=" · Vérifiez les pièces jointes."}
   for(const file of saisie.ph)if(file.u)URL.revokeObjectURL(file.u);
 }
 if(SGN!==saisie||!b.isConnected)return;
 mdClose();SGN={d:"",vols:[],ph:[]};
 try{
   await draw();
   if(SG.some(s=>s.id==data.id)&&!$("#md.on"))sigF(data.id);
 }catch{warning+=" Actualisez la liste pour afficher la fiche."}
 toast(data.ref+" · Enregistrée sans nouvel envoi"+warning);
}
