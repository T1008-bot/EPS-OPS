// Une affectation sans programme daté n'atteste aucun horaire.
function affectationSeule364(a){
  return a?.statut==='Affectation manuelle'&&!a.heure_prevue;
}

// La fiche reste la source du détail. Dans la liste, un seul horaire par mouvement.
function mouvement364(v,allocation,statut,attrs){
  const [libelle,couleur,etat]=statut;
  const plan=plan329(v,allocation);
  const h=etat===0?(plan?['ST'+v.sens,plan]:null):volHoraire(v,allocation);
  const texte=etat===4&&couleur==='live'?'En vol':etat===5?libelle.replace(/ [0-2]\d:\d\d/,''):libelle;
  const heure=h?h.join(' '):'—';
  const prevu=h&&/^ST[AD]$/.test(h[0]);
  const aide=plan&&!prevu?'ST'+v.sens+' '+plan:'';
  const sens=v.sens==='A'?'Arrivée':'Départ';
  return '<div class="leg364">'+
    '<button type="button" class="lk" aria-haspopup="dialog" '+attrs+' aria-label="'+E(vNum(v)+' · '+sens)+'"><b>'+E(vNum(v))+'</b></button>'+
    '<span class="suivi364"><span class="bd '+E(couleur)+'">'+E(texte)+'</span>'+
    '<span class="dot364" aria-hidden="true">•</span>'+
    '<b class="time364'+(h&&!prevu?' eta329':'')+'"'+(aide?' title="'+E(aide)+'"':'')+'>'+E(heure)+'</b></span></div>';
}
function listeVols364(groupes,alo,messages){
  const html=groupes.map(w=>{
    if(w.h)return '<div class="vg">'+E(w.h)+' · '+w.n+' vol'+(w.n>1?'s':'')+'</div>';
    const [a,b]=w.r;
    const attrs='data-a="volfiche" data-i="'+E(a.id)+'"'+(b?' data-j="'+E(b.id)+'"':'');
    const vols=w.r.filter(Boolean).map(v=>{
      const allocation=alo(v);
      return mouvement364(v,allocation,volSt(v,allocation),attrs);
    }).join('');
    const type=b?'Rotation':a.sens==='A'?'Arrivée':'Départ';
    return '<article class="card vr" '+attrs+'><div class="legs364">'+vols+'</div>'+
      '<div class="escale364"><div>'+route329(a,b)+'</div>'+
      '<div class="type364"><span>'+type+'</span><span>'+E(a.type_appareil||b?.type_appareil||'—')+'</span></div></div>'+
      '<div class="chips364">'+mchips(a,messages,b)+'</div></article>';
  }).join('');
  return '<section class="vt vols364" aria-label="Vols de la période">'+(html||'<div class="card m">Aucun vol.</div>')+'</section>';
}
