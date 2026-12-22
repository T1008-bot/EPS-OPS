// Un même texte pour le contrôle, la remise, l'aperçu et le PDF final.
const MAP287=(()=>{
 const clean=x=>String(x??"").normalize("NFC").replace(/\s+/g," ").trim();
 const strong=value=>({value,bold:true});
 const isDraft=d=>!!d.a_signer_282||d.statut==="propose"||d.statut==="refuse";
 const months="janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split(" ");
 function date(value){
   const s=String(value||"").slice(0,10);
   const t=Date.parse(s+"T00:00:00Z");
   if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==s)return "";
   const [y,m,j]=s.split("-");
   return (+j===1?"1er":+j)+" "+months[m-1]+" "+y;
 }
 function context(e){
   return {remise:e.remise_app_le||e.signe_le,suite:e.de_etape==="refus"?"refus":
     e.de_etape==="signee"&&clean(e.reponse)?"reponse":"inconnue"};
 }
 async function load(id){
   const d=await deLoad(id);
   if(d.type!=="MAP"||!clean(d.de_ref))return d;
   let source;
   if(d.parent_id){
     const {data,error}=await sb.rpc("eps_map_contexte_287",{p_id:d.id});
     if(error)throw Error("Date de remise inaccessible. Actualisez le dossier.");
     source=data;
   }else{
     // Référence saisie à la main : rapprochement exact dans les seuls dossiers accessibles.
     const {data,error}=await sb.from("discipline").select("signe_le,remise_app_le,de_etape,reponse")
       .eq("matricule",d.matricule).eq("type","DE").eq("ref",clean(d.de_ref)).maybeSingle();
     if(error)throw Error("Vérification de la demande impossible. Réessayez.");
     if(data)source=context(data);
   }
   return {...d,source287:source};
 }
 function reference(ref,source){
   const when=date(source?.remise),refusal=source?.suite==="refus";
   const line=["Nous faisons suite à la demande d’explication référencée ",strong(clean(ref))];
   if(when)line.push(refusal?", qui vous a été présentée le ":", qui vous a été remise le ",strong(when));
   line.push(refusal?". Votre refus de répondre et de signer cette demande a été constaté.":".");
   return line;
 }
 const plain=line=>line.map(x=>typeof x==="string"?x:x.value).join("");
 function body(d){
   const femme=d.civilite==="Mme",cv=femme?"Madame":"Monsieur";
   const n=Number(d.mp_jours||d.mp_jours_propose);
   const duration=n>0?(JW[n]?JW[n]+" ("+n+")":String(n))+" jour"+(n>1?"s":""):"[durée à fixer]";
   const start=date(d.mp_debut),end=date(d.mp_fin),back=date(d.reprise);
   const paragraphs=[[cv+","]];
   if(clean(d.de_ref)){
     paragraphs.push(reference(d.de_ref,d.source287));
   }else{
     // Mise à pied autonome : ne jamais inventer de demande ni de réponse.
     if(clean(d.faits))paragraphs.push([clean(d.faits)]);
     if(clean(d.qualification)&&!/^Vous êtes prié de fournir ci-dessous une explication/.test(d.qualification))
       paragraphs.push([clean(d.qualification)]);
   }
   const cause=clean(d.de_ref)&&d.source287?.suite==="reponse"?"Après examen de votre réponse, ":"Après examen du dossier, ";
   const decision=[cause,"nous avons décidé de vous infliger une mise à pied disciplinaire de ",strong(duration)];
   if(start&&start===end)decision.push(", le ",strong(start),".");
   else decision.push(", du ",strong(start||"[début à fixer]")," au ",strong(end||"[fin à fixer]")," inclus.");
   paragraphs.push(decision);
   const instruction=clean(d.consignes)||"Vous êtes tenu"+(femme?"e":"")+" de vous présenter à votre chef d’équipe le jour de votre reprise, à l’heure de début de votre service.";
   paragraphs.push(["Votre reprise de service est fixée au ",strong(back||"[date à fixer]"),". ",instruction],
     ["Toute récidive entraînera des mesures disciplinaires plus strictes, conformément au règlement intérieur de l’entreprise."],
     ["Veuillez agréer, "+cv+", l’expression de nos salutations distinguées."]);
   return paragraphs;
 }
 function prose(d){
   return body(d).map(line=>"<p>"+line.map(x=>typeof x==="string"?E(x):"<b>"+E(x.value)+"</b>").join("")+"</p>").join("");
 }
 // Les dates sont lues au moment du rendu, même après une nouvelle correction.
 function intro(e){return plain(reference(e.ref,context(e)))}
 async function preview(id){
   const w=window.open("","_blank");
   try{
     if(w)w.document.body.textContent="Préparation du document…";
     const d=await load(id),file=await pdf(d,await deImgs(d));
     if(!w||w.closed)return pdfLivrer(file,deFichier(d),false);
     const url=URL.createObjectURL(file);
     w.location.replace(url);
     setTimeout(()=>URL.revokeObjectURL(url),180000);
   }catch(e){if(w)w.close();toast(e.message||"Aperçu indisponible.")}
 }

 async function pdf(d,images={},checkOnly=false){
   const doc=await pdfDocumentA4(),W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight();
   const a=d.agents||{},fem=d.civilite==="Mme",draft=isDraft(d),refusal=d.de_etape==="refus";
   const heading="NOTIFICATION DE MISE À PIED DISCIPLINAIRE";
   const issue=String((d.de_etape?d.created_at:d.decide_le)||d.created_at||"").slice(0,10);
   const pos=a.fonction||("Agent"+(fem?"e":"")+" de "+(/manut/i.test(a.service||"")?"manutention":"nettoyage"));
   const rows=[
     ["À",clean(d.civilite)+" "+clean(a.nom)+" - Matricule n° "+clean(d.matricule)],
     ["Fonction",[pos,equipeNomLong(a.equipe||"")].filter(Boolean).join(" - ")],
     ["Affectation",d.affectation||a.service||"—"],["Référence",d.ref]
   ];
   const notice=body(d);
   const stamp=d.signe_le?fd(new Date(d.signe_le).toISOString().slice(0,10))+" à "+hm(d.signe_le):"";
   const received=refusal?
     ["Refus de signer constaté"+(stamp?" le "+stamp:"")+" en présence du témoin "+clean(d.temoin_nom)+".",
       clean(d.refus_motif),"Signature du témoin"] :
     ["Je soussigné"+(fem?"e":"")+" "+clean(a.nom)+", reconnais avoir reçu un exemplaire de la présente notification.",
       "Mention : « Lu et reçu, pour décharge »","Date : "+(stamp||"____ / ____ / ________"),"Signature"];
   const sign=draft?null:images.etab;
   const receipt=refusal?images.temoin:images.agent;
   if(!checkOnly&&!draft&&((d.sig_etab||d.revision_282)&&!sign || d.signe_le&&!receipt))
     throw Error("Signature indisponible. Réessayez pour générer le document complet.");
   const margin=16.8,right=W-margin,width=W-2*margin,ink="#111111",navy="#072448",rule="#b8bdc4";
   const tasks=[],pt=25.4/72;
   const font=(size,bold)=>{doc.setFont("helvetica",bold?"bold":"normal");doc.setFontSize(size)};
   // Les polices PDF standard couvrent le français. Conserver les autres alphabets sans substitution.
   const unicode=s=>/[^\u0020-\u007e\u00a0-\u00ffŒœŸ’‘“”–—…€]/u.test(s);
   const ctx=document.createElement("canvas").getContext("2d");
   const measure=(s,size,bold)=>{
     if(unicode(s)){ctx.font=(bold?"bold ":"")+"100px Arial";return ctx.measureText(s).width/100*size*pt}
     font(size,bold);return doc.getTextWidth(s);
   };
   function line(x,y,x2,y2,color=rule,thickness=.22){
     tasks.push(()=>{doc.setLineWidth(thickness);doc.setDrawColor(color);doc.line(x,y,x2,y2)});
   }
   function box(x,y,w,h,fill){
     tasks.push(()=>{doc.setLineWidth(.22);doc.setDrawColor(rule);if(fill)doc.setFillColor(fill);doc.rect(x,y,w,h,fill?"FD":"S")});
   }
   function print(s,x,y,size,bold,color,w){
     tasks.push(()=>{
       if(!unicode(s)){font(size,bold);doc.setTextColor(color);doc.text(s,x,y);return}
       const c=document.createElement("canvas"),h=size*pt;
       c.width=Math.max(1,Math.ceil(w*12));c.height=Math.ceil(h*18);
       const g=c.getContext("2d");g.font=(bold?"bold ":"")+(12*h)+"px Arial";g.fillStyle=color;
       g.fillText(s,0,12*h,c.width);doc.addImage(c,"PNG",x,y-h,w,1.5*h);
     });
   }
   // La largeur est calculée avec la police de chaque segment (dates en gras incluses).
   function paragraph(content,x,y,max,size,leading,bold=false,align="left",color=ink){
     const parts=Array.isArray(content)?content:[content];
     let used=0,runs=[],space=false;
     const flush=(wrapped=false)=>{
       if(!runs.length)return;
       let left=x+(align==="center"?(max-used)/2:align==="right"?max-used:0);
       const blanks=runs.filter(t=>t.s===" ").length;
       const extra=align==="justify"&&wrapped&&blanks>2?Math.min(size*pt*.32,(max-used)/blanks):0;
       for(const item of runs){
         print(item.s,left,y+size*pt,item.size,item.bold,color,item.w);
         left+=item.w+(item.s===" "?extra:0);
       }
       y+=leading;runs=[];used=0;
     };
     const add=(s,b)=>{
       let w=measure(s,size,b),gap=used&&space?measure(" ",size,false):0;
       if(used&&used+gap+w>max-.5){flush(true);gap=0}
       if(w>max-.5){
         let chunk="";
         for(const ch of s){
           if(chunk&&measure(chunk+ch,size,b)>max-.5){add(chunk,b);flush();chunk=""}
           chunk+=ch;
         }
         if(chunk)add(chunk,b);
         return;
       }
       if(gap)runs.push({s:" ",w:gap,bold:false,size});
       runs.push({s,w,bold:b,size});used+=gap+w;space=false;
     };
     for(const part of parts){
       if(part&&typeof part==="object"){add(clean(part.value),true);continue}
       for(const s of String(part??"").normalize("NFC").split(/(\s+)/)){
         if(!s)continue;
         if(/^\s/.test(s)){space=true;continue}
         if(!space&&/^[,.;!?]/.test(s)&&runs.length){
           const prev=runs.pop();used-=prev.w;add(prev.s+s,prev.bold);
         }else add(s,bold);
       }
     }
     flush();return y;
   }
   const signBox=(img,x,y,w,h)=>{
     if(!img){line(x,y+h-2,x+w*.76,y+h-2,"#60656b");return}
     tasks.push(()=>{
       const p=doc.getImageProperties(img),scale=Math.min(w/p.width,h/p.height);
       doc.addImage(img,p.fileType,x,y+(h-p.height*scale)/2,p.width*scale,p.height*scale);
     });
   };
   function layout(size,spacing){
     tasks.length=0;
     const k=size/11,lead=size*pt*spacing,gap=4.25*k*(spacing/1.48),pad=2.1*k;
     let y=16.6;
     const yRef=paragraph(d.ref,margin+width*.52,y+4,width*.48,8.4*k,4*k,false,"right","#444444");
     paragraph("EPS.SARL | OPÉRATIONS",margin,y+1,width*.52,12*k,5*k,true,"left",navy);
     paragraph(draft?"PROJET · DOCUMENT DISCIPLINAIRE":"DOCUMENT DISCIPLINAIRE",margin+width*.52,y,width*.48,8.4*k,4*k,false,"right","#444444");
     y=Math.max(y+8,yRef)+3;line(margin,y,right,y,navy,.8);
     y=paragraph("Fait à Nouakchott, le "+(fd(issue)||"__________"),margin,y+5*k,width,size,lead,false,"right");
     y=paragraph(heading,margin,y+4*k,width,12*k,6*k,true,"center",navy);
     y=paragraph(d.objet,margin,y+1.4*k,width,size,lead,true,"center")+3.7*k;
     for(const [key,value] of rows){
       const split=width*.28,top=y;
       y=paragraph(clean(value),margin+split+pad,top+1.4*k,width-split-2*pad,size,lead);
       y=Math.max(y,top+1.4*k+lead)+1.4*k;
       box(margin,top,split,y-top,"#f1f4f9");box(margin+split,top,width-split,y-top);
       paragraph(key,margin+pad,top+1.4*k,split-2*pad,size,lead,true);
     }
     y+=gap;
     for(const part of notice)y=paragraph(part,margin,y,width,size,lead,false,"justify")+gap;
     y+=1.7*k;
     const top=y,cell=width/2,inside=cell-2*pad,ls=margin+pad,rs=margin+cell+pad;
     let yl=paragraph("ÉTABLIE PAR",ls,top+pad,inside,size,lead,true);
     let yr=paragraph("ACCUSÉ DE RÉCEPTION ET DÉCHARGE",rs,top+pad,inside,size,lead,true);
     for(const v of [d.etabli_nom||"La Direction",d.etabli_fonction||"Opérations"])
       yl=paragraph(v,ls,yl,inside,size,lead);
     for(const v of received.slice(0,-1).filter(Boolean))yr=paragraph(v,rs,yr,inside,size,lead);
     const labelY=Math.max(yl,yr);
     yl=paragraph("Signature",ls,labelY,inside,size,lead);
     yr=paragraph(received.at(-1),rs,labelY,inside,size,lead);
     y=Math.max(yl,yr)+.5;
     const signHeight=16*k;
     signBox(sign,ls,y,inside-2,signHeight);
     signBox(receipt,rs,y,inside-2,signHeight);
     y+=signHeight+pad;
     box(margin,top,cell,y-top);box(margin+cell,top,cell,y-top);
     y+=gap;line(margin,y,right,y);
     return paragraph("Document interne RH | Copie : dossier personnel     "+clean(d.ref),margin,y+1.8,width,8.3*k,4*k,false,"left","#555555");
   }
   let bottom;
   for(const [size,spacing] of [[11,1.48],[11,1.39],[10.5,1.36],[10,1.32],[9.5,1.29],[9,1.25],[8.5,1.22]]){
     bottom=layout(size,spacing);
     if(bottom<=H-14)break;
   }
   if(bottom>H-14)throw Error("Texte trop long pour une page A4 lisible. Vérifiez l’objet et les consignes.");
   if(checkOnly)return;
   for(const draw of tasks)draw();
   if(doc.getNumberOfPages()!==1)throw Error("Format A4 inattendu.");
   doc.setProperties({title:deFichier(d).replace(/\.pdf$/i,""),subject:heading});
   return doc.output("blob");
 }
 return {body,prose,load,pdf,preview,intro,context};
})();
