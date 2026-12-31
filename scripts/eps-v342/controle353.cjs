'use strict';

// Avant d'envoyer une saisie à EPS, relire la fiche et les congés actifs.
// Une erreur de lecture ne constitue jamais un feu vert.
function cgRead353(c) {
  if (c.statut==='planifie' && !c.matricule) return {...c,statut:'en_attente',bloquant353:true,
    alerte353:'Aucun matricule actif rattaché. Vérifier l’effectif avant de planifier.'};
  return c;
}

function cgRisk353(row,agent,history) {
  if(!row.matricule || !agent || !agent.actif || !agent.equipe || agent.masque_listes
      || agent.interdit_service || agent.depart_a_confirmer || (agent.date_depart && agent.date_depart<row.date_fin))
    return {block:true,message:'Agent absent de l’effectif actif, départ signalé ou fiche incomplète.'};
  if(agent.date_embauche && agent.date_embauche>row.date_debut)
    return {block:true,message:'Le congé précède l’embauche.'};
  const other=history.filter(c=>String(c.id||'')!==String(row.id||'') || !c.id)
    .filter(c=>c.matricule===row.matricule && ['valide','planifie'].includes(c.statut));
  const conflict=other.find(c=>c.date_fin>=row.date_debut && c.date_debut<=row.date_fin);
  if(conflict)return {block:true,message:'Chevauchement avec le congé du '+fd(conflict.date_debut)+' au '+fd(conflict.date_fin)+'.'};
  if(row.type!=='annuel')return null;
  const yearLater=d=>{
    const y=+d.slice(0,4)+1;
    const leap=d.endsWith('-02-29') && new Date(Date.UTC(y,1,29)).getUTCMonth()!==1;
    return String(y)+(leap?'-02-28':d.slice(4));
  };
  const reasons=[];
  if(!agent.date_embauche)reasons.push('Ancienneté inconnue, date d’embauche manquante.');
  else if(row.date_debut<yearLater(agent.date_embauche))reasons.push('Moins de 12 mois depuis l’embauche du '+fd(agent.date_embauche)+'.');
  const close=other.filter(c=>c.type==='annuel' && c.date_debut<yearLater(row.date_debut) && yearLater(c.date_debut)>row.date_debut)
    .sort((a,b)=>b.date_debut.localeCompare(a.date_debut))[0];
  if(close)reasons.push('Moins de 12 mois d’écart avec le congé annuel du '+fd(close.date_debut)+'. Vérifier un report ou un reliquat.');
  return reasons.length?{block:false,message:reasons.join(' ')}:null;
}

async function cgCheck353(row,others=[],expectedName='') {
  if(!row.matricule)throw Error('Matricule introuvable. Vérifier le dossier RH.');
  const [person,prior]=await Promise.all([
    sb.from('agents').select('matricule,nom,actif,masque_listes,date_embauche,date_depart,interdit_service,depart_a_confirmer,equipe').eq('matricule',row.matricule).maybeSingle(),
    sb.from('conges').select('id,matricule,type,date_debut,date_fin,statut').eq('matricule',row.matricule).in('statut',['planifie','valide'])
  ]);
  if(person.error || prior.error || !Array.isArray(prior.data))throw Error('Contrôle RH indisponible. Actualisez puis réessayez.');
  const a=person.data;
  if(expectedName && a && cgName353(a.nom)!==cgName353(expectedName))throw Error('L’identité a changé. Vérifier le matricule.');
  const risk=cgRisk353(row,a,prior.data.concat(others));
  if(!risk)return row;
  if(risk.block || !['direction','responsable_ops','responsable_rh'].includes(ME.role))
    throw Error(risk.message+' Saisie suspendue pour contrôle RH.');
  const why=window.prompt(a.nom+' · '+row.matricule+' · '+fd(row.date_debut)+' – '+fd(row.date_fin)+'\n'+risk.message+
    '\nVérifiez le dossier. Pour confirmer cette exception, saisissez le motif. Annuler laisse le congé hors paie.');
  if(!why || why.trim().length<5)throw Error(risk.message+' Exception non confirmée. Aucune saisie.');
  return {...row,motif:[row.motif,'Exception confirmée par '+ME.nom+' · '+risk.message+' '+why.trim()].filter(Boolean).join(' · ')};
}


