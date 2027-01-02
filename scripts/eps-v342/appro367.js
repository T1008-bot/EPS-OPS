/* Magasins · le bon d'origine reste commun à la Ville et à la réserve. */
function apActions367(mid){
 const ville=sendAllowed366(), entree=!VUE&&MVW.includes(ME.role)&&!SVM.includes(ME.role)&&ME.role!=='responsable_comptabilite';
 const btn=(a,t,x='')=>`<button type="button" class="btn ${x}" data-a="${a}">${t}</button>`;
 return `<div class="apActions367">
 ${ville&&mid!==1?btn('apNeed367','Servir un besoin','p')+btn('dotnew','Envoi libre')+btn('apCity367','Entrée Ville'):''}
 ${mid!==3?btn('rxOpen','Réceptionner',!ville?'p':'')+(!VUE?'<button type="button" class="btn" data-a="bnew" data-m="1">Nouveau besoin</button>':'')+(entree?btn('apLocal367','Entrée locale'):''):''}
 ${btn('apList367','Suivi des envois')}</div>`;
}
const apAllowed367=()=>DOT_REC.includes(ME.role)&&!!dotMag(1);
const apBtn367=(id,txt)=>`<button type="button" class="btn" data-apbon="${Number(id)}">${txt}</button>`;
async function apList367(){
 const uid=UID, page=NAV;
 mdOpen(`<div id="apList367"><div class="row"><h2>Suivi des envois</h2><button class="btn" id="apDone367" type="button">← Retour</button></div><div class="m">Magasin Ville → Réserve extérieure</div><div id="apBody367" role="status">Chargement des bons…</div></div>`);
 const host=$('#apBody367');$('#apDone367').onclick=mdClose;
 try{
  const {data,error}=await sb.rpc('appro_ouverts367');if(error)throw error;
  if(!host.isConnected||uid!==UID||page!==NAV)return;
  const items=data||[];
  host.innerHTML=apActions367(0)+`<div class="svt">Bons en cours · ${items.length}</div>`+
   (items.map(x=>{
    const open=Object.entries(x.restant||{}).map(([a,q])=>{const ar=dotArt(a);return E(ar?.nom||'Article '+a)+' · '+E(nf(q)+' '+(ar?.unite||''))});
    const st=x.statut==='en_transit'?(x.rang?'Solde en route':'En transit'):DOT_ST[x.statut]?.[0]||x.statut;
    return `<section class="rxLine"><div class="row"><b>${E(x.numero)}</b><span class="bd ${x.ecarts?'warn':'info'}">${x.ecarts?'Écart à traiter':E(st)}</span></div>
      <div class="m">${E(x.eb||'Envoi libre')} · ${x.rang} décharge${x.rang>1?'s':''}</div>
      ${open.length?`<div class="apRemain367">${x.statut==='en_transit'?'À recevoir':'À expédier'} · ${open.join(' / ')}</div>`:''}
      ${apBtn367(x.id,x.ecarts?'Ouvrir les écarts':x.statut==='en_transit'&&rxSign()?(x.rang?'Recevoir le solde':'Réceptionner et décharger'):'Ouvrir le bon')}</section>`;
   }).join('')||'<p class="m">Aucun envoi en cours.</p>')+
   '<div class="apActions367"><button type="button" class="btn" id="apClosed367">Bons clôturés</button><button type="button" class="btn" data-a="rxJournal">Journal des stocks</button></div>';
  $('#apClosed367').onclick=()=>rxFolder('done');
  host.querySelectorAll('[data-apbon]').forEach(b=>b.onclick=()=>dotVoir(+b.dataset.apbon));
 }catch(e){if(host.isConnected)host.textContent=e.message||'Lecture indisponible.'}
}
Object.assign(ACT,{apList367,apOthers367:async()=>{if(!sendAllowed366())return;await dotLoad();if(sendAllowed366())dotForm(null,null,true);},apNeed367:()=>sendNeeds366(),apCity367:()=>!VUE&&supplyOpen366(3),apLocal367:()=>!VUE&&supplyOpen366(1)});
const apMotifs367={attente:'Le reste arrive plus tard',manquant:'Manquant à la livraison',refus:'Refusé ou abîmé',surplus:'Surplus isolé',conforme:'Conforme'};
const apDec367={reste_ville:'Resté en Ville',perte:'Perte constatée',retour:'Retour reçu en Ville',complement:'Confirmer le complément',comptage:'Erreur de comptage'};
function apIncoming367(d,a){
 return {...d,id:d.id+':v'+a.version,lignes:d.lignes.map(l=>({...l,expedie:l.acc,acc:+a.restant[l.a]||0})).filter(l=>l.acc>0)};
}
function apReceive367(d){
 const rows=d.lignes.map(l=>{
   let s=rxParts(d,l);
   const start=s.indexOf('<div class="rxParts">');
   return s.slice(0,start).replace('Expédié<br>','Attendu<br>')+
    `<label hidden class="apShort367">Quantité en moins<select class="apWhy367"><option value="">Préciser le motif…</option>${['attente','manquant','refus'].map(v=>`<option value="${v}">${apMotifs367[v]}</option>`).join('')}</select></label>
     <div class="apExtra367" hidden>Surplus isolé en réserve. Seule la quantité attendue entre en stock avant confirmation de Ville.</div>
     <details class="apParts367"><summary>Destination · Réserve extérieure</summary>`+s.slice(start).replace('</section>','</details></section>');
 }).join('');
 return `<div class="apRx367"><div class="apActions367"><button type="button" id="apAll367" class="btn">Tout conforme</button><button type="button" id="apEdit367" class="btn">Partiel ou écart</button></div>
 <div class="m">Vérifiez les quantités. Corrigez uniquement les lignes concernées.</div>${rows}</div>`;
}
function apBind367(orig,d,a){
 const base=rxBind(d),root=$('#mf'),rows=[...root.querySelectorAll('.apRx367 .rxEdit')];
 const syncState=()=>{
  const status=$('#drE');if(!status||status.value==='Articles endommagés')return;
  const changed=rows.some(r=>+r.querySelector('.dr').value!==+d.lignes.find(l=>l.a==r.dataset.art)?.acc);
  status.value=changed?'Écart de quantité':'Conforme';
 };
 const controls=rows.map(section=>{
  const l=d.lignes.find(x=>x.a==section.dataset.art),input=section.querySelector('.dr'),reason=section.querySelector('.apWhy367');
  const update=()=>{
   const small=input.value!==''&&+input.value<l.acc;
   section.querySelector('.apShort367').hidden=!small;
   section.querySelector('.apExtra367').hidden=!(+input.value>l.acc);
   if(!small)reason.value='';syncState();
   const other=[...section.querySelectorAll('.rxMode')].some(m=>m.value!=='ext');
   section.querySelector('.apParts367 summary').textContent=other?'Affectation personnalisée':'Destination · Réserve extérieure';
  };
  section.addEventListener('input',update);section.addEventListener('change',update);update();
  return {section,l,input,reason}
 });
 $('#apAll367').onclick=()=>{
  for(const {section,input,l} of controls){
   input.value=l.acc;input.dispatchEvent(new Event('input',{bubbles:true}));
   if(section.querySelectorAll('.rxN').length>1)section.querySelector('.apParts367').open=true;
  }
  $('#drE').value='Conforme';$('#drE').dispatchEvent(new Event('change',{bubbles:true}));
  toast('Quantités conformes. Vérifiez les affectations avant de signer.')
 };
 $('#apEdit367').onclick=()=>{const field=controls[0]?.input;field?.focus();field?.select()};
 return {clear:base.clear,read(){
   const z=base.read();
   for(const {l,reason,section} of controls){
    const line=z[l.a];
    if(line.recu<l.acc&&!reason.value){reason.focus();throw Error('Précisez le motif pour '+rxName(l))}
    if(line.recu>l.acc&&line.parts.some(p=>p.q>0&&p.mode!=='ext')){section.querySelector('.apParts367').open=true;throw Error('Isolez le surplus à la réserve pour '+rxName(l))}
    line.motif=line.recu<l.acc?reason.value:line.recu>l.acc?'surplus':'conforme';
   }
   for(const l of orig.lignes){
    if(!z[l.a])z[l.a]={recu:0,parts:[],detail:l.detail||''};
    z[l.a].version=a.version;
   }
   return z;
 }}
}
function apReview367(d,rec){
 return d.lignes.map(l=>{
  const v=rec[l.a],delta=rxRound(v.recu-l.acc);
  if(delta>0)return rxName(l)+' · '+nf(v.recu)+' / '+nf(l.acc)+' '+rxUnit(l)+' — Réserve '+nf(l.acc)+' · Surplus isolé '+nf(delta);
  return rxName(l)+' · '+nf(v.recu)+' / '+nf(l.acc)+' '+rxUnit(l)+(delta?' — '+apMotifs367[v.motif]+' ('+nf(Math.abs(delta))+')':'')+
   '\n'+v.parts.filter(p=>p.q>0).map(p=>'  '+rxPart(p)+' · '+nf(Math.min(p.q,l.acc))).join('\n')
 }).join('\n')
}
function apHistory367(d,a){
 if(!a)return '';
 const desc=(id,q)=>{const l=d.lignes.find(l=>+l.a===+id);return E(rxName(l)+' · '+nf(q)+' '+rxUnit(l))};
 const gaps=a.ecarts.map(g=>{
  const can=sendAllowed366()&&!g.decision;
  const opts=g.nature==='manquant'?['reste_ville','perte']:g.nature==='refus'?['retour']:['complement','comptage'];
  const content=g.decision?`<div class="m">${E(apDec367[g.decision])} · ${E(g.decide_nom)} · ${E(rxWhen(g.decide_le))}<br>${E(g.motif)}${g.impute?' · Besoin ajusté de '+nf(g.impute):''}</div>`:
    can?`<label>Justificatif de la décision<input class="apReason367" maxlength="380" placeholder="Contrôle effectué en Ville"></label><div class="apActions367">${opts.map(k=>`<button type="button" class="btn" data-dec367="${k}" data-rang="${g.rang}" data-art="${g.article}">${apDec367[k]}</button>`).join('')}</div>`:'<div class="m">Vérification en attente en Ville</div>';
  return `<section class="rxLine ${g.decision?'':'apWarn367'}"><b>${desc(g.article,g.quantite)}</b><div>${apMotifs367[g.nature]} · Décharge ${g.rang}</div>${content}</section>`;
 }).join('');
 const receipts=a.decharges.map(r=>`<details class="rxInfo apReceipt367"><summary>Décharge n° ${r.rang} · ${E(rxWhen(r.reception))}</summary>
  ${r.lignes.map(x=>`<div class="apLine367"><b>${desc(x.a,x.declare)}</b><br>Attendu ${nf(x.attendu)} · Accepté ${nf(x.credite)} · ${apMotifs367[x.motif]}<div class="m">${x.parts.filter(p=>p.q>0).map(p=>E(rxPart(p))+' · '+nf(p.q)).join(' / ')}</div></div>`).join('')}
  <div>${E(r.etat)} · ${E(r.observation||'')}</div>${dotSig('Décharge signée',/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(r.signature)?r.signature:null,r.nom,r.signe_le)}
  ${r.photo?`<button type="button" class="btn" data-photo367="${r.rang}">Justificatif</button>`:''}</details>`).join('');
 return `<div class="apHistory367">${gaps}${receipts}<div class="apActions367"><button class="btn" type="button" data-a="apList367">Suivi des envois</button>${d.besoin_id&&sendAllowed366()&&a.decharges.length?'<button class="btn" type="button" data-a="apNeed367">Besoins à compléter</button>':''}</div></div>`;
}
function apHistoryBind367(d,a){
 const area=$('#mf');
 area.querySelectorAll('[data-photo367]').forEach(b=>b.onclick=async()=>{
  const r=a.decharges.find(h=>h.rang==+b.dataset.photo367);
  if(!r?.photo?.startsWith('dotations/'))return toast('Justificatif indisponible');
  const {data}=await sb.storage.from('commandes-pj').createSignedUrl(r.photo,3600);
  if(data)window.open(data.signedUrl,'_blank','noopener');else toast('Photo non accessible')
 });
 area.querySelectorAll('[data-dec367]').forEach(b=>b.onclick=async()=>{
  const key=b.dataset.dec367,note=b.closest('section').querySelector('.apReason367').value.trim();
  if(note.length<2)return toast('Précisez le contrôle effectué.');
  const impact={complement:'Débiter Ville et créditer la réserve du surplus vérifié',comptage:'Annuler le surplus sans écriture de stock',perte:'Constater la perte sans recréditer Ville',retour:'Recréditer Ville après réception physique',reste_ville:'Recréditer Ville après vérification sur place'};
  if(!sendAllowed366()||!confirm(impact[key]+' pour '+d.numero+' ?'))return;
  const buttons=b.closest('section').querySelectorAll('button');buttons.forEach(t=>t.disabled=true);
  try{
   const {error}=await sb.rpc('appro_decider367',{p_id:d.id,p_rang:+b.dataset.rang,p_article:+b.dataset.art,p_action:key,p_motif:note});
   if(error)throw error;
   if(!b.isConnected)return;
   await dotLoad();draw();await dotVoir(d.id);toast('Décision enregistrée et stocks actualisés.');
  }catch(err){if(b.isConnected){buttons.forEach(t=>t.disabled=false);toast(err.message)}}
 });
}
