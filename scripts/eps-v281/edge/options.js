// Référentiels partagés par le formulaire et la validation.
export const zoneMap={
 Airside:['Aire de trafic du terminal','Aire cargo','Terminal · Départs','Terminal · Arrivées','Pavillon présidentiel','Piste','Voie de circulation','Routes de service','Aire de stationnement des équipements','Global aviation','Autre zone Airside'],
 Landside:['Salon VIP commercial · Départ','Salon VIP gouvernemental · Départ','Salon VIP gouvernemental · Arrivée','Bâtiment administratif','Annexes','Parking auto','Hall public · Départs','Hall public · Arrivées','Cargo','Parvis du terminal','Autre zone Landside']
}
export const categories=Object.keys(zoneMap)
export const modes=['Préventive','Corrective','Urgence']
export const methods=['Essuyage des surfaces','Pulvérisation','Nébulisation','Application de gel','Épandage','Pose d’appâts','Piégeage','Inspection et contrôle','Autre']
export const leader=a=>/superviseur|chef\s+d.?\s*[ée]quipe/i.test(a.fonction||'')
export const person=a=>a.nom+' · '+a.matricule
export const product=a=>/^(produits d['’]entretien|désinfection|lutte antiparasitaire|gestion animale|produits et consommables)/i.test(a.categorie||'')
export function measures(a){
 if(!a?.unite)return {}
 const options=Object.create(null),u=a.unite
 options[u]=1
 for(const [name,factor] of Object.entries(a.choix_stock?.unites||{})){
  if(name&&name.length<=18&&name!==u&&Number.isFinite(+factor)&&+factor>0)options[name]=+factor
 }
 if(/^(l|litres?)$/i.test(u))options.mL=.001
 if(/^kg$/i.test(u))options.g=.001
 if(a.nom==='Javel (5 L)'&&u==='Bidon'){options.Litre=.2;options.mL=.0002}
 return options
}

