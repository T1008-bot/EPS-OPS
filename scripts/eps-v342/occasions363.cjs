'use strict';
const vm = require('node:vm');

// The two generated chunks share the occasion calendar and the global UI state.
module.exports = function occasions363(out) {
  const rh = 'dist/eps-app-v266-2.js';
  const ui = 'dist/eps-app-v266-3.js';
  function edit(file, pattern, replacement, expected = 1) {
    let matches = 0;
    const result = out[file].replace(pattern, () => {
      matches++;
      return replacement;
    });
    if (matches !== expected) throw Error('Occasions : repère inattendu dans ' + file + ' (' + pattern + ')');
    out[file] = result;
  }

  // Remove the controls, the legacy daily suppression flag and its handler.
  edit(rh, /\$\{force\?""\s*:\s*'<button type="button" data-a="occx"[^>]*>[^<]*<\/button>'\}/g, '');
  edit(ui, /\$\{force \? "" : \x60<button type="button" data-a="occx"[^>]*><span[^>]*>[^<]*<\/span><\/button>\x60\}/g, '');
  edit(ui, /<button type="button" data-a="occx"[^>]*>[^<]*<\/button>/g, '', 2);
  edit(ui, / let masque = false; if \(!force\) try \{ masque = localStorage\.getItem\("occx_"[^\n]+?\n\s*if \(masque\) return "";/g, '\n ');
  edit(ui, / occx\(\) \{ try \{ localStorage\.setItem\("occx_"[^\n]+?\},(?= occliste\(\))/g, '');

  // Use the same UTC day as today() and the existing calendar. A sleeping PWA
  // can miss a timer, so the first visible frame also checks the day.
  edit(ui, /let occDay314=today\(\); function occApply\(\) \{ if\(occDay314!==today\(\)&&!OCCAP\)\{occDay314=today\(\); OCCL=null;OCCX=null;OCCCONF=false;\}/g, `let occDay314=today(), occTimer363=null, occRequest363=0;
function occWake363() {
  if (ME && !OCCAP && occDay314!==today()) occApply();
}
function occArm363() {
  clearTimeout(occTimer363);
  const next = Date.parse(today()+"T00:00:00Z")+86400000;
  occTimer363=setTimeout(() => {
    occTimer363=null;
    occWake363();
  }, Math.max(1,next-Date.now()+25));
}
addEventListener("visibilitychange", () => {
  if (document.visibilityState==="visible") occWake363();
});
function occApply() {
  const rollover = occDay314!==today() && !OCCAP;
  if (rollover) {
    occDay314=today(); OCCL=null; OCCX=null; OCCCONF=false;
    document.querySelector("#mn .occb")?.remove();
  }
  if (rollover || occTimer363===null) occArm363();`);

  // A response begun yesterday must never restore an expired occasion.
  edit(ui, /if \(OCCL === null\) \{ OCCL = \[\]; sb\.from\("occasions"\)/g,
    'if (OCCL === null) { const request=++occRequest363, day=today(); const current=()=>request===occRequest363 && day===today(); OCCL = []; sb.from("occasions")');
  edit(ui, /\.order\("ordre"\)\.then\(\(\{ data \}\) => \{ OCCL = data \|\| \[\]; OCCX = occPour\(today\(\)\);/g,
    '.order("ordre").then(({data,error}) => { if (!current()) return; if (error) { OCCL=null; return; } OCCL = data || []; OCCX = occPour(today());');
  edit(ui, /annivMoi\(\)\.then\(a => \{ if \(a\) \{ OCCX = a;/g,
    'annivMoi().then(a => { if (a && current()) { OCCX = a;');
  edit(ui, /\}, \(\) => \{ \}\); return; \}(?=\s*const o = OCCAP \|\| OCCX, r = document.documentElement.style;)/g,
    '}, () => { if(current()) OCCL=null; }); if (!rollover) return; }');
  edit(ui, /setTimeout\(occConfettis, 400\);/g,
    'setTimeout(() => { if (OCCX===o && occDay314===today() && !OCCAP) occConfettis(); }, 400);');

  for (const file of [rh, ui]) {
    if (out[file].includes('occx')) throw Error('Fermeture de bannière résiduelle : ' + file);
    new vm.Script(out[file], {filename:file});
  }
};
