// Conserver l'ouverture EPS. Aucun changement d'écran sur un échec temporaire du serveur.
let reprise335=0,timer335=0,waiting335=null;
function clear335(){
 clearTimeout(timer335);reprise335=0;waiting335=null;
}
function epsRetry295(uid=null){
 const splash=$("#app .spl");
 if(!splash){
  clear335();
  if(!$("#pg"))toast("Serveur indisponible. Réessayez dans un instant.");
  return;
 }
 clearTimeout(timer335);
 const delay=[5000,14000,30000,60000,120000][Math.min(4,reprise335++)]+Math.random()*1600;
 if(!splash.querySelector("[data-retry-295]"))window.epsRetrySplash336?.();
 const note=splash.querySelector("[data-retry-295]"),button=note?.querySelector("button");
 const resume=()=>{
  if(!splash.isConnected||waiting335!==resume||document.hidden)return;
  if(navigator.onLine===false){
   if(note?.firstChild?.nodeType===3)note.firstChild.textContent="Hors connexion. ";
   return;
  }
  clearTimeout(timer335);
  waiting335=null;
  if(button)button.disabled=true;
  start(uid).catch(()=>{if(splash.isConnected)epsRetry295(uid)});
 };
 if(button){
  button.disabled=false;button.onclick=resume;
  if(note.firstChild?.nodeType===3)note.firstChild.textContent=navigator.onLine===false?"Hors connexion. ":"Service indisponible. ";
 }
 waiting335=resume;timer335=setTimeout(resume,delay);
}
window.addEventListener("online",()=>waiting335?.());
document.addEventListener("visibilitychange",()=>{if(!document.hidden)waiting335?.()});
