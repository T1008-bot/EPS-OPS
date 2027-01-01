'use strict';
const fs=require('node:fs');
const path=require('node:path');

module.exports=function(s){
  const part=name=>fs.readFileSync(path.join(__dirname,'home362.'+name),'utf8');
  const once=(old,value)=>{
    if(s.split(old).length!==2)throw Error('Repère paie 362 non unique · '+old.slice(0,80));
    s=s.replace(old,()=>value);
  };
  const section=(start,stop)=>{
    const a=s.indexOf(start),b=s.indexOf(stop,a+start.length);
    if(a<0||b<0)throw Error('Repère paie 362 absent · '+start);
    return s.slice(a,b);
  };

  // Les rubriques comptables restent accessibles sous Actions dans la seule vue de paie.
  once('return nav + body;\n};\ndocument.addEventListener("change", e => { if (e.target.id == "csite")',
    'return CPT==="paie"&&body.includes("<section id=")?body:nav + body;\n};\ndocument.addEventListener("change", e => { if (e.target.id == "csite")');
  once('const pSelLab = () => PSEL == "tout" ? "Tout (tous les sites et services)"',
    'const pSelLab = () => PSEL == "tout" ? "Tous les sites"');
  once('o("tout", "Tout (tous les sites et services)")','o("tout", "Tous les sites")');
  once('<select id="psel" style="width:auto;min-width:260px;font-weight:700">',
    '<select id="psel" aria-label="Sites et services" style="width:100%;min-width:0;font-weight:600">');
  once('o("ville", "Sites ville (tous)")','o("ville", "Sites ville et direction")');
  once('PSEL.startsWith("site:") ? b == "ville"', 'PSEL==="ville" ? ["ville","dir"].includes(b) : PSEL.startsWith("site:") ? b == "ville"');
  once('PSEL.startsWith("site:") ? ["ville"] : [PSEL]', 'PSEL==="ville" ? ["ville","dir"] : PSEL.startsWith("site:") ? ["ville"] : [PSEL]');
  once('PSEL == "manut" ? "Manutention et opérations" : PSEL.startsWith("site:")',
    'PSEL == "manut" ? "Manutention et opérations" : PSEL==="ville"?"Sites ville et direction":PSEL.startsWith("site:")');

  // Les colonnes métiers, leurs contrôles, les règles de congé et les
  // confirmations d'essai restent les mêmes que sur la grille précédente.
  const essais=section('   + (att.length && !CPY ?','\n   + `<div data-cp-live class="g">').slice(5);
  const thd=section('const thd = `<tr><th>Matricule</th>','\n      const ch =');
  const help=section('   + `<div class="m">${ed ? "Les cases blanches','</div>`;').slice('   + `<div class="m">'.length);
  const replacement='   + cpHome362({L,att,essais:'+essais+',deb,fin,retenues351,row,tot,t,thd:'+
    thd.slice('const thd = '.length,-1).replace('<th>Observation</th>','<th>Réalisé</th><th>Observation</th>')+
    ',help:`'+help+'`});\n}\n\n'+part('js')+'\n\n';
  once(section('   + head(`Salaire et paie · Situation globale · ','/* Entrée :'),replacement);
  once(section('  const kp = (k, titre, v, s, cl) =>','  const inp = (x, k, w)'),'');
  once('ed = !CPY;', 'ed = !CPY&&!VUE;');
  once('  const sansDate = L.filter(x => x.statut == "inconnu").length, retenues351 = cpRetenues351(L);',
    '  const retenues351 = cpRetenues351(L);');
  once('<style>.hs358-panel{','<style>'+part('css')+'\n.hs358-panel{');
  once('<td>${inp(x, "observation", 130)}</td>',
    '<td class="cp362-paid">${versementPaie362(x)}</td><td class="cp362-obs"><div class="m" data-note362>${E(ligneSuivi362(x).observation||"")}</div>${inp(x, "observation", 130)}</td>');
  once('<span data-hs358="${E(x.cle)}"></span></td>',
    '<div class="m">${E([...new Set([x.groupe,x.statut==="administration"?"":x.fonction].filter(Boolean))].join(" · "))}</div><span data-hs358="${E(x.cle)}"></span></td>');
  once('<td>${t("net", A).toLocaleString("fr-FR")}</td><td></td><td></td>',
    '<td>${t("net", A).toLocaleString("fr-FR")}</td><td>${totalPaye362(A)}</td><td></td><td></td>');
  once('if(input!==document.activeElement)input.value=updated.querySelector(\'.cpi\').value;',
    'if(input!==document.activeElement)input.value=updated.querySelector(\'.cpi\').value;\n        const info=td.querySelector("[data-note362]");if(info)info.textContent=updated.querySelector("[data-note362]").textContent;');

  once('if(!input){td.innerHTML=updated.innerHTML;return;}',
    'if(!input){td.innerHTML=updated.innerHTML;const more=td.querySelector(".cp362-expand");if(more&&row.classList.contains("show362")){more.setAttribute("aria-expanded","true");more.textContent="Replier"}return;}');

  // Le bouton Retour et le geste de retour du téléphone dépilent aussi les listes de paie.
  once('const p = NAVH.pop(); if (p == "eff"', 'const p = NAVH.pop(); const back362=p==="compta"&&NAV==="compta"&&PGO.page362; if(back362) { PGO.page362="";PGO.equipe362="";PGO.chauffeurs362=false; } if (p == "eff"');
  once('NAV = p; NAVDIR = "b"; SXA = null; draw(); }',
    'NAV = p; NAVDIR = "b"; SXA = null; draw().then(()=>{if(back362&&cpVisible337()&&!PGO.page362)document.getElementById("mn").scrollTop=PGO.scroll362||0}); }');
  once('async function cptPaie() {', 'async function cptPaie() {\n  if(NAVH[NAVH.length-1]!=="compta")PGO.page362="";');
  once('cpt(b) { CPT = b.dataset.k; draw(); }','cpt(b) { PGO={}; CPT = b.dataset.k; draw(); }');
  s=s.replace('L.filter(x => +x[f]).sort((a, b) => b[f] - a[f]);','L.filter(x => +x[f] || k === "renf" && +x.montant_renforts).sort((a, b) => b[f] - a[f]);')
    .replace('Primes, HS et frais · retenues<br>','Primes, frais et retenues<br>')
    .replace('prime: "Primes, HS, frais et retenues"','prime: "Primes, frais et retenues"')
    .replace('<th>Primes, HS et frais</th><th>Retenue prêts</th>','<th>Primes et frais</th><th>Retenue prêts</th>')
    .replace('total des primes, HS et frais','total des primes et frais');
  return s+'\n;\n'+actions362;
};

