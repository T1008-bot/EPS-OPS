function interne306(a){return /^(?:[a-z0-9._+-]+@eps\.mr|archiveseps@gmail\.com)$/i.test(a.trim())}
ACT.archives306=async()=>{
 if(!CAB.writable()||VUE||!UID)return;
 const owner=UID,box=document.createElement('dialog');
 box.setAttribute('aria-label','Archives PDF et statistiques');
 box.style.cssText='border:none;padding:0;border-radius:16px;max-width:100vw;width:min(710px,100vw);height:min(96dvh,920px);max-height:100dvh;margin:auto;background:#f0f5fc;color:#172e50';
 box.innerHTML='<style>dialog .a306{min-height:100%;font:15px/1.45 system-ui,sans-serif} .a306 .fix{position:sticky;top:0;background:#fff;padding:12px;z-index:2;border-bottom:1px solid #cedbf0}.a306 .tools{display:flex;align-items:center;gap:7px;justify-content:space-between}.a306 input,.a306 select,.a306 button,.a306 a{box-sizing:border-box;font:inherit;font-weight:650;padding:8px 10px;border:1px solid #c7d6eb;border-radius:10px;background:white;color:#194e90;min-height:40px;min-width:0;max-width:100%;text-decoration:none;cursor:pointer}.a306 button:disabled{opacity:.6}.a306 #org306{flex:1;width:42%}.a306 .mth{flex:1;width:50%;font-size:16px}.a306 article,.a306 details{background:white;border-radius:12px;margin:10px 12px;padding:14px;overflow-wrap:anywhere;border:1px solid #dde5f2}.a306 small{display:block;color:#4d6380;margin:4px 0;font-size:13px}.a306 summary{cursor:pointer;font-weight:750;color:#184a89}.a306 .txt{padding:12px 14px 0;color:#3e536d}.a306 h3{margin:14px 0 4px;font-size:16px}.a306 .kpis{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:8px}.a306 .kpis>div{padding:9px;border-radius:8px;background:#edf4ff}.a306 .kpis b{font-size:20px;color:#174b86}.a306 p{margin:.5em 0}.a306 .ln{display:flex;padding:7px 0;gap:9px;justify-content:space-between;border-bottom:1px solid #e1e9f4}.a306 .ln b{white-space:nowrap}.a306 .ok{color:#0d714d}.a306 .warn{color:#965411}.a306 .rowbtn{display:flex;gap:7px;flex-wrap:wrap;margin-top:8px}</style>'+
 '<div class="a306"><div class="fix"><div class="tools"><b>Rapports · Nettoyage</b><button id="end306">Fermer ✕</button></div><div class="tools" style="padding-top:9px"><button aria-label="Mois précédent" id="before306">‹</button><input class="mth" id="month306" type="month" aria-label="Mois"><button id="after306" aria-label="Mois suivant">›</button><button id="re306" type="button" aria-label="Actualiser">↻</button></div></div><div id="list306"></div></div>';
 document.body.append(box);box.showModal();
 const q=s=>box.querySelector('#'+s+'306'),month=q('month'),zone=q('list');
 const valid=()=>box.open&&owner===UID&&!VUE;
 box.onclose=()=>box.remove();q('end').onclick=()=>box.close();
 month.value=new Date().toISOString().slice(0,7);
 const names={'cabine':'Cabine EPS','mai-b':'B · Night Stop','mai-z':'Z · Mensuel','bilan':'Bilan mensuel EPS','retour':'Retour signé vérifié','materiel':'Matériel et intervenants','jotform':'Bon Jotform','site-fr':'Intervention · FR','site-en':'Intervention · EN'};
 let seq=0,filter='',search='';
 const show=(n,unite='')=>n==null?'—':String(n).replace('.',',')+unite;
 const metric=(title,n)=>'<div><b>'+E(String(n))+'</b><small>'+title+'</small></div>';
 async function load(){
  if(!valid()||!/^\d{4}-\d{2}$/.test(month.value))return;
  const key=++seq;
  zone.innerHTML='<div class="txt">Chargement…</div>';
  try{
   const {data,error}=await sb.rpc('eps_rapports306',{mois:month.value+'-01'});
   if(!valid()||key!==seq)return;
   if(error||!data)throw Error();
   const {stats:s,docs}=data;
   const groups=[data.mai,data.afro];
   const signed=groups.flatMap(g=>g.lignes).reduce((n,l)=>n+l.signes,0);
   const j=docs.filter(d=>d.nature==='jotform').length;
   const details=groups.map(g=>'<h3>'+E(g.org)+(g.org==='MAI'?' · Appareil et intervention':' · Appareil et compagnie')+'</h3><small>Signés / interventions</small>'+(g.lignes.map(l=>'<div class="ln"><span>'+E(l.avion)+' · '+E(l.categorie)+'</span><b>'+l.signes+' / '+l.total+'</b></div>').join('')||'<small>Aucune intervention interne.</small>')).join('');
   zone.innerHTML='<details id="stats306"><summary>Statistiques cabine · '+s.total+' intervention'+(s.total===1?'':'s')+' EPS</summary><div class="kpis">'+metric('Durée moyenne sur '+s.chronos+' fiche(s)',show(s.minutes,' min'))+metric('Signatures complètes',signed+' / '+s.total)+metric('Hors délai / avec limite',s.eligibles?s.hors+' / '+s.eligibles:'—')+metric('Dépassement cumulé',show(s.perdu,' min'))+'</div>'+details+
    '<h3>Bons Jotform · '+j+'</h3><small>Comptés à part. Une fiche et son bon peuvent décrire la même intervention.</small><small>Mois de l’intervention, hors brouillons. Les versions, pièces jointes et fiches de matériel ne sont pas des interventions supplémentaires. Les signatures comptées sont celles des formulaires EPS. Les retours par mail sont classés à part.</small></details>'+
    '<article><div class="tools"><select id="org306" aria-label="Dossier"><option value="">Tous</option>'+['MAI','Afroport','Désinfection','Camion balayeur','Autolaveuse'].map(v=>'<option>'+E(v)+'</option>').join('')+'</select><input id="search306" type="search" aria-label="Rechercher" placeholder="Vol, immat., type…" style="flex:1;width:50%"></div><small id="count306"></small></article><div id="files306"></div>';
   q('org').value=filter;q('search').value=search;
   function update(){
    filter=q('org').value;search=q('search').value;
    const rows=docs.filter(d=>(!filter||d.org===filter)&&[d.ref,d.org,d.nom,d.type,names[d.nature]].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
    q('count').textContent=rows.length+' document(s) · '+rows.filter(d=>d.nom).length+' PDF dans EPS · '+rows.filter(d=>d.drive).length+' sur Drive';
    const list=q('files');list.replaceChildren();
    for(const d of rows){
     const article=document.createElement('article');
     const version=docs.some(v=>v.nature===d.nature&&v.source===d.source&&v.rev!==d.rev);
     const state=d.drive?'Archivé sur Drive':d.nom?'Drive en attente':d.echec?'PDF à vérifier':'Préparation du PDF';
     article.innerHTML='<b>'+E(names[d.nature]||d.nature)+' · '+E(d.ref)+'</b><small>'+E(d.jour.split('-').reverse().join('/'))+' · '+E(d.org)+(d.type?' · '+E(d.type):'')+(version?' · v'+d.rev:'')+'</small><small class="'+(d.drive?'ok':'warn')+'">'+state+'</small>'+
     (d.nom?'<div class="rowbtn"><button>Télécharger le PDF</button>'+(d.drive?'<a rel="noopener noreferrer" target="_blank" href="https://drive.google.com/file/d/'+encodeURIComponent(d.drive)+'/view">Drive ↗</a>':'')+'</div>':'');
     const b=article.querySelector('button');
     if(b)b.onclick=async()=>{
      if(!valid()||b.disabled)return;b.disabled=true;b.textContent='Ouverture…';
      try{
       const r=await sb.rpc('eps_rapports306',{mois:month.value+'-01',document:d.id});
       if(!valid()||key!==seq||!article.isConnected)return;
       if(r.error||!r.data?.pdf)throw Error();
       const raw=atob(r.data.pdf);if(!raw.startsWith('%PDF-'))throw Error();
       const buf=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)buf[i]=raw.charCodeAt(i);
       await pdfLivrer(new Blob([buf],{type:'application/pdf'}),r.data.nom,false);b.textContent='Télécharger le PDF';
      }catch{b.textContent='Réessayer le téléchargement'}finally{b.disabled=false}
     };
     list.append(article)
    }
   }
   q('org').onchange=q('search').oninput=update;update();
  }catch{if(valid()&&key===seq)zone.innerHTML='<div class="txt">Chargement impossible. Utilisez le bouton ↻ pour réessayer.</div>'}
 }
 month.onchange=q('re').onclick=load;
 for(const [k,n] of [['before',-1],['after',1]])q(k).onclick=()=>{const d=new Date((month.value||new Date().toISOString().slice(0,7))+'-01T12:00:00Z');d.setUTCMonth(d.getUTCMonth()+n);month.value=d.toISOString().slice(0,7);load()};
 await load();
};
