import {readFileSync} from 'node:fs';
export function apply306(html){
 function edit(a,b){if(!html.includes(a)||html.indexOf(a)!==html.lastIndexOf(a))throw Error(a);html=html.replace(a,()=>b)}
 const marker='const MAI303=(()=>{';
 edit(marker,readFileSync(new URL('./archives.js',import.meta.url),'utf8')+'\n'+marker);
 const m='const m303folder=RPS==="N"&&CAB.writable()?';
 edit(m,m+JSON.stringify('<button class="btn" type="button" data-a="archives306" style="margin:6px 8px 6px 0">Archives PDF et statistiques</button>')+'+');
 const payload='const payload={type:r.type,invitations:';
 edit(payload,'if(r.type.startsWith("bilan-")&&r.destinataires.some(a=>!interne306(a))){err.textContent="Le bilan est réservé aux adresses @eps.mr et à archiveseps@gmail.com.";return}\n      '+payload);
 edit("Laissez désactivé jusqu’à l’accord de mise en service.","Interne EPS uniquement (@eps.mr ou archiveseps@gmail.com). Laissez désactivé avant la mise en service.");
 return html;
}
