function pad(canvas,ink,changed,ready){
 const ctx=canvas.getContext('2d');
 let paths=unpackInk(ink),path=null,pid=null;
 function repaint(){
  ctx.clearRect(0,0,960,306);
  ctx.strokeStyle='#173965';ctx.lineWidth=4;ctx.lineCap='round';ctx.lineJoin='round';
  for(const points of paths){
   ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
  }
 }
 function add(e){
  const r=canvas.getBoundingClientRect(),x=Math.max(0,Math.min(960,Math.round(960*(e.clientX-r.left)/r.width))),y=Math.max(0,Math.min(306,Math.round(306*(e.clientY-r.top)/r.height)));
  if(path.length&&Math.hypot(x-path.at(-1)[0],y-path.at(-1)[1])<2)return;
  path.push([x,y]);repaint();
 }
 canvas.onpointerdown=e=>{
  if(pid!==null||!ready())return;
  canvas.setPointerCapture(e.pointerId);pid=e.pointerId;path=[];paths.push(path);add(e)
 };
 canvas.onpointermove=e=>{if(pid===e.pointerId)add(e)};
 canvas.onpointerup=canvas.onpointercancel=e=>{
  if(pid!==e.pointerId)return;
  if(e.type==='pointerup')add(e);
  if(path.length<2||e.type==='pointercancel')paths.pop();
  path=null;pid=null;
  if(paths.length>70)paths.pop();
  while(packInk(paths).length>6000)paths=paths.map(a=>a.filter((_,i)=>i%2===0||i===a.length-1));
  repaint();changed(packInk(paths));
 };
 repaint();
 return ()=>{paths=[];pid=null;repaint();changed('')}
}
function escapeMAI(v){
 return String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
}
function readMAI(d){
 const t=escapeMAI;
 return '<section><h2>'+t(d.reg)+' · '+t(d.day.split('-').reverse().join('/'))+'</h2><p>'+
 [d.plane,d.flight,d.team,d.staff+' agents'].filter(Boolean).map(t).join(' · ')+'</p><b>'+t(d.start)+' – '+t(d.end)+' · '+duration(d)+'</b></section>'+
 checks[d.type].map((a,g)=>'<details><summary>'+sections[g]+' <small>'+a.length+' contrôles</small></summary>'+a.map((l,i)=>'<div class="group"><span>'+l+'</span><b>'+t(d.answers[g][i])+'</b></div>').join('')+'</details>').join('')+
 '<section><b>Observations</b><p style="white-space:pre-wrap">'+t(d.notes||'Aucune')+'</p></section>';
}
