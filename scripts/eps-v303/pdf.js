function makePDF(p,d,brand,draft=false){
 const navy='#122C50',blue='#1955A3',muted='#415D7A',green='#0A684D',line='#CEDBE9',pale='#EEF4FC',amber='#8D4700',white='#FFFFFF';
 const z=d.type==='Z',groups=checks[d.type],name=z?'Mensuel':'Night Stop';
 const txt=(v,x,y,size=10,b=false,c=navy,align='left',w=0)=>{
  v=String(v||'').replace(/\s+/g,' ').trim();p.setFont('helvetica',b?'bold':'normal');p.setFontSize(size);
  if(w&&p.getTextWidth(v)>w)p.setFontSize(size*w/p.getTextWidth(v)*.99);
  p.setTextColor(c);p.text(v,x,y,{align});
 };
 const box=(x,y,w,h,c,rad=0)=>{p.setFillColor(c);if(rad)p.roundedRect(x,y,w,h,rad,rad,'F');else p.rect(x,y,w,h,'F')};
 const rule=(y,x=13,w=184)=>{p.setDrawColor(line);p.setLineWidth(.22);p.line(x,y,x+w,y)};
 const item=(label,val,x,y,w)=>{txt(label,x,y,8.5,false,muted);txt(val||'—',x,y+5.7,10.5,true,navy,'left',w-2)};
 const date=(d.day||'').split('-').reverse().join('/'),id=d.reg||'5T-';
 function header(i){
  if(i===2)p.addPage();
  p.addImage(brand.eps,'PNG',10,8,37.2,14.6);p.addImage(brand.mai,'PNG',153,10,44,11.05);
  txt('NETTOYAGE CABINE',105,17.8,16,true,navy,'center');
  box(13,26,184,16,navy,1.5);
  txt(id,17,36.4,14,true,white,'left',36);
  txt('Type '+d.type+'   /   '+name,57,36.2,12,true,white);
  txt(date,193,32.6,10.5,true,white,'right');
  txt('PSQ-09    ·    Annexe '+(z?3:2)+'    ·    '+i+' / 2',193,38.2,8.8,false,'#DEECFF','right');
  rule(281);
  txt('Fiche de nettoyage cabine - '+(d.flight?'Vol: '+d.flight:'Immatriculation: '+id),13,286,8.5,false,muted);
  if(draft)txt('BROUILLON',105,22.9,7.6,true,muted,'center');
 }
 let y;
 function zone(g,row){
  box(13,y,184,7.7,blue,1);txt(sections[g],15.8,y+5.22,10.5,true,white);
  txt(d.answers[g].filter(Boolean).length+' / '+groups[g].length+' contrôle'+(groups[g].length>1?'s':''),194,y+5.1,8.9,true,white,'right');y+=7.7;
  for(const [i,l] of groups[g].entries()){
   const val=d.answers[g][i]||'—',cy=y+row/2+1.12;
   if(i%2===0)box(13,y,184,row,'#F1F6FC');
   txt(l,15.8,cy,z?9.45:9.85,false,navy,'left',158);
   p.setDrawColor(line);p.setLineWidth(.18);p.line(179,y,179,y+row);
   txt(val,188,cy,9.2,true,val==='OUI'?green:val==='NON'?'#A22D25':muted,'center');
   y+=row;rule(y);
  }
  y+=4;
 }
 function obs(y0,end){
  txt('Observations',13,y0,11.3,true);
  const n=Math.floor((end-y0)/7);
  p.setFont('helvetica','normal');p.setFontSize(10);
  const s=p.splitTextToSize(d.notes||'',179);
  if(s.length>n)throw Error('Les observations dépassent la zone prévue. Merci de les raccourcir.');
  for(let i=0;i<n;i++){if(s[i])txt(s[i],14,y0+5.95+i*7,10);rule(y0+7.1+i*7)}
 }
 function sign(idx,title,y,h){
  const s=d.people[idx];box(13,y,184,h,pale,1.5);
  txt(title,16,y+6,10.5,true,navy,'left',91);
  item('Nom et prénom',s.name,16,y+13,85);
  if(!z||s.at)txt(s.at?'Signé le '+s.at:'Date et heure',16,y+h-3.4,8.5,false,muted);
  box(108,y+2,87,h-4,white,1.1);
  txt('Signature',111,y+6.9,8.3,false,muted);
  if(s.after){box(114,y+h/2-2.4,75,9.5,'#FFF1D9',1.5);txt('Signature en attente',151.5,y+h/2+3.8,10.5,true,amber,'center')}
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
 item(z?'Prestataire / Équipe':'Prestataire / Agent de nettoyage',d.team,13,49,z?90:75);
 if(!z)item('Référence DAILY',d.daily,90,49,53);
 if(z)item('Type d’appareil',d.plane,104,49,45);
 item(z?'Vol, si applicable':'N° de badge',z?d.flight:d.badge,152,49,45);
 rule(58);
 item('Début d’intervention',d.start,13,63.5,50);
 item('Fin des travaux',d.end,65,63.5,46);
 item('Durée',duration(d),112,63.5,37);
 item('Agents déployés',d.staff,152,63.5,44);
 y=75;
 const row=(276-y-2*7.7-4)/(groups[0].length+groups[1].length);
 zone(0,row);zone(1,row);
 header(2);y=48;
 if(z){
  zone(2,9);zone(3,9);
  txt('Réception et témoignage conjoint',13,98,12.5,true);
  const pending=d.people.filter(x=>x.after).length;
  txt(pending?pending+' en attente':d.people.filter(x=>x.ink).length+' / 3 signatures',197,98,9.8,true,pending?amber:blue,'right');
  rule(101);
  roles.Z.forEach((role,i)=>sign(i,role,105+i*34,31));
  obs(214,277);
 }else{
  zone(2,8.1);zone(3,8.1);
  obs(151,188);
  txt('Validation EPS',13,197,11.5,true);rule(200);
  sign(0,roles.B[0],203,27);
  txt('Témoignage du mécanicien chargé de la DAILY',13,238,11.5,true);
  txt('Je confirme que les opérations de nettoyage de type B ont été réalisées conformément au cahier des charges.',13,244,9.6,false,navy,'left',183);
  sign(1,roles.B[1],248,29);
 }
 return p;
}
