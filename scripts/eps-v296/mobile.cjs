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
 // Vérifier les chaînes d’appels sur la version du SDK employée par l’application avant de simuler le serveur.
 assert.equal(await page.evaluate(()=>{
   const sig=new AbortController().signal;
   const reads=[sb.rpc("eps_besoin_original",{p_id:"1"}).abortSignal(sig),
     sb.from("besoins").select("*").order("id").abortSignal(sig).eq("id",1),
     sb.from("besoin_receptions").select("*").in("groupe",["1"]).abortSignal(undefined)];
   return reads.every(q=>typeof q.then==="function");
 }),true);
 await page.evaluate(async()=>{
    UID="sim";ME={id:UID,nom:"Test",role:"direction",actif:true};NAV="shift";NAVH=[];SHOWN="";window.__perfOk=true;
    loadAG=loadAL=loadST=loadCFG=ntInit=msgInit=async()=>{};msgBulle=ntDemande=()=>{};
    sb.channel=()=>({on(){return this},subscribe(){return this}});
    V.shift=async()=>'<div id="ebStart">Magasin</div>';
    await shell();
 });
 await page.locator('#mn #ebStart').waitFor();
 await page.evaluate(async()=>{
   UID=SUPPR_UID;ME={...ME,id:UID,role:"responsable_ops"};
   MG=[{id:2,nom:"Magasin extérieur"}];AR=Array.from({length:16},(_,i)=>({id:i+1,nom:"Article "+(i+1),unite:"litre",actif:true}));
   const make=(n,q)=>({id:n,article_id:n,groupe:"EB-0264",statut:"approuve",quantite:q,unite:"litres",qte_servie:0,demandeur:UID,demandeur_nom:"Demandeur",magasins:{nom:"Magasin extérieur"},articles:{nom:n===1?"Eau de Javel":"Savon",unite:"litres"},created_at:"2026-12-20T12:00:00Z"});
   window.demoRows=[make(1,15),make(2,5)];
   window.writeCount=0;window.mode="ok";
   const res=data=>({data,error:null});
   sb.from=name=>{
      const chain={select(){return this},order(){return this},abortSignal(){return this},eq(){return Promise.resolve(res(demoRows))},in(){return this},then(cb){return Promise.resolve(res([])).then(cb)}};
      return chain;
   };
   sb.rpc=(name,p)=>{
      if(name==="eps_besoin_original")return {abortSignal:async()=>mode==="lost"?{error:{}}:res({version:[["1","7"],["2","7"]],lignes:demoRows.map((r,i)=>({id:String(r.id),nom:r.articles.nom,actuel:r,initial:i?r:{quantite:10,unite:"litres"},modifie:!i&&r.quantite!==10,statut:r.statut,service:r.qte_servie}))})};
      if(name==="eps_besoin_reinitialiser"){
         writeCount++;
         if(p.p_id!=="1"||JSON.stringify(p.p_version)!=='[["1","7"],["2","7"]]'||Object.keys(p).length!==2)throw Error("Mauvaise version");
         if(mode==="stale")return Promise.resolve({error:{code:"P0001",message:"La demande a changé."}});
         demoRows[0].quantite=10;
         return new Promise(resolve=>setTimeout(()=>resolve(res({nombre:1,proposition:false})),180));
      }
      throw Error("Opération inattendue");
   };
   NAV="magb";V.magb=async()=>bFacture(bGroupes(demoRows)[0],"mes");await draw();
 });
 const sel=s=>page.locator(s),tap=s=>sel(s).tap(),wait=s=>sel(s).waitFor({state:"visible"});
 await tap('#mn [data-a=bopen]');await wait('.ebSee');
 await tap('.ebSee');await wait('.ebReset');
 assert.match(await sel('.ebTable').textContent(),/10 litres.*15 litres/s);
 assert.equal(await page.evaluate(()=>writeCount),0);
 await tap('.ebReset');await tap('.ebCancel');await tap('.ebBack');
 assert.equal(await page.evaluate(()=>writeCount),0);
 await page.evaluate(()=>window.mode="lost");await tap('.ebSee');await wait('.ebError');assert.equal(await sel('.ebSee').isEnabled(),true);
 await page.evaluate(()=>window.mode="stale");await tap('.ebSee');await tap('.ebReset');await tap('.ebYes');
 assert.match(await sel('.ebStatus').textContent(),/changé/);await tap('.ebBack');
 await page.evaluate(()=>{window.mode="ok";demoRows[0].qte_servie=1;});await tap('.ebSee');await wait('.ebNote');assert.equal(await sel('.ebReset').count(),0);
 await tap('.ebBack');await page.evaluate(()=>{demoRows[0].qte_servie=0;});await tap('.ebSee');await tap('.ebReset');await tap('.ebYes');
 await page.evaluate(()=>document.querySelector('.ebYes')?.click());
 await wait('.ebSee');assert.equal(await page.evaluate(()=>writeCount),2);
 await tap('.ebSee');await wait('.ebNote');assert.equal(await sel('.ebReset').count(),0);
 await tap('.ebBack');await tap('#mf #no');
 await page.evaluate(()=>besoinForm({m:2}));await tap('[data-f=lib]');
 const option=sel('.bsug [data-ar="1"]');await option.waitFor();await option.press("Enter");
 assert.equal(await sel('[data-f=lib]').inputValue(),"Article 1");
 await sel('[data-f=lib]').fill('Art');await tap('.bsug [data-ar="2"]');assert.equal(await sel('[data-f=lib]').inputValue(),"Article 2");
 assert.deepEqual(errors,[]);
 console.log('Expression de besoin · fiche, original, annulation, erreur réseau, conflit, article servi, confirmation unique, sélection clavier et tactile OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
