# Bruit de l'aéroport et cartes du BRGM : plan de mise en œuvre

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ajouter le PEB de l'aéroport Nice Côte d'Azur et quatre cartes Géorisques (argiles, cavités, mouvements de terrain recensés, sismicité) dans un nouveau groupe « Risques et bruit », dessinées sur toute la Métropole et lues au toucher.

**Architecture:** le PEB est une carte de la Métropole (sous-couche 3 du PLUm) dessinée par entités et lue par identify, comme les servitudes. Les cartes Géorisques sont un nouveau genre de service `{ wms, couche, api, rayon? }` : image `WMSLayer` du SDK, lecture par l'API v1 au point converti en WGS84. Les classements vont dans un nouveau module pur `app/risques.js`.

**Tech Stack:** JavaScript natif (modules ES), ArcGIS Maps SDK 5.2 par CDN, tests `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-04-risques-bruit-design.md`

## Global Constraints

- Textes en français, sans tiret cadratin ni emoji ; style et commentaires du code existant.
- Tests : `node --test 'app/test/*.test.mjs'`, tous verts à chaque commit.
- Modifications chirurgicales : rien hors du périmètre ci-dessous ; identifiants de calques existants inchangés.
- Groupe : `"Risques et bruit"`, après Servitudes, cartes dans cet ordre : `ppri`, `pprmvt`, `argiles`, `cavites`, `mvt`, `sismicite`, `peb`. PPR du Paillon reste dans Servitudes.
- Géorisques : WMS `https://www.georisques.gouv.fr/services`, API `https://www.georisques.gouv.fr/api/v1`, crédit `"Géorisques (BRGM)"`, mention `"Indicatif, d'après Géorisques (BRGM)"`, opacité 0,8, rayon 500 m pour cavités et mouvements.
- Couches WMS : argiles `ALEARG_REALISE` (API `rga`), cavites `CAVITE_LOCALISEE` (`cavites`), mvt `MVT_LOCALISE` (`mvt`), sismicite `risq_zonage_sismique` (`zonage_sismique`).
- Noms : `"Argiles (retrait-gonflement)"`, `"Cavités souterraines"`, `"Mouvements de terrain recensés"`, `"Sismicité"`, `"Bruit de l'aéroport (PEB)"`.
- PEB : mention `"PEB approuvé le 25 octobre 2019 (date de la donnée), à confirmer auprès de la DGAC"` ; identify renvoie les champs par nom (`TXT` « Zone B », `LIB_VAL1` « Lden 65-70 dB », relevé du 4 décembre 2026).
- `ORDRE_CARTE` (bas en haut) : `cadastre, spr, sismicite, argiles, pprmvt, ppri, peb, sites, monuments, forets, captages, gaz, ppr-paillon, aerien, electricite, radio, cavites, mvt, plum`.

## Relevé complémentaire (4 décembre 2026, pendant l'écriture du plan)

