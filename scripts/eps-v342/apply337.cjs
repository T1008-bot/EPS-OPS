'use strict';
const fs = require('node:fs'), vm = require('node:vm');
const read = file => fs.readFileSync('dist/'+file,'utf8');
const replace = (s,a,b,n=1) => {
  if(s.split(a).length!==n+1)throw Error('Base EPS différente · '+a.slice(0,64));
  return s.split(a).join(b);
};
const html=replace(read('index.html'),'336-acces','337-paie',10);
const sw=replace(read('sw.js'),'336-acces','337-paie');
let js=read('eps-app-v266-3.js');
const change=(a,b,n)=>{js=replace(js,a,b,n)};
const block=(a,b,text)=>{
  const i=js.indexOf(a), j=js.indexOf(b,i+1);
  if(i<0||j<=i||js.lastIndexOf(a)!==i)throw Error('Section paie absente ou ambiguë · '+a);
  change(js.slice(i,j),text+'\n');
};

// Conserver les cellules de saisie en place lors d'une relecture du calcul serveur.
function client(){
  let cpQueue337=Promise.resolve(), cpRev337=0, cpView337='', cpCe337, cpError337=false;
  const cpId337=()=>JSON.stringify([UID,PAIE.a,PAIE.m,CPY,PSEL]);
  const cpMoney337=n=>Math.round((n+Number.EPSILON)*100)/100;
  const cpVisible337=()=>NAV==='compta'&&CPT==='paie'&&cpView337===cpId337()&&
    document.getElementById('cp337')?.dataset.view===cpView337;
  async function cpIdle337(){
    let q;
    do {q=cpQueue337;await q;} while(q!==cpQueue337);
  }
  function cpPatch337(rows){
    const next=document.createElement('div');
    next.innerHTML=cpRender337(rows,cpCe337);
    const current=document.getElementById('cp337');
    const source=next.querySelectorAll('[data-cp-live]'), target=current.querySelectorAll('[data-cp-live]');
    const oldRows=[...current.querySelectorAll('tr[data-cp-row]')], newRows=[...next.querySelectorAll('tr[data-cp-row]')];
    if(source.length!==target.length||oldRows.length!==newRows.length||
      oldRows.some((row,i)=>row.dataset.cpRow!==newRows[i].dataset.cpRow)){
      throw Error('La liste a changé. Rechargez la période.');
    }
    target.forEach((el,i)=>{el.innerHTML=source[i].innerHTML;});
    oldRows.forEach((row,i)=>{
      const fresh=newRows[i];
      row.style.background=fresh.style.background;
      [...row.cells].forEach((td,j)=>{
        const input=td.querySelector('.cpi'),updated=fresh.cells[j];
        if(!input){td.innerHTML=updated.innerHTML;return;}
        if(input!==document.activeElement)input.value=updated.querySelector('.cpi').value;
      });
    });
    CPD=rows;
  }
  function cpWrite337(lines,success){
    if(CPY||!cpVisible337()||!CPD?.length){toast('Rechargez la période avant de modifier la paie.');return;}
    const period=CPD[0].periode_debut,uid=UID,id=cpView337,rev=++cpRev337;
    cpQueue337=cpQueue337.then(async()=>{
      if(uid!==UID)return;
      let accepted=false;
      try{
        const {error}=await sb.rpc('paie_ajuster',{p_periode:period,p_lignes:lines});
        if(error)throw error;
        accepted=true;
        if(uid===UID)toast(success);
      }catch(e){toast('Enregistrement refusé · '+e.message);}
      if(uid!==UID||rev!==cpRev337||id!==cpView337||!cpVisible337())return;
      try{
        const data=await cptPaieData();
        if(rev!==cpRev337||id!==cpView337||!cpVisible337())return;
        if(!data.length||data[0].periode_debut!==period)throw Error('Période incorrecte');
        cpPatch337(data.filter(pMatch));
        cpError337=false;
      }catch(e){
        if(rev!==cpRev337||id!==cpView337||!cpVisible337())return;
        cpError337=true;
        toast((accepted?'Enregistré. ':'')+'Calcul indisponible. Rechargez la période avant tout export.');
      }
    });
    return cpQueue337;
  }
  function cpSave(cle,champs){
    const x=CPD?.find(r=>r.cle===cle);
    if(!x)return;
    return cpWrite337([{cle,...champs}],'Enregistré · '+x.nom);
  }
}
const source=client.toString();
change('async function cptPaieData() {',source.slice(source.indexOf('{')+1,source.lastIndexOf('}'))+'\nasync function cptPaieData() {');
change('const now = new Date(), last = PAIE.a < now.getUTCFullYear() ? 12 : Math.min(12, now.getUTCDate() > 25 ? now.getUTCMonth() + 2 : now.getUTCMonth() + 1), R = {};',`const now = new Date(), ongoing = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + (now.getUTCDate() > 25 ? 1 : 0), 1));
  const last = PAIE.a < ongoing.getUTCFullYear() ? 12 : PAIE.a === ongoing.getUTCFullYear() ? ongoing.getUTCMonth()+1 : 0, R = Object.create(null);`);
