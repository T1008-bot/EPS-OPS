'use strict';

// L'annuaire fait foi. Un nom libre ou un intitulé saisi dans le classeur
// ne suffit jamais pour attribuer une fonction d'encadrement.
function cgPoste354(c,agent) {
  if (!c.matricule || !agent || agent.actif === false || agent.masque_listes ||
      String(agent.matricule)!==String(c.matricule)) return null;
  let poste = String(agent.fonction||'').trim();
  const cadre = /^(?:chef(?:fe)?|superviseu(?:r|se)|responsable|coord(?:i|on)nat(?:eur|rice)|directeur|directrice|sup\.?\s+(?:princ(?:ipal)?|manut(?:ention)?|nett(?:oyage)?)|r\.?\s*op(?:erations)?)\b/i;
  const eq = String(agent.equipe||'').trim(), sv = String(agent.service||'').trim();
  const e = eq.match(/^(Équipe|Equipe|Manutention)\s+([1-4])\b/i);
  const section = agent.site==='aino_nett'?'nettoyage':agent.site==='aino_manut'?'manutention':
    agent.site && agent.site!=='aino' ? null :
    /^Manutention\b/i.test(eq)?'manutention':/^(?:Équipe|Equipe|Chauffeurs?)\b/i.test(eq)?'nettoyage':
    /manut/i.test(sv)?'manutention':/nettoy/i.test(sv)?'nettoyage':
    ['manutention','nettoyage'].includes(c.section)?c.section:null;
  const equipe = e ? (/^M/i.test(e[1])?'M':'N')+e[2] : eq || '—';
  const enc = cadre.test(N(poste)) || (!poste && /^encadrement(?:\s|$)/i.test(sv));
  if (!poste && !enc && e && e[0]===eq) {
    if(section==='nettoyage' && equipe[0]==='N')poste='Agent de nettoyage';
    if(section==='manutention' && equipe[0]==='M')poste='Agent de manutention';
  }
  return {enc, section, equipe, poste};
}

module.exports = function planning354(s) {
  function sub(from,to) {
    if(s.split(from).length!==2)throw Error('Repère de planning absent ou ambigu '+from);
    s=s.replace(from,()=>to);
  }
  function block(first,last,to) {
    const i=s.indexOf(first), j=s.indexOf(last,i);
    if(i===-1||j===-1)throw Error('Bloc de planning introuvable '+first);
    sub(s.slice(i,j),to);
  }
  sub('function cgName353(value) {',cgPoste354.toString()+'\nfunction cgName353(value) {');
  block('  L.map(cgRead353).filter(c=>c.statut!=="en_attente").forEach(c =>','    const n = Math.round((D(c.date_fin)',`  L.map(cgRead353).filter(c=>['planifie','valide'].includes(c.statut)).forEach(c => {
    const g=nm[c.matricule], poste=cgPoste354(c,g);
    if(!poste?.section)return;
    const {section:sec,enc,equipe:e}=poste;
    const fonc=poste.poste || 'Fonction à préciser';
`);
  sub('const rg = x => /princ/i.test(x.fonc)', 'const rg = x => !x.enc ? 0 : /princ/i.test(x.fonc)');
  block('  const encG = c =>','  const mo = []; for (let i = -2;',`  const G = Object.create(null);
  L.forEach(c => {
    const poste=cgPoste354(c,nm[c.matricule]);
    const k=!poste?'Rattachement à vérifier':poste.enc?' Encadrement':nm[c.matricule].equipe||'Équipe à préciser';
    (G[k] ||= []).push(c);
  });
`);
  sub('c.fonction_libelle ? ` <span class="m">· ${E(c.fonction_libelle)}</span>` : ""','cgPoste354(c,nm[c.matricule])?.poste ? ` <span class="m">· ${E(cgPoste354(c,nm[c.matricule]).poste)}</span>` : ""');
  // Le modèle imprimé ne réserve plus de lignes fictives aux groupes vides.
  sub('const section = (titre, S, vides) => {','const section = (titre, S) => {');
  block('    [["Encadrement", S.filter(x => x.enc)',' const g0 = r;',`    [["Encadrement",S.filter(x=>x.enc)],["Agents",S.filter(x=>!x.enc)]].forEach(([g,L])=>{
      if(!L.length)return;`);
  sub('R.height = 18; const z = k++','R.height = 16 * Math.max(2,Math.ceil((x.fonc||"").length/13),Math.ceil((x.nom||"").length/25),Math.ceil((x.eq||"").length/6)); const z = k++');
  sub('[13.4, 10.4, 30.4, 15.2, 7.1, 9, 9, 6, 6.4, 9.1]', '[16, 10.4, 30.4, 16, 8, 10, 10, 6, 6.4, 10]');
  block('P.man, [["M1"]', '  return wb;', 'P.man);\n  section(`Planning des congés annuels — Nettoyage (AINO) — ${P.mois}`, P.net);\n');
  const start=s.indexOf('function cgXlsx('),end=s.indexOf('const EJS =',start);
  const xlsx=s.slice(start,end);
  sub(xlsx,xlsx.replaceAll('EPS OPERTAIONS','EPS OPERATIONS'));
  return s;
};
