  txt("Superviseurs",L,61.2,9.6,true,blue);
  txt((a.superviseurs||[]).join(", ")||"—",43,61.2,9.6,false,ink,"left",154);
  return 66;
 }
 const labels={p:"Présent",j:"Abs. justifiée",nj:"Abs. non justifiée",r:"Retard",mp:"Mise à pied",c:"Congé",rf:"Renfort"};
 const seen=new Set(),chief=[],drivers=[],except=[],agents=[],extra=[];
 const state=(g,l,k)=>({
  id:String(g.matricule||"—"),nom:g.nom||l.n||"—",k,
  msg:(k==="j"?[l.jt,l.jp,l.pr].filter(Boolean).join(" · "):k==="r"||k==="rf"?[l.de?apLab(l.de):"",l.h,l.mo].filter(Boolean).join(" · "):k==="p"?l.presence_confirmee:"")||l.mo||""
 });
 function insert(g){
  const id=String(g.matricule);
  if(seen.has(id))return;
  seen.add(id);
  const l=status.get(id)||{},k=l.s||"p";
  const chef=/^chef/i.test(g.fonction||"")||(g.fonction==null&&(a.chefs||[]).includes(g.nom));
  const dest=chef?chief:g.equipe==="Chauffeurs"?drivers:k==="p"&&!l.presence_confirmee?agents:except;
  dest.push(state(g,l,k));
 }
 roster.forEach(insert);
 rows.forEach(l=>insert({matricule:l.m,nom:l.n}));
 for(const l of rf)if(!seen.has(String(l.m))){seen.add(String(l.m));extra.push(state({matricule:l.m,nom:l.n},l,"rf"))}
 for(const n of new Set(a.chefs||[]))if(!roster.some(g=>g.nom===n)&&!extra.some(x=>x.nom===n))chief.push({nom:n,id:"—",k:"p",msg:"En service"});
 except.sort((x,z)=>["nj","j","r","c","mp","p"].indexOf(x.k)-["nj","j","r","c","mp","p"].indexOf(z.k));
 const groups=[["Chefs d’équipe",chief],["Chauffeurs",drivers],["Absences, congés et retards",except],[except.some(x=>x.k==="r")?"Agents présents à l’heure":"Agents présents",agents],["Renforts",extra]].filter(([,v])=>v.length);
 const top=header(false);
 // Découper la liste en colonnes avant le dessin. Une zone fixe est réservée au visa.
 const height=247-top-groups.length*10;
 let count,cols=1;
 do{
  count=0;
  for(const g of groups){
   g[2]=Math.min(g[1].length,g[1]===agents?Math.max(2,cols):cols);
   g[3]=Math.ceil(g[1].length/g[2]);
   count+=g[3];
  }
  if(height/Math.max(1,count)>=5.65||cols>=4)break;
  cols++;
 }while(true);
 const pitch=Math.min(9.4,height/Math.max(1,count)),sz=Math.min(10.2,pitch*1.46);
 let y=top,shortened=false;
 function fit(t,w,b){
  let s=String(t).replace(/\s+/g," ").trim();
  p.setFont("helvetica",b?"bold":"normal");p.setFontSize(Math.min(7.4,sz));
  if(p.getTextWidth(s)<=w)return s;
  shortened=true;
  let lo=0,hi=s.length;
  while(lo<hi){const m=Math.ceil((lo+hi)/2);if(p.getTextWidth(s.slice(0,m)+"...")<=w)lo=m;else hi=m-1}
  return s.slice(0,lo)+"...";
 }
 for(const [title,list,c,n] of groups){
  const plain=list===agents;
  rect(L,y,184,7.4,tint,1);
  txt(title,L+2.2,y+5.1,10.8,true,blue);
  txt(String(list.length),R-2,y+5.1,10,true,blue,"right");
  y+=7.5;
  const width=(184-(c-1)*4)/c;
  list.forEach((r,i)=>{
   const x=L+Math.floor(i/n)*(width+4),bottom=y+((i%n)+1)*pitch,base=bottom-pitch/2+sz*.12;
   const code=Math.min(width*.19,16),nameWidth=plain?width-code-3:c===1?69:width-code-24;
   txt(r.id,x+1,base,sz-.25,true,muted,"left",code-2);
   txt(r.nom,x+code,base,sz,false,ink,"left",nameWidth);
   if(!plain){
    const color=r.k==="nj"?red:r.k==="p"?green:blue;
    const stat=x+code+nameWidth+2;
    txt(c===1?labels[r.k]||r.k:r.k.toUpperCase()+(r.k==="r"&&r.msg?" "+r.msg:""),stat,base,sz-.25,true,color,"left",c===1?34:x+width-stat-1);
    if(c===1)txt(fit(r.msg,60,false),stat+36,base,sz-.4,false,muted,"left",60);
    else if(r.msg)shortened=true;
   }
   rule(x,bottom,width);
  });
  y+=n*pitch+2.5;
 }
 if(shortened)txt("Précisions complètes dans la fiche d’appel EPS OPERATIONS.",L,248.5,7.7,false,muted);
