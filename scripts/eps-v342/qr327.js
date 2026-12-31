// EPS 327 · Scanner interne et gestion. Ne navigue jamais vers une URL issue de la caméra.
const QR327=(()=>{
 const admin=()=>!ME0&&UID===SUPPR_UID&&ME?.role==='responsable_ops'
 const permitted=()=>!!ME&&!ME0&&(!MSITE()||MSITE()==="aino")
 const css=":host{--ink:#122a50;--sub:#536985;--blue:#205bb6;--border:#d3dfee;--line:#e3ebf4;--green:#0a744f;--pale:#eaf2ff;--paper:#fff;--shadow:0 2px 3px #163e7807,0 5px 14px #163e7808}\n*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}\n:host{display:block;background:#eaf1fb;margin:0;color:var(--ink);font:540 14px/1.3 EpsGeist,system-ui,sans-serif;letter-spacing:-.13px;-webkit-print-color-adjust:exact;print-color-adjust:exact}\nbutton,select,input,textarea{font:inherit;letter-spacing:inherit;color:inherit;margin:0;padding:0;background:transparent;border:0;min-width:0}\nbutton,select{cursor:pointer}button{font-weight:690;color:var(--blue);min-height:43px;display:inline-flex;align-items:center;justify-content:center;gap:6px}\nbutton:active{background:#dfebfa}button:focus-visible,select:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid #719fec;outline-offset:1px}\nsvg{flex:none;stroke:currentColor;fill:none;stroke-width:1.95;stroke-linecap:round;stroke-linejoin:round;width:19px;height:19px;display:block}\nh1,h2,h3,p{margin:0}h1{font-size:23px;line-height:1.18;letter-spacing:-.72px;font-weight:800}\nh2{font-size:17px;font-weight:765;letter-spacing:-.43px}\nh3{font-size:15.5px;letter-spacing:-.3px;font-weight:735}\nsmall,.muted{font-size:13px;color:var(--sub);font-weight:540}\n.row,.between,header,.tools,.badge,.tab,.search,.identity,.hint,.mini,.types,.entry,.target,.qname,.field,.tip,.example,.place,.mode{display:flex;align-items:center}\n.between,header{justify-content:space-between}\n#app{max-width:470px;margin:auto;min-height:100dvh}\nheader{background:#2358a8;color:white;height:54px;padding:0 16px;font-size:16px;font-weight:800;letter-spacing:.45px}\nheader button{width:40px;color:#fff;margin:0 -9px}\nheader svg{width:22px;height:22px;stroke-width:1.85}\nheader .tools{gap:13px}\nmain{padding:0 15px 12px}\n.nav{height:48px;display:flex;align-items:center;justify-content:space-between}\n.nav button{gap:4px}.nav .scanner{gap:7px}\n.heading{margin:1px 0 14px;gap:5px}\n.solid,.light,.outline{border-radius:11px;padding:0 13px}\n.solid{background:#2666c5;color:white}.solid:active{background:#1b519f}\n.light{background:#e9f1fe}.outline{background:white;border:1px solid #c9d9ed}\n.heading .solid{min-height:41px;gap:5px}\n.card,.search,.tab{border-radius:16px;background:#fff;box-shadow:var(--shadow);border:1px solid var(--border)}\n.search{height:45px;border-radius:12px;padding:0 12px;gap:8px;color:#637998;box-shadow:0 2px 4px #15337305}\n.search input{flex:1;font-size:16px;color:var(--ink);width:0;padding:6px 0}\n.search input::placeholder{font-size:14px;color:#667895}\n.tab{padding:3px;border-radius:13px;margin:10px 0 12px}\n.tab button{flex:1;min-height:36px;font-size:13.5px;border-radius:10px;color:var(--sub);font-weight:670;gap:6px}\n.tab button:last-child{flex:1.28}\n.tab .on,.types .on{background:#2666c5;color:white}\n.tab b{font-size:12px}\n.item{margin:0 0 10px;overflow:hidden}\n.entry{gap:11px;padding:13px 13px 10px}\n.square{flex:none;width:39px;height:39px;display:grid;place-items:center;background:#eaf2ff;color:#225fbd;border-radius:11px}\n.square svg{width:23px;height:23px}.sea{background:#dcf6ef;color:#087863}.plum{background:#f0edff;color:#6155ae}.grey{background:#f1f4f8;color:#687b96}\n.name{min-width:0;flex:1;overflow-wrap:anywhere}.name small{font-size:12px;font-variant-numeric:tabular-nums;font-weight:570}\n.badge{background:#e2f6ed;color:#096941;border-radius:20px;gap:5px;padding:4px 8px;font-size:11.5px;font-weight:710;flex:none}\n.badge:before{content:\"\";width:6px;height:6px;border-radius:50%;background:#139565}\n.badge.off{background:#eef2f7;color:#5c6980}.badge.off:before{background:#7788a0}\n.target{padding:0 13px 12px;color:var(--sub);font-size:13px;font-weight:590;gap:6px}\n.target b{font-weight:645;color:var(--ink)}\n.target svg{width:14px;height:15px}\n.bar{display:flex;align-items:center;border-top:1px solid var(--line);padding:0 5px}\n.bar button{font-size:13px;min-height:42px;flex:1;gap:6px}\n.bar svg{height:16px;width:16px}\n.bar i{background:var(--line);width:1px;height:18px}\n.bar button:last-child{flex:1.18}\n.note{display:flex;align-items:flex-start;gap:8px;font-size:13px;color:var(--sub);padding:7px 4px;line-height:1.4}\n.note svg{width:17px;height:17px}\n.box{padding:15px;margin-top:13px}\n.identity{gap:12px}\n.identity .qr{width:68px;height:68px;flex:none;image-rendering:pixelated}\n.qname{gap:8px;margin-bottom:5px}.qname b{font-size:15px}\n.identity p{color:var(--sub);font-size:13px;font-weight:555}\n.identity .current{color:var(--ink);font-weight:720;font-size:14px;padding-top:2px}\n.keep{display:flex;color:#07684a;background:#e3f6ed;border-radius:10px;padding:10px;gap:7px;align-items:center;font-size:13px;font-weight:640;line-height:1.25;margin-top:13px}\n.keep svg{width:17px}\n.form{display:grid;gap:13px}\nlabel.legend,.legend{font-size:13.5px;font-weight:675;display:block}\n.field{gap:6px;margin-top:6px;border:1px solid #c7d7eb;position:relative;border-radius:10px;min-height:44px;background:#fff}\n.field input,.field select,textarea{font-size:16px;color:#122a50;width:100%;font-weight:555;padding:11px;min-height:43px;border-radius:10px;appearance:none}\n.field select{padding-right:32px}\n.field svg{color:#43658d;position:absolute;right:10px;height:16px;width:16px;pointer-events:none}\n.types{display:grid;grid-template-columns:.78fr 1.09fr 1.09fr;gap:3px;margin-top:7px;padding:3px;background:#eef3fa;border-radius:11px}\n.types button{color:#516783;font-size:13px;border-radius:9px;min-height:38px}\n#options{display:grid;gap:13px}\n.actions{display:grid;grid-template-columns:.8fr 1.2fr;gap:9px;margin:13px 0 4px}\n.actions button{min-height:47px}\n.switch{display:flex;justify-content:space-between;align-items:center;min-height:36px}\n.switch label{font-size:14px;font-weight:670}\n.switch input{appearance:none;height:28px;width:47px;border-radius:22px;background:#9aaac1;position:relative;cursor:pointer}\n.switch input:checked{background:#119062}\n.switch input:before{position:absolute;content:\"\";width:22px;height:22px;left:3px;top:3px;box-shadow:0 1px 3px #11274840;background:white;border-radius:20px}\n.switch input:checked:before{transform:translateX(19px)}\n.mode{font-size:12px;gap:7px;color:#48688f;font-weight:610}\n.full{width:100%;margin-top:11px}\n.blank{justify-content:center;padding:30px 15px;text-align:center}\n#toast{display:none;position:fixed;bottom:15px;width:min(92vw,440px);left:50%;transform:translateX(-50%);color:white;background:#132b4d;padding:13px;border-radius:12px;z-index:5;font-size:14px;text-align:center}\n#toast.on{display:block}\n.frame{margin:16px 0 14px;padding:19px 16px 16px;border-radius:19px;background:#132b4d;color:white;position:relative;overflow:hidden}\n.frame .camera{margin:auto;width:min(217px,75%);aspect-ratio:1;display:grid;place-items:center;position:relative}\n.frame .camera:after{content:\"\";position:absolute;top:52%;left:-6%;width:112%;height:2px;background:#4defc1;box-shadow:0 0 9px #2ceabd}\n.corner{position:absolute;inset:0;width:100%;height:100%;stroke:#82b1f8;stroke-width:3}\n.camera>div{background:#fff;border-radius:8px;padding:12px;width:78%;transform:rotate(3deg)}\n.camera .qr{width:100%;height:auto;display:block}\n.frame p{text-align:center;color:#e1edff;font-size:13.5px;margin-top:18px}\n.scanresult+.screenonly{margin-top:16px}.scanresult{border:1px solid #b7dfd0}\n.scanresult h2{margin-top:7px;font-size:19px}\n.scanresult .row{gap:6px}\n.green{color:#08744f}\n.scanresult .place{font-size:14px;color:var(--sub);gap:5px;margin-top:6px}\n.scanresult button{min-height:46px}\n.step{font-size:12.5px;font-weight:700;color:#47648a;display:flex;align-items:center;gap:5px}\n.tip{display:grid;grid-template-columns:29px 1fr;gap:9px;margin-top:12px}\n.tip b{color:var(--blue);background:var(--pale);height:28px;border-radius:50%;display:grid;place-items:center}\n.tip span{font-size:14px}\n.example{background:#e1ecff;color:#184f98;border-radius:9px;padding:9px 10px;gap:8px;font-size:13px}\n.destTitle{font-size:17px;letter-spacing:-.5px}\n.preview{text-align:center}.preview .qr{width:min(205px,78%);height:auto;margin:14px auto}\n@media(max-width:370px){main{padding:0 11px 12px}h1{font-size:20px}.entry{padding:12px 10px 9px;gap:7px}.target{font-size:12px;padding:0 10px 10px}.name h3{font-size:14px}.bar button,.types button{font-size:12px;gap:4px}.box{padding:12px}.tab button{font-size:12px}.badge{font-size:11px;padding:4px 6px}.actions button{padding:0 6px}.identity .qr{width:54px;height:54px}.step{font-size:11px}.qname b{font-size:13px}}\n@media(min-width:600px){:host{display:block;padding:24px 0;background:#d4e1f5}#app{box-shadow:0 5px 20px #20387017;min-height:0;background:#eaf1fb;border-radius:20px;overflow:hidden;max-width:420px}}\n@media print{:host{display:block;background:white;padding:0}#app{box-shadow:none;background:#fff;max-width:420px;min-height:0}header,.nav,.preview button,#toast,.screenonly{display:none}.preview{border:0;box-shadow:none}}\n\n.sr{position:absolute;overflow:hidden;width:1px;height:1px;clip-path:inset(100%)}\n:host{color-scheme:light;min-height:100dvh;padding-bottom:env(safe-area-inset-bottom)}\nheader{height:calc(54px + env(safe-area-inset-top));padding-top:env(safe-area-inset-top)}\n.pick{position:relative;display:flex;align-items:center;justify-content:center;gap:9px;min-height:45px;font-weight:700;color:var(--blue);overflow:hidden;cursor:pointer}\n.pick input{cursor:pointer;opacity:0;position:absolute;inset:0;width:100%}\nvideo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:14px}\nfieldset{border:none;margin:0;padding:0;min-width:0}legend{font-weight:680;font-size:14px;padding:0 0 6px}\n.choices{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}\n.choices label{position:relative;cursor:pointer}\n.choices input{width:100%;height:100%;position:absolute;opacity:0;cursor:pointer}\n.choices span{display:grid;place-items:center;border:1px solid #cbd9ed;min-height:41px;font-weight:650;font-size:13px;border-radius:10px;background:#f3f7fd}\n.choices input:focus-visible+span{outline:2px solid var(--blue)}\n.choices input:checked+span{background:#285dae;color:white;border-color:transparent}\n.choices input[value=ok]:checked+span{background:#0a774b}\n.choices input[value=ko]:checked+span{background:#b53128}\n#warning{color:#a62328;font-weight:670}\n.full{cursor:pointer}#app p,#app h1,summary{overflow-wrap:anywhere}details p,summary{margin:7px 0}summary{cursor:pointer}\n#app button:disabled{opacity:.52}\n@media print{.preview .qr{width:52mm!important}#app{min-height:0}:host{min-height:0;padding:0}}\n";
 const paths={
 home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',gear:'M9.6 3.6 10.1 2h3.8l.6 2.2 2 .9 2.1-1 2.5 2.7-1.1 2.1.9 2.1 2 .6v2.7l-2.3.6-1 2 1 2-2.4 2.4-2.1-1.1-2 .8-.7 2h-3l-.6-2.1-2-.9-2.1 1-2.5-2.6 1-2.1-.8-2.2-2-.6V11l2.1-.8.8-2-1-2.2 2.5-2.3 2.2 1.1 2.1-.7ZM15.5 12.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
 back:'M20 12H4m7-7-7 7 7 7',arrow:'M4 12h16m-6-6 6 6-6 6',down:'m6 9 6 6 6-6',next:'m9 6 6 6-6 6',plus:'M12 4v16M4 12h16',
 scan:'M3 8V5q0-2 2-2h3m8 0h3q2 0 2 2v3m0 8v3q0 2-2 2h-3m-8 0H5q-2 0-2-2v-3M2 12h20M7 7h2v2H7zM15 7h2v2h-2zM7 15h2v2H7zM15 15h2v2h-2z',
 qr:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h2v3h-2zm6 0h1v2m-7 5h2m3-2v2h2M6 6.5h1m10 0h1m-12 11h1',
 edit:'m15 5 4 4M3 21l4.8-.9L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L4 16.2ZM13 21h8',
 print:'M6 8V3h12v5M6 17H3v-7q0-2 2-2h14q2 0 2 2v7h-3M6 14h12v7H6zm11-3h1',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
 search:'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0Zm-2 5 6 6',
 check:'m5 12 4 4L19 6', ok:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM8 12l3 3 5-6',
 info:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM12 11v5m0-9v.4',
 lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM7 10V7a5 5 0 0 1 10 0v3m-5 5v2',
 plane:'m13.8 7.5 4.4-4.4c1-1 2.2-1.4 3-.5.8.8.4 2-.6 3l-4.4 4.5L18.7 19l-2.2 2-4.7-7-4.2 3.6.4 3.1-1.4 1.2-1.8-3.2-3-1.7L3 15.5l3 .3 3.7-4.1-7-4.8 2.1-2 9 2.6Z',
 clean:'M4 10h9q3 0 4 3l1 3H4Zm0 0V6h6l3 4m4 4 2-9h2M8 18.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM19 20h-7v-2h7z',
 folder:'M3 6q0-2 2-2h5l3 3h6q2 0 2 2v9q0 2-2 2H5q-2 0-2-2ZM3 10h18',
 eye:'M2 12q10-16 20 0-10 16-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2Zm4 17h2',
 close:'M5 5l14 14M5 19 19 5'
};

 const types=["Page","Sous-onglet","Formulaire"]
 const routes=[]
 const add=(id,kind,page,target,allow,run)=>routes.push({id,kind,page,target,allow,run})
 const access=p=>accSite(ACC[ME.role]||[]).includes(p)
 const goto=async p=>{if(p==='vols'){VM='prog';VD=0}if(p==='shift'){SHV=0;VD=0}await navGo(p)}
 for(const p of ['vols','sig','rap','tach','eff','rh','mag','shift','zon','tech','disc','pres','bal','frm','ir','msg','alertes','arc','prof','veille','compta','cmd']){
  if(P[p]&&V[p])add('p_'+p,0,P[p][1],'',()=>access(p),()=>goto(p))
 }
 function sub(id,p,name,allow,run){add(id,1,P[p][1],name,()=>access(p)&&allow(),run)}
 sub('regular','vols','Vols réguliers',()=>VREGON.get()==='1',()=>{VM='reg';return navGo('vols')})
 sub('special','vols','Vols spéciaux',()=>true,()=>{VM='irr';return navGo('vols')})
 sub('flightReports','vols','Rapports de vol',()=>true,()=>ACT.foliste())
 for(const p of ['rh','mag','eff','tach','shift']){
  for(const label of ({rh:['Suivi présence','Discipline','Effectifs & annuaire','Dossiers de candidature'],mag:['Expressions de besoin','Mouvements & stock','Consommation'],eff:['Équipes','Classeur'],tach:['Tâches du shift','Tâches de vol','Missions assignées'],shift:['Vue du shift','Présence & dispatching','Vols','Tâches','Rapports','Formation & briefing']})[p]){
   if(!label||typeof label!=='string')continue;
   const id='s_'+p+'_'+label.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/ig,'_').toLowerCase()
   const find=()=>navSub(p).find(a=>a[0]===label)
   sub(id,p,label,()=>!!find(),()=>find()?.[1]())
  }
 }
 add('help',2,'Help Desk','Nouvelle complainte',()=>access('sig'),async q=>{
   SGN={d:"externe",canal:"helpdesk",vols:[],ph:[],t:"",qrLieu:q.loc}
   await hdOuvrir275(SGN)
 })
 const inspector=()=>ZN_W.includes(ME.role)
 add('wc',2,'Inspections','Inspection des toilettes',inspector,null)
 add('inspect',2,'Inspections','Inspection de zone',inspector,null)
 for(const [id,k,label] of [['scrub',2,'Autolaveuse'],['sweep',1,'Camion balayeur'],['disinfect',0,'Désinfection']])
  add(id,2,'Rapports',label,()=>access('bal')&&IV281.enabled(),q=>IV281.open(k,null,true,0,q.loc))
 add('flight',2,'Vols','Ajouter un vol',()=>access('vols')&&VR.includes(ME.role),()=>ACT.vol())
 add('msgFlight',2,'Vols','Ajouter un message PSM / LDM / CPM',()=>access('vols')&&MSGR.includes(ME.role),()=>ACT.msgadd())
 add('request',2,'Magasins','Expression de besoin',()=>access('magb')||['chef_nettoyage','chef_bagages'].includes(ME.role),()=>ACT.bnew())
 add('presence',2,'Mon shift','Appel de présence',()=>access('shift')&&APW.includes(ME.role),null)
 const pages=routes.filter(t=>t.kind===0).map(t=>t.page)
 const opts={1:{},2:{}}
 for(const t of routes.filter(t=>t.kind))(opts[t.kind][t.page]??=[]).push(t.target)
 const locationIds=['help','wc','inspect','scrub','sweep','disinfect']
 const at=q=>routes.find(t=>t.kind===q.kind&&t.page===q.page&&t.target===q.target)
 function decorate(q){
  const t=routes.find(t=>t.id===q.dest)
  return {...q,kind:t?.kind??-1,page:t?.page||'Indisponible',target:t?.target||'',icon:q.dest==='wc'?'clean':t?.page==='Vols'?'plane':q.loc?'pin':'folder',tint:!q.active?'grey':q.dest==='wc'?'sea':t?.page==='Vols'?'plum':''}
 }
 let host,root,app,actor,working,active,records=[],query='',timer=0,tab=0,stream,seq=0,cam=0,hit,printing=false,lock,raf,scanBack='home'
 const qs=x=>root.querySelector(x)
 const get=()=>records.find(x=>x.id===active)
 const code=q=>'QR-'+String(q.n).padStart(4,'0')
 const content=q=>'EPS1:'+q.id
 const safe=x=>String(x??'').replace(/[<>"&']/g,c=>'&#'+c.charCodeAt(0)+';')
 const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`
 const button=(a,icon,t,cl='',id='')=>`<button type="button" data-a="${a}" data-id="${safe(id)}" class="${cl}">${icon?ic(icon):''}${t}</button>`
 const head=()=>`<header>${button('home','close','<span class="sr">Fermer</span>')}EPS OPERATIONS${admin()?button('config','gear','<span class="sr">Configuration</span>'):'<span style="width:22px"></span>'}</header>`
 const uuid=()=>crypto.randomUUID()
 function qr(q){
  const c=window.qrcode(0,'Q');c.addData(content(q));c.make()
  const n=c.getModuleCount();let d=''
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(c.isDark(y,x))d+=`M${x+4} ${y+4}h1v1h-1z`
  return `<svg role="img" aria-label="${code(q)}" viewBox="0 0 ${n+8} ${n+8}" class="qr" style="fill:#071f3d;background:white;stroke:none;shape-rendering:crispEdges"><path d="${d}"/></svg>`
 }
 function check(){if(!host?.isConnected||actor!==UID||!permitted())throw Error('Session modifiée. Rouvrez EPS.')}
 async function rpc(op,p={}){
   check();const owner=host
   const {data,error}=await sb.rpc("eps_qr327",{op,p})
   if(owner!==host)throw Error("Session terminée.")
   check()
   if(error||!data)throw Error(error?.code==='P0001'?error.message:'Opération indisponible. Vérifiez votre connexion et réessayez.')
   return data
 }
 const errorText=e=>e instanceof Error?e.message:'Vérifiez la connexion.'
 function stop(){cam++;cancelAnimationFrame(raf);stream?.getTracks().forEach(t=>t.stop());stream=null}
 function close(){
  seq++;stop();clearTimeout(timer)
  if(!host)return
  document.removeEventListener('visibilitychange',pause);window.removeEventListener('pagehide',pause)
  document.body.style.overflow=lock;host.remove();host=root=app=hit=working=actor=null;records=[];active=null
 }
 function pause(){if(stream||qs('#cam')){stop();if(qs('#restart'))qs('#restart').hidden=false}}
 function message(t){if(!root)return;clearTimeout(timer);qs('#toast').textContent=t;qs('#toast').className='on';timer=setTimeout(()=>{if(root)qs('#toast').className=''},3600)}
 function view(html){seq++;stop();app.innerHTML=html;qs('#toast').className='';host.scrollTop=0}
 function wait(text){view(head()+`<main class="box"><p role="status">${safe(text)}</p></main>`);return seq}
 function fail(e){if(!host)return;view(head()+`<main>${nav("Fermer","home")}<div class="card box">${safe(errorText(e))}${button("scan","scan","Scanner","full outline")}${admin()?button("refresh","qr","Gestion des QR codes","full light"):""}</div></main>`)}
 function start(mode){
  if(!permitted()||mode==='list'&&!admin())return toast("Accès indisponible pour ce compte.")
  if(host)close()
  actor=UID;query='';tab=0;scanBack='home';lock=document.body.style.overflow
  mdClose();navClose()
  host=document.createElement('dialog');host.id='epsQr327';host.setAttribute("aria-label","EPS · QR codes")
  document.body.append(host)
  const holder=document.createElement('div');host.append(holder);root=holder.attachShadow({mode:'open'})
  root.innerHTML='<style>'+css+'</style><div id="app"></div><div id="toast" role="status"></div>'
  app=qs('#app');app.onclick=action;host.addEventListener('cancel',e=>{e.preventDefault();close()})
  document.addEventListener('visibilitychange',pause);window.addEventListener('pagehide',pause)
  document.body.style.overflow='hidden';host.showModal()
  if(mode==='list')refresh().catch(fail);else scan().catch(fail)
 }
 async function refresh(){
  const v=wait('Chargement des QR codes…')
  const rows=await rpc('list')
  if(seq!==v)return
  records=rows.map(decorate).sort((a,b)=>b.n-a.n);list()
 }
 const badge=q=>`<span class="badge ${q.active?'':'off'}">${q.active?'Actif':'Désactivé'}</span>`;
const nav=(title='Configuration',to='config',right='')=>`<div class="nav">${button(to,'back',title)}${right}</div>`;
const info=(icon,text)=>`<div class="note">${ic(icon)}<span>${text}</span></div>`;
const dest=q=>safe(q.target||q.page);
function list(){
 view(head()+`<main>${nav('Configuration','config',button('scan','scan','Scanner','scanner'))}<div class="between heading"><h1>Gestion des QR codes</h1>${button('create','plus','Créer','solid')}</div>
 <label class="search">${ic('search')}<input id="search" type="search" value="${safe(query)}" placeholder="Rechercher un nom, un code, un lieu…" aria-label="Rechercher"></label>
 <div class="tab">${['Tous','Actifs','Désactivés'].map((t,k)=>button('tab','',t+' <b>'+records.filter(r=>!k||r.active===(k===1)).length+'</b>',k===tab?'on':'',k)).join('')}</div>
 <section id="items"></section>${info('lock','Chaque agent conserve ses droits d’accès EPS.')}</main>`);
 qs('#search').oninput=e=>{query=e.target.value;items()};items()
}
function items(){
 const norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const l=records.filter(r=>(!tab||r.active===(tab===1))&&norm([r.name,code(r),r.page,r.target,r.loc].join(' ')).includes(norm(query.trim())));
 qs('#items').innerHTML=l.map(q=>`<article class="card item">
 <div class="entry"><div class="square ${q.tint}">${ic(q.icon)}</div><div class="name"><h3>${safe(q.name)}</h3><small>${code(q)}</small></div>${badge(q)}</div>
 <div class="target">${types[q.kind]||'Indisponible'}${ic('arrow')}<b>${dest(q)}</b></div>
 <div class="bar">${button('edit','edit','Modifier','',q.id)}<i></i>${button('show','qr','Voir le QR','',q.id)}<i></i>${button('print','print','Imprimer','',q.id)}</div>
 </article>`).join('')||'<div class="card blank">Aucun QR code trouvé.</div>'
}
function field(label,prop,values,val){
 return `<label class="legend">${label}<span class="field">${values?`<select id="${prop}">${values.map(x=>`<option ${x===val?'selected':''}>${safe(x)}</option>`).join('')}</select>${ic('down')}`:`<input id="${prop}" maxlength="90" value="${safe(val)}" ${prop==='name'?'required placeholder="Ex. Toilettes · Arrivée"':prop==='obj'?'placeholder="Ex. Support de papier absent"':'placeholder="Facultatif"'}>`}</span></label>`
}
function edit(create=false){
 const q=working=create?{id:null,name:'',kind:0,page:'Vols',target:'',loc:'',active:true,icon:'qr',tint:''}:{...get()}; if(q.kind<0)return message('Destination inconnue. Actualisez EPS.');
 view(head()+`<main>${nav('QR codes','list',`<div class="mode">${ic('lock')}Accès administrateur</div>`)}
 <h1>${create?'Créer un QR code':'Modifier le QR code'}</h1>
 ${create?'':`<div class="card box"><div class="identity">${qr(q)}<div><div class="qname"><b>${code(q)}</b>${badge(q)}</div><p>Destination actuelle</p><div class="current">${types[q.kind]||'Indisponible'} · ${dest(q)}</div></div></div>
 <div class="keep">${ic('ok')}Le QR code imprimé reste valable.</div></div>`}
 <form id="f"><div class="card box form">${field('Nom du QR code','name',null,q.name)}<div><span class="legend">${create?'Destination':'Nouvelle destination'}</span><div id="types" class="types"></div></div>
 <div id="options"></div>
 <div class="switch"><label for="active">QR code actif</label><input type="checkbox" role="switch" id="active" ${q.active?'checked':''}></div></div>
 <div class="actions">${button('test','eye','Aperçu','outline')}<button class="solid" type="submit">${ic('check')}${create?'Créer le QR code':'Enregistrer'}</button></div></form>
 ${info('info',create?'Le code reste identique si la destination change.':'Le prochain scan utilisera la destination enregistrée.')}</main>`)
 qs('#name').oninput=e=>q.name=e.target.value;qs('#active').onchange=e=>q.active=e.target.checked;
 choices();
 qs('#f').onsubmit=save;
}
function choices(){
 const q=working,group=opts[q.kind],roots=group?Object.keys(group):pages;
 if(!roots.includes(q.page))q.page=roots[0];
 const targets=group?.[q.page];if(!targets?.includes(q.target))q.target=targets?.[0]||'';
 qs('#types').innerHTML=types.map((t,k)=>button('type','',t,q.kind===k?'on':'',k)).join('');
 qs('#options').innerHTML=field(q.kind===0?'Page à ouvrir':'Rubrique','page',roots,q.page)+(targets?field(types[q.kind],'target',targets,q.target):'')+(locationIds.includes(at(q)?.id)?field(q.page==='Inspections'?'Lieu à inspecter':'Lieu prérempli','loc',null,q.loc):'');
 qs('#page').onchange=e=>{q.page=e.target.value;choices()};
 if(targets)qs('#target').onchange=e=>{q.target=e.target.value;choices()};
 if(qs('#loc'))qs('#loc').oninput=e=>q.loc=e.target.value;
}



 async function save(e){
  e.preventDefault()
  const b=e.currentTarget.querySelector('[type=submit]'),q=working,route=at(q)
  if(!q.name.trim()||!route)return message("Précisez le nom et la destination.")
  const loc=locationIds.includes(route.id)?(q.loc||'').trim():''
  if(['inspect','wc'].includes(route.id)&&!loc)return message('Indiquez le lieu à inspecter.')
  if(b.disabled)return
  b.disabled=true
  try{
   const data=await rpc('save',{id:q.id||null,name:q.name.trim(),dest:route.id,loc,active:q.active,rev:q.rev})
   if(!b.isConnected)return
   const created=!q.id
   records=records.filter(x=>x.id!==data.id);records.unshift(decorate(data))
   active=data.id;tab=0;query='';list();message(code(data)+(created?' créé.':' enregistré. Le code imprimé reste identique.'))
  }catch(err){message(errorText(err))}finally{b.disabled=false}
 }
 function show(){
  const q=get()
  view(head()+`<main>${nav('QR codes','list',badge(q))}<div class="card box preview">
  <h2>EPS OPERATIONS</h2>${qr(q)}<h1>${safe(q.name)}</h1><p style="margin:9px">${code(q)} · Scanner dans EPS</p>
  <div class="screenonly">${types[q.kind]||''} · ${dest(q)}
  ${button('download','qr','Télécharger le QR en PNG','solid full')}${button('paper','print','Imprimer','outline full')}${button('edit','edit','Modifier la destination','outline full',active)}
  ${button('history','clock','Historique des inspections','light full')}</div></div></main>`)
 }
 function download(){
  const q=get(),c=window.qrcode(0,'Q');c.addData(content(q));c.make()
  const canvas=document.createElement('canvas'),n=c.getModuleCount(),size=24
  canvas.width=canvas.height=(n+8)*size
  const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#061e3a'
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(c.isDark(y,x))ctx.fillRect((x+4)*size,(y+4)*size,size,size)
  const a=document.createElement('a');a.download='EPS-'+code(q)+'.png';a.href=canvas.toDataURL("image/png");root.appendChild(a);a.click();a.remove()
 }
 const labels={sol:'Sol et propreté générale',cuvettes:'Cuvettes et chasses d’eau',lavabos:'Lavabos et miroirs',eau:'Eau et robinetterie',papier:'Papier et distributeurs',savon:'Savon',dechets:'Poubelles',etat:'Éclairage et état des équipements'}
 const date=d=>new Date(d).toLocaleString('fr-FR',{timeZone:'Africa/Nouakchott',dateStyle:'short',timeStyle:'short'})
 const status={ok:'Conforme',ko:'Anomalie',na:'Sans objet'}
 async function historyPage(offset=0){
  const q=get(),v=wait('Chargement des inspections…')
  const rows=await rpc('history',{id:q.id,offset});if(seq!==v)return
  view(head()+`<main>${nav(code(q),'show')}<h1>Inspections</h1>
   ${rows.map(r=>`<details class="card box"><summary><b>${safe(r.loc)}</b><p>${date(r.created_at)} · ${safe(r.auteur)}</p><b>${Object.values(r.points).filter(x=>x==='ko').length} anomalie(s)</b></summary>
   ${Object.entries(r.points).map(([k,val])=>`<p>${safe(labels[k])} · ${safe(status[val])}</p>`).join('')}<p>${safe(r.observation)}</p></details>`).join('')||'<div class="card box">Aucune inspection sur cette page.</div>'}
   ${offset?button('history','back','Précédentes','outline full',offset-50):''}${rows.length===50?button('history','next','Suivantes','outline full',offset+50):''}</main>`)
 }
 function inspect(q){
  const key=uuid(),keys=q.dest==='wc'?Object.keys(labels):['sol','dechets','etat']
  view(head()+`<main>${nav('Scanner','scan',code(q))}<h1>${dest(q)}</h1><div class="card box"><b>${safe(q.loc)}</b><p>${safe(ME.nom)}</p></div>
  <form id="control"><div class="card box form">
  ${keys.map(k=>`<fieldset><legend>${safe(labels[k])}</legend><div class="choices">${Object.entries(status).map(([val,label])=>`<label><input required type="radio" name="${k}" value="${val}"><span>${label}</span></label>`).join('')}</div></fieldset>`).join('')}
  <label class="legend">Observations<span class="field"><textarea rows="3" maxlength="1200" name="obs" placeholder="Obligatoires en cas d’anomalie"></textarea></span></label>
  <div id="warning" role="alert"></div>
  <button class="solid full" type="submit">${ic('check')}Enregistrer l’inspection</button></div></form>
  ${info('info','L’heure est enregistrée à la validation. Aucun message Help Desk ne sera envoyé automatiquement.')}</main>`)
  qs('#control').onsubmit=async e=>{
   e.preventDefault()
   const form=e.currentTarget,fd=new FormData(form),obs=String(fd.get('obs')).trim(),points=Object.fromEntries(keys.map(k=>[k,fd.get(k)]))
   const warn=qs('#warning'),b=form.querySelector('button')
   if(b.disabled)return
   if(Object.values(points).every(v=>v==='na'))return warn.textContent="Contrôlez au moins un point."
   if(Object.values(points).includes('ko')&&!obs){form.elements.obs.focus();return warn.textContent='Décrivez les anomalies constatées.'}
   b.disabled=true;warn.textContent='Enregistrement…'
   try{
    const saved=await rpc('inspect',{id:q.id,rev:q.rev,key,points,observation:obs})
    if(!b.isConnected)return
    view(head()+`<main><div class="card box"><h2 class="green">Inspection enregistrée</h2><p>${safe(q.loc)}</p><p>${date(saved.date)} · ${safe(ME.nom)}</p>${button('scan','scan','Scanner un autre code','solid full')}${button('home','check','Terminer','outline full')}</div></main>`)
   }catch(err){warn.textContent=errorText(err);b.disabled=false}
  }
 }
 function callForm(){
  const teams=apTeams().filter(apVis)
  view(head()+`<main>${nav('Scanner','scan')}<h1>Appel de présence</h1><div class="box card form">${teams.length?field('Équipe','team',teams,teams[0])+field('Période','moment',['Matin','Soir'],'Matin')+button('call','arrow','Ouvrir l’appel','solid full'):'Aucune équipe disponible pour ce compte.'}</div></main>`)
 }
 function allowed(q){
  const t=routes.find(t=>t.id===q.dest)
  if(!t||!t.allow())throw Error('Destination indisponible ou non autorisée pour votre compte.')
  return t
 }
 async function openHit(){
  const old=hit,v=wait('Vérification du QR code…')
  const q=old.legacy?old:decorate(await rpc('resolve',{id:old.id}))
  if(seq!==v)return
  if(q.rev!==old.rev)return found(q)
  const t=allowed(q)
  if(['wc','inspect'].includes(q.dest))return inspect(q)
  if(q.dest==='presence')return callForm()
  close()
  try{await t.run(q)}catch{toast("Impossible d’ouvrir la destination.")}
 }
 function found(q){
   allowed(q);hit=q
   view(head()+`<main>${nav('Scanner','scan')}<h1>QR code reconnu</h1><div class="card box scanresult">
    <div class="between"><b class="row green">${ic('ok')}EPS OPERATIONS</b><small>${q.legacy?'Accès direct':code(q)}</small></div><h2>${safe(q.name)}</h2>
    <div class="place">${ic('arrow')}${dest(q)}</div>${q.loc&&q.loc!==q.name?`<p>${safe(q.loc)}</p>`:''}
    ${button('open','arrow','Ouvrir dans EPS','solid full')}</div>${button('scan','scan','Scanner un autre code','outline full')}</main>`)
 }
 async function resolve(raw){
  const text=raw.trim(),match=/^EPS1:([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/i.exec(text)
  if(!match){
   const old=/^https:\/\/eps-ops-nkc\.vercel\.app\/\?p=(vols|rap|eff|tach)$/.exec(text)
   if(!old)throw Error("Ce QR code n’est pas une étiquette EPS reconnue.")
   return found(decorate({legacy:true,dest:'p_'+old[1],name:P[old[1]][1]}))
  }
  const v=wait('Vérification du QR code…')
  const q=await rpc('resolve',{id:match[1]})
  if(seq===v)found(decorate(q))
 }


 let decoder
 function loadDecoder(){
  if(window.jsQR)return Promise.resolve(window.jsQR)
  return decoder??=new Promise((resolve,reject)=>{
   const s=document.createElement("script");s.src='/eps-jsqr327.js'
   s.onload=()=>resolve(window.jsQR)
   s.onerror=()=>{decoder=null;reject(Error('Scanner indisponible. Vérifiez la connexion.'))}
   document.head.appendChild(s)
  })
 }
 function canvasCode(el,w,h,max,fn){
  if(!w||!h)return
  const c=document.createElement('canvas'),scale=Math.min(1,max/Math.max(w,h))
  c.width=Math.round(w*scale);c.height=Math.round(h*scale)
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(el,0,0,c.width,c.height)
  const result=fn(ctx.getImageData(0,0,c.width,c.height).data,c.width,c.height,{inversionAttempts:'dontInvert'})
  c.width=c.height=0;return result?.data
 }
 async function scan(){
  view(head()+`<main>${nav(scanBack==='list'?'QR codes':'Fermer',scanBack,`<span class="mode">${ic('phone')}Dans l’application</span>`)}
   <h1>Scanner un QR code</h1><div class="frame">
   <div class="camera"><video id="cam" muted playsinline autoplay></video><svg class="corner" viewBox="0 0 220 220"><path d="M3 38V12Q3 3 12 3H38M182 3H208Q217 3 217 12V38M217 182V208Q217 217 208 217H182M38 217H12Q3 217 3 208V182"/></svg></div>
   <p id="guide" role="status">Autorisez la caméra pour scanner.</p></div><div id="restart" hidden>${button('scan','scan','Relancer la caméra','solid full')}</div>
   <label class="pick outline full">${ic('qr')}Lire un QR code sur une photo<input type="file" accept="image/*" id="photo"></label>
   ${info('lock','Lecture sur cet appareil. Aucune image n’est envoyée.')}
   ${admin()?button('refresh','qr','Gestion des QR codes','outline full'):''}</main>`)
  const v=qs('#cam'),guide=qs('#guide'),reset=qs('#restart'),token=cam
  const problem=t=>{stop();guide.textContent=t;reset.hidden=false}
  qs('#photo').onchange=async e=>{
   const file=e.target.files?.[0];if(!file)return
   e.target.value='';stop();const snap=cam,url=URL.createObjectURL(file)
   try{const im=new Image;im.src=url;await im.decode();const fn=await loadDecoder()
    if(snap!==cam)return
    const raw=canvasCode(im,im.width,im.height,1500,fn)
    if(!raw)return problem('Aucun code lisible. Cadrez une seule étiquette.')
    await resolve(raw)
   }catch(err){if(v.isConnected)problem(errorText(err));else if(root)fail(err)}finally{URL.revokeObjectURL(url)}
  }
  try{
   const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:960}}})
   if(cam!==token||!v.isConnected||document.hidden){s.getTracks().forEach(t=>t.stop());return}
   stream=s;v.srcObject=s;v.muted=true;await v.play();const fn=await loadDecoder()
   if(cam!==token)return
   guide.textContent='Placez le QR code dans le cadre'
   let last=-1000
   function loop(t){
    if(cam!==token)return
    if(t-last>235&&v.readyState>=2){
     last=t;let raw
     try{raw=canvasCode(v,v.videoWidth,v.videoHeight,850,fn)}catch{return problem('Lecture interrompue. Réessayez.')}
     if(raw){stop();resolve(raw).catch(fail);return}
    }
    raf=requestAnimationFrame(loop)
   }
   raf=requestAnimationFrame(loop)
  }catch(err){if(token===cam)problem(err.name==='NotAllowedError'?'Autorisez la caméra dans les réglages ou choisissez une photo.':'Caméra indisponible. Choisissez une photo ou réessayez.')}
 }
 function preview(){
  const q=working;qs('#prev')?.remove()
  qs('#f').insertAdjacentHTML('beforebegin',`<div id="prev" class="card box"><div class="between"><h2>Aperçu</h2>${button('closePrev','close','Fermer')}</div><p>${safe(q.page)}${q.target?' → '+dest(q):''}</p>${qs('#loc')&&q.loc?`<p>${safe(q.loc)}</p>`:''}</div>`);host.scrollTop=0
 }
 async function action(e){
  const b=e.target.closest('[data-a]');if(!b)return
  const a=b.dataset.a,id=b.dataset.id
  try{
   check()
   if(['edit','print','show'].includes(a))active=id
   const actions={config:()=>{close();ACT.rgl()},home:close,list,refresh,scan,show,edit:()=>edit(),create:()=>edit(true),tab:()=>{tab=Number(id);list()},type:()=>{working.kind=Number(id);choices()},test:preview,closePrev:()=>qs('#prev')?.remove(),open:openHit,history:()=>historyPage(Number(id)||0),print:()=>{show();window.print()},paper:()=>window.print(),download,
    call:()=>{const t=qs('#team').value,m=qs('#moment').value==='Soir'?'soir':'matin';close();return apOpen(t,m)}}
   if(a==='scan'&&qs('#items'))scanBack='list'
   if(Object.hasOwn(actions,a))await actions[a]()
  }catch(err){if(b.isConnected)message(errorText(err));else if(root)fail(err);else toast("Opération indisponible.")}
 }
 ACT.qrscan327=()=>start('scan')
 ACT.qrmanage327=()=>start('list')
 return {admin,permitted,close,launch:(home=false)=>permitted()?`<button type="button" data-a="qrscan327" class="hb qr327scan" aria-label="Scanner un QR code" title="Scanner un QR code">${ic('scan')}${home?"Scanner":""}</button>`:''}
})()
