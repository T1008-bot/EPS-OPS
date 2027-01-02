'use strict';
const vm = require('node:vm');
module.exports = function demandes370(out, part) {
  const file = 'dist/eps-app-v266-3.js';
  let src = out[file];
  function once(a,b){
    if(src.split(a).length!==2)throw Error('Demandes RH · repère absent ou ambigu '+a.slice(0,65));
    src=src.replace(a,()=>b);
  }
  once('anticipation_conge: "Demande d’anticipation de congé", justificatif:',
       'anticipation_conge: "Demande d’anticipation de congé", conge_sans_solde: "Demande de congé sans solde", transfert: "Demande de transfert", justificatif:');
  const start=src.indexOf('async function demNew(mat, typ, pre) {');
  const end=src.indexOf('let DMB = null;',start);
  if(start<0||end<start)throw Error('Demandes RH · formulaire de création introuvable');
  once(src.slice(start,end),part('demandes.js')+'\n');
  once('  const M = {}, add = (d0, d1, l) => { if (!d0) return; for (let t = Date.parse(d0);',
       '  if(a.error || b.error)throw Error("Calendrier indisponible. Réessayez avant de créer la demande.");\n  const M = {}, add = (d0, d1, l) => { if (!d0) return; for (let t = Date.parse(d0);');
  once('demNew(d.matricule, d.type, { prolonge_de: d.id, debut:',
       'demNew(d.matricule, d.type, { prolonge_de: d.id, regime_solde:d.regime_solde, debut:');
  once('motif: `Prolongation de la ${DMT[d.type].toLowerCase()} ${d.ref} : `', 'motif: `Prolongation · ${d.ref} — `');
  new vm.Script(src);
  out[file]=src;
};
