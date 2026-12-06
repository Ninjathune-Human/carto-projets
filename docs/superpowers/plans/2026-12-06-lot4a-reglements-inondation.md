# Lot 4a : règlements des PPR inondation dans la note – plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** pour chaque PPR inondation de Nice et Cagnes-sur-Mer touché par l'emprise, la note donne le document (nom, dates, lien), le sens des zones touchées, un tableau des principales dispositions et les obligations.

**Architecture:** les zones de PPR lues gardent l'identifiant de leur document (`ppr`). Un module `app/reglements.js` réunit des fiches écrites dans le code (`app/reglements-inondation.js`) et fabrique les tableaux. `planNote` remplace, pour les zones qui ont une fiche, le texte générique par ces blocs. `composerDocx` dessine un bloc `tableau`.

**Tech Stack:** JS natif (modules ES), docx 9.16.2 (CDN), `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-06-lot4-reglements-design.md` (section « Lot 4a ») ; contexte : `docs/superpowers/specs/2026-12-06-note-enjeux-design.md`.

## Global Constraints

- Textes en français, sans tiret cadratin ; le demi-cadratin « – » sert dans les titres.
- Chaque texte de cellule et chaque obligation finit par sa référence entre parenthèses, contenant un chiffre : regex `/\s\([^()]*\d[^()]*\)$/` (exemples : « (art. 2.3) », « (titre II, chap. 3) », « (cahier, § 4) »).
- Constats au présent ; obligations en phrases complètes au futur prescriptif.
- Aucune dépendance nouvelle ; docx reste `9.16.2` ; tests : `node --test 'app/test/*.test.mjs'`.
- Une zone sans fiche (document non couvert, code inconnu, élément sans `ppr`) garde le texte actuel.
- La zone `NI_IN_2023` n'est jamais nommée zone du PPR inondation.
- Tableau : colonne « Sujet » environ 20 %, autres égales ; en-tête gras, fond gris clair, répété ; filets fins gris ; cellules à 10 pt.
- `corpus/` jamais versionné ; commits terminés par les deux lignes `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` et `Claude-Session: https://claude.ai/code/session_01AAmNf5tN2efFuHSicXAihy`.

## Review Focus

1. Emprise sur des zones rouge et bleue du même PPR (R1 et B6) : un tableau par famille, chacun avec ses dispositions générales.
2. Emprise sur trois zones d'une famille (B1, B2, B3) : deux tableaux (B1 et B2, puis B3), générales répétées, jamais plus de deux colonnes particulières.
3. Code de zone absent de la fiche (zone créée par une révision) : texte actuel, pas de tableau vide, pas d'erreur.
4. Zones « B » de deux documents sur une même emprise (Paillons et PAC) : deux éléments distincts, deux blocs de document.
5. Enjeu dont les seules zones n'ont ni obligation ni contrainte (zone NR) : n.2 dit « Pas de disposition particulière relevée. » au lieu d'une liste vide.

---

### Task 1: Lecture – identifiant du document et zone du PAC

**Files:**
- Modify: `app/servitudes.js` (`zonePpr`, `classerPprInondation`, `CONTRAINTES_SERVITUDES`)
- Modify: `app/patrimoine.js` (`rangerElements`, clé de dédoublonnage)
- Test: `app/test/servitudes.test.mjs`, `app/test/patrimoine.test.mjs`

