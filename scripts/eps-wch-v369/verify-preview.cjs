'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),a=require('node:assert/strict');
const out=path.resolve(__dirname,'../../dist'),m=require('./draft-release.json');
const files=fs.readdirSync(out,{recursive:true}).filter(n=>fs.statSync(path.join(out,n)).isFile()).map(n=>n.split(path.sep).join('/')).sort();
a.deepEqual(files,Object.keys(m.files).sort());for(const f of files)a.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(out,f))).digest('hex'),m.files[f],f);
a.match(fs.readFileSync(path.join(out,'sw.js'),'utf8'),/eps-ops-v373-pmr-draft/);
console.log('EPS 373 PMR draft · '+files.length+' hashes verified, local only');
