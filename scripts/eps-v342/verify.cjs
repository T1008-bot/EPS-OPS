'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const root = path.resolve(__dirname,'../../dist');
const origin = 'https://eps-ops-nkc.vercel.app';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const expected = require('./release.json');
const entries = fs.readdirSync(root,{recursive:true}).filter(name=>fs.statSync(path.join(root,name)).isFile()).map(name=>name.split(path.sep).join('/')).sort();
const names = Object.keys(expected.files).sort();
if(JSON.stringify(entries)!==JSON.stringify(names)) throw Error('Liste de fichiers différente du manifeste de livraison.');
for (const file of names) {
  const bytes = fs.readFileSync(path.join(root,file));
  if(sha(bytes)!==expected.files[file]) throw Error('Fichier modifié dans dist/'+file);
}
const cache = fs.readFileSync(path.join(root,'sw.js'),'utf8');
if(!cache.includes('"eps-ops-v'+expected.version+'"'))throw Error('Version de cache inattendue.');
console.log('EPS '+expected.version+' · '+names.length+' fichiers de compilation vérifiés.');
async function compare(file) {
  const url=new URL(file,origin);
  if(url.origin!==origin) throw Error('Chemin hors domaine.');
  for(let attempt=1;attempt<=3;attempt++){
    try{
      const response=await fetch(url,{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(20000),redirect:'error'});
      if(!response.ok)throw Error(file+' · HTTP '+response.status);
      const data=Buffer.from(await response.arrayBuffer());
      if(sha(data)!==expected.files[file])throw Error('Différence en production sur '+file);
      return;
    }catch(e){if(attempt===3)throw e}
  }
}
if(process.argv.includes('--live')){
  require('node:http').setGlobalProxyFromEnv?.();
  const pending=names.slice();
  const worker=async()=>{while(pending.length)await compare(pending.shift())};
  Promise.all(Array.from({length:5},worker)).then(()=>console.log('Production identique · '+names.length+' fichiers sur '+origin)).catch(e=>{console.error(e.message,e.cause?.message||'');process.exitCode=1});
}
