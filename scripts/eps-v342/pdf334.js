function formulaire333(p,fields){
 if(!fields.length)return p;
 const api=p.internal,events=api.events,scale=api.scaleFactor;
 if(!events||!api.newAdditionalObject||!api.write)throw Error('Lecteur PDF incompatible. Actualisez EPS.');
 const ref=o=>o.objId+' 0 R';
 const hex=s=>'<FEFF'+Array.from(String(s).split(''),c=>c.charCodeAt(0).toString(16).padStart(4,'0')).join('')+'>';
 const fmt=x=>Number(x.toFixed(3));
 const q=x=>fmt(x*scale);
 let widgets=[],font=null;
 events.subscribe('buildDocument',()=>{widgets=[];font=null});
 events.subscribe('putPage',page=>{
   const list=fields.filter(f=>f.page===page.pageNumber);
   if(!list.length)return;
   if(!font){
    font=api.newAdditionalObject();
    font.content='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
   }
   const annots=[];
   for(const f of list){
    const obj=api.newAdditionalObject(),ap=api.newAdditionalObject();
    const y=297-f.y;
    const rect=[q(f.x),q(y-f.h),q(f.x+f.w),q(y)];
    const desc=f.kind==='Sig'?'/FT /Sig':f.kind==='Ch'?'/FT /Ch /Ff 131072 /Opt [() (OUI) (NON) (N/A)] /V () /DV ()':('/FT /Tx /Ff '+(f.multi?4096:0)+' /MaxLen '+f.max+' /V () /DV ()');
    ap.content='<< /Type /XObject /Subtype /Form /BBox [0 0 '+q(f.w)+' '+q(f.h)+'] /Resources << >> /Length 0 >>\nstream\n\nendstream';
    obj.content='<< /Type /Annot /Subtype /Widget /P '+page.objId+' 0 R /F 4 /T ('+f.key+') /TU '+hex(f.title)+' /Rect ['+rect.join(' ')+'] /BS << /W 0 >> /Border [0 0 0] /AP << /N '+ref(ap)+' >> '+desc+(f.kind==='Sig'?'':' /DA (/Helv '+(f.size||0)+' Tf 0.07 0.18 0.31 rg)')+' >>';
    annots.push(ref(obj));widgets.push(ref(obj));
   }
   api.write('/Tabs /R /Annots ['+annots.join(' ')+']');
 });
 events.subscribe('putCatalog',()=>{
  if(!widgets.length)return;
  api.write('/AcroForm << /Fields ['+widgets.join(' ')+'] /DR << /Font << /Helv '+ref(font)+' >> >> /DA (/Helv 0 Tf 0 g) '+(fields.some(f=>f.kind==='Sig')?'/SigFlags 3 ':'')+'>>');
 });
 return p;
}

