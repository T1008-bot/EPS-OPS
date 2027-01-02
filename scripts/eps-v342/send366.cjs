'use strict';
/* Isoler le parcours Ville → réserve sans modifier les autres destinations. */
module.exports=function send366(out,part){
  const fs=require('node:fs'),vm=require('node:vm');
  function edit(n,fn){
    const key='dist/eps-app-v266-'+n+'.js';let s=out[key]??fs.readFileSync(key,'utf8');
    const once=(a,b)=>{
      if(s.split(a).length!==2)throw Error('Envois 366 · repère non unique '+a.slice(0,80));
      s=s.replace(a,()=>b);
    };
    fn(once);
    new vm.Script(s);out[key]=s;
  }
  edit(2,once=>{
    once('dotnew() { dotForm(null); }','dotnew() { return sendOpen366(); }');
    once('function dotForm(d,fromEB) {',`function dotForm(d,fromEB,other366=false) {
  if(d?.dest_id==1)return sendOpen366(d.besoin_id,null,d);
  if(!d&&!fromEB&&!other366)return sendOpen366();
  if(!d&&fromEB&&sendAirport366(BL.find(x=>x.id==fromEB)))return sendOpen366(fromEB);`);
    once('dests = MG.filter(x => !x.central && x.actif !== false), cats =','dests = MG.filter(x => !x.central && x.actif !== false && x.id!=1), cats =');
    once('BL.filter(b => ["approuve","servi"].includes(b.statut) || b.id == d?.besoin_id)','BL.filter(b => !sendAirport366(b)&&["approuve","servi"].includes(b.statut)||b.id == d?.besoin_id)');
  });
  edit(3,once=>{
    once('if (!dm || dec) O.push(["servi", "Servi"], ["partiel", "Servi en partie…"]);',
         'if ((!dm || dec)&&!sendStockItem366(x)) O.push(["servi", "Servi"], ["partiel", "Servi en partie…"]);');
    once('<button class="btn" data-a="bfall" data-w="servi">Tout servir</button>',
      '${L.some(sendStockItem366)?(!md&&L.some(sendReady366)?\x60<button class="btn p" data-a="sendEB366" data-i="${L.find(sendReady366).id}">Servir depuis Ville</button>\x60:""): \x60<button class="btn" data-a="bfall" data-w="servi">Tout servir</button>\x60}');
    once('DOT_PREP.includes(ME.role)&&L.some(x=>["approuve","servi"].includes(x.statut))',
      'sendAllowed366()&&(sendAirport366(b)?L.some(sendReady366):L.some(x=>["approuve","servi"].includes(x.statut)))');
    once('id="rxEB">Préparer un envoi depuis Ville</button>','id="rxEB">Servir et préparer l’envoi depuis Ville</button>');
    once('if($("#rxEB"))$("#rxEB").onclick=()=>rxEB(L);',
      'if($("#rxEB"))$("#rxEB").onclick=()=>sendAirport366(b)?sendOpen366(L.find(sendReady366).id):rxEB(L);');
    once('$("#bselS").onclick = () => besoinServirSel(cible(), dec);',`$("#bselS").onclick = () => {
      const selected=cible();
      if(!selected.some(sendStockItem366))return besoinServirSel(selected,dec);
      if(selected.some(x=>!sendReady366(x)))return toast("Sélectionnez les articles du catalogue déjà approuvés à servir depuis Ville.");
      return sendOpen366(selected[0].id,selected.map(x=>x.id));
    };`);
    once('bserv(x) { const b = BL.find(y => y.id == x.dataset.i); if (!b) return;',
      'sendEB366(x){return sendOpen366(+x.dataset.i);}, bserv(x) { const b = BL.find(y => y.id == x.dataset.i); if (!b) return; if(sendStockItem366(b))return sendOpen366(b.id,[b.id]);');
    once('let BOPEN = null, BLF = "cours";','let BOPEN = null, BLF = "cours";\n'+part('send366.js')+'\n');
  });
};
