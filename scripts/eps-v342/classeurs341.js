function createPaie341(ExcelJS,rows,params,helpers){
  const {annual,period,scope}=params, {groupOf,sectionOf,sectionList,siteOf,statusOf}=helpers;
  const safeText=v=>String(v??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
  const cmp=(a,b)=>String(a||'').localeCompare(String(b||''),'fr',{numeric:true,sensitivity:'base'});
  const round=n=>Math.round((n+Number.EPSILON)*100)/100;
  const amt=v=>{if(v==null||v==='')return null;if(!Number.isFinite(+v))throw Error('Montant non numérique dans la paie.');return +v};
  const sum=(a,k)=>round(a.reduce((s,x)=>s+(amt(x[k])||0),0));
  const date=d=>String(d||'').slice(0,10).split('-').reverse().join('/');
  if(!rows.length)throw Error('Aucune ligne à exporter.');
  const start=rows[0].periode_debut,end=rows[0].periode_fin;
  const keys=new Set();
  for(const x of rows){
    const k=String(x.cle??'').trim();
    if(!k||keys.has(k))throw Error('Clé de paie absente ou dupliquée. Rechargez la paie.');
    if(!start||!end||x.periode_debut!==start||x.periode_fin!==end)throw Error('Périodes incohérentes. Rechargez la paie.');
    keys.add(k);
  }
  const dates=`Du ${date(start)} au ${date(end)}`;
  const tag=(annual?'Année '+period.a:params.month+' '+period.a);
  const prefix=(annual?'Année_'+period.a:`${period.a}-${String(period.m).padStart(2,'0')}`);
  const palette=['195B9D','9E4A12','046578','554892','096558','44576D'];
  const groups=new Map();
  for(const x of rows){
    const block=sectionOf(x), label=safeText(groupOf(x)||siteOf(x.site)||'Sans équipe').trim()||'Sans équipe';
    const ix=sectionList.findIndex(b=>b[0]===block), area=safeText(sectionList[ix]?.[1]||block).replace(/^\S+\s+(?=\S)/u,'');
    const token=JSON.stringify([block,label]);
    if(!groups.has(token))groups.set(token,{block,ix,area,label,color:palette[ix]||palette[0],people:[]});
    groups.get(token).people.push(x);
  }
  const teams=Array.from(groups.values()).sort((a,b)=>a.ix-b.ix||Number(/^Superviseurs/.test(b.label))-Number(/^Superviseurs/.test(a.label))||cmp(a.label,b.label));
  const used=new Set(['synthèse','présences','paie','history']);
  const cut=(s,n)=>s.slice(0,n).replace(/[\ud800-\udbff]$/,'').trim().replace(/'+$/,'');
  const clean=s=>safeText(s).normalize('NFC').replace(/[\\/:*?"<>|\[\]]/g,' ').replace(/\s+/g,' ').trim().replace(/^'+|[. ']+$/g,'')||'Équipe';
  for(const [i,t] of teams.entries()){
    t.people.sort((a,b)=>Number(/^chef/i.test(b.fonction||''))-Number(/^chef/i.test(a.fonction||''))||cmp(a.nom,b.nom)||cmp(a.cle,b.cle));
    const nice=t.block==='nett'&&/^Équipe\s+\d/i.test(t.label)?t.label.replace(/^Équipe/i,'Nettoyage'):t.label;
    const title=clean(nice);
    t.title=nice;
    t.file=`${String(i+1).padStart(2,'0')} - ${cut(title,56)} - ${prefix}.xlsx`;
    const sh=title.length>31?title.replace(/^([A-Z]{2,10})\s+[–—-]\s+.*$/,'$1').replace(/^(.*)\s+\(([A-Z]{2,10})\)$/,'$2'):title;
    let name=cut(sh,31),n=1;
    while(used.has(name.toLowerCase())){const suffix=' '+(++n);name=cut(sh,31-suffix.length)+suffix}
    used.add(name.toLowerCase());t.sheet=name;
  }
  const col=n=>String.fromCharCode(64+n);
  const NAVY='132E4B',WHITE='FFFFFF',GRAY='485F76',INK='19334B',PALE='EDF3F9',BLUE='0F5798',MINT='DDF3EC',TEAL='006453',AMBER='874408',PEACH='FFF0D6';
  const mr='#,##0.00;[Red](#,##0.00);"-"', count='#,##0;[Red](#,##0);"-"';
  const color=s=>({argb:'FF'+s}),solid=s=>({type:'pattern',pattern:'solid',fgColor:color(s)});
  function paint(cell,bg,ink,bold=false,sz=11,align='left',wrap=false){
    cell.fill=solid(bg);
    cell.font={name:'Calibri',size:sz,bold,color:color(ink)};
    cell.alignment={vertical:'middle',horizontal:align,wrapText:wrap,indent:align==='center'?0:1,shrinkToFit:!wrap};
  }
  const fx=(formula,result)=>({formula,result});
  const sumFx=(a,k,c,offset=9)=>fx(`ROUND(SUM(${c}${offset}:${c}${offset+a.length-1}),2)`,sum(a,k));
  function band(s,r,l,h,text,bg,ink=WHITE,size=10,bold=true,align='left',wrap=false){
    if(l<h)s.mergeCells(r,l,r,h);
    const v=s.getCell(r,l);v.value=text;paint(v,bg,ink,bold,size,align,wrap);return v
  }
  function header(wb,name,kind,widths,title,caption,tint,items,lines,stats,groups,filterEnd=widths.length){
    const n=widths.length,last=col(n),endrow=lines+9;
    const sh=wb.addWorksheet(name,{properties:{tabColor:color(tint),defaultRowHeight:22},
      views:[{state:'frozen',xSplit:2,ySplit:8,showGridLines:false,zoomScale:85,topLeftCell:'C9',activeCell:'C9'}],
      pageSetup:{paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:lines<=38?1:0,
        horizontalCentered:true,margins:{left:.22,right:.22,top:.28,bottom:.42,header:.1,footer:.19}},
      headerFooter:{oddFooter:'&L&8EPS OPERATIONS   /   CONFIDENTIEL&C&8'+dates+'&R&8Page &P / &N'}});
    widths.forEach((w,i)=>sh.getColumn(i+1).width=w);
    sh.pageSetup.printArea=`A1:${last}${endrow+2}`;
    sh.pageSetup.printTitlesRow='1:8';
    const meta=sh.getColumn(n+1);meta.hidden=true;meta.width=14;
    sh.getCell(1,n+1).value=`EPS341|${kind}|${annual?'A':'M'}|${start}|${end}`;
    sh.getCell(8,n+1).value='Clé';
    const split=n-4;
    band(sh,1,1,split,'EPS OPERATIONS      /      RESSOURCES HUMAINES',NAVY,'A8D5FF',10);
    band(sh,1,split+1,n,'CONFIDENTIEL     •     MRU',NAVY,'CDE0F3',10,true,'right');
    band(sh,2,1,split,title,NAVY,WHITE,18,true,'left',title.length>51);
    band(sh,2,split+1,n,tag,NAVY,WHITE,15,true,'right');
    band(sh,3,1,split,caption,tint,WHITE,11);
    band(sh,3,split+1,n,dates,tint,WHITE,11,true,'right');
    const blocks=n===12?[1,4,7,10,13]:[1,4,7,11,n+1];
    stats.forEach(([lab,val,fmt],i)=>{
      const l=blocks[i],h=blocks[i+1]-1;
      band(sh,4,l,h,lab,i===3?MINT:PALE,i===3?TEAL:GRAY,9,true,'center');
      const c=band(sh,5,l,h,val,i===3?MINT:PALE,i===3?TEAL:NAVY,16,true,'center');c.numFmt=fmt||count;
    });
    for(const [lo,hi,label,bg] of groups)band(sh,7,lo,hi,label,bg||tint,WHITE,9.5,true,'center');
    items.forEach((x,i)=>{const c=sh.getCell(8,i+1);c.value=x;paint(c,'DCE8F3',NAVY,true,10,'center',true)});
    [21,title.length>51?50:32,22,19,25,6,19,34].forEach((v,i)=>sh.getRow(i+1).height=v);
    sh.autoFilter=`A8:${col(filterEnd)}${endrow-1}`;
    return sh
  }
  function body(s,i,v,opt={}){
    const row=s.getRow(i);row.height=opt.h||23;
    v.forEach((a,k)=>{
      const j=k+1,c=row.getCell(j),isNet=opt.green===j,edit=!annual&&opt.edits?.includes(j);
      const bg=i%2?'FFFFFF':'F4F7FA',flag=opt.warn?.includes(j);
      const tint=flag?PEACH:isNet?(i%2?'E4F6F0':'D9F0E8'):edit?(i%2?'EFF7FF':'E6F2FF'):bg;
      const format=opt.money?.includes(j)?mr:opt.days?.includes(j)?count:null;
      c.value=typeof a==='string'?safeText(a):a;
      paint(c,tint,flag?AMBER:isNet?TEAL:edit?BLUE:INK,j===2||flag||isNet,11,
        j===1||opt.center?.includes(j)?'center':format?'right':'left',!!opt.wrap?.includes(j));
      if(format)c.numFmt=format;
      c.border={bottom:{style:'hair',color:color('CEDBE8')}};
    });
    if(opt.key)row.getCell(v.length+1).value=String(opt.key);
  }
  function totals(sh,idx,label,left,n,values,money,highlight){
    sh.getRow(idx).height=28;
    band(sh,idx,1,left,label,NAVY,WHITE,11);
    for(let i=left+1;i<=n;i++){
      const v=band(sh,idx,i,i,values[i]??null,i===highlight?TEAL:NAVY,WHITE,11,true,'right');
      v.numFmt=money.includes(i)?mr:count;
    }
  }
  function note(sh,r,n,a,b,warning){
    for(const [j,t] of [a,b].entries()){
      const warn=j===0&&warning;
      band(sh,r+j,1,n,t,warn?PEACH:PALE,warn?AMBER:GRAY,10,warn,'left',true);
      sh.getRow(r+j).height=21;
    }
  }
  function payment(wb,t,name){
    const a=t.people,i=9+a.length,missing=a.filter(r=>r.salaire_base==null).length;
    const money=[4,5,6,8,9,10,11];
    const cols=['Matricule','Nom et prénom','Fonction',annual?'Base cumulée':'Salaire de base','Renforts','Prime','Jours retenus','Absences et MAP','Retenue prêts','Autres retenues','Net estimé','Observation'];
    const sums={};
    for(const [j,k] of ['salaire_base','montant_renforts','prime','jours_retenus','retenue_absences','retenue','autres_retenues','net'].entries())sums[j+4]=sumFx(a,k,col(j+4));
    const sh=header(wb,name,'PAIE',[14,34,25,16,14,13,13,15,14,14,17,30],t.title,'Paie    /    '+t.area,t.color,cols,a.length,
      [['EFFECTIF',a.length],[annual?'BASES CUMULÉES':'SALAIRES DE BASE',fx('D'+i,sum(a,'salaire_base')),mr],['TOTAL RETENUES',fx('ROUND(SUM(H'+i+':J'+i+'),2)',round(sum(a,'retenue_absences')+sum(a,'retenue')+sum(a,'autres_retenues'))),mr],['NET ESTIMÉ',fx('K'+i,sum(a,'net')),mr]],
      [[1,3,'PERSONNEL',NAVY],[4,6,'RÉMUNÉRATION'],[7,10,'RETENUES','87502D'],[11,12,'NET ET OBSERVATIONS',TEAL]],13);
    a.forEach((r,o)=>{
      const d=o+9,net=amt(r.net),base=amt(r.salaire_base),valid=base!=null;
      const calc=round(base+(+r.montant_renforts||0)+(+r.prime||0)-(+r.retenue_absences||0)-(+r.retenue||0)-(+r.autres_retenues||0));
      const shown=net===calc?fx('ROUND(SUM(D'+d+':F'+d+')-SUM(H'+d+':J'+d+'),2)',net):net;
      const obs=safeText(r.observation),job=safeText(r.fonction);
      const lines=Math.max(1,Math.ceil(job.length/19),obs.split('\n').reduce((s,line)=>s+Math.max(1,Math.ceil(line.length/23)),0));
      body(sh,d,[String(r.matricule??''),r.nom,job,base,amt(r.montant_renforts),amt(r.prime),amt(r.jours_retenus),amt(r.retenue_absences),amt(r.retenue),amt(r.autres_retenues),shown,obs],
        {money,days:[7],green:11,edits:[4,6,9,10,12],warn:valid?[]:[4],wrap:[3,12],h:Math.min(408,Math.max(22,lines*16+5)),key:r.cle});
    });
    totals(sh,i,'TOTAL     /     '+a.length+' personne'+(a.length===1?'':'s'),3,12,sums,money,11);
    note(sh,i+1,12,missing?`${missing} salaire${missing>1?'s':''} de base à renseigner. Les cellules concernées sont en orange. Les totaux reprennent les montants disponibles dans EPS.`:
      (annual?'Cumul annuel en lecture seule. Le groupe est celui de la dernière période disponible.':'Les cellules en bleu clair sont modifiables. Après réimportation, EPS recalcule les retenues pour absences et mises à pied.'),
      'MAP = mise à pied. Le détail des jours retenus figure dans l’onglet Présences. Les montants sont en ouguiyas (MRU).',missing);
    return sh;
  }
  function attendance(wb,list){
    const a=list.flatMap(t=>t.people),i=9+a.length;
    const cols=['Matricule','Nom et prénom','Équipe ou site','Embauche','Statut','Prévus','Présents','Abs. NJ','Abs. just.','Congés','MAP','Renforts','Retenus',annual?'Mois':'Taux par jour'];
    const fields=['jours_prevus','presents','nj','j','conges','map','shifts_renfort','jours_retenus'];
    const sums=Object.fromEntries(fields.map((k,j)=>[6+j,sumFx(a,k,col(j+6))]));
    const sh=header(wb,'Présences','JOURS',[14,34,25,15,23,11,11,11,11,11,10,12,11,14],list.length===1?list[0].title:'Présences par équipe','Assiduité    /    '+(list.length===1?list[0].area:scope),'365979',cols,a.length,
       [['EFFECTIF',a.length],['ABSENCES NON JUSTIFIÉES',fx('H'+i,sum(a,'nj'))],['MISES À PIED',fx('K'+i,sum(a,'map'))],['JOURS RETENUS',fx('M'+i,sum(a,'jours_retenus'))]],
       [[1,5,'PERSONNEL',NAVY],[6,7,'PLANNING'],[8,11,'ABSENCES','87502D'],[12,14,'DÉCOMPTE',TEAL]]);
    let d=9;
    for(const t of list)for(const r of t.people){
      const status=(r.actif===false?'Parti · ':'')+(statusOf(r.statut)||'');
      body(sh,d++,[String(r.matricule??''),r.nom,t.title,date(r.date_embauche),status,...fields.map(k=>amt(r[k])),annual?amt(r.mois):amt(r.tarif_retenue)],
       {wrap:[3,5],center:[4],green:13,days:annual?[6,7,8,9,10,11,12,13,14]:[6,7,8,9,10,11,12,13],money:annual?[]:[14],warn:r.nj>0?[8]:[],h:Math.max(22,Math.ceil(t.title.length/21)*15+5,Math.ceil(status.length/19)*15+5)});
    }
    totals(sh,i,'TOTAL DES JOURNÉES',5,14,sums,[],13);
    note(sh,i+1,14,'NJ = absence non justifiée. Abs. just. = absence justifiée. MAP = mise à pied. Les jours retenus sont ceux calculés par EPS pour la période.',annual?'La colonne Mois indique le nombre de périodes de paie comptabilisées par personne.':'Le taux journalier est indicatif. Le montant déduit pour la période figure dans l’onglet de paie.');
  }
  function summary(wb,linked){
    const n=teams.length,i=9+n,a=teams.flatMap(t=>t.people),absent=x=>annual?!+x.salaire_base:x.salaire_base==null,missing=a.filter(absent).length;
    const cols=['Service','Équipe ou site','Effectif','Base','Renforts','Primes','Jours retenus','Absences et MAP','Prêts','Autres retenues','Net estimé',annual?'Bases cumulées nulles':'Bases absentes'];
    const money=[4,5,6,8,9,10,11],sh=header(wb,'Synthèse','TOTAL',[24,39,12,17,14,14,12,15,14,14,17,14],'Synthèse de la paie',scope,BLUE,cols,n,
     [['EFFECTIF',a.length],['ÉQUIPES ET GROUPES',n],['TOTAL RETENUES',fx('ROUND(SUM(H'+i+':J'+i+'),2)',round(sum(a,'retenue_absences')+sum(a,'retenue')+sum(a,'autres_retenues'))),mr],['NET ESTIMÉ',fx('K'+i,sum(a,'net')),mr]],
     [[1,3,'PÉRIMÈTRE',NAVY],[4,6,'RÉMUNÉRATION'],[7,10,'RETENUES','87502D'],[11,12,'SYNTHÈSE',TEAL]]);
    const keys=['salaire_base','montant_renforts','prime','jours_retenus','retenue_absences','retenue','autres_retenues','net'];
    const totalsRow={3:fx('SUM(C9:C'+(i-1)+')',a.length),12:fx('SUM(L9:L'+(i-1)+')',missing)};
    for(const [j,k] of keys.entries())totalsRow[j+4]=fx('ROUND(SUM('+col(j+4)+'9:'+col(j+4)+(i-1)+'),2)',sum(a,k));
    teams.forEach((t,index)=>{
      const count=t.people.length,empty=t.people.filter(absent).length,ref="'"+t.sheet.replace(/'/g,"''")+"'!";
      const nums=keys.map((k,j)=>linked?fx(ref+col(j+4)+(count+9),sum(t.people,k)):sum(t.people,k));
      body(sh,9+index,[t.area,t.title,count,...nums,linked&&!annual?fx('COUNTBLANK('+ref+'D9:D'+(8+count)+')',empty):empty],
       {wrap:[1,2],green:11,warn:empty?[12]:[],days:[3,7,12],money,h:Math.max(25,Math.ceil(t.title.length/32)*16+5,Math.ceil(t.area.length/19)*15+4)});
    });
    totals(sh,i,'TOTAL GÉNÉRAL',2,12,totalsRow,money,11);
    note(sh,i+1,12,annual?'Cumul annuel en lecture seule. Les bases nulles indiquent un total de zéro sur la période.':missing?`${missing} salaire${missing>1?'s':''} de base à renseigner. Les montants affichés reprennent la paie disponible dans EPS.`:'Tous les salaires de base sont renseignés.',
     linked?'Un onglet de paie par équipe. Le dernier onglet regroupe le décompte des présences. MAP = mise à pied.':'Chaque fichier numéroté correspond à une équipe ou à un site. Cette synthèse reprend les totaux à la date de l’export.',missing);
  }
  async function build(mode,t){
    const wb=new ExcelJS.Workbook();
    wb.creator='EPS OPERATIONS';wb.title=`Paie ${tag} · ${t?t.title:scope}`;wb.subject=dates;
    wb.calcProperties.fullCalcOnLoad=true;
    if(mode==='one'){payment(wb,t,'Paie');attendance(wb,[t])}
    else if(mode==='summary')summary(wb,false);
    else if(mode==='book'){summary(wb,true);for(const team of teams)payment(wb,team,team.sheet);attendance(wb,teams)}
    else throw Error('Format inconnu.');
    const bytes=new Uint8Array(await wb.xlsx.writeBuffer());
    if(bytes.length<4||bytes[0]!==80||bytes[1]!==75)throw Error('Le classeur n’a pas pu être créé.');
    return bytes;
  }
  const output=`EPS_Paie_${prefix}_${cut(clean(scope),42)}`;
  return {teams,dates,tag,prefix,output,build,async pack(step){
    const files=[{name:'00 - Synthèse - '+prefix+'.xlsx',bytes:await build('summary')}];
    for(const [i,t] of teams.entries()){
      if(step)await step(i+1,teams.length);
      files.push({name:t.file,bytes:await build('one',t)});
    }
    return zipPaie341(files);
  }};
}
