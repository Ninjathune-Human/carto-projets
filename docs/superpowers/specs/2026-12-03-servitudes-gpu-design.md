# Servitudes sur toute la Métropole (Géoportail de l'urbanisme)

Conception du 3 décembre 2026. Elle prolonge `2026-12-03-cartes-thematiques-design.md`, dont elle garde les règles (calques, fiche, délais, design, textes sans tiret cadratin ni emoji). Approche « mixte » approuvée par l'utilisateur (« Ok ») après le relevé de couverture ci-dessous.

## Intention

« J'ai l'impression que la donnée s'arrête sur Nice, je veux récupérer la donnée sur la totalité de la métropole. » L'audit le confirme : le cadastre et le PLUm couvrent les 51 communes, mais le service PLU_Servitudes et le service AVAP_SPR de la Métropole ne reprennent que les annexes du PLU de Nice. Le Géoportail de l'urbanisme (GPU), plateforme nationale des servitudes d'utilité publique, publie une partie de ces servitudes pour tout le département. On prend le GPU là où il couvre, on garde la Métropole ailleurs, et l'appli dit clairement quand une carte s'arrête à Nice.

## Objectifs

1. Monuments historiques, sites classés et inscrits, lignes électriques : dessinés et lus au toucher depuis le GPU, sur toute la Métropole.
2. Nouvelle carte « Plans de prévention des risques » depuis le GPU, sur toute la Métropole.
3. Les zones radioélectriques PT1 et PT2 quittent la carte Électricité pour une carte « Radioélectricité » à elles (donnée de la Métropole).
4. Chaque carte restée sur la donnée de la Métropole et limitée à Nice le dit, dans la liste des cartes et dans la fiche.
5. Un échec du GPU (réseau, refus, délai) se comporte comme un échec de service aujourd'hui : interrupteur éteint et message « injoignable », ou rubrique « injoignable » dans la fiche.

## Non-objectifs

- Gaz, aérien, captages, forêts, radio hors de Nice : aucune source ouverte trouvée (voir Sources). Piste à vérifier plus tard : couche Forêts publiques de l'ONF.
- Autres catégories du GPU (zones agricoles protégées A9, voies ferrées T1, cœur du parc national EL10, réserves naturelles AC3) : plus tard, si l'utilisateur les demande.
- Lien vers l'acte de la servitude (champ `fichier`) dans la fiche : plus tard.
- Zonage rouge et bleu des PPR : le GPU ne publie que l'enveloppe du zonage réglementaire.
- Cache des données entre deux allumages : un calque éteint est oublié, comme aujourd'hui.
- Mandataire (proxy) pour le GPU : si le navigateur ne peut pas interroger le GPU, on s'arrête et on en reparle (voir Risques).

## Ce qui change, carte par carte

