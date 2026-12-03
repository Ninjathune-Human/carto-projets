# Calques PLUm et cadastre, lecture d'un point : plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** deux calques, PLUm et Cadastre, à allumer dans le panneau, et la lecture d'un point touché (zone, prescriptions, parcelle) dans une fiche en bas du panneau.

**Architecture :**
- Chaque calque est un `MapImageLayer` sur un service ArcGIS de la Métropole, inséré sous la couche des projets.
- Au toucher, `identify` (PLUm) et `query` (parcelle) sont envoyés en `fetch` ; leurs réponses deviennent un modèle de fiche, rendu dans le panneau.
- Trois modules purs, testés en Node : `app/calques.js`, `app/lecture.js`, `app/fiche.js`. `app/carte.js` et `app/app.js` les relient au SDK et au panneau.

**Tech Stack :** JS natif en modules, SDK ArcGIS 5.2 par CDN, `fetch`, tests Node (`node --test`, Node 22).

**Spec :** `docs/superpowers/specs/2026-12-03-plum-cadastre-design.md` (approuvée le 3 décembre 2026), qui prolonge `docs/superpowers/specs/2026-12-02-carte-lambert93-interface-design.md`. Skill design : `/root/.claude/skills/synced/f0afbdee-f49a-4109-b5d8-8eea58b517f0_4a3f49b6-da2b-4396-bc50-821972b940d2/cahier-des-charges-design/SKILL.md`.

## Global Constraints

- **Services** (Lambert 93, wkid 102110 / 2154) :
  - PLUm : `https://cartes.nicecotedazur.org/heberge2/rest/services/PLU/PLUm/MapServer` ;
  - Cadastre : `https://cartes.nicecotedazur.org/heberge2/rest/services/Cadastre/Cadastre/MapServer`.
- **Calques.**

  | id | Nom | Service | Sous-couches masquées | Opacité | Crédit |
  | --- | --- | --- | --- | --- | --- |
  | `plum` | PLUm | PLUm | 84 (groupe « FOND DE PLAN », 85 à 93) | 0.8 | « Métropole Nice Côte d'Azur » |
  | `cadastre` | Cadastre | Cadastre | aucune | 1 | `copyrightText` du service (laissé au SDK) |

  - Ordre des boutons dans le panneau : PLUm, Cadastre.
  - Ordre sur la carte, de bas en haut : fond, Cadastre, PLUm, projets, repère, voile, contour. Un calque allumé après un import reste sous les projets.
  - Mémoire : `localStorage`, clé `carto-projets.calques`, valeur JSON, liste des identifiants allumés. Absente ou illisible : aucun calque. Un calque est mémorisé allumé seulement une fois affiché ; éteint par l'utilisateur, il est mémorisé éteint aussitôt ; un échec de chargement ne change pas la mémoire.
  - Délai de chargement : 15 000 ms (`DELAI_FOND_MS` et `sousDelai` de `app/fonds.js`). Au-delà, ou en cas d'erreur, le calque est retiré, son bouton revient à éteint, et le message de clé `calque-<id>` s'affiche. Le prochain allumage réessaie.
- **Lecture d'un point.**
  - PLUm, `identify` : `geometry=<x>,<y>`, `geometryType=esriGeometryPoint`, `sr=2154`, `layers=all:0,1,…,83,95,96`, `tolerance=3`, `mapExtent` = carré centré sur le point de côté 400 × 1000 × 0.0254 / 96 m (soit ± 52,916666… m), `imageDisplay=400,400,96`, `returnGeometry=false`, `f=json`. La couche 25 est le zonage ; les autres sont des prescriptions.
  - Cadastre, `query` sur `<service>/8/query` : `geometry=<x>,<y>`, `geometryType=esriGeometryPoint`, `inSR=2154`, `spatialRel=esriSpatialRelIntersects`, `outFields=SECT_CAD,PARCELLE,SURFACE,IDENT`, `returnGeometry=false`, `f=json`.
  - Seulement pour les calques allumés ; délai 15 000 ms par service ; un nouveau toucher abandonne les requêtes en cours et seul le dernier résultat s'affiche.
  - Une réponse HTTP non OK, un JSON illisible ou un JSON avec un champ `error` (ArcGIS répond en HTTP 200) vaut échec du service.
  - `identify` rend les valeurs nulles sous la forme de la chaîne `"Null"` : elle vaut chaîne vide. Les chaînes sont débarrassées de leurs espaces de début et de fin (`SECT_CAD` vaut « `   LA` »).
