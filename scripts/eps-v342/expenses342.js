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
    ['ville','Salaire NKC ville (particulier)'],
    ['asecna','Salaire ASECNA (particulier)'],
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

// La colonne de contact est lue en texte. Les anciens classeurs utilisent
// le même séparateur pour la fonction, le téléphone et le mode de paiement.
function expContact346(raw){
  const parts=String(raw??'').split('·').map(v=>v.trim()).filter(Boolean);
  const i=parts.findIndex(s=>/^([0-9]{8}|[+]?[0-9]{9,15})$/.test(s.replace(/[\s().-]+/g,'')));
  const tel=i===-1?'':parts.splice(i,1)[0];
  return {tel,note:parts.join(' · '),index:i};
}

function expNote346(raw,note,tel){
  const original=expContact346(raw);
  note=String(note??'').trim();
  // Un effacement de la colonne dans Excel ne doit pas faire disparaître le numéro.
  if(tel==null&&expContact346(note).tel)return note;
  const phone=String(tel??'').trim()||original.tel;
  if(phone&&expContact346(phone).tel!==phone)throw Error('Vérifiez le numéro de téléphone.');
  if(note===original.note&&phone===original.tel)return String(raw??'');
  if(!phone)return note;
  const parts=note.split('·').map(s=>s.trim()).filter(Boolean);
  if(!parts.includes(phone))parts.splice(original.index===-1?parts.length:original.index,0,phone);
  return parts.join(' · ');
}

function parseMoney342(x){
  const v=String(x??'').replace(/\s/g,'').replace(',','.');
  if(!v)return null;
  if(!/^\d{1,12}(\.\d{1,2})?$/.test(v))throw Error("Saisissez un montant positif avec deux décimales au maximum.");
  return Number(v);
}

const libellePrevision356="Prévisions heures supplémentaires";
function provisionLabel342(d){return libellePrevision356+" · Manutention · "+period342(d.mois,1)}

function invoiceLabel342(x){
  return x.facture?("N° interne "+x.facture+" · "+({a_payer:'à payer',payee:'payée',annulee:'annulée'}[x.statut]||x.statut||'')):x.facturable?"À renseigner":"";
}

// Même base de calcul pour le classeur et le PDF. Dans la rubrique Autres, seul
// le montant prévu entre dans le total. Les paiements diminuent le reste dû.
function expenseGroups345(d){
  const cents=v=>Math.round((parseMoney342(v)??0)*100);
  return groups342(d).map(g=>{
    const planned=g.key==='autres';
    const amount=g.items.reduce((n,x)=>n+cents(x.montant),0);
    const paid=planned?g.items.reduce((n,x)=>n+cents(x.realise),0):0;
    return {...g,planned,total:amount/100,paid:paid/100,balance:(amount-paid)/100};
  });
}

// Un transport validé des agents en renfort est déjà inclus dans le complément
// enregistré. Seule cette part change de colonne, à raison de 100 MRU par transport.
function transports359(r,heures){
  const groupe=String(r.groupe||'').trim(),poste=String(r.fonction||'').trim();
  if(!/^chauffeurs?$/i.test(groupe)&&!/^chauffeur\b/i.test(poste))return 0;
  let valide=0,transports=0;
  for(const h of heures){
    if(h.statut!=='valide'||String(h.matricule)!==String(r.cle))continue;
    const cents=centimes359(Number(h.montant));
    valide+=cents;
    if(cents<=0||cents%10000!==0)continue;
    const motif=String(h.motif||'').split('\n')[0];
    if(!/\btransport(?:s)?\b.*\brenforts?\b/i.test(motif))continue;
    const tarif=motif.match(/(\d+)\s*[×x]\s*(\d+)/i);
    if(tarif&&(+tarif[2]!==100||+tarif[1]*10000!==cents))continue;
    transports+=cents;
  }
  return valide<=centimes359(Number(r.prime||0))?transports/100:0;
}

