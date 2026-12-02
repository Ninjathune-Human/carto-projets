# Carte en Lambert 93 et interface épurée : plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:**
- L'adresse du site ouvre une carte en Lambert 93, sur l'orthophoto IGN, avec un choix de fond.
- Un bouton d'import élastique, qui accepte aussi le dépôt, alimente une liste de projets conservés dans le navigateur.
- Chaque projet de la liste se supprime, avec Annuler.

**Architecture :**
- La carte de `essais/carte/` devient l'application, dans `app/`, servie par l'`index.html` racine.
- La vue ArcGIS passe en EPSG:2154. Ses fonds :
  - Aérien : WMTS IGN L93 ;
  - Plan : service ArcGIS de la Métropole.
- Le moteur Rust/wasm est inchangé ; le worker importe en repère `l93`.
- Les projets sont stockés dans IndexedDB : leurs octets SCN1 et leur fiche.
- La couche WebGL de scène dessine plusieurs projets sur un tuilage L93.

**Tech Stack :**
- JS natif en modules ;
- SDK ArcGIS 5.x par CDN ;
- IndexedDB ;
- tests Node (`node --test`) ;
- Python (pytest) pour l'outil de contour ;
- GitHub Actions et Pages.

**Spec :**
- `docs/superpowers/specs/2026-12-02-carte-lambert93-interface-design.md` : conception approuvée le 2 décembre 2026, copiée dans le cahier des charges du projet (Claude Doc, onglet « Carte Lambert 93 et interface »).
- `.superpowers/conception-rev62.md` : copie locale du cahier des charges, révision 62.
- `/root/.claude/skills/synced/f0afbdee-f49a-4109-b5d8-8eea58b517f0_4a3f49b6-da2b-4396-bc50-821972b940d2/cahier-des-charges-design/SKILL.md` : le skill design.

## Global Constraints

- **Repère.**
  - Vue, contour, voile, contrainte de navigation et couche de projets en EPSG:2154 (RGF93 / Lambert-93). Le worker importe avec `repere: "l93"`.
  - Lambert 93 : LCC 2SP, GRS80 (a = 6378137, 1/f = 298.257222101), φ0 = 46.5°, λ0 = 3°, φ1 = 49°, φ2 = 44°, X0 = 700000, Y0 = 6600000.
- **Tuilage L93 de la couche WebGL.** Tuiles de 512 px, origine (0, 8 000 000), résolutions `1024 / 2^k` m/px pour k = 0 à 20, échelle = résolution × 96 / 0,0254.
- **Fonds.**

  | Fond | Couche |
  | --- | --- |
  | Aérien (défaut) | `WMTSLayer`, url `https://data.geopf.fr/wmts`, couche `HR.ORTHOIMAGERY.ORTHOPHOTOS.L93`, attribution « IGN » |
  | Plan | `MapImageLayer`, url `https://cartes.nicecotedazur.org/heberge/rest/services/Fond_de_plan/MapServer`, attribution « Métropole Nice Côte d'Azur » |

  - Le choix est mémorisé dans `localStorage`, clé `carto-projets.fond`, valeurs `aerien` ou `plan`.
- **Aucune clé d'API.** Plus de `config.js`, plus de champ de clé. Le secret `CLE_ESRI` n'est plus lu par le workflow.
- **Contour.**
  - Le jeu data.gouv.fr `limite-de-la-metropole-nice-cote-d-azur`, ressource GeoJSON la plus récente, est téléchargé au déploiement dans `_site/data/limite_metropole.geojson`.
  - Il n'est jamais versionné.
- **Stockage.**
  - IndexedDB, base `carto-projets`, version 1, magasin `projets`, clé `id`.
  - Champs d'une fiche : `id`, `cle`, `nom`, `date` (ISO 8601), `systeme`, `facteur`, `emprise`, `rapport`, `scn` (ArrayBuffer).
