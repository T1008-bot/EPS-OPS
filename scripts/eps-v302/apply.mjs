import {apply304} from "../eps-v304/apply.mjs";
import {readFileSync} from "node:fs";
export function apply302(html){
  function insert(anchor,s){
    if(!html.includes(anchor)||html.indexOf(anchor)!==html.lastIndexOf(anchor))throw Error("EPS diffusion · "+anchor);
    html=html.replace(anchor,()=>s+anchor);
  }
  const read=f=>readFileSync(new URL(f,import.meta.url),"utf8");
  insert('  mdpliste() { mdpListe(); },',read('diffusion.js')+'\n');
  insert('<div class="card"><h2>🔔 Notifications</h2>', '${UID===SUPPR_UID?rgB("mail302","✉️ Diffusion des rapports"):""}\n');
  html=html.replace('</head>', '<style>'+read('diffusion.css')+'</style></head>');
  return apply304(html);
}
