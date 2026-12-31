'use strict';
const fs=require('node:fs'), vm=require('node:vm');
const read=file=>fs.readFileSync('dist/'+file,'utf8');
function change(s,from,to,count=1){
  const parts=s.split(from);
  if(parts.length!==count+1)throw Error('Base EPS v338 inattendue · '+from.slice(0,55));
  return parts.join(to);
}
const html=change(read('index.html'),'338-paie','339-rh-vol',10);
const sw=change(read('sw.js'),'338-paie','339-rh-vol');
new vm.Script(sw,{filename:'sw.js'});
for(const [name,text] of [['index.html',html],['sw.js',sw]])fs.writeFileSync('dist/'+name,text);
console.log('EPS v339 · Contrôle des retenues et fiches de vol séparées');
