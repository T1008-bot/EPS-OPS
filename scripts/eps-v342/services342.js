// Les deux formats partagent le classement, les sous-totaux et le périmètre.
function payrollLayout343(){
  const services=[
    ['nett','Nettoyage AINO','195B9D'],
    ['manut','Manutention AINO','9E4A12'],
    ['asecna','ASECNA','046578'],
    ['ville','Ville-NKC','44576D'],
    ['dir','Direction et administration','096558']
  ].map(([id,title,tint])=>({id,title,tint,buckets:new Map()}));
  const norm=v=>safeText(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const opsRank=role=>/^directeur/.test(role)?0:/^coordinateur/.test(role)?1:/^responsable/.test(role)?2:3;
  function classify(t,r){
    const role=norm(r.fonction),group=norm(r.groupe||t.label);
    if(t.block==='ops')return ['ops','Opérations',0,opsRank(role)];
    if(t.block==='nett'||t.block==='manut'){
      if(t.block==='nett'&&/chauffeur/.test(role+' '+group))return ['drivers','Chauffeurs',5,0];
      if(/^superviseur/.test(role)){
        const first=norm(r.nom).split(/\s+/)[0];
        const order=t.block==='nett'?(/^isma/.test(first)?0:/^al[iy]/.test(first)?1:2):0;
        return ['leads','Encadrement',1,order];
      }
      if(/^chef\b/.test(role)){
        const rank=/fret/.test(role+' '+group)?5:/rotat/.test(role+' '+group)?4:3;
        return ['leads','Encadrement',1,rank];
      }
      // Même régime que eqEtat. Le numéro de l’équipe sert uniquement au tri.
      if(/^(equipe|nettoyage|manutention) [1-3]$/.test(group))return ['agents24','Agents · 24 h',2,0];
      if(t.block==='nett'&&/^(equipe|nettoyage) 4$/.test(group))return ['agentsDay','Agents · 8 h – 16 h',3,0];
      return ['agentsOther','Agents',4,0];
    }
    const title=t.block==='asecna'?(safeText(r.groupe)||'ASECNA'):t.block==='dir'?'Administration':t.title;
    const level=t.block==='dir'?opsRank(role):/^superviseur/.test(role)?0:/^chef\b/.test(role)?1:2;
    return ['group:'+title,title,2,level];
  }
  for(const t of teams){
    const s=services.find(x=>x.id===(t.block==='ops'?'manut':t.block));
    if(!s)throw Error('Service de paie inconnu. Vérifiez les affectations.');
    for(const r of t.people){
      const [key,title,priority,rank]=classify(t,r);
      if(!s.buckets.has(key))s.buckets.set(key,{key,title,priority,entries:[],service:s});
      const team=t.block==='ville'?t.title:safeText(r.groupe)||t.title;
      s.buckets.get(key).entries.push({r,team,rank});
    }
  }
  const original=new Map(rows.map((r,i)=>[r,i]));
  const selected=services.filter(s=>s.buckets.size);
  for(const s of selected){
    s.blocks=Array.from(s.buckets.values()).sort((a,b)=>a.priority-b.priority||cmp(a.title,b.title));
    let i=9;
    for(const [k,b] of s.blocks.entries()){
      if(b.key.startsWith('agents')){
        // Appliquer l’ordre RH dans chaque équipe, puis réunir les listes sans intertitre.
        const byTeam=new Map();
        for(const e of b.entries){
          if(!byTeam.has(e.team))byTeam.set(e.team,[]);
          byTeam.get(e.team).push(e);
        }
        b.entries=Array.from(byTeam.keys()).sort(cmp).flatMap(team=>{
          const entries=byTeam.get(team).sort((a,z)=>original.get(a.r)-original.get(z.r));
          return helpers.staffOrder?helpers.staffOrder(entries):entries;
        });
      }else{
        b.entries.sort((a,z)=>a.rank-z.rank||cmp(a.team,z.team)||cmp(a.r.nom,z.r.nom)||cmp(a.r.cle,z.r.cle));
      }
      b.people=b.entries.map(v=>v.r);
      if(k)i++; // Une ligne vide entre deux groupes.
      b.banner=i++;
      b.first=i;
      i+=b.people.length;
      b.last=i-1;
      b.total=i;
      if(s.blocks.length>1)i++;
    }
    s.people=s.blocks.flatMap(b=>b.people);
    s.total=i;
  }
  const groups=selected.flatMap(s=>s.blocks),all=selected.flatMap(s=>s.people);
  if(all.length!==rows.length||new Set(all.map(v=>v.cle)).size!==rows.length)throw Error('Regroupement de paie incomplet.');
  return {selected,groups,all};
}
// Le serveur calcule le salaire déplacé entre les deux paies. Les montants
// ne passent jamais par les champs modifiables de l’import (prime, retenue, note).
function mouvement349(r){
  const v=r.conge349||{},plus=amt(v.ajout)||0,moins=amt(v.deduction)||0;
  const attente=amt(v.a_regulariser)||0,hausse=amt(v.hausse_exclue)||0,ecart=amt(v.ecart_base)||0;
  const lib=safeText(v.libelle).trim();
  const alerte=safeText(v.alerte).trim()||(attente?'Retenues à régulariser · '+attente+' MRU':'');
  const fallback=[plus&&('Congé brut +'+plus+' MRU'),moins&&('Congé déjà inclus −'+moins+' MRU'),
    hausse&&('Hausse exclue du congé · '+hausse+' MRU'),
    ecart&&('Écart de base · '+ecart+' MRU sans mouvement de fonds')].filter(Boolean).join(' · ');
  return {plus,moins,attente,hausse,ecart,alerte,mention:[lib||fallback,alerte].filter(Boolean).join('\n')};
}
function bilan349(a){
  let plus=0,moins=0,attente=0,hausse=0,ecart=0,alertes=0;
  for(const r of a){
    const m=mouvement349(r);
    plus+=m.plus;moins+=m.moins;attente+=m.attente;hausse+=m.hausse;ecart+=m.ecart;
    if(m.alerte)alertes++;
  }
  return {plus:round(plus),moins:round(moins),attente:round(attente),hausse:round(hausse),ecart:round(ecart),alertes};
}
// Les montants de retenue du détail restent ceux du pointage. La fraction
// à régulariser est isolée dans AB pour préserver le brut du congé.
function colonnesConges351(c){
  const cols=[[26,'Z','Congé brut','plus'],[27,'AA','Déjà inclus¹','moins']];
  if(c.attente)cols.push([28,'AB','À régulariser','attente']);
  if(c.hausse)cols.push([29,'AC','Hausse exclue','hausse']);
  if(c.ecart)cols.push([30,'AD','Écart de base','ecart']);
  return cols;
}
function legende349(key){
  if(key==='attente')return 'Retenues à régulariser · montants théoriques non déduits du net';
  if(key==='hausse')return 'Hausses exclues du salaire de congé';
  if(key==='ecart')return 'Écarts de base · aucun montant à verser ni à récupérer';
  if(key==='plus')return (annual?'Congés':'Congés du mois suivant')+' · brut du mois précédent, hors hausse, retenues, primes et renforts';
  return annual?'Salaires de congé déjà inclus dans une paie précédente':'Congés du mois en cours · part déjà incluse dans la paie précédente';
}
function alerte349(n){
  return 'Congés à vérifier · '+n+(n===1?' ligne signalée':' lignes signalées')+' dans le détail des services.';
}
// cpAlerts349 associe les contrôles au tableau original, avant le tri par service.
function alertesHorsPaie349(){
  const liste=typeof cpAlerts349==='function'?cpAlerts349(rows):[];
  return liste.map(x=>safeText(x).replace(/\s+/g,' ').trim()).filter(Boolean);
}
// Une alimentation finance la paie. Elle ne change ni les nets ni les dépenses.
// La même liste et les mêmes centimes alimentent le classeur et le PDF.
function caisseExport350(){
  if(annual||params.caisse==null)return null;
  if(!Array.isArray(params.caisse))throw Error('Liste des encaissements indisponible.');
  const labels=new Map([['cheque','Chèque'],['virement','Virement'],['cash','Cash'],['autre','Autre']]);
  let cents=0;
  const entries=params.caisse.map(r=>{
    const day=String(r.date||''),when=new Date(day+'T00:00:00Z');
    const par=safeText(r.par).trim(),mode=labels.get(r.mode),other=safeText(r.precision_mode).trim();
    const amount=parseMoney342(r.montant);
    if(!Number.isFinite(+when)||when.toISOString().slice(0,10)!==day||!par||!mode||r.mode==='autre'&&!other||!(amount>0))
      throw Error('Encaissement incomplet. Vérifiez les données de caisse.');
    cents+=Math.round(amount*100);
    if(!Number.isSafeInteger(cents))throw Error('Le total des encaissements est trop élevé.');
    return {day,when,par,mode:r.mode==='autre'?mode+' · '+other:mode,amount};
  });
  return {title:'Alimentation de caisse',entries,total:cents/100};
}
function feuilleCaisse350(wb,caisse){
  const {title,entries,total}=caisse;
  const sh=wb.addWorksheet(title,{properties:{tabColor:color(TEAL)},
    views:[{state:'frozen',ySplit:4,showGridLines:false,zoomScale:85,topLeftCell:'A5',activeCell:'A5'}],
    pageSetup:{paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0,horizontalCentered:true,
      margins:{left:.22,right:.22,top:.28,bottom:.42,header:.1,footer:.19}},
    headerFooter:{oddFooter:'&L&8EPS OPERATIONS   /   CONFIDENTIEL&R&8Page &P / &N'}});
  [9,20,54,49,25].forEach((w,i)=>sh.getColumn(i+1).width=w);
  band(sh,1,1,3,'EPS OPERATIONS      /      COMPTABILITÉ',NAVY,'A8D5FF');
  band(sh,1,4,5,'CONFIDENTIEL     •     MRU',NAVY,'CDE0F3',10,true,'right');
  band(sh,2,1,3,title,NAVY,WHITE,18);
  band(sh,2,4,5,tag,NAVY,WHITE,15,true,'right');
  band(sh,3,1,5,'Compte paie     /     Les encaissements sont indépendants des dépenses et des salaires. Saisie dans EPS.',TEAL,WHITE,11);
  ['N°','Date','Par','Mode','Montant (MRU)'].forEach((v,i)=>band(sh,4,i+1,i+1,v,'DCE8F3',NAVY,11,true,'center'));
  [20,32,22,25].forEach((h,i)=>sh.getRow(i+1).height=h);
  const lines=(v,n)=>v.split(/\r?\n/).reduce((s,t)=>s+Math.max(1,Math.ceil(t.length/n)),0);
  entries.forEach((r,i)=>{
    body(sh,i+5,[i+1,r.when,r.par,r.mode,r.amount],{green:5,money:[5],center:[2],wrap:[3,4],
      h:Math.min(408,Math.max(25,6+16*Math.max(lines(r.par,42),lines(r.mode,38))))});
    sh.getCell(i+5,2).numFmt='dd/mm/yyyy';
    sh.getCell(i+5,3).numFmt=sh.getCell(i+5,4).numFmt='@';
  });
  if(!entries.length){
    band(sh,5,1,5,'Aucun encaissement enregistré pour ce mois de paie.',PALE,GRAY,11,false);
    sh.getRow(5).height=25;
  }
  const i=5+Math.max(1,entries.length);
  band(sh,i,1,4,'TOTAL DES ENCAISSEMENTS',NAVY,WHITE,12);
  band(sh,i,5,5,fx(`ROUND(SUM(E5:E${i-1}),2)`,total),TEAL,WHITE,12,true,'right').numFmt='#,##0.00';
  sh.getRow(i).height=30;
  sh.pageSetup.printArea=`A1:E${i}`;
  sh.pageSetup.printTitlesRow='1:4';
  return "'"+title+"'!E"+i;
}
function services342(wb,layout,extra){
  const {selected,groups,all}=layout;
  const money=[4,5,6,8,9,10,11];
  const conges=bilan349(all),hasLeave=!!(conges.plus||conges.moins||conges.attente||conges.hausse||conges.ecart||conges.alertes);
  const leaveColumns=colonnesConges351(conges);
  const lastLeave=leaveColumns.at(-1)[0];
  const totalServices=c=>"SUM("+selected.map(s=>"'"+s.title.replace(/'/g,"''")+"'!"+c+s.total).join(',')+")";
  const deductionGroup=conges.attente?'RETENUES THÉORIQUES':'RETENUES';
  const fields=['salaire_base','montant_renforts','prime','jours_retenus','retenue_absences','retenue','autres_retenues','net'];
  const days=['jours_prevus','presents','nj','j','conges','map','shifts_renfort'];
  const missing=a=>a.filter(x=>annual?!+x.salaire_base:x.salaire_base==null).length;
  const deductions=a=>round(sum(a,'retenue_absences')+sum(a,'retenue')+sum(a,'autres_retenues')-bilan349(a).attente);
  const totalsStats=(a,i,caption,val,linkCount)=>[
    ['EFFECTIF',linkCount],[caption,val],
    ['RETENUES APPLIQUÉES',fx(`ROUND(SUM(H${i}:J${i})${conges.attente?'-'+(a===all?totalServices('AB'):'AB'+i):''},2)`,deductions(a)),mr],
    ['NET ESTIMÉ',fx('K'+i,sum(a,'net')),mr]
  ];
  const summaryLast=9+groups.length;
  const overview=header(wb,'Synthèse','TOTAL',[23,35,12,17,14,14,12,15,14,14,17,14],'Synthèse de la paie',scope,BLUE,
    ['Service','Groupe ou site','Effectif','Base','Renforts','Primes','Jours retenus','Absences et MAP','Prêts','Autres retenues','Net estimé',annual?'Bases cumulées nulles':'Bases absentes'],
    groups.length,totalsStats(all,summaryLast,'SERVICES',selected.length,fx('C'+summaryLast,all.length)),
    [[1,3,'PÉRIMÈTRE',NAVY],[4,6,'RÉMUNÉRATION'],[7,10,deductionGroup,'87502D'],[11,12,'SYNTHÈSE',TEAL]]);
  function addAttendance(sh,s){
    const names=['Équipe ou site','Embauche','Statut','Prévus','Présents','Abs. NJ','Abs. just.','Congés','MAP','Renforts',annual?'Mois':'Taux par jour'];
    const widths=[25,15,23,11,11,11,11,11,10,12,14];
    names.forEach((v,k)=>{
      const detail=sh.getColumn(k+14);
      detail.width=widths[k];
      band(sh,8,k+14,k+14,v,'DCE8F3',NAVY,10,true,'center',true);
    });
    band(sh,1,14,24,'EPS OPERATIONS      /      RESSOURCES HUMAINES',NAVY,'A8D5FF');
    band(sh,2,14,24,'Présences et absences',NAVY,WHITE,18);
    band(sh,3,14,24,s.title+'    /    '+dates,s.tint,WHITE,11);
    for(const [l,h,caption,field,c] of [[14,16,'JOURS PRÉVUS','jours_prevus','Q'],[17,19,'PRÉSENCES','presents','R'],[20,22,'ABSENCES NON JUSTIFIÉES','nj','S'],[23,24,'MISES À PIED','map','V']]){
      band(sh,4,l,h,caption,PALE,GRAY,9,true,'center');
      band(sh,5,l,h,fx(c+s.total,sum(s.people,field)),PALE,NAVY,16,true,'center').numFmt=count;
    }
    band(sh,7,14,16,'AFFECTATION',NAVY,WHITE,10,true,'center');
    band(sh,7,17,18,'PLANNING',s.tint,WHITE,10,true,'center');
    band(sh,7,19,22,'ABSENCES','87502D',WHITE,10,true,'center');
    band(sh,7,23,24,'DÉCOMPTE',TEAL,WHITE,10,true,'center');
    if(hasLeave){
      // Les ajustements de base conservent leur colonne même si un autre ajustement est absent.
      for(let n=28;n<lastLeave;n++)if(!leaveColumns.some(([colonne])=>colonne===n))sh.getColumn(n).hidden=true;
      band(sh,7,26,lastLeave,'SALAIRES DE CONGÉ',TEAL,WHITE,10,true,'center');
      for(const [n,,caption] of leaveColumns){
        sh.getColumn(n).width=18;
        band(sh,8,n,n,caption,'DCE8F3',NAVY,10,true,'center',true);
      }
      band(sh,2,26,lastLeave,'Congés',NAVY,WHITE,15);
      band(sh,3,26,lastLeave,'¹ Sur la paie précédente',s.tint,WHITE,10);
    }
  }
  function person(sh,d,entry,b){
    const {r,team}=entry,net=amt(r.net),base=amt(r.salaire_base);
    const leave=mouvement349(r);
    const leaveValues=[];
    if(hasLeave)for(const [n,,,key] of leaveColumns)leaveValues[n-26]=leave[key];
    const job=[safeText(r.fonction)||(b.key==='drivers'?'Chauffeur':''),leave.mention].filter(Boolean).join('\n');
    const status=(r.actif===false?'Parti · ':'')+(statusOf(r.statut)||'');
    const obs=safeText(r.observation),tel=phone(r);
    const calc=round(base+(+r.montant_renforts||0)+(+r.prime||0)-(+r.retenue_absences||0)-(+r.retenue||0)-(+r.autres_retenues||0)+leave.plus-leave.moins+leave.attente-leave.hausse+leave.ecart);
    const movement=hasLeave?`+Z${d}-AA${d}`+(conges.attente?'+AB'+d:'')+(conges.hausse?'-AC'+d:'')+(conges.ecart?'+AD'+d:''):'';
    const shown=net===calc?fx(`ROUND(SUM(D${d}:F${d})-SUM(H${d}:J${d})${movement},2)`,net):net;
    const lines=Math.max(1,tel.split('\n').reduce((n,line)=>n+Math.max(1,Math.ceil(line.length/17)),0),job.split('\n').reduce((n,line)=>n+Math.max(1,Math.ceil(line.length/18)),0),Math.ceil(team.length/21),Math.ceil(status.length/19),obs.split('\n').reduce((n,line)=>n+Math.max(1,Math.ceil(line.length/23)),0));
    body(sh,d,[String(r.matricule??''),r.nom,job,base,amt(r.montant_renforts),amt(r.prime),amt(r.jours_retenus),
      amt(r.retenue_absences),amt(r.retenue),amt(r.autres_retenues),shown,obs,tel,
      team,date(r.date_embauche),status,...days.map(k=>amt(r[k])),annual?amt(r.mois):amt(r.tarif_retenue),String(r.cle),...leaveValues],{
      money:[...money,...(annual?[]:[24]),...(hasLeave?leaveColumns.map(([n])=>n):[])],days:[7,17,18,19,20,21,22,23,...(annual?[24]:[])],
      green:11,center:[15],edits:[4,6,9,10,12],warn:[...(base==null?[4]:[]),...(leave.alerte?[3]:[]),...(leave.attente?[28]:[]),...(r.nj>0?[19]:[])],
      wrap:[3,12,13,14,16],h:Math.min(408,Math.max(22,lines*16+5))
    });
    sh.getCell(d,13).numFmt='@';
    if(leave.mention){
      if(!leave.alerte)paint(sh.getCell(d,3),MINT,TEAL,false,10,'left',true);
      sh.getCell(d,11).numFmt='#,##0.00;[Red](#,##0.00);0.00';
    }
  }
  function totalLine(sh,s,block){
    const source=block||s,idx=source.total,rowsHere=source.people;
    const label=block?'Sous-total  ·  '+block.title:'TOTAL  ·  '+s.title;
    const bg=block?'DCE8F3':NAVY,fg=block?NAVY:WHITE;
    const make=(c,value)=>{
      const formula=block||s.blocks.length===1?
        `${c}${source.first??s.blocks[0].first}:${c}${source.last??s.blocks[0].last}`:
        s.blocks.map(b=>c+b.total).join(',');
      return fx(`ROUND(SUM(${formula}),2)`,value);
    };
    sh.getRow(idx).height=block?25:30;
    band(sh,idx,1,3,label,bg,fg,block?10:11);
    fields.forEach((field,j)=>{
      const n=j+4;
      band(sh,idx,n,n,make(col(n),sum(rowsHere,field)),n===11?(block?MINT:TEAL):bg,n===11&&block?TEAL:fg,11,true,'right').numFmt=n===7?count:mr;
    });
    const effect=block||s.blocks.length===1?
      `COUNTA(Y${source.first??s.blocks[0].first}:Y${source.last??s.blocks[0].last})`:
      `SUM(${s.blocks.map(b=>'L'+b.total).join(',')})`;
    band(sh,idx,12,12,fx(effect,rowsHere.length),bg,fg,10,true,'center').numFmt='0" pers."';
    band(sh,idx,13,13,null,bg,fg);
    band(sh,idx,14,16,label,bg,fg,block?10:11);
    days.forEach((field,j)=>{
      const n=j+17;
      band(sh,idx,n,n,make(col(n),sum(rowsHere,field)),bg,fg,11,true,'right').numFmt=count;
    });
    band(sh,idx,24,24,null,bg,fg);
    if(hasLeave){
      const movement=bilan349(rowsHere);
      for(const [n,c,,key] of leaveColumns)
        band(sh,idx,n,n,make(c,movement[key]),bg,fg,11,true,'right').numFmt=mr;
    }
  }
  for(const s of selected){
    const a=s.people,i=s.total;
    const cols=['Matricule','Nom et prénom',hasLeave?'Fonction et congé':'Fonction',annual?'Base cumulée':'Salaire de base','Renforts','Prime','Jours retenus','Absences et MAP','Retenue prêts','Autres retenues','Net estimé','Observation','Téléphone'];
    const sh=header(wb,s.title,'PAIE',[14,34,25,16,14,13,13,15,14,14,17,29,21],s.title,'Paie    /    '+scope+'     ·     Présences et absences à droite du téléphone',s.tint,cols,i-9,
      totalsStats(a,i,annual?'BASES CUMULÉES':'SALAIRES DE BASE',fx('D'+i,sum(a,'salaire_base')),fx('L'+i,a.length)),
      [[1,3,'PERSONNEL',NAVY],[4,6,'RÉMUNÉRATION'],[7,10,deductionGroup,'87502D'],[11,13,'NET, OBSERVATIONS ET CONTACT',TEAL]],25);
    sh.getCell('D5').numFmt=mr;
    // Les colonnes RH restent visibles à droite, en dehors de la page imprimée.
    // Ne pas regrouper les colonnes. Certains lecteurs replient toute la feuille.
    addAttendance(sh,s);
    for(const b of s.blocks){
      if(b.banner){
        if(b.banner!==9)sh.getRow(b.banner-1).height=11;
        sh.getRow(b.banner).height=24;
        band(sh,b.banner,1,13,b.title,s.tint,WHITE,11);
        band(sh,b.banner,14,24,b.title,s.tint,WHITE,11);
      }
      b.entries.forEach((e,k)=>person(sh,b.first+k,e,b));
      if(s.blocks.length>1)totalLine(sh,s,b);
    }
    totalLine(sh,s,null);
    const gaps=missing(a);
    note(sh,i+1,13,annual?'Cumul annuel en lecture seule. Chaque personne figure dans son dernier groupe connu.':
      gaps?`${gaps} salaire${gaps>1?'s':''} de base à renseigner. Les cellules correspondantes sont en orange.`:
      'Les cellules en bleu clair sont modifiables. EPS recalcule les retenues d’absence après réimportation.',
      'MAP = mise à pied. Les colonnes N à X présentent les équipes, les présences et les absences.',!annual&&gaps);
  }
  for(const [k,b] of groups.entries()){
    const s=b.service,ref="'"+s.title.replace(/'/g,"''")+"'!",gaps=missing(b.people);
    const stats=fields.map((key,i)=>fx(ref+col(i+4)+b.total,sum(b.people,key)));
    const blank=fx(annual?`COUNTIF(${ref}D${b.first}:D${b.last},0)`:`COUNTBLANK(${ref}D${b.first}:D${b.last})`,gaps);
    body(overview,9+k,[s.title,b.title,fx(ref+'L'+b.total,b.people.length),...stats,blank],
      {wrap:[1,2],green:11,warn:gaps?[12]:[],days:[3,7,12],money,h:Math.max(25,Math.ceil(b.title.length/27)*16+5,Math.ceil(s.title.length/18)*15+4)});
    const label=overview.getCell(9+k,1);
    label.font={...label.font,bold:true,color:color(s.tint)};
  }
  const n=summaryLast,vals={};
  [all.length,...fields.map(k=>sum(all,k)),missing(all)].forEach((val,k)=>{
    const c=col(k+3);vals[k+3]=fx(`ROUND(SUM(${c}9:${c}${n-1}),2)`,val);
  });
  totals(overview,n,'TOTAL DE LA PAIE',2,12,vals,money,11);
  note(overview,n+1,12,annual?'Bases cumulées nulles = total de zéro sur la période. Le cumul annuel est en lecture seule.':
    missing(all)?`${missing(all)} salaire${missing(all)>1?'s':''} de base à renseigner. Le net estimé reprend les montants disponibles dans EPS.`:'Tous les salaires de base sont renseignés.',
    'Une feuille par service. Les agents se suivent dans l’ordre des équipes, par régime horaire.',!annual&&missing(all));
  let at=n+3;
  if(hasLeave){
    band(overview,at,1,12,'SALAIRES DE CONGÉ INCLUS DANS LE NET ESTIMÉ',TEAL,WHITE,10);
    overview.getRow(at++).height=21;
    for(const [,c,,key] of leaveColumns){
      const pending=key==='attente';
      band(overview,at,1,10,legende349(key),pending?PEACH:PALE,pending?AMBER:NAVY,10,true);
      band(overview,at,11,12,fx('ROUND('+totalServices(c)+',2)',conges[key]),pending?PEACH:MINT,pending?AMBER:TEAL,11,true,'right').numFmt=mr;
      overview.getRow(at++).height=22;
    }
    if(conges.alertes){
      band(overview,at,1,12,alerte349(conges.alertes),PEACH,AMBER,10);
      overview.getRow(at++).height=22;
    }
    overview.pageSetup.printArea=`A1:L${at-1}`;
  }
  const orphelines=alertesHorsPaie349();
  if(orphelines.length){
    band(overview,at,1,12,'CONGÉS À VÉRIFIER EN DEHORS DES LIGNES DE PAIE',AMBER,WHITE,10);
    overview.getRow(at++).height=21;
    for(const message of orphelines){
      band(overview,at,1,12,message,PEACH,AMBER,10,false,'left',true);
      overview.getRow(at++).height=Math.min(408,6+16*Math.ceil(message.length/126));
    }
    overview.pageSetup.printArea=`A1:L${at-1}`;
    if(at>38)overview.pageSetup.fitToHeight=0;
  }
  const details=extra?expensesSheet342(wb,extra):null;
  const caisse=caisseExport350();
  if(caisse){
    const ref=feuilleCaisse350(wb,caisse);
    overview.getRow(at++).height=9;
    band(overview,at,1,10,caisse.title+' · Total des encaissements du compte paie',MINT,TEAL,11);
    band(overview,at,11,12,fx(ref,caisse.total),TEAL,WHITE,12,true,'right').numFmt='#,##0.00';
    overview.getRow(at++).height=26;
    overview.pageSetup.printArea=`A1:L${at-1}`;
  }
  if(details){
    overview.getRow(at++).height=9;
    band(overview,at,1,12,'DÉPENSES ET PRÉVISIONS HORS PAIE',NAVY,WHITE,10);
    overview.getRow(at++).height=21;
    const line=(label,ref,value,highlight)=>{
      const bg=highlight?MINT:PALE,fg=highlight?TEAL:NAVY,editable=highlight&&!ref&&!annual;
      band(overview,at,1,10,label,bg,fg,11,true);
      const amount=ref?fx(String(ref).replace(/^=/,''),value==null?0:amt(value)):amt(value);
      band(overview,at,11,12,amount,editable?'E6F2FF':bg,editable?BLUE:fg,12,true,'right').numFmt=mr;
      if(editable)overview.getCell(at,13).value='PROVISION342';
      overview.getRow(at++).height=26;
    };
    line('Dépenses particulières',details.totalRef,details.total,false);
    line(details.label||'Prévision des heures supplémentaires de manutention',details.provisionRef,details.provision,true);
    overview.pageSetup.printArea=`A1:L${at-1}`;
  }
}
