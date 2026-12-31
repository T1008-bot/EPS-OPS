'use strict';

// Les alertes sans ligne suivent l'instantané affiché, jamais les lignes
// renvoyées au serveur pour comparer les montants avant le paiement.
function cpAlerts349(rows, warnings) {
  if (warnings !== undefined) {
    const values = Array.isArray(warnings) ? warnings.filter(a => typeof a === 'string' && a.trim()) : [];
    cpMissing349.set(rows, values);
    return rows;
  }
  return cpMissing349.get(rows) || [];
}

function cpFilter349(rows) {
  return cpAlerts349(rows.filter(pMatch), PSEL === 'tout' ? cpAlerts349(rows) : []);
}

function cpMerge349(target, item) {
  if (!item) return;
  const c = target.conge349 ||= {ajout:0, deduction:0, hausse_exclue:0, ecart_base:0, a_regulariser:0, libelle:'', alerte:null};
  for (const field of ['ajout','deduction','hausse_exclue','ecart_base','a_regulariser']) {
    c[field] = cpMoney337((+c[field] || 0) + (+item[field] || 0));
  }
  c.libelle = cpAmounts349(c);
  // Un seul montant cumulé par agent, y compris dans les exports annuels.
  c.alerte = [cpOtherAlerts351(c),cpOtherAlerts351(item),cpPending351(c)].filter(Boolean).join(' · ') || null;
}

function cpPending351(c) {
  return +c.a_regulariser > 0 ? 'Retenues à régulariser · ' + Number(c.a_regulariser).toLocaleString('fr-FR') + ' MRU' : '';
}

// Conserver les autres contrôles du serveur. Le montant structuré est présenté à part.
function cpOtherAlerts351(c) {
  const text = c.alerte || '';
  if (!(+c.a_regulariser > 0)) return text;
  return text.replace(/Retenues à régulariser\s*·\s*[\d.,\s]+\s*MRU\.?/gi,'')
    .split(' · ').map(x=>x.trim()).filter(Boolean).join(' · ');
}

function cpAmounts349(c) {
  const amount = v => Number(v).toLocaleString('fr-FR') + ' MRU';
  return [
    +c.ajout ? 'Salaires bruts de congé +' + amount(c.ajout) : '',
    +c.deduction ? 'Avances imputées −' + amount(c.deduction) : '',
    +c.hausse_exclue ? 'Augmentation exclue · ' + amount(c.hausse_exclue) : '',
    +c.ecart_base ? 'Écart de base sans incidence sur le congé · ' + amount(c.ecart_base) : ''
  ].filter(Boolean).join(' · ');
}

function cpLeaveLine349(c) {
  if (!c) return '';
  const lib = c.libelle || cpAmounts349(c);
  const pending = cpPending351(c), other = cpOtherAlerts351(c);
  if (!lib && !other && !pending) return '';
  return '<div class="m" style="margin-top:4px;white-space:normal;max-width:290px;min-width:150px;line-height:1.4;color:#175377">' +
    (lib ? E(lib) : '') +
    (pending ? '<div style="color:#8a4300;font-weight:700;margin-top:3px">' + E(pending) + '</div>' : '') +
    (other ? '<div style="color:#8a4300">' + E(other) + '</div>' : '') + '</div>';
}

function cpLeavePanel349(rows, payment = false) {
  const missing = cpAlerts349(rows);
  const review = r => !!r.conge349.alerte || +r.conge349.a_regulariser > 0;
  const leaves = rows.filter(r => r.conge349 && (+r.conge349.ajout || +r.conge349.deduction || +r.conge349.hausse_exclue || +r.conge349.ecart_base || review(r) || r.conge349.libelle));
  if (!leaves.length && !missing.length) return '';
  const count = missing.length + leaves.filter(review).length;
  const sum = key => cpMoney337(leaves.reduce((n,r) => n+(+r.conge349[key] || 0), 0));
  const amounts = cpAmounts349({ajout:sum('ajout'),deduction:sum('deduction'),hausse_exclue:sum('hausse_exclue'),ecart_base:sum('ecart_base')});
  const pending = cpPending351({a_regulariser:sum('a_regulariser')});
  const title = 'Congés annuels' + (leaves.length ? ' · ' + leaves.length + (leaves.length > 1 ? ' agents' : ' agent') : '');
  const warning = count ? '<div style="color:#8a4300;font-weight:700;margin-top:4px">' + count +
    (count > 1 ? ' points à vérifier' : ' point à vérifier') + (payment ? ' avant de confirmer les virements' : '') + '</div>' : '';
  const items = leaves.slice().sort((a,b) => Number(review(b))-Number(review(a)));
  return '<details class="card" style="border-left:4px solid ' + (count ? '#d97706' : '#2358a8') + '"' +
    ((count && payment) || missing.length ? ' open' : '') + '><summary style="cursor:pointer;overflow-wrap:anywhere"><b>' + title + '</b>' +
    (amounts ? '<div class="m" style="margin-top:4px;color:#175377">' + E(amounts) + '</div>' : '') +
    (pending ? '<div style="margin-top:4px;color:#8a4300"><b>' + E(pending) + '</b> · Non déduites du salaire</div>' : '') +
    warning + '</summary><div style="margin-top:10px;overflow-wrap:anywhere">' +
    '<div class="m" style="margin-bottom:8px">Le salaire de congé correspond au brut de base du mois précédent, hors augmentation, primes et renforts. Il est versé avec la paie de ce mois. Les retenues portent uniquement sur le salaire ordinaire.</div>' +
    missing.map(a => '<div class="li" style="color:#8a4300">' + E(a) + '</div>').join('') +
    items.map(x => '<div class="li" style="flex-wrap:wrap;gap:4px 12px"><div><b>' + E(x.nom || x.cle) + '</b>' +
      '<div class="m">' + E([x.matricule, x.groupe].filter(Boolean).join(' · ')) + '</div></div>' +
      cpLeaveLine349(x.conge349) + '</div>').join('') + '</div></details>';
}

