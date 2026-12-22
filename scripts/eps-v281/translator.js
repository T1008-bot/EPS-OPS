// Modèle français-anglais exécuté par le navigateur. Seules les ressources statiques sont téléchargées.
let loading
async function init(){
 const cdn='https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/'
 const response=await fetch(cdn+'transformers.min.js',{credentials:'omit',referrerPolicy:'no-referrer'})
 const bytes=await response.arrayBuffer()
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(x=>x.toString(16).padStart(2,'0')).join('')
 if(digest!=='bcf7cf304e51f470ed59409622b9d6ffbad80dfcf5baf6a40c919e4b9c4ff812')throw Error('library')
 const mod=URL.createObjectURL(new Blob([bytes],{type:'text/javascript'}))
 const {pipeline,env}=await import(mod);URL.revokeObjectURL(mod)
 env.allowLocalModels=false;env.backends.onnx.wasm.numThreads=1;env.backends.onnx.wasm.wasmPaths=cdn
 return pipeline('translation','Xenova/opus-mt-fr-en',{revision:'6b166a182780e118c997879d0ad5be4b53671644',quantized:true})
}
function vocabulary(v,k){
 const s=v.trim().replace(/\s+/g,' ').replace(/[.]$/,'').toLowerCase()
 const ref={
  'aucune trace récente de passage':'No recent signs of activity.',
  'contrôle du poste et nettoyage des abords':'Monitoring station checked and surrounding area cleaned.',
  'inspection de la zone de fret':'Cargo area inspected.',
  'sol sec après intervention':'Dry floor after cleaning.',
  'nettoyage terminé, aucun débris visible':'Cleaning complete. No visible debris.',
  'sable retiré le long des lignes de guidage':'Sand removed along the guidance lines.',
  'marquage et abords vérifiés en fin de passage':'Markings and surrounding areas checked after sweeping.',
  'aucune anomalie constatée':'No issues found.',
  'aucun problème à signaler':'No issues to report.',
  'aucun débris':'No debris.', 'entretien effectué':'Maintenance completed.',
  'nettoyage effectué':'Cleaning completed.', 'nettoyage terminé':'Cleaning completed.',
  'intervention terminée':'Work completed.', 'intervention effectuée':'Work completed.',
  'rien à signaler':'No issues to report.', 'ras':'No issues to report.',
  'aucune présence de nuisibles':'No signs of pests.',
  'présence de sable':'Sand present.', 'sable sur la piste':'Sand on the runway.',
  'piste nettoyée':'Runway cleaned.', 'piste dégagée':'Runway clear.',
  'terminal':'Terminal', 'parking':'Car park','poste de surveillance':'Monitoring station'
 }
 if(Object.hasOwn(ref,s))return ref[s]
 let m=s.match(/^aucune? (rongeur|insecte|rat|souris|cafard|moustique|nuisible|serpent|scorpion|fourmi) (détecté|observé|trouvé|signalé|aperçu)e?$/)
 if(m)return 'No '+({rongeur:'rodents',insecte:'insects',rat:'rats',souris:'mice',cafard:'cockroaches',moustique:'mosquitoes',nuisible:'pests',serpent:'snakes',scorpion:'scorpions',fourmi:'ants'})[m[1]]+' '+({détecté:'detected',observé:'observed',trouvé:'found',signalé:'reported',aperçu:'sighted'})[m[2]]+'.'
 m=s.match(/^quai (\w+)(?:\s*[·,–-]\s*porte (\w+))?$/)
 if(m)return 'Loading bay '+m[1].toUpperCase()+(m[2]?' · Door '+m[2].toUpperCase():'')
 if(k!==1)return
 m=s.match(/^(balayage (?:mécanique )?(?:du |des ))?postes? (\w+)(?: à (\w+))?$/)
 if(m)return (m[1]?'Mechanical sweeping of ':'')+(m[3]?'Stands ':'Stand ')+m[2].toUpperCase()+(m[3]?' to '+m[3].toUpperCase():'')+(m[1]?'.':'')
 m=s.match(/^piste (\w+)$/);if(m)return 'Runway '+m[1].toUpperCase()
}
function airportTerms(src,text,k){
 let out=text
 if(/\binterventions?\b/i.test(src)&&!/chirurg/i.test(src))out=out.replace(/\bsurgery\b/gi,k===1?'sweeping':'pest control work')
 if(/\bsol\b/i.test(src))out=out.replace(/\b(?:indoor )?soil\b/gi,'floor')
 if(/\bpiste\b/i.test(src))out=out.replace(/\btrack\b/gi,'runway')
 if(k===1){
  if(/\bpostes?\b/i.test(src))out=out.replace(/\b(stations?|posts?)\b(?= \d)/gi,x=>x.toLowerCase().endsWith('s')?'stands':'stand')
  if(/balayage|intervention/i.test(src))out=out.replace(/\bscanning\b/gi,'sweeping')
 }
 return out.replace(/\bguiding lines\b/gi,'guidance lines')
}

self.onmessage=async ({data})=>{
 try{

  const fields=[]
  for(const value of data.words){
   let out=[]
   for(const line of value.split(/(?:\n+|(?<=\.)\s+(?=[A-ZÀ-ÖØ-Þ]))/)){
    let str=line.trim()
    const known=vocabulary(str,data.k)
    if(known){out.push(known);continue}
    while(str){
     const translate=await(loading??=init())
     let n=str.length
     if(n>340){n=str.lastIndexOf(' ',340);if(n<1)n=340}
     const input=str.slice(0,n).replace(/\binterventions?\b/gi,data.k===1?'balayage':'opération de nettoyage').replace(/\bsol sec\b/gi,'sol intérieur sec').replace(/\bsuite à la prestation\b/gi,'après les travaux')
     const result=await translate(input,{max_new_tokens:192,num_beams:2})
     if(!result[0]?.translation_text)throw Error('empty')
     out.push(airportTerms(str.slice(0,n),result[0].translation_text.trim(),data.k));str=str.slice(n).trim()
    }
   }
   fields.push(out.join(' '))
  }
  self.postMessage({fields})
 }catch{loading=null;self.postMessage({error:true})}
}
