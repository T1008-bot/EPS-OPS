const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(f,'utf8');
const file='dist/eps-app-v266-3.js';
let app=read(file);
if(app.includes('function cpExcel341'))throw Error("Export déjà installé.");
const i=app.indexOf('  async paiexls(b) {'),j=app.indexOf('\n});',i);
if(i<0||j-i>5000||j<=i||!app.slice(i,j).includes('XLSX.writeFile'))throw Error("Export initial non reconnu.");
app=app.slice(0,i)+'  async paiexls(b) {return cpExcel341(b)}'+app.slice(j);
const original='const wb = XLSX.read(await file.arrayBuffer()), rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: "" });';
if(app.split(original).length!==2)throw Error("Import initial non reconnu.");
app=app.replace(original,'const wb = XLSX.read(await file.arrayBuffer()), rows = cpRows341(wb,snapshot,file.name);');
app+='\n;\n'+['zip341.js','classeurs341.js','export341.js'].map(f=>read(path.join(__dirname,f))).join('\n');
new vm.Script(app);
const output={[file]:app};
for(const [f,n] of [['dist/index.html',10],['dist/sw.js',1]]){
  const txt=read(f);
  if(txt.split('340-qr-rapports').length!==n+1)throw Error('Version inattendue dans '+f);
  output[f]=txt.replaceAll('340-qr-rapports','341-paie-equipes');
}
for(const [f,txt] of Object.entries(output))fs.writeFileSync(f,txt);
