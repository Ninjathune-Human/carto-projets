# Servitudes sur toute la Métropole (GPU) : plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dessiner et lire au toucher, depuis le Géoportail de l'urbanisme (GPU), les monuments historiques, les sites, les lignes électriques et les plans de prévention des risques sur toute la Métropole ; isoler la radio ; signaler les cartes limitées à Nice.

**Architecture:** `calques.js` (pur) décrit chaque couche GPU (`{ gpu, filtre, champs, rendu, etiquette?, paliers?, surfacique? }`) et fournit la requête de dessin ; `carte.js` en fait une `GeoJSONLayer` du SDK en Lambert 93 ; `lecture.js` (pur) lit le point par une requête WFS par couche GPU et remet les entités au classement sous forme d'identify (`{ layerId: <type WFS>, attributes }`) ; `patrimoine.js` et `servitudes.js` classent ; `fiche.js` et `panneau.js` affichent la mention « Nice seulement ».

**Tech Stack:** JavaScript ES modules sans build, ArcGIS Maps SDK JS 5.2 (CDN, `$arcgis.import`), tests `node --test`, flux WFS 2.0 GeoServer de la Géoplateforme.

**Spec:** `docs/superpowers/specs/2026-12-03-servitudes-gpu-design.md`

## Global Constraints

- Textes en français, sans tiret cadratin ni emoji ; espace insécable avant « n° » et unités comme aujourd'hui.
- Modules `calques.js`, `lecture.js`, `patrimoine.js`, `servitudes.js`, `fiche.js`, `panneau.js` : purs, sans ArcGIS, testés en Node.
- Flux : `https://data.geopf.fr/wfs/ows`, `version` `2.0.0`, `typeNames` `wfs_sup:<type>`, `outputFormat` `application/json`. `suptype` en minuscules.
- Emprise de la Métropole : `[1002044, 6291137, 1055972, 6370110]` (Lambert 93).
- Lecture au point : `cql_filter` = `(<filtre>) AND INTERSECTS(the_geom,SRID=2154;POLYGON((…)))`, demi-côté = tolérance × 0,26458333 m (`DEMI_COTE_M / 200`). Sans `SRID=2154;`, le GPU ne renvoie rien.
- Dessin : `srsName` `EPSG:2154`, `propertyName` = champs + `the_geom`, `cql_filter` = `(<filtre>) AND BBOX(the_geom,1002044,6291137,1055972,6370110,'EPSG:2154')`, `spatialReference` `{ wkid: 2154 }`.
- Valeurs GPU relevées : `type` « Classé », « Inscrit », « sans objet » (AC1, AC2) ; I4 `type` « Aérien », « Souterrain » ; AC1 `typeass` « Monument historique » ou « Périmètre des abords » ; PM1 `typeass` « Enveloppe des zonages réglementaires » ; `nomass` PM1 du type `PM1_PPRI_NICE_ass` ; `fichier` du type `PM1_PPRMVT_NICE_CIMIEZ_20081205_act.pdf`.
- Crédit des cartes GPU : « Géoportail de l'urbanisme ». Mention de couverture : « Nice seulement ».
- Aucun push ni fusion sur `main` sans accord explicite de l'utilisateur. Chaque commit se termine par :
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` puis `Claude-Session: https://claude.ai/code/session_01AAmNf5tN2efFuHSicXAihy`.
- Suite complète : `node --test 'app/test/*.test.mjs'` (122 tests au départ).

## Review Focus

