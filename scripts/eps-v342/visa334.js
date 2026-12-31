// Le responsable EPS est distinct des trois postes MAI du type Z.
// Sur B, le premier visa était déjà le visa EPS.
const estPng334=ink=>typeof ink==='string'&&ink.startsWith('data:image/png;base64,');
const responsable334=doc=>doc.type==='B'?doc.people[0]:doc.eps;
const reste334=doc=>doc.people.some(v=>!v.ink)||(doc.type==='Z'&&!!doc.eps&&!doc.eps.ink);
const horodate334=()=>new Date().toISOString().slice(0,16).replace('T',' ')+' UTC';
const nom334=()=>String(ME?.nom||'').trim().slice(0,70);
function brouillon334(){
 const z=d.type==='Z';
 if(z){
  d.team='';
  d.eps??={name:'',ink:null,at:''};
 }
 const e=responsable334(d);
 if(!e.ink&&!e.name?.trim())e.name=nom334();
 e.after=false;
 d.people.forEach((x,i)=>{if(z||i>0)x.after=!x.ink});
}
// Copie limitée au document courant. La signature personnelle reste dans le stockage privé.
async function fichierSignature334(){
 const image=await maSig();
 if(!image)throw Error('Aucune signature enregistrée sur ce compte. Signez dans le cadre ou enregistrez votre signature dans « Ma signature ».');
 const img=new Image();
 await new Promise((resolve,reject)=>{
  img.onload=resolve;img.onerror=()=>reject(Error('Signature illisible. Signez au doigt dans le cadre.'));
  img.src=image;
 });
 if(!img.naturalWidth||!img.naturalHeight)throw Error('Signature illisible.');
 const cv=document.createElement('canvas');cv.width=600;cv.height=192;
 const ctx=cv.getContext('2d',{willReadFrequently:true});
 const k=Math.min(588/img.naturalWidth,180/img.naturalHeight);
 const w=img.naturalWidth*k,h=img.naturalHeight*k;
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.fillStyle='#fff';ctx.fillRect(0,0,600,192);
 ctx.drawImage(img,(600-w)/2,(192-h)/2,w,h);
 const pixels=ctx.getImageData(0,0,600,192).data;
 let n=0;
 for(let i=0;i<pixels.length;i+=4)if(Math.min(pixels[i],pixels[i+1],pixels[i+2])<222)n++;
 if(n<12)throw Error('La signature enregistrée paraît vide. Signez au doigt dans le cadre.');
 const png=cv.toDataURL('image/png');
 if(!estPng334(png)||png.length>196608)throw Error('Le fichier de signature est trop volumineux. Signez au doigt dans le cadre.');
 return png;
}
function cadreEPS334(){
 return '<section class="eps334" id="zoneEPS334"><h2>Responsable EPS</h2>'+
 '<label>Nom et prénom<input id="nomEPS334" autocomplete="name" maxlength="70" value="'+esc(responsable334(d).name)+'" placeholder="Nom du responsable EPS"></label>'+
 '<div class="signHead334"><b>Signature EPS</b><button type="button" id="profilEPS334">Apposer ma signature</button></div>'+
 '<div id="dessinEPS334"><canvas id="traceEPS334" width="960" height="306" aria-label="Signer au doigt ou au stylet"></canvas></div>'+
 '<img id="imageEPS334" alt="Signature du responsable EPS" hidden>'+
 '<aside><small id="infoEPS334" role="status"></small><button type="button" id="effaceEPS334">Effacer</button></aside>'+
 '<div id="alerteEPS334" role="alert" class="erreur334"></div></section>';
}
function visaEPS334(){
 const x=responsable334(d),nom=$('nomEPS334'),profil=$('profilEPS334'),img=$('imageEPS334'),clearBtn=$('effaceEPS334'),err=$('alerteEPS334');
 let silent=false;
 const maj=()=>{
  const saved=estPng334(x.ink);
  nom.readOnly=saved;
  if(nom.value.trim())nom.removeAttribute('aria-invalid');
  if(x.ink)$('zoneEPS334').removeAttribute('aria-invalid');
  if(saved)img.src=x.ink;else img.removeAttribute('src');
  img.hidden=!saved;$('dessinEPS334').hidden=saved;
  profil.disabled=saved;
  clearBtn.disabled=!x.ink;
  $('infoEPS334').textContent=saved?'Signature de mon profil':x.ink?'Signature au doigt':'Signez au doigt ou au stylet';
  err.textContent='';refresh()
 };
 const record=(s)=>{
  x.ink=s||null;x.at=s?horodate334():'';x.mark=s?crypto.randomUUID():null;delete x.by;
  if(!silent){maj();schedule()}
 };
 const erase=pad($('traceEPS334'),estPng334(x.ink)?null:x.ink,record,()=>{
  if(!editable()||busy||estPng334(x.ink))return false;
  if(!nom.value.trim()){nom.focus();err.textContent='Saisissez le nom du responsable EPS.';return false}
  return true
 });
 function clear(){erase();maj()}
 clearBtn.onclick=clear;
 nom.oninput=()=>{
  if(nom.readOnly)return;
  x.name=nom.value;
  if(nom.value.trim())nom.removeAttribute('aria-invalid');
  if(x.ink)clear();else {err.textContent='';schedule()}
 };
 profil.onclick=async()=>{
  if(!editable()||busy||user!==UID)return;
  const snapshot=row,uid=UID,name=nom334();
  if(!name){err.textContent='Votre profil n’a pas de nom. Saisissez votre nom et signez au doigt.';return}
  if(x.ink&&!confirm('Remplacer la signature dessinée par votre signature enregistrée ?'))return;
  if(nom.value.trim()&&nom.value.trim()!==name&&!confirm('Apposer votre propre signature remplacera le nom par « '+name+' ». Continuer ?'))return;
  try{
   enable(false);err.textContent='';profil.textContent='Chargement…';
   const png=await fichierSignature334();
   if(uid!==UID||snapshot!==row||!editable()||!dialog.open||!nom.isConnected)return;
   silent=true;erase();silent=false;
   nom.value=x.name=name;
   record(png);
  }catch(e){if(uid===UID&&snapshot===row)err.textContent=e.message||'Impossible de lire la signature. Signez au doigt.'}
  finally{profil.textContent='Apposer ma signature';enable(true)}
 };
 maj();return clear;
}
function externe334(role,i){
 if(d.type==='B'&&i===0)return '';
 const x=d.people[i];
 return '<details class="externe334" '+(x.ink?'open':'')+'><summary>'+esc(role)+'<small id="ind'+i+'"></small></summary>'+
  (d.type==='B'?'<p>Je confirme que les opérations de nettoyage de type B ont été réalisées conformément au cahier des charges.</p>':'')+
  '<label>Nom et prénom<input id="n'+i+'" maxlength="55" value="'+esc(x.name)+'" placeholder="Nom du signataire"></label>'+
  '<canvas id="c'+i+'" width="960" height="306" aria-label="Signature '+esc(role)+'"></canvas><aside><small>Au doigt ou au stylet</small><button type="button" id="erase'+i+'">Effacer</button></aside></details>';
}
function visasExternes334(){
 return d.people.map((x,i)=>{
  if(d.type==='B'&&!i)return null;
  const nom=$('n'+i);
  const info=()=>{$('ind'+i).textContent=x.ink?'Signé':'Sur PDF'};
  const erase=pad($('c'+i),x.ink,s=>{
    x.ink=s||null;x.after=!s;x.at=s?horodate334():'';info();refresh();schedule()
   },()=>{
    if(!editable()||busy)return false;
    if(!nom.value.trim()){nom.focus();message('Renseignez le nom du signataire MAI.',true);return false}return true
   });
  nom.oninput=()=>{x.name=nom.value;if(x.ink)erase();else schedule()};
  $('erase'+i).onclick=erase;info();return erase
 });
}
function verifier334(){
 const bad=(el,txt)=>{
  if(el){
   el.setAttribute('aria-invalid','true');
   el.scrollIntoView({block:'center'});
   if(el.matches('input,textarea'))el.focus({preventScroll:true});
  }
  return txt;
 };
 root.querySelectorAll('[aria-invalid="true"]').forEach(el=>el.removeAttribute('aria-invalid'));
 const field=k=>root.querySelector('[data-f="'+k+'"]');
 const time=/^([01]\d|2[0-3]):[0-5]\d$/;
 if(!d.day||!field('day').validity.valid)return bad(field('day'),'Indiquez la date de l’intervention.');
 if(!/^5T-[A-Z0-9]{2,5}$/.test(d.reg))return bad(field('reg'),'Vérifiez l’immatriculation. Exemple « 5T-CLC ».');
 if(!d.plane.trim())return bad(field('plane'),'Indiquez le type d’appareil.');
 if(!time.test(d.start))return bad(field('start'),'Indiquez l’heure de début.');
 if(!time.test(d.end))return bad(field('end'),'Indiquez l’heure de fin.');
 if(!/^[1-9]\d{0,2}$/.test(d.staff))return bad(field('staff'),'Indiquez un nombre d’agents de 1 à 999.');
 if(d.type==='B'){
  if(!d.daily.trim())return bad(field('daily'),'Renseignez la référence DAILY.');
  if(!d.badge.trim())return bad(field('badge'),'Renseignez le numéro de badge.');
  if(!d.team.trim())return bad(field('team'),'Renseignez le prestataire ou l’agent de nettoyage.');
 }
 const g=d.answers.findIndex(a=>a.some(x=>!['OUI','NON','N/A'].includes(x)));
 if(g>=0){
  const block=$('count'+g).closest('details'),i=d.answers[g].findIndex(x=>!['OUI','NON','N/A'].includes(x));
  block.open=true;
  const group=block.querySelectorAll('.group')[i];
  return bad(group,'Choisissez une réponse pour le contrôle '+(i+1)+' de la rubrique '+sections[g]+'.')
 }
 const e=responsable334(d);
 if(!e.name?.trim())return bad($('nomEPS334'),'Saisissez le nom du responsable EPS.');
 if(!e.ink)return bad($('zoneEPS334'),'Le responsable EPS doit signer au doigt ou apposer sa signature enregistrée.');
 return '';
}
async function valider334(){
 if(!editable()||busy)return;
 const problem=verifier334();if(problem){message(problem,true);return}
 const original=row,uid=UID;
 try{
  enable(false);clearTimeout(timer);
  // Vérifier le rendu avant le verrouillage, puis employer le document daté retourné par EPS.
  const ready={...d,remise:'pdf'};
  const test=makePDF(await pdfDocumentA4(),ready,CAB.maiBrand(),false,reste334(ready)).output('blob');
  if(!test?.size)throw Error('Impossible de préparer le PDF.');
  if(!editable()||row!==original||UID!==uid||!dialog.open)return;
  await save(true);
  if(user!==UID||!dialog.open||row?.id!==original.id||editable())throw Error('Vérifiez l’état de la fiche avant de continuer.');
  show();message('Fiche validée. Votre PDF est prêt.');
 }catch(e){message(e.message||'Validation impossible. Réessayez.',true);return}
 finally{enable(true)}
 await fichier333();
}
