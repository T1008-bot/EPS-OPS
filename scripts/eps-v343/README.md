# EPS 343 — Informations manquantes

Ajout localisé dans la vue globale mensuelle de la paie, pour le compte comptable assigné. Le badge calcule le nombre de points encore à compléter (et non un nombre fixe). Aucun montant de salaire ou identité d'employé n'est ajouté aux fichiers servis. Une erreur de lecture est représentée par « ? », pas par zéro.

## Avant toute publication

1. Revalider le commit de base contre la production et l'absence d'une publication concurrente.
2. Après validation métier, appliquer `checklist.sql` via la procédure Supabase habituelle; préparer les trois lignes de suivi assignées en base, **sans les enregistrer dans Git**. Les champs sont mois, assignee, kind, label, target. Le modèle fournisseur et la clé de paie sont des références internes; celle du classeur source est nulle.
3. Vérifier côté comptable réel que les deux éléments automatiques correspondent aux données persistées. Le classeur source est confirmé explicitement après réception et intégration, avec référence et révision de dépenses conservées; ce n'est pas un import automatique ni une preuve indépendante de la pièce.
4. Vérifier le compte non assigné et les droits; publier la même révision GitHub et Vercel, puis `npm run verify -- --live`.

Aucun changement de salaire, fournisseur, montant, message ou notification ne fait partie de cette livraison. L'accès à la paie et l'éditeur de dépenses demeurent inchangés. Les trois champs sont suivis séparément, à leur période.

## Tests locaux

- `npm ci && npm run build && npm run verify`
- `node scripts/eps-v343/checklist.test.cjs` avec PGlite installé dans l'environnement de test uniquement (schéma fictif, aucune connexion à la production).
- `node scripts/eps-v343/missing343.test.cjs` avec Playwright et Chromium installé dans l'environnement de test; `CHROMIUM_PATH` facultatif. Test DOM de l'exact module embarqué en 390 et 1280 px avec RPC fictives; ne remplace pas une vérification authentifiée du site déployé.
