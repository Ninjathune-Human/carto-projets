# Cartes thématiques Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remplacer les trois boutons de calque par un menu de onze cartes thématiques (vue « Cartes » du panneau), chacune limitée à ses propres couches, avec sa rubrique numérotée dans la fiche du point touché.

**Architecture:** `app/calques.js` reste la seule description des cartes (groupe, service, sous-couches, classement, textes). `app/carte.js` remplace les sous-couches d'un service par la liste retenue après chargement (correction de la fuite). `app/lecture.js` fait un `identify` par carte lue et la passe à son classement (`app/patrimoine.js`, `app/servitudes.js`). `app/fiche.js` rend une rubrique générique par carte. `app/panneau.js` construit la liste des interrupteurs, `app/app.js` relie le tout.

**Tech Stack:** JS modules natifs sans build, ArcGIS Maps SDK JS 5.2 (CDN), tests `node --test` sans dépendance, DOM factice dans les tests.

**Spec:** `docs/superpowers/specs/2026-12-03-cartes-thematiques-design.md` (lire aussi `2026-12-03-patrimoine-design.md` et `2026-12-03-plum-cadastre-design.md`, dont les règles restent en vigueur).

## Global Constraints

- Textes en français, exactement ceux de la spec ; ni tiret cadratin ni emoji, dans le code comme dans les textes.
- Aucune dépendance nouvelle, aucun outil de build ; modules ES natifs.
- Tests : `node --test 'app/test/*.test.mjs'` ; suite complète verte à la fin de chaque tâche (`cargo test --workspace` n'est pas touché).
- Les modules `calques.js`, `patrimoine.js`, `servitudes.js`, `lecture.js`, `fiche.js`, `panneau.js` restent sans ArcGIS (testables en Node).
- Valeurs d'`identify` : chaînes, « Null » pour une valeur nulle ; tout texte passe par `texte()`.
- Élément de classement : `{ type, numero, nom, detail }`, quatre chaînes, vides si absentes.
- Design (cahier des charges, skill `cahier-des-charges-design`) : zone de clic 44 px au moins, anneau de focus `2px solid var(--focus)` décalé de 2px, survol sous `@media (hover: hover)`, `prefers-reduced-motion` respecté, couleurs par les variables existantes (`--accent`, `--on-accent`, `--gris`, `--filet`, `--text`).
- Ne jamais versionner ni lire `corpus/`.
- Commits terminés par :
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
  `Claude-Session: https://claude.ai/code/session_01AAmNf5tN2efFuHSicXAihy`

## Review Focus

1. Deux cartes sur le même service allumées ensemble (Monuments et Électricité, toutes deux sur PLU_Servitudes) : deux `identify` distincts, résultats jamais mélangés. Test : `lire_point_meme_service` (tâche 3).
2. Identifiant mémorisé disparu (`patrimoine`) ou numéro de sous-couche absent du service : ignorés sans erreur. Tests : `memoire_calques` et `ordonner_sous_couches` (tâche 3).
3. Attributs sales : « Null », espaces multiples, `IDENT` vide, `COTE_PPR` non numérique. Tests : `texte_espaces` (tâche 1), `classer_ppr` (tâche 2).
4. Une carte en échec parmi plusieurs : seule sa rubrique dit « <nom> injoignable ». Tests : `lire_point_une_carte_en_echec` (tâche 3), `fiche_carte_erreur` (tâche 4).
5. Un fichier glissé sur la page pendant que la vue Cartes est affichée : la vue Projets revient pour que le bouton d'import soit visible. Vérification manuelle (tâche 5, étape 7).

---

### Task 1: Classements Patrimoine numérotés

**Files:**
- Modify: `app/patrimoine.js`
- Test: `app/test/patrimoine.test.mjs`

**Interfaces:**
- Consumes: rien.
- Produces :
  - `texte(valeur) -> string` : trim, espaces multiples réduits à un, « Null » donne "" ;
  - `rangerElements(elements, ordre) -> Element[]` : retire les valeurs fausses, retire les doublons (même `type`, `numero`, `nom`), tri stable selon l'index du type dans `ordre` ;
  - `classerMonuments(resultats) -> Element[]` ;
  - `classerSites(resultats) -> Element[]` ;
  - `classerSpr(resultats) -> Element[]` ;
  - `CONTRAINTES`, mêmes clés et textes, sauf `abords.libelle`.
- `classerPatrimoine`, `COUCHES_SERVITUDES_LUES` et `COUCHES_SPR_LUES` restent jusqu'à la tâche 3, qui les retire.

- [ ] **Step 1: Write the failing tests** (ajouter à `app/test/patrimoine.test.mjs`, importer les nouvelles fonctions)

```js
const el = (type, numero, nom, detail = "") => ({ type, numero, nom, detail });

test("texte_espaces", () => {
  assert.equal(texte("  PT2  Arrête du 18 Mars 1994 "), "PT2 Arrête du 18 Mars 1994");
  assert.equal(texte("Null"), "");
  assert.equal(texte(" Null "), "");
  assert.equal(texte(64), "");
  assert.equal(texte(undefined), "");
});

test("ranger_elements", () => {
  const r = rangerElements([el("b", "", "x"), null, el("a", "1", "y"), el("b", "", "x"), el("a", "2", "y")], ["a", "b"]);
  assert.deepEqual(r, [el("a", "1", "y"), el("a", "2", "y"), el("b", "", "x")]);
});

test("classer_monuments_numeros", () => {
  const r = classerMonuments([
    serv(21, { IDENT: "64", LIBELLE: "Musée Masséna", TYPE_: "I" }),
    serv(0, { IDENT: "64", LIBELLE_: "Musée Masséna", TYPE_: "I" }),
    serv(0, { IDENT: "3", LIBELLE_: "La Cathédrale de Nice", TYPE_: "C" }),
    serv(0, { IDENT: "Null", LIBELLE_: "Fort Y", TYPE_: "Null" }),
    serv(21, { IDENT: "103", LIBELLE: "Porte Pairolière", TYPE_: "C" }),
    serv(21, { IDENT: "7", LIBELLE: "Sans statut", TYPE_: " " }),
    serv(22, { IDENT: "1", TYPE_: "C", LIBELLE: "Colline du Château" }),
  ]);
  assert.deepEqual(r, [
    el("mh-classe", "3", "La Cathédrale de Nice"),
    el("mh-inscrit", "64", "Musée Masséna"),
    el("mh", "", "Fort Y"),
    el("abords", "64", "Musée Masséna (inscrit)"),
    el("abords", "103", "Porte Pairolière (classé)"),
    el("abords", "7", "Sans statut"),
  ]);
});

test("classer_sites_numeros", () => {
  const r = classerSites([
    serv(22, { IDENT: "3", TYPE_: "I", LIBELLE: "Ensemble formé par la Place Garibaldi", NOM: "AC2" }),
    serv(22, { IDENT: "1", TYPE_: "C", LIBELLE: "La Colline du Château", NOM: "AC2" }),
    serv(22, { IDENT: "Null", TYPE_: "Z", LIBELLE: "Null", NOM: "Vallon" }),
    serv(0, { IDENT: "64", LIBELLE_: "Musée Masséna", TYPE_: "I" }),
  ]);
  assert.deepEqual(r, [
    el("site-classe", "1", "La Colline du Château"),
    el("site-inscrit", "3", "Ensemble formé par la Place Garibaldi"),
    el("site", "", "Vallon"),
  ]);
});

test("classer_spr_elements", () => {
  const SPR = spr({ AVAP: "Null", TYPE: "SPR", LIBELLE: "Null", NOM: "Null" });
  const SECTEUR = spr({ AVAP: "AVAP", TYPE: " ", LIBELLE: "S1", NOM: "PROMENADE ANGLAIS" });
  const INCONNU = spr({ AVAP: "Null", TYPE: "ZZZ", LIBELLE: "Null", NOM: "Null" });
  assert.deepEqual(classerSpr([SPR, SECTEUR]), [el("secteur-avap", "", "secteur S1 PROMENADE ANGLAIS")]);
  assert.deepEqual(classerSpr([SPR]), [el("spr", "", "")]);
  assert.deepEqual(classerSpr([INCONNU]), [el("spr", "", "")]);
  assert.deepEqual(classerSpr([spr({ TYPE: "PSS", NOM: "P" }), spr({ TYPE: "PSMV", NOM: "V" })]),
    [el("psmv", "", "V"), el("pss", "", "P")]);
});

test("classer_elements_sans_attributs", () => {
  assert.deepEqual(classerMonuments([{ layerId: 0 }, null]), [el("mh", "", "")]);
  assert.deepEqual(classerSites(undefined), []);
  assert.deepEqual(classerSpr([{ layerId: 0 }]), [el("spr", "", "")]);
});
```

Dans `contraintes_textes`, remplacer l'attente du libellé des abords par `assert.equal(CONTRAINTES.abords.libelle, "Abords du monument historique");`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test app/test/patrimoine.test.mjs`
Expected: FAIL (fonctions non exportées, libellé des abords différent).

- [ ] **Step 3: Implement in `app/patrimoine.js`**

`texte` réduit les espaces (`.replace(/\s+/g, " ")` après le trim). `numero = texte(a.IDENT)`. Monuments : couche 0 (types mh-classe, mh-inscrit, mh selon `TYPE_`, nom `LIBELLE_`) et 21 (abords, nom `LIBELLE` suivi de « (classé) » ou « (inscrit) » selon `TYPE_`) ; toute autre couche ignorée. Sites : couche 22 seulement, nom `LIBELLE` à défaut `NOM`. SPR : règles actuelles de `depuisSpr`, numéro vide, `spr` retiré en présence d'un `secteur-avap`. Chaque classement finit par `rangerElements(elements, Object.keys(CONTRAINTES))`. `classerPatrimoine` reste en l'état.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test 'app/test/*.test.mjs'`
Expected: PASS, suite entière.

- [ ] **Step 5: Commit**

```bash
git add app/patrimoine.js app/test/patrimoine.test.mjs
git commit -m "feat(app): classements patrimoine numérotés par carte"
```

---

### Task 2: Classements et textes des servitudes

**Files:**
- Create: `app/servitudes.js`
- Test: `app/test/servitudes.test.mjs`

**Interfaces:**
- Consumes : `texte`, `rangerElements` de `app/patrimoine.js`.
- Produces : `CONTRAINTES_SERVITUDES` (`{ [type]: { libelle, contrainte } }`), `classerElectricite`, `classerGaz`, `classerAerien`, `classerForets`, `classerCaptages`, `classerPpr`, tous `(resultats) -> Element[]`.

Types, dans cet ordre (ordre d'affichage), avec leurs textes (copier à l'identique) :

| type | libelle | contrainte |
| --- | --- | --- |
| `ligne-aerienne` | Ligne électrique aérienne (I4) | Servitudes d'appui, de passage et d'élagage au profit de l'exploitant (RTE ou Enedis). Avant travaux : DT-DICT et distances de sécurité aux conducteurs. |
| `ligne-souterraine` | Ligne électrique souterraine (I4) | même texte que `ligne-aerienne` |
| `ligne` | Ligne électrique (I4) | même texte |
| `corridor-electrique` | Corridor de 50 m d'une ligne électrique (I4) | même texte |
| `pt1` | Protection radioélectrique contre les perturbations (PT1) | Interdiction de produire ou de propager des perturbations électromagnétiques gênant le centre ; en zone de garde, matériel électrique soumis à autorisation. |
| `pt2` | Protection radioélectrique contre les obstacles (PT2) | Hauteur des constructions et obstacles limitée dans la zone ; ouvrages métalliques et plans d'eau réglementés. |
| `canalisation-gaz` | Canalisation de gaz (I3) | Bande non aedificandi et non sylvandi le long de la canalisation ; consulter l'exploitant avant tout projet, DT-DICT avant travaux. |
| `zone-gaz` | Zone tampon d'une canalisation de gaz (I3) | Tout projet fait l'objet d'une demande de renseignements auprès de l'exploitant ; les zones d'effets (I1) peuvent interdire certains ERP et IGH. |
| `t5` | Servitude aéronautique de dégagement (T5) | Hauteur des constructions, plantations et obstacles limitée par le plan de servitudes aéronautiques ; avis de l'aviation civile. |
| `t4` | Servitude aéronautique de balisage (T4) | Balisage des obstacles imposé par l'aviation civile. |
| `foret` | Forêt relevant du régime forestier (A1) | Articles du code forestier fondant la servitude A1 abrogés en 2012, sauf à Mayotte ; se renseigner auprès de l'ONF. |
| `captage-rapproche` | Périmètre de protection rapprochée d'un captage (AS1) | Travaux, activités, dépôts et constructions pouvant nuire à l'eau interdits ou réglementés par l'arrêté de DUP du captage. |
| `captage-eloigne` | Périmètre de protection éloignée d'un captage (AS1) | Travaux, activités, dépôts et constructions pouvant nuire à l'eau réglementés par l'arrêté de DUP du captage. |
| `captage` | Périmètre de protection d'un captage (AS1) | Prescriptions de l'arrêté de DUP du captage. |
| `cote-ppr` | Cote de référence | Planchers à caler au-dessus de la cote de référence, interpolée entre les cotes voisines. |

- [ ] **Step 1: Write the failing tests** (`app/test/servitudes.test.mjs`)

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CONTRAINTES_SERVITUDES, classerElectricite, classerGaz, classerAerien, classerForets, classerCaptages, classerPpr,
} from "../servitudes.js";
import { CONTRAINTES } from "../patrimoine.js";

const r = (layerId, attributes) => ({ layerId, layerName: "x", attributes });
const el = (type, numero, nom, detail = "") => ({ type, numero, nom, detail });

test("contraintes_servitudes", () => {
  assert.deepEqual(Object.keys(CONTRAINTES_SERVITUDES), ["ligne-aerienne", "ligne-souterraine", "ligne",
    "corridor-electrique", "pt1", "pt2", "canalisation-gaz", "zone-gaz", "t5", "t4", "foret",
    "captage-rapproche", "captage-eloigne", "captage", "cote-ppr"]);
  for (const cle of Object.keys(CONTRAINTES_SERVITUDES)) assert.ok(!(cle in CONTRAINTES), `type partagé : ${cle}`);
  assert.deepEqual(CONTRAINTES_SERVITUDES.pt2, {
    libelle: "Protection radioélectrique contre les obstacles (PT2)",
    contrainte: "Hauteur des constructions et obstacles limitée dans la zone ; ouvrages métalliques et plans d'eau réglementés.",
  });
  assert.equal(CONTRAINTES_SERVITUDES["ligne-souterraine"].contrainte, CONTRAINTES_SERVITUDES["ligne-aerienne"].contrainte);
  assert.equal(CONTRAINTES_SERVITUDES["cote-ppr"].libelle, "Cote de référence");
  for (const { libelle, contrainte } of Object.values(CONTRAINTES_SERVITUDES)) {
    assert.ok(libelle && contrainte && !/[\u2014\u2013]/.test(libelle + contrainte));
  }
});

test("classer_electricite", () => {
  assert.deepEqual(classerElectricite([
    r(29, { BUFFERDIST: "50" }),
    r(31, { LIBELLE: "PT2  Arrête du 18 Mars 1994", ETEND_SER: "zone secondaire de dégagement ", HAUTEUR: "H= 24m" }),
    r(30, { LIBELLE: "PT1 Mont Alban arrêté du 23 Mars 1967", ETEND_SER: "Zone de garde et de protection" }),
    r(31, { LIBELLE: "PT2 Antibes décret du 08 octobre 2008", ETEND_SER: "Zone primaire  de protection R=200m", HAUTEUR: " " }),
  ]), [
    el("corridor-electrique", "", ""),
    el("pt1", "", "Mont Alban arrêté du 23 Mars 1967", "Zone de garde et de protection"),
    el("pt2", "", "Arrête du 18 Mars 1994", "zone secondaire de dégagement, H= 24m"),
    el("pt2", "", "Antibes décret du 08 octobre 2008", "Zone primaire de protection R=200m"),
  ]);
  // une ligne touchée retire le corridor
  assert.deepEqual(classerElectricite([r(29, {}), r(28, { TYPE_: "Aérienne" }), r(28, { TYPE_: "Souterraine" }), r(28, { TYPE_: "Null" })]),
    [el("ligne-aerienne", "", ""), el("ligne-souterraine", "", ""), el("ligne", "", "")]);
});

test("classer_gaz_aerien_forets", () => {
  assert.deepEqual(classerGaz([r(27, { IDENT: "zone où tout projet..." }), r(26, { LIBELLE: "I3" }), r(30, {})]),
    [el("canalisation-gaz", "", ""), el("zone-gaz", "", "")]);
  assert.deepEqual(classerAerien([r(32, { LIBELLE: "T4" }), r(34, { LIBELLE: "Relations Aériennes T5" }), r(33, {})]),
    [el("t5", "", ""), el("t4", "", "")]);
  assert.deepEqual(classerForets([r(20, { NOM: "Mont Boron" }), r(20, { NOM: "Null" })]),
    [el("foret", "", "Mont Boron"), el("foret", "", "")]);
});

test("classer_captages", () => {
  assert.deepEqual(classerCaptages([
    r(23, { NOM: "Captage des Sagnes", TYPE_: "Périmètre de Protection Eloigné" }),
    r(23, { NOM: "Captage des Prairies", TYPE_: "Périmètre de Protection Rapproché" }),
    r(23, { NOM: "Captage X", TYPE_: "Null" }),
  ]), [
    el("captage-rapproche", "", "Captage des Prairies"),
    el("captage-eloigne", "", "Captage des Sagnes"),
    el("captage", "", "Captage X"),
  ]);
});

test("classer_ppr", () => {
  assert.deepEqual(classerPpr([
    r(25, { COTE_PPR: "20.38" }), r(25, { COTE_PPR: "19.32" }), r(25, { COTE_PPR: "19.32" }),
    r(25, { COTE_PPR: "Null" }), r(25, { COTE_PPR: "abc" }), r(25, { COTE_PPR: "9.5" }), r(24, { COTE_PPR: "1.00" }),
  ]), [
    el("cote-ppr", "", "9,50 m NGF"), el("cote-ppr", "", "19,32 m NGF"), el("cote-ppr", "", "20,38 m NGF"),
  ]);
  assert.deepEqual(classerPpr(undefined), []);
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test app/test/servitudes.test.mjs`
Expected: FAIL (module absent).

- [ ] **Step 3: Implement `app/servitudes.js`**

En-tête de module dans le style des autres. Classement par `layerId` uniquement (le champ `SERVITUDE` est incohérent). Électricité : 28 selon `TYPE_` (« Aérienne », « Souterraine », sinon `ligne`), 29 `corridor-electrique` retiré si un type `ligne*` est présent, 30 `pt1` (nom = `LIBELLE` sans le préfixe `PT1` et l'espace qui suit, détail = `ETEND_SER`), 31 `pt2` (préfixe `PT2`, détail = `ETEND_SER` et `HAUTEUR` non vides joints par « , »). Gaz : 26, 27. Aérien : 33 et 34 en `t5`, 32 en `t4`. Forêts : 20, nom `NOM`. Captages : 23 selon `TYPE_` (`/rapproch/i`, `/[eé]loign/i`, sinon `captage`), nom `NOM`. PPR : 25, cote = `Number(texte(COTE_PPR).replace(",", "."))`, non finie ignorée, tri numérique croissant avant `rangerElements`, nom formaté `Intl.NumberFormat("fr", { minimumFractionDigits: 2, maximumFractionDigits: 2 })` suivi de « m NGF ». Toute autre couche ignorée. Fin : `rangerElements(elements, Object.keys(CONTRAINTES_SERVITUDES))`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test 'app/test/*.test.mjs'`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/servitudes.js app/test/servitudes.test.mjs
git commit -m "feat(app): classements et contraintes des servitudes"
```

---

### Task 3: Description des cartes, sous-couches retenues et lecture par carte

**Files:**
- Modify: `app/calques.js`, `app/carte.js:105-125` (commentaire de `creerCarte`), `app/carte.js:313-383` (calques), `app/lecture.js`, `app/patrimoine.js` (retrait de `classerPatrimoine`, `depuisServitudes`, `depuisSpr` s'ils ne servent plus, `COUCHES_SERVITUDES_LUES`, `COUCHES_SPR_LUES`)
- Test: `app/test/calques.test.mjs`, `app/test/lecture.test.mjs`, `app/test/patrimoine.test.mjs` (retrait des tests des fonctions retirées : `couches_lues`, `classer_monuments`, `classer_abords`, `classer_sites`, `classer_spr`, `classer_ordre_doublons`, `classer_sans_attributs`)

**Interfaces:**
- Consumes : classements des tâches 1 et 2.
- Produces (`app/calques.js`) :
  - `COUCHES_PLUM` (0 à 83, puis 95, 96) ;
  - `MENTION_UDAP` = « Indicatif, à confirmer auprès de l'UDAP 06 » ;
  - `MENTION_SERVITUDE` = « Indicatif, à confirmer auprès du gestionnaire de la servitude » ;
  - `CALQUES` : `{ id, nom, groupe, services: [{ url, couches? }], opacite, attribution, classer?, vide?, mention?, tolerance? }` ;
  - `ORDRE_CARTE` ;
  - `ordonnerSousCouches(ids, ordre) -> number[]` : les éléments de `ordre` présents dans `ids`, dans l'ordre de `ordre` ;
  - `groupesCalques(calques = CALQUES) -> [{ nom, calques }]` : groupes dans l'ordre de première apparition ;
  - `indexCalque`, `CLE_CALQUES`, `calquesMemorises`, `memoriserCalques`, `texteCalqueInjoignable` inchangés.
- Produces (`app/lecture.js`) :
  - `requeteIdentify(url, point, couches, tolerance = 3)` ;
  - `requeteIdentifyPlum` sur `COUCHES_PLUM` ;
  - `lirePoint` rend, pour une carte lue, `{ elements }` ou `{ erreur: true }`, et pour PLUm et Cadastre la forme actuelle ;
  - `COUCHES_PLUM_LUES` est retiré (les tests utilisent `COUCHES_PLUM`).

Description des cartes (dans cet ordre ; `SERV` = `heberge2/rest/services/Servitudes/PLU_Servitudes/MapServer`, `SPR` = `heberge/rest/services/PLU/AVAP_SPR/MapServer`, attribution « Métropole Nice Côte d'Azur » et opacité 0,8 sauf Cadastre : 1 et `null`) :

| id | nom | groupe | service, couches | classer | vide | mention | tolerance |
| --- | --- | --- | --- | --- | --- | --- | --- |
| plum | PLUm | Urbanisme | PLUm, `COUCHES_PLUM` | | | | |
| cadastre | Cadastre | Urbanisme | Cadastre, sans `couches` | | | | |
| monuments | Monuments historiques | Patrimoine | SERV, [0, 21] | classerMonuments | Aucun monument historique | MENTION_UDAP | |
| sites | Sites classés et inscrits | Patrimoine | SERV, [22] | classerSites | Aucun site classé ou inscrit | MENTION_UDAP | |
| spr | Site patrimonial remarquable | Patrimoine | SPR, [0] | classerSpr | Aucun site patrimonial remarquable | MENTION_UDAP | |
| electricite | Électricité et radioélectricité | Servitudes | SERV, [28, 29, 30, 31] | classerElectricite | Aucune servitude électrique ou radioélectrique | MENTION_SERVITUDE | |
| gaz | Gaz | Servitudes | SERV, [26, 27] | classerGaz | Aucune servitude de gaz | MENTION_SERVITUDE | |
| aerien | Aérien | Servitudes | SERV, [32, 33, 34] | classerAerien | Aucune servitude aéronautique | MENTION_SERVITUDE | |
| forets | Bois et forêts | Servitudes | SERV, [20] | classerForets | Aucune forêt relevant du régime forestier | MENTION_SERVITUDE | |
| captages | Captages d'eau | Servitudes | SERV, [23] | classerCaptages | Aucun périmètre de captage | MENTION_SERVITUDE | |
| ppr-paillon | PPR du Paillon | Servitudes | SERV, [25] | classerPpr | Aucune cote de référence à moins de 25 m | PPR approuvé le 17 novembre 1999, en révision : vérifier la version en vigueur | 95 |

`ORDRE_CARTE` = `["cadastre", "spr", "sites", "monuments", "forets", "captages", "gaz", "ppr-paillon", "aerien", "electricite", "plum"]`.

- [ ] **Step 1: Write the failing tests**

Dans `app/test/calques.test.mjs`, ajouter à l'import `COUCHES_PLUM, MENTION_UDAP, MENTION_SERVITUDE, ordonnerSousCouches, groupesCalques`, remplacer `calques_descriptions` et `index_calque`, compléter `memoire_calques` et `texte_injoignable` :

```js
test("calques_descriptions", () => {
  assert.deepEqual(CALQUES.map((c) => c.id), ["plum", "cadastre", "monuments", "sites", "spr", "electricite",
    "gaz", "aerien", "forets", "captages", "ppr-paillon"]);
  const racine = "https://cartes.nicecotedazur.org/";
  const SERV = racine + "heberge2/rest/services/Servitudes/PLU_Servitudes/MapServer";
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  assert.deepEqual(par.plum.services, [{ url: racine + "heberge2/rest/services/PLU/PLUm/MapServer", couches: COUCHES_PLUM }]);
  assert.equal(COUCHES_PLUM.length, 86);
  assert.deepEqual(COUCHES_PLUM.slice(-3), [83, 95, 96]);
  assert.deepEqual(par.cadastre.services, [{ url: racine + "heberge2/rest/services/Cadastre/Cadastre/MapServer" }]);
  assert.equal(par.cadastre.opacite, 1);
  assert.equal(par.cadastre.attribution, null);
  assert.deepEqual(par.monuments.services, [{ url: SERV, couches: [0, 21] }]);
  assert.deepEqual(par.spr.services, [{ url: racine + "heberge/rest/services/PLU/AVAP_SPR/MapServer", couches: [0] }]);
  assert.deepEqual(par.electricite.services, [{ url: SERV, couches: [28, 29, 30, 31] }]);
  assert.equal(par.electricite.nom, "Électricité et radioélectricité");
  assert.equal(par["ppr-paillon"].tolerance, 95);
  assert.equal(par.monuments.mention, MENTION_UDAP);
  assert.equal(par.gaz.mention, MENTION_SERVITUDE);
  assert.equal(par["ppr-paillon"].mention, "PPR approuvé le 17 novembre 1999, en révision : vérifier la version en vigueur");
  for (const c of CALQUES) {
    assert.ok(c.nom && c.groupe, c.id);
    if (c.id !== "cadastre") assert.equal(c.attribution, "Métropole Nice Côte d'Azur", c.id);
    if (c.id === "plum" || c.id === "cadastre") { assert.equal(c.classer, undefined); continue; }
    assert.equal(typeof c.classer, "function", c.id);
    assert.equal(c.services.length, 1, c.id);
    assert.ok(c.vide && c.mention, c.id);
    assert.equal(c.opacite, 0.8, c.id);
  }
  assert.deepEqual([...ORDRE_CARTE].sort(), CALQUES.map((c) => c.id).sort());
  assert.deepEqual(ORDRE_CARTE, ["cadastre", "spr", "sites", "monuments", "forets", "captages", "gaz",
    "ppr-paillon", "aerien", "electricite", "plum"]);
});

test("groupes_calques", () => {
  assert.deepEqual(groupesCalques().map((g) => [g.nom, g.calques.map((c) => c.id)]), [
    ["Urbanisme", ["plum", "cadastre"]],
    ["Patrimoine", ["monuments", "sites", "spr"]],
    ["Servitudes", ["electricite", "gaz", "aerien", "forets", "captages", "ppr-paillon"]],
  ]);
});

test("ordonner_sous_couches", () => {
  const ordre = [19, 34, 33, 32, 31, 30, 13, 29, 28, 10, 27, 26, 7, 25, 24, 23, 22, 1, 0, 21, 20];
  assert.deepEqual(ordonnerSousCouches([28, 30, 31, 29], ordre), [31, 30, 29, 28]);
  assert.deepEqual(ordonnerSousCouches([21, 0, 999], ordre), [0, 21]);
  assert.deepEqual(ordonnerSousCouches([], ordre), []);
});

test("index_calque", () => {
  assert.equal(indexCalque("plum", []), 0);
  assert.equal(indexCalque("cadastre", ["plum", "monuments"]), 0);
  assert.equal(indexCalque("monuments", ["cadastre", "plum"]), 1);
  assert.equal(indexCalque("plum", ["cadastre", "electricite", "monuments"]), 3);
  assert.equal(indexCalque("electricite", ["cadastre", "monuments", "plum"]), 2);
});
```

Dans `memoire_calques`, remplacer l'exemple `patrimoine` par `monuments` (attendu `["plum", "monuments"]`) et ajouter : `assert.deepEqual(calquesMemorises(stockage({ [CLE_CALQUES]: '["patrimoine","gaz"]' })), ["gaz"]);`. Dans `texte_injoignable`, remplacer « Patrimoine » par « Monuments historiques ».

Dans `app/test/lecture.test.mjs` : importer `COUCHES_PLUM` depuis `../calques.js` au lieu de `COUCHES_PLUM_LUES` (test `couches_lues` réécrit sur `COUCHES_PLUM`). Retirer la ligne `const [SERV, SPR] = …` de l'en-tête et tout le bloc patrimoine (de `fetchPatrimoine` à la fin du fichier), puis ajouter :

```js
const SERV = CALQUES.find((c) => c.id === "monuments").services[0].url;
const URL_SPR = CALQUES.find((c) => c.id === "spr").services[0].url;
const couchesDe = (adresse) => new URL(adresse).searchParams.get("layers");

// fetch factice des cartes lues : répond selon le service et les couches interrogés.
function fetchCartes(reponses) {
  const appels = [];
  const f = async (adresse) => {
    appels.push(adresse);
    const r = reponses[`${adresse.startsWith(URL_SPR) ? "spr" : "serv"} ${couchesDe(adresse)}`] ?? ok({ results: [] });
    return typeof r === "function" ? r() : r;
  };
  f.appels = appels;
  return f;
}

test("requete_identify_tolerance", () => {
  const plum = new URL(requeteIdentifyPlum(URL_PLUM, POINT)).searchParams;
  const s = new URL(requeteIdentify(SERV, POINT, [0, 21]));
  assert.equal(s.searchParams.get("layers"), "all:0,21");
  for (const cle of ["mapExtent", "geometry", "tolerance", "sr", "imageDisplay", "returnGeometry", "f"]) {
    assert.equal(s.searchParams.get(cle), plum.get(cle), cle);
  }
  assert.equal(new URL(requeteIdentify(SERV, POINT, [25], 95)).searchParams.get("tolerance"), "95");
});

test("lire_point_monuments", async () => {
  const f = fetchCartes({ "serv all:0,21": ok({ results: [
    { layerId: 21, layerName: "x", attributes: { IDENT: "64", LIBELLE: "Musée Masséna", TYPE_: "I" } },
  ] }) });
  const r = await lirePoint({ point: POINT, calques: ["monuments"], fetch: f });
  assert.deepEqual(r, { monuments: { elements: [{ type: "abords", numero: "64", nom: "Musée Masséna (inscrit)", detail: "" }] } });
  assert.deepEqual(f.appels.map(couchesDe), ["all:0,21"]);
});

test("lire_point_meme_service", async () => {
  const f = fetchCartes({
    "serv all:0,21": ok({ results: [{ layerId: 0, layerName: "x", attributes: { IDENT: "3", LIBELLE_: "Cathédrale", TYPE_: "C" } }] }),
    "serv all:28,29,30,31": ok({ results: [{ layerId: 29, layerName: "x", attributes: { BUFFERDIST: "50" } }] }),
  });
  const r = await lirePoint({ point: POINT, calques: ["monuments", "electricite"], fetch: f });
  assert.deepEqual(r.monuments.elements.map((e) => e.type), ["mh-classe"]);
  assert.deepEqual(r.electricite.elements.map((e) => e.type), ["corridor-electrique"]);
  assert.equal(f.appels.length, 2);
});

test("lire_point_ppr_tolerance", async () => {
  const f = fetchCartes({});
  await lirePoint({ point: POINT, calques: ["ppr-paillon", "gaz"], fetch: f });
  const tol = Object.fromEntries(f.appels.map((a) => [couchesDe(a), new URL(a).searchParams.get("tolerance")]));
  assert.deepEqual(tol, { "all:25": "95", "all:26,27": "3" });
});

test("lire_point_une_carte_en_echec", async () => {
  const cas = [ok({ error: { code: 500, message: "x" } }), ok({}), () => { throw new TypeError("réseau"); },
    { ok: false, status: 503, json: async () => ({}) }];
  for (const panne of cas) {
    const f = fetchCartes({ "serv all:22": panne, "spr all:0": ok({ results: [] }) });
    const r = await lirePoint({ point: POINT, calques: ["sites", "spr"], fetch: f });
    assert.deepEqual(r, { sites: { erreur: true }, spr: { elements: [] } });
  }
});

test("lire_point_sans_carte_lue", async () => {
  const f = fetchFactice({ plum: ok(REPONSE_PLUM), cadastre: ok(REPONSE_CADASTRE) });
  const r = await lirePoint({ point: POINT, calques: ["plum", "cadastre", "inconnue"], fetch: f });
  assert.deepEqual(Object.keys(r).sort(), ["cadastre", "plum"]);
  assert.equal(f.appels.length, 2);
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test app/test/calques.test.mjs app/test/lecture.test.mjs`
Expected: FAIL (nouvelles cartes et nouvelles exportations absentes).

- [ ] **Step 3: Implement `app/calques.js`**

Description du tableau ci-dessus. `calques.js` importe les classements de `./patrimoine.js` et `./servitudes.js` (ces deux modules n'importent pas `calques.js`). Les commentaires d'en-tête décrivent les nouveaux champs et la règle « ajouter une carte = une entrée ». `masquer` disparaît.

- [ ] **Step 4: Implement the sublayer whitelist in `app/carte.js`**

Importer `ordonnerSousCouches` depuis `./calques.js`. Dans `afficherCalque`, remplacer la boucle `masquer` (après `sousDelai(... load ...)`) par, pour chaque service `s` d'index `i` dont `calque.services[i].couches` existe :
`s.sublayers = ordonnerSousCouches(couches, s.allSublayers.toArray().map(c => c.id)).map(id => ({ id }));`
Commentaire au-dessus, en une ou deux lignes : les services en cache sans couches dynamiques refusent `visible = false` (SDK 5.2), d'où le remplacement des sous-couches, dans l'ordre du service. Mettre à jour le commentaire de `creerCarte` (clés de message `calque-<id>`, ordre de pose = `ORDRE_CARTE`, plus de liste fermée « plum », « cadastre » ou « patrimoine »).

- [ ] **Step 5: Implement `app/lecture.js` and clean `app/patrimoine.js`**

`requeteIdentify` reçoit `tolerance` (chaîne dans l'adresse). `lirePoint` : PLUm et Cadastre comme aujourd'hui ; pour chaque id demandé dont la carte a `classer`, `lireService` sur `requeteIdentify(services[0].url, point, services[0].couches, tolerance ?? 3)`, analyse = liste `results` obligatoire (sinon erreur), résultat `{ elements: classer(results) }`. Retirer l'ancien bloc patrimoine, puis dans `app/patrimoine.js` ce qui n'a plus d'appelant (`classerPatrimoine`, `COUCHES_SERVITUDES_LUES`, `COUCHES_SPR_LUES`, et `depuisServitudes`, `depuisSpr` si les classements de la tâche 1 ne s'en servent pas), avec les tests correspondants dans `app/test/patrimoine.test.mjs`. Commentaires d'en-tête de `lecture.js` à jour.

- [ ] **Step 6: Run tests to verify they pass**

Run: `node --test 'app/test/*.test.mjs'`
Expected: PASS. `grep -rn "masquer\|COUCHES_PLUM_LUES\|classerPatrimoine\|\"patrimoine\"" app/*.js app/test/*.mjs` ne doit plus rien trouver hors de `app/app.js` et `app/fiche.js` (tâches 4 et 5).

- [ ] **Step 7: Commit**

```bash
git add app/calques.js app/carte.js app/lecture.js app/patrimoine.js app/test/calques.test.mjs app/test/lecture.test.mjs app/test/patrimoine.test.mjs
git commit -m "feat(app): onze cartes thématiques, sous-couches retenues et lecture par carte"
```

---

### Task 4: Fiche générique par carte

**Files:**
- Modify: `app/fiche.js`, `app/app.css:192-194` (classes de la fiche)
- Test: `app/test/fiche.test.mjs`

**Interfaces:**
- Consumes : `CALQUES` (`id`, `nom`, `classer`, `vide`, `mention`), `CONTRAINTES` (`app/patrimoine.js`), `CONTRAINTES_SERVITUDES` (`app/servitudes.js`), résultats de `lirePoint` (tâche 3).
- Produces : `creerFiche(conteneur, { fermer }) -> { lecture, afficher, vider }`, même interface ; `afficher(resultat)` rend les rubriques dans l'ordre de `CALQUES`.

Rendu d'une rubrique de carte lue (titre `h3` = `nom` de la carte) :
- par élément connu (type présent dans l'une des deux tables ; inconnu : ignoré) : `p.fiche-ligne.fiche-element` contenant `span.fiche-element-type` (libellé), puis `span.fiche-element-numero` de texte ` n° <numero>` si `numero`, puis `span.fiche-element-nom` de texte `, <nom>` si `nom` ;
- si `detail` : `p.fiche-ligne.fiche-detail` ;
- après le dernier élément d'une suite de même type : `p.fiche-ligne.fiche-contrainte` ;
- aucun élément affiché : `vide(calque.vide)` ;
- puis `p.fiche-ligne.fiche-mention` (texte `calque.mention`) ;
- `{ erreur: true }` : `erreurSeule(\`${calque.nom} injoignable\`)`, sans titre ni mention.

CSS : renommer `.fiche-protection-type` en `.fiche-element-type`, `.fiche-contrainte + .fiche-protection` en `.fiche-contrainte + .fiche-element` ; ajouter `.fiche-detail { color: var(--gris); }`.

- [ ] **Step 1: Write the failing tests**

Remplacer la partie « Patrimoine » de `app/test/fiche.test.mjs` (garder `lignesClasse`) :

```js
import { CONTRAINTES_SERVITUDES } from "../servitudes.js";

const el = (type, numero, nom, detail = "") => ({ type, numero, nom, detail });
// Texte d'une ligne d'élément : ses spans mis bout à bout, sans séparateur ajouté.
const plat = (p) => p.enfants.map((s) => s.textContent).join("");

test("fiche_monuments", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ monuments: { elements: [
    el("mh-inscrit", "64", "Musée Masséna"), el("abords", "64", "Musée Masséna (inscrit)"), el("abords", "103", "Porte Pairolière (classé)"),
  ] } });
  const lignes = lignesClasse(c, "fiche-element");
  assert.equal(lignes.length, 3);
  assert.equal(chercher(lignes[0], (e) => e.classes?.has("fiche-element-type")).textContent, "Monument historique inscrit");
  assert.equal(plat(lignes[0]), "Monument historique inscrit n° 64, Musée Masséna");
  assert.equal(plat(lignes[1]), "Abords du monument historique n° 64, Musée Masséna (inscrit)");
  // contrainte une fois par suite de même type
  assert.deepEqual(lignesClasse(c, "fiche-contrainte").map((e) => e.textContent),
    [CONTRAINTES["mh-inscrit"].contrainte, CONTRAINTES.abords.contrainte]);
  assert.equal(lignesClasse(c, "fiche-mention")[0].textContent, "Indicatif, à confirmer auprès de l'UDAP 06");
  assert.ok(texteTotal(c).includes("Monuments historiques"));
});

test("fiche_element_sans_numero_ni_nom", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ spr: { elements: [el("spr", "", "")] }, gaz: { elements: [el("zone-gaz", "", "")] } });
  const lignes = lignesClasse(c, "fiche-element");
  assert.equal(plat(lignes[0]), CONTRAINTES.spr.libelle);
  assert.equal(plat(lignes[1]), CONTRAINTES_SERVITUDES["zone-gaz"].libelle);
  assert.ok(!texteTotal(c).includes("n°"));
});

test("fiche_detail", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ electricite: { elements: [
    el("pt2", "", "Antibes décret du 08 octobre 2008", "Zone primaire de protection R=200m, H= 24m"),
  ] } });
  assert.equal(lignesClasse(c, "fiche-detail")[0].textContent, "Zone primaire de protection R=200m, H= 24m");
  assert.equal(lignesClasse(c, "fiche-mention")[0].textContent, "Indicatif, à confirmer auprès du gestionnaire de la servitude");
});

test("fiche_carte_vide", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ "ppr-paillon": { elements: [] }, sites: { elements: [el("inconnu", "", "x")] } });
  const t = texteTotal(c);
  for (const s of ["PPR du Paillon", "Aucune cote de référence à moins de 25 m",
    "PPR approuvé le 17 novembre 1999, en révision : vérifier la version en vigueur", "Aucun site classé ou inscrit"]) {
    assert.ok(t.includes(s), `${s} : ${t}`);
  }
});

test("fiche_carte_erreur", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ monuments: { erreur: true }, cadastre: PARCELLE });
  const t = texteTotal(c);
  assert.ok(t.includes("Monuments historiques injoignable"), t);
  assert.ok(t.includes("section LA n° 51"), t);
  assert.ok(!t.includes("Indicatif"), t);
  const titres = [];
  (function parcourir(e) { if (e.tagName === "H3") titres.push(e.textContent); for (const f of e.enfants ?? []) parcourir(f); })(c);
  assert.deepEqual(titres, ["Parcelle"]);
});

test("fiche_ordre_du_menu", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({
    electricite: { elements: [] }, cadastre: PARCELLE, monuments: { elements: [] }, plum: { zones: [], prescriptions: [] },
  });
  const titres = [];
  (function parcourir(e) { if (e.tagName === "H3") titres.push(e.textContent); for (const f of e.enfants ?? []) parcourir(f); })(c);
  assert.deepEqual(titres, ["Zone", "Prescriptions", "Parcelle", "Monuments historiques", "Électricité et radioélectricité"]);
});
```

Garder `fiche_patrimoine_absent` sous le nom `fiche_cartes_absentes` (aucune carte lue : ni « Indicatif » ni titre de carte).

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test app/test/fiche.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Implement in `app/fiche.js` and `app/app.css`**

Remplacer `lignesProtection` et `rubriquePatrimoine` par le rendu générique décrit ci-dessus ; `afficher` parcourt `CALQUES` et rend `plum`, `cadastre`, puis chaque carte lue présente dans `resultat`. Commentaire d'en-tête à jour.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test 'app/test/*.test.mjs'`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add app/fiche.js app/app.css app/test/fiche.test.mjs
git commit -m "feat(app): rubrique de fiche par carte, numéros et contraintes regroupées"
```

---

### Task 5: Vues Projets | Cartes et liste des interrupteurs

**Files:**
- Modify: `index.html`, `app/panneau.js`, `app/app.js`, `app/app.css`, `README.md` (section « L'application »)
- Test: `app/test/panneau.test.mjs`

**Interfaces:**
- Consumes : `groupesCalques`, `CALQUES`, `calquesMemorises`, `memoriserCalques` (tâche 3) ; `creerFiche` (tâche 4).
- Produces (`app/panneau.js`) : `creerListeCartes(conteneur, { groupes, allumees, basculer }) -> { [id]: HTMLButtonElement }`.
  - `groupes` : sortie de `groupesCalques` ;
  - `allumees` : ids allumés au départ ;
  - `basculer(id, allume)` : appelé au clic avec l'état demandé (contraire de `aria-checked`) ;
  - par groupe : `section.cartes-groupe` contenant `h2.cartes-groupe-titre` (nom du groupe) puis un bouton par carte : `button.carte-ligne`, `type="button"`, `role="switch"`, `aria-checked` "true" ou "false", contenant `span.carte-nom` (nom) et `span.interrupteur` (`aria-hidden="true"`).

- [ ] **Step 1: Write the failing test** (`app/test/panneau.test.mjs`, importer `creerListeCartes`, `groupesCalques` depuis `../calques.js`)

```js
test("liste_cartes", () => {
  const c = conteneurFactice();
  const appels = [];
  const boutons = creerListeCartes(c, { groupes: groupesCalques(), allumees: ["monuments"], basculer: (id, allume) => appels.push([id, allume]) });
  const titres = [];
  (function parcourir(e) { if (e.tagName === "H2") titres.push(e.textContent); for (const f of e.enfants ?? []) parcourir(f); })(c);
  assert.deepEqual(titres, ["Urbanisme", "Patrimoine", "Servitudes"]);
  assert.equal(Object.keys(boutons).length, 11);
  const b = boutons.monuments;
  assert.equal(b.tagName, "BUTTON");
  assert.equal(b.type, "button");
  assert.equal(b.attributs.role, "switch");
  assert.equal(b.attributs["aria-checked"], "true");
  assert.equal(boutons.plum.attributs["aria-checked"], "false");
  assert.equal(chercher(b, (e) => e.classes?.has("carte-nom")).textContent, "Monuments historiques");
  assert.equal(chercher(b, (e) => e.classes?.has("interrupteur")).attributs["aria-hidden"], "true");
  b.click();
  boutons.plum.click();
  assert.deepEqual(appels, [["monuments", false], ["plum", true]]);
});
```

Le DOM factice de ce fichier doit lire `getAttribute` : ajouter `getAttribute(n) { return this.attributs[n] ?? null; }` à `element`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test app/test/panneau.test.mjs`
Expected: FAIL (`creerListeCartes` absent).

- [ ] **Step 3: Implement `creerListeCartes` in `app/panneau.js`**

La liste remplace le contenu du conteneur ; le type du bouton est posé par la propriété (`bouton.type = "button"`) ; le clic lit `aria-checked` du bouton et appelle `basculer` sans changer lui-même l'état (l'appli le règle, comme aujourd'hui avec `aria-pressed`).

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test 'app/test/*.test.mjs'`
Expected: PASS.

- [ ] **Step 5: Wire the panel (`index.html`, `app/app.js`)**

- `index.html` : remplacer `<div id="calques" …>` par `<div id="vues" class="segments" role="radiogroup" aria-label="Contenu du panneau"></div>`, puis `<div id="cartes" class="cartes" role="group" aria-label="Cartes thématiques" hidden></div>`, avant `#import`. L'ordre du reste ne change pas : vue Projets = `#import` et `#projets` visibles ; vue Cartes = `#cartes` visible ; messages, choix du dessin maître, fiche et bandeau restent visibles dans les deux.
- `app/app.js` :
  - deux segments `vue-projets` (« Projets ») et `vue-cartes` (« Cartes » suivi de `span#vue-nombre.vues-nombre`, vide sans carte allumée), construits comme ceux des fonds (`name="vue"`), Projets coché au démarrage ;
  - `montrerVue(id)` coche le segment et règle `hidden` sur `#import`, `#projets` et `#cartes` ;
  - les boutons de calque deviennent les interrupteurs de `creerListeCartes(...)` ; `aria-pressed` devient `aria-checked` partout (`allumes`, `basculerCalque`, `allumerCalque`) ;
  - le nombre de cartes allumées est mis à jour à chaque changement d'état ;
  - `survol-fichier` déplie le panneau et montre la vue Projets ;
  - `fermerFiche` rend le focus au segment coché de `#vues` ;
  - commentaire des clés de message : `calque-<id>`.

- [ ] **Step 6: Style (`app/app.css`)**

Retirer les règles `.calques`. Ajouter :
- `.vues-nombre` : `margin-inline-start: 0.375rem`, `opacity: .65`, chiffres tabulaires ;
- `.cartes` : même défilement que `.projets` (`margin: -4px; padding: 4px; flex: 0 4 auto; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain`), colonne ;
- `.cartes-groupe + .cartes-groupe` : `margin-block-start: 0.5rem` ;
- `.cartes-groupe-titre` : comme `.fiche-rubrique-titre` ;
- `.carte-ligne` : pleine largeur, `min-block-size: 2.75rem`, `display: flex; align-items: center; justify-content: space-between; gap: 0.75rem`, `padding: 0 var(--pad-texte)`, rayon `calc(var(--h) / 2)`, fond transparent, `font: inherit`, `text-align: start`, `touch-action: manipulation`, survol et appui comme `.projet-ligne`, anneau de focus du cahier des charges ;
- `.carte-nom` : texte sur une ligne, `text-overflow: ellipsis` ;
- `.interrupteur` : `flex: none`, `inline-size: 2.25rem`, `block-size: 1.375rem`, `border-radius: 999px`, fond `var(--filet)`, transition du fond ;
- `.interrupteur::after` : pastille de `1.125rem`, fond `var(--fond)`, ombre légère, décalée de `0.125rem`, transition `translate` ;
- état `[aria-checked="true"] .interrupteur` : fond `var(--accent)`, pastille déplacée de `0.875rem` ;
- `prefers-reduced-motion` : pas de transition.

- [ ] **Step 7: Check in a browser**

Servir la racine (`python3 -m http.server 8000`) et ouvrir `http://localhost:8000/`. Vérifier : basculer Projets | Cartes ; les onze lignes en trois groupes ; allumer et éteindre une carte (l'interrupteur et le nombre suivent ; sans réseau vers la Métropole, l'échec remet l'interrupteur à éteint avec le message « Calque <nom> injoignable. ») ; focus visible au clavier ; à 375 px de large, rien ne déborde ; un fichier glissé sur la page avec la vue Cartes affichée fait revenir la vue Projets. Console sans erreur hors réseau.

- [ ] **Step 8: Update `README.md`**

Dans « L'application », remplacer les puces « Calques » et « Rubrique Patrimoine » par : les vues Projets | Cartes ; les onze cartes et leurs groupes, chacune limitée à ses couches ; la fiche (une rubrique par carte allumée, numéros des monuments et des sites, contrainte, mention) ; le renvoi à `docs/superpowers/specs/2026-12-03-cartes-thematiques-design.md`. Garder la puce « Sources des contraintes » en y ajoutant les fiches SUP des servitudes.

- [ ] **Step 9: Run the full suite and commit**

Run: `node --test 'app/test/*.test.mjs'`
Expected: PASS.

```bash
git add index.html app/panneau.js app/app.js app/app.css app/test/panneau.test.mjs README.md
git commit -m "feat(app): vues Projets et Cartes, liste des cartes thématiques"
```
