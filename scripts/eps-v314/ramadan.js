// Même calendrier prévisionnel que celui de la distribution. Une annonce locale prime.
const ram314=(()=>{
 const seasons=[["2027-02-08",29],["2028-01-28",29],["2029-01-16",29],["2030-01-05",30],["2030-12-26",29],["2031-12-16",29],["2032-12-04",30],["2033-11-23",30],["2034-11-12",30],["2035-11-01",30]];
 const days=(a,b)=>(Date.parse(a)-Date.parse(b))/864e5;
 const plus=(a,n)=>new Date(Date.parse(a)+n*864e5).toISOString().slice(0,10);
 function list(o){
  const r=o.k==="ramadan"?o:OCCL?.find(x=>x.k==="ramadan");
  const f=o.k==="fitr"?o:OCCL?.find(x=>x.k==="fitr");
  return seasons.map(([d,n])=>{
   const m=r?.date_corrigee,exact=m&&Math.abs(days(m,d))<=15;
   const start=exact?m:d;
   const count=(exact||(!m&&d===seasons[0][0]))&&r?.duree?+r.duree:n;
   const fin=f?.date_corrigee;
   const end=fin&&[29,30].includes(days(fin,start))?fin:plus(start,count);
   return o.k==="fitr"?[plus(end,-(o.avance||0)),plus(end,(+o.duree||1)-1)]:[start,plus(end,-1)]
  })
 }
 const special=(o,t)=>["ramadan","fitr"].includes(o.k)&&o.regle==="hijri"&&t>="2026-12-01"&&t<="2035-12-01";
 const next=(o,t)=>list(o).find(x=>x[1]>=t);
 function banner(o,force){
  const w=next(o,today()),num=w&&w[0]<=today()?days(today(),w[0])+1:1;
  const ar=o.langue==="fr"?"":occT(o.txt_ar||"",o),fr=o.langue==="ar"&&ar?"":occT(o.txt,o);
  const gold="#ffda8e",uid=force?"rp314":"ra314";
  const stars=Array.from({length:35},(_,i)=>{
    const x=(i*71)%386+4,y=(i*i*17+6)%112+4;
    return i%6===0?`<path transform="translate(${x} ${y}) scale(.6)" d="M0-5 1-1 5 0 1 1 0 5-1 1-5 0-1-1Z" fill="#fff0c9"/>`:`<circle cx="${x}" cy="${y}" r="${i%2?.88:.55}" fill="#fce7ac" opacity=".8"/>`;
  }).join("");
  function lamp(x,y,scale){
   return `<g transform="translate(${x} ${y}) scale(${scale})" fill="none" stroke="${gold}" stroke-width="1.05"><path d="M0-100V-8M-8 0Q-6-5 0-7Q6-5 8 0Z" fill="#af8045"/><circle cy="-8" r="1.5"/><circle cy="12" r="26" stroke="none" fill="url(#${uid}glow)"/><path d="M-8 1H8L6 21L0 26L-6 21Z" fill="#ffd27a"/><path d="M-7 1H7L5 20H-5Z" fill="#ffeabb" stroke="#b78746"/><path d="M-3 1L-2 20M3 1L2 20M-8 21H8M0 26V30" stroke="#b78336"/><circle cy="31" r="1.25" fill="${gold}"/></g>`
  }
  return `<div class="occb ram314">
  <style>
  .ram314{isolation:isolate;position:relative;overflow:hidden;box-sizing:border-box;background:linear-gradient(114deg,#0b2349 7%,#10385a 51%,#14696b 100%);min-height:152px;display:flex;align-items:center;color:#fff;border-radius:17px;box-shadow:0 5px 14px #0a355221;margin-bottom:12px;padding:16px 36% 22px 18px;text-align:left}
  .ram314 .sky{position:absolute;height:100%;width:100%;inset:0;z-index:-2}
  .ram314 .sil{position:absolute;height:100%;max-width:45%;right:0;bottom:0;z-index:-1;overflow:visible}
  .ram314 .copy{display:grid;gap:4px;justify-items:start;min-width:0;overflow-wrap:anywhere}
  .ram314 .copy b{font-size:clamp(19px,5.4vw,26px);line-height:1.1;font-weight:790;letter-spacing:-.5px;text-wrap:balance}
  .ram314 .copy small{line-height:1.35;color:#dbeef3;font-size:12px;font-weight:500;text-wrap:balance}
  .ram314 .ar{font:600 24px/1.33 'Noto Naskh Arabic','Geeza Pro',Tahoma,serif;color:#ffdfa0}
  .ram314 .tag314{font-size:10px;letter-spacing:1.4px;color:#ffdb91;font-weight:760;display:flex;align-items:center;gap:7px}
  .ram314 .tag314:after{content:"";width:31px;height:1px;background:#ffdb9190}
  .ram314 button{position:absolute;top:0;right:0;color:white;background:none;cursor:pointer;border:none;width:36px;height:36px;font-size:16px}
  @media(prefers-reduced-motion:no-preference){.ram314 .stars{animation:star314 4s ease-in-out infinite alternate}@keyframes star314{from{opacity:.46}to{opacity:1}}}
  </style>
  <svg class="sky" viewBox="0 0 390 172" preserveAspectRatio="none" aria-hidden="true">
   <defs><linearGradient id="${uid}dune"><stop stop-color="#0a2949"/><stop offset="1" stop-color="#318681"/></linearGradient></defs>
   <g class="stars">${stars}</g>
   <path d="M0 157Q60 124 195 150Q274 166 390 113V172H0Z" fill="url(#${uid}dune)" opacity=".55"/>
   <path d="M0 159Q100 138 192 159T390 136V172H0Z" fill="#0d334d" opacity=".8"/>
   <path d="M0 164Q76 154 198 164T390 142V175H0Z" fill="#091f3c" stroke="#dbbd7b" stroke-width=".7"/>
  </svg>
  <svg class="sil" viewBox="0 0 177 172" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
   <defs><radialGradient id="${uid}glow"><stop stop-color="#ffd588" stop-opacity=".65"/><stop offset="1" stop-color="#ffcf74" stop-opacity="0"/></radialGradient>
    <linearGradient id="${uid}moon" x1=".12" y1=".15" x2=".8" y2=".99"><stop stop-color="#fff7d5"/><stop offset="1" stop-color="#ffc765"/></linearGradient>
    <g id="${uid}tower"><path d="M-4 0V-61L-7-67H-4V-82L0-91L4-82V-67H7L4-61V0Z" fill="#09223b"/><path stroke="#dfbf80" d="M-7-67H7M-4-81H4M0-89V-94"/><path stroke="#fed78c" stroke-width="1.5" d="M0-77V-72M0-55V-50"/></g>
   </defs>
   ${lamp(30,25,.74)}${lamp(54,47,.97)}${lamp(132,20,.68)}
   <circle cx="104" cy="74" r="49" fill="url(#${uid}glow)" opacity=".41"/>
   <path fill="url(#${uid}moon)" d="M113 42a28 28 0 1 0 17 43A25 25 0 0 1 113 42Z"/>
   <path d="M121 51l1.7 5.3 5.3 1.7-5.3 1.7L121 65l-1.7-5.3L114 58l5.3-1.7Z" fill="#ffe19e"/>
   <g fill="#0c3c50"><path d="M4 162Q3 146 23 139Q43 146 42 162Z"/><path d="M43 165V124L47 111L51 124V165M117 155Q125 117 171 121V170H117Z"/></g>
   <use href="#${uid}tower" transform="translate(153 160) scale(1.08)"/>
   <use href="#${uid}tower" transform="translate(67 162) scale(.72)"/>
   <path d="M28 172V159H40V152H57V147H80Q73 128 95 118L104 112Q108 115 115 118Q137 128 130 147H145V138H177V172Z" fill="#09223b"/>
   <path d="M79 147H131M104 113V104M101 106Q100 110 106 109" stroke="#d8ba74" stroke-width="1.1" fill="none"/>
   ${[86,95,104,113,122,138,158,167].map(x=>`<path transform="translate(${x} ${x>150?145:154})" d="M-1.6 6V1Q0-3 1.6 1V6Z" fill="#f9cf82"/>`).join("")}
  </svg>
  ${force?"":'<button type="button" data-a="occx" aria-label="Masquer pour aujourd’hui">✕</button>'}
  <div class="copy"><div class="tag314">JOUR ${String(num).padStart(2,"0")}</div>
  ${ar?`<div lang="ar" dir="rtl" class="ar">${E(ar)}</div>`:""}${fr?`<b>${E(fr)}</b>`:""}
  ${o.sous?`<small>${E(occT(o.sous,o))}</small>`:""}</div></div>`
 }
 return {list,special,next,banner};
})();
