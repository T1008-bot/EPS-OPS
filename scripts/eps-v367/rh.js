// Discipline: droits nominaux et délégation d'avis, séparés des rôles de décision.
const RH367=[{"id":"090b2a86-202d-473b-8152-00f4d86139a3","nom":"Ndeye Diaty Ba","role":"approvisionnement"},{"id":"8fc7644f-059f-459f-bb90-62b214e05125","nom":"Anna Ndiay","role":"responsable_rh"},{"id":"e81624e1-87dd-4123-9232-d62abb0bbb13","nom":"Mame Fatou Ndiaye","role":"assistante_rh"},{"id":"00eaae55-bb9a-486b-a0cf-6053897ccc20","nom":"Abderahmane","role":"responsable_comptabilite"}];
const rhMember367=()=>RH367.some(p=>p.id===UID&&p.role===ME.role);
const rhAuthor367=()=>RH367.slice(0,2).some(p=>p.id===UID&&p.role===ME.role);
const rhRole367=()=>DE_DIRN.includes(ME.role);
const canCreate367=()=>!VUE&&!!UID&&DE_ETAB.includes(ME.role)&&(!rhRole367()||rhAuthor367());
const canAvis367=d=>!!d&&!VUE&&d.type==="DE"&&["signee","refus"].includes(d.de_etape)&&!d.avis_mesure&&!d.avis_le&&
  (ME.role==="superviseur_principal"||rhAuthor367()&&d.etabli_par===UID||(d.avis_delegue_uid===UID&&d.avis_delegue_revision===d.revision_282&&["superviseur_nettoyage","superviseur_bagages"].includes(ME.role)));
const canDelegateAvis367=d=>canAvis367(d)&&ME.role==="superviseur_principal";
const canRhRemise367=d=>!rhRole367()||d.type!=="DE"||rhMember367()&&(d.delegue_dir||d.delegue_uid===UID||rhAuthor367()&&d.etabli_par===UID);
async function avisRoute367(id){
 const {data,error}=await sb.rpc("de_avis_autorise367",{p_id:id});
 if(!error&&data){const d=await deLoad(id);if(canAvis367(d)){await deAvis(id);return !!document.querySelector("#md.on");}}
 return dossierRoute367(id);
}
async function dossierRoute367(id){
 // Exact existing document preview; no signature action is performed.
 const d=await deLoad(id);
 if(!d){toast("Dossier indisponible.");return false;}
 if(typeof apercu304==="function"&&d.type==="DE"){await apercu304(id);return true;}
 await navGo("disc");
 const row=DL.find(x=>Number(x.id)===id);
 if(!row){toast("Dossier indisponible.");return false;}
 await ACT.deprev({dataset:{i:id}});return true;
}
ACT.dxAvisDeleguer367=async b=>{
 try{
  const id=Number(b.dataset.i),d=await deLoad(id);
  if(!canDelegateAvis367(d))return toast("Délégation d’avis réservée au superviseur principal.");
  const {data,error}=await sb.rpc("de_avis_delegables367",{p_id:id});
  if(error)throw error;
  if(!data?.length)return toast("Aucun superviseur disponible dans le service.");
  mdOpen('<div class="row"><h2>Déléguer l’avis hiérarchique</h2><button class="btn" id="closeAvis367">Fermer</button></div><div class="card"><b>'+E(d.ref)+'</b><p>Le superviseur choisi pourra donner l’avis sur ce dossier. La délégation de remise et la décision finale restent inchangées.</p><select id="selectAvis367"><option value="">Choisir un superviseur</option>'+data.map(x=>'<option value="'+E(x.id)+'">'+E(x.nom)+'</option>').join("")+'</select><button id="confirmAvis367" class="btn p">Confirmer la délégation</button><div class="m" id="errAvis367"></div></div>');
  $("#closeAvis367").onclick=mdClose;
  $("#confirmAvis367").onclick=async()=>{const p=$("#selectAvis367").value,btn=$("#confirmAvis367");if(!p||btn.disabled)return;btn.disabled=true;const {data,error}=await sb.rpc("de_avis_deleguer367",{p_id:id,p_dest:p,p_revision:d.revision_282});if(error){$("#errAvis367").textContent=error.message;btn.disabled=false;return}mdClose();toast("Avis confié à "+data.nom);await draw()};
 }catch(e){toast(e.message||"Dossier indisponible.")}
};
