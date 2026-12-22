import fs from 'node:fs';
export function apply280(source){
 let html=source;
 const read=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
 const edit=(a,b)=>{if(html.split(a).length!==2)throw Error("Discipline · intégration ambiguë "+a); html=html.replace(a,()=>b)};
 const before=(a,b)=>edit(a,b+a);
 html=html.replace('</head>',()=>'<style>\n'+read('retards.css')+'\n</style>\n</head>');
 const i=html.indexOf("async function discTardifs()"),j=html.indexOf("/* absence non justifiée : contact",i);
 if(i<0||j<=i)throw Error("Discipline introuvable");
 html=html.slice(0,i)+read("retards.js")+"\n"+html.slice(j);
 edit('if (!DSEC) return alerte + (await discTardifs().catch(() => "")) + head("Discipline",','if (!DSEC) return head("Discipline",');
 edit('}).join("");\n  const [ic, lab, nv] = DSECL[DSEC]', '}).join("") + (await discTardifs()) + alerte;\n  const [ic, lab, nv] = DSECL[DSEC]');
 edit('["de", "av"].includes(x.retard_suite) && !x.retard_de_id);','x.retard_suite==="de" && !x.retard_de_id && !x.cas_clos);');
 edit('if ((k == "de" || k == "av") && DE_ETAB.includes(ME.role))','if (k == "de" && DE_ETAB.includes(ME.role))');
 edit('RTS = { rh: "Information RH",','RTS = { pardonner:"Pardonné", rh: "Information RH",');
 edit('if (x.retard_issue == "absent" || x.retard_issue == "present") return; const o = RT[x.jour]', 'if (x.retard_issue == "absent" || x.retard_issue == "present") {delete RT[x.jour];return;} const o = RT[x.jour]');
 edit('.or("retard.eq.true,retard_issue.eq.retard,retard_issue.eq.justifie")','.or("retard.eq.true,retard_issue.in.(retard,justifie,present,absent)")');
 // Même transaction pour l’établissement et la liaison, quelle que soit la remise.
 edit('d=await deRPC274("envoyer",{...args,p_signature:sig});','d=pre?.rt280?await rtDocument(pre,{...args,p_signature:sig}):await deRPC274("envoyer",{...args,p_signature:sig});');
 edit('const { data, error } = await sb.rpc("de_creer", { p_matricule: DESEL.matricule,','const rtCreate=(args)=>pre?.rt280?rtDocument(pre,args).then(data=>({data}),error=>({error})):sb.rpc("de_creer",args);\\n    const { data, error } = await rtCreate({ p_matricule: DESEL.matricule,'.replace("\\n","\n"));
 edit('$("#dePlus275").hidden=true;linked.forEach(add)}','$("#dePlus275").hidden=true;linked.forEach(add);if(pre?.rt280){box.querySelectorAll("input[name=deArrival]").forEach(e=>e.readOnly=true);const test=$("#detst");if(test){test.checked=false;test.disabled=true}}}');
 // Saisie à 17 h. La ligne du matin et la situation déjà signée restent intactes.
 before('  let prev = old; if (!prev) { const { data } = await sb.from("appels")',`  let rtSoir=null;
  if(mo==="soir"){try{rtSoir=await rtEvening(e,jour)}catch(err){return toast(err.message)}}\n`);
 before('  const nlk = Object.keys(APX.lock).length;',`  if(rtSoir){
    APX.rtSoir=rtSoir;
    for(const [mat,point] of Object.entries(rtSoir))if(!APX.lock[mat]&&!['j','c','mp'].includes(APX.s[mat]?.s))APX.s[mat]={...point};
  }\n`);
 before('  const { error } = await sb.rpc(APX.mo == "soir" ? "appel_soir_enregistrer"',`  if(appel.rtSoir){
   try{
    const check=await rtEvening(e,appel.jour);
    const sort=o=>JSON.stringify(Object.entries(o).sort(([a],[b])=>a.localeCompare(b)));
    if(sort(check)!==sort(appel.rtSoir))throw Error("Les retards ont changé. Rouvrez l’appel pour actualiser la situation.");
   }catch(err){b.disabled=false;b.textContent="Valider l’appel";return toast(err.message)}
   if(APX!==appel||!b.isConnected)return;
  }\n`);
 return html;
}
