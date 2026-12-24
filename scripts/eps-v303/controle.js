const outil305=['Aspirateur à fil','Aspirateur sans fil','Seau bleu','Seau rouge','Seau noir','Torchons','Pulvérisateur','Dégraissant','Détachant','Produit vitre','Désodorisant','Brosse tapis','Ventouse'];
function controlePDF(p,x,brand,mode=''){
 const navy='#123560',blue='#1256A3',line='#ACBED3',pale='#EAF2FC',green='#11604B',white='#FFFFFF';
 function txt(s,a,b,w,size=10,bold=false,c=navy,align='left'){
  s=String(s??'').replace(/\s+/g,' ').trim();p.setFont('helvetica',bold?'bold':'normal');p.setFontSize(size);
  if(p.getTextWidth(s)>w)p.setFontSize(size*w/p.getTextWidth(s)*.99);
  p.setTextColor(c);p.text(s,a,b,{align});
 }
 function rect(a,b,w,h,c){p.setDrawColor(line);p.setLineWidth(.18);p.setFillColor(c);p.rect(a,b,w,h,'FD')}
 function trace(ink,a,b,w,h){
  p.setDrawColor(navy);p.setLineWidth(.32);
  for(const path of unpackInk(ink))for(let i=1;i<path.length;i++){
   const [u,v]=path[i-1],[q,r]=path[i];p.line(a+w*u/960,b+h*v/306,a+w*q/960,b+h*r/306);
  }
 }
 p.addImage(brand.eps,'PNG',10,8,34,14);
 txt('NETTOYAGE CABINE',51,13,115,15,true);
 txt('Contrôle du matériel et liste des intervenants',51,20,160,12,false,blue);
 txt(mode||'USAGE INTERNE EPS',287,13,75,9,true,blue,'right');
 txt('Vol '+x.num+'   /   '+x.day.split('-').reverse().join('/'),287,20,78,11,true,navy,'right');
 const fields=[['COMPAGNIE',x.company,59],['VOL',x.num,35],['APPAREIL',x.plane,51],['IMMATRICULATION',x.reg,49],['DATE',x.day.split('-').reverse().join('/'),45],['HEURE UTC',x.time,38]];
 let a=10;
 for(const [k,v,w] of fields){rect(a,27,w,16,pale);txt(k,a+3,32.5,w-6,8,true,blue);txt(v,a+3,39.5,w-6,11,true);a+=w}
 function row(a,b,ww,ss,head=false,alt=false){
  for(const [i,w] of ww.entries()){
   rect(a,b,w,8.1,head?blue:alt?'#F5F9FD':white);
   txt(ss[i],a+2,b+5.3,w-4,head?9:9.5,head,head?white:navy);a+=w;
  }
 }
 txt('01   Matériel de nettoyage',10,52,125,12,true);
 txt('02   Intervenants',151,52,125,12,true);
 const left=[44,14,17,60],right=[10,66,23,37];
 row(10,56,left,['Désignation','Qté','Retour','Observation'],true);
 row(151,56,right,['N°','Nom','Badge','Émargement'],true);
 outil305.forEach((n,i)=>{
  const t=x.items[i],y=64.1+i*8.1;
  row(10,y,left,[n,t.out,t.back,t.obs],false,i%2);
  if(t.out&&+t.out>+t.back){rect(68,y,17,8.1,'#FFF0D9');txt(t.back,70,y+5.3,13,10,true,'#914700')}
 });
 x.staff.forEach((s,i)=>{
  const y=64.1+i*8.1;row(151,y,right,[i+1,s.nom,s.badge,''],false,i%2);
  trace(s.ink,257,y+.7,23,6.7);
 });
 rect(151,153.2,136,16.2,pale);txt('Objets abandonnés    /    '+x.lost,154,159.1,129,10,true);txt(x.lost==='Oui'?x.notes:'',154,165.8,129,10);
 txt('Visa du responsable',10,179,90,10,true,blue);txt(x.chef,10,186,104,11,true);
 rect(118,173,69,19,white);trace(x.signature,124,174,55,17);
 const nb=x.items.filter(t=>t.out&&+t.out>+t.back).length;
 txt(!x.items.some(t=>t.out)?'Aucun matériel renseigné':nb?nb+' écart'+(nb>1?'s':'')+' de retour':'Quantités concordantes',287,180,90,11,true,nb?'#914700':green,'right');
 const count=x.staff.filter(t=>t.nom).length;txt(count+' intervenant'+(count>1?'s':''),287,187,90,10,false,navy,'right');
 p.setDrawColor(line);p.line(10,196,287,196);
 txt('EPS Opérations   /   Fiche de contrôle du matériel - Vol '+x.num,10,201,200,8,false,blue);txt('1 / 1',287,201,30,8,true,blue,'right');
 return p;
}
