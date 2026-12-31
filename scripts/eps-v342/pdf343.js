// Un unique PDF A4 paysage. Les ruptures suivent la hauteur disponible, jamais le changement d’équipe.
async function pdf343({selected,all},extra){
  const doc=await pdfDocumentA4(true),W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight();
  const left=10,right=W-left,width=right-left,bottom=H-14;
  const fmt=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2});
  const clean=v=>safeText(v).normalize('NFC').replace(/[\u00a0\u202f]/g,' ').replace(/[\u2010\u2011\u2212]/g,'-').replace(/→/g,' > ').replace(/\s+/g,' ').trim();
  const money=v=>v==null||v===''?'—':clean(fmt.format(amt(v)));
  const text=(v,x,y,sz=9,bold=false,ink=INK,align='left')=>{
    doc.setFont('helvetica',bold?'bold':'normal').setFontSize(sz).setTextColor('#'+ink);
    doc.text(clean(v),x,y,{align});
  };
  const rect=(x,y,w,h,c)=>doc.setFillColor('#'+c).rect(x,y,w,h,'F');
  const line=y=>doc.setDrawColor('#CCD9E7').setLineWidth(.16).line(left,y,right,y);
  const fields=['salaire_base','montant_renforts','prime','jours_retenus','retenue_absences','retenue','autres_retenues','net'];
  const stats=a=>fields.map(k=>money(sum(a,k)));
  const labels=['Base','Renforts','Prime','J.¹','Abs.¹','Prêts','Autres','Net estimé'];
  const conges=bilan349(all),hasLeave=!!(conges.plus||conges.moins||conges.attente||conges.hausse||conges.ecart||conges.alertes);
  const detail={labels:['Matr.','Nom et prénom',hasLeave?'Fonction et congé':'Fonction',...labels,'Observation','Téléphone'],
    widths:[16,47,33,20,16,16,10,17,16,16,22,24,24],first:3,net:10};
  const summary={labels:['Service','Groupe ou site','Effectif',...labels,'Bases²'],
    widths:[42,50,16,22,19,18,11,19,17,17,30,16],first:2,net:10};
  const spend={labels:['N°','Libellé','Fournisseur','Montant','Fonction, téléphone ou mode de paiement','Facture dans EPS'],
    widths:[11,77,45,27,75,42],first:3,net:3};
  const budget={labels:['N°','Désignation','Réalisé','Prévu','Observation','Reste à réaliser'],
    widths:[11,93,30,30,77,36],first:2,net:3};
  const receipts={labels:['N°','Date','Par','Mode','Montant (MRU)'],widths:[13,34,101,84,45],first:4,net:4};
  const caisse=caisseExport350();
  const numeric=(t,j)=>j>=t.first&&(t===summary||j<=t.net||t===budget&&j===5);
  const blank=a=>a.filter(r=>annual?!+r.salaire_base:r.salaire_base==null).length;
  const expenses=extra?expenseGroups345(extra):[];
  const expenseTotal=round(expenses.reduce((a,g)=>a+g.total,0));
  if(extra&&!expenses.length)throw Error('Aucune rubrique de dépenses disponible.');
  let y=0,page=0,table,heading,ink,caption,bandTitle='',stripe=0;
  doc.setProperties({title:'Paie · '+tag,subject:dates,author:'EPS OPERATIONS'});
  function pageStart(continued=false){
    if(page++)doc.addPage('a4','landscape');
    text('EPS OPERATIONS    /    PAIE',left,10,8.5,true,ink);
    text(tag+'    /    '+dates,right,10,9,true,GRAY,'right');
    text(heading+(continued?'  ·  suite':''),left,19,15,true,NAVY);
    text(caption,right,19,9,true,ink,'right');
    rect(left,22,width,8,NAVY);
    let x=left;
    table.labels.forEach((v,j)=>{
      const w=table.widths[j],r=numeric(table,j);
      text(v,r?x+w-1.25:x+1.25,27.1,7.7,true,WHITE,r?'right':'left'); x+=w;
    });
    y=30; stripe=0;
  }
  function section(t,h,c,col){
    table=t;heading=h;caption=c;ink=col;bandTitle='';
    pageStart();
  }
  function banner(s){
    rect(left,y,width,6.3,ink);
    text(s,left+1.6,y+4.2,8.6,true,WHITE);
    y+=6.3;stripe=0;
  }
  function cells(values,kind='line',span=1){
    const total=kind==='total',subtotal=kind==='sub',bold=total||subtotal,layout=[];
    const isExpense=table===spend||table===budget||table===receipts;
    let x=left,h=total?8:subtotal?6.2:isExpense?7.1:5.8;
    for(let j=0;j<values.length;j+=j===0?span:1){
      const w=j===0?table.widths.slice(0,span).reduce((a,b)=>a+b,0):table.widths[j];
      const num=numeric(table,j);
      const strong=bold||j===table.net||j===1;
      let sz=isExpense?(bold||j===1||num?9:8.5):bold?8.4:num?8.1:j===1?8.2:7.7;
      const tel=table===detail&&j===12;
      const parts=(tel||table===detail&&j===2)?safeText(values[j]).split('\n').map(clean):[clean(values[j])];
      doc.setFont('helvetica',strong?'bold':'normal').setFontSize(sz);
      if(num||tel){
        const widest=Math.max(...parts.map(line=>doc.getTextWidth(line)));
        if(widest>w-2.6)sz=Math.max(6,(w-2.6)*sz/widest);
      }
      doc.setFontSize(sz);
      const lines=parts.flatMap(line=>doc.splitTextToSize(line,w-2.55));
      h=Math.max(h,lines.length*3.42+1.95);
      layout.push({j,x,w,num,sz,lines,strong});x+=w;
    }
    return {layout,h,total,subtotal};
  }
  function drawRow(row){
    const {layout,h,total,subtotal}=row;
    const bg=total?NAVY:subtotal?'DCE8F3':stripe++%2?'F2F6FB':WHITE;
    rect(left,y,width,h,bg);
    for(const c of layout){
      const net=c.j===table.net,fg=total?WHITE:net?TEAL:c.strong?NAVY:INK;
      if(net)rect(c.x,y,c.w,h,total?TEAL:MINT);
      c.lines.forEach((s,i)=>text(s,c.num?c.x+c.w-1.2:c.x+1.2,y+h/2+1.05+(i-(c.lines.length-1)/2)*3.42,c.sz,c.strong,fg,c.num?'right':'left'));
    }
    y+=h;line(y);
  }
  function printRows(list,title=''){
    bandTitle=title;
    if(title){
      const first=list.slice(0,Math.min(list.length,3)).reduce((a,r)=>a+r.h,0);
      if(y+first+9>bottom&&y>30)pageStart(true);
      if(y>30)y+=2;
      banner(title);
    }
    list.forEach((r,i)=>{
      let needed=r.h;
      for(let j=i+1;j<list.length&&(list[j].subtotal||list[j].total);j++)needed+=list[j].h;
      if(y+needed>bottom&&y>37){
        pageStart(true);
        if(bandTitle)banner(bandTitle+'  ·  suite');
      }
      // Une observation particulièrement longue peut couvrir plusieurs pages.
      let offset=0;
      while(y+r.h>bottom){
        const take=Math.floor((bottom-y-1.95)/3.42);
        if(take<1)throw Error('Mise en page impossible.');
        drawRow({...r,h:take*3.42+1.95,layout:r.layout.map(c=>({...c,lines:c.lines.slice(offset,offset+take)}))});
        offset+=take;r.h-=take*3.42;
        pageStart(true);if(bandTitle)banner(bandTitle+'  ·  suite');
      }
      drawRow(offset?{...r,layout:r.layout.map(c=>({...c,lines:c.lines.slice(offset)}))}:r);
    });
  }
  const cap=a=>a.length+' pers.    /    Net estimé   '+money(sum(a,'net'))+' MRU';
  section(summary,'Synthèse de la paie',cap(all),BLUE);
  const lines=[];
  for(const s of selected)for(const b of s.blocks)lines.push(cells([s.title,b.title,b.people.length,...stats(b.people),blank(b.people)]));
  lines.push(cells(['TOTAL DE LA PAIE','',all.length,...stats(all),blank(all)],'total',2));
  printRows(lines);
  if(hasLeave){
    const cols=colonnesConges351(conges);
    if(y+11+7*(cols.length+(conges.alertes?1:0))>bottom)pageStart(true);
    y+=3;banner('Salaires de congé inclus dans le net estimé');
    for(const [,,,key] of cols){
      const pending=key==='attente';
      text(legende349(key),left+1.5,y+4.7,9,true,pending?AMBER:NAVY);
      text(money(conges[key]),right-1.5,y+4.7,9,true,pending?AMBER:TEAL,'right');y+=7;line(y);
    }
    if(conges.alertes){
      text(alerte349(conges.alertes),left+1.5,y+4.7,8.5,true,AMBER);
      y+=7;line(y);
    }
  }
  const orphelines=alertesHorsPaie349();
  if(orphelines.length){
    printRows(orphelines.map(message=>cells([message],'line',summary.labels.length)),
      'Congés à vérifier en dehors des lignes de paie');
  }
  if(caisse){
    if(y+12+(extra?27:0)>bottom)pageStart(true);
    y+=3;rect(left,y,width,8,MINT);
    text(caisse.title+' · Total des encaissements du compte paie',left+1.5,y+5.3,9,true,TEAL);
    text(money(caisse.total),right-1.5,y+5.3,9,true,TEAL,'right');y+=8;
  }
  if(extra){
    if(y+27>bottom)pageStart(true);
    y+=3;banner('Dépenses et prévisions hors paie');
    for(const [title,v] of [['Dépenses particulières',expenseTotal],[provisionLabel342(extra),parseMoney342(extra.provision)]]){
      text(title,left+1.5,y+5,9,true,NAVY);text(money(v),right-1.5,y+5,9,true,TEAL,'right');y+=7.5;line(y);
    }
  }
  function payTotal(label,a,kind){
    return cells([label+'   ·   '+a.length+' pers.','','',...stats(a),'',''],kind,3);
  }
  for(const s of selected){
    section(detail,s.title,cap(s.people),s.tint);
    for(const b of s.blocks){
      const lines=b.people.map(r=>cells([r.matricule,r.nom,[r.fonction||(b.key==='drivers'?'Chauffeur':''),mouvement349(r).mention].filter(Boolean).join('\n'),
        ...fields.map(k=>money(r[k])),r.observation,phone(r)]));
      if(s.blocks.length>1)lines.push(payTotal('Sous-total  ·  '+b.title,b.people,'sub'));
      if(b===s.blocks.at(-1))lines.push(payTotal('TOTAL  ·  '+s.title,s.people,'total'));
      printRows(lines,b.title);
    }
  }
  const firstExpense=page+1;
  if(extra){
    const title='Dépenses particulières',amount='Hors paie    /    '+money(expenseTotal)+' MRU';
    for(const [idx,g] of expenses.entries()){
      const t=g.planned?budget:spend;
      if(table!==t)section(t,title,amount,TEAL);
      const lines=g.items.map((r,j)=>{
        const planned=parseMoney342(r.montant);
        if(!g.planned)return cells([j+1,r.libelle,r.fournisseur,money(planned),r.note,invoiceLabel342(r)]);
        const paid=parseMoney342(r.realise);
        const balance=planned==null&&paid==null?null:round((planned||0)-(paid||0));
        return cells([j+1,r.libelle,money(paid),money(planned),r.note,money(balance)]);
      });
      lines.push(g.planned?
        cells(['Sous-total','',money(g.paid),money(g.total),'',money(g.balance)],'sub',2):
        cells(['Sous-total','','',money(g.total),'',''],'sub',3));
      if(idx===expenses.length-1)lines.push(cells(['TOTAL DES DÉPENSES PARTICULIÈRES','','',money(expenseTotal),'Hors paie',''],'total',3));
      // Garder ensemble les rubriques qui tiennent sur une page.
      const h=lines.reduce((n,r)=>n+r.h,6.3);
      if(y>30&&h<=bottom-30&&y+2+h>bottom)pageStart(true);
      printRows(lines,g.label);
    }
  }
  const firstReceipt=page+1;
  if(caisse){
    section(receipts,caisse.title,'Compte paie    /    '+money(caisse.total)+' MRU',TEAL);
    const lines=caisse.entries.map((r,i)=>cells([i+1,date(r.day),r.par,r.mode,money(r.amount)]));
    if(!lines.length)lines.push(cells(['Aucun encaissement enregistré pour ce mois de paie.'],'line',5));
    lines.push(cells(['TOTAL DES ENCAISSEMENTS','','','',money(caisse.total)],'total',4));
    printRows(lines);
  }
  for(let i=1;i<=page;i++){
    doc.setPage(i);line(H-11);
    text('EPS OPERATIONS    /    CONFIDENTIEL    /    MRU',left,H-6.5,7.5,true,GRAY);
    text(i>=firstReceipt?'Les encaissements sont indépendants des dépenses et des salaires.':
      i>=firstExpense?'Le total inclut les autres dépenses prévues. Le réalisé réduit le reste à réaliser.':
      conges.attente?'¹ Retenues théoriques. Le net exclut les sommes à régulariser.    ² Bases manquantes ou nulles.':'¹ Jours retenus et retenues pour absences et mises à pied.    ² Bases manquantes ou nulles.',W/2,H-6.5,7.3,false,GRAY,'center');
    text(i+' / '+page,right,H-6.5,8,true,GRAY,'right');
  }
  return new Uint8Array(doc.output('arraybuffer'));
}
