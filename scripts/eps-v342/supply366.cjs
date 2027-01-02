'use strict';
const fs=require('node:fs'),vm=require('node:vm');
module.exports=function supply366(out,part){
 const key='dist/eps-app-v266-2.js';
 let s=out[key]??fs.readFileSync(key,'utf8');
 const hook='${rec && ["approuvee", "commandee"].includes(c.statut) ? btn("cmrec",';
 if(s.split(hook).length!==2)throw Error('Bouton de réception commande introuvable ou ambigu');
 s=s.replace(hook,()=>'${c.magasin_id==3&&MCEN.includes(ME.role)&&["approuvee","commandee"].includes(c.statut)&&c.compta_statut!=="refuse"&&LG.some(l=>l.article_id&&!l.livre_le)?btn("supplyOrder366","Entrée en stock Ville","p"):""}\n'+hook);
 const anchor='function dotForm(d,fromEB) {';
 if(s.split(anchor).length!==2)throw Error('Réception Ville · repère de formulaire non unique');
 out[key]=s.replace(anchor,()=>part('supply366.js')+'\n'+anchor);
 new vm.Script(out[key]);
};
