'use strict';

// Injecté dans la même portée que demOpen et le suivi de paie.
function dmEtat348(d) {
  if (d.type === 'justificatif' && d.statut === 'validee') {
    return [d.integre_le ? 'Validé · intégré à la paie' : 'Validé', 'ok'];
  }
  return DMS[d.statut] || [d.statut, 'info'];
}

async function dmRefresh348(uid) {
  if (uid !== UID || VUE) return;
  cpRev337++;
  cpError337 = true;
  const pages = ['eff', 'pres', 'presd', 'shift', 'compta'];
  for (const page of pages) {
    delete VC[page];
    try { localStorage.removeItem('vc_' + page + '_' + uid); } catch (_) {}
  }
  const nav = NAV;
  if (nav !== 'eff') await loadST().catch(() => {});
  // V.eff recharge déjà les pointages et les demandes dans sa première passe.
  if (uid === UID && !VUE && NAV === nav && pages.includes(nav) &&
      (nav !== 'compta' || CPT === 'paie')) await draw(1);
}

async function dmJustifier348(d, panel) {
  if (!panel || VUE || ME?.role !== 'responsable_ops' || d.type !== 'justificatif' || d.statut !== 'depose' || d.integre_le) return;
  const uid = UID, role = ME.role;
  const active = () => panel.isConnected && UID === uid && ME?.role === role &&
    !VUE && DMO?.d === d && $('#md.on');
  const retry = message => {
    if (!active()) return;
    panel.innerHTML = '<div class="al">' + E(message) + '</div><button type="button" class="btn">Actualiser le justificatif</button>';
    panel.querySelector('button').onclick = () => { if (active()) demOpen(d.id); };
  };
  const read = async jours => {
    const {data, error} = await sb.rpc('justificatif348', {
      p_id: d.id, p_confirmer: jours !== null, p_jours: jours
    });
    if (error || !data) throw Error();
    return data;
  };
  let result;
  try { result = await read(null); }
  catch (_) { return retry('Vérification des absences indisponible.'); }
  if (!active() || result.autorise !== true) return;
  if (result.integre) return retry('Ce justificatif a déjà été traité.');
  const {jours, clotures} = result;
  if (![jours, clotures].every(a => Array.isArray(a) && a.every(j => typeof j === 'string' && /^\d{4}-\d\d-\d\d$/.test(j)))) {
    return retry('Les dates n’ont pas pu être vérifiées.');
  }
  if (clotures.length) {
    panel.innerHTML = '<div class="al"><b>Paie clôturée</b> · ' + clotures.map(j => j.slice(5,7) + '/' + j.slice(0,4)).join(', ') +
      '<br>Validation bloquée. Contactez la comptabilité pour une régularisation.</div>';
    return;
  }
  if (result.conflit) {
    panel.innerHTML = '<div class="al">Une décision RH ou un pointage à vérifier concerne cette période. Vérifiez la fiche de l’agent avant de valider.</div>';
    return;
  }
  if (!jours.length) {
    panel.innerHTML = '<div class="m">Aucune absence non justifiée à régulariser sur cette période.</div>';
    return;
  }
  const dates = jours.map(fd).join(' · ');
  panel.innerHTML = '<section class="card" style="margin:8px 0;padding:12px;background:var(--pl)">' +
    '<b>Absences à justifier</b><div style="margin:5px 0">' + E(dates) + '</div>' +
    '<div class="m">La validation justifie uniquement ces absences et recalcule la paie.</div>' +
    '<button type="button" class="btn p" style="margin-top:10px">Valider le justificatif</button></section>';
  const button = panel.querySelector('button');
  button.onclick = async () => {
    if (!active() || button.disabled || !confirm('Valider le justificatif de ' + (d.agent_nom || d.matricule) +
        ' pour les absences suivantes et recalculer la paie ?\n' + dates)) return;
    button.disabled = true;
    const cancel = $('#mf [data-a="demann"]');
    if (cancel) cancel.disabled = true;
    let saved;
    try { saved = await read(jours); } catch (_) {}
    if (!saved?.integre || saved.autorise !== true) {
      return retry(saved?.clotures?.length ? 'Paie clôturée. Validation bloquée.' :
        'Validation non confirmée. Actualisez le justificatif pour vérifier les dates et son statut.');
    }
    if (active()) {
      const badge = $('#dmEtat348');
      if (badge) { badge.className = 'bd ok'; badge.textContent = 'Validé · intégré à la paie'; }
      cancel?.remove();
      panel.innerHTML = '<div class="m">Pointages et paie mis à jour.</div>';
      if (saved.modifies === jours.length) panel.firstChild.textContent += ' ' + dates;
    }
    dmRefresh348(uid).catch(() => {
      if (active()) toast('Validation enregistrée. Actualisez la page pour voir la mise à jour.');
    });
  };
}

module.exports = function justificatif348(source) {
  function change(from, to, count = 1) {
    if (source.split(from).length !== count + 1) throw Error('Repère EPS 348 inattendu ' + from);
    source = source.replaceAll(from, () => to);
  }
  change('s = DMS[d.statut] || [d.statut, "info"]', 's = dmEtat348(d)', 2);
  change('d.statut == "validee" && !d.rh_decision ?', 'd.nature == "demande" && d.statut == "validee" && !d.rh_decision ?');
  change('${d.statut == "validee" ? `<div class="m">Validée le', '${isDem && d.statut == "validee" ? `<div class="m">Validée le');
  change('${E(d.ref)} <span class="bd ${s[1]}">${s[0]}</span>', '${E(d.ref)} <span id="dmEtat348" class="bd ${s[1]}">${s[0]}</span>');
  change('${d.integre_le ? `<div class="m">✅ Intégrée', '${d.type == "justificatif" && d.integre_le ? `<div class="m">Pointages et paie mis à jour le ${dmy(d.integre_le)} à ${hm(d.integre_le)}${d.val_nom ? " par " + E(d.val_nom) : ""}.</div>` : d.integre_le ? `<div class="m">✅ Intégrée');
  change('<div class="svt">Pièces jointes (${(d.pj || []).length})', '${d.type === "justificatif" && d.statut === "depose" ? \'<div id="dmJust348" role="status"></div>\' : ""}\n<div class="svt">Pièces jointes (${(d.pj || []).length})');
  change('  const add = $("#dmadd");', '  dmJustifier348(d, $("#dmJust348"));\n  const add = $("#dmadd");');
  const marker = 'async function demOpen(id, mat) {';
  change(marker, [dmEtat348, dmRefresh348, dmJustifier348, marker].join('\n'));
  return source;
};
