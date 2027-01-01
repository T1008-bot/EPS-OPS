const fs=require('node:fs');
const read=f=>fs.readFileSync(f,'utf8')
const save=(f,s)=>fs.writeFileSync(f,s)
function rep(s,a,b,m=1){
 const n=s.split(a).length-1
 if(n!==m)throw Error('EPS328 anchor '+a+' count '+n)
 return s.split(a).join(b)
}
const js=n=>'dist/eps-app-v266-'+n+'.js'
let a=read(js(1))
a=rep(a,'const svs = [...new Set(AG.filter(x => !/^Manut|^Chauff|^ASECNA/','const svs = [...new Set(["Fret","Devanture et Mosquée",...AG.filter(x => !/^Manut|^Chauff|^ASECNA/')
a=rep(a,'.map(x => x.service).filter(Boolean))].sort(), opt = (L, v) =>','.map(x => x.service).filter(Boolean)])].sort((x,y)=>x.localeCompare(y,"fr")), opt = (L, v) =>')
a=rep(a,'exterieur:"Mosquée, devanture et parking", fret:"Fret"','exterieur:"Mosquée, devanture et parking", devanture_mosquee:"Devanture et Mosquée", fret:"Fret"')
a=rep(a,'["terminal","exterieur","fret"]','["terminal","exterieur","devanture_mosquee","fret"]')
a=rep(a,'"Autres postes · 8 h – 16 h":["cafm"','"Autres postes · 8 h – 16 h":["fret","devanture_mosquee","cafm"')
a=rep(a,'if(e!=="Équipe 4"){',`if(s==="devanture et mosquee")return "devanture_mosquee";
    if(s==="fret")return "fret";
    if(e!=="Équipe 4"){`)
a=rep(a,'agents.filter(a=>code(a)===cle)','agents.filter(a=>code(a)===cle||(cle==="exterieur"&&code(a)==="devanture_mosquee"))')
a=rep(a,'${RH310.absent(a)&&ST[a.matricule]?.justification ? `<div class="m">${E(JU(ST[a.matricule].justification))}</div>` : ""}','')
a=rep(a,'function ficheDraw(k) {',`// Retirer les libellés importés de la fiche, conserver les justificatifs RH dans le suivi.
function noteFiche328(x){
  const note=String(x?.justification||"").trim();
  return /^(?:jotform\\b|rapport\\s+(?:de\\s+)?situation\\b|situation\\s+(?:du\\s+)?staff\\b|(?:absences?\\s+(?:non\\s+)?justifi[ée]es?|cong[ée]s?)\\s+[mn]\\d+\\b)/i.test(note)?"":note;
}
function ficheDraw(k) {`)
a=rep(a,'<div><h2>${E(a.nom)}</h2><div class="m"><span class="bd info">${E(RH310.role(a))}', '<div><h2 style="margin-bottom:6px">${E(a.nom)}</h2><div class="m"><span class="bd info">${E(RH310.role(a))}')
a=rep(a,'x.justification ? JU(x.justification) : ""','noteFiche328(x)')
for(const key of ['x.justification','x?.justification'])a=rep(a,'${'+key+' ? `<div class="m">${E(JU(x.justification))}</div>` : ""}', '${noteFiche328(x) ? `<div class="m">${E(noteFiche328(x))}</div>` : ""}')
save(js(1),a)
let b=read(js(3))
const i=b.indexOf("const DMT = { permission_depart:"),j=b.indexOf("  demprol()",i)
if(i<0||j<i)throw Error("demande")
let d=b.slice(i,j)
d=rep(d,'const DMT = {','const demFinance328 = d => ["pret","avance"].includes(d.type);\nconst DMT = {')
d=rep(d,'pret: "Demande de prêt",','pret: "Demande de prêt", avance: "Demande d’avance sur salaire",')
d=rep(d,'DMO.d.type == "pret"','demFinance328(DMO.d)')
d=rep(d,'d.type == "pret"','demFinance328(d)',11)
d=rep(d,'["💵 Prêts", L.filter(d => demFinance328(d)','["💵 Avances sur salaire", L.filter(d => d.type === "avance" && !["refusee", "annulee"].includes(d.statut))], ["💵 Prêts", L.filter(d => d.type === "pret"')
d=rep(d,'.neq("type", "pret")','.neq("type", "pret").neq("type", "avance")')
d=rep(d,'.eq("type", "pret")','.in("type", ["pret","avance"])',2)
d=rep(d,'de prêt à signer (DG)','de prêt ou d’avance à signer (DG)')
d=rep(d,'de prêt : versement à confirmer','de prêt ou d’avance à verser')
d=rep(d,'Permissions, prêts, anticipations de congé','Permissions, prêts, avances sur salaire, anticipations de congé')
d=rep(d,'    pret: f("dmm",',`    avance: f("dmm", "Montant demandé (MRU)", "number", 'min="0.01" step="0.01" inputmode="decimal" required') + f("dme", "Nombre de retenues sur salaire", "number", 'min="1" step="1" value="1" inputmode="numeric" required'),
    pret: f("dmm",`)
