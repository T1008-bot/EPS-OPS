import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const buildTag = '369-conges';
const previous = '368-de-rh-avis';
const bridge = fs.readFileSync(fileURLToPath(new URL('./integration.js', import.meta.url)), 'utf8').replace(/\r\n/g, '\n');

// Un seul point d'insertion par action. Si le rendu change, arrêter la livraison.
function put(text, anchor, change) {
  const at = text.indexOf(anchor);
  if (at < 0 || text.indexOf(anchor, at + anchor.length) >= 0)
    throw Error('Point d’intégration Congés absent ou multiple : ' + anchor.slice(0, 52));
  return text.slice(0, at) + change(anchor) + text.slice(at + anchor.length);
}

export function transform369(name, input) {
  let s = input;
  if (name === 'eps-app-v266-1.js') {
    s = put(s, '<div id="fx">${k ? fxHTML(k)', a =>
      "${FC.vis ? conges369.button('Congés', 'rh', a.matricule) : ''}\n" + a);
  } else if (name === 'eps-app-v266-2.js') {
    s = put(s, 'if(/^de-avis:\\d+$/.test(r))return await avisRoute367', a =>
      "if(r.startsWith('conge:')){\n" +
      "   const target=conges369.reference(r);\n" +
      "   if(!target||L!=='compta'||!ok||VUE||!cpRead339())return no();\n" +
      "   if(!await page('compta'))return no();\n" +
      "   return (await conges369.open('notice',target.mat,target))&&current()||no();\n" +
      " }\n " + a);
  } else if (name === 'eps-app-v266-3.js') {
    s = put(s, '<h2 id="cpTitle339">Anomalies à vérifier</h2>', a =>
      a + "${conges369.button('Vérifier les congés','checks')}");
    s = put(s, "return header('Congés annuels',current+' · '+pSelLab())+", a =>
      a + "conges369.button('Gérer les congés','payroll')+");
    s = put(s, "const shortcuts='<div class=\"cp362-shortcuts\" data-cp-live>'+",
      a => a + "\n    conges369.button('Gérer les congés','payroll')+");
    s = put(s, '${k == "nj" && x.nj ?', () =>
      '${k === "conges" ? conges369.cell(x) : k == "nj" && x.nj ?');
    s = put(s, '#cp337 h2{font-size:18px;letter-spacing:-.4px}', a =>
      a + '\n#cp337 button.cp369-cell{display:inline-flex;align-items:center;justify-content:center;background:var(--pl);color:var(--p);border:0;border-radius:7px;min-height:32px;min-width:32px;font:inherit;font-weight:700;cursor:pointer}' +
      '\n#cp337 button.cp369-cell:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
      '\n@media(pointer:coarse){#cp337 button.cp369-cell{min-width:42px;min-height:42px}}');
    s += '\n' + bridge;
  } else if (name === 'index.html' || name === 'sw.js') {
    if (!s.includes(previous)) throw Error('Version de cache inattendue : ' + name);
    s = s.replaceAll(previous, buildTag);
  } else throw Error('Ressource non prévue : ' + name);
  if (name.endsWith('.js')) new Function(s);
  return s;
}

export function apply369(out, source) {
  const panel = fs.readFileSync(path.join(source,'leave-panel.js'),'utf8').replace(/\r\n/g, '\n');
  if (!panel.includes('EPSLeave')) throw Error('Module Congés introuvable');
  new Function(panel);
  const entries = ['eps-app-v266-1.js','eps-app-v266-2.js','eps-app-v266-3.js','index.html','sw.js'];
  const changes = entries.map(file => [file, transform369(file, fs.readFileSync(path.join(out,file),'utf8'))]);
  changes.push(['leave-panel.js',panel]);
  for (const [file, text] of changes) fs.writeFileSync(path.join(out,file),text);
}
