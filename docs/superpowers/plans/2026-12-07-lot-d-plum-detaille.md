# Lot D : PLUm détaillé

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** La note dit, pour chaque prescription du PLUm, son repère, son objet et sa part de l'emprise, la range dans l'enjeu qu'elle concerne et date les objets relevés.

**Architecture:** Un module pur `app/plum.js` porte ce qui est propre au PLUm : champs utiles de chaque sous-couche, enjeu de chaque sous-couche, reports d'information, texte d'une prescription. `lirePlum` rend des prescriptions structurées. `syntheseEnjeux` les répartit : celles d'urbanisme restent sur la carte PLUm, les autres forment une carte « PLUm » sans vue dans leur enjeu. `planNote` écrit les lignes, les parts et les dates.

**Tech Stack:** JavaScript natif (modules ES), tests `node --test`.

**Spec:** audit « Audit de carto-projets : de l'emprise à la note d'enjeux » (lot D), https://claude.ai/artifact/BNsZi5JGK9rLxd9QiPu2AY, et les décisions ci-dessous.

## Décisions

Prises par l'utilisateur le 7 décembre 2026 :

- Les protections vertes urbaines (espaces verts identifiés, jardins d'intérêt majeur, alignements d'arbres, éléments de paysage) vont dans l'enjeu Biodiversité, avec les espaces boisés classés, zones humides, vallons et arbres remarquables.
- Les reports d'information du PLUm qui doublent une carte dédiée (zones rouges et bleues des PPR, PEB, submersion marine) ne sont cités, dans leur enjeu, que si la carte dédiée ne relève rien ou est injoignable ; sinon ils sont omis.

Prises à l'exécution (à signaler à l'utilisateur) :

- Répartition par sous-couche, vérifiée sur le service le 7 décembre 2026 :
  - eau : 46 ;
  - biodiversité : 24, 35, 68, 71, 72, 73, 74, 75, 76, 77, 78, 79 ;
  - patrimoine : 20, 67 ;
  - reports : 2 (PSMV) → carte `spr` ; 3 → carte `peb` ; 83 → carte `submersion` ; 95 et 96 selon le préfixe du champ TXT : PPRI → `ppri`, PPRIF → `pprif`, PPRMVT → `pprmvt`, PPRS → `pprsismique`, PPRA → enjeu `sols`, sans carte dédiée (toujours cité) ;
  - le reste en urbanisme, sous-couches inconnues comprises.