- **Textes d'interface exacts.**

  | Élément | Texte |
  | --- | --- |
  | Groupe des boutons de calque (`aria-label`) | « Calques » |
  | Boutons | « PLUm », « Cadastre » |
  | Calque injoignable (zone de message, alerte) | « Calque <nom> injoignable. » |
  | Titre de la fiche | « Au point touché » |
  | Bouton de fermeture (icône seule, `aria-label` et `title`) | « Fermer la fiche » |
  | Pendant la lecture | « Lecture… » |
  | Rubriques | « Zone », « Prescriptions », « Parcelle » |
  | Lien du document de zone | « Règlement » |
  | Vides | « Aucune zone », « Aucune prescription », « Aucune parcelle » |
  | Échec d'un service dans la fiche | « PLUm injoignable », « Cadastre injoignable » |
  | Parcelle | « section <section> n° <numéro> » et « <contenance> m² » (`Intl.NumberFormat("fr")`) |

- **Design.**
  - Skill `cahier-des-charges-design` (chapitre 2) ; pour le reste, `apple-hig-design`.
  - Boutons de calque : `<button type="button" class="btn" aria-pressed>`, même hauteur (`--h`) et même contour que le sélecteur de fond ; allumé : fond `--accent`, texte `--on-accent`. Les deux se partagent la largeur, écart 8 px.
  - Variables existantes de `app/app.css` : `--fond`, `--encre`, `--gris`, `--filet`, `--alerte`, et `--accent: var(--encre)`, `--on-accent: var(--fond)`, `--text: var(--encre)`, `--line: var(--gris)`, `--focus: var(--encre)`.
  - Survol seulement sous `@media (hover: hover)` ; `prefers-reduced-motion` respecté ; chiffres tabulaires dans la fiche.
  - Repère : point plein `--encre`, liseré `--fond`, diamètre 12 px environ.