function cgName353(value) {
  return N(String(value || '')).replace(/[’'`‐‑-]/g,' ').trim().replace(/\s+/g,' ');
}

function cgMatch353(mat,nom) {
  // Un matricule erroné ne doit jamais être remplacé par celui d'un homonyme.
  const key=cgName353(nom);
  const hit=AG.filter(a=>mat ? String(a.matricule)===mat : key && cgName353(a.nom)===key);
  let reason='';
  if(hit.length!==1) reason=hit.length ? 'Plusieurs personnes correspondent' : mat ? 'Matricule absent de l’effectif' : 'Aucune correspondance dans l’effectif';
  else if(!hit[0].matricule || !hit[0].nom || hit[0].actif===false) reason='Fiche inactive ou incomplète';
  else if(key && key!==cgName353(hit[0].nom)) reason='Le nom et le matricule ne correspondent pas';
  if(reason) return {m:null,nom:nom || `Matricule ${mat}`,reason,input:mat};
  return {m:String(hit[0].matricule),nom:hit[0].nom,reason:'',input:mat};
}

function cgDate353(value) {
  if(value instanceof Date && !Number.isNaN(value.getTime())) return ymd(new Date(Date.UTC(value.getFullYear(),value.getMonth(),value.getDate())));
  if(typeof value==='number' && value>0 && value<100000) return ymd(new Date(Date.UTC(1899,11,30)+Math.floor(value)*864e5));
  const s=String(value||'').trim(), m=s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2}|\d{4})$/);
  const iso=m?`${m[3].length===2?'20':''}${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`:s;
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) && Number.isFinite(Date.parse(iso)) && new Date(iso).toISOString().slice(0,10)===iso ? iso : null;
}

function cgWait353(rows,agents,w) {
  if(!rows.length) return '';

  return `<section class="card" style="border-left:4px solid #d97706;overflow-wrap:anywhere">
    <h2>Congés en attente de confirmation · ${rows.length}</h2>
    <p class="m">Ces demandes sont exclues du planning, de l’appel et du calcul automatique de la paie.</p>
    ${rows.map(c=>{
      const person=agents[c.matricule]?.nom || c.nom_libre || 'Agent à identifier';
      const label=person+(c.matricule?' · '+c.matricule:'')+' · du '+fd(c.date_debut)+' au '+fd(c.date_fin);
      return `<div class="li" style="display:block">
        <div><b>${E(label)}</b></div>
        <div style="color:#8a4300;margin:4px 0">${E(c.alerte353 || 'Dossier à vérifier')}</div>
        ${c.motif ? `<div class="m">${E(c.motif)}</div>`:''}
        <div class="m">Corriger le dossier ou annuler ce congé. Aucune dérogation possible.</div>
        ${w?`<div class="row" style="justify-content:flex-start;flex-wrap:wrap;gap:6px;margin-top:6px">
          <button type="button" class="btn" data-a="cgst" data-i="${E(c.id)}" data-v="annule">Annuler le congé</button>
        </div>`:''}
      </div>`;
    }).join('')}
  </section>`;
}

function cgReport353(message,problems) {
  if(!problems.length) return toast(message);
  mdOpen(`<h2>${E(message)}</h2><div class="sc" style="max-height:55vh;overflow-wrap:anywhere">
    ${problems.map(line=>`<div class="li">${E(line)}</div>`).join('')}</div>
    <button type="button" class="btn p" id="cgdone353" style="margin-top:10px">Fermer</button>`);
  $('#cgdone353').onclick=mdClose;
}

async function cgResult353(query) {
  const {data,error}=await query.select('id,matricule,statut,date_debut,date_fin');
  if(error) throw error;
  if(!data?.length) throw Error('Aucun congé retourné. Actualisez la liste.');
  return data.map(cgRead353);
}

function cgWarn353(c) {
  return `Du ${fd(c.date_debut)} au ${fd(c.date_fin)} · En attente · ${c.alerte353 || 'Dossier à vérifier'}`;
}

