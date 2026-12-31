'use strict';
const fs=require('node:fs'),vm=require('node:vm');
const read=file=>fs.readFileSync('dist/'+file,'utf8');
function change(code,from,to){
  const parts=code.split(from);
  if(parts.length!==2)throw Error('Base de paie inattendue · '+from.slice(0,60));
  return parts.join(to);
}
function client(){
  // Même périmètre que paie_periode. L'approvisionnement ne tranche pas.
  const cpRead339=()=>['direction','responsable_ops','coordinateur_ops','responsable_comptabilite','approvisionnement'].includes(ME?.role);
  const cpWrite339=()=>!VUE&&['direction','responsable_ops','coordinateur_ops','responsable_comptabilite'].includes(ME?.role);
  async function cpReview339(){
    if(!cpRead339()||CPY||!cpVisible337())return;
    const id=cpView337,role=ME.role,vue=VUE,params={p_annee:PAIE.a,p_mois:PAIE.m};
    const same=()=>ME?.role===role&&VUE===vue&&!CPY&&cpView337===id&&cpVisible337();
    const status={p:'Présent',j:'Absence justifiée',nj:'Absence non justifiée'};
    const labels={appel_nj:'Absence à l’appel',presence:'Présence signalée',tardif:'Arrivée tardive',rapport:'Rapport de présence',conflit:'Informations contradictoires',conge:'Congé'};
    const button=(key,title,primary=false)=>`<button type="button" class="btn${primary?' p':''}" data-arb="${key}">${title}</button>`;
    mdOpen(`<div id="cpReview339" role="dialog" aria-modal="true" aria-labelledby="cpTitle339" style="overflow-wrap:anywhere">
      <style>#cpReview339 .btn{min-height:42px;padding:8px 11px;font-size:14px;white-space:normal}#cpReview339 .row{gap:6px;flex-wrap:wrap}#cpReview339 select,#cpReview339 textarea{width:100%;min-width:0;font-size:16px}#cpReview339 h2{font-size:18px;margin:0}</style>
      <div class="row">${button('back','‹ Retour')}<h2 id="cpTitle339">Anomalies à vérifier</h2></div>
      <div class="m" style="margin-top:6px">${E(MOIS[PAIE.m-1])} ${PAIE.a} · ${E(pSelLab())}</div>
      <div id="cpMessage339" role="status" style="margin:8px 0"></div><div id="cpBody339"></div></div>`);
    const root=$('#cpReview339'),body=$('#cpBody339'),info=$('#cpMessage339');
    const open=()=>root.isConnected&&!!$('#md.on')&&same();
    let rows=[],busy=false,selected=null;
    const reset=()=>{$('#mf').scrollTop=0;};
    const tell=text=>{info.textContent=text;};
    const read=async()=>{
      const {data,error}=await sb.rpc('paie_anomalies',params);
      if(error||!Array.isArray(data))throw Error('Lecture indisponible.');
      if(!open())return [];
      const agents=new Map((CPD||[]).map(x=>[String(x.cle),x]));
      return data.flatMap(x=>{
        const a=agents.get(String(x.matricule));
        if(!a||!x.jour||x.jour<a.periode_debut||x.jour>a.periode_fin)return [];
        return [{...x,nom:a.nom,groupe:a.groupe}];
      }).sort((a,b)=>b.jour.localeCompare(a.jour)||String(a.nom).localeCompare(String(b.nom),'fr'));
    };
    const evidence=x=>`<b>${E(x.nom)}</b><div class="m">${E(x.matricule)} · ${E(x.groupe||'')}</div>
      <div style="margin-top:5px"><b>${E(labels[x.code]||'Écart de présence')}</b></div>
      <div style="white-space:pre-line;font-size:14px;line-height:1.4">${E(x.detail||'')}</div>
      <div class="m" style="margin-top:5px">Statut actuel · ${E(status[x.statut]||'Non renseigné')}</div>`;
    function list(data,message=''){
      rows=data; selected=null;
      tell(message);
      let date='';
      body.innerHTML=`<div class="row"><b>${rows.length} anomalie${rows.length===1?'':'s'}</b>${button('reload','Actualiser')}</div>`+
        (cpWrite339()?'':'<div class="m">Consultation seule</div>')+
        (rows.map((x,i)=>{
          const day=date===x.jour?'':`<div style="background:var(--pl);color:var(--p);padding:6px 10px;border-radius:8px;margin-top:10px"><b>${fd(x.jour)}</b></div>`;
          date=x.jour;
          return `${day}<div style="border-bottom:1px solid var(--b);padding:10px 0">${evidence(x)}
            ${cpWrite339()&&x.revision?`<div style="text-align:right;margin-top:5px">${button(i,'Décider',true)}</div>`:''}</div>`;
        }).join('')||'<p>Aucune anomalie à vérifier pour cette sélection.</p>');
      reset();
    }
    function edit(x){
      selected=x;
      tell('');
      body.innerHTML=`<div class="row">${button('list','‹ Liste')}<b>${fd(x.jour)}</b></div>
        <div style="margin:12px 0">${evidence(x)}</div>
        <label for="cpDecision339">Décision pour cette journée</label>
        <select id="cpDecision339" required><option value="">Choisir un statut</option>${Object.entries(status).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select>
        <label for="cpNote339" style="margin-top:12px">Motif obligatoire · 3 à 500 caractères</label>
        <textarea id="cpNote339" rows="3" required minlength="3" maxlength="500"></textarea>
        <div style="margin-top:10px;text-align:right">${button('save','Valider la décision',true)}</div>`;
      reset();
    }
    async function refresh(message=''){
      tell('Vérification des dossiers…');
      try{
        await cpIdle337();
        if(!open())return;
        const data=await read();
        if(open())list(data,message);
      }catch{
        if(!open())return;
        tell((message?message+' ':'')+'Lecture des anomalies impossible.');
        body.innerHTML=button('reload','Réessayer');
      }
    }
    async function save(){
      if(!selected||!cpWrite339())return;
      const x=selected,pick=$('#cpDecision339'),reason=$('#cpNote339');
      const value=pick.value,note=reason.value.trim();
      if(!Object.hasOwn(status,value)){tell('Choisissez un statut.');pick.focus();return;}
      if(note.length<3||note.length>500){tell('Saisissez un motif de 3 à 500 caractères.');reason.focus();return;}
      pick.disabled=reason.disabled=true;
      try{
        tell('Vérification des dernières informations…');
        let fresh;
        try{fresh=await read();}catch{if(open())tell('Vérification impossible. Réessayez avant de valider.');return;}
        if(!open()||!cpWrite339())return;
        const current=fresh.find(r=>r.matricule===x.matricule&&r.jour===x.jour&&r.code===x.code);
        if(!current||!x.revision||['revision','statut','detail','nom','groupe'].some(k=>current[k]!==x[k])){
          list(fresh,'Le dossier a changé. Vérifiez les éléments actualisés avant de décider.');
          await draw(1);return;
        }
        tell('');
        if(!confirm(`Confirmer la décision pour ${x.nom} (${x.matricule}) le ${fd(x.jour)} ?\n\n${status[value]}\n${note}\n\nCette décision met à jour la présence et la paie.`))return;
        if(!open()||!cpWrite339())return;
        // Même file que les ajustements. Pas de nouvelle tentative automatique sur une écriture.
        let result;
        const queue=cpQueue337.then(async()=>{
          if(!open()||!cpWrite339())return;
          ++cpRev337;
          try{
            result=await sb.rpc('paie_arbitrer',{p_matricule:x.matricule,p_jour:x.jour,p_statut:value,p_note:note,p_revision:x.revision});
          }catch{result={unknown:true};}
          if(same()&&(result.data===true||result.unknown))cpError337=true;
        });
        cpQueue337=queue;
        await queue;
        if(!result||!same())return;
        if(result.error){
          if(open()){tell(result.error.message||'Décision refusée. Vérifiez le dossier RH.');reset();}
          return;
        }
        const message=result.unknown?'Enregistrement à vérifier. Contrôlez le dossier avant de réessayer.':
          result.data===true?'Décision enregistrée.':'Dossier modifié ou déjà traité. Vérifiez la liste actualisée.';
        await draw(1);
        if(open())await refresh(message);
        else if(same())toast(message);
      }finally{pick.disabled=reason.disabled=false;}
    }
    async function run(action){
      if(busy||!open())return;
      busy=true;
      try{await action();}finally{busy=false;}
    }
    root.onclick=e=>{
      const control=e.target.closest('[data-arb]');
      if(!control)return;
      const k=control.dataset.arb;
      if(k==='back'){mdClose();return;}
      if(busy||!open())return;
      if(k==='reload')return run(refresh);
      if(k==='list')return list(rows);
      if(!cpWrite339())return;
      if(k==='save')return run(save);
      if(/^\d+$/.test(k)&&rows[k]?.revision)edit(rows[k]);
    };
    reset();
    await run(refresh);
  }
}
const source=client.toString();
let app=read('eps-app-v266-3.js');
const anchor='async function cptPaieData() {';
app=change(app,anchor,source.slice(source.indexOf('{')+1,source.lastIndexOf('}'))+'\n'+anchor);
const trigger='Total annuel ${PAIE.a}</button></div></div>`';
app=change(app,trigger,'Total annuel ${PAIE.a}</button>${!CPY&&cpRead339()?\'<button type="button" class="btn" data-a="cpcheck339">Anomalies à vérifier</button>\':""}</div></div>`');
app=change(app,'  cpyear338(b) {','  cpcheck339: cpReview339,\n  cpyear338(b) {');
const roles=change(read('eps-app-v266-2.js'),'"paie_periode", "situation_paie"','"paie_periode", "paie_anomalies", "situation_paie"');
const files={'eps-app-v266-2.js':roles,'eps-app-v266-3.js':app};
for(const [file,body] of Object.entries(files))new vm.Script(body,{filename:file});
for(const [file,body] of Object.entries(files))fs.writeFileSync('dist/'+file,body);
console.log('EPS v339 · Vérification individuelle des anomalies de paie');
