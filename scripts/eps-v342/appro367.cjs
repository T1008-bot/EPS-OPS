'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const part=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const out={}, file=n=>'dist/eps-app-v266-'+n+'.js';
for (const n of [1,2,3,4])out[file(n)]=fs.readFileSync(file(n),'utf8');
for(const id of ['units366','supply366','send366'])require('./'+id+'.cjs')(out,part);
function once(n,from,to){
 const k=file(n); if(out[k].split(from).length!==2)throw Error('Approvisionnement · repère non unique '+from.slice(0,100));
 out[k]=out[k].replace(from,()=>to);
}
once(1,'+ tiles\n      + (seeStock && nAl', '+ (apAllowed367()?`<section class="card"><h2>Approvisionnement</h2><div class="m">Magasin Ville → Réserve extérieure</div>${apActions367(0)}</section>`:"")+tiles\n      + (seeStock && nAl');
once(1,'+ Entrée (réception fournisseur)','Retour / autre entrée');
once(1,'data-a="dotnew">+ Bon de dotation vers un site','data-a="apOthers367">Envoyer vers un autre site');
once(1,'${acts}${BILW.includes(ME.role)', '${[1,3].includes(+M.id)&&apAllowed367()?apActions367(+M.id):""}${acts}${BILW.includes(ME.role)');
once(2,'const dest = dotMag(d.dest_id), st = DOT_ST[d.statut]',`let ap=null;
  if(d.dest_id==1&&d.expedie_le){
    const {data,error}=await sb.rpc("appro_bon367",{p_id:d.id});
    if(error)return toast("Suivi indisponible. Rouvrez le bon avant toute réception.");
    ap=data;
  }
  const incoming367=ap?apIncoming367(d,ap):d;
  const dest = dotMag(d.dest_id), st = ap?.ecarts.some(x=>!x.decision)?["Écart à traiter","warn"]:ap?.version&&d.statut==="en_transit"?["Livraison partielle","warn"]:DOT_ST[d.statut]`);
once(2,'canR = d.statut == "en_transit" && rxSign()', 'canR = !VUE && d.statut == "en_transit" && rxSign()');
once(2,'${rxTrail(d)}','${rxTrail(d)}${apHistory367(d,ap)}');
once(2,'${canR?d.lignes.map(l=>rxParts(d,l)).join(""):d.recu_le?', '${canR?ap?apReceive367(incoming367):d.lignes.map(l=>rxParts(d,l)).join(""):d.recu_le?');
once(2,'const rxForm=canR?rxBind(d):null;','if(ap)apHistoryBind367(d,ap);const rxForm=canR?(ap?apBind367(d,incoming367,ap):rxBind(d)):null;');
once(2,'const recap=d.lignes.map(l=>rxName(l)', 'const recap=ap?apReview367(incoming367,rec):d.lignes.map(l=>rxName(l)');
once(2,'if(!confirm("Signer et clôturer le bon "+d.numero', 'if(!confirm((ap?"Signer la décharge du bon ":"Signer et clôturer le bon ")+d.numero');
once(2,'id="drOk">Signer et clôturer','id="drOk">${ap?"Signer la décharge":"Signer et clôturer"}');
once(2,'fin(data == "recu" ? "Réception conforme : bon clôturé"', 'fin(data==="en_transit"?"Décharge signée. Le solde reste en route.":data == "recu" ? "Réception conforme : bon clôturé"');
once(2,'b.textContent = "Signer et clôturer"; return toast("Refusé : " + error.message);','b.textContent = ap?"Signer la décharge":"Signer et clôturer"; return toast("Refusé : " + error.message);');
once(2,'b.textContent = "Signer et clôturer"; return toast("Envoi de la photo impossible', 'b.textContent = ap?"Signer la décharge":"Signer et clôturer"; return toast("Envoi de la photo impossible');
out[file(4)]+='\n;\n'+part('appro367.js')+'\n';
for(const [k,s] of Object.entries(out)){new vm.Script(s);fs.writeFileSync(k,s)}
for(const k of ['dist/index.html','dist/sw.js']){
 let s=fs.readFileSync(k,'utf8');
 if(!s.includes('366-de-partage'))throw Error('Version de départ inattendue');
 if(k.endsWith('.html'))s=s.replace('</head>',()=>'<style>'+['units366','send366','supply366','appro367'].map(n=>part(n+'.css')).join('\n')+'</style>\n</head>');
 fs.writeFileSync(k,s.replaceAll('366-de-partage','367-approvisionnement'));
}
