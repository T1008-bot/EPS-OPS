// Regroupement partagé par la paie, le suivi et les exports. Ne remplace ni
// la fonction RH d'un agent, ni son affectation dans les données d'origine.
function groupePaie362(x,b){
  const normal=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
  const f=normal(x.fonction),g=normal(x.groupe),titre=f+' '+g;
  if(b==='ops'||b==='dir')return b;
  if(b==='ville')return 'site:'+String(x.site||'');
  if(b==='asecna'){
    if(/manut/.test(g))return 'am';
    if(/nettoy/.test(g))return 'an';
    if(/manut/.test(f))return 'am';
    if(/nettoy/.test(f))return 'an';
  }
  if(b==='nett'||b==='manut'){
    const n=b==='nett';
    if(/^(superviseur|chef)\b/.test(f)||/rotatif|encadrement|superviseur|chef d.equipe/.test(g))return n?'nc':'mc';
    if(n&&/chauffeur/.test(titre))return 'drv';
    const numero=/^(?:equipe|manutention|nettoyage|n|m)?\s*([1-4])\b/.exec(g);
    if(numero&&(n||numero[1]!=='4'))return (n?'n':'m')+numero[1];
  }
  return 'autre:'+String(x.groupe||'À classer');
}
function rangPaie362(x){
  const normal=String(x.fonction||'').trim().toLowerCase();
  if(/^directeur/.test(normal))return 0;
  if(/^coordinateur/.test(normal))return 1;
  if(/^responsable/.test(normal))return 2;
  if(/^superviseur/.test(normal))return 3;
  if(/^chef/.test(normal))return 4;
  return 5;
}
function servicesPaie362(rows){
  const blocs=[
    {key:'nett',title:'Nettoyage',icon:'clean',tone:'#285fb1',pale:'#eaf2ff',
      groupes:[['nc','Encadrement nettoyage'],['n1','Équipe 1'],['n2','Équipe 2'],['n3','Équipe 3'],['n4','Équipe 4 + chauffeurs']]},
    {key:'manut',title:'Manutention',icon:'case',tone:'#a64c09',pale:'#fff0df',
      groupes:[['ops','Opérations'],['mc','Encadrement manutention'],['m1','Manutention 1'],['m2','Manutention 2'],['m3','Manutention 3']]},
    {key:'asecna',title:'ASECNA',icon:'plane',tone:'#007287',pale:'#e2f6f7',
      groupes:[['an','Nettoyage'],['am','Manutention']]},
    {key:'ville',title:'Sites ville',icon:'town',tone:'#6948a8',pale:'#f0ebfc',
      groupes:[['dir','Direction et administration']]}
  ];
  for(const bloc of blocs){
    bloc.groupes=bloc.groupes.map(([key,title])=>({key,title,rows:[]}));
  }
  for(const x of rows){
    const b=pBloc(x),code=groupePaie362(x,b);
    const bloc=blocs.find(z=>z.key===(b==='ops'?'manut':b))||blocs[3];
    const key=code==='drv'?'n4':code;
    let groupe=bloc.groupes.find(g=>g.key===key);
    if(!groupe){
      const title=code.startsWith('site:')?siteNom(x.site)||'Site à préciser':String(x.groupe||'À classer');
      groupe={key,title,rows:[]};
      bloc.groupes.push(groupe);
    }
    groupe.rows.push(x);
  }
  for(const bloc of blocs){
    if(bloc.key==='ville'){
      const order=['dir','site:surete','site:enajm','site:chn','site:mif','site:petrole','site:unpm'];
      const rang=g=>order.includes(g.key)?order.indexOf(g.key):order.length;
      bloc.groupes.sort((a,b)=>rang(a)-rang(b)||a.title.localeCompare(b.title,'fr'));
    }
    for(const g of bloc.groupes){
      if(['ops','mc','nc'].includes(g.key))g.rows.sort((a,b)=>rangPaie362(a)-rangPaie362(b)||String(a.nom).localeCompare(String(b.nom),'fr'));
      else if(g.key==='n4')g.rows.sort((a,b)=>Number(groupePaie362(a,'nett')==='drv')-Number(groupePaie362(b,'nett')==='drv'));
    }
    bloc.rows=bloc.groupes.flatMap(g=>g.rows);
  }
  return blocs;
}
function icPaie362(id,size=18){
 const d={
  calendar:"M3 6q0-2 2-2h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2zM3 10h18M8 2v4m8-4v4",down:"m6 9 6 6 6-6",check:"m4 12 5 5 11-11",

  back:'M19 12H4m7-7-7 7 7 7',left:'m15 6-6 6 6 6',right:'m9 6 6 6-6 6',up:'m8 16 9-9M8 7h9v9',next:'M4 12h16m-6-6 6 6-6 6',
  wallet:'M20 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6m18 6h-4a2 2 0 0 0 0 4h4',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 6v6l4 2',
  out:'M3 6q0-2 2-2h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2zM3 9h18M8 2v4m8-4v4m-6 7 4 4m0-4-4 4',
  adjust:'M3 6h8m4 0h6M3 12h2m4 0h12M3 18h10m4 0h4M15 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M9 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  cash:'M2 5h20v14H2zM2 9q4 0 4-4m0 14q0-4-4-4m16-10q0 4 4 4m0 6q-4 0-4 4m-3-7a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  holiday:'M3 15a9 9 0 0 1 18 0zM8 15C8 3 16 3 16 15M12 15v5q0 3-3 1M12 6V3',
  wait:'M5 3h14M5 21h14M7 3v3c0 3 5 5 5 6s-5 3-5 6v3m10-18v3c0 3-5 5-5 6s5 3 5 6v3M9 18h6',
  clean:'M10 4q0 8 8 8-8 0-8 8 0-8-8-8 8 0 8-8M18 2v6m-3-3h6m-2 11v5m-2.5-2.5h5',
  case:'M4 7h16a1 1 0 0 1 1 1v11H3V8a1 1 0 0 1 1-1M9 7V4q0-1 1-1h4q1 0 1 1v3M7 7v12M17 7v12M6 19v2m12-2v2',
  plane:'M3 13v-2l7-4V4a2 2 0 0 1 4 0v3l7 4v2l-7-1v5l3 2v2l-5-1-5 1v-2l3-2v-5z',
  town:'M2 21h20M4 21V4h10v17m0-12h6v12M8 8h2m-2 4h2m-2 4h2m7-3h1m-1 4h1',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  paid:'M3 4h18v16H3zM7 12l3 3 7-7',
  chart:'M3 21V3m0 18h18M8 16v-5m5 5V5m5 11v-8',
  menu:'M5 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0M21 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0'
 }[id];
 return '<svg aria-hidden="true" style="width:'+size+'px;height:'+size+'px" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
};
function etatPaie362(){
  if(PGO.periode362!==cpId337()){
    const defaut=PSEL==='ops'?'manut':PSEL==='dir'||PSEL.startsWith('site:')?'ville':PSEL;
    PGO.periode362=cpId337();
    PGO.bloc362=defaut;
    PGO.page362='';
    PGO.equipe362='';
    PGO.chauffeurs362=false;
  }
  return PGO;
}
function ligneSuivi362(x){
  if(CPY||typeof suiviLigne362!=='function')return {realise:null,observation:''};
  return suiviLigne362(x)||{realise:null,observation:''};
}
function versementPaie362(x){
  const v=ligneSuivi362(x);
  const montant=v.realise==null?'—':Number(v.realise).toLocaleString('fr-FR');
  if(typeof suiviVisible362!=='function'||!suiviVisible362())return montant;
  const complet=+x.net>0&&+v.realise===+x.net;
  const label=+x.net>0?(complet?icPaie362('check',15)+montant:v.realise===0?'À payer':montant):montant;
  return '<button type="button" data-a="suivi362" data-cle="'+E(x.cle)+'" class="cp362-line '+(complet?'paid':'')+'" aria-label="Suivi de paie de '+E(x.nom)+'">'+label+'</button>';
}
function totalPaye362(rows){
  const values=rows.map(x=>ligneSuivi362(x).realise);
  return values.some(v=>v==null)?'—':cpMoney337(values.reduce((n,v)=>n+Number(v),0)).toLocaleString('fr-FR');
}
function navigationPaie362(){
  const btn=(k,label)=>'<button type="button" class="btn" data-a="cpt" data-k="'+k+'">'+label+'</button>';
  const filter=typeof pSelect==='function'?pSelect():'';
  return '<details class="cp362-actions"><summary aria-label="Actions et rubriques">'+icPaie362('menu',20)+'<span>Actions</span></summary><div>'+
    '<b>Sites et services</b>'+filter+
    '<b>Actions de paie</b>'+
    (cpRead339()?'<button type="button" class="btn p" data-a="paiexls">Exporter la paie · Excel / PDF</button>':'')+
    (!VUE&&!CPY?'<label class="btn">Importer depuis Excel<input type="file" id="cpimp" accept=".xlsx,.xls" hidden></label>':'')+
    (!CPY&&!VUE&&PSEL==='tout'?'<button type="button" class="btn" id="dep342" data-a="dep342">Dépenses particulières</button>':'')+
    (!VUE&&!CPY&&(['tout','dir','ops','ville'].includes(PSEL)||PSEL.startsWith('site:'))?'<button type="button" class="btn" data-a="cptadm">Ajouter une personne</button>':'')+
    (!CPY&&cpRead339()?'<button type="button" class="btn" data-a="cpcheck339">Anomalies à vérifier</button>':'')+
    '<button type="button" class="btn" data-a="cpy">Total annuel '+PAIE.a+'</button>'+
    '<b>Comptabilité</b>'+btn('conges','Congés')+btn('prets','Prêts et avances')+btn('primes','Primes et bonus')+
    btn('achats','Achats')+btn('factures','Fournisseurs et factures')+btn('depenses','Dépenses diverses')+
    (!VUE&&cpRead339()?'<button type="button" class="btn" id="openCaisse350" data-a="caisse350">Alimentation de caisse</button>':'')+
    '</div></details>';
}
function cpHome362({L,att,essais,deb,fin,retenues351,row,tot,thd,t,help}){
  const state=etatPaie362(),fmt=n=>Number(n).toLocaleString('fr-FR'),mru=n=>fmt(n)+' MRU';
  const total=list=>cpMoney337(t('net',list)),people=n=>n+(n>1?' personnes':' personne');
  const canSee=typeof suiviVisible362==='function'&&suiviVisible362();
  const btn=(a,attrs,txt,cls='')=>'<button type="button" data-a="'+a+'" '+attrs+' class="'+cls+'">'+txt+'</button>';
  const suivi=canSee?btn('suivi362','',icPaie362('paid',19)+'Suivi de paie','cp362-follow'):'';
  const current=CPY?'Année '+PAIE.a:MOIS[PAIE.m-1]+' '+PAIE.a;
  const page=state.page362,blocs=servicesPaie362(L);
  const active=blocs.find(b=>b.key===state.bloc362)||blocs.find(b=>b.rows.length)||blocs[0];
  const style=b=>'style="--tone:'+b.tone+';--pale2:'+b.pale+'"';
  const label=b=>b.key==='ville'?b.title:'Aéroport — '+b.title;
  const group=active.groupes.find(g=>g.key===state.equipe362);
  const detail=page==='leaves'||page==='trials'||page==='grid'||page==='all';
  const grid=(list,title)=>{
    if(!list.length)return '<div class="card m">Aucun agent dans cette sélection.</div>';
    const labels=Array.from(thd.matchAll(/<th>([^<]*)<\/th>/g),m=>m[1]);
    const agent=x=>{
      let col=0;
      const toggle=btn('cp362Expand','aria-expanded="false"','Détail','cp362-expand');
      return row(x).replace(/<td(?=[ >])/g,()=>'<td data-label="'+E(labels[col++])+'"').replace(/<\/td><\/tr>$/,toggle+'</td></tr>');
    };
    const detail=btn('cp362Cols','aria-expanded="false"','Détail du calcul','cp362-cols');
    return '<div class="cp362-toolbar"><strong data-cp-live>Net estimé · '+mru(total(list))+'</strong>'+detail+'</div>'+
      '<div class="cp362-scroll" role="region" aria-label="'+E(title)+'" tabindex="0"><table class="cpt cp362-grid">'+
      '<thead>'+thd+'</thead><tbody>'+list.map(agent).join('')+'</tbody><tfoot>'+tot(list,'Total')+'</tfoot></table></div>'+
      '<div class="m cp362-help">'+help+'</div>';
  };
  const header=(title,desc)=>'<div class="cp362-head"><div><h1>'+E(title)+'</h1><div class="m">'+E(desc)+'</div></div>'+suivi+'</div>';
  if(detail){
    if(page==='leaves'){
      const panel=cpLeavePanel349(L);
      return header('Congés annuels',current+' · '+pSelLab())+(panel?panel.replace(/<details([^>]*?)>/,(_,a)=>'<details'+a.replace(/ open$/,'')+' open>'):'<div class="card">Aucun mouvement de congé pour cette période.</div>');
    }
    if(page==='trials')return header('Périodes d’essai à confirmer',current+' · '+pSelLab())+(essais||'<div class="card">Aucune période d’essai à confirmer.</div>');
    let list=page==='all'?blocs.flatMap(b=>b.rows):group?group.rows:active.rows;
    const title=page==='all'?(PSEL==='tout'?'Tous les sites':pSelLab()):group?group.title:'Global · '+active.title;
    let tabs='';
    if(page==='grid'&&group?.key==='n4'){
      const drivers=list.filter(x=>groupePaie362(x,'nett')==='drv'),agents=list.filter(x=>groupePaie362(x,'nett')!=='drv');
      const isDriver=!agents.length||(state.chauffeurs362&&drivers.length>0);
      const tab=(key,txt,n,on)=>btn('cp362Drv','data-list="'+key+'" aria-pressed="'+on+'"'+(n?'':' disabled'),txt+' · '+n);
      tabs='<div class="cp362-split">'+tab('n4','Équipe 4',agents.length,!isDriver)+tab('drv','Chauffeurs',drivers.length,isDriver)+'</div>';
      list=isDriver?drivers:agents;
    }
    return header(title,current+' · '+(page==='all'?'':label(active)+' · ')+people(list.length))+tabs+
      '<div id="hs358" hidden></div>'+grid(list,title);
  }
  const period=CPY?'Périodes du 26 au 25':deb&&fin?'Du '+fd(deb)+' au '+fd(fin):'Du 26 au 25';
  const cmd='<div class="cp362-command"><div class="cp362-heading"><h1>Salaire et paie</h1><div class="m">'+period+(PSEL==='tout'?'':' · '+E(pSelLab()))+'</div></div>'+
    navigationPaie362()+'<div class="cp362-period">'+
    btn('cp362Shift','data-step="-1" aria-label="Période précédente"',icPaie362('left'))+
    btn('cp362Dates','aria-haspopup="dialog"',icPaie362('calendar')+E(current)+icPaie362('down',14))+
    btn('cp362Shift','data-step="1" aria-label="Période suivante"',icPaie362('right'))+'</div>'+suivi+'</div>';
  const kpi=(k,icon,name,num,info)=>btn('cptk','data-k="'+k+'"','<span>'+icPaie362(icon,16)+name+icPaie362('up',15)+'</span><strong>'+num+'</strong><small>'+info+'</small>','cp362-box');
  const unit='<em>MRU</em>';
  const deductions=retenues351.value.split(' · ');
  const adjustments='<span class="cp362-plus">'+(t('prime')<0?'':'+')+deductions[0]+'</span> <span class="cp362-minus">'+(deductions[1]?.startsWith('-')?'':'−')+deductions[1]+'</span>';
  const pending=retenues351.note.split('<br>')[1];
  const metrics='<div class="cp362-metrics" data-cp-live>'+
    kpi('masse','wallet','Masse salariale de base',fmt(t('salaire_base'))+unit,people(L.length))+
    kpi('nj','out','Absences injustifiées',fmt(t('nj'))+'<em>jours</em>','Sur la période')+
    kpi('renf','clock','Renforts',fmt(t('shifts_renfort'))+' · '+fmt(t('montant_renforts'))+unit,'Heures supplémentaires incluses')+
    kpi('prime','adjust','Primes, frais et retenues',adjustments,pending||'Ajouts et déductions en MRU')+
    kpi('net','cash','Net estimé',fmt(total(L))+unit,'Après ajustements')+'</div>';
  const nbConge=L.filter(r=>{const c=r.conge349;return c&&(+c.ajout||+c.deduction||+c.hausse_exclue||+c.ecart_base||c.alerte||+c.a_regulariser||c.libelle)}).length;
  const shortcuts='<div class="cp362-shortcuts" data-cp-live>'+
    btn('cp362Open','data-page="leaves"',icPaie362('holiday')+'Congés annuels <b>'+nbConge+'</b>'+(cpAlerts349(L).length?'<span aria-label="À vérifier">⚠</span>':''))+
    (CPY?'':btn('cp362Open','data-page="trials"',icPaie362('wait')+'<span class="cp362-pc">Périodes d’essai à confirmer</span><span class="cp362-tel">Essais à confirmer</span><b>'+att.length+'</b>'))+'</div>';
  const service=(key,title,icon,area,rows,attrs,selected)=>{
    const name='<span class="cp362-name"><i>'+icPaie362(icon,20)+'</i><span><small>'+area+'</small><strong>'+title+'</strong></span>'+icPaie362(selected?'check':'right',16)+'</span>';
    const masked=PSEL!=='tout'&&(PSEL==='aero'?key==='ville':!selected);
    const sub=masked&&key!=='tout'?'<span class="cp362-reset">Voir le service</span>':key==='tout'&&PSEL!=='tout'?'<span class="cp362-reset">Afficher tous les sites</span>':'<span class="cp362-amount"><span>'+people(rows.length)+'</span><b>'+mru(total(rows))+'</b></span>';
    return btn(key==='tout'?'cp362All':'cp362Service','data-key="'+key+'" '+attrs+(key==='tout'?'':' aria-pressed="'+selected+'"'),name+sub,'cp362-box cp362-choice');
  };
  const choices=service('tout','Tous les sites','grid','Vue globale',L,'style="--tone:#353064;--pale2:#eeedf9"',false)+
    blocs.map(b=>service(b.key,b.title,b.icon,b.key==='ville'?'Nouakchott':'Aéroport',b.rows,style(b),active===b)).join('');
  const allGroups=[{key:'',title:'Global',rows:active.rows},...active.groupes];
  const cards=allGroups.map(({key,title,rows})=>btn('cp362Open','data-page="grid" data-group="'+E(key)+'"'+(rows.length?'':' disabled'),
    '<span>'+E(title)+icPaie362('right',15)+'</span><b>'+mru(total(rows))+'</b><small>'+people(rows.length)+'</small>','cp362-group')).join('');
  const services='<div class="cp362-services" data-cp-live><h2>Paie par service</h2><div class="cp362-choices">'+choices+'</div>'+
    '<section class="cp362-groups cp362-box" '+style(active)+'><div><h2>'+E(label(active))+'</h2><small>'+people(active.rows.length)+' · '+mru(total(active.rows))+'</small></div>'+
    '<div class="cp362-buttons" data-size="'+allGroups.length+'">'+cards+'</div></section></div>';
  const hs=CPY||VUE?'':'<details class="cp362-hours cp362-box"><summary>Détail des heures supplémentaires</summary><div id="hs358" aria-live="polite"></div></details>';
  return cmd+metrics+hs+shortcuts+services+
    (PSEL!=='tout'&&PSEL!=='aero'?grid(L,pSelLab()):'')+
    '<div data-cp-live>'+cpPanel346()+'</div>'+zoneSolde355();
}
