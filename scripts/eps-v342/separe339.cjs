'use strict';
// Étape de build sur le dossier dist généré. Les deux flux gardent leurs propres
// identifiants, règles d'accès, brouillons et validations.
const fs = require('node:fs');
const vm = require('node:vm');
const file = i => 'dist/eps-app-v266-'+i+'.js';
const code = new Map([1,2,4].map(i => [i, fs.readFileSync(file(i), 'utf8')]));
function edit(i, search, replacement) {
  const parts = code.get(i).split(search);
  if (parts.length !== 2) throw Error(file(i)+' · ancre ambiguë ou absente · '+search.slice(0,80));
  code.set(i, parts[0]+replacement+parts[1]);
}
function line(i, start, after) {
  const hits = code.get(i).split('\n').filter(l => l.startsWith(start));
  if (hits.length !== 1) throw Error(file(i)+' · ligne inattendue · '+start);
  edit(i,hits[0]+'\n',after ? after+'\n' : '');
}

// Fiche indépendante, en dehors de Rapports et des options Cargo.
// La lecture du document ne se fait qu'à l'ouverture explicite de la fiche.
function ficheControle339(jambes) {
  if (!CAB.writable() || VUE || !jambes.length) return '';
  return `<section aria-label="Fiche interne de nettoyage cabine" style="margin:10px 0 14px">
    <button type="button" class="btn" data-a="mat305" data-i="${E(jambes[0].id)}" data-ids="${E(ids324(jambes).join(','))}" style="width:100%;display:flex;align-items:center;gap:10px;justify-content:space-between;white-space:normal;text-align:left;line-height:1.3;padding:12px 14px;border-color:#adc8ea">
      <span style="display:grid;gap:4px"><b>Contrôle du matériel et personnel intervenant</b>
      <span class="m" style="font-weight:500">Nettoyage cabine · Fiche interne EPS · PDF</span></span>
      <span aria-hidden="true" style="color:var(--p);font-size:1.5rem">›</span>
    </button></section>`;
}
const entry = 'async function rapports324(jambes,all,tk,erreur){';
edit(1,entry,ficheControle339.toString()+'\n'+entry);
edit(1,'${CAB.writable()?`<button type="button" class="btn" data-a="mat305" data-i="${E(v.id)}">Contrôle du matériel</button>`:""}','');
edit(1,'${rapports}${messages}</div>','${rapports}${ficheControle339(jambes)}${messages}</div>');

// Le dispatching de manutention demeure dans ses tâches. Il ne décrit pas
// nécessairement les personnes qui ont nettoyé la cabine.
edit(2,'{ data: AL }, { data: TK2 }] = await Promise.all([sb.from("fo_rapports")','{ data: AL }] = await Promise.all([sb.from("fo_rapports")');
edit(2,', sb.from("taches").select("modele,agents_mobilises").or(ids.map(i => `modele.like.vm_dp:${i}%`).join(","))','');
line(2,'    const ag = (TK2 || []).flatMap(', '  }');
line(2,'<div class="card" style="margin:0"><b>Agents intervenants</b>');
edit(2,'c.agents ? "Agents intervenants : " + c.agents : "", ','');
line(2,'<div><div class="sec">Agents intervenants</div>');
line(2,'  texte("Agents intervenants",c.agents||"—");');
// Conserver la valeur historique, sans l'envoyer à Jotform ni la présenter
// comme un contrôle de cabine ou une signature d'un intervenant.
const form='  mdOpen(`<div class="row"><button type="button" class="btn" id="foBk">';
edit(2,form,'  const archive339=x.id&&c.agents?`<details class="card" style="margin:0"><summary>Ancien relevé de dispatching</summary><p class="m" style="white-space:pre-wrap;overflow-wrap:anywhere">${E(c.agents)}</p></details>`:"";\n'+form);
edit(2,'${body}`);\n  $("#foBk")','${body}${archive339}`);\n  $("#foBk")');

