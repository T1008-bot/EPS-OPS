'use strict';
module.exports=function cartes365(source,part){
  function once(from,to){
    if(source.split(from).length!==2)throw Error('Flight Allocation 365 · repère non unique '+from.slice(0,90));
    source=source.replace(from,()=>to);
  }
  once('const indicatif=!arr&&affectationSeule364(a)?','const indicatif=!arr&&(!a||affectationSeule364(a))?');
  once('plan,base,indicatif:!!indicatif,','plan,base,indicatif:!!indicatif,ouvertureEPS:arr?null:a?.ouverture_manuelle,');
  once('const o=heuresFA325(c.legs.find(v=>v.dep));','const dep=c.legs.find(v=>v.dep),o=heuresFA325(dep,dep?.ouvertureEPS||undefined);');
  once('const perso=heure!==initial;', 'const enregistree=!!d.ouvertureEPS&&heure===d.ouvertureEPS;\n const perso=enregistree||heure!==initial;');
  once('perso?"Saisie pour ce partage":', 'perso?(enregistree?"Heure enregistrée":"Saisie pour ce partage"):');
  once('a.id,a.vol_id,a.importe_le,a.heure_prevue','a.id,a.vol_id,a.revision,a.ouverture_manuelle,a.importe_le,a.heure_prevue');
  once('select("id,vol_id,importe_le,heure_prevue','select("id,vol_id,revision,ouverture_manuelle,importe_le,heure_prevue');
  once('const num=faCode317(v.numero),ref=Date.parse(v.heure_prevue);',
    'const num=faCode317(v.numero),ref=Date.parse(v.heure_prevue);\n const liee=l.find(x=>x.vol_id&&(x.vol_id===v.id||v.alias324?.includes(x.vol_id))&&x.sens===v.sens&&faCode317(x.numero)===num);\n if(liee)return liee;');
  once('if(x.sens!==v.sens||faCode317(x.numero_brut||x.numero)!==num)continue;',
    'if((x.vol_id&&v.id)||x.sens!==v.sens||faCode317(x.numero_brut||x.numero)!==num)continue;');
  once('el.innerHTML=vue324(jambes,alloc,null);','el.innerHTML=vue324(jambes,alloc,null);\n   const ed=$("#mf>.editeur365");\n   if(ed)ed.actualiser365(preparer365(jambes,alloc));');
  once('const aff=jambes.map(x=>volAllocation(x,alloc));',
    'const ambigu365=jambes.some(v=>candidats365(v,alloc).length>1);\n const aff=jambes.map(x=>erreur||ambigu365?null:volAllocation(x,alloc));');
  once('erreur?"Lecture des affectations impossible":"En attente du Flight Allocation"',
    'erreur?"Lecture des affectations impossible":ambigu365?"Doublon détecté. Vérifie les affectations avant tout partage.":"Aucune carte Flight Allocation liée"');
  once('${aff.some(Boolean)?zoneFA325(blocFA325(parts325,detail.join(" · "))):""}',
    '${ambigu365?"":commandeFA365(jambes,alloc,erreur,aff)}\n ${aff.some(Boolean)?zoneFA325(blocFA325(parts325.filter((x,i)=>aff[i]),detail.join(" · "))):""}');
  once('volfiche:ouvrir324, waFA325:', 'volfiche:ouvrir324, editerFA365, waFA325:');
  once('Affectation (tapis, poste, passerelle) importée par ${E(AL0.importe_par || "")} le ${dmy(AL0.importe_le)} ${hm(AL0.importe_le)}',
    '${affectationSeule364(AL0)?"Affectation manuelle":"Import · "+E(AL0.importe_par||"")+" · "+dmy(AL0.importe_le)+" "+hm(AL0.importe_le)}${AL0.saisie_le?" · Saisie du "+dmy(AL0.saisie_le)+" à "+hm(AL0.saisie_le):""}');
  once('Aucune affectation importée pour ce vol.${VR.includes(ME.role) ? " Importer le fichier depuis l’onglet Vols (📥 Flight allocation)." : ""}', 'Aucune affectation liée à ce vol.');
  once('const dd = {}; L.forEach(x => dd[x.jour + "|" + x.sens + "|" + x.numero] = x); const L2 = Object.values(dd);','const L2=importFA365(L);');
  once('onConflict: "jour,sens,numero" }).select("id,vol_id");\n    if (error) throw error;',
    'onConflict: "jour,sens,numero" }).select("id,vol_id,ecarts_import,saisie_le");\n    if(error)throw String(error.message).includes("FA365_")?Error(erreurFA365(error)):error;\n    const manuelles=(liens317||[]).filter(x=>x.saisie_le).length,ecarts=(liens317||[]).filter(x=>Object.keys(x.ecarts_import||{}).length).length;');
  once('${nb317} / ${L2.length} affectations reliées aux fiches de vol.',
    '${L.length>L2.length?(L.length-L2.length)+" doublon(s) identique(s) ignoré(s). ":""}${manuelles?manuelles+" carte(s) manuelle(s) retrouvée(s). ":""}${ecarts?ecarts+" écart(s) à vérifier sur les fiches. ":""}${nb317} / ${L2.length} affectations reliées aux fiches de vol.');
  return source+'\n;\n'+part('cartes365.js')+'\n;\n'+part('editeur365.js')+'\n';
};
