'use strict';
// Le mois affiché est une échéance de paie. Seule la confirmation comptable atteste le versement.
function moisAvance349(debut,type) {
  if(type!=='annuel'||!/^\d{4}-(0[1-9]|1[0-2])-\d\d$/.test(debut||'')||debut<'2027-01-01')return '';
  const [y,m]=debut.split('-').map(Number);
  return new Date(Date.UTC(y,m-2,1)).toISOString().slice(0,7);
}
function regleConges349() {
  const mois=moisAvance349($('#cgd').value,$('#cgt').value);
  const paiement=$('#cgp'), montant=$('#cgm');
  if (mois) {
    paiement.value=mois;
    montant.value='';
    montant.placeholder='Brut du mois précédent';
    paiement.dataset.auto='oui';
    $('#cgmx').textContent='Le salaire de congé correspond au brut de base du mois précédent, hors augmentation, primes et renforts. Il est versé avec la paie de ce mois. Les retenues s’appliquent uniquement au salaire ordinaire.';
  } else if(paiement.dataset.auto) {
    paiement.value='';
    montant.value='';
    montant.placeholder='au prorata du salaire';
    $('#cgmx').textContent='';
    delete paiement.dataset.auto;
  }
  paiement.disabled=montant.disabled=!!mois;
  return !!mois;
}
module.exports=function planning349(s){
  function sub(a,b){
    if(s.split(a).length!==2)throw Error('Repère de congé absent ou ambigu '+a);
    s=s.replace(a,()=>b);
  }
  sub('async function presConges() {',[moisAvance349,regleConges349,'async function presConges() {'].join('\n'));
  sub('pay: c.paiement_le ? D(c.paiement_le) : null','pay: c.paiement_le ? D(c.paiement_le) : moisAvance349(c.date_debut,c.type) ? D(moisAvance349(c.date_debut,c.type)+"-01") : null');
  sub('paiement_le: x.p || null','paiement_le: x.p || (moisAvance349(x.d,"annuel") ? moisAvance349(x.d,"annuel")+"-01" : null)');
  sub('motif: "Restant du congé annuel", cree_nom:', 'motif: "Restant du congé annuel", paiement_le:moisAvance349(rd,"annuel")?moisAvance349(rd,"annuel")+"-01":null, cree_nom:');
  sub('Paiement (mois)</label><input id="cgp"','Mois de paie prévu</label><input id="cgp"');
  sub('const n = nj(d, f); $("#cgj")','const auto349=regleConges349(); const n = nj(d, f); $("#cgj")');
  sub('if (sal == null || sal.m != m) { const { data } = await sb.rpc("salaire_base"', 'if(auto349 || regleConges349())return; if (sal == null || sal.m != m || sal.d != d) { const { data } = await sb.rpc("salaire_base"');
  sub('sal = { m, v: data && data[0] ?', 'if(regleConges349())return; sal = { m, d, v: data && data[0] ?');
  sub('paiement_le: $("#cgp").value ?', 'paiement_le: moisAvance349(d,$("#cgt").value) ? moisAvance349(d,$("#cgt").value)+"-01" : $("#cgp").value ?');
  sub('montant: $("#cgm").value === "" ?', 'montant: moisAvance349(d,$("#cgt").value) || $("#cgm").value === "" ?');
  sub('${c.anticipe ? " · <b>anticipé</b>" : ""}', '${c.anticipe ? " · <b>anticipé</b>" : ""}${moisAvance349(c.date_debut,c.type) ? " · " + (c.matricule ? "Paie prévue " + E((c.paiement_le || moisAvance349(c.date_debut,c.type)).slice(0,7).split("-").reverse().join("/")) : "Matricule à renseigner pour la paie") : ""}');
  return s;
};
module.exports.moisAvance349=moisAvance349;
