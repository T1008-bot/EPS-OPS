// Les fiches de transit restent rattachées au vol et gardent leur propre grille PSQ-09.
async function transit333(day=new Date().toISOString().slice(0,10)){
 if(busy||!CAB.writable()||!dialog.open||user!==UID||row)return;
 const seq=++openRequest;
 const valid=()=>dialog.open&&user===UID&&seq===openRequest&&!row;
 const start=Date.parse(day+'T00:00:00Z');
 if(!Number.isFinite(start))return;
 present('A · Transit','<label>Date de l’intervention<input id="aDay" type="date" value="'+esc(day)+'"></label><p>Choisir un vol Mauritania Airlines. Une fiche existante s’ouvre sans créer de doublon.</p><div id="aRows" role="status">Chargement des vols…</div>','<button id="aBack">Retour aux rapports</button>');
 $('bar').hidden=false;
 $('aBack').onclick=()=>list();
 $('aDay').onchange=()=>{if($('aDay').value)transit333($('aDay').value)};
 try{
  const [vols,docs]=await Promise.all([
   sb.from('vols').select('id,numero,sens,heure_prevue,heure_reelle,phase,statut,source,fr24_reperes,immat,provenance_destination,rotation').ilike('numero','L6%').neq('statut','annule').gte('heure_prevue',new Date(start).toISOString()).lt('heure_prevue',new Date(start+86400000).toISOString()).order('heure_prevue'),
   sb.from('cabine_rapports').select('vol_id,numero,statut,jour,service:donnees->>service').ilike('numero','L6%').eq('jour',day)
  ]);
  if(!valid())return;
  if(vols.error||docs.error)throw Error();
  const flights=uniques324(vols.data||[]),reports=new Map((docs.data||[]).map(x=>[x.vol_id,x]));
  // Une intervention peut chevaucher minuit. Vérifier aussi les fiches liées
  // à ces vols quand leur date de travail diffère de celle du programme.
  const ids=ids324(flights).filter(id=>!reports.has(id));
  if(ids.length){
   const more=await sb.from('cabine_rapports').select('vol_id,numero,statut,jour,service:donnees->>service').in('vol_id',ids);
   if(!valid())return;
   if(more.error)throw Error();
   for(const x of more.data||[])reports.set(x.vol_id,x);
  }
  const choices=new Map();
  function add(id,v,r){
   if(!id||choices.has(id))return;
   const info=r?(r.service&&r.service!=='Transit'?r.service+' · ':'')+(r.statut==='fait'?'Consulter':'Reprendre le brouillon')+(r.jour!==day?' · '+r.jour.split('-').reverse().join('/'):''):'Ouvrir le type A';
   const dest=v?.provenance_destination?ap(v.provenance_destination):'';
   const route=v?(v.sens==='A'?(dest?dest+' → NKC':'Arrivée'):(dest?'NKC → '+dest:'Départ')):'';
   choices.set(id,'<button class="item" data-aid="'+esc(id)+'">'+esc([r?.numero||v.numero,route,v?.immat].filter(Boolean).join(' · '))+'<small>'+esc(info)+'</small></button>');
  }
  for(const v of flights){
   const linked=ids324([v]).filter(id=>reports.has(id));
   if(linked.length)for(const id of linked)add(id,v,reports.get(id));
   else add(v.id,v);
  }
  for(const [id,r] of reports)add(id,null,r);
  $('aRows').innerHTML=[...choices.values()].join('')||'<section>Aucun vol MAI pour cette date. Choisissez une autre date ou ajoutez le vol dans Vols.</section>';
  root.querySelectorAll('[data-aid]').forEach(el=>el.onclick=async()=>{
   if(!valid()||busy)return;
   enable(false);
   try{if(await CAB.open(el.dataset.aid,true)&&valid()){dialog.close();openRequest++}}
   finally{enable(true)}
  });
 }catch(e){
  if(!valid())return;
  $('aRows').innerHTML='<p>Impossible de charger le programme et les fiches.</p><button id="aRetry">Réessayer</button>';
  $('aRetry').onclick=()=>transit333(day);
 }
}
