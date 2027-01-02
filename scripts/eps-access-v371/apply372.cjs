'use strict';
// Approved release candidate: apply only after EPS 371 signature navigation.
const fs=require('node:fs'),path=require('node:path'),{apply}=require('./frontend.cjs');
const output=path.resolve(process.cwd(),'dist');
apply(output);
for(const name of ['index.html','sw.js']){
 const file=path.join(output,name),source=fs.readFileSync(file,'utf8');
 if(!source.includes('371-retour-parent'))throw Error('EPS 372: previous cache tag missing '+name);
 fs.writeFileSync(file,source.replaceAll('371-retour-parent','372-access'));
}
new Function(fs.readFileSync(path.join(output,'sw.js'),'utf8'));
console.log('EPS 372 · Accès ciblés, pouvoirs comptables préservés');
