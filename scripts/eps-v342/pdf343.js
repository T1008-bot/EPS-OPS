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
  // Les pages par service et les annexes se fondent sur les mêmes montants que le classeur.
  const amounts=new Map(all.map(r=>[r,paie354(r)]));
  const avec=typeof suiviExport362!=='undefined'&&!!suiviExport362;
  const fields=['base','retenues','complements','net'];
  const total=(a,k)=>round(a.reduce((s,r)=>s+(amt(amounts.get(r)[k])||0),0));
  const stats=a=>fields.map(k=>money(total(a,k)));
  const labels=['Base due','Retenues','Compléments','Net estimé'];
  if(avec){fields.push('realise');labels.push('Réalisé')}
  const detail={labels:['Matr.','Nom et prénom','Fonction',...labels,'Observation','Téléphone'],
    widths:avec?[14,46,34,20,21,23,23,22,45,29]:[15,52,40,22,22,25,23,48,30],first:3,net:6};
  const summary={labels:['Service','Groupe ou site','Effectif',...labels],
    widths:avec?[47,61,19,27,27,30,33,33]:[50,67,20,30,30,35,45],first:2,net:6};
  const deductions={labels:['Matr.','Nom et prénom','NJ (j)','MAP (j)','J. retenus','Abs. et MAP','Prêts','Autres','À régulariser','Retenues','Observation'],
    widths:[15,48,12,13,18,24,20,20,25,24,58],first:2,net:9,pending:8,
    note:'Les montants à régulariser sont exclus des retenues appliquées.'};
  const additions={labels:['Matr.','Nom et prénom','Durée HS','Renforts (nb)','Montant renforts','Primes et frais','Dont HS','HS en attente','Congé brut','Compléments','Observation'],
    widths:[14,42,16,21,25,22,20,22,19,24,52],first:3,net:9,pending:7,
    note:'Les renforts incluent les heures supplémentaires validées. Les heures en attente sont exclues du net.'};
  const leave={labels:['Matr.','Nom et prénom','Base de réf.','Brut avancé','Déjà inclus','Hausse exclue','Écart de base','À régulariser','Base due','Suivi du congé'],
    widths:[14,45,20,21,20,21,21,22,20,73],first:2,net:8,pending:7,
    note:'Le brut du mois précédent est conservé hors hausse, primes, renforts et retenues.'};
  const spend={labels:['N°','Libellé','Fournisseur','Montant','Fonction, téléphone ou mode de paiement','Facture dans EPS'],
    widths:[11,77,45,27,75,42],first:3,net:3};
  const budget={labels:['N°','Désignation','Réalisé','Prévu','Observation','Reste à réaliser'],
    widths:[11,93,30,30,77,36],first:2,net:3};
  const track={labels:['Désignation','Prévu','Réalisé','Reste à réaliser','Téléphone'],
    widths:[131,35,35,41,35],first:1,net:3,pending:3};
  const receipts={labels:['N°','Date','Par','Mode','Montant (MRU)'],widths:[13,34,101,84,45],first:4,net:4};
  const caisse=caisseExport350();
  const numeric=(t,j)=>j>=t.first&&(j<=t.net||t===budget&&j===5||avec&&(t===detail||t===summary)&&j===7);
  const expenses=extra?(avec?depensesExport362(extra,suiviExport362):expenseGroups345(extra)):[];
  const expenseTotal=round(expenses.reduce((a,g)=>a+g.total,0));
  if(extra&&!expenses.length)throw Error('Aucune rubrique de dépenses disponible.');
  let y=0,page=0,table,heading,ink,caption,bandTitle='',stripe=0;
  const pageNotes=[];
  doc.setProperties({title:'Paie · '+tag,subject:dates,author:'EPS OPERATIONS'});
  function pageStart(continued=false){
    if(page++)doc.addPage('a4','landscape');
    pageNotes[page]=table===summary?'':table.note||'Net estimé = base due - retenues + compléments.';
    text('EPS OPERATIONS    /    PAIE',left,10,8.5,true,ink);
    text(tag+'    /    '+dates,right,10,9,true,GRAY,'right');
    text(heading+(continued?'  ·  suite':''),left,19,15,true,NAVY);
    text(caption,right,19,9,true,ink,'right');
    rect(left,22,width,8,NAVY);
    let x=left;
    table.labels.forEach((v,j)=>{
      const w=table.widths[j],r=numeric(table,j);
      doc.setFont('helvetica','bold').setFontSize(8);
      const size=Math.min(8,8*(w-2.65)/Math.max(1,doc.getTextWidth(v)));
      text(v,r?x+w-1.25:x+1.25,27.1,size,true,WHITE,r?'right':'left'); x+=w;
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
    const isExpense=table===spend||table===budget||table===track||table===receipts;
    let x=left,h=total?8:subtotal?6.2:isExpense?7.1:5.8;
    for(let j=0;j<values.length;j+=j===0?span:1){
      const w=j===0?table.widths.slice(0,span).reduce((a,b)=>a+b,0):table.widths[j];
      const num=numeric(table,j);
      const strong=bold||j===table.net||j===1;
      let sz=isExpense?(bold||j===1||num?9:8.5):bold?8.4:num?8.1:j===1?8.2:7.7;
      const tel=table===detail&&j===(avec?9:8)||table===track&&j===4;
      const parts=num?[clean(values[j])]:safeText(values[j]).split(/\r?\n/).map(clean);
      doc.setFont('helvetica',strong?'bold':'normal').setFontSize(sz);
      if(num||tel){
        const widest=Math.max(...parts.map(line=>doc.getTextWidth(line)));
        if(widest>w-2.6)sz=Math.max(6,(w-2.6)*sz/widest);
      }
      doc.setFontSize(sz);
      const lines=parts.flatMap(line=>doc.splitTextToSize(line,w-2.55));
      h=Math.max(h,lines.length*3.42+1.95);
      const warning=j===table.pending&&/[1-9]/.test(parts[0]);
      layout.push({j,x,w,num,sz,lines,strong,warning});x+=w;
    }
    return {layout,h,total,subtotal};
  }
  function drawRow(row){
    const {layout,h,total,subtotal}=row;
    const bg=total?NAVY:subtotal?'DCE8F3':stripe++%2?'F2F6FB':WHITE;
    rect(left,y,width,h,bg);
    for(const c of layout){
      const net=c.j===table.net,fg=total?WHITE:c.warning?AMBER:net?TEAL:c.strong?NAVY:INK;
      if(net)rect(c.x,y,c.w,h,total?TEAL:MINT);
      if(c.warning)rect(c.x,y,c.w,h,total?AMBER:PEACH);
      c.lines.forEach((s,i)=>text(s,c.num?c.x+c.w-1.2:c.x+1.2,y+h/2+1.05+(i-(c.lines.length-1)/2)*3.42,c.sz,c.strong,fg,c.num?'right':'left'));
    }
    y+=h;line(y);
  }
  function printRows(list,title='',reserve=0){
    bandTitle=title;
    if(title){
      const first=list.slice(0,Math.min(list.length,3)).reduce((a,r)=>a+r.h,0);
      // Une note sur plusieurs pages peut commencer sous le tableau qui la précède.
      const startHeight=list[0]?.h>bottom-37?35:first;
      if(y+startHeight+9>bottom&&y>30)pageStart(true);
      if(y>30)y+=2;
      banner(title);
    }
    list.forEach((r,i)=>{
      let needed=r.h;
      let j=i+1;
      for(;j<list.length&&(list[j].subtotal||list[j].total);j++)needed+=list[j].h;
      if(j===list.length&&needed+reserve<=bottom-30)needed+=reserve;
      if(y+needed>bottom&&y>37&&(r.h<=bottom-37||bottom-y<9)){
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
  const cap=a=>a.length+' pers.    /    Net estimé   '+money(total(a,'net'))+' MRU';
  section(summary,'Récapitulatif de la paie'+(typeof scope!=='undefined'&&scope==='Tous les sites'?' · '+scope:''),cap(all),BLUE);
  const lines=[];
  for(const s of selected)for(const b of s.blocks)lines.push(cells([s.title,b.title,b.people.length,...stats(b.people)]));
  lines.push(cells(['TOTAL DES SALAIRES NETS','',all.length,...stats(all)],'total',2));
  // Garder le total des salaires et le récapitulatif financier sur la même page.
  const gap=6;
  const blockHeight=(avec?12:0)+(extra?gap+2*7.5+gap+8:0)+(caisse?8+(extra?9:gap):0);
  printRows(lines,'',blockHeight);
  const orphelines=alertesHorsPaie349();
  const salaires=total(all,'net'),prevision=extra?parseMoney342(extra.provision):null;
  const summaryBand=(title,amount,fill,fg,h=8)=>{
    rect(left,y,width,h,fill);
    text(title,left+1.5,y+h/2+1.3,h+1,true,fg);
    text(amount,right-1.5,y+h/2+1.3,h+1,true,fg,'right');y+=h;
  };
  if(avec){
    const bilan=bilanExport362([...amounts.values()],expenses);
    y+=4;
    summaryBand('Suivi de paie  ·  '+money(round(bilan.taux*100))+' %  ·  '+bilan.soldes+' / '+bilan.lignes+' lignes soldées',
      'Réalisé   '+money(bilan.realise)+' MRU      /      Reste à payer   '+money(bilan.reste)+' MRU',MINT,TEAL);
  }
  if(extra){
    y+=gap;
    const item=(title,v)=>{
      text(title,left+1.5,y+5,9,true,NAVY);text(money(v),right-1.5,y+5,9,true,TEAL,'right');y+=7.5;line(y);
    };
    item('Dépenses particulières',expenseTotal);
    item(provisionLabel342(extra),prevision);
    y+=gap;
    summaryBand('TOTAL GLOBAL DES DÉPENSES',money(totalDepenses359(salaires,prevision??0,expenseTotal)),'DCE8F3',NAVY);
  }
  if(caisse){
    if(!extra)y+=gap;
    summaryBand('ALIMENTATION DE CAISSE',money(caisse.total),MINT,TEAL);
    if(extra){
      const solde=solde355(salaires,prevision??0,expenseTotal,caisse.total);
      summaryBand('Solde · '+sensSolde355(solde),montantSolde355(solde),NAVY,WHITE,9);
    }
  }
  function payTotal(label,a,kind){
    return cells([label+'   ·   '+a.length+' pers.','','',...stats(a),'',''],kind,3);
  }
  for(const s of selected){
    section(detail,s.title,cap(s.people),s.tint);
    for(const b of s.blocks){
      const lines=b.people.map(r=>cells([r.matricule,r.nom,r.fonction||(b.key==='drivers'?'Chauffeur':''),
        ...fields.map(k=>money(k==='base'&&r.salaire_base==null?null:amounts.get(r)[k])),[avec&&amounts.get(r).suivi,r.observation].filter(Boolean).join('\n'),phone(r)]));
      if(s.blocks.length>1)lines.push(payTotal('Sous-total  ·  '+b.title,b.people,'sub'));
      if(b===s.blocks.at(-1))lines.push(payTotal('TOTAL  ·  '+s.title,s.people,'total'));
      printRows(lines,b.title);
    }
  }
  // Une ligne par agent concerné. Les intertitres de service suivent les sauts de page.
  function movements(t,title,tint,include,part){
    const services=selected.map(s=>({title:s.title,people:s.people.filter(r=>include(amounts.get(r)))
      .map(r=>({r,a:amounts.get(r),values:part(amounts.get(r),r)}))})).filter(s=>s.people.length);
    const people=services.flatMap(s=>s.people);
    if(!people.length&&!(t===leave&&orphelines.length))return;
    const key=t===leave?1:t.net-t.first;
    const caption=people.length+' pers.    /    '+(t===leave?'Brut avancé   ':'')+money(totalBy(people,key))+' MRU';
    section(t,title,caption,tint);
    function totalBy(a,k){
      return round(a.reduce((v,item)=>v+(amt(item.values[k])||0),0));
    }
    const aggregate=(a,name,kind)=>cells([name,...Array(t.first-1).fill(''),
      ...Array.from({length:t.net-t.first+1},(_,i)=>money(totalBy(a,i))), ''],kind,t.first);
    for(const s of services){
      const rows=s.people.map(({r,a,values})=>cells([r.matricule,r.nom,...(t===additions?[a.heures]:[]),
        ...values.map(money),t===leave?a.conge.mention:r.observation]));
      if(services.length>1)rows.push(aggregate(s.people,'Sous-total  ·  '+s.title,'sub'));
      if(s===services.at(-1))rows.push(aggregate(people,'TOTAL  ·  '+title.toUpperCase(),'total'));
      printRows(rows,s.title);
    }
    if(t===additions){
      const logs=people.filter(({a})=>safeText(a.motifHs).trim()).map(({r,a})=>{
        const info=[r.matricule,r.nom].filter(Boolean);
        return cells([info.join(' · ')+'\n'+safeText(a.motifHs).trim()],'line',t.labels.length);
      });
      if(logs.length)printRows(logs,'Détail des heures supplémentaires');
    }
  }
  movements(deductions,'Retenues',AMBER,
    a=>a.absences||a.prets||a.autres||a.conge.attente||a.retenues,
    (a,r)=>[+r.nj||0,+r.map||0,r.jours_retenus,a.absences,a.prets,a.autres,a.conge.attente,a.retenues]);
  movements(additions,'Compléments',TEAL,
    a=>a.nbRenforts||a.renforts||a.primes||a.hs||a.conge.plus||a.complements||a.attenteHs||a.heures||a.motifHs,
    a=>[a.nbRenforts,a.renforts,a.primes,a.hs,a.attenteHs||0,a.conge.plus,a.complements]);
  movements(leave,'Congés',BLUE,
    ({conge:c})=>c.plus||c.moins||c.hausse||c.ecart||c.attente||c.mention,
    ({conge:c,base},r)=>[r.salaire_base,c.plus,c.moins,c.hausse,c.ecart,c.attente,base]);
  if(orphelines.length){
    printRows(orphelines.map(message=>cells([message],'line',leave.labels.length)),
      'Congés à vérifier en dehors des lignes de paie');
  }
  const firstExpense=page+1;
  if(extra){
    const title='Dépenses particulières',amount='Hors paie    /    '+money(expenseTotal)+' MRU';
    for(const [idx,g] of expenses.entries()){
      const t=avec?track:g.planned?budget:spend;
      if(table!==t)section(t,title,amount,TEAL);
      const lines=g.items.map((r,j)=>{
        if(avec)return cells([[r.libelle,r.detail].filter(Boolean).join('\n'),money(r.prevu),money(r.realise),money(r.solde),r.contact.tel]);
        const planned=parseMoney342(r.montant);
        if(!g.planned)return cells([j+1,r.libelle,r.fournisseur,money(planned),r.note,invoiceLabel342(r)]);
        const paid=parseMoney342(r.realise);
        const balance=planned==null&&paid==null?null:round((planned||0)-(paid||0));
        return cells([j+1,r.libelle,money(paid),money(planned),r.note,money(balance)]);
      });
      lines.push(avec?cells(['Sous-total',money(g.total),money(g.paid),money(g.balance),''],'sub'):g.planned?
        cells(['Sous-total','',money(g.paid),money(g.total),'',money(g.balance)],'sub',2):
        cells(['Sous-total','','',money(g.total),'',''],'sub',3));
      if(avec&&idx===expenses.length-1){
        const b=bilanExport362([],expenses,true);
        lines.push(cells(['TOTAL DES DÉPENSES PARTICULIÈRES',money(b.prevu),money(b.realise),money(b.reste),''],'total'));
      }else if(idx===expenses.length-1)lines.push(cells(['TOTAL DES DÉPENSES PARTICULIÈRES','','',money(expenseTotal),'Hors paie',''],'total',3));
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
      pageNotes[i],W/2,H-6.5,7.3,false,GRAY,'center');
    text(i+' / '+page,right,H-6.5,8,true,GRAY,'right');
  }
  return new Uint8Array(doc.output('arraybuffer'));
}
