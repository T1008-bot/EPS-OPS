function build342(){
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const file='dist/eps-app-v266-3.js',read=f=>fs.readFileSync(f,'utf8');
const part=f=>read(path.join(__dirname,f));
let s=read(file);
function change(old,repl){
  if(s.split(old).length!==2)throw Error('Repère non unique : '+old.slice(0,90));
  s=s.replace(old,()=>repl);
}
change('  /* DÉTAIL PAR SERVICE */',part('services342.js')+'\n'+part('pdf343.js'));
change('PSEL.startsWith("site:") ? b == "ville"', 'PSEL == "manut" ? ["ops","manut"].includes(b) : PSEL.startsWith("site:") ? b == "ville"');
change('PSEL.startsWith("site:") ? ["ville"] : [PSEL]', 'PSEL == "manut" ? ["ops","manut"] : PSEL.startsWith("site:") ? ["ville"] : [PSEL]');
change('o("manut", "Manutention", 1)', 'o("manut", "Manutention et opérations", 1)');
change('PSEL.startsWith("site:") ? siteNom(PSEL.slice(5))', 'PSEL == "manut" ? "Manutention et opérations" : PSEL.startsWith("site:") ? siteNom(PSEL.slice(5))');
change('⬇ Télécharger Excel</button>','⬇ Exporter la paie</button>');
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
s+='\n;\n'+part('expenses342.js')+'\n'+part('editor342.js')+'\nObject.assign(ACT,{dep342:editExpenses342});\n';
change('const siteNom = c => c == "global"', 'const siteNom = c => c==="chn"?"Centre hospitalier national (CHN)":c == "global"');
change('sb.rpc("paie_periode", { p_annee: PAIE.a, p_mois: PAIE.m })','cpData346({ p_annee: PAIE.a, p_mois: PAIE.m })');
change('sb.rpc("paie_periode", { p_annee: PAIE.a, p_mois: i + 1 })','cpData346({ p_annee: PAIE.a, p_mois: i + 1 })');
change('E(String(x.cle || "").startsWith("adm:") ? (PATEL[String(x.cle).slice(4)] || "") : (nm[x.matricule]?.tel || ""))',
  'E(x.tel??(String(x.cle || "").startsWith("adm:") ? (PATEL[String(x.cle).slice(4)] || "") : (nm[x.matricule]?.tel || "")))');
change('   + (att.length && !CPY ?', '   + \`<div data-cp-live>\${cpPanel346()}</div>\`\n   + (att.length && !CPY ?');
s+='\n;\n'+part('paiement346.js')+'\n';
s=require('./justificatif348.cjs')(s);
change("Dès la paie de janvier 2027, la retenue mensuelle de chaque agent est calculée sur le salaire mensuel applicable × jours retenus ÷ 30.", "À partir de décembre 2026, la retenue est égale au salaire mensuel de base × jours retenus ÷ 30. Pour un mois complet, la base ajustée est prioritaire. Pour un mois incomplet, le tarif journalier reste calculé sur le salaire mensuel avant prorata.");
s=require('./conges349.cjs')(s);
s=require('./planning349.cjs')(s);
s=require('./controle353.cjs')(s);
s=require('./planning354.cjs')(s);
change('SPG.includes(CPT)) ? "p" : ""}" data-a="cpt" data-k="${k}">${l}</button>`).join("")}</div>`',
  'SPG.includes(CPT)) ? "p" : ""}" data-a="cpt" data-k="${k}">${l}</button>`).join("")}${!VUE&&cpRead339()?`<button type="button" class="btn" id="openCaisse350" data-a="caisse350">Alimentation de caisse</button>`:""}</div>`');
s+='\n;\n'+part('caisse350.js')+'\n'+part('caisse350-api.js')+'\n';
s+='\n;\n'+part('solde355.js')+'\n';
change('${cpPanel346()}${cpLeavePanel349(L)}','${cpPanel346()}${zoneSolde355()}${cpLeavePanel349(L)}');
change('mn.innerHTML = backBar(h) + h; post(mn);','mn.innerHTML = backBar(h) + h; post(mn); if(ref==="compta")void actualiserSolde355();');
change('cpPatch337(cpFilter349(data));\n        cpError337=false;', 'cpPatch337(cpFilter349(data));\n        cpError337=false;void actualiserSolde355();');
change("cpError337=true;\n        toast((accepted?", "cpError337=true;void actualiserSolde355();\n        toast((accepted?");
// Le détail vient de la même lecture mensuelle que les exports. Le net ne change pas.
s+='\n;\n'+part('heures358.js')+'\n';
change('<style>.cpi{','<style>'+part('heures358.css')+'\n.cpi{');
change('${cpPanel346()}${zoneSolde355()}', '<div id="hs358" aria-live="polite"></div>${cpPanel346()}${zoneSolde355()}');
change('if(ref==="compta")void actualiserSolde355();','if(ref==="compta"){void actualiserHeures358();void actualiserSolde355()}');
for(const flag of ['true','false'])change('cpError337='+flag+';void actualiserSolde355();','cpError337='+flag+';void actualiserHeures358();void actualiserSolde355();');
change('</td><td>${x.date_embauche ? fd(x.date_embauche)', '<span data-hs358="${E(x.cle)}"></span></td><td>${x.date_embauche ? fd(x.date_embauche)');
change('${n0(t("net", X))}</b></div>', '${n0(t("net", X))}</b></div><span data-hsg358="${E(b + "|" + k)}"></span>');
change('<th>Prime</th><th>Retenue prêts</th>', '<th>Primes, HS et frais</th><th>Retenue prêts</th>');
change('Primes · retenues calculées','Primes, HS et frais · retenues');
change('Prime · retenues calculées<br>', 'Primes, HS et frais · retenues<br>');
change('prime: "Primes et retenues"', 'prime: "Primes, HS, frais et retenues"');
change(' · primes ${n0(t("prime"))}', ' · primes, HS et frais ${n0(t("prime"))}');
change('salaire de base, prime, retenues, observation','salaire de base, total des primes, HS et frais, retenues, observation');
// Les paiements et les exports utilisent les écritures d'origine. La grille,
// les sous-totaux et les listes de détail partagent la même ventilation.
change('cpPatch337(cpFilter349(data));',`const lignes=await preparerRenforts359(cpFilter349(data));
        if(rev!==cpRev337||id!==cpView337||!cpVisible337())return;
        cpPatch337(lignes);`);
change('}while(rev!==cpRev337);\n  cpView337=id; cpCe337=ce; cpError337=false; CPD=cpFilter349(D);',
  `  D=await preparerRenforts359(cpFilter349(D));
    if(id!==cpId337())return '';
  }while(rev!==cpRev337);
  cpView337=id; cpCe337=ce; cpError337=false; CPD=D;`);
change('function cpRender337(L,ce){','function cpRender337(rows,ce){\n  const L=lignesVisibles359(rows);');
change('cptk(b) { const L = CPD || [],', 'cptk(b) { const L = lignesVisibles359(CPD || []),');
change('return cpWrite337([{cle,...champs}]', 'return cpWrite337([{cle,...montantSaisi359(CPD,cle,champs)}]');
change('<th>Shifts renfort</th><th>Montant renforts</th>','<th>Renforts (nb)</th><th>Montant renforts</th>');
change('kp("renf", "Shifts de renfort"', 'kp("renf", "Renforts"');
change('renf: "Shifts de renfort"', 'renf: "Renforts"');
change('x.shifts_renfort + " shift(s) · "', 'x.shifts_renfort + " renfort(s) · "');
s+='\n;\n'+part('pointage362.js')+'\n;\n'+part('suivi362.js')+'\n';
s=require('./home362.cjs')(s);
s=require('./exports362.cjs')(s);
new vm.Script(s);const out={[file]:s};
const fiche='dist/eps-app-v266-1.js', before=read(fiche);
const marker='cg: cgR.data || []';
if(before.split(marker).length!==2)throw Error('Fiche agent introuvable');
out[fiche]=before.replace(marker,'cg: (cgR.data || []).filter(c=>c.statut!=="en_attente")');
require('./filtres360.cjs')(out,read);
require('./occasions363.cjs')(out);
out[fiche]=require('./vols364.cjs')(out[fiche],part);
out[fiche]=require('./cartes365.cjs')(out[fiche],part);
new vm.Script(out[fiche]);
for(const [f,n] of [['dist/index.html',10],['dist/sw.js',1]]){
  const txt=read(f);
  if(txt.split('341-paie-equipes').length!==n+1)throw Error('Version inattendue dans '+f);
  out[f]=txt.replaceAll('341-paie-equipes','365-flight-allocation');
  if(f==='dist/index.html'){
    if(out[f].split('</head>').length!==2)throw Error('En-tête HTML introuvable');
    out[f]=out[f].replace('</head>',()=>'<style>'+part('suivi362.css')+'\n'+part('vols364.css')+'\n'+part('cartes365.css')+'\n'+part('editeur365.css')+'</style>\n</head>');
  }
}
for(const [f,txt] of Object.entries(out))fs.writeFileSync(f,txt);
}
build342();