function cgRows353(R) {
  const out=[];
  let h;
  R.forEach((r,i)=>{
    const t=r.map(cell=>N(String(cell||'')).replace(/[^a-z]/g,''));
    const d=t.findIndex(x=>/^(du|debut|datedebut|datededebut|datedepart|datededepart)$/.test(x));
    const f=t.findIndex(x=>/^(au|fin|datefin|datedefin)$/.test(x));
    const m=t.indexOf('matricule'), n=t.findIndex(x=>/^nom/.test(x));
    if((m>=0||n>=0) && d>=0 && f>=0) {
      h={d,f,m,n,fo:t.indexOf('fonction'),v:t.findIndex(x=>/^valide/.test(x)),p:t.indexOf('paiement')}; return;
    }
    if(!h)return;
    const nom=String(r[h.n]||'').trim(),mat=String(r[h.m]||'').trim();
    if((!mat&&!nom) || (!r[h.d]&&!r[h.f]&&!mat))return;
    const start=cgDate353(r[h.d]),end=cgDate353(r[h.f]),pay=cgDate353(r[h.p]);
    const invalid=(!start||!end||end<start)?'Dates absentes, invalides ou inversées':r[h.p]&&!pay?'Mois de paiement illisible':'';
    out.push({...cgMatch353(mat,nom),line:i+1,d:start,f:end,fo:r[h.fo]||null,p:pay,invalid,v:/^(✔|oui|x|1|true)$/i.test(String(r[h.v]||'').trim())});
  });
  return out;
}

function cgPreview353(out) {
  if(!out.length) return toast('Aucune ligne reconnue. Vérifiez les colonnes Matricule, Nom, Du et Au.');
  window.CGIMP=out.filter(x=>!x.invalid);
  const held=window.CGIMP.filter(x=>!x.m).length,invalid=out.length-window.CGIMP.length;
  mdOpen(`<div class="row"><h2>Import du planning · ${out.length} ligne(s)</h2><button type="button" class="btn" id="no">✕</button></div>
    ${invalid?`<div class="al">${invalid} ligne(s) à corriger avant import.</div>`:''}
    ${held?`<div class="al">${held} ligne(s) sans rattachement fiable seront mises en attente, hors paie et appel.</div>`:''}
    <div class="sc"><table><tr><th>Ligne</th><th>Matricule</th><th>Nom</th><th>Du</th><th>Au</th><th>Contrôle</th></tr>
    ${out.map(x=>`<tr><td>${x.line}</td><td>${E(x.m || x.input || '—')}</td><td>${E(x.nom)}</td><td>${x.d?fd(x.d):'—'}</td><td>${x.f?fd(x.f):'—'}</td>
    <td>${x.invalid?'Non importé · '+E(x.invalid):!x.m?'En attente · '+E(x.reason):x.v?'Validation à contrôler':'À contrôler'}</td></tr>`).join('')}
    </table></div><div class="row" style="justify-content:flex-end;gap:6px">
    <button type="button" class="btn" id="no2">Annuler</button>
    ${window.CGIMP.length?`<button type="button" class="btn p" data-a="cgimpok">Importer ${window.CGIMP.length} congé(s)</button>`:''}</div>`);
  $('#no').onclick=$('#no2').onclick=mdClose;
}

