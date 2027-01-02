import fs from 'node:fs';
export function apply366(html){
 const edit=(a,b)=>{if(html.split(a).length!==2)throw Error('DE366 cible ambiguë '+a.slice(0,90));html=html.replace(a,()=>b)};
 const code=fs.readFileSync(new URL('shared.js',import.meta.url),'utf8');
 edit('const D282=(()=>{',code+'\nconst D282=(()=>{');
 edit('const assigned=d=>current(d)&&open(d)&&!d.a_signer_282&&d.delegue_uid===UID;',
 'const assigned=d=>(current(d)||d.type==="DE"&&d.revision_282===0)&&open(d)&&!d.a_signer_282&&(d.delegue_uid===UID||d.type==="DE"&&d.delegue2_uid===UID);');
 edit('if(assigned(d)&&/^chef_/.test(ME.role))b+=', 'if(can366(d))b+=action("Second366","Ajouter un second chef","p");\n   if(d.delegue2_nom)b+=`<span class="m"> · Remise partagée avec ${E(d.delegue2_nom)}</span>`;\n   if(assigned(d)&&/^chef_/.test(ME.role))b+=');
 edit('.eq("tache_id",task.id).maybeSingle()', '.or("tache_id.eq."+Number(task.id)+",tache2_id.eq."+Number(task.id)).maybeSingle()');
 edit('if(!d?.remise_revision_286)return false;', 'if(!d)return false; if(!(d.type===\"DE\"&&d.revision_282===0)&&!d.remise_revision_286)return false;');
 edit('if(!current(d)||!open(d)||d.a_signer_282||d.revision_282!==version||','if(!(current(d)||d.type==="DE"&&d.revision_282===0)||!open(d)||d.a_signer_282||d.revision_282!==version||');
 edit('Mes demandes d’explication <span aria-hidden="true">›</span>', 'Mes demandes d’explication <span data-decount366 hidden style="background:#b91c1c;color:white;border-radius:12px;min-width:20px;text-align:center;padding:2px 6px;font-weight:bold"></span> <span aria-hidden="true">›</span>');
 edit('await deLire274(id);','await deLire274(id); refreshDE366();');
 return html;
}
