const fs=require('node:fs'),read=f=>fs.readFileSync(f,'utf8'),put=(f,s)=>fs.writeFileSync(f,s);
function one(s,a,b){if(s.split(a).length!==2)throw Error('Anchor '+a);return s.replace(a,()=>b)}
const script=i=>'dist/eps-app-v266-'+i+'.js'
let t=read(script(2))
const ref='${UID===SUPPR_UID?rgB("mail302","✉️ Diffusion des rapports"):""}'
t=one(t,ref,'${typeof QR327!=="undefined"&&QR327.admin()?`<div class="card"><h2>Configuration</h2>${rgB("qrmanage327","Gestion des QR codes")}</div>`:""}\n'+ref)
t=one(t,'zone:t?.lieu||"",categorie:t?.categorie','zone:d.qrLieu||t?.lieu||"",categorie:t?.categorie')
put(script(2),t)
let u=read(script(3))
u=one(u,'<button id="rg" class="hb"', '${typeof QR327!=="undefined"?QR327.launch():""}<button id="rg" class="hb"')
u=one(u,'function open(k,id,edit=false,period=0){','function open(k,id,edit=false,period=0,qrLieu=""){')
u=one(u,'initEPS({actor,k,id,edit,period,nom:','initEPS({actor,k,id,edit,period,qrLieu,nom:')
u=one(u,'/interventions-281.html?v=307','/interventions-281.html?v=327')
put(script(3),u)
let i=read('dist/interventions-281.html')
i=one(i,"function blank(){r={id:crypto.randomUUID(),k,date:today(),","function blank(){r={id:crypto.randomUUID(),k,place:api.qrLieu||'',date:today(),")
i=one(i,'r=temp.drafts[k];if(r)form(true);else blank()',`r=temp.drafts[k];if(r){form(true);if(api.qrLieu)say('Brouillon existant conservé. Vérifiez le lieu avant de continuer.')}else blank()`)
put('dist/interventions-281.html',i)
let oneJs=one(read(script(1)),'function pageLogin(err) {','function pageLogin(err) { if(typeof QR327!=="undefined")QR327.close();')
oneJs=one(oneJs,'<div><h2 style="font-size:18px">${E(ME.nom)}</h2><div class="m">${(ME.poste || RL[ME.role]) || ""}</div></div>${PV.me}',
'<div class="qr327who"><div><h2 style="font-size:18px">${E(ME.nom)}</h2><div class="m">${(ME.poste || RL[ME.role]) || ""}</div></div>${typeof QR327!=="undefined"?QR327.launch(true):""}</div>${PV.me}')
put(script(1),oneJs)
put('dist/eps-jsqr327.js',read('node_modules/jsqr/dist/jsQR.js'))
put('dist/eps-jsqr327-license.txt',read('node_modules/jsqr/LICENSE'))
put('dist/eps-qr327.js',read('node_modules/qrcode-generator/qrcode.js')+'\n;\n'+read(require('node:path').join(__dirname,'qr327.js')))
const rules=`
#epsQr327{border:0;position:fixed;inset:0;margin:0;padding:0;max-width:none;max-height:none;height:100%;height:100dvh;width:100%;background:#eaf1fb;overflow:auto;overscroll-behavior:contain}
#epsQr327::backdrop{background:#eaf1fb}
.qr327who{display:flex;align-items:center;justify-content:space-between;gap:8px}.qr327who>div{min-width:0;overflow-wrap:anywhere}
.qr327who .qr327scan{flex:none;min-height:44px;border:1px solid var(--b);background:var(--pl);color:var(--p);border-radius:12px;font-size:13px;font-weight:735;gap:5px}
#pg:has(.qr327who .qr327scan) header .qr327scan{display:none}
@media(max-width:760px){#pg:has(.qr327who .qr327scan) header :is(#hw,#ht){left:46px;right:46px;font-size:16px}}
.qr327scan svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
header .qr327scan{min-width:40px;min-height:44px;justify-content:center}
@media(max-width:760px){header:has(.qr327scan) :is(#hw,#ht){left:45px;right:92px;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;font-size:clamp(13px,3.86vw,16px)}}
@media print{body:has(#epsQr327[open])>*:not(#epsQr327){display:none!important}#epsQr327[open]{position:static;margin:0;inset:auto;display:block;max-height:none;height:auto;background:white;overflow:visible}#epsQr327::backdrop{background:white}}
`
let h=one(read('dist/index.html'),'</head>','<style>'+rules+'</style></head>')
h=one(h,'<script src="/eps-app-v266-4.js', '<script src="/eps-qr327.js"></script>\n<script src="/eps-app-v266-4.js')
put('dist/index.html',h.replaceAll('326-vols','327-qr'))
put('dist/sw.js',one(read('dist/sw.js'),'eps-ops-v326-vols','eps-ops-v327-qr'))
for(const f of [1,2,3,4].map(script).concat('dist/sw.js','dist/eps-qr327.js','dist/eps-jsqr327.js'))new Function(read(f))
console.log("EPS 327 OK")
