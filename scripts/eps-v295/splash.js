(function(){
  function retry() {
    const splash=document.querySelector("#app .spl");
    if(!splash||splash.querySelector("[data-retry-295]"))return;
    const box=document.createElement("div");
    box.setAttribute("data-retry-295","");box.setAttribute("role","status");
    box.style.cssText="position:relative;z-index:1;text-align:center;margin:16px";
    box.textContent="Le chargement prend du temps. ";
    const b=document.createElement("button");
    b.type="button";b.className="btn";b.textContent="Réessayer";
    b.onclick=function(){if(box.isConnected)location.reload();};
    box.appendChild(b);splash.appendChild(box);
  }
  window.addEventListener("error",function(e){
    if(e.target?.tagName==="SCRIPT"&&/eps-app-v266-|supabase\.min\.js/.test(e.target.src))retry();
  },true);
  setTimeout(retry,12000);
})();
