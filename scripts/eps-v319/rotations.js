// Les prévisions de retard n'appartiennent pas à la clé de la rotation.
function retour319(n){
 const pair=JPAIR[n]?.split("/");
 return pair?.find(p=>p!==n)||vRet(n);
}
function programmeHeure319(v,alloc){
 const a=alloc(v),h=volHeureConnue(a?.heure_prevue);
 return h&&a.jour?Date.parse(a.jour+"T"+h+":00Z"):Date.parse(v.heure_prevue);
}
function rotations319(L,alo,used,RW,t){
 const candidats=[];
 for(const a of L){
  if(a.sens!=="A"||vMAI(a))continue;
  const retour=retour319(vAlias(a.numero));
  if(!retour)continue;
  const debut=programmeHeure319(a,alo);
  for(const d of L){
   if(d.sens!=="D"||vAlias(d.numero)!==retour)continue;
   const fin=programmeHeure319(d,alo),dt=fin-debut;
   // Un relevé arrivé sans planning peut déjà être postérieur au départ théorique.
   if(!Number.isFinite(dt)||dt>=8*H||dt< -6*H)continue;
   if(dt<0&&alo(a)?.heure_prevue&&alo(d)?.heure_prevue)continue;
   if(volMesure(a)&&volMesure(d)&&Date.parse(volMesure(d))<Date.parse(volMesure(a)))continue;
   const poste=alo(a)?.poste;
   candidats.push({a,d,score:Math.abs(dt-H)+(dt<0?10*H:0)+(poste&&poste===alo(d)?.poste?0:H)});
  }
 }
 for(const {a,d} of candidats.sort((x,y)=>x.score-y.score)){
  if(used.has(a.id)||used.has(d.id))continue;
  used.add(a.id);used.add(d.id);RW.push({r:[a,d],k:t(a)});
 }
}
function heure319(v,a){
 const arrivee=v.sens==="A",ref=v.fr24_reperes;
 const horaire=volHoraireTexte(v,a);
 if(volHeureConnue(ref?.bloc))return (arrivee?"Au bloc ":"Hors bloc ")+volHeureConnue(ref.bloc);
 return horaire||"—";
}
function bloc319(v){
 const eps=volHeureConnue(v.heure_bloc_eps),radar=volHeureConnue(v.fr24_reperes?.bloc);
 if(!eps&&!radar)return null;
 const base=Date.parse(v.heure_prevue);
 const val=eps&&volInstant(eps,base)<=Date.now()+60000?eps:radar;
 if(!val)return null;
 return {heure:val,source:val===eps?"Flight Ops EPS":"Flightradar24",label:v.sens==="A"?"Au bloc":"Hors bloc",instant:volInstant(val,base)};
}
function detail319(v,a){
 const A=v.sens==="A",ref=v.fr24_reperes;
 if(volMesure(v)||volHeureConnue(a?.heure_reelle))return "";
 const bloc=bloc319(v);
 if(bloc)return " · "+bloc.source+". "+(A?"Heure d’atterrissage":"Heure de décollage")+" à confirmer.";
 const signal=volHeureConnue(ref?.signal);
 if(signal)return "<br>"+(A?"Dernier signal radar à ":"Premier signal radar à ")+signal+". "+(A?"Heure d’atterrissage":"Heure de décollage")+" à confirmer.";
 return "";
}
function heureAffichee319(v){
 return volMesure(v)||bloc319(v)?.instant||v.heure_estimee||v.heure_prevue;
}