- **Clé de remplacement.** Nom de fichier du dessin maître, sans dossier (séparateurs `/` et `\`) ni extension, en minuscules (`toLocaleLowerCase("fr")`).
- **Textes d'interface exacts.**

  | Élément | Texte |
  | --- | --- |
  | Titre de l'appli | « Projets sur carte » |
  | Bouton d'import | « Importer un projet » |
  | Aide du bouton | « ou déposez un ZIP eTransmit sur le bouton » |
  | Segments du sélecteur | « Aérien », « Plan » |
  | Liste vide | « Aucun projet. Importez un ZIP eTransmit. » |
  | Bandeau de suppression | « <nom> supprimé » + bouton « Annuler » |
  | Bandeau de remplacement | « <nom> remplacé » + bouton « Annuler » |
  | Avancement d'une file | « Import <i> sur <n> : <fichier> » |
  | Dépôt sans fichier | « Le navigateur n'a transmis aucun fichier. Déposez le ZIP eTransmit depuis l'Explorateur ou l'app Fichiers, ou utilisez le bouton. » |
  | Fichier qui n'est pas un ZIP | « <fichier> n'est pas un ZIP eTransmit d'AutoCAD. » |
  | Fond injoignable | « Fond <nom> injoignable : choisissez l'autre fond. » |

  - Le bandeau de suppression ou de remplacement dure 6 000 ms.
- **Design.**
  - Skill `cahier-des-charges-design` (chapitre 2 et §2.9) ; pour le reste, skill `apple-hig-design`.
  - Police Inter 400 et 600, woff2 servis depuis `app/polices/`, avec `OFL.txt` ; aucun appel à Google Fonts.
  - Couleurs : variables actuelles `--fond #f7f6f2`, `--encre #1c1c1a`, `--gris #6f6d66`, `--filet #d9d6cc`, `--alerte #9b2c2c`, et leurs valeurs sombres (`#161614`, `#ecebe6`, `#9a978e`, `#34332f`, `#e08a8a`).
  - Les variables du skill leur sont reliées : `--accent: var(--encre)`, `--on-accent: var(--fond)`, `--surface: var(--fond)`, `--text: var(--encre)`, `--line: var(--filet)`, `--danger: var(--alerte)`, `--on-danger: var(--fond)`, `--focus: var(--encre)`.
- **Interface.**
  - En français, ni tiret cadratin ni emoji. Une commande garde sa place dans tous les états.
  - Pas de survol hors `@media (hover: hover)`. `prefers-reduced-motion` respecté.
- **Tests.**
  - Node en forme glob entre guillemets, par exemple `node --test 'app/test/*.test.mjs'`.
  - Rust : `cargo test --workspace`. Python : `python3 -m pytest tools/tests`.
- **Confidentialité.** Le corpus client (`corpus/`) n'est jamais versionné ni cité. Les sorties versionnées n'emploient que des identifiants anonymes.
- **Commits.** Messages en français, terminés par :
  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01AAmNf5tN2efFuHSicXAihy
  ```
- **Publication.** Pas de push ni de fusion sans l'accord de l'utilisateur. Le job `tag` du workflow, qui déplace `deploye`, reste inchangé.

## Review Focus

1. **Dépôt qui ne livre pas de ZIP eTransmit.**
   - Cas : aucun fichier transmis par le navigateur, fichier qui n'est pas un ZIP, ou ZIP sans DWG.
   - Attendu : un texte simple qui explique, jamais un silence ni un fichier ouvert par le navigateur.
   - Tâches 4 et 6.
2. **Stockage indisponible ou abîmé.** Navigation privée Safari, quota dépassé, fiche dont le SCN est illisible.
   - Attendu : la carte s'ouvre quand même, un message le dit, et les autres projets s'affichent.
   - Tâches 3 et 8.
3. **Remplacement puis Annuler, ou suppression pendant qu'une file d'import tourne.**
   - Attendu : Annuler remet l'ancien projet à sa place, et l'import en cours n'est pas perdu.
   - Tâches 3, 4 et 8.
4. **Un fond injoignable** (IGN ou Métropole hors service, CORS refusé).
   - Attendu : la carte reste utilisable, le message « Fond … injoignable » s'affiche, et l'autre fond reste sélectionnable.
   - Tâche 7.
5. **Projet loin de son site ou débordant la Métropole.** Objet égaré, parties hors Métropole.
   - Attendu : cadrage par `empriseACadrer`, tout est importé, et le hors-Métropole reste visible sous le voile.
   - Tâches 5 et 8.

---

### Task 1: Conversion vers Lambert 93 et tuilage L93

**Files:**
- Create: `app/l93.js`
- Test: `app/test/l93.test.mjs`

**Interfaces:**
- Produces:
  - `versL93(lon: number, lat: number) -> [x, y]` ;
  - `contourL93(geojson) -> { polygones: number[][][][], etendue: {xmin, ymin, xmax, ymax} }`, même forme que l'actuel `contourMercator` de `essais/carte/outils.js:112` ;
  - `TUILAGE_L93 = { taille: 512, origine: [0, 8000000], resolutions: number[] }` (21 valeurs) ;
  - `echelleDeResolution(r) -> r * 96 / 0.0254`.

- [ ] **Step 1: Write the failing tests** `app/test/l93.test.mjs`
  - `versL93_points_de_reference` : tolérance 0,001 m, références calculées avec pyproj, EPSG:4326 → EPSG:2154, `always_xy`.
    - (3.0, 46.5) → (700000.000, 6600000.000)
    - (7.262, 43.7031) → (1043452.727, 6298612.153)
    - (6.8, 44.4) → (1002528.086, 6374054.148)
    - (7.5, 43.6) → (1063264.346, 6288236.664)
  - `contourL93_polygone_et_multipolygone` :
    - un `Polygon` et un `MultiPolygon` en WGS84 donnent le même nombre d'anneaux et de points qu'en entrée ;
    - l'étendue englobe tous les points convertis ;
    - une `FeatureCollection` est acceptée ;
    - une géométrie d'un autre type lève une erreur dont le message contient « Polygon ».
  - `tuilage_l93` :
    - 21 résolutions, la première vaut 1024, chacune est la moitié de la précédente ;
    - `echelleDeResolution(1)` vaut 3779.5275590551178 à 1e-9 près.
- [ ] **Step 2: Run the tests and see them fail**
  - Run: `node --test 'app/test/l93.test.mjs'`
  - Expected: FAIL with `ERR_MODULE_NOT_FOUND`.
- [ ] **Step 3: Implement `app/l93.js`.** Formules directes de la conique conforme de Lambert sur l'ellipsoïde, avec les constantes des Global Constraints. Pas de dépendance.
- [ ] **Step 4: Run the tests and see them pass**
  - Run: `node --test 'app/test/l93.test.mjs'`
  - Expected: PASS.
- [ ] **Step 5: Commit** : `feat(app): conversion vers Lambert 93 et tuilage L93`.

### Task 2: Contour officiel au déploiement

**Files:**
- Create: `tools/contour_metropole.py`
- Create: `tools/tests/test_contour_metropole.py`
- Create: `tools/tests/fixtures/dataset_limite.json`, un extrait synthétique de la réponse de l'API data.gouv.fr
- Modify: `.github/workflows/pages.yml`, étape « Assembler le site »

**Interfaces:**
- Produces:
  - `choisir_ressource(dataset: dict) -> str` : l'URL de la ressource GeoJSON la plus récente (`last_modified`), format `geojson`, sans tenir compte de la casse ;
  - `verifier_contour(geojson: dict) -> None` : lève `ValueError` si ce n'est pas un `Polygon` ou un `MultiPolygon`, nu ou dans une `Feature` ou une `FeatureCollection`, ou si aucune coordonnée ne tombe dans [6.6, 43.5, 7.6, 44.5] ;
  - en ligne de commande : `python3 tools/contour_metropole.py <sortie.geojson>`.
    - Il lit `https://www.data.gouv.fr/api/1/datasets/limite-de-la-metropole-nice-cote-d-azur/`, télécharge la ressource choisie, la vérifie et l'écrit.
    - Il sort en code 1 avec un message en cas d'échec.

- [ ] **Step 1: Write the failing tests**
  - `test_choisir_la_plus_recente` : la fixture contient deux GeoJSON (2014, 2022) et un CSV ; le résultat est l'URL du GeoJSON de 2022.
  - `test_sans_geojson` : lève `ValueError`.
  - `test_verifier_contour_accepte_multipolygone`.
  - `test_verifier_contour_refuse_point`.
  - `test_verifier_contour_refuse_hors_nice`.
- [ ] **Step 2: Run the tests and see them fail**
  - Run: `python3 -m pytest tools/tests/test_contour_metropole.py`
  - Expected: FAIL (module absent).
- [ ] **Step 3: Implement `tools/contour_metropole.py`** with `urllib.request` from the standard library, no new dependency.
- [ ] **Step 4: Run the tests and see them pass**
  - Run: `python3 -m pytest tools/tests/test_contour_metropole.py`
  - Expected: PASS.
- [ ] **Step 5: Add the workflow step.** Dans « Assembler le site » (pages.yml), ajouter `mkdir -p _site/data && python3 tools/contour_metropole.py _site/data/limite_metropole.geojson`.
  - Un échec de téléchargement ne bloque pas la publication : le step continue sans contour, sans fichier, et la carte affiche « Contour absent ».
  - Ne rien changer d'autre dans pages.yml dans cette tâche.
- [ ] **Step 6: Commit** : `feat(ci): contour officiel de la Métropole téléchargé au déploiement`.

### Task 3: Stock des projets

**Files:**
- Create: `app/stock.js`
- Test: `app/test/stock.test.mjs`

**Interfaces:**
- Produces :
  - `cleProjet(nomMaitre: string) -> string` (règle des Global Constraints).
  - `nomAffiche(nomMaitre) -> string` : nom de fichier sans dossier ni extension, casse conservée.
  - `creerStock(support)` renvoie `{ lister, ajouter, supprimer, restaurer }` :
    - `lister() -> Promise<Fiche[]>`, triées par `date` décroissante ;
    - `ajouter(fiche) -> Promise<{ remplacee: Fiche | null }>` : si une fiche de même `cle` existe, elle est retirée et renvoyée ;
    - `supprimer(id) -> Promise<Fiche | null>` ;
    - `restaurer(fiche) -> Promise<void>` : réécrit la fiche telle quelle, même `id` et même `date`.
  - `supportMemoire()` pour les tests.
  - `supportIndexedDB(nomBase = "carto-projets") -> Promise<support>`.
  - Le support expose `tout()`, `ecrire(fiche)`, `effacer(id)`.
- Consumes : rien.

- [ ] **Step 1: Write the failing tests**, toutes avec `supportMemoire()` :
  - `cle_projet` :
    - `cleProjet("Dossier/Plan Masse.DWG") === "plan masse"` ;
    - `cleProjet("A\\B\\x.dwg") === "x"` ;
    - `nomAffiche("Dossier/Plan Masse.DWG") === "Plan Masse"`.
  - `lister_du_plus_recent_au_plus_ancien` : trois fiches de dates différentes.
  - `ajouter_meme_cle_remplace` :
    - le second `ajouter` renvoie la première fiche dans `remplacee` ;
    - `lister()` n'en contient qu'une.
  - `supprimer_puis_restaurer_retrouve_la_place` :
    - après `supprimer` puis `restaurer`, `lister()` est identique à avant (ordre et contenu) ;
    - le remplacement puis la restauration de l'ancienne fiche se comportent de même.
  - `support_en_echec` : un support dont `tout()` rejette fait rejeter `lister()` avec l'erreur d'origine. L'appli affichera le message (tâche 8).
- [ ] **Step 2: Run the tests and see them fail**
  - Run: `node --test 'app/test/stock.test.mjs'`
  - Expected: FAIL.
- [ ] **Step 3: Implement `app/stock.js`.** `supportIndexedDB` est une fine enveloppe autour d'`indexedDB.open(nom, 1)`, qui crée le magasin `projets` (keyPath `id`). Elle n'est pas testée en Node ; la tâche 8 la vérifie dans le navigateur.
- [ ] **Step 4: Run the tests and see them pass**
  - Run: `node --test 'app/test/stock.test.mjs'`
  - Expected: PASS.
- [ ] **Step 5: Commit** : `feat(app): stock des projets (IndexedDB) avec remplacement et restauration`.

### Task 4: File d'import

**Files:**
- Create: `app/file-import.js`
- Modify: `essais/commun/import-projet.js`, ajout d'un rappel `fin`
- Test: `app/test/file-import.test.mjs`
- Test: `essais/commun/test/import-projet.test.mjs`, ajout de cas

**Interfaces :**
- Consumes : `creerImporteur({ repere, message, ouvrirScene, maitres, listeMaitres, choixPropose })` (`essais/commun/import-projet.js:62`).
- Produces :
  - `ouvrirScene(scene, nomFichier, ms, octets)` reçoit en quatrième argument l'ArrayBuffer SCN1 brut envoyé par le worker (la tâche 8 le stocke). Les appelants actuels l'ignorent sans changement.
  - Option `fin(resultat)` ajoutée à `creerImporteur` :
    - appelée une seule fois par fichier, avec `{ statut: "ok" | "erreur" | "abandon" }` ;
    - `"ok"` après `ouvrirScene` ;
    - `"erreur"` après le message d'erreur ;
    - `"abandon"` quand un import plus récent remplace celui-ci.
    - Pendant un choix de dessin maître, `fin` attend le réimport choisi.
    - Sans `fin`, le comportement est inchangé : la visionneuse ne change pas.
  - `creerFile({ importer, message })` renvoie `{ ajouter(fichiers: File[]) }`.
    - Elle n'appelle `importer(f)` que si le précédent a rendu `fin`.
    - Avant chaque fichier d'une file de plus d'un fichier, elle affiche « Import i sur n : <nom> ».
    - Un fichier qui n'est pas un ZIP (`estZip` faux et signature `PK` absente) donne « <fichier> n'est pas un ZIP eTransmit d'AutoCAD. » et passe au suivant.
    - `ajouter([])` affiche le message « Le navigateur n'a transmis aucun fichier… » des Global Constraints.

- [ ] **Step 1: Write the failing tests** with a fake `importer` that records its calls and lets the test call `fin`:
  - `un_seul_import_a_la_fois` : trois fichiers, `importer` reçoit le deuxième seulement après le `fin` du premier.
  - `messages_d_avancement` : « Import 1 sur 3 : a.zip », puis « Import 2 sur 3 : b.zip ».
  - `ajout_pendant_une_file` : le fichier ajouté pendant l'import du premier passe après les autres, et aucun n'est perdu.
  - `pas_un_zip` : `plan.pdf` donne le message exact et la file continue.
  - `depot_vide` : `ajouter([])` donne le message exact.
  - Dans `essais/commun/test/import-projet.test.mjs` : `octets_scn_transmis` (le quatrième argument d'`ouvrirScene` est l'ArrayBuffer reçu) et `fin_appele_une_fois_par_fichier`, avec un Worker simulé, comme le font déjà les tests de ce fichier s'il y en a. Sinon, extraire la logique d'appel de `fin` en fonction pure et la tester.
- [ ] **Step 2: Run the tests and see them fail**
  - Run: `node --test 'app/test/file-import.test.mjs' 'essais/commun/test/*.test.mjs'`
  - Expected: FAIL.
- [ ] **Step 3: Implement.** In `import-projet.js`, `fin` is optional and the existing behaviour is unchanged when it is absent.
- [ ] **Step 4: Run the tests and see them pass**
  - Run: `node --test 'app/test/*.test.mjs' 'essais/commun/test/*.test.mjs'`
  - Expected: PASS.
- [ ] **Step 5: Commit** : `feat(app): file d'import séquentielle`.

### Task 5: Couche des projets en Lambert 93, plusieurs projets

**Files:**
- Create: `app/couche-projets.js`, à partir de `essais/carte/couche-scene.js`
- Create: `app/outils.js`, qui reprend de `essais/carte/outils.js` `echelleMini`, `anneauxContrainte`, `anneauxVoile`, `indexerPrimitives`, `FOULEE_SCENE`, `entrelacerScene`
- Test: `app/test/outils.test.mjs`, avec les tests correspondants repris de `essais/carte/test/outils.test.mjs`

**Interfaces :**
- Consumes : `TUILAGE_L93`, `echelleDeResolution` (tâche 1) ; `preparerTampons(scene, origine)` (`essais/commun/rendu-scene.js:52`).
- Produces :
  - `creerCoucheProjets({ Layer, BaseLayerViewGL2D, TileInfo }, suivi)` renvoie `{ couche, definirProjets(liste: {id, scene}[]) }`.
    - Le premier élément de la liste est dessiné au-dessus.
    - La couche a un `tileInfo` en 2154, construit depuis `TUILAGE_L93`.
  - `tileInfoL93(TileInfo) -> TileInfo` dans `app/outils.js` :
    - lods `{ level: k, resolution: r, scale: echelleDeResolution(r) }` ;
    - origine `{x: 0, y: 8000000}` en 2154 ;
    - taille 512.
  - `fusionnerScenes(liste) -> scene` : concatène les calques et les primitives dans l'ordre de dessin, le dernier projet de la liste en premier. Les indices de calque sont décalés.

- [ ] **Step 1: Write the failing tests**
  - `fusionner_scenes_ordre_et_calques` :
    - deux scènes de 1 et 2 primitives ;
    - les primitives du second projet de la liste viennent avant celles du premier ;
    - les indices de calque pointent vers les bons noms.
  - `tile_info_l93` : avec un faux `TileInfo` (classe qui garde ses options), 21 lods, `lods[0].resolution === 1024`, origine (0, 8000000), wkid 2154.
  - Les tests existants d'`indexerPrimitives` et d'`entrelacerScene` passent sur `app/outils.js`.
- [ ] **Step 2: Run the tests and see them fail**
  - Run: `node --test 'app/test/outils.test.mjs'`
  - Expected: FAIL.
- [ ] **Step 3: Implement.**
  - `couche-projets.js` reprend `couche-scene.js` à l'identique, sauf :
    - le `tileInfo` vient de `tileInfoL93` ;
    - `definirProjets` fusionne puis indexe.
  - Remplacer `TAILLE_TUILE` importé de `couche-lignes.js` par `TUILAGE_L93.taille`.
  - Ne pas toucher `essais/carte/` dans cette tâche.
- [ ] **Step 4: Run the tests and see them pass**
  - Run: `node --test 'app/test/*.test.mjs'`
  - Expected: PASS.
- [ ] **Step 5: Commit** : `feat(app): couche WebGL des projets en Lambert 93`.

### Task 6: Bouton d'import élastique

**Files:**
- Create: `app/bouton-import.js`
- Create: `app/bouton-import.css`
- Create: `app/test/bouton-import.html`, page d'essai locale non publiée, pour la vérification

**Interfaces :**
- Produces : `boutonImport(wrap) -> { traverser() }`.
  - Il émet `fichiers` (`detail: File[]`) sur `wrap`, comme dans le skill.
  - Il émet aussi `survol-fichier` sur `wrap` au premier `dragenter` de fichiers dans la page. La tâche 8 s'en sert pour déplier le panneau.
- Consumes : skill `cahier-des-charges-design` §2.7 (CSS des boutons) et §2.9 (code de référence).

- [ ] **Step 1: Copy the skill's reference code.** Reprendre le HTML, le CSS et le JS du §2.9, et le CSS du bouton du §2.7, à l'identique. Seuls les réglages prévus par le skill peuvent changer. Trois ajouts :
  - **Dépôt neutralisé hors du bouton.** `dragover` et `drop` au niveau du document appellent `preventDefault` dès que `types` contient `Files`, pour que le navigateur n'ouvre ni ne télécharge le fichier.
  - **Dépôt sans fichier sur le bouton.** Un `drop` sur le bouton dont `dataTransfer.files` est vide émet `fichiers` avec un tableau vide ; la tâche 4 affiche alors le message.
  - **Événement `survol-fichier`.**
- [ ] **Step 2: Verify in headless Chrome** (Playwright on `/usr/bin/google-chrome`, local http server, `app/test/bouton-import.html`). Measure every criterion of §2.8 and §2.9, with the mouse and with touch emulation. Record the measured values in the report, including:
  - hauteur 36 / 44 px ;
  - marge texte 15,86 px ;
  - zone de clic ≥ 44 px ;
  - `getBBox` de la membrane au repos égale au bouton ;
  - `fichiers` émis au dépôt et à la sélection ;
  - mouvement réduit.

  Simuler le dépôt par `Input.dispatchDragEvent` (CDP) avec un vrai fichier temporaire. La page de test n'est pas publiée : la tâche 9 l'exclut du site.
- [ ] **Step 3: Commit** : `feat(app): bouton d'import élastique (cahier des charges §2.9)`.

### Task 7: Carte en Lambert 93 et fonds

**Files:**
- Create: `app/fonds.js`
- Create: `app/carte.js`, qui reprend de `essais/carte/carte.js` le chargement du SDK, le contour, le voile, la contrainte, `cadrer` et l'épaisseur du contour (`renduContour`)
- Test: `app/test/fonds.test.mjs`

**Interfaces :**
- Consumes : `contourL93` (tâche 1), `tileInfoL93`, `echelleMini`, `anneauxContrainte`, `anneauxVoile` (tâche 5).
- Produces :
  - `FONDS = [{ id: "aerien", nom: "Aérien", ... }, { id: "plan", nom: "Plan", ... }]` dans `app/fonds.js`, et `fondMemorise(stockage) -> "aerien" | "plan"` : `"aerien"` par défaut ou si la valeur est inconnue.
  - `creerCarte({ conteneur, onMessage }) -> Promise<{ vue, carte, cadrer(emprise), ajouterCouche(couche), choisirFond(id) }>` :
    - charge le SDK sans clé ;
    - crée la `MapView` en 2154 avec contour, voile et contrainte ;
    - ordre des couches, de bas en haut : fond, projets, voile, contour.

- [ ] **Step 1: Write the failing tests** `fonds_memorise` :
  - stockage vide → `"aerien"` ;
  - `"plan"` → `"plan"` ;
  - `"esri"` → `"aerien"` ;
  - un stockage qui lève (Safari privé) → `"aerien"`.
- [ ] **Step 2: Run the tests and see them fail, then implement `app/fonds.js` and see them pass**
  - Run: `node --test 'app/test/fonds.test.mjs'`.
- [ ] **Step 3: Implement `app/carte.js`.**
  - Fond Aérien : `WMTSLayer` IGN. Fond Plan : `MapImageLayer` de la Métropole.
  - Changer de fond garde le centre et l'échelle.
  - Une erreur de chargement d'un fond (`layerview-create-error` ou `load` rejeté) affiche « Fond <nom> injoignable : choisissez l'autre fond. » et laisse la carte utilisable.
  - Sans contour : centre sur Nice en L93 (1043452.727, 6298612.153), échelle 1/250 000, message « Contour absent ».
- [ ] **Step 4: Verify headless.**
  - Avec le SDK ArcGIS depuis npm (`@arcgis/core`, version 5.x du CDN), servi localement à la place du CDN comme en phase 1a. Le paquet n'est pas versionné.
  - Avec un GeoJSON de contour synthétique (un carré autour de Nice en WGS84).
  - À vérifier :
    - la vue a le wkid 2154 ;
    - les couches sont dans l'ordre fond, projets, voile, contour ;
    - le fond refusé (réseau coupé dans le bac à sable) produit le message et la carte reste navigable ;
    - aucune erreur non gérée dans la console.
  - Le rendu des tuiles IGN et Métropole ne peut pas être vu ici : c'est un point de la liste de contrôle de l'utilisateur (tâche 9).
- [ ] **Step 5: Commit** : `feat(app): carte en Lambert 93 avec fonds IGN et Métropole`.

### Task 8: Panneau, liste des projets et page racine

**Files:**
- Create: `app/panneau.js`
- Create: `app/app.js`, point d'entrée
- Create: `app/app.css`
- Create: `app/polices/`, avec les woff2 Inter 400 et 600 (latin et latin-ext, depuis le paquet npm `@fontsource/inter`) et `OFL.txt`
- Modify: `index.html` (racine), qui devient l'application
- Test: `app/test/panneau.test.mjs`

**Interfaces :**
- Consumes : tâches 1 à 7 ; `lireScene` (`essais/commun/scene.js`) ; `creerImporteur` avec `repere: "l93"` ; `empriseACadrer` (`essais/commun/rendu-scene.js:234`).
- Produces :
  - `ligneProjet(fiche, maintenant: Date) -> { nom, detail }`, fonction pure. `detail` = « <date> · <système> », date au format court français (`Intl.DateTimeFormat("fr", { dateStyle: "medium" })`).
  - `creerBandeau(conteneur)` renvoie `{ montrer(texte, annuler: () => void) }`, 6 000 ms. Un nouveau bandeau remplace le précédent, et l'action du précédent est alors perdue.

- [ ] **Step 1: Write the failing tests**
  - `ligne_projet` :
    - une fiche `{ nom: "Plan masse", date: "2026-12-02T10:00:00Z", systeme: "Lambert 93" }` donne `nom` = « Plan masse » ;
    - `detail` contient « 2 déc. 2026 » et « Lambert 93 ».
  - `bandeau_expire` (horloge factice) : après 6 000 ms le bandeau est masqué, et Annuler n'agit plus.
  - `bandeau_annuler` : un clic sur Annuler appelle la fonction une seule fois et masque le bandeau.
- [ ] **Step 2: Run the tests and see them fail, then implement `app/panneau.js` and see them pass**
  - Run: `node --test 'app/test/panneau.test.mjs'`.
- [ ] **Step 3: Write `index.html` and `app/app.css`.**
  - Contenu et ordre du panneau selon la conception (section Panneau) :
    - barre de titre « Projets sur carte » avec chevron `aria-expanded` ;
    - sélecteur segmenté Aérien | Plan, `role="radiogroup"` ;
    - bouton d'import (tâche 6) ;
    - zone de message `aria-live="polite"` ;
    - liste `<ul>` ;
    - choix du dessin maître ;
    - bandeau.
  - Dimensions : panneau de 22 rem au plus ; en dessous de 600 px, pleine largeur en haut, et replié il ne garde que la barre de titre.
  - Supprimer : bouton icône seule, variante discrète, `aria-label="Supprimer <nom>"`.
  - Chaque ligne est un `<button>` qui cadre la carte.
- [ ] **Step 4: Write `app/app.js`.**
  - Au démarrage : `creerCarte`, ouverture du stock, puis lecture et dessin des projets stockés.
    - Une fiche illisible est sautée, avec le message « <nom> : projet illisible, supprimez-le et réimportez le ZIP ».
    - Un stock indisponible donne le message « Projets non conservés sur cet appareil (stockage indisponible) », et la carte marche sans persistance.
  - `fichiers` → file d'import. `survol-fichier` → déplier le panneau.
  - Fin d'un import réussi :
    - la fiche est construite depuis la scène et le rapport (`maitre`, `systeme`, `facteur`, `emprise`) et les octets SCN1 reçus du worker ;
    - `stock.ajouter` ;
    - si une fiche est remplacée, bandeau « remplacé » avec Annuler, qui restaure l'ancienne et retire la nouvelle ;
    - la couche est redessinée et la carte cadrée sur le projet.
  - Supprimer : `stock.supprimer`, redessin, bandeau « supprimé » avec Annuler, qui fait `restaurer` puis redessine.
  - `navigator.storage.persist()` est appelé au premier import réussi.
- [ ] **Step 5: Verify headless** (même montage que la tâche 7, worker wasm simulé comme en phase 1a, ou réel si `essais/banc/pkg` est présent).
  - Deux imports, rechargement de la page, les deux projets sont listés et dessinés.
  - Supprimer puis Annuler.
  - Réimport du même maître, puis Annuler.
  - Dépôt vide (message exact).
  - Mesurer les critères §2.8 sur le sélecteur, les lignes et Supprimer, à la souris et en tactile.
  - Aucune erreur dans la console.
- [ ] **Step 6: Commit** : `feat(app): panneau, liste des projets et page d'accueil sur la carte`.

### Task 9: Publication et ménage

**Files:**
- Modify: `.github/workflows/pages.yml`
- Modify: `.github/workflows/tests.yml`
- Modify: `README.md`
- Modify: `essais/carte/index.html`, qui devient une redirection vers `../../`
- Delete: `essais/carte/carte.js`, `essais/carte/couche-scene.js`, `essais/carte/couche-lignes.js`, `essais/carte/outils.js`, `essais/carte/test/`, `essais/carte/config.js` s'il existe localement (il n'est pas versionné)
- Delete: les fonctions devenues orphelines, avec leurs tests seulement (`lireLignes`, `genererSegments`, `versMercator`, `contourMercator`, `indexerSegments`), si plus aucun fichier ne les importe

