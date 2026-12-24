// Trois octets par point, sans identifiant du stylet, pression ni vitesse.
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
function signatureSection(d){
 const pad=(k,label)=>`<div class="inkBox"><div class="top"><b>${label}</b><button type="button" class="link" data-clear="${k}">Effacer</button></div>
 <canvas width="960" height="306" data-ink="${k}" aria-label="${label}"></canvas>
 <small data-signed="${k}" aria-live="polite"></small></div>`;
 return `<div class="sheet pad"><h2>Prestataire / Agent de nettoyage</h2>
 <p>EPS · ${safe(d.agent)} · Badge ${safe(d.badge)}</p>${pad("sigEPS","Signature de l’agent EPS")}</div>
 <div class="sheet pad"><h2>Témoignage du chef de cabine</h2>
 <p>${psqText}</p>
 ${field("Nom et prénom du chef de cabine","chief","text",'maxlength="65" autocomplete="off" placeholder="Nom et prénom"')}
 ${pad("sigChief","Signature du chef de cabine")}
 <small>La date et l’heure sont ajoutées lors de la signature. Une modification du rapport efface les signatures concernées.</small></div>`;
}
function invalidate(d,k){
 if(!transit(d))return;
 const keys=k==="chief"?["sigChief"]:["sigEPS","sigChief"];
 const had=keys.some(key=>d[key]);
 for(const key of keys){
  delete d[key];
  root.querySelector('[data-ink="'+key+'"]')?.refreshInk?.();
 }
 if(had)say("Données modifiées. Veuillez signer à nouveau.");
}
function initInk(d){
 for(const canvas of root.querySelectorAll("[data-ink]")){
   const key=canvas.dataset.ink,ctx=canvas.getContext("2d");
   const info=root.querySelector('[data-signed="'+key+'"]'),clear=root.querySelector('[data-clear="'+key+'"]');
   let paths=[],current=null,id=null;
   ctx.strokeStyle="#153d7d";ctx.lineWidth=5;ctx.lineCap="round";ctx.lineJoin="round";
   const draw=()=>{
    ctx.clearRect(0,0,inkWidth,inkHeight);
    for(const line of paths){
      ctx.beginPath();
      line.forEach(([x,y],i)=>{if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y)});
      ctx.stroke();
    }
   };
   canvas.refreshInk=()=>{
    id=null;current=null;
    const m=d[key];paths=unpackInk(m?.ink);draw();clear.disabled=!paths.length;
    info.textContent=paths.length?"Signé le "+shortDate(m.at)+" à "+atTime(m.at.slice(11))+" GMT":"Signez ici au doigt ou au stylet.";
    canvas.classList.toggle("inkOK",!!paths.length);
   };
   canvas.refreshInk();
   clear.onclick=()=>{if(busy||S()?.done)return;delete d[key];dirty=true;canvas.refreshInk()};
   const point=e=>{
     const b=canvas.getBoundingClientRect();
     const scale=(v,max)=>Math.max(0,Math.min(max,Math.round(v*max)));
     return [scale((e.clientX-b.left)/b.width,inkWidth),scale((e.clientY-b.top)/b.height,inkHeight)];
   };
   const move=e=>{
    if(id!==e.pointerId||!current)return;
    const p=point(e),last=current[current.length-1];
    if(Math.hypot(p[0]-last[0],p[1]-last[1])>=2&&current.length<4500)current.push(p);
   };
   canvas.addEventListener("pointerdown",e=>{
    if(id!==null||!e.isPrimary||busy||S()?.done||e.button!==0)return;
    e.preventDefault();
    if(key==="sigChief"&&!most(d.chief)){
      info.textContent="Renseignez d’abord le nom du chef de cabine.";
      root.querySelector('[data-key="chief"]').focus();return;
    }
    canvas.setPointerCapture(e.pointerId);id=e.pointerId;current=[point(e)];paths.push(current);
   });
   canvas.addEventListener("pointermove",e=>{
    if(e.pointerId!==id)return;
    for(const ev of e.getCoalescedEvents?.()||[])move(ev);
    move(e);draw();
   });
   canvas.addEventListener("pointerup",e=>{
    if(e.pointerId!==id)return;
    move(e);
    const stroke=current;current=null;id=null;
    if(stroke.length<2){canvas.refreshInk();return}
    // Réduire les tracés très longs sans jamais couper la fin de la signature.
    while(paths.reduce((sum,l)=>sum+l.length+1,0)>1350){
      if(paths.every(l=>l.length<3)){
        canvas.refreshInk();info.textContent="Trop de traits. Effacez puis recommencez.";return;
      }
      paths=paths.map(l=>l.filter((_,j)=>j===0||j===l.length-1||j%2===1&&j<l.length-2));
    }
    d[key]={ink:packInk(paths),at:new Date().toISOString()};
    clearTimeout(delayId);$("snack").textContent="";
    dirty=true;canvas.refreshInk();
   });
   for(const event of ["pointercancel","lostpointercapture"])canvas.addEventListener(event,e=>{
    if(e.pointerId===id)canvas.refreshInk();
   });
 }
}
