const sections=['A. Cabine passagers','B. Toilettes','C. Galleys','D. Cockpit'];
const roles={B:['Agent de nettoyage EPS','Mécanicien chargé de la DAILY'],Z:['Direction Technique','Direction des Opérations en Vol','Département des Escales']};
function duration(d){if(!d.start||!d.end)return '';const m=v=>+v.slice(0,2)*60+ +v.slice(3);const v=(m(d.end)-m(d.start)+1440)%1440;return (v>=60?Math.floor(v/60)+' h ':'')+(v%60)+' min'}
const inkWidth=960,inkHeight=306;
function packInk(paths){
 let s="";
 for(const path of paths){
   if(path.length<2)continue;
   for(const [x,y] of path)s+=String.fromCharCode(x>>4,((x&15)<<4)|(y>>8),y&255);
   s+="\xff\xff\xff";
 }
 return btoa(s);
}
function unpackInk(value){
 if(!value||value.length>6000||value.length%4)return [];
 let raw;
 try{raw=atob(value)}catch{return []}
 const lines=[];let line=[];
 for(let i=0;i+2<raw.length;i+=3){
  const a=raw.charCodeAt(i),b=raw.charCodeAt(i+1),c=raw.charCodeAt(i+2);
  if(a===255&&b===255&&c===255){if(line.length>=2)lines.push(line);line=[];continue}
  const x=a*16+(b>>4),y=(b&15)*256+c;
  if(x>inkWidth||y>inkHeight)return [];
  line.push([x,y]);
 }
 return lines;
}

function filename(d){
 const [yy,mm,dd]=d.day.split('-');
 const month=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'][Number(mm)-1];
 return d.reg.trim().toUpperCase()+' - '+(d.type==='B'?[dd,mm,yy].join('-'):month+' '+yy)+'.pdf';
}
