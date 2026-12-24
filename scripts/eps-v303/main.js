const MAI303=(()=>{
// SHARED303
const dialog=document.createElement('dialog');
dialog.style.cssText='border:0;padding:0;width:min(700px,100vw);max-width:100vw;max-height:100dvh;margin:auto;background:#f1f5fa;border-radius:16px';
dialog.setAttribute('aria-label','Nettoyage cabine MAI');
document.body.append(dialog);
const host=document.createElement('div');dialog.append(host);
const root=host.attachShadow({mode:'open'}),$=k=>root.getElementById(k),esc=escapeMAI;
root.innerHTML='<style>'+css303+'</style><main id="page"></main><footer id="bar"></footer>';
const label=t=>t==='B'?'B · Night Stop':'Z · Mensuel',status={brouillon:'Brouillon',attente:'Signature en attente',signe:'Signé'};
let row,d,user,dirty=false,busy=false,queue=Promise.resolve(),timer,rev=0,vis=0,openRequest=0;
const editable=()=>row?.etat==='brouillon'&&user===UID;
function message(s,bad=false){
 const x=$('notice');if(x){x.textContent=s;x.className=bad?'err':''}
}
async function rpc(op,p){
 const ctrl=new AbortController(),stop=setTimeout(()=>ctrl.abort(),22000);
 try{
  const {data,error}=await sb.rpc('eps_mai_fiches',{op,p}).abortSignal(ctrl.signal);
  if(error)throw Error(error.code==='P0001'||error.code==='42501'?error.message:'Connexion impossible. Rouvrez la fiche pour vérifier son état.');
  return data;
 }finally{clearTimeout(stop)}
}
function enable(v){
 busy=!v;
 $('page').inert=!v;$('bar').inert=!v;
}
function save(final=false){
 const snap=row;
 const run=async()=>{
  if(!snap||snap!==row||!editable()||(!final&&!dirty))return;
  const tag=rev;
  const updated=await rpc(final?'valider':'sauver',{id:snap.id,vol:snap.vol,version:snap.version,doc:JSON.parse(JSON.stringify(d))});
  if(snap!==row||UID!==user)return;
  snap.version=updated.version;
  if(tag===rev){
   dirty=false;
   if(final){row=updated;d=row.doc}
   else message('Brouillon enregistré');
  }
 };
 const p=queue.then(run);queue=p.catch(()=>{});return p;
}
function schedule(){
 if(!editable())return;
 rev++;dirty=true;
 clearTimeout(timer);message('Modifications en cours…');
 timer=setTimeout(()=>save().catch(e=>message(e.message,true)),1200);
}
function flush(){
 if(dialog.open&&dirty&&!busy&&editable()){clearTimeout(timer);save().catch(e=>message(e.message,true))}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});window.addEventListener('pagehide',flush);
function present(title,body,bar=''){
 $('page').innerHTML='<div class="head"><h1>'+title+'</h1><button id="close">Fermer</button></div>'+body;
 $('bar').innerHTML='<div id="notice" role="status"></div>'+bar;
 $('close').onclick=close;
 if(!dialog.open)dialog.showModal();host.scrollTop=0;dialog.scrollTop=0;
}
async function close(){
 if(busy)return;
 enable(false);clearTimeout(timer);
 try{
  if(editable()&&dirty)await save();
  dialog.close();row=null;d=null;vis++;openRequest++;
  if(user===UID&&typeof draw==='function')draw();
 }catch(e){
  message(e.message,true);
  if(confirm('L’enregistrement a échoué. Quitter et perdre les dernières modifications ?')){dialog.close();row=null;d=null;vis++}
 }finally{enable(true)}
}
dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
function start(k,vol=null){
 const now=new Date().toISOString().slice(0,10);
 const data={type:k,day:vol?.jour||now,reg:(vol?.immat||'5T-').toUpperCase(),plane:vol?.type||'',flight:vol?.num||'',badge:vol?.badge||'',daily:'',team:k==='B'?(vol?.agent||ME.nom||''):(vol?.team||''),staff:'',start:'',end:'',notes:'',
 answers:checks[k].map(a=>a.map(()=>'')),people:roles[k].map((_,i)=>({ink:null,after:false,at:'',name:k==='B'&&!i?(vol?.agent||ME.nom||''):''}))};
 return {id:crypto.randomUUID(),vol:vol?.id||null,version:0,doc:data,type:k,etat:'brouillon'};
}
async function open(id,k,vol){
 if(!CAB.writable()||busy)return;
 const seq=++openRequest;user=UID;
 try{
  if(!id&&vol?.id){const a=await rpc('liste',{vol:vol.id});id=a.find(x=>x.type===k)?.id}
  const found=id?await rpc('lire',{id}):start(k,vol);
  if(seq!==openRequest||UID!==user)return;
  row=found;d=row.doc;rev=0;dirty=false;vis++;show();
 }catch(e){toast(e.message)}
}
async function list(offset=0){
 if(!CAB.writable()||busy)return;
 const seq=++openRequest;user=UID;
 try{
  const rows=await rpc('liste',{debut:offset,taille:31});
  if(seq!==openRequest||UID!==user)return;
  row=null;d=null;
  present('Cabine MAI','<div class="grid"><button class="primary" id="newB">+ B · Night Stop</button><button class="primary" id="newZ">+ Z · Mensuel</button></div><h2 style="margin-top:18px">Fiches et brouillons</h2>'+
   rows.slice(0,30).map(x=>'<button class="item" data-id="'+esc(x.id)+'">'+label(x.type)+' · '+esc(x.immat)+'<small>'+esc(x.jour.split('-').reverse().join('/'))+' · '+status[x.etat]+'</small></button>').join('')+(!rows.length?'<p>Aucune fiche sur cette période.</p>':''),
   (offset?'<button id="prev">Précédent</button>':'')+(rows.length>30?'<button id="next">Suivant</button>':''));
  $('bar').hidden=!offset&&rows.length<=30;
  for(const k of ['B','Z'])$('new'+k).onclick=()=>open(null,k);
  root.querySelectorAll('[data-id]').forEach(el=>el.onclick=()=>open(el.dataset.id));
  if($('prev'))$('prev').onclick=()=>list(offset-30);
  if($('next'))$('next').onclick=()=>list(offset+30);
 }catch(e){toast(e.message)}
}
async function archive(depuis){
 if(!CAB.writable())return [];
 try{return (await rpc('liste',{depuis,taille:500})).map(x=>({k:'cabin',t:'MAI · '+label(x.type)+' · '+x.immat,d:x.maj,x:status[x.etat]+(x.numero?' · '+x.numero:''),b:x.etat==='brouillon'?'Reprendre':'Consulter',a:'data-a="m303voir" data-i="'+esc(x.id)+'"'}))}
 catch{return []}
}
function refresh(){
 const a=d.answers.flat();$('progress').textContent=a.filter(Boolean).length+' / '+a.length+' contrôles renseignés';
 d.answers.forEach((g,i)=>$('count'+i).textContent=g.filter(Boolean).length+' / '+g.length);
 $('duration').textContent=duration(d)||'—';
 $('status').textContent=d.people.filter(x=>x.ink).length+' / '+d.people.length+' signatures';
}
function signature(role,i){
 const x=d.people[i];
 return '<section><h3>'+role+'</h3>'+(!i||d.type==='Z'?'':'<p>Je confirme que les opérations de nettoyage de type B ont été réalisées conformément au cahier des charges.</p>')+
  '<label>Nom et prénom<input id="n'+i+'" maxlength="55" value="'+esc(x.name)+'" placeholder="Nom du signataire"></label>'+
  (d.type==='Z'?'<label class="defer"><input type="checkbox" id="later'+i+'" '+(x.after?'checked':'')+'>Signer après envoi</label>':'')+
  '<div class="waiting" id="pending'+i+'" hidden>Signature en attente</div><div id="pad'+i+'"><canvas id="c'+i+'" width="960" height="306" aria-label="Signature '+role+'"></canvas><aside><small id="mark'+i+'">Au doigt ou au stylet</small><button id="erase'+i+'">Effacer</button></aside></div></section>';
}
function editor(){
 const z=d.type==='Z',field=(k,l,t='text',limit=40)=>'<label>'+l+'<input data-f="'+k+'" type="'+t+'" value="'+esc(d[k])+'" maxlength="'+limit+'" '+(t==='number'?'min="1" max="999"':'')+'></label>';
 present('MAI · '+label(d.type),'<section><h2>Intervention</h2><div class="grid">'+field('day','Date','date')+field('reg','Immatriculation','text',8)+field('plane','Type d’appareil','text',15)+field('flight','Vol, si applicable','text',12)+(z?'':field('daily','Référence DAILY','text',23)+field('badge','N° de badge','text',15))+field('start','Début','time')+field('end','Fin','time')+field('team',z?'Prestataire / Équipe':'Prestataire / Agent')+field('staff','Nombre d’agents','number')+'</div><p>Durée calculée · <strong id="duration"></strong></p></section>'+
 '<h2 id="progress"></h2>'+checks[d.type].map((a,g)=>'<details><summary>'+sections[g]+'<small id="count'+g+'"></small></summary>'+a.map((q,i)=>'<div class="group"><span>'+q+'</span><div>'+['OUI','NON','N/A'].map((s,k)=>'<button data-g="'+g+'" data-i="'+i+'" class="'+(k===1?'bad ':'')+(s===d.answers[g][i]?'sel':'')+'">'+s+'</button>').join('')+'</div></div>').join('')+'</details>').join('')+
 '<section><label>Observations<textarea data-f="notes" rows="2" maxlength="'+(z?650:340)+'" placeholder="Anomalie constatée, objet trouvé…">'+esc(d.notes)+'</textarea></label></section>'+
 '<h2>'+(z?'Réception et témoignage conjoint':'Validation et témoignage')+'</h2>'+
 '<div class="hint">'+(z?'Responsable absent ? Cochez « Signer après envoi ». L’invitation sera envoyée si son adresse est configurée et la diffusion active. Sinon, partagez le lien depuis la fiche validée. ':'')+'Modifier les contrôles ou les informations de l’intervention efface les signatures.<div id="status"></div></div>'+
 roles[d.type].map(signature).join(''),'<button id="pdf">Aperçu PDF</button><button id="draft">Enregistrer</button><button id="submit" class="primary">Valider</button>');
 const clears=d.people.map((x,i)=>{
  const box=$('later'+i),name=$('n'+i);
  function sync(){$('pending'+i).hidden=!x.after;$('pad'+i).hidden=x.after;name.disabled=x.after;refresh()}
  const clear=pad($('c'+i),x.ink,s=>{x.ink=s||null;x.at=s?new Date().toISOString().slice(0,16).replace('T',' ')+' UTC':'';refresh();schedule()},()=>{
   if(!editable()||x.after||busy)return false;
   if(!name.value.trim()){name.focus();message('Renseignez le nom avant de signer.',true);return false}return true
  });
  $('erase'+i).onclick=clear;
  name.oninput=()=>{x.name=name.value;if(x.ink)clear();schedule()};
  if(box)box.onchange=()=>{
   if(box.checked&&x.ink&&!confirm('Effacer cette signature pour la recueillir après envoi ?')){box.checked=false;return}
   if(box.checked)clear();x.after=box.checked;sync();schedule()
  };
  sync();return clear;
 });
 function changed(){d.people.forEach((x,i)=>{if(x.ink)clears[i]()});refresh();schedule()}
 root.querySelectorAll('[data-f]').forEach(el=>el.oninput=()=>{
  if(el.dataset.f==='reg')el.value=el.value.toUpperCase().replace(/\s+/g,'');
  d[el.dataset.f]=el.value;changed()
 });
 root.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{
  const {g,i}=b.dataset;if(d.answers[g][i]===b.textContent)return;
  d.answers[g][i]=b.textContent;
  for(const a of b.parentNode.children)a.classList.toggle('sel',b===a);changed()
 });
 $('draft').onclick=async()=>{dirty=true;enable(false);clearTimeout(timer);try{await save()}catch(e){message(e.message,true)}finally{enable(true)}};
 $('submit').onclick=async()=>{
  try{
   const problem=issue();if(problem)return message(problem,true);
   enable(false);clearTimeout(timer);
   await preparePDF(false);
   if(!confirm('Valider cette fiche ? Les données seront verrouillées. La diffusion suivra vos réglages.')){if(dirty)schedule();return}
   await save(true);show();message('Rapport validé et enregistré.');
  }catch(e){message(e.message,true)}finally{enable(true)}
 };
 refresh()
}
function issue(){
 if(!d.plane.trim())return 'Précisez le type d’appareil pour le bilan mensuel.';
 if(!d.day||!/^5T-[A-Z0-9]{2,5}$/.test(d.reg)||!d.team.trim()||!d.start||!d.end||!/^[1-9]\d{0,2}$/.test(d.staff)||d.type==='B'&&(!d.daily.trim()||!d.badge.trim()))return 'Complétez la date, l’immatriculation 5T-, les horaires et les informations de l’intervention.';
 const g=d.answers.findIndex(a=>a.includes(''));
 if(g>=0){const el=root.querySelectorAll('details')[g];el.open=true;el.scrollIntoView({block:'start'});return 'Complétez les contrôles de la rubrique '+sections[g]+'.'}
 const i=d.people.findIndex(x=>!x.after&&(!x.name.trim()||!x.ink));
 if(i>=0){$('n'+i).scrollIntoView({block:'center'});return 'Nom et signature requis · '+roles[d.type][i]}
 return ''
}
async function preparePDF(draft){return makePDF(await pdfDocumentA4(),d,CAB.maiBrand(),draft)}
async function link(i){
 if(!confirm('Créer un lien personnel valable 7 jours pour '+roles.Z[i]+' ? Tout lien précédent de ce poste sera désactivé.'))return;
 const target=row;
 try{
  enable(false);
  const token=await rpc('lien',{id:target.id,poste:i});
  if(target!==row||user!==UID)return;
  const url='https://eps-ops-nkc.vercel.app/mai-signature.html#'+token;
  const input=$('url'+i);input.value=url;input.hidden=false;input.select();
  try{await navigator.clipboard.writeText(url);message('Lien copié. Transmettez-le uniquement au responsable concerné.')}
  catch{message('Copiez le lien et transmettez-le uniquement au responsable concerné.')}
 }catch(e){message(e.message,true)}finally{enable(true)}
}
function show(){
 $('bar').hidden=false;
 if(editable())editor();
 else{
  present('MAI · '+label(d.type),'<div class="tag">'+status[row.etat]+' · '+esc(filename(d))+'</div>'+readMAI(d)+
   (d.type==='B'?'<section>DAILY · '+esc(d.daily)+'<br>Badge · '+esc(d.badge)+'</section>':'')+
   '<section id="retours" hidden></section>'+roles[d.type].map((r,i)=>'<section class="links"><h3>'+r+'</h3>'+(d.people[i].after?'<div class="waiting">Signature en attente</div><button data-link="'+i+'">Créer et copier un lien de signature</button><input readonly hidden aria-label="Lien personnel" id="url'+i+'">':'<b>'+esc(d.people[i].name)+'</b><p>Signé le '+esc(d.people[i].at)+'</p>')+'</section>').join(''),
   '<button id="reload">Actualiser</button><button id="pdf" class="primary">PDF · Partager</button>');
  root.querySelectorAll('[data-link]').forEach(b=>b.onclick=()=>link(+b.dataset.link));
  $('reload').onclick=()=>open(row.id);if(d.type==='Z')retours();
 }
 $('pdf').onclick=async()=>{
  try{
   enable(false);const draft=editable(),p=await preparePDF(draft);
   const name=d.day&&/^5T-[A-Z0-9]{2,5}$/.test(d.reg)?filename(d):'MAI-'+d.type+'.pdf';
   await pdfLivrer(p.output('blob'),(draft?'Brouillon - ':'')+name);
  }catch(e){message(e.message||'PDF indisponible.',true)}finally{enable(true)}
 }
}
return {open,list,archive,materiel};
})();
Object.assign(ACT,{mat305:b=>MAI303.materiel(b.dataset.i),m303:b=>MAI303.list(),m303voir:b=>MAI303.open(b.dataset.i),m303vol:async b=>{
 const {data:v,error}=await sb.from('vols').select('id,numero,immat,type_appareil,heure_prevue,heure_reelle').eq('id',b.dataset.i).single();
 if(error||!v||CAB.keyOf(v.numero)!=='mai')return toast('Vol MAI introuvable.');
 const day=ymd(v.heure_reelle||v.heure_prevue);
 return MAI303.open(null,b.dataset.k,{id:v.id,num:v.numero,jour:day,immat:v.immat,type:v.type_appareil});
}});
