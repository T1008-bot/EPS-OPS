// Toutes les entrées (push, reprise, historique) arrivent ici après contrôle du compte.
function ntDetail(n,reason=""){
 const go=ntRouteOk(n.lien);
 mdOpen(`<div class="row"><h2>${E(n.titre||"Notification")}</h2><button type="button" class="btn" data-a="bdmClose">Fermer</button></div>
 <p style="white-space:pre-wrap">${E(n.corps||"")}</p>${n.created_at?'<div class="m">'+E(dt(n.created_at))+'</div>':""}
 ${reason?'<p class="m">'+E(reason)+'</p>':""}
 ${go?`<button type="button" class="btn p" id="ntSection">Ouvrir · ${E(PL(n.lien))}</button>`:""}`);
 if(go)$("#ntSection").onclick=()=>{mdClose();SXA=null;return navGo(n.lien);};
}
async function ntOuvrir(raw) {
 if(!raw)return false;
 const n=flight285.notice(raw),r=String(n.ref||""),L=n.lien||"",ok=ntRouteOk(L);
 const uid=UID,current=()=>uid===UID&&!!ME;
 const no=()=>{if(current())ntDetail(n,"La fiche liée est indisponible pour ce compte. La notification reste consultable.");return false;};
 const page=async p=>{if(!ntRouteOk(p))return false;SXA=null;NAVY=0;await navGo(p);return current()&&NAV===p;};
 const modal=async job=>{await job;if(!current())return false;return !!document.querySelector("#md.on")||no();};
 let m;
 if(!current())return false;
 mdClose();
 if(typeof MSGO!=="undefined"&&MSGO){MSGO=false;$("#mpan")?.classList.remove("on");}
 if(/^remise:\d+:\d+$/.test(r))return modal(D282.fromNotice(+r.split(":")[1],+r.split(":")[2]));
 if(/^de-app:\d+$/.test(r))return modal(deLire274(+r.split(":")[1]));
 if(/^de-suivi:\d+$/.test(r))return modal(deSuivi274(+r.split(":")[1]));
 if(/^bdm-relay:/.test(r)&&sm272Owner())return modal(ACT.bdmAdmin());
 if((m=r.match(/^bdm:(\d+)$/))){
   const row=await bdmLookup("id",m[1]);
   if(!row||!current())return no();
   bdmShow(row);return true;
 }
 if(ok&&/^\d+$/.test(r)&&(L==="sig"||L==="tach")){
   {
     const row=await bdmLookup(L==="sig"?"signalement_id":"tache_id",r).catch(()=>null);
     if(!current())return false;
     if(row){bdmShow(row);return true;}
   }
   if(L==="tach")return modal(ACT.tfiche({dataset:{i:r}}));
   if(!await page("sig"))return no();
   if(!SG.some(s=>s.id==r)){
     const {data:s,error}=await sb.from("signalements").select("*").eq("id",r).maybeSingle();
     if(error)throw error;
     if(!s||!domOk(s)||!current())return no();
     SG.push(s);
   }
   sigF(+r);return !!document.querySelector("#md.on")||no();
 }
 if(/^msg:/i.test(r)&&L!=="msg"){
   if(!ntRouteOk("vols")&&!ntRouteOk("tach"))return no();
   // Références de vols sans UUID. Ne jamais deviner entre deux rotations.
   if((m=r.match(/^msg:(PSM|LDM|CPM):([A-Z0-9]{2,3}\d{1,5}[A-Z]?)-?(20\d\d-\d\d-\d\d)$/i))){
     const type=m[1].toUpperCase(),numero=vAlias(m[2]),jour=m[3];
     const d=Date.parse(jour+"T00:00:00Z");if(!Number.isFinite(d)||ymd(d)!==jour)return no();
     const {data:list,error}=await sb.from("messages_vol").select("numero,vol_id").eq("jour",jour).eq("type",type);
     if(error)throw error;
     const ids=new Set((list||[]).filter(x=>x.vol_id&&vAlias(x.numero)===numero).map(x=>x.vol_id));
     if(!ids.size){
       const {data:vs,error}=await sb.from("vols").select("id,numero").gte("heure_prevue",new Date(d).toISOString()).lt("heure_prevue",new Date(d+86400000).toISOString());
       if(error)throw error;
       for(const v of (vs||[]))if(vAlias(v.numero)===numero)ids.add(v.id);
     }
     if(!current()||ids.size!==1)return no();
     return modal(ACT.msgchip({dataset:{i:[...ids][0],g:type==="PSM"?type:"LDM/CPM"}}));
   }
   return modal(msgRefOuvrir(r));
 }
 if((m=r.match(new RegExp("^(?:vol|dec):("+UUIDR+")(?::.*)?$","i")))){
   if(!ntRouteOk("vols")&&!ntRouteOk("tach"))return no();
   return modal(ACT.volfiche({dataset:{i:m[1]}}));
 }
 if((m=r.match(/^cargo:(.+)$/))&&ntRouteOk("tach")){
   const {data:t,error}=await sb.from("taches").select("id").eq("modele",r).maybeSingle();
   if(error)throw error;
   return t&&current()?modal(ACT.tfiche({dataset:{i:t.id}})):no();
 }
 if(L==="msg"&&ok&&(m=r.match(/^msg:(\d+):\d+$/))){
   if(!await page(L))return no();
   await msgLoad();
   if(!current()||!MSGL.some(c=>String(c.id)===m[1]))return no();
   msgConv(m[1]);return true;
 }
 if(/^mdp:/.test(r)&&UID===SUPPR_UID)return modal(mdpListe());
 if((m=r.match(/^(?:reception|dote|dotr|dot):(\d+)$/))&&DOT_REC.includes(ME.role)){
   if(ok)await page("mag");
   await magBase();return current()?modal(dotVoir(+m[1])):false;
 }
 if(/^cr:\d+$/.test(r))return modal(crOpen(+r.slice(3)));
 if(/^rf:\d+$/.test(r))return modal(crOpen(+r.slice(3),"rapports_financiers"));
 if((m=r.match(/^(?:agent|recrue|dossier|depart|depart-eq|essai|essaid|equipe):(\d+[A-Z]?)(?::|$)/))&&ok){
   if(!AG.length)await loadAG();
   if(!current()||!AG.some(a=>a.matricule==m[1]))return no();
   await fiche(m[1]);return true;
 }
 if((m=r.match(/^casr:\d{4}-\d\d-\d\d:(\d+[A-Z]?)$/))&&ok){
   if(!AG.length)await loadAG();
   if(!current()||!AG.some(a=>a.matricule==m[1]))return no();
   return modal(absCas(m[1]));
 }
 if(L==="disc"&&ok&&/^EPS\/OPS\/DISC\//.test(r)){
   if(!await page(L))return no();
   const d=DL.find(d=>d.ref===r);if(!d)return no();
   DSEC=d.type;DSF="tout";NAVH.push("disc");await draw();
   const card=$("#mn [data-nt-disc='"+Number(d.id)+"']");
   if(!card)return no();
   card.scrollIntoView({block:"center"});card.style.outline="2px solid var(--p)";return true;
 }
 if(L==="alertes"&&ok&&new RegExp("^"+UUIDR+"$","i").test(r)){
   const {data:a,error}=await sb.from("alertes").select("*").eq("id",r).maybeSingle();
   if(error)throw error;
   if(!a||!current())return no();
   const x=flight285.alert(a);ntDetail({...n,titre:x.titre||n.titre,corps:x.message||n.corps});return true;
 }
 if(L==="mag"&&ok&&/^(?:EB-|[0-9]+$)/i.test(r)){
   if(!await page(L))return no();return modal(besoinOuvrir(r));
 }
 if(L==="zon"&&ok&&/^\d+$/.test(r)&&ACT.zso){
   if(!await page(L))return no();return modal(ACT.zso({dataset:{i:r}}));
 }
 if(L==="cmd"&&ok&&(m=r.match(/^(?:da:)?(\d+)$/))){
   if(!await page(L))return no();await cmLoad();return modal(ACT.cmo({dataset:{i:m[1]}}));
 }
 // Une nouvelle forme de référence reste lisible, même avant la mise à jour de l'application.
 ntDetail(n);return true;
}
