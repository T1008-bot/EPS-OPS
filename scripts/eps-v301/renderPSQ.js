// Tous les textes de l'annexe tiennent sur une ligne par contrôle.
function renderPSQ(p,d,final){
 const {ink,blue,muted,line,tint,green,red,L,R,txt,wrap,rect,rule,vertical}=toolbox(p);
 const hours=atTime(d.heure),stamp=final?"Fait à "+hours:"Brouillon";
 const ref=final?d.ref:shortDate(d.jour)+"-••";
 p.setProperties({title:"NETTOYAGE CABINE - "+d.num+" - "+ref,author:"EPS Opérations"});
 p.addImage(brand.eps,"PNG",10,8,37.2,14.6);
 p.addImage(brand.mai,"PNG",153,10,44,11.05);
 txt("NETTOYAGE CABINE",105,17.8,16,true,ink,"center");
 rect(L,26,184,16,ink,1.5);
 txt(d.num,17,36.3,16.5,true,"#ffffff","left",32);
 txt(shortDate(d.jour)+"    /    Nettoyage de type A (Transit)",52,35.5,10.6,true,"#ffffff","left",91);
 txt(ref,R-4,32.6,10.2,true,"#ffffff","right",45);
 txt(stamp,R-4,38.1,9.2,false,"#e4efff","right");
 const field=(label,v,x,y,w)=>{
   txt(label,x,y,8.7,false,muted,"left",w-1.5);
   txt(v||"—",x,y+5.7,10.9,true,ink,"left",w-1.5);
 };
 field("Compagnie","Mauritania Airlines",13,48,73);
 field("Type d’appareil",d.type,87,48,64);
 field("Immatriculation",d.immat,152,48,45);
 rule(L,57,184);
 [["Arrivée réelle",d.block],["Début d’intervention",d.start],["Fin des travaux",d.end+(d.overnight?" (+1 j)":"")],["Durée",duration(d)],["Staff déployé",staffCount(d)]]
  .forEach(([l,v],i)=>field(l,v,L+i*36.8,62.6,36.8));
 rule(L,71.5,184);
 const obs=wrap(most(d.obs).replace(/\s+/g," ")||"—",152,9.35);
 txt("Observations",L,77.6,9.3,true);
 obs.forEach((s,i)=>txt(s,45,77.6+i*3.95,9.35,false,ink,"left",152));
 let y=83+(obs.length-1)*3.95;
 const band=7.55,space=3.1;
 const row=(227-y-3*band-2*space)/17;
 psqChecks.forEach((group,g)=>{
   const answers=d.answers[g],n=answers.filter(Boolean).length;
   rect(L,y,184,band,blue,1);
   txt(psqSections[g],L+2.8,y+5.13,10.4,true,"#fff");
   txt(n+" / "+group.length+" contrôles",R-2.8,y+5,8.5,true,"#fff","right");
   y+=band;
   group.forEach((l,i)=>{
    if(i%2===0)rect(L,y,184,row,"#F1F6FC");
    const value=answers[i],cy=y+row/2+1.1;
    txt(l,L+2.8,cy,9.35,false,ink,"left",160);
    vertical(R-17,y,row);
    txt(value||"—",R-8.5,cy,9.1,true,value==="NON"?red:value?green:muted,"center");
    rule(L,y+row,184,line,.19);
    y+=row;
   });
   y+=space;
 });
 // Les deux tracés sont liés à cette version du rapport, sans image de signature par défaut.
 const signature=(key,x,y,w,h)=>{
   rect(x,y,w,h,tint,1.1);
   txt("Signature",x+2.4,y+4.1,8.1,true,muted);
   const mark=d[key];
   if(!mark?.ink)return;
   const paths=unpackInk(mark.ink),points=paths.flat();
   if(!points.length)return;
   const xs=points.map(v=>v[0]),ys=points.map(v=>v[1]);
   const minX=Math.min(...xs),minY=Math.min(...ys);
   const dx=Math.max(...xs)-minX,dy=Math.max(...ys)-minY;
   const scale=Math.min((w-5)/Math.max(dx,1),(h-7.2)/Math.max(dy,1),.12);
   const X=n=>x+w/2+(n-minX-dx/2)*scale,Y=n=>y+h/2+2.35+(n-minY-dy/2)*scale;
   p.setDrawColor(ink);p.setLineWidth(.39);p.setLineCap(1);
   for(const path of paths)for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,e]=path[i];p.line(X(a),Y(b),X(c),Y(e));
   }
   p.setLineCap(0);
 };
 txt("Prestataire / Agent de nettoyage",L,234,8.7,false,muted);
 txt("EPS   /   "+d.agent,L,240,10.5,true,ink,"left",93);
 txt("N° de badge",109,234,8.7,false,muted);
 txt(d.badge,109,240,10.5,true,ink,"left",27);
 signature("sigEPS",139,230,58,15);
 rule(L,248,184);
 txt("Témoignage du chef de cabine",L,253.6,10.8,true,ink);
 txt(psqText,L,258.5,9.15,false,ink,"left",184);
 rect(L,261,75,16,tint,1.1);rect(90,261,47,16,tint,1.1);
 txt("Nom et prénom",L+2.4,265.3,8.2,true,muted);
 txt("Date et heure",92.4,265.3,8.2,true,muted);
 if(most(d.chief))txt(most(d.chief),L+2.4,272,10,true,ink,"left",70);
 if(d.sigChief?.at)txt(shortDate(d.sigChief.at)+" · "+atTime(d.sigChief.at.slice(11)),92.4,272,9.9,true,ink,"left",42);
 signature("sigChief",139,261,58,16);
 rule(L,281,R-L);
 txt("Fiche de nettoyage cabine - Vol: "+d.num,L,286,8.6,false,muted,"left",R-L);
 return p;
}
