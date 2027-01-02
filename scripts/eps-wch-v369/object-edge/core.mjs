const MAX=2097152, MAX_JSON=2800000;
const mimes=['image/jpeg','image/png','image/webp'];
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const keyPattern=/^team\/[123]\/\d{4}-\d{2}-\d{2}\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp)$/i;
export const rasterOK=(b,m)=>{
 if(!mimes.includes(m)||b.length<12||b.length>MAX)return false;
 const at=(i,...a)=>a.every((x,j)=>b[i+j]===x);
 if(m==='image/jpeg')return at(0,255,216,255)&&at(b.length-2,255,217);
 if(m==='image/png')return at(0,137,80,78,71,13,10,26,10)&&at(b.length-8,73,69,78,68,174,66,96,130);
 return at(0,82,73,70,70)&&at(8,87,69,66,80)&&new DataView(b.buffer,b.byteOffset,b.byteLength).getUint32(4,true)+8===b.length;
};
export const digest=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
function decode(s){if(typeof s!=='string'||s.length>Math.ceil(MAX/3)*4||s.length%4||!/^[A-Za-z0-9+/]*={0,2}$/.test(s))throw Error('Image invalide');const b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));if(b.length>MAX)throw Error('Image trop grande');return b}
function encode(b){let s='';for(let i=0;i<b.length;i+=4096)s+=String.fromCharCode(...b.slice(i,i+4096));return btoa(s)}
async function body(req){
 if(Number(req.headers.get('content-length')||0)>MAX_JSON||!req.body)throw Error('Requête invalide');
 const r=req.body.getReader(),chunks=[];let n=0;try{for(;;){const {done,value}=await r.read();if(done)break;n+=value.length;if(n>MAX_JSON){await r.cancel();throw Error('Requête trop grande')}chunks.push(value)}}finally{r.releaseLock()}
 const b=new Uint8Array(n);let p=0;for(const c of chunks){b.set(c,p);p+=c.length}return JSON.parse(new TextDecoder().decode(b));
}
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Type':'application/json'};
const response=(status,x)=>new Response(JSON.stringify(x),{status,headers:cors});
export function handler(d){
 return async req=>{
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
  if(req.method!=='POST')return response(405,{error:'Méthode non autorisée'});
  let actor;try{actor=await d.authorize(req)}catch{return response(403,{error:'Accès indisponible'})}
  if(!actor||actor.pending||!['wch_referent','authenticated'].includes(actor.role))return response(403,{error:'Accès indisponible'});
  let q;try{q=await body(req);if(!q||!/^\d{4}-\d{2}-\d{2}$/.test(q.day)||!uuid.test(q.vol)||!['add','get'].includes(q.action))throw Error()}catch{return response(400,{error:'Requête invalide'})}
  const scope={p_day:q.day,p_vol:q.vol};
  if(q.action==='get'){
   if(!uuid.test(q.photo))return response(400,{error:'Requête invalide'});
   try{
    const m=await d.meta(actor,{...scope,p_photo:q.photo});
    if(!m||!keyPattern.test(m.key)||!mimes.includes(m.mime)||!Number.isInteger(m.size)||m.size<1||m.size>MAX||!(/^[0-9a-f]{64}$/).test(m.sha256))throw Error();
    const b=await d.download(m.key);
    if(b.length!==m.size||!rasterOK(b,m.mime)||await digest(b)!==m.sha256)throw Error();
    return response(200,{mime:m.mime,base64:encode(b)});
   }catch{return response(403,{error:'Justificatif indisponible'})}
  }
  if(actor.role!=='wch_referent')return response(403,{error:'Accès indisponible'});
  let b;try{b=decode(q.base64);if(!rasterOK(b,q.mime)||!['position','zone','boarding'].includes(q.kind))throw Error()}catch{return response(400,{error:'Image invalide'})}
  let x;try{
   x=await d.prepare(actor,{...scope,p_kind:q.kind,p_mime:q.mime,p_size:b.length,p_sha256:await digest(b)});
   if(!x||!uuid.test(x.id)||!keyPattern.test(x.key)||!x.key.endsWith('/'+x.id+({ 'image/png':'.png','image/webp':'.webp','image/jpeg':'.jpg'}[q.mime])))throw Error();
   await d.upload(x.key,b,q.mime);
   const result=await d.commit(x.id);
   if(!result||result.id!==x.id)throw Error();
   return response(200,result);
  }catch{
   if(x&&uuid.test(x.id))try{await d.fail(x.id)}catch{} // never delete an object; uncertain completion may already be committed
   return response(409,{error:'Justificatif non confirmé. Actualisez avant de réessayer.'});
  }
 }
}
