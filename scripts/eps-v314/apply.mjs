import {readFileSync} from "node:fs";
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8');
export function apply314(html){
 const one=(a,b)=>{
  if(html.split(a).length!==2)throw Error("Point de montage 314 absent ou ambigu "+a);
  html=html.replace(a,()=>b);
 };
 const before=(a,b)=>one(a,b+'\n'+a);
 html=html.replace('</head>',()=>'<style>'+read('style.css')+'</style></head>');
 before('const OCCPAL = {',read('ramadan.js')+'\n'+read('repas.js'));
 one('const OCCPAL = {','const OCCPAL = { ramadan:["Ramadan · nuit et or","#0e3654","#106c69","linear-gradient(105deg,#0b2349,#14696b)"],');
 one('if (masque) return ""; if (o.palette == "anniv")','if (masque) return ""; if(o.palette==="ramadan")return ram314.banner(o,force); if (o.palette == "anniv")');
 one('.map(o => { for (const yy of [y + 1, y, y - 1])', '.map(o => { if(ram314.special(o,t))return ram314.list(o).some(([s,e])=>s<=t&&t<=e)?o:null; for (const yy of [y + 1, y, y - 1])');
 one('function occProchaine(o) { const t = today(),','function occProchaine(o) { if(ram314.special(o,today()))return ram314.next(o,today())?.[0]||null; const t = today(),');
 one('const occFinDe = o => { const d = occProchaine(o);','const occFinDe = o => { if(ram314.special(o,today()))return ram314.next(o,today())?.[1]||null; const d = occProchaine(o);');
 one('function occApply() {','let occDay314=today(); function occApply() { if(occDay314!==today()&&!OCCAP){occDay314=today(); OCCL=null;OCCX=null;OCCCONF=false;}');
 before('const fin = () => { OCCAP = null; occApply(); };',`if(o.k==="ramadan"){
   for(const id of ["#ocR","#ocJ","#ocAv"])$(id).disabled=true;
   $("#ocD").min="29";$("#ocD").max="30";
   $("#ocCw").parentElement.insertAdjacentHTML("afterend",'<div class="m">La date officielle et la durée (29 ou 30 jours) ajustent aussi les distributions de manutention non commencées. Le thème suit le mois de Ramadan. Masquer le thème ne désactive pas les repas.</div>');
 }`);
 before('if(!epOuvert(t)){epDrop(t);return epDetail(t)}',`if(Repas314.is(t)&&!epsAttente(t)&&epOuvert(t))return await Repas314.open(t.id,!!VUE,t);`);
 one('async function tCloture(id) { const t0 = TK.find(x => x.id == id) || TKX[id] || {};','async function tCloture(id) { const t0 = TK.find(x => x.id == id) || TKX[id] || {}; if(Repas314.is(t0))return Repas314.open(id,!!VUE,t0);');
 one('const prim = nomRapport && t.statut !== "annule" ?', 'const prim = Repas314.is(t)&&ouv?B("epOpen","Remplir la fiche de distribution","p tbig"):nomRapport && t.statut !== "annule" ?');
 one('if(t.modele===AS_MODEL&&t.statut!=="annule"){','if(Repas314.is(t)&&t.statut==="fait"&&t.compte_rendu&&t.cloture_uid)return Repas314.open(t.id,true,t); if(t.modele===AS_MODEL&&t.statut!=="annule"){');
 before('if(/^bdm-relay:/.test(r)&&sm272Owner())',String.raw`if((m=r.match(/^repas:(\d+)$/))&&L==="tach")return modal(Repas314.open(+m[1],true));`);
 one('<span id="hw">EPS OPERTAIONS</span>','<span id="hw">EPS OPERATIONS</span>');
 return html;
}