const actions362=`
function periodePaie362(a,m){
  if(!cpVisible337()||!Number.isInteger(a)||!Number.isInteger(m)||m<1||m>12||a<2000||a>2100)return;
  PAIE={a,m};CPY=false;PGO={};return draw();
}
function moisPaie362(a){
  if(!cpVisible337()||!Number.isInteger(a)||a<2000||a>2100)return;
  const id=cpView337;
  const buttons=MOIS.map((m,i)=>'<button type="button" class="btn '+(!CPY&&PAIE.a===a&&PAIE.m===i+1?'p':'')+'" data-mo="'+(i+1)+'">'+E(m)+'</button>').join('');
  mdOpen('<div id="cp362-dates"><div class="row"><h2>Mois de paie</h2><button type="button" class="btn" id="no" aria-label="Fermer">✕</button></div>'+
    '<div class="row"><button type="button" class="btn" data-year="-1" aria-label="Année précédente">‹</button><strong>'+a+'</strong>'+
    '<button type="button" class="btn" data-year="1" aria-label="Année suivante">›</button></div><div>'+buttons+'</div></div>');
  $('#no').onclick=mdClose;
  $('#cp362-dates').onclick=e=>{
    const b=e.target.closest('button');
    if(!b||!cpVisible337()||id!==cpView337)return;
    if(b.dataset.year)return moisPaie362(a+Number(b.dataset.year));
    if(b.dataset.mo){mdClose();return periodePaie362(a,Number(b.dataset.mo))}
  };
}
async function basculePaie362(button,action){
  const id=cpView337;
  await cpIdle337();
  if(!button.isConnected||!cpVisible337()||id!==cpView337)return;
  if(cpError337)return draw();
  const state=etatPaie362(),root=document.getElementById('cp337');
  const reload=action(state);
  if(reload){
    await draw();
    if(cpVisible337())document.getElementById('mn').scrollTop=0;
    return;
  }
  root.innerHTML=cpRender337(CPD,cpCe337);
  lab(root);
  void actualiserHeures358();
  void actualiserSolde355();
  const mn=document.getElementById('mn');
  if(state.page362)mn.scrollTop=0;
  else{
    const group=root.querySelector('.cp362-groups'),panel=root.querySelector('.cp362-choices');
    if(group&&panel&&group.getBoundingClientRect().bottom>mn.getBoundingClientRect().bottom){
      const dy=panel.getBoundingClientRect().top-mn.getBoundingClientRect().top-root.querySelector('.cp362-command').offsetHeight;
      if(dy>0)mn.scrollTop+=dy;
    }
  }
}
Object.assign(ACT,{
  cp362Cols(b){
    const panel=b.closest('.cp362-toolbar').nextElementSibling;
    const expanded=panel.querySelector('.cp362-grid').classList.toggle('full362');
    panel.scrollLeft=0;
    b.setAttribute('aria-expanded',String(expanded));
    b.textContent=expanded?'Vue compacte':'Détail du calcul';
  },
  cp362Expand(b){
    const on=b.closest('tr').classList.toggle('show362');
    b.setAttribute('aria-expanded',String(on));
    b.textContent=on?'Replier':'Détail';
  },
  cp362Dates(){moisPaie362(PAIE.a)},
  cp362Shift(b){
    const d=Number(b.dataset.step);
    if(!cpVisible337()||![1,-1].includes(d))return;
    if(CPY&&(PAIE.a+d<2000||PAIE.a+d>2100))return;
    if(CPY)return ACT.cpyear338({dataset:{year:PAIE.a+d}});
    const n=PAIE.a*12+PAIE.m-1+d;
    return periodePaie362(Math.floor(n/12),n%12+1);
  },
  cp362Service(b){
    return basculePaie362(b,state=>{
      state.bloc362=b.dataset.key;
      if(PSEL!=='tout'){
        PSEL='tout';state.periode362=cpId337();return true;
      }
    });
  },
  cp362All(b){return ACT.cp362Open(b)},
  cp362Open(b){
    return basculePaie362(b,state=>{
      const page=b.dataset.page||'all';
      const reload=page==='all'&&PSEL!=='tout';
      if(reload){PSEL='tout';state.periode362=cpId337()}
      state.page362=page;state.equipe362=b.dataset.group||'';state.chauffeurs362=false;
      state.scroll362=document.getElementById('mn').scrollTop;
      NAVH.push('compta');
      try{history.pushState({eps:NAVH.length},'')}catch{}
      return true;
    });
  },
  cp362Drv(b){
    return basculePaie362(b,state=>{state.chauffeurs362=b.dataset.list==='drv'});
  }
});
document.addEventListener('click',e=>{
  const menu=document.querySelector('#cp337 .cp362-actions[open]');
  if(menu&&(!menu.contains(e.target)||e.target.closest('button')))menu.open=false;
},true);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    const menu=document.querySelector('#cp337 .cp362-actions[open]');
    if(menu){menu.open=false;menu.querySelector('summary').focus()}
  }
});
`;