d=rep(d,'${T == "pret" ?','${T === "avance" ? "Les RH approuvent l’avance et la Direction générale signe la demande. La retenue sur salaire est programmée après confirmation du versement par la comptabilité." : T == "pret" ?')
d=rep(d,'if (t == "pret" && !(+p.montant > 0))',`if(t==="avance"){
      const montant=Number(p.montant), n=Number(p.nb_echeances)
      if(!Number.isFinite(montant)||montant<=0||montant>=1e10||!$("#dmm").validity.valid)return toast("Indiquez un montant positif en MRU avec deux décimales au maximum.")
      if(!Number.isSafeInteger(n)||n<1||n>2147483647)return toast("Indiquez un nombre entier de retenues supérieur ou égal à 1.")
    }
    if (t == "pret" && !(+p.montant > 0))`)
d=rep(d,'Une fois le versement confirmé, le prêt s’ajoute à Prêts et avances et les échéances sont retenues automatiquement sur la paie.', 'Après confirmation du versement, ${d.type==="avance"?"l’avance":"le prêt"} figure dans « Prêts et avances ». Les retenues sont intégrées à la paie.')
d=rep(d,'"Versement confirmé : prêt ajouté à la paie"', '(d.type==="avance"?"Versement confirmé. Avance ajoutée à la paie.":"Versement confirmé. Prêt ajouté à la paie.")')
d=rep(d,'${mru(Math.round((d.montant || 0) / (d.nb_echeances || 1)))}','${mru(Math.round(100 * (d.montant || 0) / (d.nb_echeances || 1)) / 100)}')
b=b.slice(0,i)+d+b.slice(j)
save(js(3),b)
const qf='dist/eps-qr327.js'
let q=read(qf)
const start=q.indexOf(' async function historyPage(offset=0)'),end=q.indexOf(' function callForm()',start)
if(start<0||end<start)throw Error('inspection')
q=q.slice(0,start)+read(require('node:path').join(__dirname,'controle328.js'))+'\n'+q.slice(end)
q=rep(q,'root.innerHTML=\'<style>\'+css+',`root.innerHTML='<style>'+css+${JSON.stringify(read(require('node:path').join(__dirname,'controle328.css')))}+`)
save(qf,q)
const rules=`<style>
.annuaire-agents .ag-ident button.lk.ag-nom[data-a]{margin:0}
.annuaire-agents .ag-role{display:flex;flex-wrap:wrap;gap:5px;margin-top:5px}
@media(max-width:760px){
  /* Annuaire RH uniquement. La grille de bureau conserve son ordre d’origine. */
  .card:has(> #fq){grid-template-columns:repeat(2,minmax(0,1fr))!important}
  .card:has(> #fq)>*{min-width:0}
  #fq~[data-f="bd"]{grid-area:1/2}
  .annuaire-agents tr[data-agent-card] td.ag-ident{display:flex;flex-direction:column;align-items:flex-start;gap:5px;padding-top:2px}
  .annuaire-agents tr[data-agent-card] .ag-nom{line-height:1.28;padding-bottom:1px;white-space:normal;overflow-wrap:anywhere;overflow:visible;max-width:100%}
  .annuaire-agents tr[data-agent-card] .ag-role{margin:0;gap:5px}
}
</style>`
let html=rep(read('dist/index.html'),'</head>',rules+'</head>')
html=rep(html,'eps-qr327.js"','eps-qr327.js?v=328-rh"')
save('dist/index.html',html.replaceAll('327-qr','328-rh'))
save('dist/sw.js',rep(read('dist/sw.js'),'eps-ops-v327-qr','eps-ops-v328-rh'))
for(const f of [js(1),js(3),'dist/sw.js',qf])new Function(read(f))
console.log("EPS 328 OK")
