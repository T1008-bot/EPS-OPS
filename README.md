# EPS OPERATIONS

La branche `main` est la référence de production de [EPS OPERATIONS](https://eps-ops-nkc.vercel.app/). Le dépôt contient les sources web. Les dossiers d’agents, les classeurs de paie, les identifiants privés et les données d’exploitation restent hors du dépôt.

## Version 371 · Retour vers la page parente

Le bouton Retour, le geste latéral et le retour du navigateur remontent jusqu’à l’onglet du menu, même après un raccourci ou un lien direct. Exemple avec un agent, du détail à la fiche, puis à Effectifs & annuaire et à Ressources humaines. La croix ferme seulement la fiche. Les filtres de la liste restent en place.

Les parents et les sous-rubriques sont définis dans `scripts/eps-v371/navigation.js`. Les droits du compte et le site déterminent les niveaux accessibles.

## Version 370 · Fiche agent et demandes RH

Dans la fiche agent, les actions rapides regroupent les demandes RH et la discipline. Les droits du compte et la visibilité du dossier déterminent les actions proposées. « Changer » permet de passer d'un document disciplinaire à un autre avant envoi. La saisie de chaque document reste en mémoire temporairement, sans copie des signatures. Un avertissement nécessite une demande d’explication signée ou un refus de signer enregistré. Une mise à pied manuelle suit le circuit de validation.

Les nouvelles permissions de départ et de plusieurs jours exigent un choix avec ou sans solde. Une ancienne permission sans indication reste non précisée. Le congé sans solde validé alimente le planning. Un transfert précise le service et le site actuels, la destination et la date souhaitée. La décision laisse l'affectation inchangée pour un traitement séparé par les RH. Aucune nouvelle règle de calcul de paie n’est introduite.

La migration `docs/sql/fiche_agent_370.sql` s’applique une fois avant le client, en transaction. Le format des anciens documents est conservé. Utiliser `coalesce(sous_type_rh,type)` pour lire le type de demande. Le panneau de gestion des congés de la version 369 reste disponible.

## Version 367 · Approvisionnement

Dans Magasins, la Ville prépare une demande approuvée ou un envoi libre. La signature de départ débite Ville. Une décharge crédite uniquement les quantités reçues et affectées à un magasin. Une livraison différée conserve le solde du bon. Une différence définitive exige une décision motivée en Ville. Les anciennes pièces restent disponibles. Lorsque Ville et la réserve utilisent la même unité, celle-ci est conservée sur le bon, y compris si le catalogue emploie une autre unité. Si les deux magasins utilisent des unités différentes ou si l’expression de besoin utilise une unité incompatible, la ligne reste à vérifier. La conversion Réserve vers Piste exige une équivalence confirmée quand les unités diffèrent.

Appliquer ensemble, dans une seule transaction, les trois scripts suivants avant de publier le client.

1. `scripts/eps-v342/units366.sql`
2. `scripts/eps-v342/supply366.sql`
3. `docs/sql/approvisionnement_367.sql`

Les rôles de préparation, de visa et de réception sont distincts. La réception physique d’un fournisseur laisse les validations comptables et la preuve commerciale dans le circuit des commandes. Pour un bon Ville déjà enregistré, utiliser Réceptionner. L’entrée locale est réservée aux achats directs.

Le script de compilation 367 complète la remise partagée des demandes d’explication en 366. Les tests de base de données utilisent uniquement une base vide PGlite locale. Les scripts `*.dbcheck.cjs` attendent les définitions de référence et un schéma isolé via leurs variables EPS. Aucun accès au projet de production dans les tests.

## Version 365

Dans **Vols → Fiche du vol → Affectation**, les comptes habilités à gérer les vols peuvent créer une carte, compléter une rotation ou modifier une carte manuelle ou importée. La rotation complète est proposée lorsque les deux mouvements sont compatibles. Si les postes ou les passerelles diffèrent, corriger chaque mouvement séparément. Seuls les mouvements rattachés sont partagés. L’enregistrement conserve les horaires du vol. L’ouverture proposée suit la STD, y compris indicative. Une heure fixée manuellement dans l’éditeur reste valable jusqu’au retour au calcul automatique. Le crayon de la fiche de partage conserve sa portée ponctuelle.

Appliquer une seule fois `docs/sql/flight_allocation_365.sql` avant de livrer le client. La procédure vérifie les rôles et les versions et traite la rotation dans une seule transaction. Les horaires ne figurent pas dans la demande d’enregistrement. Les imports utilisent la clé du mouvement normalisée. Les valeurs saisies manuellement sont conservées si le fichier diverge. La fiche signale les écarts et affiche les valeurs du fichier. Pour adopter une valeur importée, saisir cette valeur dans **Modifier**. Une valeur identique lors d’un import met également fin à la priorité de la saisie correspondante.

## Version 364

Dans **Vols**, chaque mouvement présente le numéro de vol, le statut et l’heure sur la même ligne. Une rotation conserve deux lignes et une fiche commune. Le statut **En vol** accompagne l’ETA. Le signe **≈** distingue une heure approximative. La fiche conserve les informations complémentaires et les commandes de partage.

Une affectation manuelle sans horaire dans Flight Allocation conserve l’indication du programme hebdomadaire lorsqu’il est disponible. Dans ce cas, l’ouverture proposée des comptoirs se calcule trois heures avant la STD indicative. Un programme daté prend la priorité.

## Version 362

Dans **Comptabilité → Salaire et paie**, la première carte de **Paie par service** ouvre **Tous les sites**. Elle réunit les quatre services. Chaque bouton **Global** se limite au service affiché. Les chefs et superviseurs sont regroupés dans l’encadrement, les chauffeurs avec l’équipe 4, les opérations dans la manutention et la direction dans les sites ville. La barre du mois permet de changer de période. Les congés et essais ont leurs propres pages. Le récapitulatif est replié en bas.

**Suivi de paie** est à côté de la période. Le signataire habilité peut pointer un versement déjà effectué, renseigner un motif ou un montant partiel de dépense. Le filtre **Déjà payés** retrouve les salaires pointés. Les autres lecteurs de la paie restent en consultation. Le pourcentage correspond aux montants réalisés rapportés aux montants positifs dus, hors prévisions. Les lignes en conflit sont signalées. La confirmation des virements et la validation finale du mois restent séparées. Les anciens mois validés sans pointage individuel conservent leur classeur d’origine.

Les exports mensuels Excel et PDF reprennent le réalisé après le net estimé, les observations et le reste à réaliser des dépenses. L’import ne pointe aucun versement. Les heures supplémentaires validées sont comprises une seule fois dans les renforts. Ce classement conserve le net.

Avant la première livraison, appliquer une seule fois `docs/sql/suivi_paie_362.sql` au projet EPS. Les écritures passent par une procédure authentifiée avec contrôle du signataire, du mois, de la révision et des montants. Le journal privé est protégé par RLS. La migration ne crée aucun pointage et ne modifie aucune paie existante.

## Version 361

Dans **RH → Effectifs & annuaire**, sur téléphone, le filtre Badge se place à droite de la recherche. Les filtres Service et Équipe occupent la deuxième ligne. Présence reste seul à gauche sur la troisième ligne. L’ordre sur ordinateur et le fonctionnement des filtres sont conservés.

## Version 360

Dans **RH → Effectifs & annuaire** et le suivi des absences, le choix du service limite les équipes proposées. La manutention affiche M1 à M3, le nettoyage N1 à N4 et les autres sites leurs propres équipes. Le sélecteur abandonne une équipe devenue incompatible. Le filtre du tableau RH est repris à l’ouverture des listes.

## Version 359

Dans **Comptabilité → Salaire et paie → Situation globale**, choisir le mois et tous les services. Le récapitulatif regroupe les salaires nets, les dépenses particulières et les prévisions d’heures supplémentaires. Il se termine par trois lignes consécutives dans l’application, Excel et le PDF.

- Le **total global des dépenses** additionne ces trois postes.
- L’**alimentation de caisse** cumule les encaissements du mois.
- Le **solde** correspond aux encaissements moins le total global, positif en cas d’excédent.

Les transports validés des chauffeurs sont comptés dans **Renforts (nb)** et **Montant renforts** à 100 MRU par transport. Ils restent consultables dans le détail des heures supplémentaires. La colonne des primes et frais exclut ces transports et conserve les frais de gardiennage. La ventilation préserve les nets et les écritures d’origine, y compris lors d’une réimportation Excel. Les documents déjà validés restent inchangés.

## Version 358

Dans **Comptabilité → Salaire et paie → Situation globale**, le détail des heures supplémentaires du mois se trouve sous le sélecteur de période. Le groupe Chauffeurs s’ouvre directement. Sélectionner un nom dans ce détail pour lire les dates et le motif. Les fiches d’équipe et les lignes des agents indiquent aussi les montants.

Les propositions en attente et les montants à vérifier sont signalés séparément.

## Version 357

Dans **Comptabilité → Salaire et paie → Situation globale**, sélectionner un mois et tous les sites et services. Le récapitulatif affiche le solde en MRU. Déplier le détail pour consulter les quatre montants en MRU. Le libellé « Prévisions heures supplémentaires » tient sur une ligne sur mobile.

**Solde = total des alimentations de caisse − salaires nets − prévision des heures supplémentaires de manutention − dépenses particulières.** Un solde positif indique un excédent. Un solde négatif indique le montant restant à financer. Un solde nul indique l’équilibre.

Dans Excel et le PDF, le **Récapitulatif** se termine par le solde. Dans Excel, il se recalcule après modification des cellules sources. Les informations de contrôle restent dans les annexes. La prévision est comptée une seule fois. Les anciens classeurs validés restent inchangés.

## Version 354

Les exports mensuels et annuels Excel et PDF présentent la base due, le total des retenues, le total des compléments et le net par agent et par service. Trois annexes détaillent les retenues, les compléments et les congés. Les heures supplémentaires proposées figurent en attente. Une fois validées et incluses dans la prime, elles sont présentées séparément et comptées une seule fois.

Dans Excel, les cellules modifiables figurent en bleu clair. La réimportation rapproche les montants par identifiant, vérifie la période et conserve la compatibilité avec les classeurs précédents. Les cumuls annuels restent en lecture seule.

Le planning des congés classe le personnel selon la fonction et l’équipe du dossier RH. Les congés sans rattachement actif et les lignes en attente restent hors du planning à imprimer. Le tableau de saisie de paie et les règles de calcul restent inchangés.

## Version 353

Dans **Congés**, les lignes planifiées sans matricule apparaissent en attente au-dessus du planning. Elles ne figurent ni dans l’appel automatique, ni dans le planning Excel, ni dans les avances de congé.

Lors d’une saisie, d’un import ou d’une validation depuis cette page, EPS relit la fiche RH et vérifie les dates d’emploi et les chevauchements. Un congé annuel avec ancienneté inconnue ou de moins de 12 mois, ou un écart de moins de 12 mois entre deux débuts de congé annuel, nécessite une confirmation motivée par la direction, le responsable RH ou le responsable des opérations. Si la confirmation manque, la saisie reste à reprendre. Les imports signalent les lignes refusées.

Ces contrôles s’appliquent à la page Congés. Les autres voies d’écriture et les anciennes versions de l’application ne bénéficient pas du contrôle de saisie.

## Version 352

Pour les congés annuels prévus à partir de janvier 2027, EPS ajoute à la paie précédente le **salaire brut de congé**. Pour tous les agents, le calcul utilise le brut de base enregistré le mois précédent, même si la base du mois du congé est inférieure ou supérieure. Le mois du congé, l’écart entre les deux bases ne crée ni dette ni versement supplémentaire. Le calcul ne reprend ni les retenues, ni les primes, ni les renforts. La planification déclenche la prévision et le montant enregistré lors de la validation sert de référence pour le mois du départ.

Les absences non justifiées, mises à pied, prêts et autres retenues s’imputent uniquement sur le salaire ordinaire de leur période du 26 au 25. Toute part qui dépasse le salaire ordinaire disponible pour un agent dont le congé est avancé figure sous **Retenues à régulariser**. Elle reste à contrôler sans imputation automatique sur une autre période. Les colonnes de contrôle dans le classeur Excel distinguent le brut avancé, le montant déjà inclus, les retenues en attente, les hausses exclues et les écarts de base. Le PDF reprend la même synthèse.

## Version 350

Dans **Comptabilité**, choisir le mois dans **Salaire et paie → Situation globale** puis ouvrir **Alimentation de caisse**, à côté de **Dépenses diverses**. Le compte habilité peut enregistrer plusieurs encaissements, corriger les lignes et retirer une ligne avant validation de la paie. Pour chaque entrée, indiquer le montant en MRU, la date réelle, la personne qui remet les fonds et le mode. Le choix **Autre** demande une précision. Le mois sélectionné reste celui de la paie, même si la date de l’encaissement est différente.

L’export mensuel **Tout (tous les sites et services)** inclut un onglet Excel dédié et une seule ligne de total dans la synthèse. Le PDF reprend le même détail. Les encaissements sont indépendants des salaires et des dépenses. Les modifications de caisse passent par EPS et sont exclues de la réimportation Excel. Avant de figer le classeur, le serveur vérifie que la version de la caisse est toujours à jour. La caisse du mois validé passe en consultation seule.

## Version 349

Dans **Salaire et paie → Situation globale → Congés annuels**, contrôler les salaires avancés avec la paie précédente, les imputations et les éventuels dossiers sans matricule. Les classeurs Excel et les PDF reprennent ces montants dans le net. L’export indique les montants par agent et dans la synthèse.

La version 352 remplace le calcul initial au net par une avance du brut hors hausse. Les primes et les renforts restent sur leur mois. Les congés annulés avant validation sont exclus. Le salaire du mois de congé apparaît en prévision jusqu’à la confirmation comptable de la paie précédente. Le montant confirmé sert ensuite de référence, même si le planning change. Examiner les écarts avant la validation. Les paiements historiques sans justificatif de versement restent à contrôler.

## Version 348

Dans la fiche de l’agent, ouvrir **Permissions et demandes → Justificatifs et autres documents**. Le responsable des opérations peut vérifier les dates proposées puis choisir **Valider le justificatif**. EPS requalifie les absences non justifiées affichées et actualise la paie. La confirmation est bloquée en cas de modification des dates, de conflit de pointage ou de paie déjà clôturée. Le dépôt seul conserve le document en attente.

À partir de décembre 2026, la retenue pour un mois complet suit la base mensuelle ajustée. En cas de mois incomplet, EPS conserve le tarif mensuel avant prorata. Le calcul multiplie la base par le nombre de jours retenus, divise par 30 puis arrondit le total au MRU inférieur.

## Version 346

Les feuilles de service s'ouvrent en haut à gauche sans volet figé. Les téléphones sont en colonne M, avec un numéro par ligne, et la clé d'import se trouve en Y. Les anciennes clés en M restent prises en charge. Les numéros disponibles sur les fiches administratives proviennent de la fiche ou du profil associé.

Dans la situation de paie mensuelle, choisissez « Tout » puis « Dépenses particulières » pour ajouter une dépense au mois affiché. Les coordonnées des dépenses récurrentes sont conservées. Le site du Centre hospitalier national reste dans les paies historiques jusqu'à novembre 2026 inclus.

Seul le compte habilité par la base peut confirmer les virements avec « VALIDER LE PAIEMENT ». EPS conserve une copie du classeur et les données présentées au moment de la confirmation, sans effectuer de transaction bancaire. Une modification ultérieure est signalée à la relecture du mois. La copie Drive est confirmée séparément après vérification du fichier. Les droits, les identifiants, les données de paie et la configuration privée de l'archivage restent hors des sources web.

Les dépenses particulières suivent l’ordre du classeur comptable. La rubrique Autres dépenses distingue le budget, les dépenses réalisées et le solde. Seul le budget entre dans le total hors paie. La prévision des heures supplémentaires apparaît une seule fois, en fin de synthèse.

La rubrique **Salaire manutention (particulier)** conserve le même intitulé dans le formulaire de dépenses et les deux exports. La réimportation reconnaît les anciens titres de cette rubrique.

Dans **Salaire et paie → Exporter la paie**, le PDF A4 et le classeur Excel reprennent la même sélection. Le filtre Manutention comprend les Opérations. Les superviseurs et chefs d’équipe sont regroupés dans l’encadrement. Les agents se suivent en ordre d’équipe au sein de chaque régime horaire (24 h ou 8 h – 16 h), sans titre entre deux équipes. Leurs agents reprennent le classement du classeur RH lorsqu’il est disponible, sinon l’ordre du relevé de paie. Les chauffeurs terminent le nettoyage. Tous les sites de ville figurent dans Ville-NKC.

Le PDF regroupe toutes les pages dans un fichier. Pour le mois complet avec les dépenses particulières, choisir « Tout (tous les sites et services) ». Excel conserve les formules et la réimportation mensuelle. Le cumul annuel reste en lecture seule.

## Compiler et vérifier la version 367

Depuis la racine du dépôt avec Node.js 22 ou 24, exécuter les commandes suivantes.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm test
npm run verify
```

Le point d’entrée historique `scripts/eps-ops-v266/build.mjs` génère la version intermédiaire 323. Les modifications de la fiche de rotation et du partage sont regroupées dans `scripts/eps-v325`. Le script `scripts/eps-v342/build.cjs` applique ensuite les étapes jusqu’à la création des cartes Flight Allocation. Les étapes 366 et 367 suivent dans le script d’entrée. Seul le contenu de `dist/` est publié.

## Publier

1. Préparer les changements sur une branche et compiler depuis une copie propre du dépôt. Pour une nouvelle version, actualiser la version du service worker et les empreintes du manifeste de livraison après contrôle du résultat.
2. Vérifier le déploiement de la branche avant de mettre à jour `main`. Utiliser le commit GitHub de `main` pour la production.
3. Contrôler que Vercel indique le même commit pour le domaine de production, puis lancer `npm run verify -- --live`. La commande compare les fichiers locaux et ceux servis par le domaine public avec les empreintes SHA-256 du manifeste, sans ouvrir de session EPS.
