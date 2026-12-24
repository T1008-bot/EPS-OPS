async function materiel(vid){
 if(!CAB.writable()||VUE)return;
 const owner=UID;
 const rpcMat=async(op,p={})=>{
  const {data,error}=await sb.rpc('eps_controle_cabine',{op,vid,p});
  if(error)throw Error(error.code==='P0001'?error.message:'Impossible de charger ou d’enregistrer la fiche.');
  return data
 };
 let r,v;
 try{
  r=await rpcMat('lire');
  if(!r?.doc){
   const {data,error}=await sb.from('vols').select('id,numero,compagnie,immat,type_appareil,heure_prevue,heure_reelle').eq('id',vid).single();
   if(error||!data)throw Error('Vol non disponible.');
   v=data;
  }
 }catch(e){return toast(e.message)}
 if(owner!==UID||VUE)return;
 const t=v?.heure_reelle||v?.heure_prevue;
 const x=r?.doc||{num:v.numero,company:vCie(v),plane:v.type_appareil||'',reg:v.immat||'',day:ymd(t),time:hm(t).replace('h',':'),chef:ME.nom,signature:'',lost:'',notes:'',
 items:outil305.map(()=>({out:'',back:'',obs:''})),staff:Array.from({length:11},()=>({nom:'',badge:'',ink:''}))};
 let version=r?.version||0,done=!!r?.visa,dirty=false,running=false,timerMat,jobs=Promise.resolve(),seq=0;
 const box=document.createElement('dialog');box.style.cssText=dialog.style.cssText;box.setAttribute('aria-label','Contrôle interne du matériel');
 document.body.append(box);const host=document.createElement('div');box.append(host);
 const panel=host.attachShadow({mode:'open'}),q=k=>panel.getElementById(k);
 const inp=(o,name,k,type='text',max=40,attrs='')=>'<label>'+name+'<input '+attrs+' maxlength="'+max+'" type="'+type+'" data-o="'+o+'" data-f="'+k+'" value="'+esc(obj(o)[k])+'"></label>';
 function obj(o){return o==='base'?x:o[0]==='a'?x.staff[+o.slice(1)]:x.items[+o.slice(1)]}
 const sig=i=>'<canvas id="trace'+i+'" width="960" height="306" style="touch-action:none;width:100%" aria-label="Signature"></canvas>'+(done?'':'<button id="del'+i+'">Effacer le tracé</button>');
 panel.innerHTML='<style>'+css303+' .mat{display:grid;grid-template-columns:1fr 1fr;gap:7px}.mat label:last-child{grid-column:1/-1}.mat input{min-width:0}.mat label{margin:0}section h3{margin:3px 0}.user{display:grid;gap:8px;grid-template-columns:2fr 1fr}.user>*{min-width:0}details{background:white}fieldset{padding:0;border:0;min-width:0}</style><main><div class="head"><h1>Matériel cabine</h1><button id="quit">Fermer</button></div><div class="tag">Interne EPS · '+esc(x.num)+' · '+(done?'Visa enregistré':'Brouillon')+'</div><fieldset '+(done?'disabled':'')+'><section class="grid">'+
 inp('base','Compagnie','company')+inp('base','Vol','num','text',12,'readonly')+inp('base','Type d’appareil','plane','text',18)+inp('base','Immatriculation','reg','text',12)+inp('base','Date','day','date')+inp('base','Heure UTC','time','time')+'</section>'+
 '<details><summary>Matériel · 13 articles</summary><p>Ne renseignez que les articles utilisés. Saisissez 0 si aucun exemplaire n’est revenu.</p>'+
 outil305.map((v,i)=>'<section><h3>'+v+'</h3><div class="mat">'+inp('i'+i,'Sortie','out','text',3,'inputmode="numeric"')+inp('i'+i,'Retour','back','text',3,'inputmode="numeric"')+inp('i'+i,'Observation','obs','text',54)+'</div></section>').join('')+'</details>'+
 '<details><summary>Intervenants · 11 places</summary><datalist id="noms">'+AG.map(a=>'<option value="'+esc(a.nom)+'">'+esc(a.matricule)+'</option>').join('')+'</datalist>'+
 x.staff.map((s,i)=>'<section><div class="user">'+inp('a'+i,(i+1)+'. Nom','nom','text',55,'list="noms"')+inp('a'+i,'Badge','badge','text',14)+'</div><details><summary id="em'+i+'">Émargement'+(s.ink?' · signé':'')+'</summary>'+sig(i)+'</details></section>').join('')+'</details>'+
 '<section><label>Objets abandonnés ?<select id="lost" data-o="base" data-f="lost"><option value="">Choisir</option><option>Non</option><option>Oui</option></select></label><div id="notes">'+inp('base','Précisez les objets','notes','text',100)+'</div></section>'+
 '<section><h2>Visa du responsable</h2>'+inp('base','Chef d’équipe ou superviseur','chef','text',60)+sig(11)+'</section></fieldset></main>'+
 '<footer><div id="notice" role="status"></div><button id="doc">PDF interne</button>'+(done?'':'<button id="save">Enregistrer</button><button class="primary" id="final">Valider</button>')+'</footer>';
 q('lost').value=x.lost;q('notes').hidden=x.lost!=='Oui';
 function msg(s,bad=false){q('notice').textContent=s;q('notice').className=bad?'err':''}
 function storeMat(fin=false){
  clearTimeout(timerMat);
  const run=async()=>{
   if(done||(!fin&&!dirty))return;
   if(owner!==UID||VUE)throw Error('Session modifiée.');
   const tick=seq;
   const saved=await rpcMat(fin?'valider':'sauver',{doc:JSON.parse(JSON.stringify(x)),version});
   version=saved.version;done=!!saved.visa;
   if(tick===seq){dirty=false;msg(done?'Fiche signée et enregistrée':'Brouillon enregistré')}
  };
  const job=jobs.then(run);jobs=job.catch(()=>{});return job;
 }
 const clear=[];
 function change(visa=false){
  if(!visa&&x.signature){x.signature='';clear[11]();return}
  dirty=true;seq++;msg('Modifications en cours…');clearTimeout(timerMat);
  timerMat=setTimeout(()=>storeMat().catch(e=>msg(e.message,true)),1000);
 }
 for(let i=0;i<12;i++){
  const chef=i===11,s=chef?x:x.staff[i],k=chef?'signature':'ink';
  clear[i]=pad(q('trace'+i),s[k],ink=>{s[k]=ink;if(!chef)q('em'+i).textContent='Émargement'+(ink?' · signé':'');change(chef)},()=>!done&&!running&&owner===UID);
  if(!done)q('del'+i).onclick=clear[i];
 }
 panel.querySelectorAll('[data-f]').forEach(el=>el.oninput=()=>{
  if(done||running)return;
  const {o,f}=el.dataset,s=obj(o);s[f]=el.value;
  if(o[0]==='a'){
   if(s.ink)clear[+o.slice(1)]();
   if(f==='nom'){
    const a=AG.filter(t=>t.nom===s.nom);
    s.badge=a.length===1?String(a[0].badge||a[0].matricule||''):'';
    panel.querySelector('[data-o="'+o+'"][data-f=badge]').value=s.badge;
   }
  }
  if(f==='lost'){q('notes').hidden=x.lost!=='Oui';if(x.lost!=='Oui'){x.notes='';q('notes').querySelector('input').value=''}}
  change()
 });
 async function action(k){
  if(running||UID!==owner)return;
  running=true;host.inert=true;
  try{
   if(k==='pdf'){const p=controlePDF(await pdfDocumentA4(true),x,CAB.maiBrand(),done?'':'BROUILLON');await pdfLivrer(p.output('blob'),'EPS - Matériel - '+x.num.replace(/[^A-Z0-9-]/gi,'')+' - '+x.day+'.pdf',false);return}
   if(k==='final'&&!confirm('Valider le contrôle et verrouiller le visa ? Cette fiche reste interne à EPS.'))return;
   await storeMat(k==='final');
   if(k==='quit'||done){box.close();box.remove();if(done&&k==='final')toast('Contrôle interne signé et enregistré.')}
  }catch(e){msg(e.message,true);if(k==='quit'&&confirm('Échec de l’enregistrement. Quitter sans les dernières modifications ?')){box.close();box.remove()}}
  finally{running=false;host.inert=false}
 }
 box.oncancel=e=>{e.preventDefault();action('quit')};
 q('quit').onclick=()=>action('quit');q('doc').onclick=()=>action('pdf');
 if(!done){q('save').onclick=()=>action('save');q('final').onclick=()=>action('final')}
 const flushMat=()=>{if(document.hidden&&dirty&&!done&&!running)storeMat().catch(e=>msg(e.message,true))};document.addEventListener('visibilitychange',flushMat);box.onclose=()=>document.removeEventListener('visibilitychange',flushMat);box.showModal();
}
