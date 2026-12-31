'use strict';
const fs=require('node:fs'), vm=require('node:vm');
const read=file=>fs.readFileSync('dist/'+file,'utf8');
function change(s,from,to,count=1){
  const parts=s.split(from);
  if(parts.length!==count+1)throw Error('Base EPS v337 inattendue · '+from.slice(0,55));
  return parts.join(to);
}
const html=change(read('index.html'),'337-paie','338-paie',10);
const sw=change(read('sw.js'),'337-paie','338-paie');
let app=read('eps-app-v266-3.js');
// Les boutons de mois sont partagés avec les primes. L’année ne change que dans la vue paie.
const annual='  cpy() { CPY = true; draw(); },';
app=change(app,annual,`  cpyear338(b) {
    const a=Number(b.dataset.year);
    if (!PAIE || !Number.isInteger(a) || Math.abs(a-PAIE.a)!==1) return;
    PAIE={...PAIE,a};
    draw();
  },
${annual}`);
const months='<div class="card row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap">${mo.map(m => `<button class="btn ${!CPY';
app=change(app,months,[
  '<div class="card">',
  '<div class="row" role="group" aria-label="Année de paie" style="gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:10px">',
  '<button type="button" class="btn" data-a="cpyear338" data-year="${PAIE.a-1}" aria-label="Année précédente, ${PAIE.a-1}">‹ ${PAIE.a-1}</button>',
  '<strong aria-live="polite">Année ${PAIE.a}</strong>',
  '<button type="button" class="btn" data-a="cpyear338" data-year="${PAIE.a+1}" aria-label="Année suivante, ${PAIE.a+1}">${PAIE.a+1} ›</button>',
  '</div>',
  months.replace('class="card row"','class="row"')
].join(''));
app=change(app,'data-a="cpy">${PAIE.a}</button></div>`','data-a="cpy" aria-pressed="${CPY}">Total annuel ${PAIE.a}</button></div></div>`');
app=change(app,
  'Dès la paie de janvier 2027, la retenue correspond au salaire mensuel applicable × jours retenus ÷ 30. Seul le total est arrondi au centime. Le tarif journalier affiché est indicatif.',
  'Dès la paie de janvier 2027, la retenue mensuelle de chaque agent est calculée sur le salaire mensuel applicable × jours retenus ÷ 30. Seul le total des absences non justifiées et des mises à pied est arrondi au MRU inférieur. Le tarif journalier affiché à deux décimales est indicatif.');
for(const [name,code] of [['eps-app-v266-3.js',app],['sw.js',sw]])new vm.Script(code,{filename:name});
for(const [name,text] of [['index.html',html],['sw.js',sw],['eps-app-v266-3.js',app]])fs.writeFileSync('dist/'+name,text);
console.log('EPS v338 · Navigation par année de paie et règle d’arrondi');
