import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
export function apply309(html){
 function one(a,b){
  if(html.split(a).length!==2) throw Error("v309 ancre "+a);
  html=html.replace(a,()=>b)
 }
 function block(a,b,s){
  const i=html.indexOf(a),j=html.indexOf(b,i+1);
  if(i<0||j<i)throw Error("v309 bloc "+a);
  one(html.slice(i,j),s)
 }
 one('const apAg = e => AG.filter(a => a.equipe == e && !enc(a))',read('groups.js')+'\nconst apAg = e => AG.filter(a => apMember309(a,e) && !enc(a))');
 one('a.equipe != APX.e && !enc(a) && !pris','!apMember309(a,APX.e) && !enc(a) && !pris');
 one('oth = AG.filter(a => a.equipe != e && !enc(a))','oth = AG.filter(a => !apMember309(a,e) && !enc(a))');
 one('APX.lock = {}; APX.prevu = {};','APX.ren=APX.ren.filter(r=>!apAg(e).some(g=>g.matricule==r.m)); APX.lock = {}; APX.prevu = {};');
 one('Agents (${L.length})</label><span class="m">P · NJ','Effectif (${L.length})</label><span class="m">P · NJ');
 one('${L.map(apRow).join("")}','${apGroups309(L)}');
 one('${apGroupes(e).map(([k, , lb, opts]) =>','${apGroupes(e).map(x=>x[0]!=="ch"?x:["ch",null,"Chefs d’autres équipes en service",x[3].filter(n=>!L.some(g=>g.nom===n))]).filter(x=>x[3].length).map(([k, , lb, opts]) =>');
 const encart=html.split("\n").find(x=>x.startsWith('<div><label>En service (encadrement d’après l’annuaire)</label>'));
 if(!encart)throw Error("Encadrement introuvable");
 one(encart,'<details style="margin:8px 0"><summary style="font-weight:700;color:var(--p);cursor:pointer">Superviseurs et chefs d’autres équipes</summary>'+encart+'</details>');
 one('chefs = sel("ch");','chefs = [...new Set([...L.filter(g=>apChef309(g)&&["p","r"].includes(APX.s[g.matricule]?.s||"p")).map(g=>g.nom),...sel("ch")])];');
 one('p_lignes: lignes, p_renforts: APX.ren','p_lignes: e==="Équipe 4"?[...lignes,{v309:L.filter(g=>g.equipe==="Chauffeurs").map(g=>String(g.matricule)).sort()}]:lignes, p_renforts: APX.ren');
 one('data?.roster||roster,LG_EPS','data?.roster||visa.roster||roster,LG_EPS');
 block('  let y=62;\n  for(const [l,list] of [["Superviseurs",a.superviseurs]', ' const sign=Math.max(250,y+3),visa=',read('layout.js'));
 one('const sign=Math.max(250,y+3),visa=', 'const sign=251,visa=');
 one(' const rf=a.renforts||[],here=roster.filter(g=>["p","r"].includes(status.get(String(g.matricule))?.s||"p"));',' const rf=a.renforts||[];');
 return html;
}
