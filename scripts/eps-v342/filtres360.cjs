'use strict';
const vm = require('node:vm');

// Les identifiants de l’annuaire restent ceux des fiches RH. Seuls les
// libellés des équipes numérotées sont raccourcis dans les sélecteurs.
function codeEquipe360(equipe) {
  return String(equipe || '').replace(/^Manutention ([1-3])$/, 'M$1')
    .replace(/^(?:Équipe|Nettoyage) ([1-4])$/, 'N$1');
}
function siteRH360(a) {
  if (a.site && !/^aino(?:_|$)/.test(a.site)) return a.site;
  return /^ASECNA\b/i.test(a.equipe || '') ? 'asecna' : '';
}
function listeRH360(values) {
  return [...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr',{numeric:true}));
}
function sitesRH360(agents,selection) {
  const sites = agents.map(siteRH360);
  // Un site choisi au tableau RH peut encore n’avoir aucun agent.
  if (selection.startsWith('@site:')) sites.push(selection.slice(6));
  return listeRH360(sites);
}
function nomSiteRH360(site) {
  const nom = siteNom(site);
  return nom === site ? site.toUpperCase() : nom;
}
function visibleRH360(a) {
  return siteOk(a) && agVis(a);
}
function serviceRH360(a,service) {
  if (!service) return true;
  const site = siteRH360(a);
  if (service.startsWith('@site:')) return site === service.slice(6);
  if (service === '@N' || service === 'Nettoyage') return !site && a.equipe !== 'Chauffeurs' && !/^Manut/.test(a.equipe || '');
  if (service === '@M' || service === 'Manutention') return !site && /^Manut/.test(a.equipe || '');
  return a.service === service;
}
function optionsEquipes360(agents) {
  const equipes = listeRH360(agents.filter(a=>serviceRH360(a,F.sv)).map(a=>a.equipe));
  // L’encadrement et les rotatifs restent visibles dans le total du service.
  const liste = equipes.filter(eq=>{
    if (F.sv === '@M' || F.sv === 'Manutention') return /^M[1-3]$/.test(codeEquipe360(eq));
    if (F.sv === '@N' || F.sv === 'Nettoyage') return /^N[1-4]$/.test(codeEquipe360(eq));
    return true;
  });
  if (!liste.includes(F.eq)) F.eq = '';
  return '<option value="">Toutes les équipes</option>' +
    liste.map(eq=>'<option value="'+E(eq)+'"'+(F.eq===eq?' selected':'')+'>'+E(codeEquipe360(eq))+'</option>').join('');
}
function annuaire360() {
  const agents = AG.filter(visibleRH360);
  const sites = sitesRH360(agents,F.sv);
  // Éviter un deuxième « Nettoyage » qui, dans les anciennes fiches, désigne l’ASECNA.
  if (F.sv === 'Nettoyage') F.sv='@N';
  if (F.sv === 'Manutention') F.sv='@M';
  const affectations = listeRH360(agents.map(a=>a.service)).filter(s=>s!=='Nettoyage' && s!=='Manutention');
  const principaux = [['@N','🧹 Nettoyage'],['@M','🧳 Manutention']]
    .filter(([s])=>F.sv===s || agents.some(a=>serviceRH360(a,s)));
  for (const site of sites) principaux.push(['@site:'+site,nomSiteRH360(site)]);
  if (!principaux.some(([s])=>s===F.sv) && !affectations.includes(F.sv)) F.sv='';
  const option = (v,l)=>'<option value="'+E(v)+'"'+(F.sv===v?' selected':'')+'>'+E(l)+'</option>';
  return '<select data-f="sv" aria-label="Service"><option value="">Tous les services</option>'+
    principaux.map(([v,l])=>option(v,l)).join('')+
    '<optgroup label="Affectations">'+affectations.map(s=>option(s,s)).join('')+
    '</optgroup></select><select data-f="eq" aria-label="Équipe" data-service="'+E(F.sv)+'">'+optionsEquipes360(agents)+'</select>';
}
function actualiserEquipes360() {
  const equipe = $('select[data-f="eq"]');
  if (!equipe || equipe.dataset.service === F.sv) return;
  equipe.innerHTML = optionsEquipes360(AG.filter(visibleRH360));
  equipe.dataset.service = F.sv;
}

// Les groupes 1 à 3 du suivi sont communs aux deux services. Les autres
// sites emploient les noms d’équipe de l’annuaire, sans numéro AINO.
function groupeSuivi360(a) {
  const site = siteRH360(a);
  if (!site) return grpOf(a);
  const g = a.equipe || 'Équipe à préciser';
  return {dp:'@site:'+site, g, c:g};
}
function nomSuivi360(g) {
  if (SF.dp === 'Nettoyage' && g === 'Journée (N4)') return 'N4';
  if (/^Groupe [1-3]$/.test(g)) {
    if (SF.dp === 'Nettoyage') return 'N'+g.slice(-1);
    if (SF.dp === 'Manutention') return 'M'+g.slice(-1);
  }
  return SF.dp.startsWith('@site:') ? g : eqLab(g);
}
function filtresSuivi360(agents) {
  const sites = sitesRH360(agents,SF.dp);
  const groupes = ['Groupe 1','Groupe 2','Groupe 3'];
  const ordre = [...groupes,'Journée (N4)','Superviseurs nettoyage','Chauffeurs','Rotatifs','Équipe à préciser'];
  const locaux = listeRH360(agents.filter(a=>siteRH360(a) && (!SF.dp || groupeSuivi360(a).dp===SF.dp))
    .map(a=>groupeSuivi360(a).g));
  const grs = SF.dp === 'Manutention' ? groupes : SF.dp === 'Nettoyage' ? [...groupes,'Journée (N4)'] :
    SF.dp === 'Chauffeurs' ? ['Chauffeurs'] : SF.dp ? locaux : [...new Set([...ordre.slice(0,6),...locaux])];
  if (!grs.includes(SF.g)) SF.g='';
  return {sites, grs, ord:[...new Set([...ordre,...locaux])]};
}

module.exports = function filtres360(out,read) {
  const fiche='dist/eps-app-v266-1.js', rh='dist/eps-app-v266-2.js';
  function change(source,from,to) {
    if (source.split(from).length !== 2) throw Error('Repère RH 360 introuvable ou ambigu : '+from.slice(0,80));
    return source.replace(from,()=>to);
  }
  function block(source,start,end,to) {
    const i=source.indexOf(start), j=source.indexOf(end,i);
    if (i<0 || j<i) throw Error('Bloc RH 360 introuvable : '+start);
    return change(source,source.slice(i,j),to);
  }
  let s=out[fiche]??read(fiche);
  const helpers=[codeEquipe360,siteRH360,listeRH360,sitesRH360,nomSiteRH360,visibleRH360,serviceRH360,optionsEquipes360,annuaire360,actualiserEquipes360,
    groupeSuivi360,nomSuivi360,filtresSuivi360];
  s=change(s,'const flt = () => {',helpers.join('\n')+'\nconst flt = () => {');
  s=change(s,'return AG.filter(agVis).filter(a => { const h = N(', 'return AG.filter(visibleRH360).filter(a => { const h = N(');
  s=block(s,'(!F.sv || (F.sv == "@N"', ' && (!F.st ||', 'serviceRH360(a,F.sv)');
  s=block(s,'  const o = (k, l, key) => `<select data-f=', '  return head("Effectifs & annuaire"', '');
  s=block(s,'${o("eq", "Toutes les équipes", "equipe")}','<select data-f="st">','${annuaire360()}');
  s=change(s,'const setEl = () => { $("#el")','const setEl = () => { actualiserEquipes360(); $("#el")');
  const suivi = s.slice(s.indexOf('async function presSuivi()'),s.indexOf('\n}',s.indexOf('async function presSuivi()')));
  let t=change(suivi,'  const base = AG.filter(a =>',`  const agents360=AG.filter(visibleRH360);
  const {sites,grs,ord}=filtresSuivi360(agents360);
  const base = agents360.filter(a =>`);
  t=block(t,'  const grs = ["Groupe 1"', '  const svs =', '');
  t=block(t,'  const ord = ["Groupe 1"', '  const rang =', '');
  t=change(t,'AG.filter(inDp).map(a => a.service)','agents360.filter(inDp).map(a => a.service).filter(Boolean)');
  t=change(t,'data-v="${v}">${l}</button>', 'data-v="${E(v)}">${E(l)}</button>');
  t=change(t,'option value="${v}" ${SF[k]', 'option value="${E(v)}" ${SF[k]');
  t=change(t,'${g.c}</td>', '${E(g.c)}</td>');
  t=change(t,'${chip("dp", "Chauffeurs", "Chauffeurs")}', '${chip("dp", "Chauffeurs", "Chauffeurs")}${sites.map(site=>chip("dp","@site:"+site,nomSiteRH360(site))).join("")}');
  t=change(t,'${eqLab(g)}', '${E(nomSuivi360(g))}');
  t=change(t,'chip("g", g, eqLab(g))','chip("g", g, nomSuivi360(g))');
  s=change(s,suivi,t.replaceAll('grpOf(a)','groupeSuivi360(a)'));
  out[fiche]=s;
  out[rh]=change(out[rh]??read(rh),'if (k == "pres") { SF.dp = RHF.sv == "M"',`const site360=RHF.site && RHF.site!=="aino" ? "@site:"+RHF.site : "";
    if (k === "eff") {
      F={q:"",eq:"",sv:site360 || (RHF.sv ? "@"+RHF.sv : ""),st:"",bd:""};
    }
    if (k == "pres") { SF.dp = site360 || (RHF.sv == "M"`);
  out[rh]=change(out[rh],'"Nettoyage" : ""; SF.g = ""; SF.sv = "";','"Nettoyage" : ""); SF.g = ""; SF.sv = "";');
  new vm.Script(out[fiche]);
  new vm.Script(out[rh]);
};