// Solde du mois en MRU. La prévision des heures figure à part et n’entre qu’une fois dans le solde.
function centimes359(valeur){
  const cents=Number.isFinite(valeur)?Math.round(valeur*100):NaN;
  if(!Number.isSafeInteger(cents))throw Error('Montant du récapitulatif indisponible ou hors limites.');
  return cents;
}
function depensesCentimes359(salaires,prevision,depenses){
  const total=centimes359(salaires)+centimes359(prevision)+centimes359(depenses);
  if(!Number.isSafeInteger(total))throw Error('Total des dépenses hors limites.');
  return total;
}
function totalDepenses359(salaires,prevision,depenses){
  return depensesCentimes359(salaires,prevision,depenses)/100;
}
function solde355(salaires,prevision,depenses,alimentations){
  const solde=centimes359(alimentations)-depensesCentimes359(salaires,prevision,depenses);
  if(!Number.isSafeInteger(solde))throw Error('Solde hors limites.');
  return solde/100;
}
function sensSolde355(valeur){
  return valeur>0?'Excédent':valeur<0?'Reste à financer':'Équilibre';
}
function montantSolde355(solde){
  return solde.toLocaleString('fr-FR',{signDisplay:'exceptZero',minimumFractionDigits:Number.isInteger(solde)?0:2,maximumFractionDigits:2});
}

