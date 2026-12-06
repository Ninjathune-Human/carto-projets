# Lot 1, études et emprise : plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Vue « Études » : créer, rouvrir, modifier, supprimer, exporter et importer des études ; définir leur emprise par dessin ou par parcelles cadastrales.

**Architecture:** Logique pure dans `app/etude.js` (modèle, géométrie plane, fichier, stock). Requêtes au cadastre dans `app/lecture.js`. Dessin de l'emprise et réunion des parcelles dans `app/carte.js` (SDK). Panneau de la vue dans `app/etudes.js` (DOM, testable avec le DOM factice). `app/app.js` relie le tout : vues, toucher de la carte, stock, fichiers.

**Tech Stack:** JavaScript natif (modules ES), ArcGIS Maps SDK 5.2 (`geometry/operators/unionOperator.js`), IndexedDB, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-06-note-enjeux-design.md` (lot 1)

## Global Constraints

- Textes en français, sans tiret cadratin. PC, iPad, iPhone ; souris, toucher, stylet ; cibles de 44 px ; clavier ; thème sombre.
- Commandes à place fixe : le segment « Études » s'ajoute après « Cartes » ; « Modifier l'emprise » devient « Terminer » au même endroit.
- Base IndexedDB `carto-etudes` (via `supportIndexedDB`), distincte de `carto-projets`.
- Réglages de l'architecte : clé `carto-projets.architecte` du stockage local.
- Fichier d'étude : JSON `{ type: "carto-projets/etude", format: 1, etude, reglages }`, extension `.etude.json`.
- Cadastre : `https://cartes.nicecotedazur.org/heberge2/rest/services/Cadastre/Cadastre/MapServer`, sous-couche 8 ; champs `CODEIDENT` (identifiant), `CCODEP` + `CCOCOM` (code INSEE), `SECT_CAD` (section, à rogner), `PARCELLE` (numéro), `SURFACE` (contenance en m²).
- Nom de commune : `https://geo.api.gouv.fr/communes/<code>?fields=nom` (accès vérifié depuis le site publié) ; en échec, le code INSEE.
- Hors de la modification d'emprise, le toucher de la carte garde son comportement actuel (fiche).
- Commande de test : `node --test 'app/test/*.test.mjs'` (171 verts au départ).

## Review Focus

1. Polygone qui se recoupe : jamais fermé ; un message le dit ; le dernier sommet reste annulable.
2. Fichier d'étude corrompu, d'un autre type ou d'un format futur : refusé avec un message, rien d'écrasé.
3. Stockage refusé (navigation privée) : l'appli reste utilisable, l'étude vit le temps de la session, un message le dit une fois.
4. Toucher d'une zone sans parcelle (mer, voirie) en mode Parcelles : rien ne change, pas d'erreur.
5. Changer de vue ou replier l'étude pendant la modification : la modification se termine, la fiche du point revient.

---

### Task 1 : Modèle d'étude, géométrie plane et fichier (`app/etude.js`)

**Files:** Create `app/etude.js`, `app/test/etude.test.mjs`.

**Interfaces (Produces):**
- `nouvelleEtude({ id, maintenant }) -> Etude` : `{ id, nom: "Nouvelle étude", client: "", adresse: "", communes: [], programme: "", mode: "dessin", emprise: [], sommets: [], parcelles: [], creee, modifiee, dossier: null }` ; `communes` : `[{ code, nom }]` ; `emprise` : anneaux `[[x, y], …]` fermés, Lambert 93 ; `sommets` : polygone en cours de dessin ; `parcelles` : `[{ ident, section, numero, commune, contenance, anneaux }]` ; dates ISO.
- `surfaceAnneaux(anneaux) -> number` (m², valeur absolue de la somme des aires signées).
- `seRecoupe(sommets) -> boolean` : vrai si deux côtés non adjacents du polygone fermé se coupent.
- `basculerParcelle(parcelles, parcelle) -> parcelles` (nouveau tableau ; retire si `ident` présent, sinon ajoute).
- `codesCommunes(parcelles) -> string[]` (codes INSEE distincts, dans l'ordre d'apparition).
- `contenanceTotale(parcelles) -> number`.
- `versFichier(etude, reglages) -> string` ; `depuisFichier(texte) -> { etude, reglages }` (lève `Error` au message en français si le JSON, le type, le format ou la géométrie ne vont pas).
- `nomFichierEtude(etude) -> string` (caractères interdits des noms de fichier remplacés par « - », vide → « etude »).

