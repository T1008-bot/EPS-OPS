const tracés326={warning:"M12 9v4m0 4h.01M10 4 2 18a2 2 0 0 0 2 3h16a2 2 0 0 0 2-3L14 4a2.3 2.3 0 0 0-4 0Z",back:"M19 12H5m6-6-6 6 6 6",refresh:"M20 5v6h-6m6 0a8 8 0 1 0-2 6.5",next:"M3 12h18m-5-5 5 5-5 5",add:"M5 12h14M12 5v14",upload:"M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4M12 15V3M7 8l5-5 5 5",calendar:"M7 3v4m10-4v4M3 10h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 14h1m3 0h1m3 0h1M7 17h1m3 0h1",plane:"m13.8 7.5 4.4-4.4c1-1 2.2-1.4 3-.5.8.8.4 2-.6 3l-4.4 4.5L18.7 19l-2.2 2-4.7-7-4.2 3.6.4 3.1-1.4 1.2-1.8-3.2-3-1.7L3 15.5l3 .3 3.7-4.1-7-4.8 2.1-2 9 2.6Z",report:"M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Zm0 0v6h6m-12 4h8m-8 4h6",check:"M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM8 12l3 3 5-6",sort:"M7 20V4L3 8m4-4 4 4M17 4v16l-4-4m4 4 4-4",down:"m6 9 6 6 6-6"};
function ico326(k) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${tracés326[k]}"/></svg>`;
}
function outils326(d,f,spx,affectationsErreur) {
  const {alertes,erreur,vols,groupes}=tableauVols;
  const i=ico326, edit=VR.includes(ME.role), msg=MSGR.includes(ME.role);
  const date=x=>x.toLocaleDateString("fr-FR",{day:"numeric",month:"short",timeZone:"UTC"});
  const n=alertes.length, danger=erreur||alertes.some(o=>o.niveau==="alerte");
  const chev=erreur?"Vérifier les alertes":n+" chevauchement"+(n>1?"s":"");
  const reg=VREGON.get()==="1", tri=VTRI.get();
  const ordre=({heure:"Heure",compagnie:"Compagnie",creneau:"Créneau",type:"Type",cargo:"Trafic"})[tri]||"Heure";
  const opts=VTRL.map(([k,l])=>`<option value="${E(k)}" ${tri===k?"selected":""}>${E(l)}</option>`).join("");
  return `<section class="compact326" aria-label="Programme des vols">
    <div class="top326">
      ${NAVH.length?`<button data-a="navback" type="button" aria-label="Retour · ${E(PL(NAVH[NAVH.length-1]))}">${i("back")}Retour</button>`:"<span></span>"}
      <h2>Vols</h2>
      <button type="button" title="Actualiser les horaires" data-a="volmaj">${i("refresh")}Recharger</button>
    </div>
    <div class="period326"><span>${date(d)} <b>08:00</b></span>${i("next")}<span>${date(f)} <b>08:00</b></span></div>
    <div class="days326" role="group" aria-label="Choisir le shift">${["Shift actuel","Demain","Après-demain"].map((l,j)=>`<button type="button" data-a="vd" data-i="${j}" aria-pressed="${VD==j}">${l}</button>`).join("")}</div>
    ${edit||msg?`<div class="actions326 ${!msg?"edit326":!edit?"msg326":""}">
      ${edit?`<button type="button" data-a="vol" aria-label="Ajouter un vol">${i("add")}Vol</button>
      <label title="Importer le Flight Allocation Report">${i("upload")}Flight allocation<input type="file" id="alf" aria-label="Importer le Flight Allocation" accept=".xlsx,.xls,.xlsm,.csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"></label>`:""}
      ${msg?`<button type="button" data-a="msgadd" aria-label="Ajouter un PSM, LDM ou CPM">${i("add")}PSM/LDM/CPM</button>`:""}
    </div>`:""}
    <div class="links326">
      ${reg?`<button type="button" data-a="vreg" title="Programme indicatif des 7 prochains jours">${i("calendar")}Vols réguliers</button>`:""}
      <button type="button" data-a="virr">${i("plane")}Vols spéciaux <span>${spx}</span></button>
      <button type="button" data-a="foliste">${i("report")}Rapports de vol</button>
      <button type="button" data-a="ovDetails" class="${danger?"red326":n?"amber326":"ok326"}" aria-haspopup="dialog" ${erreur?'title="Données indisponibles · réessayer"':""}>${i(erreur||n?"warning":"check")}${chev}</button>
    </div>
    ${affectationsErreur?'<div class="al">Affectations indisponibles. Vérifiez la connexion et actualisez le programme.</div>':""}
    <div class="prog326"><h3 title="${groupes.length} lignes · ${vols.length} vols">Programme <span>${vols.length} vol${vols.length>1?"s":""}</span></h3>
    <label>${i("sort")}${E(ordre)}${i("down")}<select data-vtri="p" aria-label="Trier le programme par">${opts}</select></label></div>
  </section>`;
}
