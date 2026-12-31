function period342(month,offset=0){
  const d=new Date(month+'T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+offset);
  return d.toLocaleDateString('fr-FR',{month:'long',year:'numeric',timeZone:'UTC'});
}

function titreParticulier343(titre){
  // Normaliser les titres livrés par les versions précédentes, y compris à la réimportation.
  // Les autres titres personnalisés par la comptabilité restent inchangés.
  const standard=/^salaire\s+(?:bagagiste|maintenance|manutention)(?:\s*\(\s*particulier\s*\))?$/i;
  return standard.test(String(titre??'').trim())?'Salaire manutention (particulier)':titre;
}

function groups342(d){
  const labels=new Map([
    ['bagagiste',titreParticulier343(d.titre)],
    ['nettoyage','Salaire nettoyage (particulier)'],
    ['asecna','Salaire ASECNA (particulier)'],
    ['ville','Salaire NKC ville (particulier)'],
    ['autres','Autres dépenses']
  ]);
  // Toute rubrique supplémentaire du modèle doit entrer dans le détail et les totaux.
  const byKey=new Map();
  for(const x of d.lignes){
    if(!labels.has(x.rubrique))labels.set(x.rubrique,x.rubrique||'Sans rubrique');
    if(!byKey.has(x.rubrique))byKey.set(x.rubrique,[]);
    byKey.get(x.rubrique).push(x);
  }
  return [...labels].filter(([key])=>byKey.has(key)).map(([key,label])=>({key,label,items:byKey.get(key)}));
}

function parseMoney342(x){
  const v=String(x??'').replace(/\s/g,'').replace(',','.');
  if(!v)return null;
  if(!/^\d{1,12}(\.\d{1,2})?$/.test(v))throw Error("Saisissez un montant positif avec deux décimales au maximum.");
  return Number(v);
}

function provisionLabel342(d){return "Prévision des heures supplémentaires de manutention · "+period342(d.mois,1)}

function invoiceLabel342(x){
  return x.facture?("N° interne "+x.facture+" · "+({a_payer:'à payer',payee:'payée',annulee:'annulée'}[x.statut]||x.statut||'')):x.facturable?"À renseigner":"";
}

function expensesSheet342(wb,d){
  const name="Dépenses particulières",navy='132E4B',blue='195B9D',teal='006453',white='FFFFFF',muted='465F75',light='E6F2FF',green='DDF3EC';
  const mr='#,##0.00;[Red](#,##0.00);"-"';
  const sh=wb.addWorksheet(name,{properties:{tabColor:{argb:'FF096558'}},views:[{state:'frozen',ySplit:6,showGridLines:false,zoomScale:85,topLeftCell:'A7'}],
    pageSetup:{paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:1,horizontalCentered:true,margins:{left:.22,right:.22,top:.28,bottom:.42,header:.1,footer:.19}},
    headerFooter:{oddFooter:'&L&8EPS OPERATIONS   /   CONFIDENTIEL&R&8Page &P / &N'}});
  [10,42,26,20,38,21].forEach((w,j)=>sh.getColumn(j+1).width=w);
  sh.getColumn(7).hidden=true;sh.getCell('G1').value='DEP342|'+d.mois+'|'+d.revision;
  const cell=(i,j,value,bg,ink,bold=false,size=11,align='left',end=j)=>{
    if(end>j)sh.mergeCells(i,j,i,end);
    const c=sh.getCell(i,j);c.value=value;c.font={name:'Calibri',bold,size,color:{argb:'FF'+ink}};
    c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF'+bg}};
    c.alignment={vertical:'middle',horizontal:align,indent:align==='center'?0:1,wrapText:align==='left',shrinkToFit:align!=='left'};
    if(j===4&&align==='right')c.numFmt=mr;return c;
  };
  const label=(i,str,bg,ink,size,h,bold=true)=>{cell(i,1,str,bg,ink,bold,size,'left',6);sh.getRow(i).height=h};
  label(1,'EPS OPERATIONS      /      COMPTABILITÉ                                           CONFIDENTIEL     •     MRU',navy,'A8D5FF',10,21);
  label(2,name+'     /     '+period342(d.mois),navy,white,18,34);
  label(3,'Dépenses diverses     ·     Les intitulés des rubriques ne modifient pas les salaires.',blue,white,11,23);
  label(4,'Saisissez les montants en bleu clair puis réimportez le classeur dans EPS. La facturation intervient uniquement après validation dans EPS.',light,blue,10,23,false);
  sh.getRow(5).height=6;
  ['Réf.','Libellé','Fournisseur','Montant (MRU)','Observation','Facture dans EPS'].forEach((v,i)=>cell(6,i+1,v,'DCE8F3',navy,true,10,'center'));
  sh.getRow(6).height=24;
  const refs=[];let i=7,sum=0;
  for(const g of groups342(d)){
    if(i>7)sh.getRow(i++).height=8;
    if(g.key==='bagagiste')sh.getCell(i,7).value='TITRE342';
    label(i++,g.label,g.key==='bagagiste'?'D1E8FF':blue,g.key==='bagagiste'?navy:white,11,24);
    const begin=i;let subtotal=0;
    for(const x of g.items){
      const bg=i%2?white:'F4F7FA',amt=parseMoney342(x.montant);
      const locked=!!x.facture&&x.statut!=='a_payer',editable=x.code==='pneus'&&!x.fournisseur;
      const ref=x.code==='t5'?'T5':x.code==='magam'?'ETS':'';
      cell(i,1,ref,bg,muted,false,10,'center');
      cell(i,2,x.libelle,light,blue,true);
      cell(i,3,x.fournisseur||'',editable?'FFF0D6':bg,editable?'874408':muted);
      cell(i,4,amt,locked?bg:light,locked?muted:blue,true,11,'right');
      cell(i,5,x.note||'',light,blue,false,10);
      cell(i,6,invoiceLabel342(x),bg,muted,false,10);
      sh.getCell(i,7).value=x.code;
      sh.getRow(i).height=Math.max(30,Math.ceil(x.libelle.length/33)*15+6,Math.ceil((x.note||'').length/31)*14+6);
      subtotal+=Math.round((amt||0)*100);i++;
    }
    sum+=subtotal;refs.push('D'+i);
    cell(i,1,'Sous-total',green,teal,true,11,'left',3);
    cell(i,4,{formula:`ROUND(SUM(D${begin}:D${i-1}),2)`,result:subtotal/100},green,teal,true,11,'right');
    cell(i,5,'',green,teal,false,10,'left',6);sh.getRow(i++).height=23;
  }
  if(!refs.length)throw Error('Aucune rubrique de dépenses disponible.');
  const total=sum/100,at=i;
  cell(i,1,'TOTAL DES DÉPENSES PARTICULIÈRES',navy,white,true,12,'left',3);
  cell(i,4,{formula:`ROUND(SUM(${refs.join(',')}),2)`,result:total},teal,white,true,12,'right');
  cell(i,5,'Hors paie',navy,white,true,10,'left',6);
  sh.getRow(i++).height=27;
  label(i++,'ETS Magam · Deux rotations par semaine au contrat. Le passage est actuellement prévu le dimanche. Tarif par rotation à préciser.','EDF3F9',muted,10,23,false);
  label(i++,'Manutention · Les agents de renfort sont payés à la fin de leur service. La provision du mois suivant reste à part.','EDF3F9',muted,10,23,false);
  sh.pageSetup.printArea=`A1:F${i-1}`;sh.pageSetup.printTitlesRow='1:6';
  return {totalRef:`'${name}'!D${at}`,total,provisionRef:null,provision:parseMoney342(d.provision),label:provisionLabel342(d)};
}
