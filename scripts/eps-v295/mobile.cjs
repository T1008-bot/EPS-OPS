// Après le build, lancer depuis la racine avec Playwright et la même bibliothèque
// Supabase UMD que celle de la page, en local (EPS_SUPABASE_JS). Aucune connexion réelle.
const {chromium}=require("playwright"),assert=require("node:assert/strict");
const clientJs=process.env.EPS_SUPABASE_JS;
if(!clientJs)throw Error("Définir EPS_SUPABASE_JS (chemin local de supabase.min.js)");
const base=process.env.EPS_TEST_DIST || "dist";
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--disable-background-networking"]});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:"block",reducedMotion:"no-preference"});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(4000);
 await page.route("**/*",r=>{
  const u=new URL(r.request().url());
  if(u.hostname==="cdn.jsdelivr.net"&&u.pathname.endsWith("/supabase.min.js"))return r.fulfill({path:clientJs,contentType:"text/javascript"});
  if(u.hostname==="local.test"&&u.pathname==="/")return r.fulfill({path:base+"/index.html",contentType:"text/html"});
  if(u.hostname==="local.test"&&/^\/[a-z0-9.-]+\.(js|woff2|webp)$/i.test(u.pathname))return r.fulfill({path:base+u.pathname});
  if(u.pathname==="/auth/v1/settings")return r.fulfill({json:{external:{google:true}}});
  return r.abort();
 });
 await page.goto("https://local.test/",{waitUntil:"domcontentloaded"});
 await page.locator("#lf").waitFor();
 await page.evaluate(async()=>{
    UID="sim";ME={id:UID,nom:"Test",role:"direction",actif:true};NAV="shift";NAVH=[];SHOWN="";window.__perfOk=true;
    ZJ=today();ZP=[{code:"poste-demo",libelle:"Poste démo"}];
    loadAG=loadAL=loadST=loadCFG=ntInit=msgInit=async()=>{};msgBulle=ntDemande=()=>{};
    sb.channel=()=>({on(){return this},subscribe(){return this}});
    window.total=0;ACT.tapdemo=()=>window.total++;
    window.board='<button class="btn" data-a="tapdemo">Ouvrir</button> <button class="btn" data-a="frmnew" data-p="1"><span>Formation passée</span></button> <button class="btn" data-a="zaff" data-r="T" data-p="poste-demo">Affecter</button> <div class="vxb"><button class="btn" type="button" data-vx="lang">Langue</button></div><textarea></textarea>';
    V.shift=async()=>window.board;
    pushEtat=()=>new Promise(resolve=>{window.finishPush=resolve;});
    await shell();
 });
 await page.locator('#mn [data-a=tapdemo]').waitFor();
 const results={};
 const reset=async()=>page.evaluate(async()=>{mdClose();NAV="shift";NAVH=[];NAVDIR="";SHOWN="shift";navClose();await draw(1);});
 await page.locator("#rg").tap();
 results.settings=await page.locator("#md.on").isVisible();
 await page.evaluate(()=>{if($("#md.on"))mdClose();finishPush({ok:true,on:true,txt:'Reçu'});});
 await page.waitForTimeout(120);
 results.noStaleDialog=!(await page.locator("#md.on").isVisible());
 await reset();await page.locator("#rg").tap();
 await page.evaluate(()=>finishPush({ok:true,on:true,txt:"Reçu"}));await page.waitForTimeout(120);
 results.pushReady=await page.locator('#md.on [data-a=ntoff]').count()===1;
 for(const [a,title] of [['frmnew','passé'],['zaff','Poste démo']]){
   await reset();await page.locator('#mn [data-a='+a+']').tap();results[a]=await page.evaluate(s=>!!document.querySelector('#md.on')&&document.querySelector('#mf').textContent.includes(s),title);
 }
 await reset();await page.locator("#mn [data-vx=lang]").tap();
 results.dictation=(await page.locator("#mn [data-vx=lang]").textContent())!=="Langue";
 await reset();await page.locator("#mn [data-a=tapdemo]").tap();results.normal=(await page.evaluate(()=>total))===1;
 const client=await page.context().newCDPSession(page);
 const tapEvent=(type,x,y)=>client.send("Input.dispatchTouchEvent",{type,touchPoints:x==null?[]:[{x,y,id:2}]});
 const rect=await page.locator('#mn [data-a=tapdemo]').boundingBox();
 await tapEvent('touchStart',rect.x+20,rect.y+20);
 await page.evaluate(()=>{window.pending=draw(1)});
 await page.waitForTimeout(80);
 await tapEvent('touchEnd');
 await page.waitForTimeout(150);
 results.duringRefresh=(await page.evaluate(()=>total))===2;
 await page.evaluate(()=>{
   window.countSave=0;ACT.demoSave=()=>{window.countSave++;return new Promise(resolve=>window.finishSave=resolve)};
   $("#mn").insertAdjacentHTML("beforeend",'<button class="btn" data-a="demoSave">Valider</button>');
 });
 const save=page.locator('#mn [data-a=demoSave]');
 await save.tap();await save.tap();
 results.noDouble=await page.evaluate(()=>window.countSave===1);
 await page.locator("#mn [data-a=tapdemo]").tap();
 results.otherButtons=await page.evaluate(()=>total===3);
 await page.evaluate(()=>finishSave());
 results.released=await save.getAttribute("data-eps-pending")===null;
 await reset();
 await tapEvent("touchStart",rect.x+20,rect.y+20);
 await page.evaluate(()=>{const b=window.board;window.board='<div style="height:100px">Nouvelle alerte</div>'+b;window.update=draw(2);window.board=b});
 await page.waitForTimeout(85);
 await tapEvent("touchEnd");
 await page.waitForTimeout(180);
 results.movingButton=await page.evaluate(()=>window.total===4);
 results.refreshed=await page.evaluate(()=>document.querySelector("#mn").textContent.includes("Nouvelle alerte"));
 await reset();
 await page.locator("#tg").tap();await page.waitForTimeout(355);
 results.menu=await page.evaluate(()=>navOpen());
 await page.evaluate(()=>{window.r=draw(2)});await page.waitForTimeout(100);
 results.menuRefresh=await page.evaluate(()=>navOpen());
 await page.evaluate(()=>{navClose();NAVH=['prof'];VC.prof='<div id="old-element"></div>'});
 await page.waitForTimeout(400);
 await tapEvent('touchStart',8,340);await tapEvent('touchMove',84,340);await tapEvent('touchCancel');await page.waitForTimeout(250);
 results.cancelled=await page.evaluate(()=>!document.querySelector(".pgsnap")&&!document.querySelector("#mn").style.transform);
 console.log({results,errors});
 if(!process.argv.includes('--baseline')){assert.deepEqual(errors,[]);assert(Object.values(results).every(Boolean));}
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