function expensesSheet342(wb,d){
  const name="Dépenses particulières",navy='132E4B',blue='195B9D',teal='006453',white='FFFFFF',muted='465F75',light='E6F2FF',green='DDF3EC';
  const mr='#,##0.00;[Red](#,##0.00);0.00';
  const sh=wb.addWorksheet(name,{properties:{tabColor:{argb:'FF096558'}},views:[{state:'frozen',ySplit:4,showGridLines:false,zoomScale:85,topLeftCell:'A5'}],
    pageSetup:{paperSize:9,orientation:'landscape',fitToPage:false,scale:78,horizontalCentered:true,margins:{left:.22,right:.22,top:.28,bottom:.42,header:.1,footer:.19}},
    headerFooter:{oddFooter:'&L&8EPS OPERATIONS   /   CONFIDENTIEL&R&8Page &P / &N'}});
  [7,46,25,19,42,23].forEach((w,j)=>sh.getColumn(j+1).width=w);
  sh.getColumn(7).hidden=true;sh.getCell('G1').value='DEP342|'+d.mois+'|'+d.revision;
  const cell=(i,j,value,bg,ink,bold=false,size=11,align='left',end=j)=>{
    if(end>j)sh.mergeCells(i,j,i,end);
    const c=sh.getCell(i,j);c.value=value;c.font={name:'Calibri',bold,size,color:{argb:'FF'+ink}};
    c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF'+bg}};
    c.alignment={vertical:'middle',horizontal:align,indent:align==='center'?0:1,wrapText:align==='left',shrinkToFit:align!=='left'};
    if(align==='right')c.numFmt=mr;return c;
  };
  const label=(i,str,bg,ink,size,h,bold=true)=>{cell(i,1,str,bg,ink,bold,size,'left',6);sh.getRow(i).height=h};
  label(1,'EPS OPERATIONS      /      COMPTABILITÉ                                           CONFIDENTIEL     •     MRU',navy,'A8D5FF',10,20);
  label(2,name+'     /     '+period342(d.mois),navy,white,18,31);
  label(3,'Hors paie     ·     Le total inclut le budget prévu des autres dépenses. Les montants réalisés réduisent le reste à réaliser.',blue,white,11,22);
  label(4,'Modifiez les cellules bleu clair puis réimportez le classeur dans EPS. Les factures sont mises à jour après validation dans EPS.',light,blue,10,22,false);
  const refs=[],groups=expenseGroups345(d);
  // Les changements de rubrique portent leurs propres en-têtes, car les colonnes
  // C, D et F ne jouent pas le même rôle dans la dernière partie du tableau.
  const wrap=(s,n)=>String(s||'').split(/\r?\n/).reduce((h,t)=>h+Math.max(1,Math.ceil(t.length/n)),0);
  let i=5,sum=0,height=0;
  const newPage=()=>{sh.getRow(i-1).addPageBreak();height=0};
  const pageHeight=565;
  for(const [idx,g] of groups.entries()){
    const rows=g.items.map(x=>{
      const invoice=g.planned?'':invoiceLabel342(x);
      const lines=Math.max(wrap(x.libelle,37),wrap(x.note,34),g.planned?1:wrap(x.fournisseur,20),wrap(invoice,18));
      return {x,invoice,h:Math.min(408,Math.max(22,lines*15+5))};
    });
    const last=idx===groups.length-1;
    const groupHeight=rows.reduce((a,r)=>a+r.h,0)+69+(last?30:0);
    if(height&&(g.planned||height+8+groupHeight>pageHeight))newPage();
    if(height){sh.getRow(i++).height=8;height+=8}
    const headers=(suite=false)=>{
      const editable=g.key==='bagagiste'&&!suite;
      if(editable)sh.getCell(i,7).value='TITRE342';
      label(i++,g.label+(suite?'  ·  suite':''),editable?'D1E8FF':blue,editable?navy:white,11,24);
      const cols=g.planned?['N°','Désignation','Réalisé (MRU)','Prévu (MRU)','Téléphone ou observation','Reste à réaliser (MRU)']:
        ['N°','Libellé','Fournisseur','Montant (MRU)','Fonction, téléphone ou mode de paiement','Facture dans EPS'];
      cols.forEach((v,j)=>cell(i,j+1,v,'DCE8F3',navy,true,10,'center'));
      sh.getRow(i++).height=22;height+=46;
    };
    headers();
    const begin=i;
    for(const [j,{x,invoice,h}] of rows.entries()){
      const reserve=j===rows.length-1?23+(last?30:0):0;
      if(j&&height+h+reserve>pageHeight){newPage();headers(true)}
      const bg=j%2?'F4F7FA':white,amt=parseMoney342(x.montant);
      const locked=!!x.facture&&x.statut!=='a_payer',editable=x.code==='pneus'&&!x.fournisseur;
      cell(i,1,j+1,bg,muted,false,10,'center');
      cell(i,2,x.libelle,light,blue,true);
      cell(i,4,amt,locked?bg:light,locked?muted:blue,true,11,'right');
      cell(i,5,x.note||'',light,blue,false,10);
      if(g.planned){
        const paid=parseMoney342(x.realise);
        cell(i,3,paid,light,blue,false,11,'right');
        const balance=amt==null&&paid==null?'':(Math.round((amt||0)*100)-Math.round((paid||0)*100))/100;
        cell(i,6,{formula:`IF(COUNT(C${i}:D${i})=0,"",ROUND(D${i}-C${i},2))`,result:balance},bg,teal,true,11,'right');
      }else{
        cell(i,3,x.fournisseur||'',editable?'FFF0D6':bg,editable?'874408':muted);
        cell(i,6,invoice,bg,muted,false,10);
      }
      sh.getCell(i,7).value=x.code;
      sh.getRow(i++).height=h;height+=h;
    }
    sum+=Math.round(g.total*100);refs.push('D'+i);
    const subtotal=(col,j,result)=>cell(i,j,{formula:`ROUND(SUM(${col}${begin}:${col}${i-1}),2)`,result},green,teal,true,11,'right');
    cell(i,1,'Sous-total',green,teal,true,11,'left',g.planned?2:3);
    subtotal('D',4,g.total);
    if(g.planned){
      subtotal('C',3,g.paid);subtotal('F',6,g.balance);
      cell(i,5,'',green,teal);
    }else cell(i,5,'',green,teal,false,10,'left',6);
    sh.getRow(i++).height=23;height+=23;
  }
  if(!refs.length)throw Error('Aucune rubrique de dépenses disponible.');
  const total=sum/100,at=i;
  cell(i,1,'TOTAL DES DÉPENSES PARTICULIÈRES',navy,white,true,12,'left',3);
  cell(i,4,{formula:`ROUND(SUM(${refs.join(',')}),2)`,result:total},teal,white,true,12,'right');
  cell(i,5,'Hors paie  ·  Autres dépenses au montant prévu',navy,white,true,10,'left',6);
  sh.getRow(i).height=30;
  sh.pageSetup.printArea=`A1:F${i}`;sh.pageSetup.printTitlesRow='1:4';
  return {totalRef:`'${name}'!D${at}`,total,provisionRef:null,provision:parseMoney342(d.provision),label:provisionLabel342(d)};
}

