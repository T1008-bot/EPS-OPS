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
  const c = target.conge349 ||= {ajout:0, deduction:0, libelle:'', alerte:null};
  for (const field of ['ajout','deduction']) c[field] = cpMoney337(c[field]+(+item[field] || 0));
  c.libelle = cpAmounts349(c);
  if (item.alerte) c.alerte = [c.alerte,item.alerte].filter(Boolean).join(' · ');
}

function cpAmounts349(c) {
  const amount = v => Number(v).toLocaleString('fr-FR') + ' MRU';
  return [
    +c.ajout ? 'Avances de congés +' + amount(c.ajout) : '',
    +c.deduction ? 'Avances imputées −' + amount(c.deduction) : ''
  ].filter(Boolean).join(' · ');
}

function cpLeaveLine349(c) {
  if (!c) return '';
  const lib = c.libelle || cpAmounts349(c);
  if (!lib && !c.alerte) return '';
  return '<div class="m" style="margin-top:4px;white-space:normal;max-width:290px;min-width:150px;line-height:1.4;color:#175377">' +
    (lib ? E(lib) : '') + (c.alerte ? '<div style="color:#8a4300">' + E(c.alerte) + '</div>' : '') + '</div>';
}

function cpLeavePanel349(rows, payment = false) {
  const missing = cpAlerts349(rows);
  const leaves = rows.filter(r => r.conge349 && (+r.conge349.ajout || +r.conge349.deduction || r.conge349.alerte || r.conge349.libelle));
  if (!leaves.length && !missing.length) return '';
  const count = missing.length + leaves.filter(r => r.conge349.alerte).length;
  const sum = key => cpMoney337(leaves.reduce((n,r) => n+(+r.conge349[key] || 0), 0));
  const amounts = cpAmounts349({ajout:sum('ajout'),deduction:sum('deduction')});
  const title = 'Congés annuels' + (leaves.length ? ' · ' + leaves.length + (leaves.length > 1 ? ' agents' : ' agent') : '');
  const warning = count ? '<div style="color:#8a4300;font-weight:700;margin-top:4px">' + count +
    (count > 1 ? ' points à vérifier' : ' point à vérifier') + (payment ? ' avant de confirmer les virements' : '') + '</div>' : '';
  const items = leaves.slice().sort((a,b) => Number(!!b.conge349.alerte)-Number(!!a.conge349.alerte));
  return '<details class="card" style="border-left:4px solid ' + (count ? '#d97706' : '#2358a8') + '"' +
    (count && payment ? ' open' : '') + '><summary style="cursor:pointer;overflow-wrap:anywhere"><b>' + title + '</b>' +
    (amounts ? '<div class="m" style="margin-top:4px;color:#175377">' + E(amounts) + '</div>' : '') +
    warning + '</summary><div style="margin-top:10px;overflow-wrap:anywhere">' +
    missing.map(a => '<div class="li" style="color:#8a4300">' + E(a) + '</div>').join('') +
    items.map(x => '<div class="li" style="flex-wrap:wrap;gap:4px 12px"><div><b>' + E(x.nom || x.cle) + '</b>' +
      '<div class="m">' + E([x.matricule, x.groupe].filter(Boolean).join(' · ')) + '</div></div>' +
      cpLeaveLine349(x.conge349) + '</div>').join('') + '</div></details>';
}

module.exports = function conges349(source) {
  function change(from,to) {
    if (source.split(from).length !== 2) throw Error('Repère EPS 349 absent ou multiple · ' + from.slice(0,80));
    source = source.replace(from, () => to);
  }
  const marker = 'async function cptPaieData() {';
  change(marker, ['const cpMissing349 = new WeakMap();', cpAlerts349, cpFilter349, cpMerge349, cpAmounts349,
    cpLeaveLine349, cpLeavePanel349, marker].join('\n'));
  change('return {data:data.lignes};', 'return {data:cpAlerts349(data.lignes,data.alertes349 || [])};');
  change('cpPatch337(data.filter(pMatch));','cpPatch337(cpFilter349(data));');
  change('CPD=D.filter(pMatch);','CPD=cpFilter349(D);');
  change('o.mois++; Object.assign(o, { nom: x.nom,', 'if (!o.mois) delete o.conge349; cpMerge349(o,x.conge349); o.mois++; Object.assign(o, { nom: x.nom,');
  change('return Object.values(R).map(o => ({ ...o, periode_debut:', 'const annuel349 = Object.values(R).map(o => ({ ...o, periode_debut:');
  change('}));\n}\nlet PATEL = null;', '}));\n  return cpAlerts349(annuel349, all.flatMap((r,i) => cpAlerts349(r.data).map(a => MOIS[i]+" · "+a)));\n}\nlet PATEL = null;');
  // Un seul conteneur dynamique, y compris quand il n'y a plus de mouvement.
  change('${cpPanel346()}</div>', '${cpPanel346()}${cpLeavePanel349(L)}</div>');
  change('</b></td><td>${inp(x, "observation", 130)}', '</b>${cpLeaveLine349(x.conge349)}</td><td>${inp(x, "observation", 130)}');
  change('base + renforts + primes − retenues (prêts, autres, absences / MAP)', 'base + renforts + primes − retenues, avances de congés incluses');
  change('      ${missing?`<div style="background:#fff1da;', '      ${cpLeavePanel349(L,true)}\n      ${missing?`<div style="background:#fff1da;');
  return source;
};
