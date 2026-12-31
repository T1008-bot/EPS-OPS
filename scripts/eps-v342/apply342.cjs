function build342(){
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const file='dist/eps-app-v266-3.js',read=f=>fs.readFileSync(f,'utf8');
const part=f=>read(path.join(__dirname,f));
let s=read(file);
function change(old,repl){
  if(s.split(old).length!==2)throw Error('Repère non unique : '+old.slice(0,90));
  s=s.replace(old,()=>repl);
}
change('  async function build(mode,t){',part('services342.js')+'\n  async function build(mode,t){');
change("else if(mode==='book'){summary(wb,true);for(const team of teams)payment(wb,team,team.sheet);attendance(wb,teams)}","else if(mode==='book')services342(wb,{teams,scope,annual,period},params.expenses);");
change('      const exp=make(),t=exp.teams[index],zip=mode==="pack";',`      if(mode==="book"&&!params.annual&&PSEL==='tout'){params.expenses=await readExpenses342(month342(params.period));check()}
      const exp=make(),t=exp.teams[index],zip=mode==="pack";`);
change('id="pack341" type="button" class="btn p"','id="pack341" type="button" class="btn"');
change('    <button id="book341" type="button" class="btn" style="white-space:normal">Un seul classeur avec un onglet par équipe</button>','');
change('      <button id="pack341"',`      <button id="book341" type="button" class="btn p" style="white-space:normal">Classeur unique · un onglet par service</button>
      <div class="m" style="margin-bottom:9px">Synthèse et équipes séparées par une ligne vide.\${!CPY&&PSEL==='tout'?' Inclut les dépenses particulières.':!CPY?' Pour inclure les dépenses particulières, choisissez tous les sites et services.':''}</div>
      <button id="pack341"`);
change('exp.output+(zip?"_par_equipe.zip":".xlsx")','exp.output+(zip?"_par_equipe.zip":"_par_service.xlsx")');
change('<button class="btn p" data-a="paiexls">','${!CPY&&PSEL==="tout"?`<button type="button" class="btn" id="dep342" data-a="dep342">Dépenses particulières</button>`:""}<button class="btn p" data-a="paiexls">');
change('    if (!ch.length) return toast("Aucune modification trouvée dans le fichier");',`    const extras=await importExpenses342(wb);
    if(snapshot!==CPD||id!==cpView337||!cpVisible337())return toast("La paie a changé. Recommencez l’import.");
    if (!ch.length&&!extras) return toast("Aucune modification trouvée dans le fichier");`);
change('${ch.map(({ x, diff }) =>', '${extras?`<h3>Dépenses particulières</h3>${extras.notes.map(t=>`<div class="li">${E(t)}</div>`).join("")}`:""}${ch.map(({ x, diff }) =>');
change('Appliquer ${ch.length} modification(s)','Appliquer ${ch.length+(extras?.notes.length||0)} modification(s)');
change('      mdClose();await cpWrite337(L,L.length+" ligne(s) importée(s)");',`      if(extras){
        const ok=$("#cpgo");ok.disabled=true;
        try{
          const message=await saveExpenses342(extras,L);
          if(ok.isConnected)mdClose();
          if(id===cpView337&&cpVisible337()){
            toast(message);
            if(L.length){cpError337=true;cpRev337++;await draw()}
          }
        }catch(err){toast(err.message);ok.disabled=false}
        return;
      }
      mdClose();await cpWrite337(L,L.length+" ligne(s) importée(s)");`);
change('const n=cfg.teams.length,count=L.length,missing=',"const n=cfg.teams.length,ns=new Set(cfg.teams.map(t=>t.block==='ops'?'manut':t.block)).size,count=L.length,missing=");
change('${n} groupe${n>1?\'s\':\'\'}</div></div>','${ns} service${ns>1?\'s\':\'\'}</div></div>');
s+='\n;\n'+part('expenses342.js')+'\n'+part('editor342.js')+'\nObject.assign(ACT,{dep342:editExpenses342});\n';
new vm.Script(s);const out={[file]:s};
for(const [f,n] of [['dist/index.html',10],['dist/sw.js',1]]){
  const txt=read(f);
  if(txt.split('341-paie-equipes').length!==n+1)throw Error('Version inattendue dans '+f);
  out[f]=txt.replaceAll('341-paie-equipes','342-paie-services');
}
for(const [f,txt] of Object.entries(out))fs.writeFileSync(f,txt);
}
build342();
