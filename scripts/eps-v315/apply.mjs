import {readFileSync} from "node:fs";
export function apply315(html){
 const one=(a,b)=>{
  if(html.split(a).length!==2)throw Error("Point d’intégration 315 absent ou ambigu "+a);
  html=html.replace(a,()=>b);
 };
 const before=(a,b)=>one(a,b+'\n'+a);
 html=html.replace("</head>",()=>`<style>
 #hdInput275 [hidden]{display:none!important}
 #hdInput275 .past315{display:flex;gap:10px;min-height:44px;align-items:center;color:var(--p,#195aab);font-weight:750;margin:0}
 #hdPast315{flex:none;width:21px;height:21px;accent-color:#2358a8;margin:0}
 #hdPanel315{padding:4px 12px 12px;border-radius:12px;background:#edf4fe;color:#15365c;border:1px solid #cfdef3;min-width:0}
 #hdPanel315 input,#hdPanel315 select{min-height:44px;display:block;width:100%;min-width:0;max-width:100%;box-sizing:border-box;margin:4px 0}
 #hdPanel315 input[type="datetime-local"]{appearance:none;-webkit-appearance:none}
 #hdPanel315 small{display:block;line-height:1.4;font-weight:500;margin-top:6px}
 </style></head>`);
 before('function hdSaisie275(){',readFileSync(new URL('passee.js',import.meta.url),'utf8'));
 before('<label id="hdWhat275"',`<label class="past315"><input type="checkbox" id="hdPast315" aria-controls="hdPanel315">Ajouter une complainte passée</label>
    <div id="hdPanel315" hidden>
      <label>Envoi initial · heure de Nouakchott<input type="datetime-local" id="hdSent315" aria-required="true"></label>
      <label>Canal<select id="hdChannel315"><option>WhatsApp</option><option>Téléphone</option><option>E-mail</option><option>Autre</option></select></label>
      <label>N° BDM, si reçu<input id="hdBdm315" maxlength="20" autocomplete="off" placeholder="En attente"></label>
      <label hidden>Retour du Help Desk, si connu<input type="datetime-local" id="hdDate315"></label>
      <small>Vous pourrez compléter le numéro plus tard. Aucun nouvel envoi.</small>
    </div>`);
 before('get("hdNext275").onclick=()=>{','const history315=hdInit315({root,get,more,urg,assign,test,save,review,txt});');
 before('if(cat.value==="Nettoyage"&&!hdPda275())',`const past=history315();if(past===false)return;
    SGN.history315=past;
    if(!past)`);
 one('const link=sgVolLie(zone.value,s.description+" "+s.zone);','const link=past?null:sgVolLie(zone.value,s.description+" "+s.zone);');
 one('const flight=get("hdFlight275").value.trim()||link?.numero||"",measure=', 'const flight=past?"":get("hdFlight275").value.trim()||link?.numero||"",measure=');
 one('const k=JSON.stringify([s,flight,measure]);','const k=JSON.stringify([s,flight,measure,!!past]);');
 one('txt.value=hdTexte275({...s,description:', 'txt.value=past?s.description:hdTexte275({...s,description:');
 one('const date=$("#s2cl").value;\n    resume275(get("hdSummary275"),[["Destinataire","Help Desk"],',`const date=$("#s2cl").value||past?.envoi;
    const detail=past?[["Déjà transmise",past.canal+" · "+fd(past.envoi)+" à "+past.envoi.slice(11,16)],["N° BDM",past.bdm||"En attente"],["Retour",past.bdm_le?fd(past.bdm_le)+" à "+past.bdm_le.slice(11,16):""]]:[];
    resume275(get("hdSummary275"),[["Destinataire","Help Desk"],...detail,`);
 before('const { data, error } = await sb.from("signalements").insert({ ...(SGN && SGN.tache_id',`if(saisie.rapide275&&saisie.history315)return hdSave315({saisie,b,de,zone,ca,cl,texte275,pda275});`);
 return html;
}
