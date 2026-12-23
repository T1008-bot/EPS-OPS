// Conserver la cible sous le doigt jusqu'au clic natif, sans rejouer l'action.
const epsPress295=(()=>{
  let pending=null;
  function finish(){
    if(!pending)return;
    const p=pending;
    pending=null;
    clearTimeout(p.timer);
    p.resolve();
  }
  document.addEventListener("pointerdown",e=>{
    if(!e.isPrimary || e.button!==0)return;
    finish();
    if(!e.target.closest?.("#mn") || !e.target.closest("button,a,input,select,label,[role=button],[data-a],[data-p],[data-vx]"))return;
    const p={id:e.pointerId};
    p.done=new Promise(resolve=>{p.resolve=resolve;});
    p.timer=setTimeout(finish,4000);
    pending=p;
  },true);
  document.addEventListener("pointerup",e=>{
    if(pending?.id!==e.pointerId)return;
    clearTimeout(pending.timer);
    // Si le navigateur n'émet pas de clic (p. ex. glissement), libérer aussi la page.
    pending.timer=setTimeout(finish,400);
  },true);
  document.addEventListener("click",()=>{
    if(!pending)return;
    clearTimeout(pending.timer);
    pending.timer=setTimeout(finish,0);
  },true);
  document.addEventListener("pointercancel",e=>{if(pending?.id===e.pointerId)finish();},true);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)finish();});
  window.addEventListener("pagehide",finish);
  return ()=>pending?.done;
})();