**Interfaces :** none produced.

- [ ] **Step 1: Update pages.yml.**
  - Assembly: copy `index.html`, `banniere.svg`, `app/` (without `app/test/`), `essais/` as today, and `data/` from task 2.
  - Remove the step that writes `config.js` and every read of `secrets.CLE_ESRI`.
  - Keep the `tests` and `tag` jobs and the permissions unchanged.
  - Root page: the site's `index.html` is the application.
- [ ] **Step 2: Update tests.yml.** Add `'app/test/*.test.mjs'` and remove `'essais/carte/test/*.test.mjs'` from the Node command.
- [ ] **Step 3: Delete the orphan files** and run `grep -rn "essais/carte\|lireLignes\|contourMercator" --include=*.js --include=*.mjs --include=*.html --include=*.yml .` (outside `target/`, `node_modules/` and `.superpowers/`). Expected: no result except the redirect.
- [ ] **Step 4: Update README.md.** Short sections, no corpus file named:
  - l'appli s'ouvre sur la carte en Lambert 93 ;
  - fonds et attributions ;
  - import par bouton ou dépôt ;
  - liste conservée dans le navigateur ;
  - limite Safari (données effacées après 7 jours sans visite si le site n'est pas sur l'écran d'accueil) ;
  - plus de clé Esri : le secret `CLE_ESRI` peut être supprimé des réglages du dépôt.
- [ ] **Step 5: Run all the tests**
  - `cargo test --workspace`
  - `node --test 'app/test/*.test.mjs' 'essais/commun/test/*.test.mjs' 'essais/banc/test/*.test.mjs' 'essais/sources/test/*.test.mjs'`, plus `essais/libredwg` if its `node_modules` is present
  - `python3 -m pytest tools/tests`
  - Validate the YAML with `python3 -c "import yaml,sys; [yaml.safe_load(open(f)) for f in sys.argv[1:]]" .github/workflows/*.yml`
  - Simulate the assembly in `/tmp`.
- [ ] **Step 6: Write the user's checklist in the report** (PC Chrome or Edge, iPad Safari):
  1. Ouverture sur l'aérien, cadrée sur la Métropole, contour et voile visibles.
  2. Au zoom le plus fort, voies à leur largeur réelle et plan du projet calé sur les bordures.
  3. Aérien puis Plan puis Aérien, sans perte d'emprise.
  4. Import par le bouton.
  5. Dépôt sur le bouton depuis l'Explorateur et depuis l'app Fichiers (Split View).
  6. Panneau replié qui se déplie quand un fichier entre.
  7. Deux projets, rechargement, toujours là.
  8. Supprimer puis Annuler.
  9. Réimport du même projet puis Annuler.
  10. iPhone : panneau en haut, repli.
- [ ] **Step 7: Commit** : `chore: publication de l'appli sur la carte, retrait du banc de la carte et de la clé Esri`.
