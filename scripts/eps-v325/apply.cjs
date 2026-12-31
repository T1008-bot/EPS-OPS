'use strict';
// Restaurer le partage des affectations et la fiche de rotation à partir de la version 323.
const fs = require('node:fs');
const {join} = require('node:path');
for (const name of ['eps-app-v266-1.js','eps-app-v266-2.js','eps-app-v266-3.js','index.html']) {
  const dest = join('dist',name);
  let source = fs.readFileSync(dest,'utf8');
  const patches = require('./'+name+'.json');
  for (const [before,after] of patches.slice().reverse()) {
    if (!before || source.split(before).length !== 2) throw Error('Étape 325, contexte absent ou ambigu dans '+name);
    source = source.replace(before,()=>after);
  }
  fs.writeFileSync(dest,source);
}
// La chaîne intermédiaire attend le numéro du client 325.
const worker = join('dist','sw.js');
const sw = fs.readFileSync(worker,'utf8');
if (sw.split('eps-ops-v342-paie-services').length !== 2) throw Error('Version du service worker inattendue.');
fs.writeFileSync(worker,sw.replace('eps-ops-v342-paie-services','eps-ops-v325-partage'));