- **Panneau**, de haut en bas : titre, sélecteur de fond, boutons de calque, bouton d'import, messages, liste des projets, choix du dessin maître, fiche, bandeau. La liste et la fiche se partagent la hauteur restante et défilent chacune. Aucune commande ne bouge quand la fiche apparaît ou disparaît.
- **Interface.** En français, ni tiret cadratin ni emoji.
- **Tests.** `node --test 'app/test/*.test.mjs' 'essais/banc/test/*.test.mjs' 'essais/sources/test/*.test.mjs' 'essais/commun/test/*.test.mjs' 'essais/libredwg/test/*.test.mjs'` ; `cargo test --workspace` ; `python3 -m pytest tools/tests`.
- **Réseau.** Les services de la Métropole sont injoignables depuis l'environnement de travail : toutes les réponses de test sont écrites à la main au format JSON documenté d'ArcGIS REST, avec les champs ci-dessus.
- **Confidentialité.** Le corpus client (`corpus/`) n'est jamais versionné ni cité.
- **Commits.** Sur la branche `plum-cadastre`. Messages en français, terminés par :
  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01AAmNf5tN2efFuHSicXAihy
  ```
- **Publication.** Pas de push ni de fusion sans l'accord de l'utilisateur. Workflows inchangés.

## Review Focus

1. **Service injoignable ou accès refusé au navigateur (CORS de `heberge2`).** Attendu : le calque s'éteint avec « Calque <nom> injoignable. », la partie de la fiche dit « <nom> injoignable », le reste de la carte et l'autre calque marchent. Tâches 2, 4 et 5.
2. **Réponse ArcGIS en erreur avec HTTP 200, ou JSON illisible.** Attendu : échec du service, jamais « Aucune zone » ni « Aucune parcelle ». Tâche 2.
3. **Touchers rapprochés** (double toucher, toucher pendant une lecture, calque éteint pendant une lecture). Attendu : seul le dernier toucher remplit la fiche ; une partie d'un calque éteint n'apparaît pas. Tâches 2 et 5.
4. **Calque allumé après l'import d'un projet.** Attendu : le projet reste au-dessus ; le cadastre reste sous le PLUm. Tâches 1 et 4.
5. **Champs vides ou bruts** : `"Null"`, espaces autour de `SECT_CAD` ou `LIBELLE`, `URLFIC` vide ou non http(s), `SURFACE` nulle, zone en double sur une limite. Attendu : rien de « Null » à l'écran, pas de lien mort, pas de doublon. Tâches 2 et 3.

---

### Task 1: Calques, ordre et mémoire

**Files:**
- Create: `app/calques.js`
- Test: `app/test/calques.test.mjs`

**Interfaces:**
- Produces:
  - `CALQUES` : `[{ id, nom, url, masquer: number[], opacite, attribution: string | null }]`, ordre du panneau (`plum`, `cadastre`), valeurs des Global Constraints ;
  - `ORDRE_CARTE = ["cadastre", "plum"]` (de bas en haut) ;
  - `indexCalque(id, affiches: string[]) -> number` : nombre de calques de `affiches` placés sous `id` dans `ORDRE_CARTE` (index d'insertion parmi les calques, posés tout en bas des couches de la carte) ;
  - `CLE_CALQUES = "carto-projets.calques"` ;
  - `calquesMemorises(stockage) -> string[]` : identifiants connus, sans doublon, dans l'ordre de `CALQUES` ; `[]` si absent, illisible ou si `getItem` lève ;
  - `memoriserCalques(stockage, ids: string[]) -> void` : sans effet si le stockage est absent ou lève ;
  - `texteCalqueInjoignable(nom) -> string`.

- [ ] **Step 1: Write the failing tests** `app/test/calques.test.mjs`
  - `calques_descriptions` : ids `["plum", "cadastre"]` ; `plum.masquer` vaut `[84]`, `plum.opacite` 0.8, `cadastre.opacite` 1, `cadastre.attribution` null ; urls exactes.
  - `index_calque` : `indexCalque("plum", [])` 0 ; `indexCalque("plum", ["cadastre"])` 1 ; `indexCalque("cadastre", ["plum"])` 0.
  - `memoire_calques` : stockage factice `{ getItem, setItem }` ; aller-retour `["cadastre", "plum"]` rend `["plum", "cadastre"]` ; `"{"` (JSON illisible), `'"plum"'` (pas une liste), `'["inconnu","plum","plum"]'` rendent `[]`, `[]`, `["plum"]` ; stockage `undefined` ou `getItem` qui lève rendent `[]` ; `memoriserCalques` avec `setItem` qui lève ne lève pas.
  - `texte_injoignable` : `texteCalqueInjoignable("PLUm")` vaut « Calque PLUm injoignable. ».
- [ ] **Step 2: Run the tests and see them fail** : `node --test 'app/test/calques.test.mjs'`, attendu FAIL (`ERR_MODULE_NOT_FOUND`).
- [ ] **Step 3: Implement `app/calques.js`**, module pur, même style que `app/fonds.js`.
- [ ] **Step 4: Run the tests and see them pass** : même commande, PASS.
- [ ] **Step 5: Commit** : `feat(app): description et mémoire des calques PLUm et cadastre`.

### Task 2: Lecture d'un point

**Files:**
- Create: `app/lecture.js`
- Test: `app/test/lecture.test.mjs`

**Interfaces:**
- Consumes: `CALQUES` (Task 1) ; `sousDelai`, `DELAI_FOND_MS` de `app/fonds.js`.
- Produces:
  - `COUCHES_PLUM_LUES` : `0` à `83`, puis `95`, `96` ;
  - `requeteIdentifyPlum(url, [x, y]) -> string` et `requeteParcelle(url, [x, y]) -> string` : adresses complètes, paramètres des Global Constraints ;
  - `lirePlum(json) -> { zones: [{ code, libelle, url }], prescriptions: string[] }` : zones de la couche 25, dédoublonnées sur `code` + `libelle`, `url` = `URLFIC` s'il commence par `http://` ou `https://` (sinon `null`) ; prescriptions = `layerName` des autres résultats, sans doublon, triées par `layerId` croissant ; lève si `json.error` existe ou si `results` n'est pas une liste ;
  - `lireParcelle(json) -> { section, numero, contenance } | null` : première entité de `features`, `contenance` = `SURFACE` (nombre ou `null`) ; lève si `json.error` existe ou si `features` n'est pas une liste ;
  - `lirePoint({ point: [x, y], calques: string[], fetch, signal?, delai = DELAI_FOND_MS }) -> Promise<Resultat>`, jamais rejetée, avec `Resultat = { plum?: { zones, prescriptions } | { erreur: true }, cadastre?: { parcelle } | { erreur: true } }` : une clé par calque de `calques` seulement ; requêtes en parallèle ; échec (HTTP non OK, JSON illisible, `error`, délai, réseau) = `{ erreur: true }` ; `signal` interrompu interrompt aussi le signal passé à `fetch`.

