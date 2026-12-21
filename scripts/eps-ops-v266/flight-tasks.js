const ftModel=t=>/^(?:psm|cargo|vol_fo|vol_cc|vol_wc|vm_[a-z_]+):/.test(t.modele||"");
let ftDate="",ftOrigin="vol",ftRefreshing=false;
async function ftTick() {
  const board=document.querySelector("[data-ft-board]");
  if(!board||document.hidden||NAV!=="tach"||ftRefreshing||document.querySelector("#md.on,dialog[open]")||
     /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName||"")||
     +board.dataset.ftBoard===Math.floor(Date.now()/60000)) return;
  ftRefreshing=true;
  try { await draw(1); } finally {ftRefreshing=false;}
}
setInterval(ftTick,2000);
document.addEventListener("visibilitychange",ftTick);
document.addEventListener("change",e=>{
  if(e.target.id==="ftDate" && e.target.validity.valid && e.target.value && TC==="retard"){
    ftDate=e.target.value;
    draw();
  }
});
// ---- EPS VUE ----
  // Un enregistrement par action, réparti selon la minute affichée sur le tableau.
  const tasksByFlight = new Map(), minute = Math.floor(now / 60000);
  const sameService = sv => !fsv || sv === fsv;
  const flights = new Map((vl.data || []).map(v => [v.id, v]));
  const recorded = TK.filter(t => t.jour === sel && ftModel(t) && sameService(tSv(t)));
  const byModel = new Map(recorded.map(t => [t.modele, t]));
  const shiftTime = (t, fallback) => {
    const m = /^(\d{1,2})[h:](\d{2})/.exec(t.heure || "");
    if (!m) return fallback;
    const start = Date.parse(t.jour+"T00:00:00Z")+(+m[1]*60 + +m[2])*60000;
    return start < s0.getTime() ? start + 86400000 : start;
  };
  function addFlight(x) {
    if (!sameService(x.sv) || !Number.isFinite(x.due) || x.v?.statut === "annule") return;
    const end = Math.floor(x.due / 60000);
    if (!x.done && minute < Math.floor(x.open / 60000) && minute <= end) return;
    x.late = !x.done && minute > end;
    tasksByFlight.set(x.key, x);
  }
  const received = r => r?.envoye_le || r?.recu_le;
  const completed = t => t?.cloture_le || t?.fait_le || t?.maj_le;
  // Les tâches générées gardent leur ouverture et leur échéance propres.
  for (const t of recorded) {
    if (t.statut === "annule") continue;
    const [kind,id] = t.modele.split(":");
    const v = kind === "psm" ? [...flights.values()].find(u=>u.sens==="A" && nvol(u.numero)===nvol(id)) : flights.get(id);
    if (/^vol_(fo|cc)$/.test(kind) && v && ids.includes(id)) continue;
    const due = t.echeance ? Date.parse(t.echeance) : shiftTime(t,s1.getTime());
    let open = shiftTime(t,Date.parse(t.created_at));
    if (open > due && open - due > 12*H) open -= 24*H;
    const num = v?.numero || t.fiche?.numero || (kind==="psm" ? id : "");
    const r = kind==="cargo" ? RP[id+"|cargo"] : null;
    const done = t.statut==="fait" || !!r;
    addFlight({key:t.modele, t, v, num, title:kind==="vm_fo"?"Rapport de vol · Interne":t.titre, due, open, sv:tSv(t),
      done, when:received(r)||completed(t), busy:t.statut==="en_cours", action:"epOpen", id:t.id, pdf:r?.pdf_url});
  }
  for (const v of VL) {
    const a=v.sens==="A", ref=Date.parse(v.heure_reelle||v.heure_estimee||v.heure_prevue);
    const refCheck=Date.parse(v.heure_estimee||v.heure_prevue);
    const id=v.id, num=v.numero, opened=ref-(a?10:30)*60000;
    const forVol=(kind)=>byModel.get(kind+":"+id);
    for(const item of chkItems(v)) {
      const dn=CK[id+"|"+item.k], key=item.k+":"+id;
      // Lorsque le contrôle possède déjà une fiche détaillée, elle fait foi.
      const model=({m_cc:"vm_cc",m_wc:"vm_wc",m_20:"vm_pos",m_chg:"vm_dp"})[item.k];
      if(model && byModel.has(model+":"+id+(item.k==="m_chg"?":chg":"")))continue;
      const due=item.d.getTime();
      addFlight({key,v,id,num,title:item.l,sv:item.sv,open:Math.min(refCheck-(a?90:215)*60000,due),due,
        action:"ftCheck",check:item.k,un:item.un,done:!!dn,when:dn?.fait_le,unavailable:dn?.etat==="indisponible"});
    }
    const report=(kind,category,title,sv,offset,action)=>{
      const t=forVol(kind),r=RP[id+"|"+category];
      if(t?.statut==="annule")return;
      const cab=category==="cabin", c=cab?cabById[id]:null;
      const valid=!!r || t?.statut==="fait", internal=c?.statut==="fait";
      const done=cab?internal && valid:valid;
      if(category==="wheelchairs" && !valid && !(PMRV[id]?.n>0))return;
      addFlight({key:kind+":"+id,v,id,num,title,sv,open:opened,due:t?.echeance?Date.parse(t.echeance):ref+offset*60000,
        action:cab&&!internal&&!CAB.writable()?"volfiche":done&&!cab?"volfiche":action,done,busy:!done&&(!!c||valid),
        when:received(r)||(valid?completed(t):null)||c?.valide_le,pdf:r?.pdf_url,
        note:cab?"Interne "+(internal?"fait":c?"en brouillon":"à faire")+" · JotForm "+(valid?"reçu":"en attente"):""});
    };
    report("vol_cc","cabin","Fiche de nettoyage cabine","N",a?30:0,"cabopen");
    report("vol_fo","flight_ops","Rapport de vol · JotForm","M",15,"foopen");
    report("vol_wc","wheelchairs","Rapport Wheelchairs","M",10,"wchopen");
  }
  const entries = [...tasksByFlight.values()];
  const overdue = entries.filter(x=>x.late).sort((a,b)=>b.due-a.due);
  const openFlights = entries.filter(x=>!x.done&&!x.late).sort((a,b)=>a.due-b.due);
  const closedFlights = entries.filter(x=>x.done).sort((a,b)=>(Date.parse(b.when)||0)-(Date.parse(a.when)||0));
  const ftClock = ms => hm(new Date(ms)) + (ymd(ms)>sel?" J+1":ymd(ms)<sel?" J−1":"");
  const ftWait = due => {
    const m=minute-Math.floor(due/60000);
    return m<60?m+" min":Math.floor(m/60)+" h"+(m%60?" "+m%60+" min":"");
  };
  function flightRow(x) {
    const {v,done,late,busy}=x, a=v?.sens==="A";
    const flightLabel=v ? (a?"Arrivée":"Départ")+(v.heure_reelle?(a?" réelle à ":" réel à ")+hm(new Date(v.heure_reelle)):" · "+volHoraireTexte(v)) : "";
    const mode=done?"Consulter":late?"Régulariser":busy?"Reprendre":"Ouvrir";
    const label=done?(x.unavailable?"Indisponible":"Fait")+(x.when?" à "+ftClock(x.when):""):late?"Retard de "+ftWait(x.due):busy?"En cours":"À faire";
    const attrs=`data-a="${x.action}" data-i="${E(x.id)}"${x.check?` data-k="${E(x.check)}" data-u="${done?1:""}" data-t="${E(x.title)}" data-label="${E(label)}" data-un="${x.un?1:""}"`:""}`;
    const button=done&&x.pdf ? `<a class="btn" target="_blank" rel="noopener" href="${E(x.pdf)}">Consulter</a>` :
      `<button type="button" class="btn ${late?"ftReg":done?"":"p"}" ${attrs}>${mode} ›</button>`;
    return `<article class="tkr ftEntry">
      <div class="ftNum">${x.num?`<b>✈ ${E(x.num)}</b> · `:""}${E(flightLabel)}${!fsv?" · "+(x.sv==="N"?"Nettoyage":"Manutention"):""}</div>
      <button class="ftTitle" type="button" ${attrs}>${E(x.title)}</button>
      ${x.note?`<div class="m">${E(x.note)}</div>`:""}
      <div class="ftEnd"><div class="${late?"ftDue":""}">Échéance <b>${ftClock(x.due)}</b><br>
      <span class="bd ${done?"ok":late?"bad":busy?"info":"warn"}">${E(label)}</span></div>${button}</div>
    </article>`;
  }