function makePDF(p,d,brand,draft=false,fillable=false){
 const fields=[];
 const field=(key,title,x,y,w,h,kind='Tx',max=55,size=0,multi=false)=>{
  if(!fillable)return;
  fields.push({page:p.getNumberOfPages(),key,title,x,y,w,h,kind,max,size,multi});
 };
 const pending=fillable&&(d.people.some(x=>!x.ink)||d.type==='Z'&&d.eps&&!d.eps.ink);

 const navy='#122C50',blue='#1955A3',muted='#415D7A',green='#0A684D',line='#CEDBE9',pale='#EEF4FC',amber='#8D4700',white='#FFFFFF';
 const z=d.type==='Z',groups=checks[d.type],name=z?'Mensuel':'Night Stop';
 const txt=(v,x,y,size=10,b=false,c=navy,align='left',w=0)=>{
  v=String(v||'').replace(/\s+/g,' ').trim();p.setFont('helvetica',b?'bold':'normal');p.setFontSize(size);
  if(w&&p.getTextWidth(v)>w)p.setFontSize(size*w/p.getTextWidth(v)*.99);
  p.setTextColor(c);p.text(v,x,y,{align});
 };
 const box=(x,y,w,h,c,rad=0)=>{p.setFillColor(c);if(rad)p.roundedRect(x,y,w,h,rad,rad,'F');else p.rect(x,y,w,h,'F')};
 const rule=(y,x=13,w=184)=>{p.setDrawColor(line);p.setLineWidth(.22);p.line(x,y,x+w,y)};
 const item=(label,val,x,y,w,key='',max=40)=>{
  txt(label,x,y,8.5,false,muted);
  if(!val&&fillable&&key&&d.remise!=='pdf'){
   box(x,y+1.1,w-2,6.6,pale,0.65);field(key,label,x+.4,y+1.1,w-2.8,6.5,'Tx',max);
  }else txt(val||'—',x,y+5.7,10.5,true,navy,'left',w-2);
 };
 const date=(d.day||'').split('-').reverse().join('/'),id=d.reg||'5T-';
 function header(i){
  if(i===2)p.addPage();
  p.addImage(brand.eps,'PNG',10,8,37.2,14.6);p.addImage(brand.mai,'PNG',153,10,44,11.05);
  txt('NETTOYAGE CABINE',105,17.8,16,true,navy,'center');
  box(13,26,184,16,navy,1.5);
  if(fillable&&i===1&&(!d.reg||d.reg==='5T-')){box(16,29,36,10,white,1);field('Immatriculation','Immatriculation',17,29,34,10,'Tx',12)}
  else txt(id,17,36.4,14,true,white,'left',36);
  txt('Type '+d.type+'   /   '+name,57,36.2,12,true,white);
  if(fillable&&i===1&&!date){box(158,27.3,35,6.5,white,1);field('Jour','Date de la prestation',159,27.3,33,6.5,'Tx',10)}
  else txt(date,193,32.6,10.5,true,white,'right');
  txt('PSQ-09    ·    Annexe '+(z?3:2)+'    ·    '+i+' / 2',193,38.2,8.8,false,'#DEECFF','right');
  rule(281);
  txt('Fiche de nettoyage cabine - '+(d.flight?'Vol: '+d.flight:'Immatriculation: '+id),13,286,8.5,false,muted);
  if(draft&&!fillable)txt('BROUILLON',105,22.9,7.6,true,muted,'center');
 }
 let y;
 function zone(g,row){
  box(13,y,184,7.7,blue,1);txt(sections[g],15.8,y+5.22,10.5,true,white);
  txt((fillable?'':d.answers[g].filter(Boolean).length+' / ')+groups[g].length+' contrôle'+(groups[g].length>1?'s':''),194,y+5.1,8.9,true,white,'right');y+=7.7;
  for(const [i,l] of groups[g].entries()){
   const val=d.answers[g][i]||'—',cy=y+row/2+1.12;
   if(i%2===0)box(13,y,184,row,'#F1F6FC');
   txt(l,15.8,cy,z?9.45:9.85,false,navy,'left',158);
   p.setDrawColor(line);p.setLineWidth(.18);p.line(179,y,179,y+row);
   if(fillable&&val==='—'){
    box(179.8,y+.35,16.7,row-.7,'#FFF1D9',.6);
    field('Controle_'+(g+1)+'_'+(i+1),l,179.8,y+.35,16.7,row-.7,'Ch',3,8.5);
   }else txt(val,188,cy,9.2,true,val==='OUI'?green:val==='NON'?'#A22D25':muted,'center');
   y+=row;rule(y);
  }
  y+=4;
 }
 function obs(y0,end,lineStep=7){
  txt('Observations',13,y0,11.3,true);
  const n=Math.floor((end-y0)/lineStep);
  p.setFont('helvetica','normal');p.setFontSize(10);
  const s=p.splitTextToSize(d.notes||'',179);
  if(!d.notes&&fillable&&d.remise!=='pdf')field('Observations','Observations',13.6,y0+1.5,182,lineStep*n-1.6,'Tx',z?650:340,10,true);
  if(s.length>n)throw Error('Les observations dépassent la zone prévue. Merci de les raccourcir.');
  for(let i=0;i<n;i++){if(s[i])txt(s[i],14,y0+lineStep-1.05+i*lineStep,10);rule(y0+.1+(i+1)*lineStep)}
 }
 function sign(idx,title,y,h){
  const s=idx===-1?d.eps:d.people[idx];box(13,y,184,h,pale,1.5);
  txt(title,16,y+6,10.5,true,navy,'left',91);
  if(fillable&&!s.ink){
   const key=idx===-1?'Responsable_EPS':'Visa_'+(idx+1);
   txt('Nom et prénom',16,y+10.7,8,false,muted);
   if(s.name)txt(s.name,16,y+15.6,10,true,navy,'left',88);
   else {box(16,y+11.4,89,5.7,white,.6);field(key+'_Nom',title+' · Nom et prénom',16.6,y+11.4,88,5.7)}
   txt('Date et heure',16,y+22.2,8.5,false,muted);
   box(39.8,y+18.1,65.2,6.2,white,.6);field(key+'_Date',title+' · Date et heure',40.4,y+18.1,64,6.2,'Tx',24);
   box(108,y+2,87,h-4,white,1.1);txt('Signature',111,y+6.9,8.3,false,muted);
   rule(y+h-4.5,111,81);
   field(key+'_Signature',title+' · Signature',110,y+7.4,83,h-10,'Sig');
   return;
  }
  txt('Nom et prénom',16,y+10.7,8,false,muted);
  txt(s.name||'—',16,y+16.4,10,true,navy,'left',88);
  if(!z||s.at)txt(s.at?'Signé le '+s.at:'Date et heure',16,y+h-3.4,8.5,false,muted);
  box(108,y+2,87,h-4,white,1.1);
  txt('Signature',111,y+6.9,8.3,false,muted);
  if(s.after&&!s.ink){box(114,y+h/2-2.4,75,9.5,'#FFF1D9',1.5);txt('Signature en attente',151.5,y+h/2+3.8,10.5,true,amber,'center')}
  else if((idx===-1||!z&&idx===0)&&String(s.ink||'').startsWith('data:image/png;base64,')){
   const w=Math.min(78,(h-10)*600/192),hh=w*192/600;
   p.addImage(s.ink,'PNG',151.5-w/2,y+7+(h-9-hh)/2,w,hh,'responsableEPS','FAST');
  }
  else if(s.ink){
   const lines=unpackInk(s.ink);
   if(!lines.length)throw Error('Signature illisible');
   p.setDrawColor(navy);p.setLineWidth(.42);
   for(const path of lines){
    for(let n=1;n<path.length;n++){
     const [a,b]=path[n-1],[c,e]=path[n];
     p.line(114+a*76/960,y+8+b*(h-12)/306,114+c*76/960,y+8+e*(h-12)/306);
    }
   }
  }
  else{p.setDrawColor(line);p.line(113,y+h-7,190,y+h-7)}
 }
 p.setProperties({title:'MAI · Nettoyage cabine de type '+d.type+' · '+id,author:'EPS Opérations'});
 header(1);
 if(z&&d.eps){
  item('Type d’appareil',d.plane,13,49,64,'Appareil');
  item('Vol, si applicable',d.flight,79,49,64,'Vol',15);
  item('Agents déployés',d.staff,145,49,51,'Effectif');
  rule(58);
  item('Début d’intervention',d.start,13,63.5,64,'Debut');
  item('Fin des travaux',d.end,79,63.5,64,'Fin');
  item('Durée',duration(d),145,63.5,51,'Duree');
 }else{
 item(z?'Prestataire / Équipe':'Prestataire / Agent de nettoyage',d.team,13,49,z?90:75,'Equipe');
 if(!z)item('Référence DAILY',d.daily,90,49,53,'DAILY');
 if(z)item('Type d’appareil',d.plane,104,49,45,'Appareil');
 item(z?'Vol, si applicable':'N° de badge',z?d.flight:d.badge,152,49,45,z?'Vol':'Badge',15);
 rule(58);
 item('Début d’intervention',d.start,13,63.5,50,'Debut');
 item('Fin des travaux',d.end,65,63.5,46,'Fin');
 item('Durée',duration(d),112,63.5,37,'Duree');
 item('Agents déployés',d.staff,152,63.5,44,'Effectif');
 }
 y=75;
 const row=(276-y-2*7.7-4)/(groups[0].length+groups[1].length);
 zone(0,row);zone(1,row);
 header(2);y=48;
 if(z){
  zone(2,9);zone(3,9);
  if(d.eps){
   sign(-1,'Responsable EPS',91.5,29);
   txt('Réception et témoignage conjoint · MAI',13,129,12,true);
   rule(132);
   roles.Z.forEach((role,i)=>sign(i,role,135+i*30,27.7));
   obs(230,277,5.7);
  }else{
  txt('Réception et témoignage conjoint',13,98,12.5,true);
  const pending=d.people.filter(x=>x.after).length;
  if(!fillable)txt(pending?pending+' en attente':d.people.filter(x=>x.ink).length+' / 3 signatures',197,98,9.8,true,pending?amber:blue,'right');
  rule(101);
  roles.Z.forEach((role,i)=>sign(i,role,105+i*34,31));
  obs(214,277);
  }
 }else{
  zone(2,8.1);zone(3,8.1);
  obs(151,188);
  txt('Validation EPS',13,197,11.5,true);rule(200);
  sign(0,roles.B[0],203,27);
  txt('Témoignage du mécanicien chargé de la DAILY',13,238,11.5,true);
  txt('Je confirme que les opérations de nettoyage de type B ont été réalisées conformément au cahier des charges.',13,244,9.6,false,navy,'left',183);
  sign(1,roles.B[1],248,29);
 }
 if(pending)txt('Remplir, signer et enregistrer ce même PDF avant de le transmettre.',197,290.6,8.2,false,muted,'right',181);
 return fillable?formulaire333(p,fields):p;
}
