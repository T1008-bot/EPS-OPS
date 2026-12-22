const $=s=>document.querySelector(s),el=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),pad=n=>String(n).padStart(2,'0'),fr=(d,yr=false)=>d?d.slice(0,10).split('-').reverse().slice(0,yr?3:2).join('/'):'—',time=t=>t?+t.slice(0,2)*60+(+t.slice(3,5)):0,dur=r=>r.start&&r.end?(time(r.end)-time(r.start)+1440)%1440:0,hm=m=>m>=60?Math.floor(m/60)+' h '+(m%60?pad(m%60):''):m+' min',dd=(d,n)=>new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10),hh=m=>pad(Math.floor((m+1440)%1440/60))+':'+pad((m+1440)%60)
const icons={calendar:"M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4M17 3v4M3 10h18",l:"M20 12H4m7 7-7-7 7-7",r:"M9 5l7 7-7 7",plus:"M5 12h14M12 5v14",check:"M4 12l5 5L20 6",clock:"M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2",pin:"M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 0 1 14 0M14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0",camera:"M4 6h3l2-3h6l2 3h3q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 2-2M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",file:"M6 2h8l5 5v15H5V2h1M14 2v6h5M9 12h6M9 16h5",upload:"M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5",down:"M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",chart:"M3 20h18M6 16v-5M12 16V4M18 16V8",info:"M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 12v4M12 8v.3",eye:"M2 12S5.5 5 12 5s10 7 10 7-3.5 7-10 7S2 12 2 12M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",user:"M20 21v-2a6 6 0 0 0-6-6h-4a6 6 0 0 0-6 6v2M16 6a4 4 0 1 1-8 0 4 4 0 1 1 8 0"}
const I=k=>' <svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>',btn=(txt,fn,cls='')=>`<button type="button" class="${cls}" onclick="${esc(fn)}">${txt}</button>`,back=(txt,fn='home()')=>btn(I('l')+txt,fn,'back'),badge=(t,c='blue')=>`<span class="pill ${c}">${t}</span>`
let timer
function say(t){clearTimeout(timer);el('notice').textContent=t;el('notice').hidden=false;timer=setTimeout(()=>el('notice').hidden=true,3600)}
const closeBox=()=>el('modal').close()
function box(html){const d=el('modal');if(d.open)d.close();d.innerHTML='<div class="flow">'+html+'</div>';d.showModal()}
function localDT(){document.querySelectorAll('input[type=date],input[type=time]').forEach(e=>{
 const parent=document.createElement('span'),txt=document.createElement('span');parent.className='localdt';e.replaceWith(parent);parent.append(e,txt);txt.setAttribute('aria-hidden','true')
 const sync=()=>txt.innerHTML=(e.value?(e.type==='date'?fr(e.value,true):e.value):'—')+I(e.type==='date'?'calendar':'clock')
 e.addEventListener('input',sync);sync()
})}
function screen(title,html,top=true){el('pestStyle').media=html.includes('id="pestEntry"')?'all':'not all';closeBox();el('title').textContent=title;el('app').innerHTML=html;localDT();if(top)scrollTo(0,0)}
const names=['Désinfection','Camion balayeur','Autolaveuse'],em=['🛡️','🚛','🫧'],prefix=['PC','CB','AL'],roles=['Technicien','Conducteur','Utilisateur']
const zones=['Aire cargo','Aire de trafic du terminal','Terminal · Départs','Terminal · Arrivées','Pavillon présidentiel','Bâtiment administratif','Parking auto','Piste','Voie de circulation','Routes de service','Annexes','Aire de stationnement des équipements','Global aviation','Cargo','Autre']
const types=[['Préventive','Corrective','Urgence'],['Nettoyage courant','Nettoyage en profondeur','Autre'],['Lavage courant','Remise en état','Autre']]
const choice={pest:['Rongeurs','Insectes rampants','Insectes volants','Reptiles','Animaux errants','Désinfection des surfaces','Autre'],freq:['Ponctuelle','Quotidienne','Hebdomadaire','Mensuelle'],state:['Conforme','À surveiller','À reprendre'],machine:['AL 1','AL 2','AL 3','AL 4','Autre'],condition:['Bon état','À contrôler','En panne'],unit:['unité','L','mL','kg','g','sachet','boîte','Autre']}
const list=(n=-1)=>[...historyData].filter(v=>n<0||v.k===n).sort((x,y)=>(y.date+y.start).localeCompare(x.date+x.start))
const between=(v,start,end)=>start<=v.date&&v.date<=end
const selectOpts=(items,val)=>items.map(t=>`<option ${val===t?'selected':''}>${esc(t)}</option>`).join('')
function dash(n,idx=0){clearTimeout(watch);k=n;period=idx;[a,z]=ranges[idx];zone='';breakdown='zone';stats(true)}
function setPeriod(i){period=i;if(i!==5)[a,z]=ranges[i];stats()}
function stats(top=false){
 const rows=list(k).filter(v=>between(v,a,z)&&(!zone||pc.values(v,'zone').includes(zone))),tot=rows.reduce((s,v)=>s+dur(v),0)
 const counts=Object.create(null);rows.forEach(v=>{for(const key of pc.values(v,breakdown))counts[key]=(counts[key]||0)+1})
 const cats={zone:'Zone',type:'Type',state:'Résultat',...([{'pest':'Cible'},{'who':'Conducteur'},{'machine':'Machine'}][k])}
 const filters=[0,1,5];if(!filters.includes(period))filters.splice(2,0,period)
 screen(names[k],`${back('Interventions')}<div class="line"><h1>${em[k]} ${names[k]}</h1>${badge(fr(today(),true))}</div>
 ${btn(I('plus')+(temp.drafts[k]?'Reprendre le brouillon':'Nouveau rapport'),'edit(k)','cta')}
 ${k===0&&temp.drafts[k]?pc.resumeInfo(temp.drafts[k]):''}
 <section class="panel flow"><div class="line"><h2>Statistiques</h2><span class="small muted">${fr(a)} → ${fr(z,true)}</span></div>
 <div class="tabs">${filters.map(i=>btn(['Ce mois','7 jours','Sem. −1','Sem. −2','Mois −1','Période'][i],'setPeriod('+i+')',period===i?'active':'')).join('')}</div>
 ${period===5?`<div class="dbl"><label>Du<input type="date" value="${a}" onchange="a=this.value;stats()"></label><label>Au<input type="date" value="${z}" onchange="z=this.value;stats()"></label></div>`:''}
 <select aria-label="Filtrer par zone" onchange="zone=this.value;stats()"><option value="">Toutes les zones</option>${selectOpts([...new Set([...(k===0?pc.zones:zones),...list(k).flatMap(v=>pc.values(v,'zone'))])],zone)}</select>
 ${!a||!z||a>z?'<p class="error">Vérifiez la période sélectionnée.</p>':''}
 <div class="kpis"><div><b>${rows.length}</b>Intervention${rows.length===1?'':'s'}</div><div><b>${hm(tot)}</b>Durée cumulée</div></div>
 <div class="segment">${Object.entries(cats).map(([code,label])=>btn(label,"breakdown='"+code+"';stats()",breakdown===code?'active':'')).join('')}</div>
 ${k===0&&['zone','type'].includes(breakdown)?'<div class="sub">Chaque rapport compte une fois dans le total et une fois par choix dans le détail.</div>':''}
 ${Object.entries(counts).sort((p,q)=>q[1]-p[1]).map(([title,c])=>`<div><div class="line small"><span>${esc(title)}</span><strong>${c}</strong></div><div class="bar"><i style="width:${c/rows.length*100}%"></i></div></div>`).join('')}
 </section>${k===1?btn('📅 Planning du camion','planning()','soft'):''}
 ${records(rows)}`,top)
}
function records(rows){return `<section class="panel"><div class="line"><h2>Historique</h2>${badge(rows.length+' rapport'+(rows.length!==1?'s':''))}</div>${rows.map(v=>btn(`<span><b>${esc(v.zone)}</b><span class="sub">${fr(v.date)} · ${esc(v.start)}–${esc(v.end)} · ${names[v.k]}</span></span>${I('r')}`,"openDoc('"+v.id+"')",'row')).join('')||'<p class="sub" style="margin-top:8px">Aucune intervention sur cette période.</p>'}</section>`}
function archive(n=-1){clearTimeout(watch);k=n;screen('Rapports',back('Interventions')+'<h1>Rapports d’intervention</h1><div class="tabs">'+[-1,0,1,2].map(i=>btn(names[i]||'Tous','archive('+i+')',i===k?'active':'')).join('')+'</div>'+records(list(k)))}
function update(e){if(e.name){r[e.name]=e.value;save();if(el('duration'))el('duration').textContent=dur(r)?hm(dur(r))+(r.end<r.start?' · J+1':''):'—'}}
function field(f,label,t='text',attrs=''){let v=esc(r[f]||'');const attr=`name="${f}" oninput="update(this)" ${attrs}`;return `<label>${label}${Array.isArray(t)?`<select ${attr}><option value="">Choisir…</option>${selectOpts(t,r[f])}</select>`:t==='long'?`<textarea maxlength="${f==='note'?4000:1200}" rows="4" ${attr}>${v}</textarea>`:`<input maxlength="90" type="${t}" value="${v}" ${attr}>`}</label>`}
const pair=(a,b)=>'<div class="dbl">'+a+b+'</div>',fold=(title,html,open=false)=>`<details class="fold" ${open?'open':''}><summary>${title}</summary><div class="section">${html}</div></details>`
function form(top=false){
 if(k===0)return pc.form(top)
 screen(names[k],`<div class="line">${back('Retour','leave()')}<span id="saved">${badge(temp.drafts[k]?(local?'✓ Brouillon local':'Brouillon temporaire'):'Brouillon','green')}</span></div>
 <div class="line"><h1>Nouveau rapport</h1>${btn('Fiche vide','fresh()','plain')}</div>
 <form id="entry" class="form" onsubmit="event.preventDefault();review()">
 <section class="panel"><div class="line"><h2 class="left">${I('clock')} Intervention</h2><span class="pill blue" id="duration">${dur(r)?hm(dur(r))+(r.end<r.start?' · J+1':''):'—'}</span></div>
 ${pair(field('date','Date','date','required'),field('type','Type',types[k],'required'))}
 ${pair(field('start','Début','time','required'),field('end','Fin','time','required'))}
 ${field('zone','Zone d’intervention',zones,'required')}
 ${field('place','Emplacement ou détail','text','maxlength="90" placeholder="Poste, porte, secteur…"')}
 </section>
 <section class="panel"><h2>${I('user')} ${['Lutte antiparasitaire','Conducteur et passage','Machine et personnel'][k]}</h2>
 ${k===0?field('who','Technicien','text','required')+pair(field('pest','Cible',choice.pest,'required'),field('freq','Fréquence',choice.freq))+materials()+fold('Bon de travail, consignes et codes',field('order','N° de bon ou de BDM')+field('instructions','Consignes particulières','long')+pair(field('tcode','Code traitement'),field('ecode','Code matériel'))):k===1?pair(field('who','Conducteur','text','required'),field('badge','Badge','text','inputmode="numeric" required')):pair(field('machine','Autolaveuse',choice.machine,'required'),field('who','Utilisateur','text','required'))+pair(field('boss','Superviseur'),field('lead','Chef d’équipe'))+pair(field('s1','État avant',choice.condition,'required'),field('s2','État après',choice.condition,'required'))+pair(field('from','Batterie avant (%)','number','required min="0" max="100" inputmode="numeric"'),field('to','Batterie après (%)','number','required min="0" max="100" inputmode="numeric"'))}
 </section>
 <section class="panel" id="photos"><h2>${I('camera')} Photos de l’intervention</h2><div id="frames">${frames()}</div>
 <div class="sub">Les prises sur place incluent l’heure et la position GPS. Les imports sont identifiés séparément.</div>
 ${k===2?fold('Photos de la batterie',`<div class="photoGrid" id="batt">${slot(2)}${slot(3)}</div>`):''}
 ${fold('Légendes avant et après',field('before','Avant')+field('after','Après'))}
 </section>
 <section class="panel"><h2>${I('file')} Compte rendu</h2>${field('note','Travaux réalisés et observations','long','required placeholder="Décrivez brièvement votre intervention…"')}
 ${k===0?pair(field('state','Résultat',choice.state,'required'),field('next','Prochain contrôle','date')):field('state','Résultat',choice.state,'required')}
 ${fold('Signature · '+roles[k].toLowerCase(),'<canvas width="720" height="204" class="sign" id="sig" aria-label="Zone de signature"></canvas>'+btn('Effacer la signature','eraseSign()','plain'))}</section>
 <div class="sticky">${btn('Enregistrer','leave()')}<button class="cta" type="submit">${I('eye')} Aperçu</button></div></form>`,top)
 signPad()
}
function leave(){save();dash(k);say(local?'Brouillon enregistré sur ce navigateur.':'Brouillon en mémoire jusqu’à la fermeture de la page.')}
function materials(){return `<div class="section" id="materials">${matRows()}</div>${btn(I('plus')+'Produit ou matériel','addMat()','soft mini')}`}
function matRows(){return r.mats.map((v,i)=>`<div class="section thin"><div class="line"><strong class="small">Produit ou matériel ${i+1}</strong>${btn('Retirer','delMat('+i+')','plain')}</div><input aria-label="Désignation" maxlength="90" placeholder="Désignation" value="${esc(v.item)}" oninput="r.mats[${i}].item=this.value;save()" required><div class="dbl"><label>Quantité<input type="number" value="${esc(v.qty)}" min=".001" step="any" required inputmode="decimal" oninput="r.mats[${i}].qty=this.value;save()"></label><label>Unité<select onchange="r.mats[${i}].unit=this.value;save()">${selectOpts(choice.unit,v.unit)}</select></label></div></div>`).join('')}
function addMat(){if(r.mats.length>=24)return say("24 lignes maximum par rapport.");r.mats.push({item:'',qty:1,unit:'unité'});save();el('materials').innerHTML=matRows();el('materials').querySelectorAll('input[placeholder]')[r.mats.length-1].focus()}
function delMat(i){r.mats.splice(i,1);save();el('materials').innerHTML=matRows()}
function signPad(){
 const c=el('sig'),ctx=c.getContext('2d');let draw=false;ctx.strokeStyle='#1a3c65';ctx.lineWidth=4;ctx.lineCap='round'
 if(r.signature){const img=new Image();img.onload=()=>ctx.drawImage(img,0,0);img.src=r.signature}
 function pos(e){const b=c.getBoundingClientRect();return [(e.clientX-b.x)*c.width/b.width,(e.clientY-b.y)*c.height/b.height]}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);ctx.beginPath();ctx.moveTo(...pos(e));draw=true}
 c.onpointermove=e=>{if(draw){ctx.lineTo(...pos(e));ctx.stroke()}}
 c.onlostpointercapture=e=>{draw=false;r.signature=c.toDataURL();save()}
}
function eraseSign(){const c=el('sig');c.getContext('2d').clearRect(0,0,c.width,c.height);delete r.signature;save()}
function picMarkup(p){
 if(!p)return `<span class="empty">${I('camera')}</span>`
 return `<img alt="Justificatif" src="${esc(p.src)}">`
}
function stamp(p,en=false){
 if(!p)return ''
 if(p.upload)return en?'Uploaded file · Time and GPS unverified':'Fichier téléversé · Heure et GPS non vérifiés'
 return `${fr(p.stamp,true)} · ${p.stamp.slice(11,19)} UTC<br>${esc(p.gps)}`
}
function slot(i){const p=r.pics[i];return `<div class="pile"><strong class="small">${['Avant','Après','Batterie avant','Batterie après'][i]}</strong><div class="photo">${picMarkup(p)}${p?`<div class="photoinfo">${stamp(p)}</div>${btn('×','dropPhoto('+i+')','clear')}`:''}</div>${btn(I('camera')+'Prendre une photo','capture('+i+')','soft')}${btn(I('upload')+'Téléverser','el("upload'+i+'").click()')}<input hidden id="upload${i}" type="file" accept="image/*" onchange="upload(this,${i})"></div>`}
const frames=()=>`<div class="photoGrid">${slot(0)}${slot(1)}</div>`
function setPhoto(i,p){if(k===0)return pc.setPhoto(p);r.pics[i]=p;save();if(i<2)el('frames').innerHTML=frames();else el('batt').innerHTML=slot(2)+slot(3);}
function dropPhoto(i){setPhoto(i,null)}
async function upload(input,i){const f=input.files[0];if(!f)return;const u=URL.createObjectURL(f)
 try{const img=new Image();img.src=u;await img.decode();if(!input.isConnected)return;setPhoto(i,{src:freeze(img,img.naturalWidth,img.naturalHeight),upload:true})}catch{say('Image illisible. Essayez une photo JPEG ou PNG.')}finally{URL.revokeObjectURL(u)}
}
function freeze(frame,w,h){const c=document.createElement('canvas'),scale=Math.min(1,1200/Math.max(w,h));c.width=w*scale;c.height=h*scale;c.getContext('2d').drawImage(frame,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.84)}
let media
function stopCam(){if(media)media.getTracks().forEach(t=>t.stop());media=null}
el('modal').addEventListener('close',stopCam)
function capture(i){
 box(`<h2>Photo ${i%2?'après':'avant'} intervention</h2><div id="camera"><p class="sub">Autorisez la caméra et la localisation. La position est demandée au déclenchement et jointe à la photo. Les photos seront enregistrées avec le rapport.</p></div>${btn(I('camera')+'Activer la caméra','startCam('+i+')','cta')}${btn('Téléverser un fichier','closeBox();el("upload'+i+'").click()')}${btn('Annuler','closeBox()','plain')}`)
}
async function startCam(i){const holder=el('camera'),b=holder.nextElementSibling;b.disabled=true
 try{const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});if(!holder.isConnected||!el('modal').open){stream.getTracks().forEach(t=>t.stop());return}
 media=stream;holder.innerHTML='<video autoplay muted playsinline style="width:100%;max-height:48vh;border-radius:12px"></video><p class="sub" id="gps"></p>';const video=$('video');video.srcObject=media;await video.play();b.textContent='Prendre la photo';b.onclick=()=>shoot(i,video,b)
 }catch{stopCam();holder.innerHTML='<div class="notice">Caméra indisponible dans ce navigateur. Vérifiez les autorisations ou téléversez une photo.</div>'}finally{b.disabled=false}
}
function shoot(i,v,b){
 const err=()=>{if(el('gps'))el('gps').textContent='Position indisponible. Autorisez la localisation puis réessayez, ou utilisez Téléverser.';b.disabled=false}
 if(!navigator.geolocation||!v.videoWidth)return err()
 const stamp=new Date().toISOString(),src=freeze(v,v.videoWidth,v.videoHeight);b.disabled=true;el('gps').textContent='Position GPS en cours…'
 navigator.geolocation.getCurrentPosition(p=>{if(!b.isConnected||!el('modal').open)return;const c=p.coords;setPhoto(i,{src,stamp,lat:c.latitude,lon:c.longitude,acc:c.accuracy,gps:c.latitude.toFixed(5)+', '+c.longitude.toFixed(5)+' · ± '+Math.ceil(c.accuracy)+' m'});closeBox()},err,{timeout:12000,maximumAge:0,enableHighAccuracy:true})
}
