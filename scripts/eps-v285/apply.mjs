import {readFileSync} from 'node:fs';

// OurAirports, domaine public, https://ourairports.com/data/airports.csv
// Aérodromes hors « closed », icao_code et iata_code complets, triés par OACI.
// La table est embarquée pour que la réception d'un push fonctionne hors connexion.
const rows = readFileSync(new URL('./airports.txt',import.meta.url),'utf8').trim().split(/\r?\n/);
if (!rows.every((r,i) => /^[A-Z]{4} [A-Z]{3}$/.test(r) && (!i || rows[i-1].slice(0,4)<r.slice(0,4))))
  throw Error('Table OACI/IATA invalide ou codes en double');
const packed = rows.join('').replaceAll(' ','');

// Même fonction de présentation dans la page et le service worker. Ne jamais
// réécrire les identifiants opérationnels, les liens ou les données en base.
function formatter(codes) {
  const table = new Map();
  for(let i=0;i<codes.length;i+=7) table.set(codes.slice(i,i+4),codes.slice(i+4,i+7));
  function airport(value) {
    const code = String(value || '').trim().toUpperCase();
    return table.get(code) || (/^[A-Z]{3}$/.test(code) ? code : value);
  }
  function label(v) {
    const code=airport(v.provenance_destination);
    return code ? v.numero+' ('+code+')' : v.numero;
  }
  function format(text, flight) {
    if(typeof text!=='string') return text;
    // Restreindre le remplacement aux emplacements des escales. Certains codes
    // correspondent aussi à des mots ordinaires, par exemple PARC.
    const replace = (_,before,code) => before+airport(code);
    const title = text.replace(/(\b[A-Z0-9]{2,3}\s?\d{1,4}[A-Z]?\s*\(\s*)([A-Z]{4})(?=\s*\))/gi,replace);
    if(!flight) return title;
    return title
      .replace(/(\b(?:décollé de|provenance(?: de)?|destination(?: de)?|arrivée de|départ (?:vers|pour)|vers|depuis|origine)\s*[:：]?\s+)([A-Z]{4})\b/gi,replace)
      .replace(/\b[A-Z]{3,4}(?:\s*(?:→|↔|->|–|-)\s*[A-Z]{3,4})+\b/g,
        route=>route.replace(/\b[A-Z]{4}\b/g,airport));
  }
  function notice(n) {
    // Les push historiques ne portent pas toujours le champ catégorie.
    const flight=n.categorie==='vol' || /^(?:vols?|vol:)/i.test(n.lien||'') ||
      /✈|\b(?:PSM|LDM|CPM|vols?|décollé de)\b/i.test(n.titre||'');
    return {...n,titre:format(n.titre,flight),corps:format(n.corps,flight)};
  }
  function alert(a) {
    return {...a,titre:format(a.titre,true),message:format(a.message,true)};
  }
  return {airport,label,notice,alert};
}

export const display=formatter(packed);
const setup='const flight285=('+formatter.toString()+')('+JSON.stringify(packed)+');\n';
function once(source,match,value) {
  if(source.split(match).length!==2) throw Error('Point d’intégration v285 absent ou ambigu : '+match);
  return source.replace(match,()=>value);
}

export function apply285(html) {
  html=once(html,'const IATA = {',setup+'const IATA = {');
  html=once(html,'NTL = data || [];','NTL = (data || []).map(flight285.notice);');
  html=once(html,'toast((p.new.titre ||','toast((flight285.notice(p.new).titre ||');
  html=once(html,'AL = data || []; await loadChk();','AL = (data || []).map(flight285.alert); await loadChk();');
  html=once(html,'${E(c.v.numero)}','${E(flight285.label(c.v))}');
  return once(html,'Vol décollé de ${ap(v.provenance_destination)}','Vol décollé de ${flight285.airport(v.provenance_destination) || "—"}');
}

export function applyWorker285(source) {
  const anchor='const w=[self.registration.showNotification';
  return setup+once(source,anchor,'d=flight285.notice(d||{});\n  '+anchor);
}
