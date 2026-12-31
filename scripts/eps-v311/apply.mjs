import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
export function apply311(html){
 function one(a,b){
  if(html.split(a).length!==2) throw Error("v311 ancre "+a);
  html=html.replace(a,()=>b)
 }
 one('const RH_P = ["pres", "disc", "eff"];',read('candidates.js')+'\nconst RH_P = ["pres", "disc", "eff"];');
 one('.rhbar{display:flex;', '.rhCandidates{display:flex;align-items:center;gap:9px;width:100%;min-height:44px;padding:6px 3px;text-align:left;cursor:pointer;font:inherit;font-weight:750;font-size:15px;color:inherit;border:0;border-radius:8px;background:transparent}.rhCandidates svg,.rhCandidates span:last-child{flex:none;color:var(--p)}.rhCandidates span:last-child{margin-left:auto;font-size:22px;line-height:1}.rhCandidates:is(:hover,:active){background:var(--pl)}.rhCandidates:focus-visible{outline:2px solid var(--p)}.rhCandidates+.r310work{margin-top:0}.rhbar{display:flex;');
 one('if (p == "rh") RH_P.filter','if(p==="rh"&&Vivier309.access())A.push(["Dossiers de candidature",()=>Vivier309.open()]); if (p == "rh") RH_P.filter');
 one("V.rh = async () => {", 'V.rh = async () => {\n  if (ME.role==="consultant_rh") return Vivier309.access()?`<div class="rhg"><button type="button" class="card rhc" data-a="vivier309"><b>Dossiers de candidature</b><span class="m">Consulter les candidatures et les entretiens</span></button></div>`:"";');
 return html;
}