async function cgImport353(button) {
  const rows=window.CGIMP||[];
  if(!rows.length || button.disabled)return;
  button.disabled=true;
  const existing=new Map(),problems=[];
  let ok=0,held=0,dbl=0,failed=0;
  const key=(id,nom,date)=>JSON.stringify([id?String(id):cgName353(nom),date,!!id]);
  try {
    const dates=[...new Set(rows.map(r=>r.d))],ids=[...new Set(rows.map(x=>x.m).filter(Boolean))];
    // Un congé en attente compte pour la détection des doublons.
    for(const match of ['matricule','date_debut']) {
      const values=match==='matricule'?ids:dates;
      for(let i=0;i<values.length;i+=60){
        let query=sb.from('conges').select('matricule,nom_libre,date_debut,date_fin,statut').in(match,values.slice(i,i+60)).neq('statut','annule');
        if(match==='date_debut') query=query.is('matricule',null);
        const {data,error}=await query;
        if(error)throw error;
        for(const c of data||[]) existing.set(key(c.matricule,c.nom_libre,c.date_debut),cgRead353(c));
      }
    }
    for(const x of rows) {
      const k=key(x.m,x.nom,x.d),who=`Ligne ${x.line} · ${x.nom} · `;
      // Une ligne libre déjà mise en attente doit être traitée avant d'importer
      // le même congé avec un matricule ajouté dans une version ultérieure.
      const prev=existing.get(k)||existing.get(key(null,x.nom,x.d));
      if(prev){
        dbl++;
        if(prev.statut==='en_attente')problems.push(who+'Déjà enregistré · '+cgWarn353(prev));
        else if(prev.date_fin!==x.f)problems.push(who+'Date de fin différente. Vérifiez la fiche existante.');
        continue;
      }
      const row={matricule:x.m,date_debut:x.d,date_fin:x.f,type:'annuel',cree_nom:ME.nom,fonction_libelle:x.fo,
        statut:x.m?(x.v?'valide':'planifie'):'planifie',motif:'Import du planning · Ligne '+x.line,
        paiement_le:x.m?(x.p||(moisAvance349(x.d,'annuel')?moisAvance349(x.d,'annuel')+'-01':null)):null};
      if(!x.m) {
        row.nom_libre=x.nom;
        row.motif+=' · '+x.reason+(x.input?' · Matricule indiqué '+x.input:'');
      }
      try {
        const checked=row.matricule?await cgCheck353(row,[],x.nom):row;
        const [c]=await cgResult353(sb.from('conges').insert(checked));
        existing.set(k,c);
        if(c.statut==='en_attente') {held++;problems.push(who+cgWarn353(c));}
        else ok++;
      } catch(e) {failed++;problems.push(who+(e.message||'Échec de l’enregistrement'));}
    }
    window.CGIMP=[];
    mdClose();
    cgReport353([`${ok} planifié(s)`,held&&`${held} en attente`,dbl&&`${dbl} doublon(s)`,failed&&`${failed} refusé(s)`].filter(Boolean).join(' · '),problems);
    draw();
  } catch(e) {
    button.disabled=false;
    toast(e.message || 'Vérification des doublons impossible.');
  }
}

async function cgSave353(button,rows) {
  if(button.disabled)return;
  button.disabled=true;
  try {
    const reviewed=[];
    for(const row of rows){
      const expected=AG.find(x=>x.matricule===row.matricule)?.nom;
      reviewed.push(await cgCheck353({...row,statut:'planifie'},reviewed,expected));
    }
    const data=await cgResult353(sb.from('conges').insert(reviewed));
    mdClose();
    cgReport353('Congé enregistré',data.filter(c=>c.statut==='en_attente').map(cgWarn353));
    draw();
  } catch(e){
    button.disabled=false;
    window.alert(e.message || 'Échec de l’enregistrement du congé.');
  }
}

async function cgChange353(b) {
  const v=b.dataset.v;
  if(b.disabled || !['valide','annule'].includes(v)) return;
  if(v==='annule'&&!confirm('Annuler ce congé ?'))return;
  b.disabled=true;
  try {
    const change=v==='valide'?{statut:v,valide_par:UID,valide_nom:ME.nom,valide_le:new Date().toISOString()}:{statut:v};
    let previous;
    if(v==='valide'){
      const {data,error}=await sb.from('conges').select('*').eq('id',b.dataset.i).single();
      if(error || data?.statut!=='planifie')throw Error('Congé modifié. Rechargez le planning.');
      previous=data;
      const checked=await cgCheck353(data);
      if(checked.motif!==data.motif)change.motif=checked.motif;
    }
    let query=sb.from('conges').update(change).eq('id',b.dataset.i);
    if(previous)query=query.eq('statut','planifie').eq('matricule',previous.matricule).eq('date_debut',previous.date_debut).eq('date_fin',previous.date_fin).eq('type',previous.type);
    const [c]=await cgResult353(query);
    if(c.statut==='en_attente')cgReport353('Congé en attente',[cgWarn353(c)]);
    draw();
  } catch(e) {
    b.disabled=false;
    window.alert(e.message || 'Impossible de modifier le congé.');
    draw();
  }
}

