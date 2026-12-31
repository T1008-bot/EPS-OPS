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
  const detail={labels:['Matr.','Nom et prénom','Fonction',...labels,'Observation'],
    widths:[16,47,33,20,16,16,10,17,16,16,22,48],first:3,net:10};
  const summary={labels:['Service','Groupe ou site','Effectif',...labels,'Bases²'],
    widths:[42,50,16,22,19,18,11,19,17,17,30,16],first:2,net:10};
  const spend={labels:['Réf.','Libellé','Fournisseur','Montant','Observation','Facture'],
    widths:[15,76,46,27,73,40],first:3,net:3};
  const blank=a=>a.filter(r=>annual?!+r.salaire_base:r.salaire_base==null).length;
  const expenses=extra?groups342(extra).map(g=>({...g,total:g.items.reduce((a,r)=>a+Math.round((parseMoney342(r.montant)||0)*100),0)/100})):[];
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
      const w=table.widths[j],r=j>=table.first&&(table===summary||j<=table.net);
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
    let x=left,h=total?8:subtotal?6.2:table===spend?5.45:5.8;
    for(let j=0;j<values.length;j+=j===0?span:1){
      const w=j===0?table.widths.slice(0,span).reduce((a,b)=>a+b,0):table.widths[j];
      const num=j>=table.first&&(table===summary||j<=table.net);
      const strong=bold||j===table.net||j===1;
      let sz=bold?8.4:num?8.1:j===1?8.2:7.7;
      const v=clean(values[j]);
      doc.setFont('helvetica',strong?'bold':'normal').setFontSize(sz);
      if(num&&doc.getTextWidth(v)>w-2.5)sz=Math.max(6,(w-2.5)*sz/doc.getTextWidth(v));
      doc.setFontSize(sz);
      const lines=doc.splitTextToSize(v,w-2.55);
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
  if(extra){
    if(y+27>bottom)pageStart(true);
    y+=3;banner('Dépenses et prévisions hors paie');
    for(const [title,v] of [['Dépenses particulières',expenseTotal],[provisionLabel342(extra),parseMoney342(extra.provision)]]){
      text(title,left+1.5,y+5,9,true,NAVY);text(money(v),right-1.5,y+5,9,true,TEAL,'right');y+=7.5;line(y);
    }
  }
  function payTotal(label,a,kind){
    return cells([label+'   ·   '+a.length+' pers.','','',...stats(a),''],kind,3);
  }
  for(const s of selected){
    section(detail,s.title,cap(s.people),s.tint);
    for(const b of s.blocks){
      const lines=b.people.map(r=>cells([r.matricule,r.nom,r.fonction||(b.key==='drivers'?'Chauffeur':''),
        ...fields.map(k=>money(r[k])),r.observation]));
      if(s.blocks.length>1)lines.push(payTotal('Sous-total  ·  '+b.title,b.people,'sub'));
      if(b===s.blocks.at(-1))lines.push(payTotal('TOTAL  ·  '+s.title,s.people,'total'));
      printRows(lines,b.title);
    }
  }
  if(extra){
    section(spend,'Dépenses particulières','Hors paie    /    '+money(expenseTotal)+' MRU',TEAL);
    for(const g of expenses){
      const lines=g.items.map(r=>cells([r.code==='t5'?'T5':r.code==='magam'?'ETS':'',r.libelle,r.fournisseur,money(parseMoney342(r.montant)),r.note,invoiceLabel342(r)]));
      lines.push(cells(['Sous-total','','',money(g.total),'',''],'sub',3));
      if(g===expenses.at(-1))lines.push(cells(['TOTAL DES DÉPENSES PARTICULIÈRES','','',money(expenseTotal),'',''],'total',3));
      printRows(lines,g.label);
    }
  }
  for(let i=1;i<=page;i++){
    doc.setPage(i);line(H-11);
    text('EPS OPERATIONS    /    CONFIDENTIEL    /    MRU',left,H-6.5,7.5,true,GRAY);
    text('¹ Jours retenus et retenues pour absences et mises à pied.    ² Bases manquantes ou nulles.',W/2,H-6.5,7.3,false,GRAY,'center');
    text(i+' / '+page,right,H-6.5,8,true,GRAY,'right');
  }
  return new Uint8Array(doc.output('arraybuffer'));
}
