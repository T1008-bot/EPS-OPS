'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const file='dist/eps-app-v266-3.js';let s=fs.readFileSync(file,'utf8');
function change(a,b){if(s.split(a).length!==2)throw Error('Repère 343 non unique: '+a);s=s.replace(a,()=>b);}
change('<button class="btn p" data-a="paiexls">','${mi343Button()}<button class="btn p" data-a="paiexls">');
change('function post(root) {','function post(root) {\n  mi343Refresh(root);');
change('    CPD=rows;','    CPD=rows;\n    mi343Refresh();');
change('if(valid()&&root.isConnected){mdClose();toast(result)}','if(valid()&&root.isConnected){mdClose();toast(result);mi343Refresh()}');
change('            toast(message);\n            if(L.length)', '            toast(message);mi343Refresh();\n            if(L.length)');
s+='\n;\n'+fs.readFileSync(path.join(__dirname,'missing343.js'),'utf8');
new vm.Script(s);fs.writeFileSync(file,s);
for(const [f,n] of [['dist/index.html',10],['dist/sw.js',1]]){
 const h=fs.readFileSync(f,'utf8');if(h.split('342-paie-services').length!==n+1)throw Error('Version 343 inattendue '+f);
 fs.writeFileSync(f,h.replaceAll('342-paie-services','343-informations'));
}
