'use strict';
// Explicit LOCAL draft build only. Default EPS build remains v368. Never call
// this script from production CI until every release gate is cleared.
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process'),crypto=require('node:crypto');
const {patchNative}=require('./native-integration.cjs');
const root=path.resolve(__dirname,'../..'),out=path.join(root,'dist');
const legacy=spawnSync(process.execPath,[path.join(root,'scripts/eps-ops-v266/build.mjs')],{cwd:root,stdio:'inherit'});
if(legacy.status!==0)throw Error('Existing EPS build failed');
const files=fs.readdirSync(out).filter(n=>/^eps-app-v266-\d+\.js$/.test(n)).sort();
const boundary='\n/* PMR369 boundary unchanged */\n';
const old=files.map(n=>fs.readFileSync(path.join(out,n),'utf8'));
const original=old.join(boundary);
const worker=fs.readFileSync(path.join(out,'sw.js'),'utf8');
const candidate=patchNative(original,worker);
const chunks=candidate.index.split(boundary);
if(chunks.length!==files.length)throw Error('Native chunk boundary changed');
new Function(candidate.index);
for(let i=0;i<chunks.length;i++){new Function(chunks[i]);fs.writeFileSync(path.join(out,files[i]),chunks[i])}
function stamp(s){if(!s.includes('368-de-rh-avis'))throw Error('Unexpected legacy cache version');return s.replaceAll('368-de-rh-avis','369-pmr-draft')}
const html=fs.readFileSync(path.join(out,'index.html'),'utf8');
fs.writeFileSync(path.join(out,'index.html'),stamp(html));fs.writeFileSync(path.join(out,'sw.js'),stamp(candidate.sw));
new Function(stamp(candidate.sw));
fs.writeFileSync(path.join(out,'pmr.html'),candidate.pmr);
for(const m of candidate.pmr.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g))if(m[2].trim())new Function(m[2]);
const manifest={version:'369-pmr-draft',files:{}};
for(const name of fs.readdirSync(out,{recursive:true}).filter(n=>fs.statSync(path.join(out,n)).isFile()).sort()){manifest.files[name.split(path.sep).join('/')]=crypto.createHash('sha256').update(fs.readFileSync(path.join(out,name))).digest('hex')}
const previous=require('../eps-v342/release.json');
const changed=Object.keys(previous.files).filter(n=>previous.files[n]!==manifest.files[n]);
if(changed.some(n=>!['index.html','sw.js',...files].includes(n)))throw Error('Unexpected legacy artifact modified: '+changed.join(','));
if(Object.keys(manifest.files).filter(n=>!Object.hasOwn(previous.files,n)).join()!=='pmr.html')throw Error('Unexpected new artifact');
const manifestPath=path.join(root,'scripts/eps-wch-v369/draft-release.json'),serialized=JSON.stringify(manifest,null,2)+'\n';if(fs.existsSync(manifestPath)&&!process.argv.includes('--refresh-draft-manifest')){if(fs.readFileSync(manifestPath,'utf8')!==serialized)throw Error('Deterministic PMR draft manifest changed')}else fs.writeFileSync(manifestPath,serialized);
console.log('EPS 369 PMR LOCAL DRAFT · '+Object.keys(manifest.files).length+' artifacts; changed '+changed.join(', ')+'; PMR page added. No deployment.');