| Carte (id) | Aujourd'hui | Après |
| --- | --- | --- |
| Monuments historiques (`monuments`) | Métropole, sous-couches 0 et 21 | GPU AC1 : monuments (`generateur_sup_s`) et abords (`assiette_sup_s`) |
| Sites classés et inscrits (`sites`) | Métropole, sous-couche 22 | GPU AC2 : sites (`generateur_sup_s`, l'assiette est égale au générateur) |
| Site patrimonial remarquable (`spr`) | Métropole AVAP_SPR | inchangé (voir Décisions) |
| Électricité (`electricite`) | Métropole, 28, 29, 30, 31 | GPU I4 : lignes (`generateur_sup_l`) et zones de protection (`assiette_sup_s`) ; nom « Électricité » |
| Radioélectricité (`radio`, nouvelle) | dans Électricité | Métropole, 30 et 31, avec les étiquettes et paliers actuels ; Nice seulement |
| Gaz, Aérien, Bois et forêts, Captages d'eau | Métropole | inchangés ; Nice seulement |
| PPR du Paillon (`ppr-paillon`) | Métropole, cotes de référence | inchangé ; Nice seulement |
| Plans de prévention des risques (`ppr`, nouvelle) | absente | GPU PM1 : enveloppes des zonages réglementaires (`assiette_sup_s`) |

Ordre de pose (ORDRE_CARTE), de bas en haut : `cadastre`, `spr`, `ppr`, `sites`, `monuments`, `forets`, `captages`, `gaz`, `ppr-paillon`, `aerien`, `electricite`, `radio`, `plum`. Ordre du menu : celui de CALQUES ; `radio` suit `electricite`, `ppr` suit `ppr-paillon`, dans le groupe Servitudes.

## Décisions

- **Source GPU** : flux WFS 2.0 de la Géoplateforme, `https://data.geopf.fr/wfs/ows`, types `wfs_sup:generateur_sup_s`, `wfs_sup:generateur_sup_l`, `wfs_sup:assiette_sup_s`, filtrés par `suptype` (minuscules : `ac1`, `ac2`, `i4`, `pm1`). Crédit affiché : « Géoportail de l'urbanisme ».
- **Dessin** : une `GeoJSONLayer` du SDK par type de couche du GPU, `url` = le flux, `customParameters` = la requête GetFeature (`outputFormat=application/json`, `srsName=CRS:84` (voir le constat après publication), `propertyName` = champs utiles plus `the_geom`, `cql_filter` = `suptype='…' AND BBOX(the_geom,<emprise>,'EPSG:2154')`), `spatialReference` = 2154. La couche n'accepte que du GeoJSON en WGS84 et le reprojette en Lambert 93 (lecture initiale du code du SDK erronée, voir le constat après publication). Le WFSLayer du SDK est écarté : il lit d'abord les capacités du service, 2,97 Mo.
- **Emprise** : la boîte de la Métropole relevée à l'audit, x 1 002 044 à 1 055 972, y 6 291 137 à 6 370 110 (Lambert 93), en constante du module pur `calques.js`. Elle déborde sur quelques communes voisines, voilées par l'appli.
- **Chargement** : toute l'emprise en une requête par couche, à l'allumage, dans le délai actuel (`DELAI_FOND_MS`, 15 s). Poids mesurés avec tous les champs : abords AC1 2,9 Mo, sites AC2 2,0 Mo, lignes I4 1,0 Mo, PPR 4,2 Mo. Restreindre `propertyName` aux champs utiles.
- **Lecture au toucher** : par le GPU, dans `lecture.js` (module pur, `fetch` injecté), une requête GetFeature par couche GPU de la carte, en parallèle, sans géométrie (`propertyName`), `cql_filter` = `suptype='…' AND INTERSECTS(the_geom,SRID=2154;POLYGON((…)))` sur un carré centré au point. Demi-côté = tolérance × 0,2646 m, soit la tolérance de l'identify actuel (pixels d'un affichage au 1/1000, `DEMI_COTE_M`). Le préfixe `SRID=2154;` est indispensable : sans lui le même point ne renvoie rien (vérifié). Les entités sont remises au classement sous la forme d'un identify, `{ layerId: <nom du type WFS>, attributes: <properties> }`, pour garder la signature `classer(results)`. Toute réponse non JSON ou sans `features` vaut `{ erreur: true }`.
- **Classement des entités GPU** (nouvelles fonctions, à côté des actuelles) :
  - monuments : générateur `type` « Classé » → `mh-classe`, « Inscrit » → `mh-inscrit`, autre → `mh`, nom = `nomsuplitt` ; assiette → `abords`, ou `abords-pda` si `typeass` contient « délimité », nom = `nomsuplitt` ; pas de numéro ;
  - sites : `type` → `site-classe`, `site-inscrit` ou `site`, nom = `nomsuplitt` sans le préfixe « Site Classé - » ou « Site Inscrit - » ;
  - électricité : ligne `type` « Aérien… » → `ligne-aerienne`, « Souterrain » → `ligne-souterraine`, autre → `ligne` ; assiette → `zone-ligne`, retirée si une ligne est touchée (règle actuelle du corridor) ;
  - PPR : type selon le code qui suit `PM1_` dans `nomass` : `PPRI` inondation, `PPRMVT` mouvements de terrain, `PPRIF` incendie de forêt, `PPRSISM` séisme, `PPRA` avalanche, autre → `ppr` ; détail = « acte du <date> » lu dans `fichier` (`_AAAAMMJJ_act.pdf`), omis si absent ou invalide.