change('all.forEach(r => (r.data || []).forEach(x => { const o = R[x.cle]',`const failed=all.find(r=>r.error); if(failed)throw failed.error;
  all.forEach(r => (r.data || []).forEach(x => { const o = R[x.cle]`);
change('o[k] += +x[k] || 0); o.mois++; Object.assign(o, { nom: x.nom, groupe: x.groupe','o[k] = cpMoney337(o[k]+(+x[k]||0))); o.mois++; Object.assign(o, { nom: x.nom, fonction: x.fonction, groupe: x.groupe');
change('periode_fin: `${PAIE.a}-12-25`','periode_fin: `${PAIE.a}-${String(last).padStart(2,"0")}-25`');
block('  const [D, ce] = await Promise.all([cptPaieData()', '  const t = (k, A = L) =>',`  const id=cpId337();
  let rev,D,ce;
  do {
    await cpIdle337();
    if(id!==cpId337())return '';
    rev=cpRev337;
    [D,ce]=await Promise.all([cptPaieData(),CPY?{data:[]}:sb.from("confirmations_essai").select("*").eq("statut","a_confirmer").order("fin_essai")]);
    if(id!==cpId337())return '';
  }while(rev!==cpRev337);
  cpView337=id; cpCe337=ce; cpError337=false; CPD=D.filter(pMatch);
  return '<section id="cp337" data-view="'+E(id)+'">'+cpRender337(CPD,ce)+'</section>';
}
function cpRender337(L,ce){`);
change('const row = x => `<tr${x.ajuste', 'const row = x => `<tr data-cp-row="${E(x.cle)}"${x.ajuste');
change('const tot = (A, l, st) => `<tr style=', 'const tot = (A, l, st) => `<tr data-cp-live style=');
change('<div class="g">${kp("masse"', '<div data-cp-live class="g">${kp("masse"');
change('const resume = PSEL == "tout" ? `<div style=', 'const resume = PSEL == "tout" ? `<div data-cp-live style=');
change('const head2 = `<div style="background:${col}', 'const head2 = `<div data-cp-live style="background:${col}');
change('const cards = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr))','const cards = `<div data-cp-live style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr))');
change('resume + BL.map(bloc).join("") + `<div class="card"', 'resume + BL.map(bloc).join("") + `<div data-cp-live class="card"');
change('<th>Autres retenues</th><th>Retenue absences / MAP</th>','<th>Autres retenues</th>${CPY?"":"<th>1/30 (MRU)</th>"}<th>Retenue absences / MAP</th>');
change('${inp(x, "autres_retenues", 70)}</td><td>${+x.retenue_absences ?', '${inp(x, "autres_retenues", 70)}</td>${CPY?"":`<td>${x.tarif_retenue==null?"—":Number(x.tarif_retenue).toLocaleString("fr-FR",{minimumFractionDigits:2,maximumFractionDigits:2})}</td>`}<td>${+x.retenue_absences ?');
change('${t("autres_retenues", A).toLocaleString("fr-FR")}</td><td>${t("retenue_absences", A)', '${t("autres_retenues", A).toLocaleString("fr-FR")}</td>${CPY?"":"<td></td>"}<td>${t("retenue_absences", A)');
change('<td colspan="20" style="background:','<td colspan="${CPY?20:21}" style="background:');
change('salaires de base selon les notes de service n° 0016 et 0017','grille de la période et ajustements individuels');
change('Absences non justifiées et mises à pied : salaire mensuel ÷ 30 retenu par jour, un même jour n’est retenu qu’une fois.', 'Chaque jour d’absence non justifiée ou de mise à pied compte une seule fois. Dès la paie de janvier 2027, la retenue correspond au salaire mensuel applicable × jours retenus ÷ 30. Seul le total est arrondi au centime. Le tarif journalier affiché est indicatif.');
block('async function cpSave(cle, champs) {','/* Entrée : enregistre','');
change('if (f != "observation" && v !== "" && isNaN(+v.replace(",", ".")))','if (f != "observation" && v !== "" && !Number.isFinite(+v.replace(",", ".")))');
change('if (e.target.id != "cpimp" || !e.target.files[0]) return; const file = e.target.files[0]; e.target.value = "";',`if (e.target.id != "cpimp" || !e.target.files[0]) return; const file = e.target.files[0]; e.target.value = "";
  const id=cpId337();await cpIdle337();
  if(!cpVisible337()||CPY||id!==cpView337||cpError337)return toast("Rechargez la période avant l’import.");
  const snapshot=CPD;`);
