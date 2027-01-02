'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{apply}=require('./frontend.cjs');
const root=path.join(__dirname,'../..'),out=path.join(root,'dist');
cp.execFileSync('npm',['run','build'],{cwd:root,stdio:'inherit'});
cp.execFileSync('npm',['run','verify'],{cwd:root,stdio:'inherit'});
function snapshot(){const files=[];function walk(dir,prefix=''){for(const x of fs.readdirSync(dir)){const full=path.join(dir,x),rel=prefix+x;if(fs.statSync(full).isDirectory())walk(full,rel+'/');else files.push(rel)}}walk(out);return Object.fromEntries(files.sort().map(f=>[f,crypto.createHash('sha256').update(fs.readFileSync(path.join(out,f))).digest('hex')]))}
const base=snapshot();apply(out);
for(const n of ['index.html','sw.js']) {const f=path.join(out,n),s=fs.readFileSync(f,'utf8');if(!s.includes('371-retour-parent'))throw Error('Draft cache tag drift '+n);fs.writeFileSync(f,s.replaceAll('371-retour-parent','372-access-draft'))}
const manifest=snapshot(),changed=Object.keys(manifest).filter(k=>base[k]!==manifest[k]);assert.deepEqual(changed.sort(),['eps-app-v266-1.js','eps-app-v266-2.js','eps-app-v266-3.js','index.html','sw.js'].sort());
const target=path.join(__dirname,'draft-release.json');
if(process.argv.includes('--refresh-draft-manifest'))fs.writeFileSync(target,JSON.stringify(manifest,null,2)+'\n');
else assert.deepEqual(manifest,JSON.parse(fs.readFileSync(target,'utf8')));
console.log('EPS Access 372 isolated draft verified — '+Object.keys(manifest).length+' hashes, '+changed.length+' intentional changed artifacts. No release.');
