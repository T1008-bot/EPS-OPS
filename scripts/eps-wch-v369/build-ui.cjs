'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=__dirname;
function build({fixture=false}={}){
 let html=fs.readFileSync(path.join(root,'reference/approved-v10.html'),'utf8');
 const one=(from,to)=>{if(!html.includes(from))throw Error('Reference changed: '+from.slice(0,70));html=html.replace(from,()=>to)};
 const section=(start,end,to)=>{let a=html.indexOf(start),b=html.indexOf(end,a+start.length);if(a<0||b<0)throw Error('Missing reference section '+start);html=html.slice(0,a)+to+'\n'+html.slice(b)};
 one('EPS OPS · Référent PMR — Prototype','EPS OPS · Référent PMR');
 one('Maquette interactive du compte Référent Wheelchairs.','Espace opérationnel Wheelchairs réservé.');
 // Main app has previously bundled the exact local Supabase client.
 one('<script>',fixture?'<script src="/supabase-2.45.4.js"></script><script>':'<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js"></script><script>');
 const client=fs.readFileSync(path.join(root,'client.cjs'),'utf8').replace(/module\.exports=\{hydrate,delta\};/,'');
 const model=fs.readFileSync(path.join(root,'model.cjs'),'utf8').replace(/module\.exports=.*;/,'');
 const runtime=fs.readFileSync(path.join(root,'runtime.js'),'utf8');
 section('const seed=','function nowStamp()',client+'\n'+model+'\n'+runtime);
 one('return f.time<"08:00"?"03/01/2027":"02/01/2027"','return new Date(f.scheduled).toLocaleDateString("fr-FR",{timeZone:"UTC"})');
 one('return "DEMO-PMR-2027-"+f.id','return f.ref||"Référence après finalisation"');
 one('f.id===+id','String(f.id)===String(id)');
 one('function render(){const basic=','function render(){if(S.offDuty&&!["profile","alerts","messages"].includes(page)){page="profile"}const basic=');
 one('function toast(t){let n=','function toast(t){if(saveAgain||saving){pmrStatus("Enregistrement serveur en attente…");return}let n=');
 one('d.agentsActual??f.agents??""','d.agentsActual??""');
 one('Au moins une preuve pour confirmer.','Photo facultative ; son absence est signalée au bilan.');
 one('Aucun statut technique d’une machine n’est modifié par cette maquette.','Seul le constat opérationnel est enregistré.');
 one('function simRemaining(f){return f.id===1?Math.max(0,765-Math.floor((Date.now()-demoStart)/1000)):null}','function simRemaining(f){return f.eta?Math.max(0,Math.floor((Date.parse(f.eta)-Date.now())/1000)):null}');
 one('return !f.past&&!f.actual&&f.id===1','return f.dir==="A"&&!f.past&&!f.actual&&!!f.eta&&Number.isFinite(Date.parse(f.eta))');
 one('Arrivée estimée · démo','Arrivée estimée · heure reçue EPS');
 one('Équipe 2 · du 2 au 3 janvier · 08:00–08:00','Équipe "+esc(S.team)+" · "+esc(S.day)+" · 08:00–08:00');
 one('<div class="alert"><strong>À anticiper : vols rapprochés</strong>KP 014 et L6 114 : 16 demandes prévues. Vérifier les agents disponibles et les fauteuils avant l’arrivée.</div>','');
 one("S.chairs.ready+'/'+S.chairs.total","S.chairs.validated?S.chairs.ready+'/'+S.chairs.total:'—'");
 one("['Demandes PSM',req,'Prévision, non réalisée']","['Demandes PSM',S.flights.some(f=>f.req)?req:'—','Prévision documentée, non réalisée']");
 one("S.chairs.hs+' HS · '+S.chairs.repair+' en réparation'","S.chairs.validated?S.chairs.hs+' HS · '+S.chairs.repair+' en réparation':'À vérifier'");
 one('<button class="btn" data-action="samplePhoto" data-group="\'+esc(k)+\'">Photo fictive</button>','');
 one('Démo : utiliser uniquement des images fictives. Aucune photo n’est envoyée à EPS OPS. L’aperçu de l’image reste dans l’onglet ; seuls les champs et références sont conservés à la réouverture du brouillon.','La preuve est associée au vol et à la vacation. L’absence de justificatif est signalée dans le rapport.');
 one('const id=+b.dataset.id;','const id=b.dataset.id;');
 one('if(!evidenceGroup("zone:"+id).length){$("#zone-error").textContent="Joignez une photo de la zone préparée avant de confirmer.";return}','if(!evidenceGroup("zone:"+id).length&&!confirm("Confirmer sans photo ? Cette absence sera signalée."))return;');
 one('Référent PMR (démo) · Superviseur Manutention (démo)','Référent PMR · validation superviseur en attente');
 one('Le préremplissage reprend cette saisie interne. Le formulaire Jotform réel n’est pas envoyé dans cette simulation.','Le préremplissage reprend cette saisie interne. Le formulaire Jotform sera ouvert, sans soumission automatique.');
 section('function jotform(id)','function keyScreen()', 'function jotform(id){const f=getF(id);if(!f?.actual||!f.ref)return header("Rapport interne non finalisé","Attendre la référence confirmée par le serveur.");const linked=f.archive?.linkedCount||0;return header("Rapport Wheelchairs prérempli",f.num)+panel("Formulaire historique",\'<div class="pad"><p>\'+(linked?esc(linked)+" rapport(s) historique(s) lié(s) dans les archives EPS. Dernier import : "+esc(shownStamp(f.archive.lastImported))+".": "Aucun rapport historique lié retrouvé dans EPS à ce contrôle. Cela ne prouve pas l’absence d’une soumission.")+\'</p><button class="btn" data-local="archiveRefresh" data-id="\'+esc(f.id)+\'">Actualiser le statut</button><a class="btn primary full" data-jotform-open="\'+(linked?"existing":"new")+\'" target="_blank" rel="noopener noreferrer" href="\'+esc(jotformLink(f,S.profile,S.day))+\'">\'+(linked?"Ouvrir après rapprochement":"Ouvrir Wheelchairs Report")+\'</a><p class="hint">Vérifier la case Vol(s) dans Jotform avant envoi. Le numéro exact est prérempli. Les agents et horaires d’assistance restent dans EPS. Archive liée ≠ transmission PS Ops. Aucune soumission automatique.</p>\'+(f.obs?\'<label for="pmrCopyObs">Observations originales (hors URL)</label><textarea id="pmrCopyObs" readonly>\'+esc(f.obs)+\'</textarea><button class="btn" data-local="copyObs" data-id="\'+esc(f.id)+\'">Copier les observations</button><p class="hint">Collez-les vous-même dans le formulaire autorisé après vérification.</p>\':"")+\'</div>\')}');
 section('function profile()','function alerts()', 'function profile(){return header("Mon profil",esc(S.profile.nom||"")+" · Équipe "+esc(S.team),tag("Référent PMR","blue"))+panel("Compte personnel",\'<div class="pad"><p>Matricule : \'+esc(S.profile.matricule||"—")+\'</p><button class="btn" data-local="theme">Thème</button> <button class="btn" data-local="password">Modifier le mot de passe</button> <button class="btn" data-local="logout">Déconnexion</button><p><button class="btn" data-local="messages">Messagerie</button> <button class="btn" data-local="history">Historique</button></p><p><button class="btn" data-local="push">Activer les notifications</button> <button class="btn" data-local="pushOff">Désactiver</button></p><button class="btn" data-local="today">Vacation actuelle</button></div>\')}');

 one('Équipe 2 · Manutention</strong>Référent Wheelchairs<br>Session de démonstration','Équipe \'+esc(S.team)+\' · Manutention</strong>Référent Wheelchairs<br>Vacation \'+esc(S.day)+\'');
 one('<div class="demo"><span><b>MAQUETTE INTERACTIVE</b> · Données fictives</span><button data-action="reset">Réinitialiser</button></div>','<div id="pmrSave" class="hint" role="status"></div>');
 section('if(action==="reset")','if(action==="keyReceive")','if(action==="removePhoto"){removeEvidence(b.dataset.group,b.dataset.photo);return}');
 // Replace old local photo handling with async scoped RPC.
 section('if(e.target.classList.contains("photoUpload"))','if(e.target.id==="pointMode")','if(e.target.classList.contains("photoUpload")){uploadEvidence(e.target);return}');

 one('Notification simulée uniquement.','Le récapitulatif distingue les preuves absentes des informations non documentées.');
 one('Maquette : photo locale uniquement, aucune transmission réelle.','La photo est enregistrée avec la vacation et le vol, puis consultable dans le périmètre autorisé.');
 one('<div class="route" title="\'+esc(route)+\'">\'+esc(route)+\'</div>','<div class="route pmr-route" title="\'+esc(route)+\'"><span class="route-city">\'+esc(f.city)+\'</span><span class="route-position">· Position \'+esc(f.stand)+\'</span><span class="route-gate">· \'+esc(gateText(f))+\'</span></div>');
 one('Comptoir (si connu)','Comptoir d’enregistrement (obligatoire)');
 one('if(f.dir==="D")f.checkinDesk=$("#checkinDesk")?.value.trim()||"";', 'if(f.dir==="D"){f.checkinDesk=$("#checkinDesk")?.value.trim()||"";if(!f.checkinDesk){$("#pos-error").textContent="Renseignez le comptoir d’enregistrement.";return}}');
 one('function photoList(k){', 'function originalPhotoList(k){');
 one('function photos(k,title,help=""){', 'function photoList(k){return evidenceGroup(k).map(r=>\'<div class="photoRow"><div><strong>\'+esc(r.name)+\'</strong><p class="hint">\'+esc(shownStamp(r.added))+\'</p></div><button class="btn small" data-local="viewProof" data-group="\'+esc(k)+\'" data-id="\'+esc(r.id)+\'">Voir</button>\'+(S.readOnly||getF(k.split(":")[1])?.actual?"":\'<button class="btn small" data-action="removePhoto" data-group="\'+esc(k)+\'" data-photo="\'+esc(r.id)+\'">Retirer</button>\')+\'</div>\').join("")}function photos(k,title,help=""){');
 one('if(f.actual)return head+panel("Assistances réalisées",readonlyReport(f));','if(f.actual)return head+panel("Assistances réalisées",readonlyReport(f))+panel("Cartes d’embarquement",\'<div class="pad">\'+(f.boardingMissing?"<p class=\\"hint\\">Justificatif non fourni.</p>":"")+photoList("boarding:"+f.id)+\'</div>\');');
 one('accept="image/*" capture="environment"','accept="image/jpeg,image/png,image/webp" capture="environment"');
 one('accept="image/*" multiple','accept="image/jpeg,image/png,image/webp" multiple');
 one('$("#bell").onclick=()=>nav("alerts")','$("#bell").onclick=async()=>{await refreshAlerts();nav("alerts")}');
 one('if(b.dataset.notif){let a=S.alerts.find(x=>x.id===+b.dataset.notif);a.read=true;persist();nav(a.action);return}','if(b.dataset.notif){openNotice(b.dataset.notif);return}');
 one('if(b.dataset.go){nav(b.dataset.go);return}','if(b.dataset.go){nav(b.dataset.go);return}');
 one('render();setInterval(()=>document.querySelectorAll','bootPMR();setInterval(()=>document.querySelectorAll');
 // Prevent unsafe interpolation of values from source.
 html=html.replaceAll("'+f.num+'","'+esc(f.num)+'").replaceAll("'+f.air+'","'+esc(f.air)+'").replaceAll("'+f.city+'","'+esc(f.city)+'").replaceAll("'+f.time+'","'+esc(f.time)+'").replaceAll("'+f.stand+'","'+esc(f.stand)+'").replaceAll("'+f.gate+'","'+esc(f.gate)+'");
 html=html.replaceAll('Référent PMR (démo) · Superviseur Manutention (démo)','Référent PMR · validation superviseur en attente').replaceAll('Exemple fictif','Justificatif').replaceAll('Photo galerie','Justificatif');
 html=html.replace('</style>','html.pmr-dark{color-scheme:dark;--ink:#e5edf8;--muted:#b0c1d8;--blue:#9dc9ff;--deep:#152b46;--sky:#243b58;--bg:#101a29;--white:#19293d;--line:#35475e;--ok:#bbebd1;--okbg:#224939;--warning:#ffd997;--warnbg:#534428}.pmr-dark .bottom,.pmr-dark input,.pmr-dark textarea,.pmr-dark select{background:var(--white);color:var(--ink)}</style>');
 html=html.replace(/ \(simulation\)/g,'').replace('Inventaire et contrôle à la relève · données fictives.','Inventaire et contrôle à la relève.').replace('Brouillon conservé dans cette session.','Sauvegarde demandée.').replace('Aucun nom de passager dans ce prototype.','Aucun nom de passager affiché.');
 html=html.replace('</style>','.flightRouteRow .pmr-route{display:flex;align-items:center;gap:3px;min-width:0;text-overflow:clip}.route-city{flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.route-position,.route-gate{flex:0 0 auto;white-space:nowrap;overflow:visible}.flightRouteRow .pmr-route{overflow:visible}@media(max-width:390px){.flightRouteRow .pmr-route{gap:2px;letter-spacing:-.2px}.flightRouteRow{gap:3px}}</style>');
 // A candidate must not reference the demo seed, dummy flight or mock storage.
 if(/const seed=|sessionStorage|DEMO-PMR-|Photo fictive|MAQUETTE INTERACTIVE|Notification simulée|Maquette : photo locale|KP 014 et L6 114/.test(html))throw Error('Mock content not removed');
 return html;
}
if(require.main===module){const out=process.argv[2];if(!out)throw Error('Output path required; candidate only');fs.writeFileSync(out,build())}
module.exports={build};
