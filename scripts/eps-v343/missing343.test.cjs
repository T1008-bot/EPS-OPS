// UI test using the real built-in module, isolated synthetic data and mock RPC.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const source=fs.readFileSync(require('node:path').join(__dirname,'missing343.js'),'utf8');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 for(const viewport of [{width:390,height:844},{width:1280,height:900}]){
 const page=await browser.newPage({viewport});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setContent('<div id="cp337"><div id="buttons"></div><button id="dep342">Dépenses</button><table><tr data-cp-row="test"><td><input data-cf="salaire_base"></td></tr></table></div><div id="modal"></div>');
 await page.addScriptTag({content:`
  let ME={role:'responsable_comptabilite'},VUE=false,CPY=false,PSEL='tout',UID='mock',ACT={},calls=0,fail=false,month='2026-12-01',opened=0,msg='';
  let rows=[{id:1,kind:'source',label:'Classeur source',done:false},{id:2,kind:'supplier',label:'Fournisseur',done:false},{id:3,kind:'salary',label:'Salaire',target:'test',done:false}];
  const $=s=>document.querySelector(s),E=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const cpRead339=()=>true,cpVisible337=()=>true,cpId337=()=>month+UID,cpIdle337=async()=>{};
  const period342=()=> 'décembre 2026',month342=()=>month,toast=t=>msg=t;
  const mdOpen=h=>$('#modal').innerHTML=h,mdClose=()=>$('#modal').innerHTML='',editExpenses342=()=>opened++;
  const sb={rpc:async(name,args)=>{calls++;if(fail)return {error:true};if(name==='paie_infos_confirmer_source343'){rows[0].done=true;return{data:null}}return{data:month==='2026-12-01'?structuredClone(rows):[]}}};
  `+source+`
  function render(){document.querySelector('#buttons').innerHTML=mi343Button();mi343Refresh();}
  document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)ACT[b.dataset.a](b)});
  render();
 `});
 const badge=page.locator('[data-mi-badge]');
 await page.waitForFunction(()=>document.querySelector('[data-mi-badge]').textContent==='3');
 await page.locator('#missing343').click();await page.locator('#mi343Dialog').waitFor();assert.equal(await page.locator('#mi343Dialog h2').textContent(),'Informations manquantes · 3');
 await page.locator('[data-mi-open="3"]').click();assert(await page.locator('[data-cf="salaire_base"]').evaluate(x=>x===document.activeElement));
 await page.evaluate(()=>{rows[2].done=true;mi343Refresh()});await page.waitForFunction(()=>document.querySelector('[data-mi-badge]').textContent==='2');
 await page.locator('#missing343').click();await page.locator('[data-mi-open="2"]').click();assert.equal(await page.evaluate(()=>opened),1);
 await page.evaluate(()=>{rows[1].done=true;mi343Refresh()});await page.waitForFunction(()=>document.querySelector('[data-mi-badge]').textContent==='1');
 await page.locator('#missing343').click();await page.locator('[data-mi-confirm="1"]').click();assert.equal(await page.locator('#mi343Error').textContent(),'Indiquez la référence du document source.');
 await page.locator('[data-mi-ref="1"]').fill('source-test.xlsx');await page.locator('[data-mi-confirm="1"]').click();
 await page.waitForFunction(()=>document.querySelector('[data-mi-badge]').textContent==='0');
 await page.locator('#mi343Close').click();
 await page.evaluate(()=>{fail=true;mi343Refresh()});await page.waitForFunction(()=>document.querySelector('[data-mi-badge]').textContent==='?');
 await page.evaluate(()=>{fail=false;month='2027-01-01';render()});await page.waitForFunction(()=>document.querySelector('#missing343').hidden);
 const before=await page.evaluate(()=>calls);
 await page.evaluate(()=>{ME.role='approvisionnement';render()});assert.equal(await page.locator('#missing343').count(),0);assert.equal(await page.evaluate(()=>calls),before);
 assert.deepEqual(errors,[]);
 await page.close();console.log(viewport.width+'px: état 3→2→1→0, navigation, source, erreur, autre mois, droits OK');
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1});