function controle353(s) {
  const sub=(from,to)=>{
    if(s.split(from).length!==2) throw Error('Repère de contrôle absent ou ambigu '+from);
    s=s.replace(from,()=>to);
  };
  function block(start,end,to) {
    const i=s.indexOf(start), j=s.indexOf(end,i);
    if(i<0 || j<0)throw Error('Bloc de contrôle introuvable '+start);
    sub(s.slice(i,j),to);
  }
  const actives='.in("statut", ["planifie","valide"])';
  sub('.gte("date_fin",day).neq("statut","annule"),','.gte("date_fin",day)'+actives+',');
  sub('.gte("date_fin", j).neq("statut", "annule"); APCG','.gte("date_fin", j)'+actives+'; APCG');
  sub('.eq("matricule", mat).neq("statut", "annule")]);','.eq("matricule", mat)'+actives+']);');
  sub('.eq("type", "annuel").neq("statut", "annule").gte("date_debut", an','.eq("type", "annuel")'+actives+'.gte("date_debut", an');
  sub('.neq("statut", "annule").order("date_debut"), loadEJS()',actives+'.order("date_debut"), loadEJS()');
  sub('const man = [], net = [];\n  L.forEach(c =>', 'const man = [], net = [];\n  L.map(cgRead353).filter(c=>c.statut!=="en_attente").forEach(c =>');
  sub('w = CGW.includes(ME.role), L = (data || [])','w = CGW.includes(ME.role), visibles353 = (data || []).map(cgRead353)');
  sub('  /* encadrement (responsable des opérations, superviseurs principaux, superviseurs) regroupé',`  const L=visibles353.filter(c=>c.statut!=="en_attente"), waiting353=visibles353.filter(c=>c.statut==="en_attente");
  /* encadrement (responsable des opérations, superviseurs principaux, superviseurs) regroupé`);
  sub('   + (Object.keys(G).length ? Object.entries(G).sort()', '   + cgWait353(waiting353,nm,w)\n   + (Object.keys(G).length ? Object.entries(G).sort()');
  block('    const nrm = x => N(String(x || "")).replace(/[^a-z]/g, ""), dte =',' } catch (x) { toast("Import impossible : "', '    cgPreview353(cgRows353(R));');
  block('  async cgimpok() { const L = window.CGIMP','  async cgxl() {','  cgimpok:cgImport353,\n  ');
  // Modifier manuellement le texte de recherche annule la sélection précédente.
  sub('agPick("#cga", "#cgab", () => setTimeout(calc, 0));','agPick("#cga", "#cgab", () => setTimeout(calc, 0)); $("#cga").addEventListener("input",()=>{delete $("#cga").dataset.m;});');
  sub('      if (!$("#cgrw").hidden && !$("#cgrl").checked) {', '      let remaining353;\n      if (!$("#cgrw").hidden && !$("#cgrl").checked) {');
  sub('const { error: e2 } = await sb.from("conges").insert({ matricule: m, date_debut: rd,','remaining353={ matricule: m, date_debut: rd,');
  sub('anticipe: false }); if (e2) return toast("Restant refusé : " + e2.message); }','anticipe: false }; }');
  sub('const { error } = await sb.from("conges").insert({ matricule: m, date_debut: d,','const first353={ matricule: m, date_debut: d,');
  sub('+$("#cgm").value }); if (error) return toast("Refusé : " + error.message); mdClose(); toast("Congé planifié"); draw(); };', '+$("#cgm").value }; return cgSave353($("#cggo"),remaining353?[first353,remaining353]:[first353]); };');
  block('  async cgst(b) { const v = b.dataset.v;', '\n});','  cgst:cgChange353');
  const helpers=[cgName353,cgMatch353,cgDate353,cgWait353,cgRead353,cgRisk353,cgCheck353,cgReport353,cgResult353,cgWarn353,cgRows353,cgPreview353,cgImport353,cgSave353,cgChange353];
  const mark='/* import d\'un planning de congés';
  sub(mark,helpers.join('\n\n')+'\n'+mark);
  return s;
}

module.exports=controle353;
