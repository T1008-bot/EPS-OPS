export function apply321(html){
  // N’afficher que les heures connues. Le programme et la fiche utilisent les mêmes libellés.
  const old='["Heure prévue / estimée / "+nature320, [AL0.heure_prevue, ETA, val320].map(x => x || "—").join(" / ")]';
  const next='...(SCH ? [[A0 ? "STA" : "STD", SCH]] : []), ...(ETA ? [[A0 ? "ETA" : "ETD", ETA]] : []), ...(val320 ? [[nature320,val320]] : [])';
  if(html.split(old).length!==3) throw Error("Deux lignes d’horaires attendues dans la carte d’affectation");
  return html.split(old).join(next);
}
