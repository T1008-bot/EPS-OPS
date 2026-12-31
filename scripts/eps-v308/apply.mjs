import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');

export function apply308(html){
  function once(from,to){
    if(html.split(from).length!==2)throw Error('Repère v308 absent ou ambigu : '+from.slice(0,100));
    html=html.replace(from,()=>to);
  }
  function slice(from,to,fn){
    const start=html.indexOf(from),end=html.indexOf(to,start+1);
    if(start<0||end<=start)throw Error('Section absente : '+from);
    once(html.slice(start,end),fn(html.slice(start,end)));
  }
  once('const apLk = m =>',read('appel.js')+'\nconst apLk = m =>');
  slice('.apk{flex:1;', '.apck{', ()=>read('appel.css'));
  once('<div class="apc" ${lk ? \'style="opacity:.85"\' : ""}>','<div class="apc" role="group" aria-label="Statut de ${E(a.nom)}">');
  once('class="apk ${k}" aria-pressed=', 'class="apk ${k}" aria-label="${E(APSL[k]||\'Présent\')}" aria-pressed=');
  once('async function apCard(jf) {\n  if (!APON || !APW.includes(ME.role)) return {};\n  await apLoad();',
       'async function apCard(jf) {\n  if (!APON || !(APW.includes(ME.role)||AP308.rh())) return {};\n  if(AP308.rh())await AP308.loadRH();else await apLoad();');
  once(' : `<span data-a="apnew" data-e="${E(e)}"', ' : AP308.rh() ? (tard?ko("non fait"):wt("attendu")) : `<span data-a="apnew" data-e="${E(e)}"');
  once('Touchez une pastille pour faire ou consulter l’appel.', '${AP308.rh()?"Touchez un appel fait pour suivre les absences.":"Touchez une pastille pour faire ou consulter l’appel."}');
  slice('<div class="card" style="padding:12px"><a class="btn p" href="${E(apURL(a))}', '<div class="row" style="justify-content:flex-start;gap:6px"><button type="button" class="btn" data-a="appdf"', old=>'${AP308.block(a)}\n${AP308.rh()?"":`'+old+'`}\n');
  once('${a.jour == apJour() && !back ?', '${!VUE && APW.includes(ME.role) && a.jour == apJour() && !back ?');
  once('APID[a.id] = a; $("#md").classList.add("on"); $("#no").onclick = () => back', 'APID[a.id] = a; $("#md").classList.add("on"); AP308.bind(a); $("#no").onclick = () => back');
  once('if (!APL.some(x => x.id == data.id)) APL.push(data); const e = data.equipe; APL = APL.filter(x => x.equipe != e || x.id == data.id); apVoir(e);','apVoir(data.equipe,"matin",{...data,moment:"matin"});');
  slice(' ensure(25);const sign=Math.max(254,y+8);',' footer("Document de revue',()=>` ensure(26);
 const sign=Math.max(250,y+3),visa=a.visa308||{};
 for(const [x,w,t] of [[13,100,"Rapport fait par"],[116,81,"Signature"]]){
   rect(x,sign,w,7,tint);p.setDrawColor(line);p.setLineWidth(.3);p.rect(x,sign,w,23);
   txt(t,x+3,sign+4.9,10,true,blue);
 }
 txt("Nom / Matricule",110,sign+4.9,8.7,false,muted,"right");
 txt((visa.nom||a.fait_nom||"—")+" / "+(visa.matricule||"Matricule non renseigné"),16,sign+16.3,11,true,ink,"left",94);
 if(visa.image){
   p.addImage(visa.image,"PNG",131.3,sign+8,50.4,14);
   txt("Signé le "+visa.signe_le.slice(0,10).split("-").reverse().join("/")+" à "+time(visa.signe_le),194,sign+4.9,8.4,false,green,"right",51);
 }else txt("Non signé",156.5,sign+16.3,9.5,false,muted,"center");
`);
  once('const pdf=await apPdfRendu(a,roster,LG_EPS);','const pdf=await AP308.pdf(a,roster);');
  once('</span></span></div>${lk ? `<div class="m"', '</span></span><span class="apCaption" data-status="${E(x.s)}">${E(APSL[x.s]||"Présent")}</span></div>${lk ? `<div class="m"');
  once("Je confirme la présence des agents non cochés","Je confirme la présence des agents marqués P");
  once('${a.lat != null ? ` · 📍 position relevée', '${AP308.rh() ? "" : a.lat != null ? ` · 📍 position relevée');
  slice('async function apPdfRendu(a,roster,logo){','async function apPDF(a)',old=>old.replaceAll("EPS OPERTAIONS","EPS OPERATIONS"));
  slice('  $("#apq").oninput = ev =>', '  $("#apri").oninput', ()=>'  AP308.setup(f,L);\n');
  once('Justifiée / permission donnée par (nom)', 'Autorisé par · nom ou matricule');
  once('Appel ${apMo(mo)} · ${apLab(e)}</h2>','${AP308.title(mo)}</h2></div><div class="row"><b>${apLab(e)}</b>');
  once('Appel ${apMo(a.moment)} · ${apLab(e)}</h2>','${AP308.title(a.moment)}</h2></div><div class="row"><b>${apLab(e)}</b>');
  once('Appel ${apMo(a.moment)} ${apLab(a.equipe)} — shift du','${AP308.title(a.moment)} · ${apLab(a.equipe)} — shift du');
  once('title: "Appel " + apLab(a.equipe), text: t','title: AP308.title(a.moment)+" · "+apLab(a.equipe), text: t');
  once('Shift du ${dmy(s)} 08h00 au ${dmy(new Date(s.getTime() + 24 * H))} 08h00','Shift de ${AP308.shift({jour,equipe:e})}');
  once('const title="Appel de "+moment;', 'const title=AP308.title(a.moment);');
  once(',moment=a.moment==="soir"?"17 h":"08 h";',';');
  once('txt(title,51,16.2,18,true);txt("Vacation du "+day+" à 08 h 00",51,22,10,false,muted);',
       'txt(title,51,16.2,14,true,ink,"left",95);txt("Shift de "+AP308.shift(a),51,22,9.5,false,muted,"left",95);');
  once('txt(name,R,16,15,true,blue,"right",69);','txt(name,R,16,13,true,blue,"right",47);');
  slice('  const nom = `Appel_${a.moment', '  await pdfLivrer(pdf.output("blob"),nom);', ()=>'  const nom = AP308.file(a);\n');
  once('APID[a.id] = a; $("#md").classList.add("on"); AP308.bind(a);','$("#md").classList.add("on"); AP308.bind(a);');
  // Les deux rapports d'une même journée gardent leur propre auteur et leur propre signature.
  slice('const apGet = (e, mo, jour) =>', 'const apMo = mo =>',old=>{
    const source=old.slice(old.indexOf('  if (mo == "soir")'));
    return 'const apGet = (e, mo, jour) => apSlot308(APL.find(x => x.equipe == e && (!jour || x.jour == jour)),mo);\nconst apSlot308=(r,mo)=>{if(!r)return null;\n'+source;
  });
  once('$("#md").classList.add("on"); AP308.bind(a); $("#no").onclick',
       '$("#md").classList.add("on"); AP308.bind(a); AP308.history(a0,back); $("#no").onclick');
  return html;
}

