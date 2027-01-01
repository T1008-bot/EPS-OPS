'use strict';
module.exports=function vols364(source,part){
  function once(from,to){
    if(!from||source.split(from).length!==2)throw Error('Vols 364 · repère non unique '+from.slice(0,90));
    source=source.replace(from,()=>to);
  }
  function span(start,end){
    const i=source.indexOf(start),j=source.indexOf(end,i+1);
    if(i<0||j<0)throw Error('Vols 364 · repère absent '+start);
    return source.slice(i,j);
  }
  once(span('function ligne329(v,a,status){','function route329(a,b){'),part('vols364.js')+'\n');
  once('  const stv = v => volSt(v, alo(v));\n','');
  const toolbar='  return outils326(d,f,SPX.length,faError317)+';
  once(span(toolbar,'\n<div class="m"><b>Rotation</b>'),toolbar+'listeVols364(RWG,alo,MS)+'+String.fromCharCode(96));

  // La liaison d'une allocation confirme l'existence du vol dans EPS, même
  // si elle renseigne seulement l'affectation du poste et des portes.
  once('for(const a of allocations||[]){\n  noter(vAlias(a.numero||a.numero_brut)',
    'for(const a of allocations||[]){\n  if(affectationSeule364(a))continue;\n  noter(vAlias(a.numero||a.numero_brut)');
  once("if(v.source!=='prevision'||v.confirme||v.statut==='annule'||a||plan329(v,a)||!v.heure_prevue)return null;",
    "if(v.source!=='prevision'||v.statut==='annule'||((v.confirme||a)&&!affectationSeule364(a))||plan329(v,a)||!v.heure_prevue)return null;");
  once('const std=volInstant(plan329(v,a),base);',
    'const indicatif=!arr&&affectationSeule364(a)?semaine330(v,a)?.h:null;\n const std=volInstant(plan329(v,a)||indicatif,base);');
  once('dep:!!dep,plan,base,','dep:!!dep,plan,base,indicatif:!!indicatif,');
  once('Proposition · STD − ','Proposition · STD${d.indicatif?" indicative":""} − ');
  return source;
};
