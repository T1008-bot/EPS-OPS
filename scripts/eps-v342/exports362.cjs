// Les gabarits sont insérés en amont dans les modules de paie. Ne pas publier
// un export 362 sans son lecteur ou avec un gabarit 354 resté en cache.
module.exports = function exports362(source) {
  for(const marker of ['function expensesSheet362(', 'function bilanExport362(', "'PAIE362'", "'DEP362'", 'function depensesExport362(']){
    if(!source.includes(marker))throw Error('Export de paie incomplet : '+marker);
  }
  return source;
};