- [ ] **Step 1 : tests qui échouent** (`etude_modele`, `etude_geometrie`, `etude_fichier`)

```js
test("etude_modele", () => {
  const e = nouvelleEtude({ id: "e1", maintenant: "2026-12-06T10:00:00.000Z" });
  assert.deepEqual([e.nom, e.mode, e.emprise, e.parcelles, e.dossier, e.creee, e.modifiee], ["Nouvelle étude", "dessin", [], [], null, "2026-12-06T10:00:00.000Z", "2026-12-06T10:00:00.000Z"]);
  const p1 = { ident: "060088KX0135", section: "KX", numero: 135, commune: "06088", contenance: 366, anneaux: [] };
  const p2 = { ident: "060149AB0012", section: "AB", numero: 12, commune: "06149", contenance: 1000, anneaux: [] };
  let ps = basculerParcelle([], p1); ps = basculerParcelle(ps, p2);
  assert.deepEqual(ps.map(p => p.ident), ["060088KX0135", "060149AB0012"]);
  assert.deepEqual(codesCommunes(ps), ["06088", "06149"]);
  assert.equal(contenanceTotale(ps), 1366);
  assert.deepEqual(basculerParcelle(ps, { ...p1 }).map(p => p.ident), ["060149AB0012"]);
});

test("etude_geometrie", () => {
  const carre = [[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]];
  const trou = [[2, 2], [8, 2], [8, 8], [2, 8], [2, 2]];
  assert.equal(surfaceAnneaux([carre]), 100);
  assert.equal(surfaceAnneaux([carre, trou]), 64);
  assert.equal(seRecoupe([[0, 0], [10, 0], [10, 10], [0, 10]]), false);
  assert.equal(seRecoupe([[0, 0], [10, 10], [10, 0], [0, 10]]), true, "nœud papillon");
  assert.equal(seRecoupe([[0, 0], [10, 0], [5, 5]]), false);
});

test("etude_fichier", () => {
  const e = { ...nouvelleEtude({ id: "e1", maintenant: "2026-12-06T10:00:00.000Z" }), nom: "Villa : Martin/2", emprise: [[[0, 0], [0, 1], [1, 1], [0, 0]]] };
  const r = { nom: "A. Dupont", agence: "", adresse: "", telephone: "", courriel: "", logo: "" };
  const lu = depuisFichier(versFichier(e, r));
  assert.deepEqual(lu, { etude: e, reglages: r });
  assert.equal(nomFichierEtude(e), "Villa - Martin-2.etude.json");
  assert.equal(nomFichierEtude({ nom: "  " }), "etude.etude.json");
  assert.throws(() => depuisFichier("{"), /illisible/);
  assert.throws(() => depuisFichier(JSON.stringify({ type: "autre", format: 1 })), /pas une étude/);
  assert.throws(() => depuisFichier(JSON.stringify({ type: "carto-projets/etude", format: 2, etude: e })), /plus récente/);
  assert.throws(() => depuisFichier(JSON.stringify({ type: "carto-projets/etude", format: 1, etude: { ...e, emprise: [[["a", 1]]] } })), /illisible/);
});
```

- [ ] **Step 2 : les lancer** : `node --test app/test/etude.test.mjs` ; attendu : échec, module absent.
- [ ] **Step 3 : écrire `app/etude.js`** (intersection de segments par orientations ; côtés adjacents ignorés, le premier et le dernier compris).
- [ ] **Step 4 : relancer** : verts.
- [ ] **Step 5 : commit** `Études : modèle, géométrie plane et fichier`.

