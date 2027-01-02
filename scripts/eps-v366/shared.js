// Délégation partagée : le serveur reste l'autorité de l'éligibilité et de la clôture.
const can366=d=>!!d&&d.type==="DE"&&!VUE&&!d.test&&d.etabli_par===UID&&d.de_etape==="redigee"&&!d.a_signer_282&&!d.remise_app_le&&!!d.delegue_uid&&!d.delegue_dir&&!d.delegue2_uid&&!!d.tache_id&&(d.revision_282===0||d.remise_revision_286===d.revision_282);
ACT.dxSecond366=async b=>{
 try{
  const d=await deLoad(+b.dataset.i);
  if(!can366(d))return toast("Délégation déjà modifiée ou non disponible.");
  const {data,error}=await sb.rpc("collaborateurs");
  if(error)throw error;
  const p=(data||[]).find(x=>x.id===d.delegue_uid);
  if(!p||!["chef_nettoyage","chef_bagages"].includes(p.role))return toast("La remise principale doit être confiée à un chef d’équipe.");
  const chefs=(data||[]).filter(x=>x.role===p.role&&x.id!==p.id&&x.id!==UID);
  if(!chefs.length)return toast("Aucun second chef disponible.");
  mdOpen('<h2>Deux chefs d’équipe · une seule demande</h2><div class="card">'+E(d.ref)+' · '+E(d.delegue_nom)+'<p>Choisissez le second chef. Dès que l’un recueille la réponse signée, les deux tâches de remise sont clôturées.</p><select id="second366"><option value="">Choisissez un chef</option>'+chefs.map(x=>'<option value="'+E(x.id)+'">'+E(x.nom)+(x.equipe?' · '+E(x.equipe):'')+'</option>').join("")+'</select><button class="btn p" id="send366">Confirmer la délégation</button><button class="btn" id="close366">Annuler</button><div class="m" id="msg366"></div></div>');
  $("#close366").onclick=mdClose;
  $("#send366").onclick=async()=>{
   const s=$("#second366"),btn=$("#send366");if(!s.value||btn.disabled)return toast("Choisissez une personne.");
   btn.disabled=true;
   const {data,error}=await sb.rpc("de_add_delegate_366",{p_id:d.id,p_ref:d.ref,p_revision:d.revision_282,p_dest:s.value});
   if(error){$("#msg366").textContent=error.message;btn.disabled=false;return}
   mdClose();toast("Remise partagée avec "+data.nom);await draw();
  };
 }catch(e){toast(e.message||"Dossier indisponible.")}
};
let countEpoch366=0;
async function refreshDE366(){
 const nodes=[...document.querySelectorAll("[data-decount366]")];
 if(!nodes.length||!UID||VUE)return;
 const uid=UID,epoch=++countEpoch366;
 try {const rows=await deRPC274("boite",{p_id:null}); if(UID!==uid||epoch!==countEpoch366||VUE)return;
  const n=rows.filter(x=>!x.signature).length;
  document.querySelectorAll("[data-decount366]").forEach(el=>{el.hidden=n===0; if(el.textContent!==String(n))el.textContent=String(n)});
 } catch(e) {/* No number shown for unverifiable data. */ document.querySelectorAll("[data-decount366]").forEach(el=>el.hidden=true);}
}
const seen366=new WeakSet();
function scanDE366(){let found=false;document.querySelectorAll("[data-decount366]").forEach(el=>{if(!seen366.has(el)){seen366.add(el);found=true}});if(found)refreshDE366()}
new MutationObserver(scanDE366).observe(document.body,{childList:true,subtree:true});
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshDE366()});
setInterval(()=>{if(!document.hidden)refreshDE366()},60000);
