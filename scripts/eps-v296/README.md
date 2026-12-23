# EPS OPERATIONS · Versions 295 et 296

- La version 295 stabilise les appuis pendant une actualisation et l’ouverture des réglages.
- La version 296 permet de comparer une expression de besoin à sa première saisie, puis de confirmer son rétablissement lorsque les droits et l’état des articles le permettent.

Les migrations de la base sont gérées dans Supabase, séparément du code de l’interface. Appliquer les migrations des deux versions avant de déployer la version 296.

Depuis la racine du dépôt, construire avec `node scripts/eps-ops-v266/build.mjs`. Les scénarios mobiles utilisent Playwright et une copie locale du client Supabase UMD indiquée par `EPS_SUPABASE_JS`. Ils fonctionnent sur des données de démonstration sans envoi réel.
