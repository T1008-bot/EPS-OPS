'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
function patch(file,update){
 const f='dist/'+file;
 let s=fs.readFileSync(f,'utf8');
 function rep(a,b,n=1){
  if(s.split(a).length!==n+1)throw Error(file+' · '+a.slice(0,92)+' matches '+(s.split(a).length-1));
  s=s.split(a).join(b)
 }
 function block(a,b,replacement){
  const i=s.indexOf(a),j=s.indexOf(b,i+1);
  if(i<0||j<i)throw Error(a);
  rep(s.slice(i,j),replacement)
 }
 update(rep,block);
 if(file.endsWith('.js'))new vm.Script(s,{filename:file});
 fs.writeFileSync(f,s)
}
const lib='supabase-2.45.4.js';
if(crypto.createHash('sha256').update(read(lib)).digest('hex')!=='96277ec00e19df476d7396a8a2586b41ed1033dcf680f5aa79b0c556059792b8')throw Error('Module de connexion');
fs.copyFileSync(path.join(__dirname,lib),'dist/'+lib);
patch('index.html',rep=>{
 rep('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js','/'+lib);
 rep('supabase\\.min\\.js','supabase(?:-2\\.45\\.4|\\.min)\\.js');
 rep('334-visa','335-ouverture',5)
});
patch('sw.js',rep=>rep('334-visa','335-ouverture'));
patch('eps-app-v266-1.js',(rep,block)=>{
 rep('const sb = supabase.createClient(',read('start335.js')+'\nconst sb = supabase.createClient(');
 rep('{auth:{flowType:"pkce",detectSessionInUrl:false}}','{auth:{flowType:"pkce",detectSessionInUrl:false},global:{fetch:net335.request}}');
 block('function epsRetry295() {','function epsSlow295(g,mn) {','');
 rep('function pageLogin(err) {','function pageLogin(err) { clear335();');
 rep('const { data: { session } } = await sb.auth.getSession(); __mk("session");',
 'const state335=await session335(); __mk("session");\n  const expected335=passkeyUid||social?.uid||null;\n  if(state335.error&&(!state335.error.status||state335.error.status>=500||[408,429].includes(state335.error.status)))return epsRetry295(expected335);\n  const session=state335.data?.session;');
 rep('if(profileError)return epsRetry295();','if(profileError)return epsRetry295(expected335||session.user.id);\n  clear335();');
 rep('  if (!session) return pageLogin();','  if (!session) return pageLogin();');
 rep('const { data } = await sb.rpc("login_par_email", { p_email: id }); if (!data)','const { data,error:lookup } = await sb.rpc("login_par_email", { p_email: id }); if(lookup)return toast("Service EPS indisponible pour le moment. Réessayez dans un instant."); if (!data)');
 rep('if (error) return pageLogin("Identifiant ou mot de passe incorrect.");','if (error && (!error.status||error.status>=500||[408,429].includes(error.status)))return toast("Le service de connexion EPS ne répond pas. Réessayez dans un instant.");\n    if (error) return pageLogin("Identifiant ou mot de passe incorrect.");');
 rep('for (let attempt=0; attempt<2; attempt++) {\n    const ac=new AbortController(), timer=setTimeout(()=>ac.abort(),8500);','for (let attempt=0; attempt<2; attempt++) {\n    const ac=new AbortController(), timer=setTimeout(()=>ac.abort(),attempt?4100:3700);');
 rep('    if (!attempt) await new Promise(resolve=>setTimeout(resolve,450));','    if(navigator.onLine===false)break;\n    if (!attempt) await new Promise(resolve=>setTimeout(resolve,350));');
 rep('ymd(shiftStart())); ST = {}; (data || []).forEach','ymd(shiftStart())); if(!data)return; ST = {}; (data || []).forEach');
 rep('const [{ data }, { data: dsp }] = await Promise.all([sb.from("situation_staff")','const [{ data }, { data: dsp },ps,meps] = await Promise.all([sb.from("situation_staff")');
 rep('.then(r => (PSV = r.data || [], r), () => ({ data: [] }))','');
 rep('.then(r => (MYPS = (r.data || [])[0] || null, r), () => ({ data: [] })) : null]);', ' : null]);\n  if(ps?.data) PSV=ps.data; if(meps?.data) MYPS=meps.data[0]||null;\n  if(!data||!dsp)return;lastRA335=Date.now();');
 rep('AL = (data || []).map(flight285.alert); await loadChk();','if(!data)return; AL = data.map(flight285.alert); await loadChk();');
 rep('  const L = (vs || []).filter(v => v.statut != "annule" && (v.source != "prevision" || v.confirme)), ids','  if(!vs)return;\n  const L = vs.filter(v => v.statut != "annule" && (v.source != "prevision" || v.confirme)), ids');
 rep('  CKD = {}; (ck || []).forEach','  if(!ck)return;\n  CKD = {}; ck.forEach');
 // La première ouverture attend déjà le chargement des prises de service dans BOOT.
 rep('V.shift = async () => { if (!SANSAPP) SANSAPP = await sb.rpc("noms_sans_acces_app")','V.shift = async () => { const noms335 = SANSAPP||sb.rpc("noms_sans_acces_app")');
 rep('const [{ data: rp }, sjr] = await Promise.all([q.order("cree_le"','const [{ data: rp, error:rapport335 }, sjr,,,sans335] = await Promise.all([q.order("cree_le"');
 rep('BOOT, SHV ? null : loadRA().catch(() => {})]);','BOOT, SHV ? null : shiftRA335().catch(() => {}),noms335]);\n  if(rapport335||sjr?.error)throw Error("Données du shift indisponibles. Réessayez dans un instant.");\n  if(sans335?.length) SANSAPP=sans335;');
});
patch('eps-app-v266-3.js',rep=>{
 rep('BOOT = Promise.all([loadAG(), loadST(), loadAL(), loadCFG().catch(() => { })]); BOOT.catch(() => { }); setInterval(() => { loadST(); loadAL(); }, 60000);','open335=true; BOOT = Promise.all([loadAG(), loadST(), loadAL(), loadCFG().catch(() => { })]).finally(()=>{open335=false;checked335=Date.now()}); BOOT.catch(() => { }); startPoll335();');
});
console.log('EPS 335 · accès et reprise de la connexion');