- `rga` hors zone exposée (mer, haute Vésubie) : réponse sans corps JSON lisible (corps vide ou 204). Traité comme « aucune exposition connue », pas comme une panne.
- `zonage_sismique` en mer : `{ results: 0, data: [] }`.
- `cavites` : `data[]` avec `nom` (« Grotte Grosso »), `type` (« naturelle », « ouvrage civil »).
- `mvt` : `data[]` avec `type` (« Glissement », « Chute de blocs / Eboulement »), `lieu` (ou null), `date_debut` (« 2002-06-17 » ou null), `precision_date` (« Jour », « Mois », « Année », « Inconnue »).
- CORS de Géorisques toujours non vérifié (Chrome injoignable, proxy de l'espace de travail fermé à Géorisques) : contrôle dans Chrome avant la fusion.

## Décisions du plan (laissées au constructeur par la conception)

- Textes vides : argiles « Exposition a priori nulle au retrait-gonflement des argiles » (terme de Géorisques hors zone exposée) ; sismicité « Zonage sismique non renseigné » ; PEB « Hors des zones du plan d'exposition au bruit ».
- Mouvements recensés : la conception dit « même contrainte » que les cavités, mais « vide souterrain » ne convient pas à un glissement. Contrainte retenue : « Instabilité possible du terrain : à prendre en compte dans l'étude de sol du projet. »
- Exposition argiles d'un autre code que 1, 2, 3 : libellé « Retrait-gonflement des argiles », nom = `exposition`, contrainte « Exposition à vérifier sur Géorisques. » ; zone PEB inconnue : libellé « Zone du plan d'exposition au bruit », nom = `TXT`, contrainte « Règles du PEB selon la zone (code de l'urbanisme, L. 112-10). »
- Cavités et mouvements : `page_size=100` (500 m de rayon : bien au-delà du nombre attendu).
- Couleurs PEB : A [230, 0, 0], B [255, 128, 0], C [255, 210, 0], D [255, 235, 140], aplat à 0,25, contour à 0,9 de 1,5 pt, défaut gris [160, 160, 160].

## Review Focus

1. Point hors de toute zone d'argiles : la fiche doit dire « Exposition a priori nulle… », jamais « Argiles (retrait-gonflement) injoignable ». Test dans la tâche 4.
2. Point en mer ou hors zonage : sismicité vide, pas d'erreur. Test dans la tâche 2.
3. Une seule carte Géorisques en panne (HTTP 500) n'empêche pas la lecture des autres cartes allumées. Test dans la tâche 4.
4. Mouvement sans date ni lieu (champs null) : une ligne avec le seul type, sans « null » ni virgule pendante. Test dans la tâche 2.
5. Calques mémorisés d'avant la mise à jour (`ppri`, `pprmvt`) toujours rallumés malgré le changement de groupe. Test dans la tâche 3.

---

### Task 1 : conversion Lambert 93 vers WGS84

**Files:**
- Modify: `app/l93.js`
- Test: `app/test/l93.test.mjs`

**Interfaces:**
- Produces : `versWgs84(x: number, y: number) -> [lon, lat]` (degrés), inverse exact de `versL93`.

- [ ] **Step 1 : test qui échoue** `versWgs84_aller_retour` : pour chaque point de `refs` du test `versL93_points_de_reference`, `versWgs84(x, y)` redonne `[lon, lat]` à 1e-9 degré près ; et pour `[7.27, 43.66], [6.9, 44.2]`, `versWgs84(...versL93(lon, lat))` aussi.
- [ ] **Step 2 :** `node --test app/test/l93.test.mjs` → FAIL (`versWgs84` absent).
- [ ] **Step 3 : `versWgs84` dans `app/l93.js`**, constantes du module : ρ = √(dx² + dy²) avec dx = x − X0, dy = Y0 + RHO0 − y ; θ = atan2(dx, dy) ; λ = LAMBDA0 + θ / N ; t = (ρ / (A·G))^(1/N) ; latitude par itération φ = π/2 − 2·atan(t·((1 − e·sin φ)/(1 + e·sin φ))^(e/2)) jusqu'à un écart < 1e-12 rad (20 tours au plus). Mettre à jour le commentaire de tête (« Conversions WGS84 et Lambert 93 »).
- [ ] **Step 4 :** test vert, suite complète verte.
- [ ] **Step 5 : commit** « Conversion Lambert 93 vers WGS84 ».

### Task 2 : classements des risques et du bruit

**Files:**
- Create: `app/risques.js`
- Test: `app/test/risques.test.mjs`

**Interfaces:**
- Consumes : `texte`, `rangerElements` de `app/patrimoine.js`.
- Produces : `CONTRAINTES_RISQUES` (même forme que `CONTRAINTES_SERVITUDES`) ; `classerArgiles(json)`, `classerSismicite(json)`, `classerCavites(json)`, `classerMouvements(json)` (réponse de l'API, ou null pour une réponse vide) ; `classerPeb(resultats)` (identify) ; éléments `{ type, numero: "", nom, detail }`.

Types, dans l'ordre d'affichage, avec libellés et contraintes :

| type | libellé | contrainte |
|---|---|---|
| `argiles-forte` | Exposition forte au retrait-gonflement des argiles | ELAN |
| `argiles-moyenne` | Exposition moyenne au retrait-gonflement des argiles | ELAN |
| `argiles-faible` | Exposition faible au retrait-gonflement des argiles | Pas d'obligation liée à la loi ELAN ; dispositions constructives recommandées. |
| `argiles` | Retrait-gonflement des argiles | Exposition à vérifier sur Géorisques. |
| `cavite` | Cavité souterraine | Vide souterrain possible : à prendre en compte dans l'étude de sol du projet. |
| `mvt` | Mouvement de terrain | Instabilité possible du terrain : à prendre en compte dans l'étude de sol du projet. |
| `sismicite-5` … `sismicite-1` | Zone de sismicité 5 (forte), 4 (moyenne), 3 (modérée), 2 (faible), 1 (très faible) | 3 à 5 : PARASISMIQUE_II ; 2 : PARASISMIQUE_III ; 1 : Pas de règle parasismique pour les bâtiments à risque normal. |
| `peb-a`, `peb-b` | Zone A (B) du plan d'exposition au bruit | Logements interdits, sauf ceux nécessaires à l'activité aéronautique ou liés à elle ; zone de bruit fort. |
| `peb-c` | Zone C du plan d'exposition au bruit | Constructions individuelles non groupées admises dans les secteurs déjà urbanisés et desservis, sans forte hausse de capacité d'accueil. |
| `peb-d` | Zone D du plan d'exposition au bruit | Constructions admises, avec isolation acoustique renforcée (L. 112-12). |
| `peb` | Zone du plan d'exposition au bruit | Règles du PEB selon la zone (code de l'urbanisme, L. 112-10). |

ELAN = « Étude géotechnique préalable à la vente d'un terrain constructible ; étude de conception ou dispositions constructives pour une maison individuelle (loi ELAN). » ; PARASISMIQUE_II = « Règles parasismiques pour les bâtiments neufs de catégorie d'importance II à IV, maisons individuelles comprises (arrêté du 22 octobre 2010). » ; PARASISMIQUE_III = « Règles parasismiques pour les bâtiments neufs de catégorie d'importance III et IV (arrêté du 22 octobre 2010). »

- [ ] **Step 1 : tests qui échouent** (`app/test/risques.test.mjs`) :
  - `contraintes_risques` : les libellés et contraintes du tableau, verbatim, dans cet ordre de clés.
  - `classer_argiles` : `{ codeExposition: "2", exposition: "Exposition moyenne" }` → `[{ type: "argiles-moyenne", numero: "", nom: "", detail: "" }]` ; codes `"1"`, `"3"` et le nombre `3` ; `{ codeExposition: "0", exposition: "Exposition nulle" }` → type `argiles`, nom « Exposition nulle » ; `null`, `{}` → `[]`.
  - `classer_sismicite` : `{ data: [{ code_zone: "4", zone_sismicite: "4 - MOYENNE" }] }` → type `sismicite-4` ; `{ data: [] }`, `null`, code `"6"` → `[]`.
  - `classer_cavites` : deux cavités → `[cavite « Grotte Grosso » détail « naturelle », cavite « Canal des Moulins » détail « ouvrage civil »]` dans l'ordre de l'API ; doublon exact retiré ; `{ data: [] }` et `null` → `[]`.
  - `classer_mouvements` : `{ type: "Chute de blocs / Eboulement", lieu: null, date_debut: "2002-06-17", precision_date: "Jour" }` → nom « Chute de blocs / Eboulement », détail « 17/06/2002 » ; `{ type: "Glissement", lieu: "VALLON DE GUATTAMUA", date_debut: "1993-07-01", precision_date: "Année" }` → détail « VALLON DE GUATTAMUA, 1993 » ; précision « Mois » → « 07/1993 » ; `{ type: "Glissement", lieu: null, date_debut: null, precision_date: "Inconnue" }` → détail « » ; date mal formée → pas de date.
  - `classer_peb` : identify `[{ layerId: 3, attributes: { TXT: "Zone B", LIB_VAL1: "Lden 65-70 dB" } }]` → `[{ type: "peb-b", numero: "", nom: "", detail: "Lden 65-70 dB" }]` ; « zone a » (casse) → `peb-a` ; `TXT: "Zone E"` → type `peb`, nom « Zone E » ; autre `layerId` ignoré ; `null` → `[]`.
- [ ] **Step 2 :** `node --test app/test/risques.test.mjs` → FAIL (module absent).
- [ ] **Step 3 : `app/risques.js`**, sur le modèle de `app/servitudes.js` (commentaire de tête, `el`, `rangerElements(elements, ORDRE)`). Date : `date_debut` au format `AAAA-MM-JJ` seulement ; « Jour » → `JJ/MM/AAAA`, « Mois » → `MM/AAAA`, « Année » → `AAAA`, autre précision → rien. Détail des mouvements : `[lieu, date].filter(Boolean).join(", ")`. Code d'argiles lu par `String(json?.codeExposition ?? "")`.
- [ ] **Step 4 :** tests verts, suite complète verte.
- [ ] **Step 5 : commit** « Classement des risques et du bruit de l'aéroport ».

### Task 3 : description des cartes, liste et fiche

**Files:**
- Modify: `app/calques.js`, `app/fiche.js`
- Test: `app/test/calques.test.mjs`, `app/test/panneau.test.mjs`, `app/test/fiche.test.mjs`

**Interfaces:**
- Consumes : classements de la tâche 2.
- Produces : exports `URL_GEORISQUES_WMS`, `URL_GEORISQUES_API`, `MENTION_GEORISQUES` ; services Géorisques `{ wms, couche, api, rayon? }` ; carte `peb` avec service `{ url: PLUm, couches: [3], entites: true, styles: { 3: { rendu } } }` ; option `entites` de `carteLue`.

- [ ] **Step 1 : tests qui échouent.**
  - `calques_descriptions` : nouvelle liste d'ids (Global Constraints) ; attribution « Géorisques (BRGM) » pour les quatre cartes Géorisques ; nouvel `ORDRE_CARTE`.
  - `groupes_calques` : Servitudes sans `ppri` ni `pprmvt`, puis `["Risques et bruit", ["ppri", "pprmvt", "argiles", "cavites", "mvt", "sismicite", "peb"]]`.
  - nouveau `cartes_georisques` : `par.argiles.services` vaut `[{ wms: "https://www.georisques.gouv.fr/services", couche: "ALEARG_REALISE", api: "rga" }]`, `cavites` et `mvt` avec `rayon: 500`, `sismicite` sans rayon ; noms, `classer` (fonctions de la tâche 2), `mention` = `MENTION_GEORISQUES` = « Indicatif, d'après Géorisques (BRGM) », `vide` (« Exposition a priori nulle au retrait-gonflement des argiles », « Aucune cavité recensée à moins de 500 m », « Aucun mouvement de terrain recensé à moins de 500 m », « Zonage sismique non renseigné ») ; `URL_GEORISQUES_API` = « https://www.georisques.gouv.fr/api/v1 ».
  - nouveau `carte_peb` : service `url` PLUm, `couches: [3]`, `entites: true` ; `classer` = `classerPeb` ; `vide` et `mention` des décisions ; rendu `unique-value` sur `TXT`, valeurs « Zone A » à « Zone D » avec les couleurs des décisions (aplat 0,25, contour 0,9, largeur 1,5).
  - `cartes_dessinees_par_entites` : `entites` vrai pour les cartes du service Servitudes et pour `peb`, et pour elles seules.
  - `memoire_calques` : `'["ppri","pprmvt","peb"]'` → `["ppri", "pprmvt", "peb"]`.
  - `panneau.test.mjs` `liste_cartes` : titres `["Urbanisme", "Patrimoine", "Servitudes", "Risques et bruit"]`, 19 boutons.
  - nouveau `fiche_risques` (`fiche.test.mjs`) : `{ argiles: { elements: [argiles-moyenne] }, sismicite: { elements: [] } }` → rubriques « Argiles (retrait-gonflement) » (libellé, contrainte ELAN, mention Géorisques) et « Sismicité » (« Zonage sismique non renseigné »).
- [ ] **Step 2 :** tests en échec pour la bonne raison.
- [ ] **Step 3 : `app/calques.js`.** Constante `PLUM` (adresse du PLUm, reprise par l'entrée `plum`) ; option `entites` de `carteLue` (`url === SERV || entites`) ; `RENDU_PEB` avec `trame` ; fabrique `carteGeorisques(id, nom, couche, api, classer, vide, rayon?)` ; `ppri` et `pprmvt` passent au groupe « Risques et bruit » ; cinq nouvelles entrées à la suite ; nouvel `ORDRE_CARTE` ; commentaires de tête et de `CALQUES` à jour (services Géorisques ; `classer(json)` reçoit la réponse de l'API pour eux).
- [ ] **Step 4 : `app/fiche.js`.** `texteType` cherche aussi dans `CONTRAINTES_RISQUES`.
- [ ] **Step 5 :** tests verts, suite complète verte.
- [ ] **Step 6 : commit** « Cartes Risques et bruit : PEB et Géorisques ».

### Task 4 : lecture au toucher par l'API Géorisques

**Files:**
- Modify: `app/lecture.js`
- Test: `app/test/lecture.test.mjs`

**Interfaces:**
- Consumes : `versWgs84` (tâche 1), `URL_GEORISQUES_API` et services Géorisques (tâche 3).
- Produces : `requeteGeorisques({ api, rayon }, [x, y]) -> string` ; branche Géorisques de `lirePoint`.

- [ ] **Step 1 : tests qui échouent.**
  - `requete_georisques` : `requeteGeorisques({ api: "rga" }, versL93(7.262, 43.7031))` = `https://www.georisques.gouv.fr/api/v1/rga?latlon=7.262000,43.703100` ; `{ api: "cavites", rayon: 500 }` ajoute `&rayon=500&page_size=100`.
  - `lire_point_georisques` : fetch factice (réponses `{ ok, status, text }`) ; `calques: ["argiles", "sismicite", "cavites"]` → `argiles.elements[0].type === "argiles-moyenne"`, `sismicite.elements[0].type === "sismicite-4"`, deux cavités ; une seule requête par carte, toutes vers l'API.
  - `lire_point_georisques_vide` : `rga` en 204 sans corps, puis en 200 avec corps vide → `{ elements: [] }` dans les deux cas.
  - `lire_point_georisques_echec` : `rga` en HTTP 500 → `argiles: { erreur: true }`, `sismicite` lue normalement ; JSON illisible → `{ erreur: true }`.
- [ ] **Step 2 :** FAIL.
- [ ] **Step 3 : `app/lecture.js`.** `lireService` prend un dernier paramètre `lireCorps = (reponse) => reponse.json()` ; pour Géorisques : `204` → null, sinon `text()`, corps vide (espaces compris) → null, sinon `JSON.parse`. Dans `lirePoint`, première branche : `c.services[0].api` → `lireService(fetchFn, requeteGeorisques(s, point), (j) => ({ elements: c.classer(j) }), delai, signal, corpsGeorisques)`. Coordonnées à 6 décimales, virgule non encodée. Commentaire de tête et de `lirePoint` à jour.
- [ ] **Step 4 :** tests verts, suite complète verte.
- [ ] **Step 5 : commit** « Lecture des cartes Géorisques au point touché ».

### Task 5 : image WMS, documentation

**Files:**
- Modify: `app/carte.js`, `README.md`

- [ ] **Step 1 : `app/carte.js`.** Import `@arcgis/core/layers/WMSLayer.js` (en fin de liste, déstructuré en dernier) ; dans `creerServicesCalque`, avant la branche GPU : `if (service.wms) return [new WMSLayer({ url: service.wms, sublayers: [{ name: service.couche }], ...credit })];` ; commentaires de tête et de `creerServicesCalque` à jour.
- [ ] **Step 2 : vérification** `node --check app/carte.js` et suite complète verte.
- [ ] **Step 3 : README**, section « L'application » : dix-neuf cartes en quatre groupes ; groupe Risques et bruit (PPR inondation et mouvements de terrain, PEB de la Métropole dessiné par entités, cartes de Géorisques en images WMS lues par l'API au point touché) ; fiche (textes des nouvelles cartes, mentions) ; sources des contraintes (code de l'urbanisme L. 112-10 et L. 112-12, loi ELAN, arrêté du 22 octobre 2010) ; lien vers la conception.
- [ ] **Step 4 : commit** « Image WMS des cartes Géorisques et documentation ».

## Suite : dessin à toutes les échelles (5 décembre 2026)

Conception : section « Dessin à toutes les échelles » de la spec. Remplace `WMSLayer` (tâche 5) ; services Géorisques : `{ image, couche, echelles: [min, max], api }` (argiles `[5000, 500000]`, sismicité `[500, 12000000]`) et `{ points, couche, rendu, api, rayon }` (cavités, mouvements), `image` et `points` valant `URL_GEORISQUES_SERVICES` = `https://www.georisques.gouv.fr/services` (renomme `URL_GEORISQUES_WMS`).

### Task 6 : module pur `app/georisques.js`

**Interfaces (Produces) :**
- `dimensionsImage([xmin, ymin, xmax, ymax], largeur, hauteur, [min, max]) -> [largeur, hauteur]` : résolution r = (xmax − xmin) / largeur ; rMin = min × 0,0254 / 72 × 1,02, rMax = max × 0,0254 / 96 / 1,02 ; r < rMin : tailles × r / rMin, arrondies vers le bas (au moins 1) ; r > rMax : tailles × r / rMax, arrondies vers le haut (au plus 4 096) ; sinon inchangées.
- `adresseImage(service, emprise, largeur, hauteur) -> { adresse, largeur, hauteur }` : GetMap WMS 1.3.0, `LAYERS` = couche, `STYLES` vide, `CRS=EPSG:2154`, `BBOX` x,y, `FORMAT=image/png`, `TRANSPARENT=TRUE`, tailles de `dimensionsImage`.
- `verifierImage(fetchFn, service, signal)` : GetMap de 1 × 1 pixel sur `EMPRISE_METROPOLE`, sans ajustement ; lève si HTTP en échec ou si la réponse n'est pas une image (`content-type` image/…).
- `adressePoints(service, debut) -> string` : GetFeature WFS 2.0.0, `TYPENAMES=ms:<couche>`, `STARTINDEX`, `COUNT=500`, GeoJSON, `SRSNAME=urn:ogc:def:crs:EPSG::2154`, `BBOX` de `EMPRISE_METROPOLE` suivi de `,urn:ogc:def:crs:EPSG::2154`.
- `pointsGeojson(json) -> [[x, y]]` : géométries `Point` à coordonnées finies, le reste ignoré.
- `chargerPoints(fetchFn, service, signal) -> [[x, y]]` : pages de 500 au plus jusqu'à une page vide (corps vide ou collection vide ; le serveur rend des pages incomplètes alors qu'il en reste), 20 pages au plus ; lève sur HTTP en échec ou JSON illisible.

- [ ] Tests `app/test/georisques.test.mjs` (échelles de vue 1:1 000, 1:20 000, 1:2 000 000 ; adresses exactes ; pagination 478 + 475 + 472 + 388 puis corps vide → 1 813 ; page en erreur ; réponse XML d'exception refusée par `verifierImage`), RED puis GREEN, commit « Dessin des cartes Géorisques : adresses et pages ».

### Task 7 : cartes et couches

- [ ] `app/calques.js` : nouveaux services, `RENDU_CAVITES` (cercle 7 px, [110, 60, 160, 0.9], contour blanc 1 px), `RENDU_MVT` (losange 8 px, [190, 90, 20, 0.9], contour blanc 1 px) ; tests `cartes_georisques` à jour.
- [ ] `app/carte.js` : couche d'image maison (`BaseDynamicLayer`, `fetchImage` : image de `adresseImage`, redessinée sur un canevas à la taille demandée) ; couche de points (`FeatureLayer` à source locale vide, remplie par `applyEdits` après chargement) ; préparation après `load` dans `afficherCalque` (vérification de l'image, chargement des points), sous le même délai ; `WMSLayer` retiré.
- [ ] Harnais SDK 5.2.11 : construction des deux couches ; README ; commit « Cartes Géorisques dessinées à toutes les échelles ».

### Vérification avant fusion

- [ ] Revue indépendante de la branche entière.
- [ ] Dans Chrome, depuis le site publié ou la branche : API, GetMap et GetFeature de Géorisques accessibles (CORS) ; sinon arrêt et retour vers l'utilisateur.
- [ ] Après publication : allumer les cinq nouvelles cartes, toucher un point à Nice (argiles moyenne, zone 4, cavités) et un point en zone B du PEB.