- [ ] **Step 1: Write the failing tests** `app/test/lecture.test.mjs`, réponses écrites à la main :
  - `requete_identify` : `new URL(requeteIdentifyPlum(URL_PLUM, [1043452, 6298612]))`, chemin finissant par `/identify`, et `searchParams` : `layers` = `"all:0,1,…,83,95,96"` (construit en test), `tolerance` `"3"`, `sr` `"2154"`, `imageDisplay` `"400,400,96"`, `returnGeometry` `"false"`, `f` `"json"` ; `mapExtent` découpé en nombres : `x ∓ 52.916666…` et `y ∓ 52.916666…` à 1e-6 près.
  - `requete_parcelle` : chemin finissant par `/8/query`, `outFields` `"SECT_CAD,PARCELLE,SURFACE,IDENT"`, `inSR` `"2154"`, `returnGeometry` `"false"`.
  - `lire_plum` : résultats `{ layerId: 25, layerName: "Zonage réglementaire", attributes: { LIBELLE: "UBa ", LIBELONG: "Zone urbaine", URLFIC: "https://exemple.fr/UBa.pdf" } }`, la même zone en double, `{ layerId: 74, layerName: "Espaces Boisés Classés" }`, `{ layerId: 19, layerName: "Marge de recul en bordure de voie" }` deux fois → une zone `{ code: "UBa", libelle: "Zone urbaine", url: "https://exemple.fr/UBa.pdf" }`, prescriptions `["Marge de recul en bordure de voie", "Espaces Boisés Classés"]`.
  - `lire_plum_null` : `LIBELONG: "Null"`, `URLFIC: "Null"` puis `URLFIC: "fichier.pdf"` → `libelle` `""`, `url` `null`.
  - `lire_plum_erreur` : `{ error: { code: 400, message: "x" } }` lève ; `{}` lève.
  - `lire_parcelle` : `{ features: [{ attributes: { SECT_CAD: "   LA", PARCELLE: 51, SURFACE: 745, IDENT: "   LA0051" } }] }` → `{ section: "LA", numero: 51, contenance: 745 }` ; `{ features: [] }` → `null` ; `{ error: {…} }` lève.
  - `lire_point` : `fetch` factice qui répond selon l'adresse ; calques `["plum", "cadastre"]` → les deux parties ; calques `["cadastre"]` → pas de clé `plum` et aucune requête vers le PLUm ; PLUm en `{ error }` → `plum` vaut `{ erreur: true }` et `cadastre` est rempli ; `fetch` qui rejette, réponse `ok: false`, `json()` qui lève → `{ erreur: true }`.
  - `lire_point_delai` : `fetch` qui ne répond jamais, `delai: 20` → `{ erreur: true }` et le signal reçu par `fetch` est interrompu.
  - `lire_point_abandon` : `AbortController` externe interrompu pendant la lecture → le signal reçu par `fetch` est interrompu, et la promesse se résout quand même.
- [ ] **Step 2: Run the tests and see them fail** : `node --test 'app/test/lecture.test.mjs'`, FAIL.
- [ ] **Step 3: Implement `app/lecture.js`**, module pur sans ArcGIS ; `fetch` toujours injecté.
- [ ] **Step 4: Run the tests and see them pass** : PASS.
- [ ] **Step 5: Commit** : `feat(app): lecture du PLUm et de la parcelle en un point`.

### Task 3: Fiche du point touché

**Files:**
- Create: `app/fiche.js`
- Test: `app/test/fiche.test.mjs`