1. Valeur GPU inattendue (`type` vide ou « sans objet », `typeass` inconnu, `nomass` sans code PPR) : l'élément tombe dans le type générique, jamais à la trappe. Tests en tâches 1 et 2.
2. Réponse GPU non exploitable (HTTP 200 avec un rapport d'exception XML, JSON sans `features`, réseau coupé) : la carte vaut `{ erreur: true }`, les autres cartes restent lues. Test en tâche 3.
3. Carte GPU à deux couches dont une seule échoue : la carte entière est en erreur, pas une liste partielle présentée comme complète. Test en tâche 3.
4. `fichier` sans date valide (`00000000`, mois 13, absent) : pas de détail, pas de date fausse. Test en tâche 2.
5. Carte « Nice seulement » lue hors de Nice : la fiche dit « Aucune… » puis « Donnée disponible à Nice seulement. », jamais l'un sans l'autre. Test en tâche 4.

---

### Task 1: Classement des monuments et des sites du GPU

**Files:**
- Modify: `app/patrimoine.js`
- Test: `app/test/patrimoine.test.mjs`

**Interfaces:**
- Consumes: `texte`, `rangerElements` (existants).
- Produces: `classerMonumentsGpu(resultats) -> Element[]`, `classerSitesGpu(resultats) -> Element[]`, avec `resultats` = `[{ layerId: "generateur_sup_s" | "assiette_sup_s", attributes }]` et `Element` = `{ type, numero: "", nom, detail: "" }`. Type `abords-pda` dans `CONTRAINTES`.

- [ ] **Step 1: Write the failing tests** (`classer_monuments_gpu`, `classer_sites_gpu`, `contraintes_abords_pda`)

```js
const g = (attributes) => ({ layerId: "generateur_sup_s", attributes });
const a = (attributes) => ({ layerId: "assiette_sup_s", attributes });
assert.deepEqual(classerMonumentsGpu([
  a({ typeass: "Périmètre des abords", nomsuplitt: "Musée Masséna" }),
  g({ type: "Classé", nomsuplitt: "Cathédrale Sainte-Réparate" }),
  g({ type: "Inscrit", nomsuplitt: " Villa  Arson " }),
  g({ type: "sans objet", nomsuplitt: "" }),
  a({ typeass: "Monument historique", nomsuplitt: "Musée Masséna" }),
  a({ typeass: "Périmètre délimité des abords", nomsuplitt: "Château" }),
]), [el("mh-classe", "", "Cathédrale Sainte-Réparate"), el("mh-inscrit", "", "Villa Arson"), el("mh", "", ""),
  el("abords", "", "Musée Masséna"), el("abords-pda", "", "Château")]);
assert.deepEqual(classerSitesGpu([
  g({ type: "Inscrit", nomsuplitt: "Site Inscrit - Village de Sainte Agnès et abords" }),
  g({ type: "Classé", nomsuplitt: "Site Classé - Cap Ferrat" }),
  g({ type: "", nomsuplitt: "Baie de Villefranche" }),
  a({ typeass: "Enceinte du site", nomsuplitt: "x" }),
]), [el("site-classe", "", "Cap Ferrat"), el("site-inscrit", "", "Village de Sainte Agnès et abords"), el("site", "", "Baie de Villefranche")]);
assert.deepEqual(classerMonumentsGpu([null, { layerId: "generateur_sup_s" }]), [el("mh", "", "")]);
assert.deepEqual(classerSitesGpu(undefined), []);
assert.equal(CONTRAINTES["abords-pda"].libelle, "Abords du monument historique (périmètre délimité)");
assert.equal(CONTRAINTES["abords-pda"].contrainte, "Accord de l'ABF pour les travaux, sans condition de covisibilité.");
assert.deepEqual(Object.keys(CONTRAINTES).slice(3, 5), ["abords", "abords-pda"]);
```
(`el(type, numero, nom, detail = "")` est l'aide existante du fichier de test.)

- [ ] **Step 2: Run** `node --test app/test/patrimoine.test.mjs`. Expected: FAIL, `classerMonumentsGpu` non exporté.

- [ ] **Step 3: Implement** dans `app/patrimoine.js` : `abords-pda` inséré juste après `abords` dans `CONTRAINTES` ; `classerMonumentsGpu` (générateur : `type` « Classé » → `mh-classe`, « Inscrit » → `mh-inscrit`, autre → `mh` ; assiette : `typeass` « Monument historique » ignoré, contenant « délimité » (insensible à la casse) → `abords-pda`, sinon `abords` ; nom = `texte(nomsuplitt)`) ; `classerSitesGpu` (générateurs seuls ; même table de statut vers `site-classe`, `site-inscrit`, `site` ; nom sans le préfixe `/^Site (Classé|Inscrit)\s*-\s*/i`). Les deux finissent par `rangerElements(…, ORDRE)`. Les fonctions actuelles restent jusqu'à la tâche 3.

- [ ] **Step 4: Run** `node --test 'app/test/*.test.mjs'`. Expected: PASS, aucun test existant cassé.

- [ ] **Step 5: Commit** `git commit -m "Classement des monuments et des sites du GPU"` (avec les deux lignes de fin).

### Task 2: Classement électricité, radio et PPR

**Files:**
- Modify: `app/servitudes.js`
- Test: `app/test/servitudes.test.mjs`

**Interfaces:**
- Produces: `classerElectriciteGpu(resultats)` (couches `generateur_sup_l`, `assiette_sup_s`), `classerRadio(resultats)` (identify Métropole, couches 30 et 31), `classerRisquesGpu(resultats)` (couche `assiette_sup_s`). Types `zone-ligne`, `ppr-inondation`, `ppr-mouvement`, `ppr-incendie`, `ppr-seisme`, `ppr-avalanche`, `ppr` dans `CONTRAINTES_SERVITUDES`.

- [ ] **Step 1: Write the failing tests** (`classer_electricite_gpu`, `classer_radio`, `classer_risques_gpu`, `contraintes_gpu`)

```js
const l = (type) => ({ layerId: "generateur_sup_l", attributes: { type } });
const z = { layerId: "assiette_sup_s", attributes: { typeass: "Zone de protection" } };
assert.deepEqual(classerElectriciteGpu([z]), [el("zone-ligne", "", "")]);
assert.deepEqual(classerElectriciteGpu([z, l("Aérien"), l("Souterrain"), l(null)]),
  [el("ligne-aerienne", "", ""), el("ligne-souterraine", "", ""), el("ligne", "", "")]);
// radio : comportement actuel des couches 30 et 31, rien d'autre
assert.deepEqual(classerRadio([r(28, { TYPE_: "Aérienne" }), r(30, { LIBELLE: "PT1 Mont Alban", ETEND_SER: "Zone de garde" }),
  r(31, { LIBELLE: "PT2 Mont Boron", ETEND_SER: "Zone secondaire", HAUTEUR: "Cote 120 m" })]),
  [el("pt1", "Mont Alban", "Zone de garde"), el("pt2", "Mont Boron", "Zone secondaire, Cote 120 m")]);
const p = (nomass, fichier) => ({ layerId: "assiette_sup_s", attributes: { nomass, fichier } });
assert.deepEqual(classerRisquesGpu([
  p("PM1_PPRI_NICE_ass", "PM1_PPRI_NICE_20111209_act.pdf"),
  p("PM1_PPRMVT_NICE_CIMIEZ_ass", "PM1_PPRMVT_NICE_CIMIEZ_20081205_act.pdf"),
  p("PM1_PPRIF_VENCE_ass", "PM1_PPRIF_VENCE_00000000_act.pdf"),
  p("PM1_PPRSISM_NICE_ass", "PM1_PPRSISM_NICE_20191332_act.pdf"),
  p("PM1_PPRA_ISOLA_ass", undefined),
  p("PM1_Uvernet-Fours_ass", "x.pdf"),
]), [el("ppr-inondation", "", "", "acte du 9 décembre 2011"), el("ppr-mouvement", "", "", "acte du 5 décembre 2008"),
  el("ppr-incendie", "", ""), el("ppr-seisme", "", ""), el("ppr-avalanche", "", ""), el("ppr", "", "")]);
assert.equal(CONTRAINTES_SERVITUDES["zone-ligne"].libelle, "Zone de protection d'une ligne électrique (I4)");
assert.equal(CONTRAINTES_SERVITUDES["zone-ligne"].contrainte, CONTRAINTES_SERVITUDES["ligne"].contrainte);
assert.deepEqual(["ppr-inondation", "ppr-mouvement", "ppr-incendie", "ppr-seisme", "ppr-avalanche", "ppr"].map((t) => CONTRAINTES_SERVITUDES[t].libelle), [
  "Plan de prévention du risque inondation (PM1)", "Plan de prévention des risques de mouvements de terrain (PM1)",
  "Plan de prévention du risque incendie de forêt (PM1)", "Plan de prévention du risque sismique (PM1)",
  "Plan de prévention du risque avalanche (PM1)", "Plan de prévention des risques naturels (PM1)"]);
for (const t of ["ppr-inondation", "ppr-mouvement", "ppr-incendie", "ppr-seisme", "ppr-avalanche", "ppr"])
  assert.equal(CONTRAINTES_SERVITUDES[t].contrainte, "Règlement du plan selon la zone (rouge, bleue) ; zonage détaillé dans le document du PPR.");
for (const f of [classerElectriciteGpu, classerRadio, classerRisquesGpu]) assert.deepEqual(f(undefined), []);
```
(Aides existantes du fichier de test : `r(layerId, attributes)` et `el(type, numero, nom, detail = "")`.)

- [ ] **Step 2: Run** `node --test app/test/servitudes.test.mjs`. Expected: FAIL, fonctions non exportées.

- [ ] **Step 3: Implement** dans `app/servitudes.js` : `zone-ligne` après `corridor-electrique` ; les six types PPR après `cote-ppr`, contrainte commune en constante ; `classerElectriciteGpu` (ligne : `/^a[eé]rien/i` → `ligne-aerienne`, `/^souterrain/i` → `ligne-souterraine`, autre → `ligne` ; assiette → `zone-ligne`, retirée si une ligne est présente) ; `classerRadio` = la partie 30 et 31 de `classerElectricite` ; `classerRisquesGpu` (code = `/^PM1_([A-Za-z]+)_/` sur `texte(nomass)`, en majuscules, table `PPRI`, `PPRMVT`, `PPRIF`, `PPRSISM`, `PPRA`, sinon `ppr` ; détail = « acte du » + date de `/_(\d{4})(\d{2})(\d{2})_act\.pdf$/` si la date UTC reconstruite a les mêmes année, mois et jour, formatée `Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })`). `classerElectricite` et `corridor-electrique` restent jusqu'à la tâche 3.

- [ ] **Step 4: Run** `node --test 'app/test/*.test.mjs'`. Expected: PASS.

- [ ] **Step 5: Commit** `git commit -m "Classement de l'électricité, de la radio et des PPR"`.

### Task 3: Description des cartes GPU et lecture au point

**Files:**
- Modify: `app/calques.js`, `app/lecture.js`, `app/patrimoine.js`, `app/servitudes.js` (retrait des orphelins)
- Test: `app/test/calques.test.mjs`, `app/test/lecture.test.mjs`, `app/test/patrimoine.test.mjs`, `app/test/servitudes.test.mjs`

**Interfaces:**
- Consumes: classements des tâches 1 et 2.
- Produces (calques.js): `URL_GPU`, `EMPRISE_METROPOLE`, `NICE_SEULEMENT`, `parametresGpu(service) -> object` ; entrées de CALQUES ; champ de carte `couverture?: string` ; étiquette `{ champ? | expression?, couleur, echelleMax? }`.
- Produces (lecture.js): `requeteGpu(service, [x, y], tolerance = 3) -> string`, `lireGpu(json, couche) -> [{ layerId, attributes }]` (lève sans `features`) ; `lirePoint` inchangé en signature.

- [ ] **Step 1: Write the failing tests**

`calques.test.mjs` :
- `calques_descriptions` : ids `["plum", "cadastre", "monuments", "sites", "spr", "electricite", "radio", "gaz", "aerien", "forets", "captages", "ppr-paillon", "ppr"]` ; `ORDRE_CARTE` = `["cadastre", "spr", "ppr", "sites", "monuments", "forets", "captages", "gaz", "ppr-paillon", "aerien", "electricite", "radio", "plum"]` ; attribution « Géoportail de l'urbanisme » pour `monuments`, `sites`, `electricite`, `ppr`, « Métropole Nice Côte d'Azur » pour les autres (sauf `cadastre`, null) ; `electricite.nom` « Électricité » ; `radio.nom` « Radioélectricité », `radio.services[0].couches` `[30, 31]` ; `ppr.nom` « Plans de prévention des risques » ; vides : `electricite` « Aucune servitude électrique », `radio` « Aucune servitude radioélectrique », `ppr` « Aucun plan de prévention des risques ».
- `couverture` : `couverture === "Nice seulement"` exactement pour `radio`, `gaz`, `aerien`, `forets`, `captages`, `ppr-paillon` ; absente ailleurs.
- `services_gpu` :
```js
const gpu = (id) => par[id].services.map((s) => [s.gpu, s.filtre, s.champs]);
assert.deepEqual(gpu("monuments"), [["assiette_sup_s", "suptype='ac1' AND typeass<>'Monument historique'", ["typeass", "nomsuplitt"]],
  ["generateur_sup_s", "suptype='ac1'", ["type", "nomsuplitt"]]]);
assert.deepEqual(gpu("sites"), [["generateur_sup_s", "suptype='ac2'", ["type", "nomsuplitt"]]]);
assert.deepEqual(gpu("electricite"), [["assiette_sup_s", "suptype='i4'", ["typeass"]], ["generateur_sup_l", "suptype='i4'", ["type"]]]);
assert.deepEqual(gpu("ppr"), [["assiette_sup_s", "suptype='pm1'", ["nomass", "fichier"]]]);
assert.deepEqual(parametresGpu(par.sites.services[0]), { service: "WFS", version: "2.0.0", request: "GetFeature",
  typeNames: "wfs_sup:generateur_sup_s", outputFormat: "application/json", srsName: "EPSG:2154", propertyName: "type,nomsuplitt,the_geom",
  cql_filter: "(suptype='ac2') AND BBOX(the_geom,1002044,6291137,1055972,6370110,'EPSG:2154')" });
assert.equal(URL_GPU, "https://data.geopf.fr/wfs/ows");
```
- `styles_cartes` (réécrit) : sites `field` « type », valeurs « Classé » (contour plein) et « Inscrit » (tirets), `defaultSymbol` = celui d'« Inscrit » ; lignes `field` « type », « Aérien » plein `[0, 92, 230, 1]`, « Souterrain » tirets `[205, 137, 102, 1]` ; ligne GPU d'électricité avec `paliers` = paliers actuels des lignes et `surfacique: false` ; abords `simple` fond `[232, 190, 255, 0.5]` contour `[255, 0, 197, 0.5]` largeur 2 ; monuments `simple` fond `[255, 190, 232, 0.5]` contour `[169, 0, 230, 0.5]` largeur 2 ; zones de lignes `simple` fond `[190, 232, 255, 0.4]` contour `[110, 110, 110, 0.4]` largeur 0.4 ; PPR `simple`, fond de style `none`, contour plein `[0, 150, 136, 1]` largeur 1.5 ; forêts inchangées ; radio : paliers des zones sur 30 et 31, `surfacique: true`.
- `etiquettes` : monuments, couche générateur : `{ expression: "$feature.nomsuplitt", echelleMax: 5000 }` ; sites : `expression` = `Replace(Replace($feature.nomsuplitt, "Site Classé - ", ""), "Site Inscrit - ", "")`, `echelleMax: 25000` ; même couleur violette pour les deux ; radio 30 et 31 : `champ` « LIBELLE », `echelleMax` 60000 ; aucune étiquette sur les abords, l'électricité, les PPR.
- `cartes_dessinees_par_entites` : cartes du service Servitudes = `["radio", "gaz", "aerien", "forets", "captages", "ppr-paillon"]` ; `couches_dessinees` adapté à `radio` (`/31`, `/30`).

`lecture.test.mjs` :
```js
test("requete_gpu", () => {
  const s = { gpu: "assiette_sup_s", filtre: "suptype='ac1'", champs: ["typeass", "nomsuplitt"] };
  const u = new URL(requeteGpu(s, [1044500, 6298800]));
  const d = 3 * 0.26458333333333334;
  assert.equal(u.origin + u.pathname, "https://data.geopf.fr/wfs/ows");
  assert.deepEqual(Object.fromEntries([...u.searchParams].filter(([k]) => k !== "cql_filter")), { service: "WFS", version: "2.0.0",
    request: "GetFeature", typeNames: "wfs_sup:assiette_sup_s", outputFormat: "application/json", propertyName: "typeass,nomsuplitt", count: "50" });
  const [x1, y1, x2, y2] = [1044500 - d, 6298800 - d, 1044500 + d, 6298800 + d];
  assert.equal(u.searchParams.get("cql_filter"),
    `(suptype='ac1') AND INTERSECTS(the_geom,SRID=2154;POLYGON((${x1} ${y1},${x2} ${y1},${x2} ${y2},${x1} ${y2},${x1} ${y1})))`);
});
test("lire_gpu", () => {
  assert.deepEqual(lireGpu({ features: [{ properties: { type: "Classé" } }, {}] }, "generateur_sup_s"),
    [{ layerId: "generateur_sup_s", attributes: { type: "Classé" } }, { layerId: "generateur_sup_s", attributes: {} }]);
  assert.throws(() => lireGpu({}, "x"));
  assert.throws(() => lireGpu(null, "x"));
});
```
- `lire_point_monuments` (réécrit) : `fetch` factice répondant selon `typeNames` ; générateur `{ type: "Classé", nomsuplitt: "Cathédrale" }`, assiette `{ typeass: "Périmètre des abords", nomsuplitt: "Musée Masséna" }` ; résultat `{ monuments: { elements: [mh-classe Cathédrale, abords Musée Masséna] } }` ; deux appels, adresses sous `https://data.geopf.fr/wfs/ows`.
- `lire_point_gpu_echec` : pour chaque panne (`{ ok: false, status: 503 }`, réponse dont `json()` lève, `ok({})`, `fetch` qui lève), quand seul le générateur des monuments échoue : `{ monuments: { erreur: true } }` ; avec `spr` allumé en même temps, `spr` lu normalement.
- `lire_point_meme_service` et `lire_point_une_carte_en_echec` : adapter aux couches `radio` (`all:30,31`) et `gaz` à la place de `monuments`, `electricite` et `sites`.

`patrimoine.test.mjs`, `servitudes.test.mjs` : retirer les tests des fonctions supprimées (`classer_monuments_numeros`, `classer_sites_numeros`, `classer_electricite`, la ligne `corridor-electrique` de `contraintes_servitudes`).

- [ ] **Step 2: Run** `node --test 'app/test/*.test.mjs'`. Expected: FAIL sur les tests ci-dessus.

- [ ] **Step 3: Implement**
  - `calques.js` : constantes ; `carteGpu(id, nom, groupe, services, classer, vide, mention)` → `{ id, nom, groupe, services, opacite: 0.8, attribution: "Géoportail de l'urbanisme", classer, vide, mention }` ; `carteLue` accepte `couverture` dans ses options ; rendus en objets à autocast (aide `trame` de `styles.js` pour les surfaces) ; services GPU listés de bas en haut (abords sous monuments, zones sous lignes) ; `VIOLET_NUMERO` renommé `VIOLET_ETIQUETTE` (`[112, 48, 160, 1]`) ; `RENDU_SITES` sur `type` ; entrées `monuments`, `sites`, `electricite`, `ppr` par `carteGpu`, `radio` par `carteLue` sur `SERV` `[30, 31]` avec les étiquettes et paliers des zones actuels ; `parametresGpu` ; commentaire de tête de `CALQUES` mis à jour pour décrire `gpu`, `filtre`, `champs`, `rendu`, `etiquette`, `paliers`, `surfacique`, `couverture`.
  - `lecture.js` : `requeteGpu`, `lireGpu` ; dans `lirePoint`, une carte dont les services portent `gpu` lance une `lireService` par service (`lireGpu(j, s.gpu)`), en parallèle, et vaut `{ erreur: true }` si l'une d'elles n'a pas rendu de tableau, sinon `{ elements: c.classer(lus.flat()) }`. En-tête du fichier mis à jour (le GPU).
  - Retirer `classerMonuments`, `classerSites`, `depuisServitudes`, `element` de `patrimoine.js` ; `classerElectricite` et `corridor-electrique` de `servitudes.js` ; imports devenus inutiles.

- [ ] **Step 4: Run** `node --test 'app/test/*.test.mjs'`. Expected: PASS.

- [ ] **Step 5: Commit** `git commit -m "Cartes du GPU : description et lecture au point"`.

### Task 4: Mention « Nice seulement » dans la liste et la fiche

**Files:**
- Modify: `app/panneau.js`, `app/fiche.js`, `app/app.css`
- Test: `app/test/panneau.test.mjs`, `app/test/fiche.test.mjs`

**Interfaces:**
- Consumes: `calque.couverture` (tâche 3).

- [ ] **Step 1: Write the failing tests**
  - `panneau.test.mjs`, `liste_cartes_couverture` : la ligne de `gaz` contient `.carte-texte` > `.carte-nom` (« Gaz ») puis `.carte-couverture` (« Nice seulement ») ; la ligne de `monuments` n'a pas de `.carte-couverture` ; l'interrupteur reste le dernier enfant du bouton.
  - `fiche.test.mjs`, `fiche_couverture` : `afficher({ gaz: { elements: [] } })` donne dans la rubrique Gaz, dans l'ordre : « Aucune servitude de gaz », « Donnée disponible à Nice seulement. » (classe `fiche-ligne fiche-mention`), puis la mention de la carte ; `afficher({ monuments: { elements: [] } })` n'a pas cette ligne ; `afficher({ gaz: { erreur: true } })` donne seulement « Gaz injoignable ».

- [ ] **Step 2: Run** `node --test app/test/panneau.test.mjs app/test/fiche.test.mjs`. Expected: FAIL.

- [ ] **Step 3: Implement** : dans `creerListeCartes`, `nom` enveloppé dans `span.carte-texte`, suivi de `span.carte-couverture` si `c.couverture` ; dans `rubriqueCarte`, ligne `Donnée disponible à ${calque.couverture}.` avant la mention ; CSS `.carte-texte { display: flex; flex-direction: column; min-inline-size: 0; }` et `.carte-couverture { font-size: 0.75rem; color: var(--gris); }`, la ligne gardant 44 px de haut au moins.

- [ ] **Step 4: Run** `node --test 'app/test/*.test.mjs'`. Expected: PASS.

- [ ] **Step 5: Commit** `git commit -m "Mention Nice seulement dans la liste et la fiche"`.

### Task 5: Dessin des couches GPU et README

**Files:**
- Modify: `app/carte.js`, `README.md`
- Verify: `/tmp/harness/gpu-styles.mjs` (hors dépôt)

**Interfaces:**
- Consumes: `URL_GPU`, `parametresGpu`, services `gpu` (tâche 3) ; `traitsSelonEchelle` (`styles.js`).

- [ ] **Step 1: Implement** dans `app/carte.js` :
  - importer `@arcgis/core/layers/GeoJSONLayer.js` avec les autres modules ;
  - `etiquetteDe` accepte `expression` (sinon `` `$feature.${champ}` ``) ;
  - dans `creerServicesCalque`, un service `gpu` donne une seule `GeoJSONLayer({ url: URL_GPU, customParameters: parametresGpu(service), spatialReference: { wkid: 2154 }, outFields: ["*"], ...credit, ...optionsEntites, renderer, labelsVisible, labelingInfo })`, avec `renderer` = `traitsSelonEchelle(structuredClone(service.rendu), service.paliers, service.surfacique)` si `paliers`, sinon `service.rendu` ; étiquette seulement si `service.etiquette` ;
  - commentaire de tête et commentaire de `creerServicesCalque` mis à jour.
- [ ] **Step 2: Verify in Node** : `/tmp/harness/gpu-styles.mjs` construit, sans les charger, les `GeoJSONLayer` de `monuments`, `sites`, `electricite`, `ppr` comme `carte.js` (mêmes options) et affiche : `renderer.type`, valeurs uniques, `visualVariables` des lignes, `labelingInfo[0].labelExpressionInfo.expression` et `minScale`, `spatialReference.wkid`. Lancer `node /tmp/harness/gpu-styles.mjs` depuis `/tmp/harness`. Expected : rendus attendus, 2154, aucune exception. Puis `node --check app/carte.js`.
- [ ] **Step 3: README** : réécrire le point « Cartes thématiques » et le point « Fiche du point touché » de la section « L'application » : treize cartes ; Monuments historiques, Sites classés et inscrits, Électricité et Plans de prévention des risques viennent du Géoportail de l'urbanisme (flux WFS de la Géoplateforme) pour toute la Métropole ; Radioélectricité, Gaz, Aérien, Bois et forêts, Captages d'eau et PPR du Paillon viennent de la Métropole et s'arrêtent à Nice, ce que disent la liste et la fiche ; noms des monuments (dès le 1:5 000) et des sites (dès le 1:25 000) sur la carte, plus de numéros ; exemple de fiche « Monument historique classé, Cathédrale Sainte-Réparate » ; renvoi à la conception `docs/superpowers/specs/2026-12-03-servitudes-gpu-design.md`.
- [ ] **Step 4: Run** `node --test 'app/test/*.test.mjs'`. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "Dessin des cartes du GPU, README"`.

## Vérifications sur appareil (après déploiement, par l'utilisateur)

1. Allumer Monuments historiques : la carte se dessine (sinon : accès refusé par le GPU, message « Calque Monuments historiques injoignable. »).
2. Vence, Villefranche, Saint-Martin-Vésubie : monuments, abords, sites, lignes et PPR présents.
3. Noms des monuments au 1:5 000, des sites au 1:25 000 ; lisibilité.
4. Toucher un monument hors de Nice : fiche avec nom et statut.
5. Couleur des PPR, temps de chargement des PPR sur réseau mobile.
6. Gaz hors de Nice : « Aucune servitude de gaz » puis « Donnée disponible à Nice seulement. ».
