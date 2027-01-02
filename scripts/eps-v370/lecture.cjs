'use strict';
const vm = require('node:vm');
module.exports = function lecture370(out,part){
  function file(k){
    const key='dist/eps-app-v266-'+k+'.js';
    let src=out[key];
    const once=(from,to,count=1)=>{
      if(src.split(from).length!==count+1)throw Error('Lecture RH · repère absent ou ambigu '+key+' '+from.slice(0,95));
      src=src.replaceAll(from,()=>to);
    };
    const block=(from,to,text)=>{
      const start=src.indexOf(from),end=src.indexOf(to,start);
      if(start<0||end<0)throw Error('Lecture RH · section introuvable '+from);
      once(src.slice(start,end),text);
    };
    return {once,block,save(){new vm.Script(src);out[key]=src;}};
  }
  const a=file(1),b=file(2),c=file(3);
  a.once('dmR.data || [] : null;', '(dmR.data || []).map(dmRead370) : null;');
  a.block('ch("dem", "🌴 Permissions et demandes"', ' : ""}${FC.fin ? ch("fin"', 'ch("dem", "📋 Demandes RH", dmFicheStat370(FC.dm))');
  a.once('(x.nature == "demande" ? "Demande : " : "Document : ") + DMT[x.type]', 'dmLabel370(x)');
  a.once('dmPer(x) ? " · " + dmPer(x)', 'dmSummary370(x) ? " · " + dmSummary370(x)');
  a.once('DMT[x.type]', 'dmLabel370(x)',3);
  a.once('sub("dem", "Permissions validées", FC.dm.filter(x => DMP.includes(x.type)', 'sub("dem", "Permissions validées", FC.dm.filter(x => dmPerm370(x.type)');
  a.save();

  b.once('id,ref,matricule,agent_nom,type,statut,date_debut,date_fin,created_at', 'id,ref,matricule,agent_nom,nature,type,sous_type_rh,regime_solde,nom_site_cible,service_cible,statut,date_debut,date_fin,created_at');
  b.once('Dm = (dem.data || []).filter(x => M.has(x.matricule))','Dm = (dem.data || []).filter(x => M.has(x.matricule)).map(dmRead370)');
  b.once('${E(String(x.type || "").replace(/_/g, " "))}${x.date_debut ? " · du " + fd(x.date_debut)',
    '${E(dmLabel370(x))}${x.type==="transfert"?" · "+E(dmLocation370(x,"cible")):""}${x.date_debut ? (x.type==="transfert"?" · Date souhaitée ":" · du ") + fd(x.date_debut)');
  b.save();

  if(!out['dist/eps-app-v266-3.js'].includes('function demQuick370('))throw Error('Exécuter demandes.cjs avant lecture.cjs');
  c.once('let DMO = null;',part('lecture.js')+'\nlet DMO = null, dmOpenCycle370=0;');
  c.once('const DMP = ["permission_depart", "permission_jours", "anticipation_conge"];',
         'const DMP = ["permission_depart", "permission_jours", "anticipation_conge", "conge_sans_solde"];');
  c.once('const dmLi = (d, nom) => { const m = dmManque(d)', 'const dmLi = (d, nom) => { d=dmRead370(d); const m = dmManque(d)');
  c.once('${d.objet ? `<div>${E(d.objet)}</div>` : ""}<div class="m">${E(dmPer(d))}${dmPer(d) ?',
         '${d.objet && !["transfert","conge_sans_solde"].includes(d.type) ? `<div>${E(d.objet)}</div>` : ""}<div class="m">${E(dmSummary370(d))}${dmSummary370(d) ?');
  c.once('function demListe(L) {','function demListe(L) {\n  L=L.map(dmRead370);');
  c.once('["💵 Avances sur salaire", L.filter', '["Transferts", L.filter(d=>d.type==="transfert"&&!["annulee","refusee"].includes(d.statut))],\n    ["💵 Avances sur salaire", L.filter');
  c.once('<h2>Permissions et demandes</h2>${DML.includes(ME.role) || DMRH.includes(ME.role) ?',
         '<h2>Demandes RH</h2>${!VUE && (DML.includes(ME.role) || DMRH.includes(ME.role)) ?');
  c.once('Permissions, prêts, avances sur salaire, anticipations de congé — touchez une demande pour signer, approuver ou valider.',
         'Ouvrez une demande pour consulter les informations, les signatures et les décisions.');
  c.once('.select("ref,type,statut,date_debut,date_fin").eq("matricule", mat).in("statut", ["en_attente", "validee"]).in("type", DMP)',
         '.select("ref,nature,type,sous_type_rh,regime_solde,statut,date_debut,date_fin").eq("matricule", mat).in("statut", ["en_attente", "validee"]).or("type.in.(permission_depart,permission_jours,anticipation_conge),sous_type_rh.eq.conge_sans_solde")');
  c.once('(a.data || []).forEach(d => add(d.date_debut, d.date_fin, `${DMT[d.type]}',
         '(a.data || []).map(dmRead370).filter(d=>DMP.includes(d.type)).forEach(d => add(d.date_debut, d.date_fin, `${dmLabel370(d)}');

  // Conserver le même document dans le détail, le dialogue de signature et le PDF.
  c.once('const { data: d, error } = await sb.from("demandes_agent").select("*").eq("id", id).maybeSingle();',
         'const cycle=++dmOpenCycle370, user=UID, role=ME.role, view=VUE;\n  const active=()=>cycle===dmOpenCycle370&&user===UID&&role===ME?.role&&VUE===view;\n  const { data: row370, error } = await sb.from("demandes_agent").select("*").eq("id", id).maybeSingle(); if(!active())return; const d=dmRead370(row370);');
  c.once('DMO = { d, mat: mat || d.matricule }; DMB = null;','');
  c.once('const s = dmEtat348(d), m = dmManque(d), att =', 'if(!active())return;\n  DMO = { d, mat: mat || d.matricule }; DMB = null;\n  const s = dmEtat348(d), m = dmManque(d), att =');
  c.once('E(DMT[d.type])','E(dmLabel370(d))',4);
  c.block('${d.objet ? `<div class="li"><div>Objet</div>', '${d.motif ? `<div class="li"><div>Motif</div>', '${dmDetails370(d)}\n');
  c.block('${d.type == "justificatif" && d.integre_le ?', '${d.type == "permission_depart" && d.statut == "validee"', '${dmInt370(d)?`<div class="m">${E(dmInt370(d))}</div>`:""}');
  c.once('d.statut == "validee" && ["permission_jours", "anticipation_conge"].includes(d.type) && dmFin(d) >= today() && (DML.includes(ME.role) || DMRH.includes(ME.role))','dmExtend370(d)');
  c.once('demprol() { const d = DMO.d; demNew(', 'demprol() { const d = DMO.d; if(!dmExtend370(d)||!DML.includes(ME.role))return; demNew(');
  c.once('demret() { const d = DMO.d; ask(', 'demret() { const d = DMO.d; if(!dmExtend370(d))return; ask(');
  c.once('if (!q.j || q.j > dmFin(d))', 'if(!dmExtend370(d)||DMO?.d!==d)return; if(q.j && q.j<d.date_debut)return toast("La reprise ne peut pas précéder le début de la période."); if (!q.j || q.j > dmFin(d))');
  c.once('Date de reprise (premier jour de travail ; fin prévue le ${fd(dmFin(d))})`, t: "date", v: today()', 'Premier jour de reprise · fin prévue le ${fd(dmFin(d))}`, t: "date", v: today()<d.date_debut?d.date_debut:today()');
  c.once('"Reprise enregistrée : situation et paie mises à jour"); demOpen(d.id)', '"Reprise enregistrée."); demOpen(d.id)');

  c.once('${q == "dg" ? `<div class="m">Prêt de', '${!demFinance328(d)?dmDetails370(d)+(d.motif?`<div style="overflow-wrap:anywhere"><b>Motif</b> · ${E(d.motif)}</div>`:""):""}\n${q == "dg" ? `<div class="m">Prêt de');
  c.block('${d.objet ? `<tr><td style="${td}">Objet', '<tr><td style="${td}">Motif</td>', '${dmDetails370(d,td)}');
  const team='<tr><td style="${td}">Équipe · service</td><td style="${td}">${E(equipeNomLong(a.equipe || ""))} · ${E(a.service || "")}</td></tr>';
  c.once(team,'${d.type==="transfert"?"":`'+team+'`}');
  c.once('(d.sig_sup_nom || d.lance_nom || "") + (d.sig_sup_le ?', 'E(d.sig_sup_nom || d.lance_nom || "") + (d.sig_sup_le ?');
  c.once('Document généré par EPS OPERTAIONS.', 'Document généré par EPS OPERATIONS.');
  c.once('dmy(d.transmis_rh_le) + "." : "Statut : " + (DMS[d.statut] || [d.statut])[0]', 'dmy(d.transmis_rh_le||d.val_le) + "." : "Statut · " + E((DMS[d.statut] || [d.statut])[0])');

  // Une absence pour congé sans solde reste un congé dans les deux appels.
  c.once('c||d?.type==="anticipation_conge"||st==="c"', 'c||dmLeave370(d)||st==="c"');
  c.once('const motif=plan==="j"?"Permission":asLabels[plan]||"";',
         'const motif=plan==="j"?"Permission":dmLeave370(d)?dmLeaveLabel370(d):c?.type==="sans_solde"?"Congé sans solde":asLabels[plan]||"";');
  c.once('lib: d.type == "anticipation_conge" ? "congé anticipé" : "permission", art: d.type == "anticipation_conge" ? "son congé anticipé" : "sa permission"',
         'lib: dmLeave370(d)?dmLeaveLabel370(d).toLowerCase():"permission", art: dmLeave370(d)?"son "+dmLeaveLabel370(d).toLowerCase():"sa permission"');
  c.once('return c ? { lib: "congé", art: "son congé", fin: c.date_fin } : null;', 'const lib=c?.type==="sans_solde"?"congé sans solde":"congé"; return c ? { lib, art:"son "+lib, fin: c.date_fin } : null;');
  c.once('const abs=d||c, cg=!d||d.type=="anticipation_conge";', 'const abs=d||c, cg=!d||dmLeave370(d);');
  c.once('const lib=d?(cg?"Congé anticipé":"Permission"):(CGT[c.type]||"Congé");', 'const lib=d?(cg?dmLeaveLabel370(d):"Permission"):(c.type==="sans_solde"?"Congé sans solde":CGT[c.type]||"Congé");');
  // cgPlan inclut déjà les congés sans solde. Ne changer ni les lignes ni les totaux.
  c.once('jours: n, val: c.statut == "valide", pay: c.paiement_le ?',
         'jours: n, val: c.statut == "valide", sansSolde370:c.type==="sans_solde", pay: c.paiement_le ?');
  c.once('x.val ? "✔" : null, x.pay ?', 'x.val ? "✔" : null, x.sansSolde370?"Sans solde":x.pay ?');
  c.once('const section = (titre, S) => {',
         'const section = (titre, S) => {\n    if(S.some(x=>x.sansSolde370))titre=titre.replace("Planning des congés annuels","Planning des congés");');
  c.save();
};
