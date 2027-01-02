'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const nav = fs.readFileSync(path.join(__dirname, 'navigation.js'), 'utf8');
for (const i of [1,2,3]) {
  const file = 'dist/eps-app-v266-' + i + '.js';
  let src = fs.readFileSync(file, 'utf8');
  function once(from, to) {
    if (!from || src.split(from).length !== 2) throw Error('EPS 371 · repère inattendu ' + String(from).slice(0,75));
    src = src.replace(from, () => to);
  }
  function region(from, to, fn) {
    const a = src.indexOf(from), b = src.indexOf(to, a + 1);
    if (a < 0 || b < 0) throw Error('EPS 371 · bloc absent ' + from);
    const chunk = src.slice(a, b);
    const next = fn(chunk);
    if (chunk === next) throw Error('EPS 371 · bloc inchangé ' + from);
    once(chunk, next);
  }
  if (i === 1) {
    once('<div id="fx">', '<div id="fx" style="scroll-margin-top:62px">');
    once('h: NAVH.slice(-10), ', '');
    once('NAVH.push(NAV); NAV = "ir";', 'await navGo("ir");');
    region('function ficheDraw(k) {', 'const EVR =', s =>
      s.replace('$("#mf").innerHTML = ', '$("#mf").innerHTML = ficheButton371(k) + '));
  }
  if (i === 2) {
    // Une signature manquante ouvre une étape intermédiaire du dossier RH.
    once('function msigOpen(apres) {', 'function msigOpen(apres, parent371) {');
    once('maSig().then(u => { $("#sgcur").innerHTML = u ?', `const current = $("#sgcur");
  if (parent371) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "btn"; b.id = "sigBack371";
    b.textContent = "← Retour · Discipline";
    b.onclick = parent371;
    $("#mf").prepend(b);
    $("#mf").scrollTop = 0;
  }
  maSig().then(u => { if (!current.isConnected || current !== $("#sgcur")) return; current.innerHTML = u ?`);
    once('NAV===c.nav)discOpen370(mat,kind,id)});', `NAV===c.nav)discOpen370(mat,kind,id)}, () => {
        if (c!==discFlow370.active || UID!==c.user || NAV!==c.nav || !ficheOK370(mat)) return mdClose();
        discFlow370.active=null;
        ficheQuick370(mat,"disc");
      });`);
  }
  if (i === 3) {
    region('let NAVH = (() =>', ', NAVY = navLu()', () => 'let NAVH = []');
    region('async function navGo(p) {', 'function sxCards(h, only, sauf) {', () => nav + '\n');
    once('if (!ok.includes(NAV)) NAV = ok[0];\n  volSuiviVue();',
         'if (!ok.includes(NAV)) NAV = ok[0];\n  syncParents371(ok);\n  volSuiviVue();');
    once('mn.innerHTML = backBar(h) + h;', 'syncParents371(ok); mn.innerHTML = backBar(h) + h;');
    once('p == NAV || (p == "rh" && RH_P.includes(NAV))', 'p === (NAVH[0] || NAV)');
    once('if(b.closest("#nv")){NAVH=[];NAV=p;effect=draw();}\n      else effect=navGo(p);','effect=navGo(p);');
    once('EQS.push(x.dataset.e);', 'EQS = x.dataset.e === "*" ? ["*"] : ["*", x.dataset.e];');
    once('u.innerHTML = VC[pv] || "";', 'u.innerHTML = pv === NAV ? "" : VC[pv] || "";');
    once('vreg() { VM = "reg"; navGo("vols");', 'vreg() { VM = "reg"; if (NAV === "vols") draw(); else navGo("vols");');
    once("      NAVH.push('compta');\n      try{history.pushState({eps:NAVH.length},'')}catch{}\n", '');
  }
  // Les entrées de sous-rubriques passent toutes par draw(), y compris les notifications.
  src = src.replace(/NAVH\.push\("(disc|pres|eff|prof|arc)"\); ?/g, '')
           .replace(/try \{ history\.pushState\(\{ eps: NAVH\.length \}, ""\); \} catch \([ey]\) \{ \} /g, '');
  if (/NAVH\.(push|pop|shift)|eps: NAVH\.length/.test(src)) throw Error('EPS 371 · historique résiduel ' + file);
  new vm.Script(src, {filename:file});
  fs.writeFileSync(file, src);
}
for (const file of ['dist/index.html','dist/sw.js']) {
  const src = fs.readFileSync(file,'utf8');
  if (!src.includes('370.0.1-conges')) throw Error('EPS 371 · version précédente absente ' + file);
  fs.writeFileSync(file, src.replaceAll('370.0.1-conges','371-retour-parent'));
}
console.log('EPS 371 · Navigation vers la page parente');