- **Nouveaux textes de type** : `abords-pda` « Abords du monument historique (périmètre délimité) », contrainte « Accord de l'ABF pour les travaux, sans condition de covisibilité. » ; `zone-ligne` « Zone de protection d'une ligne électrique (I4) », contrainte des lignes ; `ppr-*` « Plan de prévention du risque <aléa> (PM1) », contrainte commune « Règlement du plan selon la zone (rouge, bleue) ; zonage détaillé dans le document du PPR. ». Le type `corridor-electrique` disparaît avec la sous-couche 29.
- **Styles** : rendus fixés par l'appli, faute de rendu servi. Monuments, abords et lignes reprennent la symbologie actuelle des sous-couches 0, 21 et 28 du service PLU_Servitudes (lue dans leur `drawingInfo`), sur le champ `type` du GPU ; sites : `RENDU_SITES` actuel, sur `type` ; épaisseur des lignes et des zones selon l'échelle : paliers actuels. PPR : contour sobre, sans aplat, d'une couleur distincte des autres cartes ; à proposer à l'utilisateur sur appareil.
- **Nice seulement** : nouveau champ de carte `couverture` (texte, ici « Nice seulement »), posé sur `radio`, `gaz`, `aerien`, `forets`, `captages`, `ppr-paillon`. La liste des cartes l'affiche en second texte sous le nom, en couleur secondaire ; la fiche l'ajoute à la rubrique de la carte, sur une ligne avant la mention : « Donnée disponible à Nice seulement. »
- **SPR inchangé** : dans la Métropole, le GPU ne publie que les trois secteurs de Nice ; la donnée de la Métropole couvre le même territoire avec plus de détail (secteurs d'AVAP). Ce n'est pas une carte limitée faute de donnée : pas de mention.
- **PPR du Paillon gardé** : ses cotes de référence n'existent pas au GPU ; la nouvelle carte PPR dit seulement dans quel plan tombe le point.
- **Textes des nouvelles cartes** : `electricite` vide « Aucune servitude électrique » ; `radio` vide « Aucune servitude radioélectrique » ; `ppr` vide « Aucun plan de prévention des risques ». Mentions : `MENTION_UDAP` pour monuments et sites, `MENTION_SERVITUDE` pour les autres. Opacité 0,8 comme les autres cartes.
- **Numéros des monuments et des sites** : le GPU n'en a pas (les numéros actuels sont ceux des annexes du PLU de Nice). Choix de l'utilisateur (option 1) : GPU partout, sans numéro ; la fiche donne le nom et le statut classé ou inscrit ; sur la carte, le nom (`nomsuplitt`, préfixe « Site Classé - » ou « Site Inscrit - » retiré pour les sites) en étiquette en vue rapprochée seulement : à partir du 1/5 000 pour les monuments, du 1/25 000 pour les sites (seuils proposés, à juger sur appareil). Pas d'étiquette sur les abords.
- **README** : la section « L'application » dit quelles cartes viennent du GPU et lesquelles s'arrêtent à Nice.
- **Mémoire des calques** : les identifiants existants restent ; `radio` et `ppr` s'ajoutent. Un utilisateur qui avait allumé Électricité retrouve les lignes GPU, sans la radio.

## Constat après publication (4 décembre 2026)

Les quatre cartes du GPU s'éteignaient « injoignable ». Le flux répond bien depuis le site publié (CORS accepté, vérifié dans le navigateur), mais la `GeoJSONLayer` du SDK 5.2 valide le membre `crs` du GeoJSON contre WGS84 seulement, quelle que soit sa `spatialReference` (`GeoJSONSourceWorker._fetch` appelle la validation sans référence) : le membre `urn:ogc:def:crs:EPSG::2154` était refusé (« unsupported GeoJSON 'crs' member »). La lecture du code faite en conception s'était arrêtée à la fonction de validation, sans voir son appel. Correction : le dessin demande le GeoJSON en `CRS:84` (longitude puis latitude, membre `crs` en 4326 accepté), la couche garde `spatialReference` 2154 et le SDK reprojette. Vérifié dans le navigateur sur les six couches : sites 78, monuments 318, abords 320, zones de lignes 103, lignes 103, PPR 140 ; GeoJSON plus léger (1,3 Mo au lieu de 1,9 Mo pour les sites). La lecture au point, sans géométrie, ne change pas.

## Retrait de la carte PPR du GPU (4 décembre 2026)

La carte « Plans de prévention des risques » du GPU ne montrait que l'enveloppe des plans. Elle est remplacée par les cartes PPR inondation et PPR mouvements de terrain du service `heberge/PPR` de la Métropole, qui publie le zonage réglementaire détaillé de toute la Métropole : voir `2026-12-04-ppr-metropole-design.md`.

## Laissé au constructeur

- Découpage des modules (fichier dédié au GPU ou extension de `lecture.js`, `patrimoine.js`, `servitudes.js`).
- Champs exacts de `propertyName` par couche, nombre maximal d'entités par lecture.
- Forme de `services` dans CALQUES pour une couche GPU, tant que `calques.js` reste pur.
- Style de la ligne « Nice seulement » dans la liste et la fiche, dans le système de l'appli (cahier des charges design).

## Risques

- **CORS non vérifié** : aucun outil disponible n'a montré les en-têtes de réponse de `data.geopf.fr` ni pu lancer une requête depuis le site publié. Premier contrôle sur appareil. Refus : les cartes GPU s'éteignent « injoignable » ; on s'arrête et on en reparle (mandataire ou autre source).
- **Poids et délai** : 4,2 Mo pour les PPR sur un réseau mobile lent peut dépasser 15 s ; la carte s'éteint alors « injoignable ».
- **Quota** : 30 requêtes par seconde et par adresse IP ; une lecture au toucher en fait au plus une par couche GPU allumée (6 au maximum).
- **Valeurs non vues** : seules « Inscrit » (AC1, AC2), « Souterrain » (I4), « Périmètre des abords », « Enceinte du site », « Zone de protection » et « Enveloppe des zonages réglementaires » ont été lues. Les autres valeurs sont des hypothèses : toute valeur inconnue tombe dans le type générique, jamais à la trappe.
- **`nomsuplitt`** est tronqué à 100 caractères par le GPU et parfois vide (PPR, I4) : afficher tel quel, sans nom si vide.

## Sources (relevé du 3 décembre 2026, flux WFS ci-dessus)

- Emprise de la Métropole : 986 assiettes surfaciques, 120 générateurs linéaires, 548 générateurs surfaciques, aucune entité ponctuelle.
- Catégories présentes : AC1 (`172014607_SUP_06_AC1`), AC2 (`130006380_SUP_R93_AC2`), AC3, AC4, A9, EL10, I4 (`444619258_SUP_R93_I4`), PM1 (`130011232_SUP_06_PM1`), PM2, PM8, T1.
- AC1 : 199 abords dans la boîte de Nice, 436 hors de cette boîte (contre 80 périmètres dans la donnée de la Métropole). I4 : 103 lignes, 54 hors de la boîte de Nice. AC2 : 78 sites, de la côte à la Tinée. PM1 : environ 135 plans.
- I3, PT1, PT2, T4, T5, T7, AS1, A1 : zéro entité dans les six couches du flux, sur toute la France.
- Champs vus : générateurs `type` (valeur lue : Inscrit), `typegen`, `nomsuplitt`, `adresse`, `fichier` ; assiettes `typeass`, `nomass`, `nomsuplitt`, `fichier` ; lignes I4 `type`, `tension`, `nomgen`.
