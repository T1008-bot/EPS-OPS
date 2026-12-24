import {readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8');
export function apply303(html,out){
 const shared='const checks='+read('checks.json')+';\n'+read('common.js')+'\n'+read('pad.js');
 const card=read('main.js').replace('// SHARED303',()=>shared+'\n'+read('controle.js')+'\n'+read('materiel.js')+'\n'+read('retours.js')+'\n'+read('pdf.js')+'\nconst css303='+JSON.stringify(read('form.css'))+';');
 const endpoint=html.match(/const sb = supabase.createClient\("([^"]+)", "(sb_publishable_[^"]+)"/);
 if(!endpoint)throw Error('URL publique indisponible');
 const [_,api,key]=endpoint;
 if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(api))throw Error('Origine API');
 const page='<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; connect-src '+api+'; script-src \'self\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>EPS · Signature MAI</title><style>'+read('form.css')+'</style></head><body><main>Chargement de la fiche MAI…</main><script src="/mai-signature-303.js"></script></body></html>';
 const script='const api='+JSON.stringify(api)+',key='+JSON.stringify(key)+';\n'+shared+'\n'+read('sign.js');
 new Function(script);
 writeFileSync(path.join(out,'mai-signature.html'),page);
 writeFileSync(path.join(out,'mai-signature-303.js'),script);
 function edit(a,b){
  if(!html.includes(a)||html.indexOf(a)!==html.lastIndexOf(a))throw Error('Repère MAI · '+a.slice(0,90));
  html=html.replace(a,()=>b);
 }
 const end='Object.assign(ACT,{cabopen:b=>CAB.open(b.dataset.i),cabarchive:b=>CAB.allArchive(Number(b.dataset.i)||0)});';
 edit(end,end+'\n'+card+'\n');
 edit('return {reconcile,open,byVol','return {maiBrand:()=>brand,reconcile,open,byVol');
 const folder='<button type="button" class="btn p" data-a="m303" style="margin:6px 0">Cabine MAI · B et Z</button>';
 const arc='const cabIT=RPS==="N"?await CAB.archive(since):[];';
 edit(arc,'const m303folder=RPS==="N"&&CAB.writable()?'+JSON.stringify(folder)+':"";\n const cabIT=RPS==="N"?(await CAB.archive(since)).concat(await MAI303.archive(since)):[];');
 const overview='if (!RPC) return head("Rapports", '+String.fromCharCode(96)+'$'+'{RPS == "M" ? "Manutention bagages" : "Nettoyage"} · $'+'{RPJ} derniers jours'+String.fromCharCode(96)+') + svT';
 edit(overview,overview+' + m303folder');
 const archive='+ (c[0]==="vol" && RPS==="N" ? ';
 edit(archive,archive+'m303folder+');
 const action='CAB.action(v.id,"Nettoyage cabine · "+CAB.models[CAB.keyOf(v.numero)].org,"p"):""}';
 const add='$'+'{CAB.writable()&&CAB.keyOf(v.numero)==="mai"?["B","Z"].map(k=>'+String.fromCharCode(96)+'<button type="button" class="btn" data-a="m303vol" data-i="$'+'{E(v.id)}" data-k="$'+'{k}">MAI · $'+'{k==="B"?"B Night Stop":"Z Mensuel"}</button>'+String.fromCharCode(96)+').join(""):""}';
 edit(action,action+add+'$'+'{CAB.writable()?'+String.fromCharCode(96)+'<button type="button" class="btn" data-a="mat305" data-i="$'+'{E(v.id)}">Contrôle du matériel · Intervenants</button>'+String.fromCharCode(96)+':""}');
 const de='return modal(deLire274(+r.split(":")[1]));';
 edit(de,de+'\n if(/^mai-z:[a-f0-9-]{36}$/.test(r)){await MAI303.open(r.slice(6));return current();}');
 edit('serviceList.map(t=>','(keyOf(d.num)==="mai"?serviceList.concat("Type B · Night Stop","Type Z · Mensuel"):serviceList).map(t=>');
 const hook='if(k==="service"){selectSheet(S());repaint(false);return}';
 const h='const value=a.type==="checkbox"?a.checked:a.value;\n if(d[k]!==value)invalidate(d,k);';
 edit(h,'const value=a.type==="checkbox"?a.checked:a.value;\n if(k==="service"&&/^Type [BZ] ·/.test(value)&&keyOf(d.num)==="mai"){a.value=d.service;MAI303.open(null,value[5],{...d,id:S().vid});return}\n if(d[k]!==value)invalidate(d,k);');
 edit('["mai-transit","Cabine MAI · Transit",1],','["mai-transit","Cabine MAI · Transit",1],["mai-b","Cabine MAI · B Night Stop"],["mai-z","Cabine MAI · Z Mensuel",1],["bilan-mai","Bilan mensuel · MAI"],["bilan-afro","Bilan mensuel · Afroport"],');
 edit("'<label id=\"dmLangLabel\">", "'<div id=\"dmInv\" class=\"panel\" hidden><b>Invitations à signer · MAI</b><p class=\"m\">Facultatif. Si la diffusion est active, chaque responsable absent reçoit le PDF et son lien de signature dès la validation. Une adresse distincte par poste. Laissez vide pour partager le lien vous-même.</p>'+['Direction Technique','Direction des Opérations en Vol','Département des Escales'].map((v,i)=>'<label>'+v+'<input type=\"email\" autocomplete=\"off\" maxlength=\"254\" id=\"dmRole'+i+'\"></label>').join('')+'</div>'+\n     '<label id=\"dmLangLabel\">");
 edit('el("LangLabel").hidden=!en;', 'el("LangLabel").hidden=!en;el("Inv").hidden=id!=="mai-z";');
 edit('const s=r.suivi;','when.options[0].textContent=id.startsWith("bilan-")?"Le 1er du mois à 05 h UTC":"À la validation finale";if(id.startsWith("bilan-")){el("Note").textContent="Mois précédent uniquement, hors brouillons. Aucun envoi pour un mois vide.";el("Info").textContent="Laissez désactivé jusqu’à l’accord de mise en service.";el("Subject").textContent="EPS · "+label+" · MM-AAAA";el("Body").textContent="Bilan du mois précédent par appareil et par "+(id==="bilan-mai"?"type d’intervention.":"compagnie.")}if(id==="mai-z")el("Note").textContent=signed?"Les destinataires recevront le PDF après les trois signatures.":"La copie envoyée à la validation signale les signatures en attente.";\n      const s=r.suivi;');
 edit('type.value=id;const t=currentRule();','type.value=id;const t=currentRule();for(let i=0;i<3;i++){const input=el("Role"+i);input.value=t.invitations?.[i]||"";input.oninput=()=>dirty=true}');
 edit('const payload={type:r.type,version:r.version,','const payload={type:r.type,invitations:[0,1,2].map(i=>el("Role"+i).value.trim()),version:r.version,');
 edit("const result=await sb.rpc(\"eps_diffusion_settings\",{p}).abortSignal(ctrl.signal);","const cab=k=>[\"mai-b\",\"mai-z\",\"bilan-mai\",\"bilan-afro\"].includes(k),special=cab(p?.type);\n        const result=await sb.rpc(\"eps_diffusion_settings\",{p:special?null:p}).abortSignal(ctrl.signal);\n        if(!result.error){\n         const aux=await sb.rpc(\"eps_cabine_reglages\",{p:special?p:null}).abortSignal(ctrl.signal);\n         if(aux.error&&special)throw Error(aux.error.code===\"P0001\"?aux.error.message:\"Réglages cabine indisponibles.\");\n         if(!aux.error)result.data.regles.push(...aux.data.regles);\n         else if(!p){for(let i=spec.length-1;i>=0;i--)if(cab(spec[i][0]))spec.splice(i,1);}\n         else if(data?.regles)result.data.regles.push(...data.regles.filter(x=>cab(x.type)));\n        }");
 return html;
}