// ---- EPS VUE ----
  const latePage=TC==="retard", flightPage=TC==="vol";
  const shiftPending=n4scope.length-fait;
  const tab=(v,icon,label,count)=>`<button type="button" aria-pressed="${TC===v}" data-a="ftTab" data-k="${v}"><span aria-hidden="true">${icon}</span> ${label} <b>${count}</b></button>`;
  const controls=`<div class="ftSwitch" role="group" aria-label="Type de tâches">${tab("shift","☑","Tâches du shift",shiftPending)}${tab("vol","✈","Tâches de vol",openFlights.length)}</div>
  <button class="ftLate" data-a="ftLate" type="button">◷  Tâches en retard <b>${overdue.length}</b> ›</button>`;
  const styles=`<style>
  .ftSwitch,.ftFilters,.ftLate,.ftSwitch button,.ftEnd{display:flex;align-items:center;gap:7px}
  .ftSwitch,.ftLate,.ftFilters{margin:0}
  .ftSwitch{margin-top:1px}.ftPanel.card{margin:0}.ftFilterBar{display:flex;gap:3px;background:#dfe9f8;padding:4px;border-radius:12px}
  .ftFilterBar .btn{flex:1;min-width:0;padding:6px 2px;background:none;border:none;box-shadow:none;font-size:clamp(11px,3.2vw,14px);color:var(--m)}
  .ftFilterBar .btn.p{background:var(--card,#fff);color:var(--p);box-shadow:0 1px 4px #13326025}
  .ftHistory{display:flex;align-items:center;justify-content:space-between;gap:7px;flex-wrap:wrap}
  .ftHistory input{width:auto;min-width:0;max-width:100%;font:inherit;padding:8px}
  
  .ftSwitch button,.ftFilters button,.ftLate,.ftTitle{color:var(--t);font:inherit;font-size:14px;font-weight:700;min-height:44px;cursor:pointer;line-height:1.28}
  .ftSwitch button{flex:1;justify-content:center;padding:7px 4px;background:var(--card,#fff);border:1px solid var(--b);border-radius:30px;font-size:clamp(12px,3.35vw,15px)}
  .ftSwitch button[aria-pressed=true]{color:white;background:var(--p);border-color:var(--p)}
  .ftSwitch b,.ftLate b{border-radius:20px;background:#e7f0ff;color:#2055a5;min-width:22px;padding:3px 5px;line-height:1.25;font-size:12px}
  .ftLate{width:100%;padding:8px 13px;border-radius:12px;color:#ad1f34;background:#fff6f6;border:1px solid #f1c5cd}
  .ftLate b{margin-left:auto;background:#b8223c;color:white}
  .ftFilters{border-bottom:1px solid var(--b);padding-bottom:7px;margin-top:0;gap:2px}
  .ftFilters button{flex:1;padding:4px 1px;border:0;background:transparent;color:var(--m);border-radius:10px;font-size:clamp(12px,3.2vw,14px)}
  .ftFilters button[aria-pressed=true],.btn.ftReg{background:#e9f1ff;color:#1a54ad;border-color:#e9f1ff}
  .ftNum,.ftEnd{font-size:13px;color:var(--m)}.ftNum b{color:var(--p);font-size:14px}
  .ftTitle{display:block;width:100%;padding:5px 0;background:transparent;border:0;min-height:34px;font-size:16px;text-align:left;overflow-wrap:anywhere;white-space:pre-line}
  .ftEnd{justify-content:space-between;flex-wrap:wrap;margin-top:6px}.ftEnd .bd{margin-top:4px}.ftDue{color:#b21f36}
  .ftEnd>.btn{margin-right:20px;min-height:39px;padding:8px 12px;font-size:14px}.ftPanel .tkr{padding:14px 0}.ftPanel .tkr:last-child{padding-bottom:0}
  @media(max-width:390px){.ftSwitch button span{display:none}.ftSwitch button{gap:4px}.ftPanel.card{padding:11px}}
  @media(max-width:340px){.ftEnd>.btn{padding:8px}.ftSwitch button{font-size:11.5px}.ftFilters button{font-size:11px}}
  </style>`;
  const groups=(n,f)=>[["a_faire","À faire · "+n],["fait","Déjà fait · "+f],["","Toutes"]].map(([v,label])=>
    `<button type="button" data-a="tfl" data-v="${v}" aria-pressed="${TFL===v}">${label}</button>`).join("");
  const filters=`<div class="ftFilters" role="group" aria-label="État des tâches">${flightPage?groups(openFlights.length,closedFlights.length):groups(shiftPending,fait)}</div>`;
  const title=latePage?`<button type="button" class="btn" data-a="ftBack">← Retour au tableau</button>${head("Tâches en retard · "+overdue.length,fd(sel)+" · Shift de 08 h à 08 h","")}`:hd;
  const ftServices=fixe?svbar:`<div class="ftFilterBar">${sb2("", "Tous services")}${sb2("N","Nettoyage")}${sb2("M","Manutention")}</div>`;
  const common=title+sty+styles+`<div data-ft-board="${minute}" class="dys">${dys}</div>`+ftServices+
    (latePage?`<div class="m" style="margin:1px 0">Les tâches de vol restent ici jusqu’à leur régularisation.</div><div class="ftHistory"><label for="ftDate">Début du shift</label><input id="ftDate" type="date" max="${dstr(6)}" value="${sel}"></div>`:controls);
  if (latePage || flightPage) {
    const list=latePage?overdue:TFL==="fait"?closedFlights:TFL==="a_faire"?openFlights:[...openFlights,...closedFlights];
    const empty=latePage?"Aucune tâche de vol en retard pour ce shift.":TFL==="fait"?"Aucune tâche de vol terminée.":"Aucune tâche de vol dans ce créneau.";
    return common+`<div class="card ftPanel">${latePage?"":filters}${list.map(flightRow).join("")||`<div class="m">${empty}</div>`}</div>`+
      (!latePage&&fsv?await statsVolsCarte(sel,fsv,s0).catch(()=>""):"");
  }
// ---- EPS VUE ----
  ftTab(b){TC=b.dataset.k;TFL="a_faire";TV="jour";return draw()},
  ftLate(){ftDate="";ftOrigin=TC;TC="retard";return draw()},
  ftBack(){ftDate="";TC=ftOrigin;return draw()},
  ftCheck(b){
    const {i,k,t,label,un,u}=b.dataset;
    const button=(txt,extra,style)=>`<button class="btn ${style}" data-a="ftSaveCheck" data-v="${E(i)}" data-k="${E(k)}" ${extra}>${txt}</button>`;
    mdOpen(`<h2>Contrôle du vol</h2><p style="white-space:pre-line">${E(t)}</p><p>${E(label)}</p>
      <div class="row" style="gap:7px;flex-wrap:wrap">
      ${u?button("Annuler la validation",'data-u="1"',""):button("Valider","","p")+(un?button("Indisponible",'data-e="indisponible"',""):"")}
      <button id="no" class="btn" type="button">Fermer</button></div>`);
    $("#no").onclick=mdClose;
  },
  async ftSaveCheck(b){if(b.disabled)return;b.disabled=true;try{await ACT.chk(b);mdClose()}finally{b.disabled=false}},