// Instantané du suivi récupéré avec la paie. Les cellules Réalisé sont
// informatives : aucune confirmation de paiement lors d'un import Excel.
function indexSuivi362(data){
  const index=(items,key)=>new Map(Array.isArray(items)
    ?items.map(x=>[String(x[key]),x]):Object.entries(items||{}));
  return {salaires:index(data.salaires,'cle'),depenses:index(data.depenses,'code')};
}

function paiementExport362(s,amount,salary){
  const cents=centimes359(Number(s?.realise??0)),due=centimes359(Number(amount||0));
  const conflit=!!s?.conflit||cents<0||cents>0&&(cents>due||salary&&cents!==due);
  const suivi=[conflit?'Montant modifié après paiement · à vérifier':'',s?.observation].filter(Boolean).join(' · ');
  return {realise:conflit?0:cents/100,conflit,suivi};
}

function depensesExport362(d,suivi){
  return groups342(d).map(g=>{
    const items=g.items.map(x=>{
      const prevu=parseMoney342(x.montant);
      const status=x.statut==='payee'?{realise:prevu}:x.statut==='annulee'?{realise:0}:suivi.depenses.get(String(x.code))||x;
      const suiviLigne=paiementExport362(status,prevu,false);
      const contact=expContact346(x.note);
      const detail=[x.fournisseur,invoiceLabel342(x),contact.note,suiviLigne.suivi].filter(Boolean).join(' · ');
      const solde=(centimes359(prevu??0)-centimes359(suiviLigne.realise))/100;
      return {...x,...suiviLigne,prevu,contact,detail,solde};
    });
    const sum=k=>items.reduce((v,x)=>v+centimes359(x[k]??0),0)/100;
    return {...g,items,total:sum('prevu'),paid:sum('realise'),balance:sum('solde')};
  });
}

function bilanExport362(salaries,groups,avecAnnulees=false){
  let lignes=0,soldes=0,total=0,paid=0;
  const add=(value,done)=>{
    const prevu=centimes359(value||0),realise=centimes359(done||0);
    if(prevu<=0)return;
    lignes++;if(prevu===realise)soldes++;
    total+=prevu;paid+=realise;
  };
  for(const row of salaries)add(row.net,row.realise);
  for(const group of groups)for(const x of group.items)if(avecAnnulees||x.statut!=='annulee')add(x.prevu,x.realise);
  const ratio=total?Math.round(1000*paid/total)/1000:0;
  return {soldes,lignes,prevu:total/100,realise:paid/100,reste:(total-paid)/100,taux:paid<total?Math.min(.999,ratio):ratio};
}

