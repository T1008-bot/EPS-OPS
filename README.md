# EPS OPERATIONS

La branche `main` est la référence de production de [EPS OPERATIONS](https://eps-ops-nkc.vercel.app/). Le dépôt contient les sources web. Les dossiers d’agents, les classeurs de paie, les identifiants privés et les données d’exploitation restent hors du dépôt.

## Version 345

Les dépenses particulières suivent l’ordre du classeur comptable. La rubrique Autres dépenses distingue le budget, les dépenses réalisées et le solde. Seul le budget entre dans le total hors paie. La prévision des heures supplémentaires apparaît une seule fois, en fin de synthèse.

La rubrique **Salaire manutention (particulier)** conserve le même intitulé dans le formulaire de dépenses et les deux exports. La réimportation reconnaît les anciens titres de cette rubrique.

Dans **Salaire et paie → Exporter la paie**, le PDF A4 et le classeur Excel reprennent la même sélection. Le filtre Manutention comprend les Opérations. Les superviseurs et chefs d’équipe sont regroupés dans l’encadrement. Les agents se suivent en ordre d’équipe au sein de chaque régime horaire (24 h ou 8 h – 16 h), sans titre entre deux équipes. Leurs agents reprennent le classement du classeur RH lorsqu’il est disponible, sinon l’ordre du relevé de paie. Les chauffeurs terminent le nettoyage. Tous les sites de ville figurent dans Ville-NKC.

Le PDF regroupe toutes les pages dans un fichier. Pour le mois complet avec les dépenses particulières, choisir « Tout (tous les sites et services) ». Excel conserve les formules et la réimportation mensuelle. Le cumul annuel reste en lecture seule.

## Compiler et vérifier la version 345

Depuis la racine du dépôt avec Node.js 22 ou 24, exécuter les commandes suivantes.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm test
npm run verify
```

Le point d’entrée historique `scripts/eps-ops-v266/build.mjs` génère la version intermédiaire 323. Les modifications de la fiche de rotation et du partage sont regroupées dans `scripts/eps-v325`. Le script `scripts/eps-v342/build.cjs` applique ensuite les étapes jusqu’à la paie par service. Seul le contenu de `dist/` est publié.

## Publier

1. Préparer les changements sur une branche et compiler depuis une copie propre du dépôt. Pour une nouvelle version, actualiser la version du service worker et les empreintes du manifeste de livraison après contrôle du résultat.
2. Vérifier le déploiement de la branche avant de mettre à jour `main`. Utiliser le commit GitHub de `main` pour la production.
3. Contrôler que Vercel indique le même commit pour le domaine de production, puis lancer `npm run verify -- --live`. La commande compare les fichiers locaux et ceux servis par le domaine public avec les empreintes SHA-256 du manifeste, sans ouvrir de session EPS.