### Task 2 : Stock des études et réglages de l'architecte

**Files:** Modify `app/etude.js`, `app/test/etude.test.mjs`.

**Interfaces (Produces):**
- `creerStockEtudes(support) -> { lister(), enregistrer(etude), supprimer(id) -> etude|null }` ; `support` : `{ tout, ecrire, effacer }` de `stock.js` (`supportMemoire`, `supportIndexedDB("carto-etudes")`) ; `lister` trie par `modifiee` décroissante puis `id`.
- `CLE_REGLAGES = "carto-projets.architecte"`, `reglagesMemorises(stockage) -> { nom, agence, adresse, telephone, courriel, logo }` (chaînes, vides par défaut ; illisible ou refusé → vides), `memoriserReglages(stockage, reglages) -> boolean` (faux si refusé).

- [ ] **Step 1 : tests qui échouent** (`stock_etudes`, `reglages_architecte`) : trois études enregistrées dans le désordre de `modifiee` → `lister` dans l'ordre décroissant ; `enregistrer` d'un même `id` remplace ; `supprimer` rend l'étude puis `null` ; réglages : absent → six chaînes vides, aller-retour, JSON illisible → vides, `setItem` qui lève → `memoriserReglages` rend `false` sans lever.
- [ ] **Step 2 : les lancer** : échecs.
- [ ] **Step 3 : écrire** sur le modèle de `creerStock` et de `calquesMemorises`.
- [ ] **Step 4 : relancer** : verts.
- [ ] **Step 5 : commit** `Études : stock et réglages de l'architecte`.

### Task 3 : Parcelles du cadastre et nom des communes (`app/lecture.js`)

**Files:** Modify `app/lecture.js`, `app/test/lecture.test.mjs`.

**Interfaces (Produces):**
- `requeteParcelleGeo([x, y]) -> string` : query de la sous-couche 8 au point, `outFields=CODEIDENT,CCODEP,CCOCOM,SECT_CAD,PARCELLE,SURFACE`, `returnGeometry=true`, `outSR=2154`.
- `lireParcelleGeo(json) -> parcelle | null` : première entité → `{ ident: CODEIDENT sans espaces, section: SECT_CAD rognée, numero: PARCELLE, commune: CCODEP + CCOCOM, contenance: SURFACE (nombre ou null), anneaux: geometry.rings }` ; sans entité ou sans géométrie → `null` ; réponse en erreur → lève.
- `requeteParcellesCoupees(anneaux) -> string` : même query avec la géométrie polygonale (`geometryType=esriGeometryPolygon`, `geometry` = JSON `{ rings, spatialReference: { wkid: 2154 } }`), `returnGeometry=false`.
- `lireParcellesCoupees(json) -> parcelle[]` (même forme, `anneaux: []`).
- `async nomCommune(fetchFn, code) -> string` : `geo.api.gouv.fr`, champ `nom` ; tout échec → `code`.

- [ ] **Step 1 : tests qui échouent** (`parcelle_geo`, `parcelles_coupees`, `nom_commune`) : paramètres des deux adresses (`returnGeometry`, `outSR`, `outFields`, `geometryType`, `geometry` relu en JSON) ; `lireParcelleGeo` sur l'entité réelle relevée le 6 décembre 2026 (`CODEIDENT "060088   KX0135"`, `CCODEP "06"`, `CCOCOM "088"`, `SECT_CAD "   KX"`, `PARCELLE 135`, `SURFACE 366`) → `{ ident: "060088KX0135", section: "KX", numero: 135, commune: "06088", contenance: 366, anneaux }` ; `{ features: [] }` → `null` ; `{ error: {} }` → lève ; `nomCommune` : réponse `{ nom: "Nice" }` → « Nice », HTTP 404 et réseau en échec → « 06088 ».
- [ ] **Step 2 : les lancer** : échecs.
- [ ] **Step 3 : écrire** les cinq fonctions.
- [ ] **Step 4 : suite complète** : verts.
- [ ] **Step 5 : commit** `Cadastre : parcelle au point avec géométrie, parcelles coupées, nom de commune`.