// Un format commun aux dépenses avec ou sans facture. Les repères masqués
// permettent de relire le modèle sans dépendre de l'ordre des rubriques.
function expensesSheet362(wb,d,suivi){
  const name="Dépenses particulières",navy='132E4B',blue='195B9D',teal='006453',white='FFFFFF',light='E6F2FF',green='DDF3EC';
  const sh=wb.addWorksheet(name,{properties:{tabColor:{argb:'FF096558'}},views:[{state:'frozen',ySplit:5,showGridLines:false,zoomScale:85,topLeftCell:'A6'}],
    pageSetup:{paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0,horizontalCentered:true,margins:{left:.22,right:.22,top:.28,bottom:.42,header:.1,footer:.19}},
    headerFooter:{oddFooter:'&L&8EPS OPERATIONS   /   CONFIDENTIEL&R&8Page &P / &N'}});
  [57,21,21,25,26].forEach((w,j)=>sh.getColumn(j+1).width=w);
  sh.getColumn(7).hidden=true;sh.getCell('G1').value='DEP362|'+d.mois+'|'+d.revision;
  const cell=(i,j,v,bg,ink,bold=true,size=11,align='left',end=j)=>{
    if(end>j)sh.mergeCells(i,j,i,end);
    const c=sh.getCell(i,j);c.value=v;c.font={name:'Calibri',bold,size,color:{argb:'FF'+ink}};
    c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF'+bg}};
    c.alignment={vertical:'middle',horizontal:align,indent:align==='center'?0:1,wrapText:align==='left',shrinkToFit:align!=='left'};
    if(align==='right')c.numFmt='#,##0.00;[Red](#,##0.00);0';return c;
  };
  let i=1;
  const label=(s,bg,ink,size,h,bold=true)=>{cell(i,1,s,bg,ink,bold,size,'left',5);sh.getRow(i++).height=h};
  label('EPS OPERATIONS      /      COMPTABILITÉ                                           CONFIDENTIEL     •     MRU',navy,'A8D5FF',10,20);
  label(name+'     /     '+period342(d.mois),navy,white,18,31);
  label('Reste à réaliser = prévu moins réalisé. Les paiements sont confirmés uniquement dans le suivi de paie EPS.',blue,white,11,22);
  label('Cellules bleu clair modifiables. Les montants réalisés et les observations de suivi ne sont pas réimportés.',light,blue,10,22,false);
  ['Désignation','Prévu','Réalisé','Reste à réaliser','Téléphone'].forEach((v,j)=>cell(i,j+1,v,'DCE8F3',navy,true,11,'center'));
  sh.getRow(i++).height=24;
  const groups=depensesExport362(d,suivi),refs=[],annulees=[];
  const totals=(title,values,range,bg,fg,h)=>{
    cell(i,1,title,bg,fg);
    ['B','C','D'].forEach((col,j)=>cell(i,j+2,{formula:'ROUND(SUM('+range(col)+'),2)',result:values[j]},bg,fg,true,11,'right'));
    cell(i,5,'',bg,fg);sh.getRow(i++).height=h;
  };
  const height=(s,w)=>Math.min(400,Math.max(22,6+15*String(s||'').split('\n').reduce((n,t)=>n+Math.max(1,Math.ceil(t.length/w)),0)));
  for(const g of groups){
    const edit=g.key==='bagagiste';
    if(edit)sh.getCell(i,7).value='TITRE342';
    label(g.label,edit?'D1E8FF':blue,edit?navy:white,11,24);
    const begin=i;
    for(const [j,x] of g.items.entries()){
      const bg=j%2?'F4F7FA':white,locked=!!x.facture&&x.statut!=='a_payer';
      if(x.statut==='annulee')annulees.push(i);
      cell(i,1,x.libelle,light,blue);
      cell(i,2,x.prevu,locked?bg:light,locked?navy:blue,true,11,'right');
      cell(i,3,x.realise,bg,navy,true,11,'right');
      cell(i,4,{formula:'ROUND(B'+i+'-C'+i+',2)',result:x.solde},x.solde?bg:green,x.solde?'874408':teal,true,11,'right');
      cell(i,5,x.contact.tel,light,blue,false,11,'center').numFmt='@';
      sh.getCell(i,7).value=x.code;sh.getRow(i++).height=height(x.libelle,47);
      if(x.detail)label(x.detail,bg,x.conflit?'874408':'465F75',10,height(x.detail,125),false);
    }
    refs.push(i);
    totals('Sous-total',[g.total,g.paid,g.balance],col=>col+begin+':'+col+(i-1),green,teal,24);
  }
  if(!refs.length)throw Error('Aucune rubrique de dépenses disponible.');
  const {prevu:total,realise,reste}=bilanExport362([],groups,true),at=i;
  totals('TOTAL DES DÉPENSES PARTICULIÈRES',[total,realise,reste],col=>refs.map(n=>col+n).join(','),navy,white,30);
  sh.pageSetup.printArea='A1:E'+at;sh.pageSetup.printTitlesRow='1:5';
  const totalRef="'"+name+"'!B"+at;
  const actifRef=totalRef+annulees.map(n=>"-'"+name+"'!B"+n).join('');
  return {groups,totalRef,actifRef,paidRef:"'"+name+"'!C"+at,total,provisionRef:null,provision:parseMoney342(d.provision),label:provisionLabel342(d)};
}
