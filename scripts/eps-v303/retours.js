async function retours(){
 const id=row.id,section=$('retours'),request=async(action,document=null)=>{
  if(!section.isConnected||row?.id!==id||UID!==user)throw Error('Rouvrez la fiche.');
  const {data,error}=await sb.rpc('eps_retours_mai',{fid:id,action,document});
  if(error)throw error;
  return data;
 };
 try{
  const docs=await request('lire');
  if(!docs?.length||!section.isConnected)return;
  section.hidden=false;
  section.innerHTML='<h2>Pièces reçues par mail</h2><p>Vérifiez la pièce et le signataire. Cette copie est archivée séparément des signatures recueillies dans l’application.</p>';
  for(const file of docs){
   const block=document.createElement('div');
   block.innerHTML='<b>'+esc(roles.Z[file.poste])+'</b><p>'+esc(new Date(file.recu).toLocaleString('fr-FR'))+' · '+(file.relue?'Pièce validée':'À vérifier')+'</p><button>PDF reçu</button>'+(file.relue?'':' <button disabled>Valider la pièce</button>');
   const [dl,ok]=block.querySelectorAll('button');
   dl.onclick=async()=>{
    dl.disabled=true;
    try{
     const data=await request('pdf',file.id);
     if(!section.isConnected||UID!==user)return;
     const blob=new Blob([Uint8Array.from(atob(data),s=>s.charCodeAt(0))],{type:'application/pdf'});
     await pdfLivrer(blob,'Retour MAI - '+filename(d));
     if(ok)ok.disabled=false;
    }catch{message('Pièce indisponible.',true)}finally{dl.disabled=false}
   };
   if(ok)ok.onclick=async()=>{
    if(!confirm('Confirmez-vous avoir vérifié cette pièce et la signature du responsable ?'))return;
    ok.disabled=true;
    try{await request('valider',file.id);if(section.isConnected)await retours()}catch{ok.disabled=false;message('Validation impossible. Actualisez la fiche.',true)}
   };
   section.append(block);
  }
 }catch(e){if(section.isConnected&&e.code!=='42501')message('Retours par mail indisponibles. Actualisez la fiche.',true)}
}
