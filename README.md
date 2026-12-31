# EPS OPERATIONS

La branche `main` est la référence de production de [EPS OPERATIONS](https://eps-ops-nkc.vercel.app/). Le dépôt contient les sources web. Les dossiers d’agents, les classeurs de paie, les identifiants privés et les données d’exploitation restent hors du dépôt.

## Version 342

Cette version réunit l’export de la paie par service, les dépenses particulières, les QR codes des rapports et les autres modifications web publiées depuis la version 306. Elle conserve les calculs et les accès côté serveur.

## Compiler et vérifier la version 342

Depuis la racine du dépôt avec Node.js 22 ou 24, exécuter les commandes suivantes.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm run verify
```

Le point d’entrée historique `scripts/eps-ops-v266/build.mjs` génère la version intermédiaire 323. Les modifications de la fiche de rotation et du partage sont regroupées dans `scripts/eps-v325`. Le script `scripts/eps-v342/build.cjs` applique ensuite les étapes jusqu’à la paie par service. Seul le contenu de `dist/` est publié.

## Publier

1. Préparer les changements sur une branche et compiler depuis une copie propre du dépôt. Pour une nouvelle version, actualiser la version du service worker et les empreintes du manifeste de livraison après contrôle du résultat.
2. Vérifier le déploiement de la branche avant de mettre à jour `main`. Utiliser le commit GitHub de `main` pour la production.
3. Contrôler que Vercel indique le même commit pour le domaine de production, puis lancer `npm run verify -- --live`. La commande compare les fichiers locaux et ceux servis par le domaine public avec les empreintes SHA-256 du manifeste, sans ouvrir de session EPS.