// Les anciens documents peuvent être liés au départ ou à un identifiant
// regroupé depuis par la synchronisation. Ne pas écraser deux fiches distinctes.
function choisirControle339(rows) {
  return new Promise(resolve => {
    const picker=document.createElement('dialog');
    picker.style.cssText=dialog.style.cssText+';padding:16px;width:min(440px,96vw)';
    picker.setAttribute('aria-label','Fiches de contrôle enregistrées');
    picker.innerHTML='<h2>Fiches de contrôle enregistrées</h2><p>Plusieurs fiches sont rattachées à cette rotation.</p>';
    let selected=null;
    function choice(text,value){
      const b=document.createElement('button');
      b.type='button'; b.className='btn'; b.textContent=text;
      b.style.cssText='width:100%;margin:5px 0;white-space:normal;justify-content:center';
      b.onclick=()=>{selected=value;picker.close()};
      picker.append(b);
    }
    for(const r of rows) {
      const d=r.doc;
      choice([d.num,d.day,d.time,d.reg,r.visa?'Signée':'Brouillon'].filter(Boolean).join(' · '),r);
    }
    choice('Annuler',null);
    picker.onclose=()=>{picker.remove();resolve(selected)};
    document.body.append(picker);
    picker.showModal();
  });
}
edit(4,'async function materiel(vid){',choisirControle339.toString()+'\nasync function materiel(vid,ids=[]){');
edit(4,'  r=await rpcMat(\'lire\');',`  const candidates=[...new Set([vid,...ids].filter(Boolean))];
  const rows=(await Promise.all(candidates.map(async id=>{
   const {data,error}=await sb.rpc('eps_controle_cabine',{op:'lire',vid:id,p:{}});
   if(error)throw Error(error.code==='P0001'?error.message:'Impossible de charger les fiches de contrôle.');
   return data?.doc?{...data,vol:id}:null;
  }))).filter(Boolean);
  if(owner!==UID||VUE||!CAB.writable())return;
  r=rows.length>1?await choisirControle339(rows):rows[0];
  if(rows.length&&!r || owner!==UID || VUE || !CAB.writable())return;
  if(r)vid=r.vol;`);
edit(4,'mat305:b=>MAI303.materiel(b.dataset.i)','mat305:async b=>{if(b.disabled)return;b.disabled=true;try{await MAI303.materiel(b.dataset.i,(b.dataset.ids||"").split(","))}finally{b.disabled=false}}');
edit(4,"'Contrôle interne du matériel'","'Contrôle du matériel et personnel intervenant'");
edit(4,'<h1>Matériel cabine</h1>','<h1>Contrôle du matériel et personnel intervenant</h1>');
edit(4,'<button id="doc">PDF interne</button>','<button id="doc">PDF de la fiche</button>');
edit(4,'<summary>Intervenants · 11 places</summary>','<summary>Personnel intervenant · 11 places</summary>');
edit(4,'fieldset{padding:0;border:0;min-width:0}</style><main>','fieldset{padding:0;border:0;min-width:0}main h1{font-size:19px;line-height:1.2;letter-spacing:-.3px}.grid>*,.grid input,.mat input,.user input{min-width:0;max-width:100%;min-inline-size:0}.head button{flex:none}footer button{padding-inline:6px}select{font:inherit;padding:8px;max-width:100%}</style><main>');
edit(4,"'EPS - Matériel - '+x.num","'EPS - Contrôle matériel et personnel - '+x.num");
edit(4,"'materiel':'Matériel et intervenants'","'materiel':'Contrôle du matériel et personnel intervenant'");
edit(4,'id="org306" aria-label="Dossier"><option value="">Tous</option>','id="org306" aria-label="Dossier"><option value="">Tous</option><option value="materiel">Matériel et personnel</option>');
edit(4,'docs.filter(d=>(!filter||d.org===filter)&&','docs.filter(d=>(filter==="materiel"?d.nature==="materiel":!filter||d.org===filter)&&');

for(const [i,s] of code) new vm.Script(s,{filename:file(i)});
for(const [i,s] of code) fs.writeFileSync(file(i),s);
