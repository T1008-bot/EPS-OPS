// Référentiels partagés par le formulaire et la validation.
export const zoneMap={
 Airside:['Aire de trafic du terminal','Aire cargo','Terminal · Départs','Terminal · Arrivées','Pavillon présidentiel','Piste','Voie de circulation','Routes de service','Aire de stationnement des équipements','Global aviation','Autre zone Airside'],
 Landside:['Salon VIP commercial · Départ','Salon VIP gouvernemental · Départ','Salon VIP gouvernemental · Arrivée','Bâtiment administratif','Annexes','Parking auto','Hall public · Départs','Hall public · Arrivées','Cargo','Parvis du terminal','Autre zone Landside']
}
export const categories=Object.keys(zoneMap)
export const serviceZones=['Aire cargo','Aire de trafic du terminal','Terminal · Départs','Terminal · Arrivées','Pavillon présidentiel','Bâtiment administratif','Parking auto','Piste','Voie de circulation','Routes de service','Annexes','Aire de stationnement des équipements','Global aviation','Cargo','Autre']
export const modes=['Préventive','Corrective','Urgence','Capture','Sécurisation de zone']
export const targets=['Rongeurs','Insectes rampants','Insectes volants','Reptiles','Animaux errants','Chats','Chiens','Serpents','Scorpions','Désinfection des surfaces','Autre']
export const gear=['Filet de capture à manche (épuisette)','Pince longue de préhension (scorpions)','Pince à serpent','Cage de capture','Caisse de transport','Gants de protection','Cônes et ruban de balisage','Pulvérisateur','Nébuliseur','Poste d’appâtage','Autre matériel']
export const needsGear=r=>r.types.includes('Capture')||r.method==='Capture'
export const methods=['Essuyage des surfaces','Pulvérisation','Nébulisation','Application de gel','Épandage','Pose d’appâts','Piégeage','Inspection et contrôle','Capture','Sécurisation de zone','Autre']
export const leader=a=>/superviseur|chef\s+d.?\s*[ée]quipe/i.test(a.fonction||'')
export const person=a=>a.nom+' · '+a.matricule
// Les références de saisie complètent le stock, sans créer d'article ni de mouvement de magasin.
export const references=[
 ['colle','Colle pour souris','g'],['plaque','Plaque engluée','Unité'],['appat','Appât pour souris','g'],
 ['raticide','Raticide','Kg'],['insect','Insecticide','Litre'],['poudre','Insecticide en poudre','Kg'],
 ['gel','Gel anti-cafards','g'],['larves','Larvicide','g'],['rep','Répulsif','Litre'],
 ['surface','Désinfectant de surface','Litre'],['solide','Désinfectant en poudre','Kg']
].map(([key,nom,unite])=>({id:'pc:'+key,nom,unite}))
const normalItem=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
export const product=a=>{
 const name=normalItem(a.nom)
 if(!a.unite||a.actif===false||!name||/materiel|tenue|^epi\b/.test(normalItem(a.categorie)))return false
 return /^(produit )?(delta super insect|mastercio microb|yucky-b pour les chiens)$/.test(name)||
  /\b(desinfectants?|desinfection|insecticides?|raticides?|rodenticides?|souricides?|larvicides?|repulsifs?|acaricides?|anti[ -]?parasitaire[s]?|plaques? engluees?)\b/.test(name)||
  /\b(colle|appats?|gel|anti)\b.*\b(souris|rats?|rongeurs?|insectes?|cafards?|blattes?|moustiques?|fourmis|serpents?|chiens?)\b/.test(name)
}
export function catalogFor(articles){
 const stock=articles.filter(product)
 return [...stock,...references.filter(ref=>!stock.some(a=>normalItem(a.nom)===normalItem(ref.nom)))]
}
export function measures(a){
 if(!a?.unite)return {}
 const options=Object.create(null),u=a.unite
 options[u]=1
 for(const [name,factor] of Object.entries(a.choix_stock?.unites||{})){
  if(name&&name.length<=18&&name!==u&&Number.isFinite(+factor)&&+factor>0)options[name]=+factor
 }
 if(/^(l|litres?)$/i.test(u))options.mL=.001
 if(/^kg$/i.test(u))options.g=.001
 if(u==='g')options.Kg=1000
 return options
}

