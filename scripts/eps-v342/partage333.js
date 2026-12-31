// Le partage de fichiers sur iOS exige un geste immédiat. Préparer le PDF
// avant d'afficher les actions, sans enregistrer, valider ni inviter.
async function fichier333(){
 if(!row||busy||user!==UID)return;
 const current=row,canEdit=editable(),snap=JSON.parse(JSON.stringify(d)),aSigner=snap.people.some(x=>!x.ink);
 enable(false);
 try{
  const doc=makePDF(await pdfDocumentA4(),snap,CAB.maiBrand(),canEdit&&!aSigner,aSigner);
  if(user!==UID||row!==current||!dialog.open)return;
  const blob=doc.output('blob');
  if(!blob.size)throw Error('PDF vide. Réessayez.');
  const reg=(snap.reg||'').replace(/[^a-zA-Z0-9-]/g,'');
  const nom=aSigner?['MAI',snap.type,reg==='5T-'?'':reg,(snap.day||'').split('-').reverse().join('-'),'à signer'].filter(Boolean).join(' - ')+'.pdf':
    (canEdit?'Brouillon - ':'')+(snap.day&&/^5T-[A-Z0-9]{2,5}$/.test(snap.reg)?filename(snap):'MAI-'+snap.type+'.pdf');
  let payload;
  try{
   const files=[new File([blob],nom,{type:'application/pdf'})];
   if(typeof navigator.share==='function'&&navigator.canShare?.({files}))payload={files,title:nom};
  }catch{}
  const box=document.createElement('dialog');
  box.setAttribute('aria-label',aSigner?'PDF à signer':'Rapport PDF');
  box.style.cssText='padding:0;width:min(410px,calc(100vw - 24px));max-width:100vw;max-height:95dvh;margin:auto;border:0;border-radius:18px;background:white;box-shadow:0 15px 50px #13294f3d';
  const holder=document.createElement('div');
  box.append(holder);
  const pane=holder.attachShadow({mode:'open'});
  const missing=snap.answers.flat().filter(x=>!x).length;
  const todo=aSigner?[!snap.team?.trim()?(snap.type==='B'?'prestataire':'équipe'):'',missing?missing+(missing>1?' contrôles':' contrôle'):''].filter(Boolean):[];
  pane.innerHTML='<style>'+css303+' :host{display:block;background:white;padding:16px}h1{font-size:20px}.act{display:grid;gap:9px;margin-top:15px}.tag{overflow-wrap:anywhere}.head{padding-top:0}p{line-height:1.4}#error{color:#922b21}</style>'+
   '<div class="head"><h1>'+(aSigner?'PDF à signer':'Rapport PDF')+'</h1><button id="stop333">Fermer</button></div>'+
   '<div class="tag">'+esc(nom)+'</div>'+
   (aSigner?'<p>Complétez les champs avant la première signature. Chaque signataire enregistre le même fichier et le transmet au suivant.</p>'+
     (todo.length?'<p><strong>À compléter</strong> · '+esc(todo.join(' et '))+'</p>':'')+
     '<small>Le PDF peut être joint à un mail. La fiche EPS reste inchangée. Les signatures externes restent dans le fichier.</small>':'')+
    '<div class="act"><button class="primary" id="get333">Télécharger le PDF</button>'+
    (payload?'<button id="give333">Partager le PDF</button>':'')+'</div><div id="error" role="alert"></div>';
  const get=k=>pane.getElementById(k);
  const ready=()=>{if(user===UID&&current===row&&dialog.open)return true;box.close();return false};
  get('stop333').onclick=()=>box.close();
  get('get333').onclick=async()=>{
   if(!ready())return;
   try{await pdfLivrer(blob,nom,false)}
   catch{get('error').textContent='Téléchargement indisponible. Réessayez.'}
  };
  if(payload)get('give333').onclick=async()=>{
   if(!ready())return;
   try{await navigator.share(payload)}
   catch(e){if(e?.name!=='AbortError')get('error').textContent='Partage indisponible. Téléchargez le PDF et joignez-le au message.'}
  };
  const dismiss=()=>box.close();
  dialog.addEventListener('close',dismiss,{once:true});
  box.onclose=()=>{dialog.removeEventListener('close',dismiss);box.remove()};
  document.body.append(box);box.showModal();
 }catch(e){message(e.message||'PDF indisponible.',true)}
 finally{enable(true)}
}
