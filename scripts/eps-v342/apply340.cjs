'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=p=>fs.readFileSync(p,'utf8'),source=p=>read(path.join(__dirname,p));
const items=JSON.parse(source('catalogue340.json'));
function change(s,a,b,n=1){const p=s.split(a);if(p.length!==n+1)throw Error('Version inattendue '+a);return p.join(b)}
const html=change(read('dist/index.html'),'339-rh-vol','340-qr-rapports',10);
const sw=change(read('dist/sw.js'),'339-rh-vol','340-qr-rapports');
let qr=read('dist/eps-qr327.js');
const before=' const pages=routes.filter';
const fragment=source('rapports340.js')+'\n'+source('vols340.js')+'\n const direct340=new Set('+JSON.stringify(items.map(x=>x.dest))+')\n';
qr=change(qr,before,fragment+before);
qr=change(qr,'  if(seq===v)found(decorate(q))',`  if(seq!==v)return
  const record=decorate(q)
  if(!direct340.has(record.dest))return found(record)
  allowed(record)
  hit=record
  return openHit()`);
for(const [name,code] of [['eps-qr327.js',qr],['sw.js',sw]])new vm.Script(code,{filename:name});
for(const [name,text] of [['index.html',html],['sw.js',sw],['eps-qr327.js',qr]])fs.writeFileSync('dist/'+name,text);
console.log('EPS 340 · '+items.length+' formulaires accessibles par QR');
