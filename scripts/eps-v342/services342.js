// Les deux formats partagent le classement, les sous-totaux et le périmètre.
function payrollLayout343(){
  const services=[
    ['nett','Nettoyage AINO','195B9D'],
    ['manut','Manutention AINO','9E4A12'],
    ['asecna','ASECNA','046578'],
    ['ville','Sites ville','44576D']
  ].map(([id,title,tint])=>({id,title,tint,buckets:new Map()}));
  const norm=v=>safeText(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const opsRank=role=>/^directeur/.test(role)?0:/^coordinateur/.test(role)?1:/^responsable/.test(role)?2:3;
  function classify(t,r){
    const role=norm(r.fonction),group=norm(r.groupe||t.label);
    if(t.block==='ops')return ['ops','Opérations',0,opsRank(role)];
    if(t.block==='dir')return ['dir','Direction et administration',0,opsRank(role)];
    const code=typeof groupePaie362==='function'?groupePaie362(r,t.block):null;
    if(t.block==='nett'||t.block==='manut'){
      const net=t.block==='nett';
      if(code==='drv'||(!code&&net&&/chauffeur/.test(role+' '+group)))return ['drivers','Chauffeurs',6,0];
      if(code==='nc'||code==='mc'||(!code&&(/^(superviseur|chef)\b/.test(role)||/rotatif|encadrement/.test(group)))){
        const first=norm(r.nom).split(/\s+/)[0];
        const order=/^superviseur/.test(role)?(net?(/^isma/.test(first)?0:/^al[iy]/.test(first)?1:2):0):
          /fret/.test(role+' '+group)?5:/rotat/.test(role+' '+group)?4:3;
        return ['leads',net?'Encadrement nettoyage':'Encadrement manutention',1,order];
      }
      const match=code?String(code).match(/^[nm]([1-4])$/):group.match(/^(?:equipe |nettoyage |manutention |m|n)([1-4])$/);
      if(match)return ['agents'+match[1],(net?'Équipe ':'Manutention ')+match[1],1+Number(match[1]),0];
      return ['agentsOther',safeText(r.groupe)||'Autres agents',7,0];
    }
    const title=code==='am'?'Manutention':code==='an'?'Nettoyage':
      t.block==='asecna'?(safeText(r.groupe)||'ASECNA'):t.title;
    return ['group:'+title,title,code==='an'?1:2,/^superviseur/.test(role)?0:/^chef\b/.test(role)?1:2];
  }
  for(const t of teams){
    const s=services.find(x=>x.id===(t.block==='ops'?'manut':t.block==='dir'?'ville':t.block));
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
        // Appliquer l’ordre RH dans chaque équipe.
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
// Une heure validée figure déjà dans la prime de la paie. Une proposition
// reste visible dans le détail mais n'augmente jamais le net.
const hs354=new Map();
for(const h of params.heures354||[]){
  if(!['valide','propose'].includes(h.statut))continue;
  const id=String(h.matricule);
  if(!hs354.has(id))hs354.set(id,[]);
  hs354.get(id).push(h);
}
const suiviExport362=!annual&&params.suivi362?indexSuivi362(params.suivi362):null;
function paie354(r){
  const conge=mouvement349(r),original=amt(r.salaire_base);
  const base=original==null?null:round(original-conge.moins-conge.hausse+conge.ecart);
  const absences=amt(r.retenue_absences)||0,prets=amt(r.retenue)||0,autres=amt(r.autres_retenues)||0;
  const retenues=round(absences+prets+autres-conge.attente);
  const existants=amt(r.montant_renforts)||0,prime=amt(r.prime)||0;
  const liste=hs354.get(String(r.cle))||[];
  const propose=liste.filter(h=>h.statut==='propose'),valide=liste.filter(h=>h.statut==='valide');
  const tarif=sum(valide,'montant'),attenteHs=sum(propose,'montant');
  const transport359=transports359(r,valide);
  const ventilation=typeof repartition362==='function'?repartition362(r,valide):
    {montant:tarif<=prime?tarif:0,nb:transport359/100};
  const nbRenforts=(amt(r.shifts_renfort)||0)+ventilation.nb;
  const renforts=round(existants+ventilation.montant);
  // La colonne HS est maintenant un « dont » et ne s'ajoute pas aux renforts.
  const hs=round(Math.max(0,ventilation.montant-transport359)),primes=round(prime-ventilation.montant);
  const complements=round(existants+prime+conge.plus);
  const net=amt(r.net)??round(base+complements-retenues);
  const heures=liste.map(h=>safeText(h.motif).split('\n')[0].match(/\b\d+(?:[,.]\d+)?\s*h(?:\s*\d{2})?\b/i)?.[0]).filter(Boolean).join(' + ');
  const motifHs=liste.map(h=>(h.statut==='propose'?'En attente · hors net':tarif>prime?'Montant validé différent de la paie · à vérifier':ventilation.montant&&!(typeof fraisGardiennage362==='function'&&fraisGardiennage362(h))?'Inclus dans les renforts':'Frais conservés dans les primes et frais')+
    '\n'+safeText(h.motif)).join('\n');
  const paiement=paiementExport362(suiviExport362?.salaires.get(String(r.cle)),net,true);
  return {base,retenues,complements,net,absences,prets,autres,renforts,nbRenforts,transport359,primes,hs,heures,conge,attenteHs,motifHs,...paiement};
}
function services342(wb,layout,extra){
  const {selected,groups,all}=layout,avec=!!suiviExport362;
  const key=avec?'K':'J',countCol=avec?'I':'H',ncols=avec?10:9;
  const fmtZero='#,##0.00;[Red](#,##0.00);0';
  const figures=new Map(all.map(r=>[r,paie354(r)]));
  const amounts=(a,k)=>round(a.reduce((s,r)=>s+(figures.get(r)[k]||0),0));
  const missing=a=>a.filter(r=>annual?!+r.salaire_base:r.salaire_base==null).length;
  const columns=['Base due','Retenues','Compléments','Net estimé'];
  const fields=['base','retenues','complements','net'],money=[4,5,6,7];
  if(avec){columns.push('Réalisé');fields.push('realise');money.push(8)}
  const stats=(a,i,effectif)=>[
    ['EFFECTIF',fx(effectif,a.length)],
    ['RETENUES',fx('E'+i,amounts(a,'retenues')),mr],
    ['COMPLÉMENTS',fx('F'+i,amounts(a,'complements')),mr],
    ['NET ESTIMÉ',fx('G'+i,amounts(a,'net')),mr]
  ];
  const n=9+groups.length;
  const overview=header(wb,'Récapitulatif','TOTAL',[26,38,14,21,20,21,22,avec?20:13],'Récapitulatif de la paie',
    scope+(avec&&missing(all)?' · '+missing(all)+' bases absentes':''),BLUE,
    ['Service','Groupe ou site','Effectif',...columns,...(avec?[]:[annual?'Bases nulles':'Bases absentes'])],
    groups.length,stats(all,n,'C'+n),[[1,3,'PÉRIMÈTRE',NAVY],[4,6,'PAIE'],[7,8,'RÉCAPITULATIF',TEAL]]);
  const height=(...texts)=>Math.min(400,Math.max(24,...texts.map(([s,w])=>6+15*String(s||'').split('\n').reduce((a,t)=>a+Math.max(1,Math.ceil(t.length/w)),0))));
  const totalsFor=(sh,s,b)=>{
    const current=b||s,idx=current.total,group=!!b,a=current.people;
    const segments=group?[b]:s.blocks;
    const refs=c=>group||segments.length===1?c+segments[0].first+':'+c+segments[0].last:segments.map(g=>c+g.total).join(',');
    const bg=group?'DCE8F3':NAVY,fg=group?NAVY:WHITE;
    sh.getRow(idx).height=group?25:30;
    band(sh,idx,1,3,(group?'Sous-total  ·  ':'TOTAL  ·  ')+safename(current.title),bg,fg,group?10:11);
    fields.forEach((key,t)=>{
      const j=t+4;
      const formula='ROUND(SUM('+refs(col(j))+'),2)';
      band(sh,idx,j,j,fx(formula,amounts(a,key)),j===7?(group?MINT:TEAL):bg,j===7&&group?TEAL:fg,11,true,'right').numFmt=mr;
    });
    const effect=segments.length===1?'COUNTA('+refs(key)+')':'SUM('+refs(countCol)+')';
    if(avec)sh.getCell(idx,8).numFmt=fmtZero;
    band(sh,idx,ncols-1,ncols,fx(effect,a.length),bg,fg,10,true,'center').numFmt='0" pers."';
  };
  function safename(v){return safeText(v).trim()}
  const service=new Map();
  const leaveRows=all.filter(r=>{const m=figures.get(r).conge;return m.plus||m.moins||m.hausse||m.attente||m.ecart||m.mention});
  const lookup=(name,c,id,len)=>"INDEX('"+name+"'!$"+c+"$9:$"+c+"$"+(8+len)+",MATCH("+id+",'"+name+"'!$M$9:$M$"+(8+len)+",0))";
  for(const s of selected){
    const a=s.people,i=s.total;
    const sh=header(wb,s.title,avec?'PAIE362':'PAIE354',[14,35,26,17,16,18,18,...(avec?[18]:[]),33,22],s.title,'Paie    /    '+scope,s.tint,
      ['Matricule','Nom et prénom','Fonction',...columns,'Observation','Téléphone'],
      i-9,stats(a,i,countCol+i),[[1,3,'PERSONNEL',NAVY],[4,6,'PAIE'],[7,ncols,'NET ET COORDONNÉES',TEAL]]);
    if(avec){
      sh.getColumn(12).hidden=true;
      sh.getCell(8,12).value='Observation de suivi';
    }
    for(const b of s.blocks){
      if(b.banner!==9)sh.getRow(b.banner-1).height=10;
      sh.getRow(b.banner).height=23;
      band(sh,b.banner,1,ncols,b.title,s.tint,WHITE,11);
      b.entries.forEach(({r},k)=>{
        service.set(r,s.title);
        const d=b.first+k,v=figures.get(r),m=v.conge,impute=m.moins||m.hausse||m.ecart;
        const tel=phone(r),job=safeText(r.fonction)||(b.key==='drivers'?'Chauffeur':'');
        const suivi=avec?v.suivi:'',obs=[suivi,safeText(r.observation)].filter(Boolean).join('\n');
        const base=impute?fx(lookup('Congés','J',key+d,leaveRows.length),v.base):v.base;
        const net=v.net===round(v.base+v.complements-v.retenues)?fx('ROUND(D'+d+'-E'+d+'+F'+d+',2)',v.net):v.net;
        const edits=[...(impute?[]:[4]),...(suivi?[]:[ncols-1])];
        body(sh,d,[String(r.matricule??''),r.nom,job,base,
          fx(lookup('Retenues','K',key+d,all.length),v.retenues),
          fx(lookup('Compléments','J',key+d,all.length),v.complements),net,...(avec?[v.realise]:[]),obs,tel,String(r.cle)],
          {money,green:7,edits,warn:[...(v.base==null?[4]:[]),...(avec&&v.conflit?[8,ncols-1]:[])],wrap:[2,3,ncols-1,ncols],
          h:height([r.nom,29],[job,21],[obs,27],[tel,17])});
        sh.getCell(d,ncols).numFmt='@';
        if(avec){
          sh.getCell(d,8).numFmt=fmtZero;
          if(suivi)sh.getCell(d,12).value=suivi;
        }
      });
      if(s.blocks.length>1)totalsFor(sh,s,b);
    }
    totalsFor(sh,s,null);
    note(sh,i+1,ncols,annual?'Cumul annuel en lecture seule.':'La base due tient compte des salaires de congé déjà inclus. Les cellules bleu clair sont modifiables.',
       avec?'Réalisé et observations de suivi proviennent du suivi de paie dans EPS. Aucun règlement par import.':'Voir Retenues, Compléments et Congés pour le détail de chaque montant.',!annual&&missing(a)>0);
  }
  for(const [k,b] of groups.entries()){
    const s=b.service,ref="'"+s.title.replace(/'/g,"''")+"'!",gaps=missing(b.people);
    const vals=fields.map((key,i)=>fx(ref+col(i+4)+b.total,amounts(b.people,key)));
    const range=ref+'D'+b.first+':D'+b.last;
    const blank=fx(annual?'COUNTIF('+range+',0)':'COUNTBLANK('+range+')',gaps);
    body(overview,9+k,[s.title,b.title,fx(ref+countCol+b.total,b.people.length),...vals,...(avec?[]:[blank])],
      {wrap:[1,2],green:7,warn:gaps?[avec?2:8]:[],days:[3,8],money,h:height([s.title,20],[b.title,29])});
    if(avec)overview.getCell(9+k,8).numFmt=fmtZero;
    const label=overview.getCell(9+k,1);
    label.font={...label.font,bold:true,color:color(s.tint)};
  }
  const vals={};
  [all.length,...fields.map(k=>amounts(all,k)),...(avec?[]:[missing(all)])].forEach((value,k)=>{
    const c=col(k+3);vals[k+3]=fx('ROUND(SUM('+c+'9:'+c+(n-1)+'),2)',value);
  });
  totals(overview,n,'TOTAL DES SALAIRES NETS',2,8,vals,money,7);
  if(avec)overview.getCell(n,8).numFmt=fmtZero;
  let at=n+1;

  // Une clé par agent dans chaque annexe, même après un tri dans Excel.
  const annex=(name,kind,widths,items,list,stats,blocks,theme)=>{
    const sh=header(wb,name,kind,widths,name,scope,theme,['Matricule','Nom et prénom','Service',...items],list.length,stats,blocks,13);
    if(list.length)sh.autoFilter='A8:M'+(list.length+8);
    else{band(sh,9,1,12,'Aucun mouvement sur cette période.',PALE,GRAY,11,false);sh.getRow(9).height=24;}
    return sh;
  };
  const rowHead=r=>[String(r.matricule??''),r.nom,service.get(r)];
  const info=(label,c,end,value,m=mr)=>[label,fx(c+end,value),m];
  const totalRow=(sh,list,cols,counts,green,label)=>{
    if(!list.length)return;
    const out={},keys=Object.keys(cols).map(Number),d=list.length+9;
    for(const k of keys)out[k]=fx('ROUND(SUM('+col(k)+'9:'+col(k)+(d-1)+'),2)',round(list.reduce((s,r)=>s+(+cols[k](r)||0),0)));
    totals(sh,d,label,3,12,out,keys.filter(k=>!counts.includes(k)),green);
  };
  const sorted=(key)=>all.slice().sort((x,y)=>Number(!!key(figures.get(y)))-Number(!!key(figures.get(x))));
  const rlist=sorted(v=>v.retenues||v.conge.attente),end=all.length+9,t=bilan349(all);
  const pay=annex('Retenues','RET354',[13,32,24,8,8,11,15,16,16,16,17,34],
    ['NJ','MAP','Jours retenus','Absences et MAP','Retenue prêts','Autres retenues','À régulariser','Retenues','Observation'],rlist,
    [info('ABSENCES ET MAP','G',end,amounts(all,'absences')),info('PRÊTS','H',end,amounts(all,'prets')),info('AUTRES RETENUES','I',end,amounts(all,'autres')),info('TOTAL APPLIQUÉ','K',end,amounts(all,'retenues'))],
    [[1,3,'PERSONNEL',NAVY],[4,6,'JOURS'],[7,9,'MONTANTS'],[10,12,'RÉGULARISATION ET TOTAL',TEAL]],'87502D');
  rlist.forEach((r,k)=>{
    const d=k+9,v=figures.get(r),obs=safeText(r.observation);
    body(pay,d,[...rowHead(r),amt(r.nj),amt(r.map),amt(r.jours_retenus),v.absences,v.prets,v.autres,v.conge.attente,
      fx('ROUND(SUM(G'+d+':I'+d+')-J'+d+',2)',v.retenues),obs,String(r.cle)],{
      days:[4,5,6],money:[7,8,9,10,11],edits:[8,9],green:11,warn:v.conge.attente?[10]:[],wrap:[2,3,12],h:height([r.nom,27],[service.get(r),19],[obs,26])});
  });
  totalRow(pay,rlist,{4:r=>r.nj,5:r=>r.map,6:r=>r.jours_retenus,7:r=>r.retenue_absences,8:r=>r.retenue,9:r=>r.autres_retenues,
    10:r=>figures.get(r).conge.attente,11:r=>figures.get(r).retenues},[4,5,6],11,'TOTAL DES RETENUES');
  note(pay,end+1,12,'NJ = absences non justifiées. MAP = mises à pied. Le montant à régulariser est exclu du total appliqué.',
    'Les retenues diverses déjà comptabilisées figurent en Autres retenues. Les motifs disponibles sont repris en observation.');
  const plus=sorted(v=>v.complements||v.attenteHs||v.motifHs);
  const add=annex('Compléments','PLUS354',[13,32,22,11,15,14,15,13,14,17,15,45],
    ['Renforts (nb)','Montant renforts','Primes et frais','Dont HS','Durée','Congés','Compléments','En attente','Détail'],plus,
    [info('RENFORTS','E',end,amounts(all,'renforts')),info('DONT HEURES SUP.','G',end,amounts(all,'hs')),info('CONGÉS','I',end,t.plus),info('TOTAL INCLUS','J',end,amounts(all,'complements'))],
    [[1,3,'PERSONNEL',NAVY],[4,8,'RENFORTS, PRIMES ET HEURES SUPPLÉMENTAIRES'],[9,10,'INCLUS',TEAL],[11,12,'SUIVI',AMBER]],'006453');
  // La part transport reclassée accompagne la clé M lors des tris et de la réimportation.
  add.getColumn(14).hidden=true;
  add.getCell(8,14).value='Transport inclus';
  add.autoFilter='A8:N'+(plus.length+8);
  plus.forEach((r,k)=>{
    const d=9+k,v=figures.get(r),obs=v.motifHs||safeText(r.observation);
    const leave=v.conge.plus?fx(lookup('Congés','E','M'+d,leaveRows.length),v.conge.plus):0;
    body(add,d,[...rowHead(r),v.nbRenforts,v.renforts,v.primes,v.hs,v.heures,leave,
      fx('ROUND(SUM(E'+d+':F'+d+',I'+d+'),2)',v.complements),v.attenteHs,obs,String(r.cle)],
      {days:[4],money:[5,6,7,9,10,11],green:10,edits:v.hs||v.attenteHs||v.transport359>0?[]:[6],warn:v.attenteHs?[11]:[],
        wrap:[2,3,8,12],h:height([r.nom,26],[service.get(r),17],[obs,39],[v.heures,9])});
    if(v.transport359>0)add.getCell(d,14).value=v.transport359;
  });
  totalRow(add,plus,{4:r=>figures.get(r).nbRenforts,5:r=>figures.get(r).renforts,6:r=>figures.get(r).primes,7:r=>figures.get(r).hs,
    9:r=>figures.get(r).conge.plus,10:r=>figures.get(r).complements,11:r=>figures.get(r).attenteHs},[4],10,'TOTAL DES COMPLÉMENTS');
  note(add,end+1,12,'Les heures supplémentaires sont comprises dans les renforts. Les montants en attente restent hors du net.',
    'Le montant des congés correspond au brut avancé pour le mois suivant.');
  const ce=leaveRows.length+9;
  const leave=annex('Congés','CONGE354',[13,32,23,16,15,16,15,14,16,15,13,49],
    ['Base de référence','Brut avancé','Déjà inclus','Hausse exclue','Écart de base','À régulariser','Base due','Statut','Suivi du congé'],leaveRows,
    [['DOSSIERS',leaveRows.length],['BRUT AVANCÉ',t.plus,mr],['DÉJÀ INCLUS',t.moins,mr],['À RÉGULARISER',t.attente,mr]],
    [[1,3,'PERSONNEL',NAVY],[4,6,'SALAIRES DE CONGÉ'],[7,9,'CONTRÔLES','87502D'],[10,12,'SUIVI',TEAL]],'046578');
  leaveRows.forEach((r,k)=>{
    const d=9+k,v=figures.get(r),m=v.conge;
    body(leave,d,[...rowHead(r),amt(r.salaire_base),m.plus,m.moins,m.hausse,m.ecart,m.attente,
      fx('ROUND(D'+d+'-F'+d+'-G'+d+'+H'+d+',2)',v.base||0),m.alerte?'À vérifier':r.conge349?.projection?'Prévu':'',m.mention,String(r.cle)],
      {money:[4,5,6,7,8,9,10],warn:m.alerte?[11]:[],green:10,wrap:[2,3,11,12],
        h:height([r.nom,26],[service.get(r),18],[m.mention,40])});
  });
  totalRow(leave,leaveRows,{4:r=>r.salaire_base,5:r=>figures.get(r).conge.plus,6:r=>figures.get(r).conge.moins,
    7:r=>figures.get(r).conge.hausse,8:r=>figures.get(r).conge.ecart,9:r=>figures.get(r).conge.attente,
    10:r=>figures.get(r).base},[],10,'TOTAL DES DOSSIERS');
  let last=Math.max(10,ce+1);
  note(leave,last,12,'Le brut de congé est celui du mois précédent. Les retenues ne diminuent que la rémunération ordinaire.',
    'Les salaires déjà inclus et les écarts de base ajustent la base due. Les montants à régulariser ne sont pas prélevés.');
  last+=2;
  const alerts=alertesHorsPaie349();
  if(alerts.length){
    band(leave,last++,1,12,'CONGÉS HORS PAIE À VÉRIFIER',AMBER,WHITE);
    for(const alert of alerts){band(leave,last,1,12,alert,PEACH,AMBER,10,false,'left',true);leave.getRow(last++).height=height([alert,112]);}
  }
  leave.pageSetup.printArea='A1:L'+(last-1);
  if(last>35)leave.pageSetup.fitToHeight=0;
  const details=extra?(avec?expensesSheet362(wb,extra,suiviExport362):expensesSheet342(wb,extra)):null;
  if(avec){
    const bilan=bilanExport362([...figures.values()],details?.groups||[]);
    const paid='H'+n+(details?'+'+details.paidRef:'');
    const positives=groups.map(b=>{
      const ref="'"+b.service.title.replace(/'/g,"''")+"'!G"+b.first+':G'+b.last;
      return 'SUMIF('+ref+',">0")';
    });
    const planned=positives.join('+')+(details?'+'+details.actifRef:'');
    overview.getRow(at++).height=10;
    band(overview,at,1,8,'SUIVI DES PAIEMENTS   /   '+bilan.soldes+' sur '+bilan.lignes+' lignes soldées à l’export    ·    Hors prévisions',TEAL,WHITE,11);
    overview.getRow(at++).height=24;
    const j=at+1;
    for(const [k,[label,f,val]] of [
      ['À RÉGLER','ROUND('+planned+',2)',bilan.prevu],['RÉALISÉ','ROUND('+paid+',2)',bilan.realise],
      ['RESTE À PAYER','ROUND(A'+j+'-C'+j+',2)',bilan.reste],['AVANCEMENT','IF(A'+j+'>0,IF(E'+j+'>0,MIN(0.999,ROUND(C'+j+'/A'+j+',3)),1),0)',bilan.taux]
    ].entries()){
      band(overview,at,1+2*k,2+2*k,label,PALE,GRAY,10,true,'center');
      band(overview,j,1+2*k,2+2*k,fx(f,val),k===2?PEACH:MINT,k===2?AMBER:TEAL,13,true,'center').numFmt=k===3?'0.0%':fmtZero;
    }
    overview.getRow(at++).height=19;
    overview.getRow(at++).height=26;
  }
  const caisse=caisseExport350();
  let globalRow;
  if(details||caisse)overview.getRow(at++).height=15;
  if(details){
    const line=(label,ref,value,highlight)=>{
      const bg=highlight?MINT:PALE,fg=highlight?TEAL:NAVY,editable=highlight&&!ref&&!annual;
      band(overview,at,1,6,label,bg,fg,11,true);
      const amount=ref?fx(String(ref).replace(/^=/,''),value==null?0:amt(value)):amt(value);
      band(overview,at,7,8,amount,editable?'E6F2FF':bg,editable?BLUE:fg,12,true,'right').numFmt=mr;
      if(editable)overview.getCell(at,9).value='PROVISION342';
      overview.getRow(at++).height=26;
    };
    const expenseRow=at;
    line('Dépenses particulières',details.totalRef,details.total,false);
    const forecastRow=at;
    line(details.label||libellePrevision356,details.provisionRef,details.provision,true);
    overview.getRow(at++).height=15;
    globalRow=at;
    const grandTotal=totalDepenses359(amounts(all,'net'),details.provision??0,details.total);
    const totalFormula=`ROUND(G${n}+G${expenseRow}+G${forecastRow},2)`;
    band(overview,at,1,6,'TOTAL GLOBAL DES DÉPENSES',BLUE,WHITE,11);
    band(overview,at,7,8,fx(totalFormula,grandTotal),BLUE,WHITE,12,true,'right').numFmt='#,##0.00';
    overview.getRow(at++).height=27;
  }
  if(caisse){
    const ref=feuilleCaisse350(wb,caisse),cashRow=at;
    band(overview,at,1,6,'ALIMENTATION DE CAISSE',MINT,TEAL,11);
    band(overview,at,7,8,fx(ref,caisse.total),TEAL,WHITE,12,true,'right').numFmt='#,##0.00';
    overview.getRow(at++).height=26;
    if(details){
      const balance=solde355(amounts(all,'net'),details.provision??0,details.total,caisse.total);
      const formula=`ROUND(G${cashRow}-G${globalRow},2)`;
      const status=sensSolde355(balance);
      const statusFormula=`IF(G${at}>0,"Excédent",IF(G${at}<0,"Reste à financer","Équilibre"))`;
      band(overview,at,1,1,'Solde',NAVY,WHITE,12);
      band(overview,at,2,6,fx(statusFormula,status),NAVY,WHITE,11);
      band(overview,at,7,8,fx(formula,balance),NAVY,WHITE,13,true,'right').numFmt='"+ "#,##0.00;"− "#,##0.00;0.00';
      overview.getRow(at++).height=30;
    }
  }
  overview.pageSetup.printArea='A1:H'+(at-1);
  if(at>34)overview.pageSetup.fitToHeight=0;
}