**Interfaces:**
- Produces: éléments de `classerPprInondation` de la forme `{ type, numero, nom, detail, ppr }`, `ppr` = attribut « Id Gaspar » nettoyé (`""` s'il manque) ; nouveau type `"pac-digues-var"` dans `CONTRAINTES_SERVITUDES` (placé juste après `"ppri"`), donné à toute zone de la sous-couche 3 dont `ppr === "NI_IN_2023"` ; constante exportée `ID_PAC_DIGUES_VAR = "NI_IN_2023"`.
- `rangerElements` : clé `type, numero, nom, detail, ppr ?? ""`.

- [ ] **Step 1: Tests qui échouent**

Dans `servitudes.test.mjs`, `classer_ppr_inondation` : le helper `zone` prend l'identifiant en quatrième argument (défaut `"BVV_IN_2013"`) ; les éléments attendus de ce test portent `ppr: "BVV_IN_2013"` (vallon compris). Nouveau test :

```js
test("classer_ppr_inondation_documents", () => {
  const e = classerPprInondation([zone(3, "B", "B", "NI_IN_1986"), zone(3, "B", "B", "NI_IN_2023"), zone(3, "R", "R", "CM_IN_2001"), r(3, { "Nom de la Zone": "B6", "Code de la Zone": "B" })]);
  assert.deepEqual(e.map((x) => [x.type, x.nom, x.ppr]), [["ppri-rouge", "R", "CM_IN_2001"], ["ppri-bleue", "B", "NI_IN_1986"], ["ppri-bleue", "B6", ""], ["pac-digues-var", "B", "NI_IN_2023"]]);
  assert.ok(!/PPR inondation/.test(CONTRAINTES_SERVITUDES["pac-digues-var"].libelle));
});
```

Dans `patrimoine.test.mjs` : `rangerElements` garde deux éléments identiques sauf `ppr` (`"A"`, `"B"`) et fusionne deux éléments identiques avec le même `ppr`.

Les autres classeurs (mouvements, incendie, technologique) ne changent pas : leurs tests passent sans retouche.

- [ ] **Step 2: Vérifier l'échec**

Run: `node --test app/test/servitudes.test.mjs app/test/patrimoine.test.mjs`
Expected: FAIL sur `classer_ppr_inondation`, `classer_ppr_inondation_documents` et le test de `rangerElements`.

- [ ] **Step 3: Implémenter**

`zonePpr` reste partagé ; `classerPprInondation` ajoute `ppr` à ses éléments et substitue le type `pac-digues-var` quand `ppr === ID_PAC_DIGUES_VAR`. Libellé : « Zone inondable du porter-à-connaissance des digues du Var (CAP 3000, Grand Arénas) » ; contrainte : « Prescriptions du cahier de recommandations joint au porter-à-connaissance de l'État ; à confirmer auprès de la DDTM. »

- [ ] **Step 4: Vérifier**

Run: `node --test 'app/test/*.test.mjs'`
Expected: PASS (toute la suite).

- [ ] **Step 5: Commit** `Lecture : document de chaque zone de PPR inondation, zone du PAC des digues du Var`

### Task 2: Fiches de règlement et tableaux

**Files:**
- Create: `app/reglements.js`, `app/reglements-inondation.js` (tableau vide `[]` à ce stade)
- Test: `app/test/reglements.test.mjs`

**Interfaces:**
- Fiche : `{ id, nom, nomCourt, approbation, lien, lienLibelle?, reserve?, sujets: string[], familles: { [f]: { libelle, dispositions: { [sujet]: texte } } }, zones: { [code]: { famille: string|null, sens, dispositions: { [sujet]: texte }, obligations: string[] } } }` ; `lienLibelle` vaut « Règlement » par défaut, `reserve` « Le règlement fait seul foi. » par défaut.
- Produces (`app/reglements.js`) :
  - `REFERENCE` : la regex des Global Constraints ;
  - `ficheReglement(id: string) → fiche | null` (sur `REGLEMENTS_INONDATION`) ;
  - `problemesFiche(fiche) → string[]` : vide si la fiche est saine ;
  - `tableauxDocument(fiche, codes: string[]) → { titre, entetes: string[], lignes: string[][] }[]`.
- `app/reglements-inondation.js` exporte `REGLEMENTS_INONDATION` (tableau de fiches).

- [ ] **Step 1: Tests qui échouent** (fiche d'essai `FICHE` dans le fichier de test : familles `R` « zones R0 à R3 » et `B` « zones B1 à B6 », zones R1, B1, B2, B3, B5, B6, NR (`famille: null`), sujets « Nouveaux projets interdits », « Emprise au sol », « Cote d'implantation », « Espaces verts » ; « Espaces verts » vide partout sauf en B3)

```js
test("tableaux_une_zone", () => {
  const [t, ...reste] = tableauxDocument(FICHE, ["B6"]);
  assert.equal(reste.length, 0);
  assert.equal(t.titre, "Principales dispositions réglementaires de la zone B6 du PPRi d'essai");
  assert.deepEqual(t.entetes, ["Sujet", "Dispositions générales (zones B1 à B6)", "Dispositions particulières (zone B6)"]);
  assert.ok(t.lignes.every((l) => l.length === 3 && l.slice(1).some(Boolean)), "lignes vides retirées");
  assert.ok(!t.lignes.some((l) => l[0] === "Espaces verts"));
});
test("tableaux_deux_zones", () => {
  const t = tableauxDocument(FICHE, ["B5", "B6"]);
  assert.equal(t.length, 1);
  assert.equal(t[0].titre, "Principales dispositions réglementaires des zones B5 et B6 du PPRi d'essai");
  assert.equal(t[0].entetes.length, 4);
});
test("tableaux_trois_zones", () => {
  const t = tableauxDocument(FICHE, ["B1", "B2", "B3"]);
  assert.deepEqual(t.map((x) => x.entetes.length), [4, 3]);
  assert.ok(t[1].lignes.some((l) => l[0] === "Espaces verts"));
});
test("tableaux_familles", () => {
  const t = tableauxDocument(FICHE, ["R1", "B6"]);
  assert.deepEqual(t.map((x) => x.entetes[1]), ["Dispositions générales (zones R0 à R3)", "Dispositions générales (zones B1 à B6)"]);
});
test("tableaux_sans_tableau", () => {
  assert.deepEqual(tableauxDocument(FICHE, ["NR"]), []);
  assert.deepEqual(tableauxDocument(FICHE, ["X9"]), []);
});
test("problemes_fiche", () => {
  assert.deepEqual(problemesFiche(FICHE), []);
  const sans = structuredClone(FICHE); sans.zones.B6.obligations = ["Le plancher sera surélevé"];
  assert.match(problemesFiche(sans).join("|"), /B6.*référence/);
  const famille = structuredClone(FICHE); famille.zones.B6.famille = "Z";
  assert.match(problemesFiche(famille).join("|"), /B6.*famille/);
  const sujet = structuredClone(FICHE); sujet.zones.B6.dispositions["Inconnu"] = "x (art. 1)";
  assert.match(problemesFiche(sujet).join("|"), /Inconnu/);
});
```

- [ ] **Step 2: Vérifier l'échec** – Run: `node --test app/test/reglements.test.mjs` – Expected: FAIL (module absent).

- [ ] **Step 3: Implémenter `app/reglements.js`**

`tableauxDocument` : zones connues de `codes` (dans l'ordre de `codes`, sans doublon), famille non nulle ; regroupées par famille dans l'ordre de première apparition ; chaque groupe découpé par deux. Colonne générales présente seulement si la famille a au moins une disposition ; en-têtes « Sujet », « Dispositions générales (<libellé>) », « Dispositions particulières (zone <code>) ». Lignes : `fiche.sujets` dans l'ordre, une ligne gardée si une de ses cellules (hors sujet) est non vide ; tableau omis s'il n'a aucune ligne. Titre : « de la zone X » ou « des zones X et Y », puis « du <nomCourt> ».

`problemesFiche` signale : `id`, `nom`, `nomCourt`, `approbation`, `lien` (https) manquants ; zone sans `sens` ; famille inconnue ; sujet hors `fiche.sujets` ; cellule ou obligation non vide sans `REFERENCE` ; texte contenant « — ». Chaque message nomme la zone ou la famille.

- [ ] **Step 4: Vérifier** – Run: `node --test 'app/test/*.test.mjs'` – Expected: PASS.

- [ ] **Step 5: Commit** `Fiches de règlement : modèle, contrôle et tableaux`

### Task 3: Note – documents, tableaux et obligations

**Files:**
- Modify: `app/note.js` (`faitsEtDispositions`, `planNote`)
- Test: `app/test/note.test.mjs`

**Interfaces:**
- Consumes: `ficheReglement`, `tableauxDocument` (Task 2) ; `ppr` des éléments (Task 1).
- Produces: `planNote({ ..., reglement = ficheReglement })` (paramètre injectable pour les tests) ; nouveau bloc `{ type: "tableau", titre, entetes, lignes }`.

- [ ] **Step 1: Tests qui échouent** (fixture : `resultatEssai()` modifiée localement, `ppri.elements` = B6 et R1 de `"ESSAI"`, B de `"AUTRE"` sans fiche, B5 sans `ppr` ; `entrees` = les entrées du test `plan_note` avec ce résultat, `entreesNR` = idem avec la seule zone NR de `"ESSAI"` ; `section(blocs, debut, fin)` = blocs entre deux `titre1` ; `reglement = (id) => (id === "ESSAI" ? FICHE_NOTE : null)`, `FICHE_NOTE` sur le modèle de Task 2 avec `nom: "Plan de prévention des risques d'inondation d'essai"`, `approbation: "approuvé le 1er janvier 2020"`, `lien: "https://exemple.fr/ppri.pdf"`, une obligation de B6 « Le premier plancher sera calé au-dessus de la cote d'implantation (art. 4) »)

```js
test("plan_note_reglements", () => {
  const blocs = planNote({ ...entrees, reglement });
  const inond = section(blocs, "3 – Risque inondation", "4 – Risque sismique");
  const textes = inond.map(texte).join("\n");
  assert.match(textes, /^Plan de prévention des risques d'inondation d'essai, approuvé le 1er janvier 2020\. Règlement : https:\/\/exemple\.fr\/ppri\.pdf\. Le règlement fait seul foi\.$/m);
  assert.match(textes, /Zone B6 : aléa modéré/);
  assert.deepEqual(inond.filter((b) => b.type === "tableau").map((b) => b.entetes.length), [3, 3]); // B6 puis R1, ordre des éléments
  assert.match(textes, /Zone bleue du PPR inondation, B5/); // B5 sans ppr : texte actuel
  assert.match(textes, /Zone bleue du PPR inondation, B/); // AUTRE sans fiche : texte actuel
  const n2 = inond.filter((b) => b.type === "puces").at(-1).items;
  assert.ok(n2.some((t) => /calé.*\(art\. 4\);$/.test(t)), "obligations de la fiche en n.2");
  assert.equal(new Set(n2).size, n2.length);
});
test("plan_note_reglement_sans_disposition", () => {
  // seule zone : NR de "ESSAI" (sens seulement)
  const inond = section(planNote({ ...entreesNR, reglement }), "3 – Risque inondation", "4 – Risque sismique");
  assert.ok(!inond.some((b) => b.type === "tableau"));
  assert.ok(inond.some((b) => b.type === "paragraphe" && b.texte === "Pas de disposition particulière relevée."));
});
```

Le titre du tableau est dans le bloc (`titre`), pas dans un bloc `legende`. Les tests `plan_note` existants passent sans retouche (éléments sans `ppr`).

- [ ] **Step 2: Vérifier l'échec** – Run: `node --test app/test/note.test.mjs` – Expected: FAIL sur les deux nouveaux tests.

- [ ] **Step 3: Implémenter**

`faitsEtDispositions(c, reglement)` sépare les éléments : ceux dont `reglement(e.ppr)` rend une fiche qui connaît `e.nom` sont regroupés par document (ordre de première apparition) ; les autres suivent le chemin actuel. Il rend `{ faits, dispositions, reference, documents }`, `documents` = `[{ entete, sens: string[], tableaux, obligations }]` avec `entete` = « <nom>, <approbation>. <lienLibelle> : <lien>. <reserve> » (une seule ponctuation finale par phrase), `sens` = « Zone <code> : <sens> ».

Dans `planNote`, pour une carte relevée : intitulé de carte, vue, puces des faits actuels (s'il y en a), puis pour chaque document : paragraphe `entete`, puces `sens`, blocs `tableau` ; puis la référence de la carte. En n.2 : obligations des documents puis contraintes actuelles, sans doublon ; liste vide → paragraphe « Pas de disposition particulière relevée. ».

- [ ] **Step 4: Vérifier** – Run: `node --test 'app/test/*.test.mjs'` – Expected: PASS.

- [ ] **Step 5: Commit** `Note : documents des PPR, tableaux des dispositions et obligations`

### Task 4: Word – bloc tableau

**Files:**
- Modify: `app/note-docx.js`
- Vérification : `/tmp/essai-docx/tableau.mjs` (hors dépôt ; `docx@9.16.2` y est installé)

**Interfaces:**
- Consumes: bloc `tableau` (Task 3).

- [ ] **Step 1: Script de vérification qui échoue** – `/tmp/essai-docx/tableau.mjs` importe `composerDocx` de `/home/claude/carto-projets/app/note-docx.js` et `* as docx` du `docx` local, compose `[{ type: "titre1", texte: "1 – Essai" }, { type: "tableau", titre: "Principales dispositions réglementaires de la zone B6 du PPRi d'essai", entetes: ["Sujet", "Dispositions générales (zones B1 à B6)", "Dispositions particulières (zone B6)"], lignes: [["Cote d'implantation", "Texte long… (art. 2)", "Texte (art. 4)"], ["Espaces verts", "", "Texte (art. 5)"]] }]`, écrit `tableau.docx`. Puis `python3 -c` avec python-docx vérifie : 1 tableau, 3 colonnes, 3 lignes, en-tête répété (`w:tblHeader`), 1re ligne en gras, le titre en style Caption juste avant le tableau.

Run: `cd /tmp/essai-docx && node tableau.mjs && python3 verif-tableau.py`
Expected: FAIL (aucun tableau dans le document).

- [ ] **Step 2: Implémenter** dans `composerDocx` : `Table`, `TableRow`, `TableCell`, `WidthType`, `BorderStyle`, `ShadingType` ; titre en paragraphe Caption avec `keepNext` ; largeur totale = largeur utile en twips (`PAGE.width - 2 * MARGE`), colonne 1 à 20 %, autres égales ; `tableHeader: true` sur la 1re ligne, fond `EDEDEA` ; bordures `single`, taille 4, couleur `B5B5B0` ; texte des cellules `size: 20` ; un paragraphe vide après le tableau (espacement).

- [ ] **Step 3: Vérifier** – Run: `cd /tmp/essai-docx && node tableau.mjs && python3 verif-tableau.py && soffice --headless --convert-to pdf tableau.docx >/dev/null && pdftoppm -r 60 -png tableau.pdf tableau` – Expected: PASS, puis regarder `tableau-1.png` (tableau sur la largeur, en-tête gris).

- [ ] **Step 4: Suite** – Run: `node --test 'app/test/*.test.mjs'` – Expected: PASS.

- [ ] **Step 5: Commit** `Word : tableaux des dispositions`

### Task 5: Fiche du PPRi de la basse vallée du Var

**Files:**
- Modify: `app/reglements-inondation.js`
- Test: `app/test/reglements.test.mjs` (test `fiches_reelles`)

**Interfaces:**
- Produces: fiche `BVV_IN_2013`, codes R0, R1, R2, R3, B1, B2, B3, B4, B5, B6, B5GA, B6GA, IGA, NR.

- [ ] **Step 1: Test qui échoue**

```js
const CODES_4A = { BVV_IN_2013: ["R0", "R1", "R2", "R3", "B1", "B2", "B3", "B4", "B5", "B6", "B5GA", "B6GA", "IGA", "NR"] };
test("fiches_reelles", () => {
  for (const [id, codes] of Object.entries(CODES_4A)) {
    const f = ficheReglement(id);
    assert.ok(f, `fiche ${id}`);
    assert.deepEqual(problemesFiche(f), [], id);
    for (const c of codes) assert.ok(f.zones[c], `${id} ${c}`);
  }
});
```

Run: `node --test app/test/reglements.test.mjs` – Expected: FAIL (`fiche BVV_IN_2013`).

- [ ] **Step 2: Sources** – dans le navigateur intégré : page du PPRi de la basse vallée du Var sur alpes-maritimes.gouv.fr (ou fiche Géorisques) ; retenir le règlement en vigueur (révision partielle du Grand Arénas et modifications comprises), l'adresse du PDF, les dates d'approbation, de révision et de modification (arrêtés). Texte extrait dans la page (pdf.js de jsDelivr si le PDF ne se lit pas autrement), par article, sans recopier de longs passages dans la conversation.

- [ ] **Step 3: Rédiger la fiche** : familles et sujets du règlement (sujets de la spec, plus remblais ou clôtures si le règlement les traite à part) ; sens de chaque zone ; dispositions générales et particulières résumées fidèlement, chacune avec son article ; obligations au futur. Zones GA et IGA : d'après la partie du règlement propre au Grand Arénas. NR : sens seulement si le règlement n'y fixe rien.

- [ ] **Step 4: Vérifier** – Run: `node --test 'app/test/*.test.mjs'` – Expected: PASS.

- [ ] **Step 5: Commit** `Fiche du PPRi de la basse vallée du Var`

### Task 6: Fiches des Paillons, du PAC des digues du Var et de Cagnes-sur-Mer

**Files:**
- Modify: `app/reglements-inondation.js`, `app/test/reglements.test.mjs` (`CODES_4A`)

**Interfaces:**
- Produces: fiches `NI_IN_1986` (R, B), `NI_IN_2023` (B ; `lienLibelle` « Cahier de recommandations », `reserve` « Seul le document de l'État fait foi. »), `CM_IN_2001` (R, B).

- [ ] **Step 1: Test qui échoue** – ajouter les trois documents à `CODES_4A`. Run: `node --test app/test/reglements.test.mjs` – Expected: FAIL (`fiche NI_IN_1986`).
- [ ] **Step 2: Sources** – comme Task 5, pour chaque document (pour le PAC : porter-à-connaissance de 2023, cahier de recommandations et levée partielle éventuelle, d'après les pages de la préfecture).
- [ ] **Step 3: Rédiger les trois fiches.**
- [ ] **Step 4: Vérifier** – Run: `node --test 'app/test/*.test.mjs'` – Expected: PASS.
- [ ] **Step 5: Commit** `Fiches des PPRi des Paillons et de Cagnes-sur-Mer, PAC des digues du Var`

### Task 7: Vérification dans le navigateur et guide

**Files:**
- Modify: `docs/guide.md` (une phrase sur les tableaux de règlements), `README.md` seulement si une phrase y décrit le contenu de la note.

- [ ] **Step 1** – Branche servie par jsDelivr `@<sha>` (méthode des lots 2 et 3) ; étude sur le Grand Arénas (zones B6 ou B6GA et PAC) : lire l'emprise, produire la note, capter le téléchargement, lire `word/document.xml` dans la page : présence des tableaux, du nom du PPRi, de la ligne du PAC sans « PPR inondation ».
- [ ] **Step 2** – Même chose sur un site en zone R ou B du PPRi de Cagnes-sur-Mer.
- [ ] **Step 3** – Rendu : note d'essai composée en local (`/tmp/essai-docx`, blocs de `planNote` avec les vraies fiches, sans vues) convertie par LibreOffice ; regarder les pages des tableaux.
- [ ] **Step 4** – Supprimer les études d'essai (IndexedDB `carto-etudes`) et `carto-projets.architecte`.
- [ ] **Step 5: Commit** `Guide : règlements des PPR inondation dans la note`
