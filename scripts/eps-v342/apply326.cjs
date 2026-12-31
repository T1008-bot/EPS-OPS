const fs=require("fs"),read=f=>fs.readFileSync(f,"utf8"),put=(f,s)=>fs.writeFileSync(f,s),file=i=>"dist/eps-app-v266-"+i+".js";
function one(txt,a,b){if(!a||txt.split(a).length!==2)throw Error("anchor "+a.slice(0,50));return txt.replace(a,()=>b)}
let js=read(file(1));
const i=js.indexOf("  const tb = (i, l) => ",js.indexOf("V.vols = async () =>")), j=js.indexOf('<table class="vt">',i)
if(i<0||j<i||j-i>3200)throw Error("vols");
js=one(js,js.slice(i,j),'  tableauVols={vols:L,groupes:RW.map(w=>w.r.map(v=>v.id)),alertes:ov||[],erreur:!!ovErreur};\n  return outils326(d,f,SPX.length,faError317)+`<div class="card sc">');
js=one(js,'V.vols = async () =>',read(require('node:path').join(__dirname,'bar326.js'))+'\nV.vols = async () =>');
js=one(js,'const original=b.textContent;\n demande318=true;', 'const original=Array.from(b.childNodes);\n demande318=true;');
js=one(js,'b.disabled=false;b.textContent=original;', 'b.disabled=false;b.replaceChildren(...original);');
// Make the existing flight number usable from the keyboard too.
const anchors=js.match(/<span class="lk" data-a="volfiche".*?<\/span>/g);
if(anchors?.length!==2)throw Error("flight number anchors");
for(const a of anchors)js=one(js,a,a.replace("<span ", '<button type="button" aria-haspopup="dialog" ').replace("</span>","</button>"));
put(file(1),js);
put(file(3),one(read(file(3)),'const backBar = () => NAVH.length ?', 'const backBar = (html) => NAVH.length && !(NAV==="vols"&&html?.includes(\'class="compact326"\')) ?').replace('mn.innerHTML = backBar() + h;', 'mn.innerHTML = backBar(h) + h;'));
function version(t){if(!t.includes("325-partage"))throw Error("unexpected base");return t.replaceAll("325-partage","326-vols")}
put('dist/index.html',version(one(read('dist/index.html'),'</head>','<style>'+read(require('node:path').join(__dirname,'bar326.css'))+'</style></head>')));
put('dist/sw.js',version(read('dist/sw.js')));
for(const f of [file(1),file(2),file(3),file(4),"dist/sw.js"])new Function(read(f));
console.log("EPS 326 · Vols OK");
