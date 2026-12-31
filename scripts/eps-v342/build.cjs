'use strict';
const {join} = require('node:path');
const {execFileSync} = require('node:child_process');
require('../eps-v325/apply.cjs');
const steps = [
  "apply326.cjs",
  "apply327.cjs",
  "apply328.cjs",
  "apply329.cjs",
  "apply330.cjs",
  "apply333.cjs",
  "apply334.cjs",
  "apply335.cjs",
  "apply336.cjs",
  "apply337.cjs",
  "apply338.cjs",
  "paie339.cjs",
  "separe339.cjs",
  "apply339.cjs",
  "apply340.cjs",
  "apply341.cjs",
  "apply342.cjs"
];
for (const step of steps) execFileSync(process.execPath, [join(__dirname, step)], {stdio:'inherit'});