### Task 4 : Emprise sur la carte (`app/carte.js`)

**Files:** Modify `app/carte.js` (import de `geometry/operators/unionOperator.js`, couche, fonctions rendues), `docs/guide.md` plus tard (Task 6).

**Interfaces (Produces, dans l'objet rendu par `creerCarte`):**
- `tracerEmprise({ anneaux, sommets, parcelles, edition })` : couche graphique « Emprise » posée juste au-dessus du repère (sous le voile) ; `anneaux` : contour rouge `#d32f2f` 2 px sans aplat ; `parcelles` : aplat rouge à 15 % ; `sommets` (dessin en cours) : ligne pointillée et points de 9 pt, le premier sommet cerclé quand `edition` ; appel sans argument : tout effacer.
- `reunirAnneaux(listeAnneaux) -> anneaux` : réunion (unionOperator) de polygones Lambert 93 ; liste vide → `[]`.
- `versEcran([x, y]) -> [px, py]` (vue.toScreen) pour la détection du premier sommet.

- [ ] **Step 1 : écrire** la couche et les trois fonctions ; documenter dans le commentaire de `creerCarte`.
- [ ] **Step 2 : suite complète** (aucun test ne doit casser) ; vérification au navigateur en Task 6.
- [ ] **Step 3 : commit** `Carte : tracé de l'emprise et réunion des parcelles`.

### Task 5 : Vue « Études » (`app/etudes.js`, `index.html`, `app/app.css`, `app/app.js`)

**Files:** Create `app/etudes.js`, `app/test/etudes.test.mjs` ; Modify `index.html`, `app/app.css`, `app/app.js`.

**Interfaces:**
- Produces : `creerPanneauEtudes(conteneur, actions) -> { rendre(etat) }`. `etat` : `{ etudes, ouverte: id|null, edition: boolean, reglages, resumes: { [id]: texte } }`. `actions` : `nouvelle()`, `ouvrir(id|null)`, `champ(id, nom, valeur)`, `mode(valeur)`, `edition()`, `annuler()`, `effacer()`, `exporter(id)`, `importer(fichier)`, `supprimer(id)`, `reglage(nom, valeur)`, `logo(fichier)`.
- Structure : en tête « + Nouvelle étude » et « Importer » (input fichier caché, `accept=".json,application/json"`) ; une ligne par étude : bouton `aria-expanded` + `aria-controls` avec nom et résumé (« commune · MM/AAAA ») et chevron (même mécanisme que les sections des cartes) ; corps de l'étude ouverte : champs Nom, Client, Adresse, Commune(s), Programme (textarea) ; segment Emprise ( Dessiner | Parcelles ) ; bouton « Modifier l'emprise » / « Terminer » (`aria-pressed`) ; « Annuler » et « Effacer » visibles en modification seulement, juste sous lui ; ligne de résumé de l'emprise (`resumes[id]`) ; « Exporter » et « Supprimer ». En pied, section repliable « Vos coordonnées » : Nom, Agence, Adresse, Téléphone, Courriel, Logo (input image).
- Consumes : Task 1 à 4.

- [ ] **Step 1 : tests qui échouent** (`panneau_etudes`, DOM factice de `panneau.test.mjs` étendu au besoin) : deux études, aucune ouverte → deux lignes repliées, `aria-expanded="false"` ; clic sur une ligne → `actions.ouvrir(id)` ; étude ouverte sans modification → bouton « Modifier l'emprise », `aria-pressed="false"`, Annuler et Effacer cachés ; `edition: true` → libellé « Terminer », `aria-pressed="true"`, Annuler et Effacer visibles, et le bouton reste à la même position parmi les enfants du corps ; saisie dans Nom → `actions.champ(id, "nom", valeur)` ; résumé affiché tel que fourni.
- [ ] **Step 2 : les lancer** : échecs.
- [ ] **Step 3 : écrire `app/etudes.js`**.
- [ ] **Step 4 : relancer** : verts.
- [ ] **Step 5 : brancher dans `app.js`** :
  - segment `vue-etudes` « Études » après « Cartes » ; `montrerVue` gère trois vues (`#etudes` montré seul pour Études) ; quitter la vue Études termine la modification ;
  - stock `creerStockEtudes(supportIndexedDB("carto-etudes"))`, repli en mémoire si IndexedDB est refusé (message unique) ; enregistrement à chaque changement (champs : après 400 ms sans frappe) ;
  - ouvrir une étude : tracer son emprise, cadrer dessus (si elle en a une) ; replier : effacer le tracé, terminer la modification ;
  - toucher de la carte en modification, mode Dessiner : si le point touché est à moins de 22 px (écran) du premier sommet et que `sommets.length >= 3`, fermer (refus et message si `seRecoupe`) : `emprise = [sommets + premier]`, `sommets = []`, parcelles coupées relevées (`requeteParcellesCoupees`), communes complétées (`nomCommune`), surface = `surfaceAnneaux` ; sinon ajouter le sommet ;
  - mode Parcelles : `requeteParcelleGeo` au point ; parcelle trouvée → `basculerParcelle`, `emprise = reunirAnneaux(parcelles.map(p => p.anneaux))`, communes complétées ; rien trouvé → rien ;
  - hors modification : le toucher garde le code actuel (fiche) ;
  - Annuler : dernier sommet retiré (dessin) ou dernière parcelle retirée (parcelles) ; Effacer : emprise, sommets et parcelles vidés ; changer de mode vide l'emprise après le bandeau « Emprise effacée » avec Annuler ;
  - résumé : parcelles → « LA 51, LA 52 · 1 492 m² » (contenance totale) ; dessin → « 1 492 m² · LA 51, LA 52 » (surface du polygone, parcelles coupées) ; rien → « Pas d'emprise » ;
  - Exporter : Blob `application/json`, nom `nomFichierEtude`, lien de téléchargement ; Importer (bouton, ou fichier `.etude.json` déposé sur la page) : `depuisFichier`, même `id` → remplacée avec bandeau « remplacée » et Annuler ; réglages repris s'ils sont vides sur l'appareil ; erreur → message ;
  - Supprimer : bandeau « supprimée » avec Annuler (comme les projets) ;
  - réglages : `memoriserReglages` à chaque saisie ; logo réduit à 600 px de côté au plus (canvas), gardé en data URL PNG.
- [ ] **Step 6 : styles `app.css`** : liste et corps d'étude dans l'esprit des sections des cartes ; champs à 44 px de haut au moins ; textarea de 4 lignes ; boutons existants (`.btn`).
- [ ] **Step 7 : suite complète** : verts.
- [ ] **Step 8 : commit** `Vue Études : liste, emprise dessinée ou par parcelles, fichiers`.

### Task 6 : Documentation et vérification dans le navigateur

**Files:** Modify `docs/guide.md`, `README.md` (FR et EN : une ligne sur les études).

- [ ] **Step 1 : guide** : vue Études (liste, champs, emprise dessinée ou par parcelles, modification, fichiers `.etude.json`, coordonnées de l'architecte) ; README : « Études : emprise dessinée ou faite de parcelles, gardée et échangée en fichier » / « Studies: a footprint drawn or made of parcels, kept and exchanged as a file ».
- [ ] **Step 2 : commit**, pousser la branche.
- [ ] **Step 3 : navigateur intégré** (page publiée réécrite avec la branche, à partir d'un fichier statique du site) : créer une étude ; dessiner un quadrilatère, fermer, surface et parcelles coupées ; nœud papillon refusé ; mode Parcelles : trois parcelles touchées, réunion tracée, une retirée ; changer de vue pendant la modification ; fiche du point hors modification ; exporter puis importer ; supprimer puis annuler ; recharger : études retrouvées ; largeur iPhone : panneau lisible.
- [ ] **Step 4 : les cinq points de Review Focus.**
