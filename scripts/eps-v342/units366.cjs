'use strict';
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
module.exports=function units366(out,part) {
  const mag='dist/eps-app-v266-1.js', forms='dist/eps-app-v266-2.js';
  function once(file,from,to) {
    const s=out[file]??readFileSync(file,'utf8');
    if(s.split(from).length!==2)throw Error('Transferts AINO · repère non unique '+from.slice(0,80));
    out[file]=s.replace(from,()=>to);
  }
  once(mag,'${acts}${BILW.includes(ME.role)', '${ED && [1,2].includes(M.id) ? boutonTransfert366(M.id) : ""}${acts}${BILW.includes(ME.role)');
  // Le trajet dédié remplace les deux choix dont le formulaire générique
  // appliquait la même quantité en sortie et en entrée.
  once(forms,'dest: ["Magasin intérieur (côté piste)", "Terminal",', 'dest: ["Terminal",');
  once(forms,': ["Magasin extérieur (réserve)", "Autre provenance"];',': ["Autre provenance"];');
  once(forms,'${AINE ? `<button type="button" class="btn w" data-a="rxOpen">',
      '${mid===1&&sens==="sortie"||mid===2&&sens==="entree"?boutonTransfert366(mid):""}\n${AINE ? `<button type="button" class="btn w" data-a="rxOpen">');
  once(forms,'function dotForm(d,fromEB) {',part('units366.js')+'\nfunction dotForm(d,fromEB) {');
  new Script(out[forms]);
};
