'use strict';
const fs=require('node:fs'),path=require('node:path'),{patch}=require('./frontend.cjs');
const out=path.resolve(process.cwd(),'dist');patch(out);
for(const name of ['index.html','sw.js']){const p=path.join(out,name),s=fs.readFileSync(p,'utf8');if(!s.includes('372-access'))throw Error('EPS 374: previous cache tag missing '+name);fs.writeFileSync(p,s.replaceAll('372-access','374-kpi'));}
new Function(fs.readFileSync(path.join(out,'sw.js'),'utf8'));console.log('EPS 374 · Bilan opérationnel, présence et délais');
