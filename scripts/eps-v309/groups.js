const apMember309=(a,e)=>a.equipe===e||(e==="Équipe 4"&&a.equipe==="Chauffeurs");
const apChef309=a=>/^chef/i.test(a.fonction||"");
function apGroups309(L){
 const groups=[["Chefs d’équipe",[]],["Chauffeurs",[]],["Agents",[]]];
 for(const g of L)groups[apChef309(g)?0:g.equipe==="Chauffeurs"?1:2][1].push(g);
 return '<style>.apG309:where(:not(:has(.apr:not([hidden]):not([style*="display: none"])))){display:none}.apG309>h3{font-size:15px;margin:12px 0 0;padding:9px 10px;background:var(--n);color:white;border-radius:9px;display:flex;justify-content:space-between}</style>'+groups.filter(([,a])=>a.length).map(([t,a])=>`<section class="apG309"><h3>${t}<span>${a.length}</span></h3>${a.map(apRow).join("")}</section>`).join("");
}