change('rows.forEach(r => { const x = (CPD || []).find(d => d.cle == String(r["Clé"]', 'if(snapshot!==CPD||!cpVisible337())return toast("La période a changé.");\n    rows.forEach(r => { const x = (CPD || []).find(d => d.cle == String(r["Clé"]');
block('    $("#cpgo").onclick = async () => { const L = ch.map','  } catch (err) { toast("Import impossible',`    $("#cpgo").onclick = async () => {
      if(snapshot!==CPD||id!==cpView337||!cpVisible337())return toast("La paie a changé. Recommencez l’import.");
      const L=ch.map(({x,diff})=>({cle:x.cle,...diff}));
      mdClose();await cpWrite337(L,L.length+" ligne(s) importée(s)");
    };`);
change('async paiexls(b) { const L = CPD || [];','async paiexls(b) { const id=cpId337(); await cpIdle337(); if(!cpVisible337()||cpError337||cpView337!==id)return toast("Rechargez la paie avant l’export."); const L = CPD || [];');
change('try { await loadXLSX(); const cols = r => ({ "Clé":','try { await loadXLSX(); await cpIdle337(); if(!cpVisible337()||cpError337||CPD!==L)throw Error("La paie a changé. Relancez l’export."); const cols = r => ({ "Clé":');
change('"Jours retenus (absence/MAP)": r.jours_retenus || 0','...(CPY?{}:{"1/30 (MRU)":r.tarif_retenue==null?"":Number(r.tarif_retenue)}), "Jours retenus (absence/MAP)": r.jours_retenus || 0');
change('sum = (A, k) => A.reduce((s, x) => s + (+x[k] || 0), 0), tl =','sum = (A, k) => cpMoney337(A.reduce((s, x) => s + (+x[k] || 0), 0)), tl =');
change('tl(L, "TOTAL " + siteNom(CSITE))','tl(L, "TOTAL " + pSelLab())');
change('...Array(13).fill({ wch: 12 })','...Array(CPY?15:16).fill({ wch: 16 })');
change('`Paie_${CSITE}_${CPY ?', '`Paie_${PSEL.replace(":","_")}_${CPY ?');
change('siteNom(CSITE))}</h2>${Object.entries(G)','pSelLab())}</h2>${Object.entries(G)');
change('siteNom(CSITE))}</h2>${A.map(x => `<div class="li">','pSelLab())}</h2>${A.map(x => `<div class="li">');
for(const [name,body] of [['sw.js',sw],['eps-app-v266-3.js',js]])new vm.Script(body,{filename:name});
for(const [name,body] of [['index.html',html],['sw.js',sw],['eps-app-v266-3.js',js]])fs.writeFileSync('dist/'+name,body);
console.log('EPS v337 · Paie et retenues actualisées');