function cpRetenues351(rows) {
  const sum = key => rows.reduce((n,x) => n + (+x[key] || 0),0);
  const total = cpMoney337(sum('retenue') + sum('autres_retenues') + sum('retenue_absences'));
  const pending = cpMoney337(rows.reduce((n,x) => n + (+x.conge349?.a_regulariser || 0),0));
  const fmt = n => n.toLocaleString('fr-FR');
  const absence = 'dont absences / MAP ' + fmt(sum('retenue_absences')) + ' (' + sum('jours_retenus') + ' j)';
  return {
    value:fmt(sum('prime')) + ' · ' + fmt(total),
    note:'MRU · ' + absence + (pending>0 ? '<br>' + fmt(cpMoney337(total-pending)) + ' MRU déduits · ' + fmt(pending) + ' MRU à régulariser' : '')
  };
}

function cpDetailPrime351(x) {
  const amounts = cpRetenues351([x]);
  return 'Prime · retenues calculées<br>' + amounts.value + ' ' + amounts.note;
}

module.exports = function conges349(source) {
  function change(from,to) {
    if (source.split(from).length !== 2) throw Error('Repère EPS 349 absent ou multiple · ' + from.slice(0,80));
    source = source.replace(from, () => to);
  }
  const marker = 'async function cptPaieData() {';
  change(marker, ['const cpMissing349 = new WeakMap();', cpAlerts349, cpFilter349, cpMerge349, cpAmounts349,
    cpPending351, cpOtherAlerts351, cpLeaveLine349, cpLeavePanel349, cpRetenues351, cpDetailPrime351, marker].join('\n'));
  change('return {data:data.lignes};', 'return {data:cpAlerts349(data.lignes,data.alertes349 || [])};');
  change('cpPatch337(data.filter(pMatch));','cpPatch337(cpFilter349(data));');
  change('CPD=D.filter(pMatch);','CPD=cpFilter349(D);');
  change('o.mois++; Object.assign(o, { nom: x.nom,', 'if (!o.mois) delete o.conge349; cpMerge349(o,x.conge349); o.mois++; Object.assign(o, { nom: x.nom,');
  change('return Object.values(R).map(o => ({ ...o, periode_debut:', 'const annuel349 = Object.values(R).map(o => ({ ...o, periode_debut:');
  change('}));\n}\nlet PATEL = null;', '}));\n  return cpAlerts349(annuel349, all.flatMap((r,i) => cpAlerts349(r.data).map(a => MOIS[i]+" · "+a)));\n}\nlet PATEL = null;');
  // Un seul conteneur dynamique, y compris quand il n'y a plus de mouvement.
  change('${cpPanel346()}</div>', '${cpPanel346()}${cpLeavePanel349(L)}</div>');
  change('</b></td><td>${inp(x, "observation", 130)}', '</b>${cpLeaveLine349(x.conge349)}</td><td>${inp(x, "observation", 130)}');
  change('base + renforts + primes − retenues (prêts, autres, absences / MAP)', 'Salaire après retenues, primes, renforts et congés');
  change('const sansDate = L.filter(x => x.statut == "inconnu").length;', 'const sansDate = L.filter(x => x.statut == "inconnu").length, retenues351 = cpRetenues351(L);');
  change('kp("prime", "Primes · retenues", t("prime").toLocaleString("fr-FR") + " · " + (t("retenue") + t("autres_retenues") + t("retenue_absences")).toLocaleString("fr-FR"), `MRU · dont absences / MAP ${t("retenue_absences").toLocaleString("fr-FR")} (${t("jours_retenus")} j, salaire ÷ 30 par jour)`)',
    'kp("prime", "Primes · retenues calculées", retenues351.value, retenues351.note)');
  change('"prime " + n(x.prime) + " · retenues " + n((+x.retenue || 0) + (+x.autres_retenues || 0)) + (+x.retenue_absences ? " · absences / MAP " + n(x.retenue_absences) + " (" + x.jours_retenus + " j)" : "")',
    'cpDetailPrime351(x)');
  change('      ${missing?`<div style="background:#fff1da;', '      ${cpLeavePanel349(L,true)}\n      ${missing?`<div style="background:#fff1da;');
  return source;
};
