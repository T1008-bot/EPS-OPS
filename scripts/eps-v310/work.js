  const outstanding=groups.reduce((n,[,entries])=>n+entries.length,0);
  const summary=groups.filter(([,entries])=>entries.length).map(([label,entries])=>{
    const count=entries.length;
    return `<details class="r310group"><summary>${label} <span class="bd info">${count}</span></summary>${entries.join("")}</details>`;
  }).join("");
  const blocked=[csd,dis,dem,depart].some(r=>r.error);
  const work=`<details class="r310work"><summary>À traiter <span class="bd ${outstanding?"warn":"ok"}">${outstanding}${blocked?"+":""}</span></summary>
    ${blocked?'<div role="status">Certaines rubriques sont indisponibles. Actualisez pour vérifier le total.</div>':""}
    ${summary||(!blocked?'<p class="m">Rien en attente pour cette sélection.</p>':"")}</details>`;
  const candidateRow=Vivier309.access()?`<button type="button" class="rhCandidates" data-a="vivier309">
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v1H3z"/><path d="M3 9h18v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
    <span>Dossiers de candidature</span><span aria-hidden="true">›</span></button>`:"";
  const directoryCard=ok.includes("eff")?`<div class="card rhc r310dash">
    <button type="button" data-a="rhgo" data-k="eff" style="background:none;border:none;font:inherit;text-align:left;cursor:pointer;padding:0;color:inherit;width:100%">
    <div class="rhh"><span class="rhi">🗂</span><div><b>Effectifs & annuaire</b><div class="m">${RHF.site!=="aino"?"Site sélectionné":RHF.sv==="N"?"Nettoyage":RHF.sv==="M"?"Manutention":"Tous services"}</div></div><span class="rho">Ouvrir ›</span></div>
    ${kv("Agents",A.length)}${kv("Encadrement",chefs.length)}${kv("Départs à confirmer",depart.error?"—":dep.length,dep.length?"#b45309":"")}</button>
    ${candidateRow}${work}</div>`:`<div class="card">${candidateRow}${work}</div>`;
  const cards=mainCards+directoryCard;
