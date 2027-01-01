function createPaie341(ExcelJS,rows,params,helpers){
  const {annual,period,scope}=params, {groupOf,sectionOf,sectionList,siteOf,statusOf}=helpers;
  const safeText=v=>String(v??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
  // Les téléphones sont des chaînes. Conserver les zéros initiaux, indicatifs et séparateurs.
  const phone=r=>safeText(r.tel??r.telephone??helpers.phoneOf?.(r)).trim().replace(/\s+\/\s+/g,'\n');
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
  const groups=new Map();
  for(const x of rows){
    const block=sectionOf(x), label=safeText(groupOf(x)||siteOf(x.site)||'Sans équipe').trim()||'Sans équipe';
    const ix=sectionList.findIndex(b=>b[0]===block);
    const token=JSON.stringify([block,label]);
    if(!groups.has(token))groups.set(token,{block,ix,label,people:[]});
    groups.get(token).people.push(x);
  }
  const teams=Array.from(groups.values()).sort((a,b)=>a.ix-b.ix||Number(/^Superviseurs/.test(b.label))-Number(/^Superviseurs/.test(a.label))||cmp(a.label,b.label));
  const cut=(s,n)=>s.slice(0,n).replace(/[\ud800-\udbff]$/,'').trim().replace(/'+$/,'');
  const clean=s=>safeText(s).normalize('NFC').replace(/[\\/:*?"<>|\[\]]/g,' ').replace(/\s+/g,' ').trim().replace(/^'+|[. ']+$/g,'')||'Équipe';
  for(const t of teams){
    t.title=t.block==='nett'&&/^Équipe\s+\d/i.test(t.label)?t.label.replace(/^Équipe/i,'Nettoyage'):t.label;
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
  function band(s,r,l,h,text,bg,ink=WHITE,size=10,bold=true,align='left',wrap=false){
    if(l<h)s.mergeCells(r,l,r,h);
    const v=s.getCell(r,l);v.value=text;paint(v,bg,ink,bold,size,align,wrap);return v
  }
  function header(wb,name,kind,widths,title,caption,tint,items,lines,stats,groups,metadata=widths.length+1){
    const n=widths.length,last=col(n),endrow=lines+9;
    const sh=wb.addWorksheet(name,{properties:{tabColor:color(tint)},
      // L'ouverture des feuilles de détail doit toujours partir de la première cellule.
      views:[kind.startsWith('PAIE')?{state:'normal',showGridLines:false,zoomScale:85,activeCell:'A1'}:
        {state:'frozen',xSplit:2,ySplit:8,showGridLines:false,zoomScale:85,topLeftCell:'C9',activeCell:'C9'}],
      pageSetup:{paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:lines<=38?1:0,
        horizontalDpi:300,verticalDpi:300,horizontalCentered:true,margins:{left:.22,right:.22,top:.28,bottom:.42,header:.1,footer:.19}},
      headerFooter:{oddFooter:'&L&8EPS OPERATIONS   /   CONFIDENTIEL&C&8'+dates+'&R&8Page &P / &N'}});
    widths.forEach((w,i)=>sh.getColumn(i+1).width=w);
    sh.pageSetup.printArea=`A1:${last}${endrow+2}`;
    sh.pageSetup.printTitlesRow='1:8';
    const meta=sh.getColumn(metadata);meta.hidden=true;meta.width=14;
    sh.getCell(1,metadata).value=`EPS341|${kind}|${annual?'A':'M'}|${start}|${end}`;
    sh.getCell(8,metadata).value='Clé';
    const split=n-4;
    band(sh,1,1,split,'EPS OPERATIONS      /      RESSOURCES HUMAINES',NAVY,'A8D5FF',10);
    band(sh,1,split+1,n,'CONFIDENTIEL     •     MRU',NAVY,'CDE0F3',10,true,'right');
    band(sh,2,1,split,title,NAVY,WHITE,18,true,'left',title.length>51);
    band(sh,2,split+1,n,tag,NAVY,WHITE,15,true,'right');
    band(sh,3,1,split,caption,tint,WHITE,11);
    band(sh,3,split+1,n,dates,tint,WHITE,11,true,'right');
    const blocks=n<=10?[1,3,5,7,n+1]:[1,4,7,10,n+1];
    stats.forEach(([lab,val,fmt],i)=>{
      const l=blocks[i],h=blocks[i+1]-1;
      band(sh,4,l,h,lab,i===3?MINT:PALE,i===3?TEAL:GRAY,9,true,'center');
      const c=band(sh,5,l,h,val,i===3?MINT:PALE,i===3?TEAL:NAVY,16,true,'center');c.numFmt=fmt||count;
    });
    for(const [lo,hi,label,bg] of groups)band(sh,7,lo,hi,label,bg||tint,WHITE,9.5,true,'center');
    items.forEach((x,i)=>{const c=sh.getCell(8,i+1);c.value=x;paint(c,'DCE8F3',NAVY,true,10,'center',true)});
    [21,title.length>51?50:32,22,19,25,6,19,34].forEach((v,i)=>sh.getRow(i+1).height=v);
    if(kind==='TOTAL')sh.autoFilter=`A8:${last}${endrow-1}`;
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
  /* DÉTAIL PAR SERVICE */
  const layout=payrollLayout343();
  async function build(mode='book'){
    if(mode!=='book')throw Error('Format inconnu.');
    const wb=new ExcelJS.Workbook();
    wb.creator='EPS OPERATIONS';wb.title=`Paie ${tag} · ${scope}`;wb.subject=dates;
    wb.calcProperties.fullCalcOnLoad=true;
    services342(wb,layout,params.expenses);
    // ExcelJS ajoute le $ des colonnes. Fixer également les lignes pour que
    // Calc et Excel respectent la zone imprimable et excluent le détail RH.
    wb.eachSheet(sh=>{
      const page=sh.pageSetup;
      if(page.printArea)page.printArea=page.printArea.replace(/([A-Z]+)(\d+)/g,(_,c,r)=>c+'$'+r);
    });
    const bytes=new Uint8Array(await wb.xlsx.writeBuffer());
    if(bytes.length<4||bytes[0]!==80||bytes[1]!==75)throw Error('Le classeur n’a pas pu être créé.');
    return bytes;
  }
  const output=`EPS_Paie_${prefix}_${cut(clean(scope),42)}`;
  return {teams,dates,tag,prefix,output,build,services:layout.selected.length,pdf:()=>pdf343(layout,params.expenses)};
}