- Nom d'une prescription : champ LIBELLE sans sa fin « - Indiqué à titre informatif… » (sous-couches 95 et 96), à défaut le nom de la sous-couche ; sous-couche 0 : « Hauteur NGF portée au plan » ; une paire de guillemets droits devient une paire de guillemets anglais.
- Repère : champ TXT, sauf sigle en capitales (`/^[A-Z_]+$/` : EBC, LIC, MRBV…) ; un repère tout en chiffres s'écrit « n° 61 ».
- Détails : champs LIB_VAL1 et LIB_VAL2 des seules sous-couches où ils varient d'un objet à l'autre (table `DETAILS`), cités tels quels entre guillemets ; une valeur de 80 caractères, limite du champ, est suivie de « … ». Sous-couches 43 et 60 : seulement les valeurs chiffrées.
- Bénéficiaire des emplacements réservés : la donnée ne porte qu'un code (« 04 », « 55 »), non repris.
- Part de l'emprise : prescriptions surfaciques seulement, même seuil « en limite » que le lot C.
- Date : champ DATVALID (standard CNIG : date de la dernière validation de l'objet) ; la phrase de référence donne la plus récente des objets relevés d'une carte (un objet en plusieurs polygones ne garde que sa date la plus récente : une plage serait fausse).

Hors lot : longueur des prescriptions linéaires dans l'emprise, dispositions propres à chaque type de prescription (emplacement réservé, espace boisé classé…), vues du PLUm filtrées (lot E).

## Global Constraints

- Français, sans tiret cadratin ni emoji ; « couches » = données, « calques » = ce qui s'allume.
- Modules purs sans ArcGIS ni réseau pour `plum.js`, `enjeux.js`, `note.js`.
- Aucune requête de plus : l'identify du PLUm rend déjà tous les champs.
- Modifications chirurgicales : la fiche du point et le panneau des études gardent leur mise en page, seul le texte des lignes change.

## Review Focus

1. Objet sans attribut (LIBELLE, TXT, LIB_VAL absents ou « Null », « <Nul> », espaces) : nom de la sous-couche seul, sans exception.
2. Sous-couche inconnue (service renuméroté ou complété) : urbanisme, nom seul.
3. Même prescription en plusieurs objets (dix marges de recul) : une ligne, aires sommées, une aire inconnue rend la somme inconnue.
4. Report dont la carte dédiée a relevé : omis partout, urbanisme compris ; PLUm injoignable : aucun enjeu modifié.
5. DATVALID vide ou mal formé : ignoré ; aucune date valide : pas de mention de date.

---

### Task 1 : module `app/plum.js`

**Files:**
- Create: `app/plum.js`
- Test: `app/test/plum.test.mjs`

**Interfaces:**
- Produces:
  - `lirePrescription(couche: number, nomCouche: string, attributs: object) -> { couche, nom, code, details: string[], date: string | null }` (`date` : « AAAAMMJJ » valide, sinon null) ;
  - `enjeuPrescription({ couche, code }) -> { enjeu: string, carte?: string | null }` (`carte` présent pour un report : identifiant de la carte dédiée, ou null sans carte) ;
  - `textePrescription({ nom, code, details }) -> string` : « Nom (repère) : « détail » ; « détail » » avec espaces insécables ;
  - `clePrescription(p) -> string` : couche, nom, code et détails.

- [ ] **Step 1 : tests** `prescription_lue`, `prescription_sans_attribut`, `prescription_enjeu`, `prescription_texte` :

```js
const a = (o) => ({ LIBELLE: "Null", TXT: "Null", LIB_VAL1: "Null", LIB_VAL2: "Null", DATVALID: "Null", ...o });
// prescription_lue
assert.deepEqual(lirePrescription(5, "Emplacement réservé voirie et équipement public (surfacique)", a({ LIBELLE: "Emplacement réservé voirie et équipement public", TXT: "V090", LIB_VAL1: "ELARGISSEMENT DU BOULEVARD DU MERCANTOUR A 45 METRES", LIB_VAL2: "Emplacement réservé Voirie", DATVALID: "20231130" })),
  { couche: 5, nom: "Emplacement réservé voirie et équipement public", code: "V090", details: ["ELARGISSEMENT DU BOULEVARD DU MERCANTOUR A 45 METRES"], date: "20231130" });
assert.deepEqual(lirePrescription(74, "Espaces Boisés Classés", a({ LIBELLE: "Espaces Boisés Classés", TXT: "EBC", LIB_VAL1: "Protection des espaces boisés", LIB_VAL2: "Espaces boisés ou naturels", DATVALID: "20191025" })),
  { couche: 74, nom: "Espaces Boisés Classés", code: "", details: [], date: "20191025" });
assert.equal(lirePrescription(96, "Risques modérés (bleus)", a({ LIBELLE: "Risques modérés liés aux PPR - Indiqué à titre informatif - Se reporter aux SUP", TXT: "PPRI-B", LIB_VAL1: "ZONE BLEUE", LIB_VAL2: "PPRI Basse Vallée du Var : M1 du 05/01/2014" })).nom, "Risques modérés liés aux PPR");
// valeur à la limite du champ (80 caractères) : suivie de « … » ; espaces doubles réduits
assert.deepEqual(lirePrescription(53, "x", a({ LIBELLE: "Périmètre de mixité sociale", TXT: "PMS", LIB_VAL1: "A".repeat(80) })).details, ["A".repeat(80) + "…"]);
assert.deepEqual(lirePrescription(70, "x", a({ LIBELLE: "Dégagement de vue", TXT: "DEGVUE", LIB_VAL1: "Cyrnos", LIB_VAL2: "Pente de  10%" })).details, ["Cyrnos", "Pente de 10%"]);
// 43 et 60 : valeurs chiffrées seulement
assert.deepEqual(lirePrescription(43, "x", a({ LIBELLE: "Périmètre de hauteur maximale des constructions", TXT: "R+1", LIB_VAL2: "hauteurs maximales graphiques" })).details, []);
assert.deepEqual(lirePrescription(43, "x", a({ LIBELLE: "H", TXT: "20 m", LIB_VAL2: "Possibilité 20m sur 25% emprise." })).details, ["Possibilité 20m sur 25% emprise."]);
// prescription_sans_attribut
assert.deepEqual(lirePrescription(19, "Marge de recul en bordure de voie", {}), { couche: 19, nom: "Marge de recul en bordure de voie", code: "", details: [], date: null });
assert.deepEqual(lirePrescription(19, "Marge", undefined), { couche: 19, nom: "Marge", code: "", details: [], date: null });
assert.deepEqual(lirePrescription(0, "Hauteur_NGF_(SLV)", { LIB_VAL1: "5.30" }), { couche: 0, nom: "Hauteur NGF portée au plan", code: "", details: ["5.30"], date: null });
assert.deepEqual(lirePrescription(120, "Couche nouvelle", a({ TXT: "<Nul>", LIB_VAL1: "valeur", DATVALID: "2019" })), { couche: 120, nom: "Couche nouvelle", code: "", details: [], date: null });
// prescription_enjeu
assert.deepEqual(enjeuPrescription({ couche: 46, code: "" }), { enjeu: "eau" });
for (const c of [24, 35, 68, 71, 72, 73, 74, 75, 76, 77, 78, 79]) assert.deepEqual(enjeuPrescription({ couche: c, code: "" }), { enjeu: "biodiversite" });
for (const c of [2, 20, 67]) assert.deepEqual(enjeuPrescription({ couche: c, code: "" }), { enjeu: "patrimoine" });
assert.deepEqual(enjeuPrescription({ couche: 5, code: "V090" }), { enjeu: "urbanisme" });
assert.deepEqual(enjeuPrescription({ couche: 120, code: "" }), { enjeu: "urbanisme" });
assert.deepEqual(enjeuPrescription({ couche: 3, code: "Zone C" }), { enjeu: "nuisances", carte: "peb" });
assert.deepEqual(enjeuPrescription({ couche: 83, code: "" }), { enjeu: "inondation", carte: "submersion" });
assert.deepEqual(enjeuPrescription({ couche: 96, code: "PPRI-B" }), { enjeu: "inondation", carte: "ppri" });
assert.deepEqual(enjeuPrescription({ couche: 95, code: "PPRIF-R" }), { enjeu: "incendie", carte: "pprif" });
assert.deepEqual(enjeuPrescription({ couche: 96, code: "PPRMVT-B" }), { enjeu: "sols", carte: "pprmvt" });
assert.deepEqual(enjeuPrescription({ couche: 96, code: "PPRS-B" }), { enjeu: "sismique", carte: "pprsismique" });
assert.deepEqual(enjeuPrescription({ couche: 95, code: "PPRA-R" }), { enjeu: "sols", carte: null });
assert.deepEqual(enjeuPrescription({ couche: 95, code: "AUTRE" }), { enjeu: "urbanisme" });
// chaque enjeu et chaque carte cités existent
// (ENJEUX de enjeux.js : tout enjeu rendu est un id d'ENJEUX, toute carte est dans les cartes de cet enjeu)
// prescription_texte
assert.equal(textePrescription({ nom: "Emplacement réservé", code: "V090", details: ["ELARGISSEMENT A 45 METRES"] }), "Emplacement réservé (V090) : « ELARGISSEMENT A 45 METRES »");
assert.equal(textePrescription({ nom: "Patrimoine bâti remarquable", code: "61", details: [] }), "Patrimoine bâti remarquable (n° 61)");
assert.equal(textePrescription({ nom: "Dégagement de vue", code: "", details: ["Cyrnos", "Pente de 10%"] }), "Dégagement de vue : « Cyrnos » ; « Pente de 10% »");
assert.equal(textePrescription({ nom: "Espaces Boisés Classés", code: "", details: [] }), "Espaces Boisés Classés");
```

- [ ] **Step 2 : lancer, constater l'échec** (`node --test app/test/plum.test.mjs` : module absent).
- [ ] **Step 3 : écrire `app/plum.js`.** Table `DETAILS` (sous-couche → champs gardés) : `0:[1], 3:[1], 4:[1], 5:[1], 6:[1,2], 14:[1], 24:[1], 28:[1], 36:[1,2], 37:[2], 38:[2], 39:[1,2], 40:[2], 41:[2], 43:[2], 44:[2], 49:[1], 51:[1], 53:[1], 55:[1], 60:[2], 70:[1,2], 71:[1], 72:[1], 75:[1], 76:[1], 80:[1], 81:[1], 95:[1,2], 96:[1,2]`. Une valeur vide, « Null », « <Nul> », égale au nom, au repère ou à un détail déjà gardé (sans casse), ou « zone rouge » / « zone bleue » seule, est écartée.
- [ ] **Step 4 : lancer, constater le succès.**
- [ ] **Step 5 : commit.**

### Task 2 : `lirePlum` rend des prescriptions structurées

**Files:**
- Modify: `app/lecture.js` (`lirePlum`), `app/fiche.js` (`rubriquesPlum`), `app/etudes.js` (`lignesCarte`)
- Test: `app/test/lecture.test.mjs`, `app/test/lecture-emprise.test.mjs`, `app/test/fiche.test.mjs`, `app/test/etudes.test.mjs`

**Interfaces:**
- Consumes: `lirePrescription`, `clePrescription`, `textePrescription`.
- Produces: `lirePlum(json, mesurer?) -> { zones: [{ code, libelle, url, date, aire? }], prescriptions: [{ couche, nom, code, details, date, aire? }] }` ; prescriptions dans l'ordre des sous-couches, une par clé ; `date` : la plus récente du groupe ; `aire` (lecture mesurée, objets surfaciques) sommée, inconnue dès qu'un polygone n'est pas mesuré ; absente pour une prescription sans polygone.

- [ ] **Step 1 : tests.** `lire_plum` attend les objets ; nouveau `lire_plum_prescriptions` :

```js
const p = (layerId, layerName, attributes, geometry) => ({ layerId, layerName, attributes, ...(geometry ? { geometry } : {}) });
const er = (txt, date) => p(5, "ER (surfacique)", { LIBELLE: "Emplacement réservé", TXT: txt, LIB_VAL1: "Voie nouvelle", DATVALID: date }, { rings: [[[0, 0]]] });
const mesurer = (g) => (g.rings ? { aire: 100, distance: 0 } : { distance: 0 });
const r = lirePlum({ results: [er("V1", "20191025"), er("V1", "20260727"), er("V2", "20191025"),
  p(19, "Marge de recul", {}, { paths: [[[0, 0], [1, 1]]] }), p(19, "Marge de recul", {})] }, mesurer);
assert.deepEqual(r.prescriptions, [
  { couche: 5, nom: "Emplacement réservé", code: "V1", details: ["Voie nouvelle"], date: "20260727", aire: 200 },
  { couche: 5, nom: "Emplacement réservé", code: "V2", details: ["Voie nouvelle"], date: "20191025", aire: 100 },
  { couche: 19, nom: "Marge de recul", code: "", details: [], date: null },
]);
// un polygone non mesuré rend l'aire du groupe inconnue
const casse = lirePlum({ results: [er("V1", ""), { ...er("V1", ""), geometry: { rings: null } }] }, (g) => (g.rings ? { aire: 100 } : {}));
assert.ok("aire" in casse.prescriptions[0] && casse.prescriptions[0].aire === undefined);
// sans mesure : pas de champ aire
assert.ok(!("aire" in lirePlum({ results: [er("V1", "")] }).prescriptions[0]));
// zone : date portée
assert.equal(lirePlum({ results: [{ layerId: 25, attributes: { LIBELLE: "UEl", LIBELONG: "", URLFIC: "", DATVALID: "20221006" } }] }).zones[0].date, "20221006");
```

Fiche et panneau : la ligne d'une prescription est `textePrescription(p)` (tests `fiche` et `etudes` mis à jour avec des objets).

- [ ] **Step 2 : échec constaté.**
- [ ] **Step 3 : implémentation.**
- [ ] **Step 4 : succès, suite entière verte.**
- [ ] **Step 5 : commit.**

### Task 3 : répartition par enjeu

**Files:**
- Modify: `app/enjeux.js` (`syntheseEnjeux`), `app/note.js` (`vuesNote`)
- Test: `app/test/enjeux.test.mjs`, `app/test/note.test.mjs`

**Interfaces:**
- Consumes: `enjeuPrescription`.
- Produces: dans `syntheseEnjeux`, la carte `plum` d'urbanisme ne garde que ses prescriptions d'urbanisme ; tout autre enjeu qui reçoit des prescriptions gagne, en dernière carte, `{ id: "plum", nom: "PLUm", etat: "releve", couverture: null, resultat: { zones: [], prescriptions }, sansVue: true, report: boolean }` (`report` : carte faite de reports d'information). `vuesNote` saute les cartes `sansVue`.

- [ ] **Step 1 : test `synthese_prescriptions_reparties`** : EBC (74) → biodiversité relevée par la seule carte PLUm ; nappes (46) → eau ; report PPRI-B omis quand `ppri` relève, cité (carte `report: true`) quand `ppri` ne relève rien ou est en erreur ; PPRA-R cité dans `sols` ; urbanisme ne garde que l'emplacement réservé ; PLUm en erreur : aucun enjeu ne gagne de carte ; `vuesNote` ne rend qu'une vue `plum`.
- [ ] **Step 2 : échec constaté.**
- [ ] **Step 3 : implémentation.**
- [ ] **Step 4 : succès, suite entière verte.**
- [ ] **Step 5 : commit.**

### Task 4 : la note

**Files:**
- Modify: `app/note.js` (`faitsEtDispositions`, `planNote`), `docs/guide.md`
- Test: `app/test/note.test.mjs`

**Interfaces:**
- Consumes: `textePrescription`, les cartes de la tâche 3.

Textes :
- fait d'une prescription : `textePrescription(p)`, suivi de « , 12 % de l'emprise » ou « , en limite de l'emprise » quand elle est mesurée ; plus de préfixe « Prescription : » ;
- titre de la carte : « PLUm : » ; carte de reports : « PLUm, report à titre informatif : » ; aucune vue pour une carte `sansVue` ;
- synthèse et constat : noms entre guillemets, suivis de « au PLUm » hors urbanisme, s'il y a au plus trois noms distincts, sinon « N prescriptions (ou informations) du PLUm » ; reports : « report du PLUm, « nom » (repère) » ;
- prescriptions de même nom qui n'ont qu'un repère (ni détail ni part) : une ligne, repères réunis (« n° 7, 61 et 68 ») ;
- dispositions : inchangées pour les zones ; prescriptions (hors périmètre d'information de la sous-couche 1) : une → « Le projet devra prendre en compte la prescription « nom » du PLUm », plusieurs → « … les prescriptions du PLUm relevées au n.1 », sans nombre ; reports : « Le périmètre reporté au PLUm à titre informatif sera vérifié sur le document d'origine » (pluriel : « Les périmètres reportés … seront vérifiés sur les documents d'origine ») ;
- référence : la phrase actuelle, suivie de « ; validation la plus récente des objets relevés : 27 juillet 2026 » ;
- sources : quand un détail de prescription est cité, « Les intitulés des prescriptions du PLUm sont repris de la donnée, limitée à 80 caractères par champ : le règlement et les documents graphiques font foi. » ; la phrase sur les parts compte aussi les prescriptions mesurées.

- [ ] **Step 1 : test `plan_note_plum_detaille`** sur une synthèse issue de `syntheseEnjeux` (zones UEl 75 %, emplacement réservé V090 mesuré à 12 %, marge de recul, EBC à 0,5 %, nappes, report PPRI-B avec `ppri` vide) : chaque texte ci-dessus, section Biodiversité sans vue, numéro de section juste dans la disposition, dates.
- [ ] **Step 2 : échec constaté.**
- [ ] **Step 3 : implémentation ; guide mis à jour (passage « PLUm détaillé (lot D) »).**
- [ ] **Step 4 : succès, suite entière verte ; note d'essai rendue en PDF et relue.**
- [ ] **Step 5 : commit.**
