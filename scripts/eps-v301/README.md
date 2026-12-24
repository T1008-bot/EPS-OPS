# EPS Operations · MAI Transit

Les nouvelles fiches L6 en transit utilisent les 17 contrôles de l’annexe PSQ-09, l’effectif et les deux zones de signature manuscrite. Le document A4 présente le numéro du vol dans un pied de page unique à gauche. L’agent EPS et le chef de cabine signent dans l’étape de vérification. Les contrôles du bon externe Jotform restent indépendants.

La migration Supabase `eps_301_cabine_mai_transit` est gérée séparément. Elle conserve la lecture des versions antérieures et attribue la référence quotidienne au moment de la validation.

Depuis la racine du dépôt, lancer `node scripts/eps-ops-v266/build.mjs` puis `node --test scripts/eps-v301/mai.test.mjs`.
