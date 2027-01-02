import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const require=createRequire(import.meta.url),{build}=require('./build-ui.cjs'),{chromium}=require('playwright');
const html=build({fixture:true}).replace(/https:\/\/[^\"']+\.supabase\.co/g,'https://fixture.invalid').replace(/sb_publishable_[A-Za-z0-9_-]+/g,'SYNTHETIC-ONLY').replace('<head>','<head><meta http-equiv="Content-Security-Policy" content="default-src \'self\' data: blob:; connect-src \'self\'; script-src \'self\' \'unsafe-inline\'; style-src \'self\' \'unsafe-inline\';">'),fixtureScript=`
window.__calls=[];window.__messages=[{id:101,auteur_nom:'Superviseur fictif',texte:'Test de transmission PMR',created_at:'2027-01-01T17:00:00Z'}];window.__notices=[{id:201,titre:'Préparation PMR · exemple',corps:'Vol synthétique XX123',ref:'pmr:flight:00000000-0000-4000-8000-000000000010',lu:false},{id:202,titre:'Message test',corps:'Assistance PMR · groupe fictif',ref:'msg:11:101',lu:false}];window.__data={profile:{id:'synthetic-user',nom:'TEST ONE',matricule:'TEST'},day:'2027-01-01',team:1,shift:{state:{},revision:0},flights:[{id:'00000000-0000-4000-8000-000000000010',num:'XX123',air:'Compagnie fictive',dir:'D',city:'Destination fictive',scheduled:'2027-01-01T18:00:00Z',eta:null,stand:'4',gate:'2',request:null,status:'scheduled',state:{},revision:0,photos:[]}]};
const result=data=>({data,error:null});
window.supabase={createClient(){return {schema(){return this},auth:{getSession:async()=>({data:{session:{user:{id:'test'}}}}),updateUser:async()=>({error:null}),signOut:async()=>({error:null})},rpc:async(name,args={})=>{
window.__calls.push({name,args});let x=window.__data;
if(name==='pmr369_me')return result({nom:'TEST ONE',id:'test',must_change:false,team:1});
if(name==='pmr369_bootstrap'){const d=structuredClone(x);if(args.p_day&&args.p_day!==x.day){d.day=args.p_day;d.readOnly=true}return result(d);}
if(name==='pmr369_notifications')return result(structuredClone(window.__notices));
if(name==='pmr369_notification_read'){const n=window.__notices.find(n=>n.id===args.p_id);if(n)n.lu=true;return result(!!n)}
if(name==='pmr369_conversations')return result([{id:11,nom:'Assistance PMR · groupe fictif'}]);
if(name==='pmr369_messages'){if(args.p_conv!==11)return {error:{message:'Conversation indisponible'}};return result(structuredClone(window.__messages))}
if(name==='pmr369_message_send'){if(args.p_conv!==11)return {error:{message:'Conversation indisponible'}};window.__messages.push({id:101+window.__messages.length,auteur_nom:'TEST ONE',texte:args.p_text,created_at:new Date().toISOString()});return result(true)}
if(name==='pmr369_archive_status')return result({linkedCount:1,lastImported:'2027-01-01T18:30:00Z'});
if(name==='pmr369_history')return result([{shift_day:'2026-12-31',team:1}]);
if(name==='pmr369_shift_save'){x.shift.revision++;x.shift.state[args.p_action]={...args.p_data,at:new Date().toISOString()};return result(x.shift)}
if(name==='pmr369_flight_save'){const f=x.flights.find(z=>z.id===args.p_vol);f.revision++;f.state[args.p_action]={...args.p_data,at:new Date().toISOString()};if(args.p_action==='final'){f.ref='PMR-TEST';f.state.final.ref=f.ref}return result({revision:f.revision,state:f.state,ref:f.ref})}
if(name==='pmr369_photo_add'){const f=x.flights.find(z=>z.id===args.p_vol);const id=crypto.randomUUID(),p={id,kind:args.p_kind,title:args.p_title,at:new Date().toISOString(),mime:args.p_mime,base64:args.p_base64};(f.photos||=[]).push(p);return result(p)}
if(name==='pmr369_photo_get'){const f=x.flights.find(z=>z.id===args.p_vol);return result(f.photos.find(p=>p.id===args.p_photo))}
if(name==='pmr369_photo_remove'){const f=x.flights.find(z=>z.id===args.p_vol);f.photos=f.photos.filter(p=>p.id!==args.p_photo);return result(true)}
return {error:{message:'Fixture unknown RPC '+name}}
}}}};
`;
if(process.argv.includes('--export')){const out=process.argv[process.argv.indexOf('--export')+1];if(!out)throw Error('Synthetic output folder required');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'index.html'),html);fs.writeFileSync(path.join(out,'supabase-2.45.4.js'),fixtureScript);fs.writeFileSync(path.join(out,'mobile.html'),'<html lang="fr"><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"><style>body{margin:0;background:#e6ebf2;font:14px system-ui;text-align:center}header{padding:10px;background:#fff}iframe{display:block;width:390px;max-width:100vw;height:844px;margin:10px auto;border:1px solid #778;border-radius:16px;background:white}button{margin:4px}</style></head><body><header><b>FIXTURE SYNTHÉTIQUE · Aucun compte ni donnée de production</b><br><button onclick="document.querySelector(\'iframe\').style.width=\'360px\'">360 px</button><button onclick="document.querySelector(\'iframe\').style.width=\'390px\'">390 px</button></header><iframe title="Écran mobile PMR de test" src="/index.html"></iframe></body></html>');console.log('Synthetic static fixture exported');process.exit(0)}
const server=createServer((req,res)=>{if(req.url==='/supabase-2.45.4.js'){res.writeHead(200,{'content-type':'application/javascript'});res.end(fixtureScript)}else{res.writeHead(200,{'content-type':'text/html'});res.end(html)}});
await new Promise(r=>server.listen(process.argv.includes('--serve')?3690:0,'127.0.0.1',r));
if(process.argv.includes('--serve')){console.log('Synthetic fixture: http://127.0.0.1:3690/');await new Promise(()=>{});}
const b=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});const page=await b.newPage({viewport:{width:390,height:844}});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
try{
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:')?r.continue():r.abort());
 await page.goto('http://127.0.0.1:'+server.address().port);
 await page.getByText('Mon shift PMR',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Commencer'}).click();
 await page.locator('[data-action=keyReceive]').click();
 await page.waitForFunction(()=>window.__calls.some(x=>x.name==='pmr369_shift_save'&&x.args.p_action==='key'));
 await page.getByRole('button',{name:'Contrôler les fauteuils'}).click();
 for(const [k,v] of Object.entries({total:5,ready:3,hs:1,repair:1,cabin:1,loc0:4,loc1:0,loc2:0,loc3:0,loc4:0,loc5:0,loc6:0}))await page.locator('#'+k).fill(String(v));
 await page.locator('[data-action=inventory]').click();
 await page.waitForFunction(()=>window.__calls.some(x=>x.name==='pmr369_shift_save'&&x.args.p_action==='inventory'));
 await page.locator('#bottom [data-go=flights]').click();
 await page.getByText('XX123',{exact:true}).click();
 await page.locator('#agents').fill('2');
 // Select explicit rendezvous from generated UI.
 const point=page.locator('#pointDetail');if(await point.count()){const tag=await point.evaluate(e=>e.tagName);if(tag==='SELECT')await point.selectOption({index:1});else await point.fill('Porte 2')}
 await page.locator('[data-action=plan]').click();
 await page.waitForFunction(()=>window.__calls.some(x=>x.name==='pmr369_flight_save'&&x.args.p_action==='plan'));
 await page.locator('#bottom [data-go=reports]').click();
 await page.locator('[data-go^="report:"]').first().click();
 assert.equal(await page.locator('#rAgents').inputValue(),'');
 await page.locator('#rAgents').fill('2');await page.locator('#r0').fill('1');await page.locator('#r1').fill('0');await page.locator('#r2').fill('0');
 await page.locator('[data-action=saveDraft]').click();
 await page.waitForFunction(()=>window.__calls.some(x=>x.name==='pmr369_flight_save'&&x.args.p_action==='draft'));
 await page.locator('[data-action=reportSend]').click();
 await page.waitForFunction(()=>window.__calls.some(x=>x.name==='pmr369_flight_save'&&x.args.p_action==='final'));
 assert.deepEqual(errors,[]);
 console.log('mobile browser workflow key/inventory/plan/draft/final synthetic passed');
}catch(e){console.error('browser fixture failed',e.message,errors);process.exitCode=1}finally{await b.close();server.close()}