**Interfaces:**
- Consumes: `Resultat` (Task 2).
- Produces:
  - `texteParcelle({ section, numero, contenance }) -> { reference, contenance }` : `reference` « section LA n° 51 », `contenance` « 745 m² » avec `Intl.NumberFormat("fr")` (« 1 234 m² » avec l'espace fine insécable U+202F), `null` si la contenance n'est pas un nombre ;
  - `creerFiche(conteneur, { fermer }) -> { lecture(), afficher(resultat), vider() }` ; éléments créés par `conteneur.ownerDocument`, comme `app/panneau.js` :
    - `lecture()` : montre la fiche avec son titre, le bouton de fermeture et « Lecture… » ;
    - `afficher(resultat)` : titre, bouton, puis une rubrique par clé présente, dans l'ordre Zone, Prescriptions (clé `plum`), Parcelle (clé `cadastre`) ; textes et vides des Global Constraints ; `{ erreur: true }` donne « PLUm injoignable » ou « Cadastre injoignable » à la place de la ou des rubriques ; lien « Règlement » (`<a href target="_blank" rel="noopener">`) seulement si `url` ;
    - `vider()` : masque la fiche (`hidden`) et retire son contenu ;
    - le bouton « Fermer la fiche » appelle `fermer()`.

- [ ] **Step 1: Write the failing tests** `app/test/fiche.test.mjs`, DOM factice repris de `app/test/panneau.test.mjs` (complété de `href`, `target`, `rel` si besoin) :
  - `texte_parcelle` : `{ section: "LA", numero: 51, contenance: 745 }`, `contenance: 1234` (« 1 234 m² »), `contenance: null`.
  - `fiche_lecture` : visible, contient « Au point touché » et « Lecture… ».
  - `fiche_complete` : les trois rubriques, le lien « Règlement » avec la bonne adresse, aucune chaîne « Null ».
  - `fiche_vides` : `{ plum: { zones: [], prescriptions: [] }, cadastre: { parcelle: null } }` → « Aucune zone », « Aucune prescription », « Aucune parcelle ».
  - `fiche_partielle` : `{ cadastre: … }` seul → ni « Zone » ni « Prescriptions ».
  - `fiche_erreur` : `{ plum: { erreur: true }, cadastre: … }` → « PLUm injoignable » et la parcelle.
  - `fiche_fermer` : le bouton a l'`aria-label` « Fermer la fiche » et son clic appelle `fermer` une fois ; `vider()` masque la fiche.
- [ ] **Step 2: Run the tests and see them fail** : `node --test 'app/test/fiche.test.mjs'`, FAIL.
- [ ] **Step 3: Implement `app/fiche.js`.** Bouton de fermeture : `<button type="button" class="btn" data-variant="discret">` avec une croix en `svg` 20 × 20, trait 1,6, comme les icônes de `index.html`.
- [ ] **Step 4: Run the tests and see them pass** : PASS.
- [ ] **Step 5: Commit** : `feat(app): fiche du point touché`.

### Task 4: Calques et repère sur la carte

**Files:**
- Modify: `app/carte.js`

**Interfaces:**
- Consumes: `CALQUES`, `indexCalque` (Task 1) ; `sousDelai`, `DELAI_FOND_MS`.
- Produces, dans l'objet rendu par `creerCarte` :
  - `afficherCalque(id, allume) -> Promise<boolean>`, jamais rejetée :
    - `allume` vrai : crée le `MapImageLayer` (url, `opacity`, `copyright` si `attribution`), le charge sous `sousDelai(signal => couche.load({ signal }), DELAI_FOND_MS)`, masque les sous-couches de `masquer` (`couche.findSublayerById(id).visible = false`), l'ajoute à l'index `indexCalque(id, affichés)` de `carte.layers`, efface le message `calque-<id>` et rend `true` ;
    - échec (délai, erreur, `layerview-create-error` de cette couche) : retire la couche, l'oublie, `onMessage("calque-<id>", texteCalqueInjoignable(nom), true)`, rend `false` ;
    - `allume` faux : retire la couche de la carte, efface `calque-<id>`, rend `true` ;
    - bascules rapprochées : seule la dernière demande pour un calque compte (jeton par calque, comme `choisirFond`) ;
  - `poserRepere([x, y] | null)` : un seul repère, dans une `GraphicsLayer` placée juste sous le voile (au-dessus des projets), avec ou sans contour ; `null` le retire.
- La couche des projets reste ajoutée par `ajouterCouche` ; les calques sont toujours sous elle, quel que soit l'ordre des ajouts.
- Mettre à jour le commentaire d'en-tête (ordre des couches) et la JSDoc de `creerCarte` (clés de message `calque-plum`, `calque-cadastre`).

- [ ] **Step 1: Implement** les ajouts dans `app/carte.js`. `carte.js` n'a pas de test Node (SDK par CDN) : la logique testable est dans Task 1.
- [ ] **Step 2: Verify**
  - `node --check app/carte.js` : aucune erreur.
  - Suite Node complète (Global Constraints) : PASS.
  - Relire le diff contre l'ordre des couches des Global Constraints : fond, Cadastre, PLUm, projets, repère, voile, contour.
- [ ] **Step 3: Commit** : `feat(app): calques PLUm et cadastre et repère sur la carte`.

### Task 5: Panneau, toucher et documentation

**Files:**
- Modify: `index.html`, `app/app.js`, `app/app.css`, `README.md` (section « L'application »)

**Interfaces:**
- Consumes: Tasks 1 à 4 ; `vue` de `creerCarte`.

- [ ] **Step 1: `index.html`.** Après `#fonds` : `<div id="calques" class="calques" role="group" aria-label="Calques"></div>`. Après `#maitres`, avant `#bandeau` : `<section id="fiche" class="fiche" aria-live="polite" hidden></section>`.
- [ ] **Step 2: `app/app.js`.**
  - Boutons de calque créés depuis `CALQUES` dans `#calques`, `aria-pressed` initial = `calquesMemorises(stockageLocal())`.
  - Toucher un bouton : bascule `aria-pressed` tout de suite ; éteint → `memoriserCalques` sans lui ; allumé → `carte.afficherCalque(id, true)`, puis mémorisé s'il rend `true`, bouton remis à éteint s'il rend `false` (mémoire inchangée). Bouton touché avant que la carte soit prête : appliqué une fois la carte prête, comme le fond.
  - À la carte prête : `afficherCalque(id, true)` pour chaque calque mémorisé.
  - `vue.on("click", …)` : sans calque allumé, rien. Sinon : `poserRepere`, `fiche.lecture()`, `lirePoint({ point, calques: allumés, fetch: globalThis.fetch.bind(globalThis), signal })` ; un nouveau toucher interrompt l'`AbortController` précédent et un jeton écarte tout résultat qui n'est pas le dernier ; le résultat est filtré sur les calques encore allumés avant `fiche.afficher`.
  - Éteindre un calque pendant qu'une fiche est affichée : la fiche est réaffichée sans sa partie ; plus aucun calque : `fiche.vider()` et `poserRepere(null)`. Allumer un calque pendant qu'une fiche est affichée : le dernier point est relu.
  - `fermer` de la fiche : `fiche.vider()`, `poserRepere(null)`, lecture en cours abandonnée.
  - Pas de dépliage automatique du panneau.
  - Commentaire des clés de message : ajouter `calque-plum`, `calque-cadastre`.
- [ ] **Step 3: `app/app.css`.**
  - `.calques` : deux boutons en ligne, largeur partagée, écart 8 px ; `[aria-pressed="true"]` rempli `--accent` / `--on-accent` ; contour `inset` `--line` à l'état éteint, comme `.segments`.
  - `.fiche` : texte 0.8125rem pour le détail, rubriques en `--gris`, valeurs en `--encre`, `font-variant-numeric: tabular-nums`, marges `--pad-texte` comme les messages ; `flex: 0 1 auto; min-block-size: 0; overflow-y: auto` pour partager la hauteur avec `.projets`.
  - Survol sous `@media (hover: hover)`, transitions coupées sous `prefers-reduced-motion`.
- [ ] **Step 4: `README.md`**, section « L'application » : les deux calques, leurs services et crédits (« Métropole Nice Côte d'Azur » ; cadastre « Métropole Nice Côte d'Azur, DGFIP »), la lecture d'un point.
- [ ] **Step 5: Verify**
  - `node --check app/app.js` ; suites Node, Rust et Python complètes (Global Constraints) : PASS.
  - `grep -n "—" index.html app/*.js app/*.css README.md` : aucune ligne nouvelle.
  - Liste de vérification sur appareil à rendre dans le rapport : critères de réussite 1 à 11 de la conception.
- [ ] **Step 6: Commit** : `feat(app): calques et fiche du point touché dans le panneau`.
