# Calque Patrimoine et contraintes patrimoniales : plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** un calque « Patrimoine » (deux services de la Métropole) et, au toucher, une rubrique « Patrimoine » dans la fiche qui dit quelles protections s'appliquent et quelle contrainte chacune impose.

**Architecture :** chaque calque devient une liste de services ; `app/carte.js` pose un calque comme un `GroupLayer` de `MapImageLayer`. Le nouveau module pur `app/patrimoine.js` classe les réponses `identify` en protections typées et porte les textes de contrainte ; `app/lecture.js` lance les deux `identify` ; `app/fiche.js` affiche la rubrique.

**Tech Stack :** JS natif en modules, SDK ArcGIS 5.2 par CDN, tests Node (`node --test`).

**Spec :** `docs/superpowers/specs/2026-12-03-patrimoine-design.md` (approuvée le 3 décembre 2026), qui prolonge `docs/superpowers/specs/2026-12-03-plum-cadastre-design.md`.

## Global Constraints

- **Calques** (`app/calques.js`), forme unique : `{ id, nom, services: [{ url, masquer: number[] }], opacite, attribution }`.

  | id | nom | services (url ; masquer) | opacite | attribution |
  | --- | --- | --- | --- | --- |
  | `plum` | PLUm | `https://cartes.nicecotedazur.org/heberge2/rest/services/PLU/PLUm/MapServer` ; `[84]` | 0.8 | « Métropole Nice Côte d'Azur » |
  | `cadastre` | Cadastre | `https://cartes.nicecotedazur.org/heberge2/rest/services/Cadastre/Cadastre/MapServer` ; `[]` | 1 | null |
  | `patrimoine` | Patrimoine | `https://cartes.nicecotedazur.org/heberge2/rest/services/Servitudes/PLU_Servitudes/MapServer` ; `[20, 23, 24, 7, 10, 13, 30, 31, 32, 19]` puis `https://cartes.nicecotedazur.org/heberge/rest/services/PLU/AVAP_SPR/MapServer` ; `[]` | 0.8 | « Métropole Nice Côte d'Azur » |

  - Ordre des boutons : PLUm, Cadastre, Patrimoine. `ORDRE_CARTE = ["cadastre", "patrimoine", "plum"]` (de bas en haut).
  - Message d'échec : « Calque Patrimoine injoignable. » (`texteCalqueInjoignable`), clé `calque-patrimoine`.
- **Lecture du patrimoine** : deux `identify` avec l'image fictive au 1:1 000 du PLUm (`tolerance` 3, `imageDisplay` 400,400,96, `returnGeometry=false`, `sr` 2154) ; servitudes : `layers=all:0,21,22` ; AVAP / SPR : `layers=all:0`. Un échec de l'un des deux (HTTP, JSON, `error`, délai, abandon) donne `patrimoine: { erreur: true }`.
- **Classement des résultats** (`app/patrimoine.js`), sur les attributs d'`identify` (clés = noms de champs ; `"Null"` et espaces = vide) :

  | Source | Condition | type | nom |
  | --- | --- | --- | --- |
  | servitudes, couche 0 | `TYPE_` = C | `mh-classe` | `LIBELLE_` |
  | servitudes, couche 0 | `TYPE_` = I | `mh-inscrit` | `LIBELLE_` |
  | servitudes, couche 0 | autre | `mh` | `LIBELLE_` |
  | servitudes, couche 21 | toujours | `abords` | `LIBELLE` + « (classé) » si C, « (inscrit) » si I, rien sinon |
  | servitudes, couche 22 | `TYPE_` = C | `site-classe` | `LIBELLE`, à défaut `NOM` |
  | servitudes, couche 22 | `TYPE_` = I | `site-inscrit` | `LIBELLE`, à défaut `NOM` |
  | servitudes, couche 22 | autre | `site` | `LIBELLE`, à défaut `NOM` |
  | AVAP / SPR, couche 0 | `TYPE` = PSMV | `psmv` | `NOM` |
  | AVAP / SPR, couche 0 | `TYPE` = PSS | `pss` | `NOM` |
  | AVAP / SPR, couche 0 | `TYPE` = SPR | `spr` | « » (vide) |
  | AVAP / SPR, couche 0 | `TYPE` vide et `AVAP` = AVAP | `secteur-avap` | « secteur <LIBELLE> <NOM> » |
  | autres | | ignorés | |

  - `spr` est retiré quand au moins un `secteur-avap` est présent. Doublons (même type et même nom) retirés.
  - Ordre : `mh-classe`, `mh-inscrit`, `mh`, `abords`, `site-classe`, `site-inscrit`, `site`, `psmv`, `pss`, `secteur-avap`, `spr` ; à type égal, ordre d'arrivée.
- **Textes exacts** (`CONTRAINTES` de `app/patrimoine.js`) :

  | type | libelle | contrainte |
  | --- | --- | --- |
  | `mh-classe` | Monument historique classé | Travaux soumis à autorisation du préfet de région. |
  | `mh-inscrit` | Monument historique inscrit | Toute modification déclarée au préfet de région quatre mois avant. |
  | `mh` | Monument historique | Travaux soumis à autorisation ou déclaration auprès du préfet de région. |
  | `abords` | Abords d'un monument historique | Accord de l'ABF en cas de covisibilité (rayon de 500 m). |
  | `site-classe` | Site classé | Autorisation spéciale, jamais tacite. |
  | `site-inscrit` | Site inscrit | Déclaration quatre mois avant les travaux, avis simple de l'ABF (accord pour une démolition). |
  | `site` | Site protégé | Travaux soumis à déclaration ou autorisation, avis de l'ABF. |
  | `psmv` | Secteur sauvegardé | Accord de l'ABF dans la plupart des cas, règlement du PSMV à respecter. |
  | `pss` | Secteur sauvegardé | Accord de l'ABF dans la plupart des cas, règlement à respecter. |
  | `secteur-avap` | Site patrimonial remarquable | Accord de l'ABF dans la plupart des cas, règlement de l'AVAP à respecter. |
  | `spr` | Site patrimonial remarquable | Accord de l'ABF dans la plupart des cas, règlement à respecter. |

  Fiche : rubrique « Patrimoine » ; vide : « Aucune protection patrimoniale » ; mention finale dans les deux cas : « Indicatif, à confirmer auprès de l'UDAP 06 » ; échec : « Patrimoine injoignable ».
- **Règles reprises** du plan `2026-12-03-plum-cadastre.md` : délai 15 000 ms (`DELAI_FOND_MS`, `sousDelai`), mémoire des calques, ordre sous les projets, design (cahier des charges §2, survol sous `@media (hover: hover)`, `prefers-reduced-motion`), textes en français sans tiret cadratin ni emoji.
- **Tests** : `node --test 'app/test/*.test.mjs' 'essais/banc/test/*.test.mjs' 'essais/sources/test/*.test.mjs' 'essais/commun/test/*.test.mjs' 'essais/libredwg/test/*.test.mjs'`. Réponses de test écrites à la main au format `identify` d'ArcGIS (`results[]` avec `layerId`, `layerName`, `attributes`).
- **Commits** sur la branche `patrimoine`, messages en français, terminés par :
  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01AAmNf5tN2efFuHSicXAihy
  ```

## Review Focus

1. **Lecture partielle** : un des deux services patrimoine en échec. Attendu « Patrimoine injoignable », jamais « Aucune protection patrimoniale ». Tâche 2.
2. **Point à la fois dans un secteur d'AVAP et dans le SPR**. Attendu : la ligne du secteur seule. Tâche 2.
3. **Statut absent ou inconnu** (`TYPE_` vide, `"Null"`). Attendu : `mh` ou `site`, jamais classé ni inscrit à tort, jamais oublié. Tâche 2.
4. **Calque Patrimoine allumé avant ou après PLUm et après un import**. Attendu : sous le PLUm, au-dessus du cadastre, sous les projets. Tâches 1 et 4.
5. **Trois boutons de calque** sur iPhone et à 22rem. Attendu : libellés entiers, sur une ligne. Tâche 4.

---

### Task 1: Calques décrits par services, posés en groupe

**Files:**
- Modify: `app/calques.js`, `app/lecture.js` (lecture de l'adresse des services), `app/carte.js`
- Test: `app/test/calques.test.mjs`

**Interfaces:**
- Produces: `CALQUES` à la forme et aux valeurs des Global Constraints ; `ORDRE_CARTE = ["cadastre", "patrimoine", "plum"]` ; `indexCalque`, `calquesMemorises`, `memoriserCalques`, `texteCalqueInjoignable` inchangés.
- `app/carte.js` : `afficherCalque(id, allume)` garde son contrat ; un calque est posé comme un `GroupLayer` (`@arcgis/core/layers/GroupLayer.js`, opacité du calque, titre = nom) contenant un `MapImageLayer` par service (copyright = attribution si non nulle, sous-couches de `masquer` masquées après chargement). Tous les services sont chargés sous un seul `sousDelai(…, DELAI_FOND_MS)` ; un service en échec fait échouer le calque. Abandon (calque éteint ou supplanté) : `cancelLoad()` sur chaque service. Une erreur `layerview-create-error` d'un service du groupe vaut échec du calque.
- `app/lecture.js` : les adresses du PLUm et du cadastre viennent de `services[0].url`.

- [ ] **Step 1: Mettre à jour les tests** `app/test/calques.test.mjs` : `calques_descriptions` vérifie les trois entrées de la table (ids `["plum", "cadastre", "patrimoine"]`, `services` exacts, `opacite`, `attribution`) ; `index_calque` : `indexCalque("patrimoine", ["cadastre", "plum"])` 1, `indexCalque("plum", ["cadastre", "patrimoine"])` 2, `indexCalque("cadastre", ["patrimoine", "plum"])` 0 ; `memoire_calques` : `["patrimoine", "plum"]` relu `["plum", "patrimoine"]` ; `texteCalqueInjoignable("Patrimoine")` « Calque Patrimoine injoignable. ».
- [ ] **Step 2: Voir les tests échouer** : `node --test 'app/test/calques.test.mjs'`.
- [ ] **Step 3: Implémenter** `app/calques.js`, puis `app/lecture.js` et `app/carte.js` (commentaires d'en-tête et JSDoc : ordre des couches, clé `calque-patrimoine`).
- [ ] **Step 4: Vérifier** : tests de `calques` verts ; `node --check app/carte.js app/lecture.js` ; suite Node complète verte.
- [ ] **Step 5: Commit** : `feat(app): calques décrits par services et calque Patrimoine`.

### Task 2: Lecture du patrimoine en un point

**Files:**
- Create: `app/patrimoine.js`
- Modify: `app/lecture.js`
- Test: `app/test/patrimoine.test.mjs`, `app/test/lecture.test.mjs`

**Interfaces:**
- Consumes: `CALQUES` (Task 1).
- Produces:
  - `app/patrimoine.js` : `CONTRAINTES` (objet type -> `{ libelle, contrainte }`, table des Global Constraints) ; `classerPatrimoine(resultatsServitudes, resultatsSpr) -> [{ type, nom }]` (tableaux `results` d'`identify`, règles de classement, filtre `spr`, doublons, ordre) ; `COUCHES_SERVITUDES_LUES = [0, 21, 22]`, `COUCHES_SPR_LUES = [0]`.
  - `app/lecture.js` : `requeteIdentify(url, [x, y], couches) -> string` (mêmes paramètres que l'identify du PLUm) et `requeteIdentifyPlum(url, point)` qui l'appelle avec `COUCHES_PLUM_LUES` ; `lirePoint` accepte `"patrimoine"` dans `calques` et rend `patrimoine: { protections: [{ type, nom }] } | { erreur: true }`.

- [ ] **Step 1: Tests** `app/test/patrimoine.test.mjs` :
  - `classer_monuments` : couche 0 `TYPE_` C (« La Cathédrale de Nice »), I, `"Null"` → `mh-classe`, `mh-inscrit`, `mh`.
  - `classer_abords` : couche 21 `TYPE_` I, `LIBELLE` « Musée Masséna » → `{ type: "abords", nom: "Musée Masséna (inscrit)" }` ; `TYPE_` vide → nom sans parenthèse.
  - `classer_sites` : couche 22 C, I, autre ; `LIBELLE` `"Null"` et `NOM` renseigné → nom = `NOM`.
  - `classer_spr` : AVAP/SPR `TYPE` « SPR » et un secteur (`TYPE` « », `AVAP` « AVAP », `LIBELLE` « S1 », `NOM` « PROMENADE ANGLAIS ») → seul `{ type: "secteur-avap", nom: "secteur S1 PROMENADE ANGLAIS" }` ; `SPR` seul → `{ type: "spr", nom: "" }` ; PSMV et PSS → `psmv`, `pss` avec `NOM`.
  - `classer_ordre_doublons` : entrées mélangées et doublées → ordre et unicité des Global Constraints ; couche inconnue ignorée.
  - `contraintes_textes` : `CONTRAINTES` contient les onze types avec les textes exacts.
  Et dans `app/test/lecture.test.mjs` : `requete_identify_patrimoine` (`layers` `all:0,21,22` et `all:0`, même `mapExtent` que le PLUm) ; `lire_point_patrimoine` (deux réponses → `protections`) ; `lire_point_patrimoine_partiel` (une réponse en `error` ou `fetch` qui rejette → `{ erreur: true }`) ; `lire_point_sans_patrimoine` (aucune requête vers les deux services quand `patrimoine` n'est pas demandé).
- [ ] **Step 2: Voir les tests échouer.**
- [ ] **Step 3: Implémenter** `app/patrimoine.js` (pur) et les ajouts de `app/lecture.js` ; `requeteIdentifyPlum` garde exactement sa sortie actuelle.
- [ ] **Step 4: Tests verts** ; suite Node complète verte.
- [ ] **Step 5: Commit** : `feat(app): lecture des protections patrimoniales en un point`.

### Task 3: Rubrique Patrimoine dans la fiche

**Files:**
- Modify: `app/fiche.js`
- Test: `app/test/fiche.test.mjs`

**Interfaces:**
- Consumes: `CONTRAINTES` (Task 2) ; `resultat.patrimoine` = `{ protections } | { erreur: true }`.
- Produces: `afficher(resultat)` ajoute, après la rubrique Parcelle et seulement si la clé `patrimoine` est présente :
  - échec : la ligne seule « Patrimoine injoignable » (comme les autres échecs) ;
  - sinon la rubrique « Patrimoine » : pour chaque protection, une ligne `p.fiche-ligne.fiche-protection` (libellé dans `span.fiche-protection-type`, puis le nom s'il n'est pas vide) suivie de `p.fiche-ligne.fiche-contrainte` (texte de contrainte) ; aucune : « Aucune protection patrimoniale » ; puis `p.fiche-ligne.fiche-mention` « Indicatif, à confirmer auprès de l'UDAP 06 ».

- [ ] **Step 1: Tests** : `fiche_patrimoine` (deux protections : libellés, noms, contraintes exactes, mention), `fiche_patrimoine_vide` (« Aucune protection patrimoniale » et mention), `fiche_patrimoine_erreur` (« Patrimoine injoignable », ni rubrique ni mention), `fiche_patrimoine_absent` (pas de clé : ni « Patrimoine » ni mention), ordre des rubriques Zone, Prescriptions, Parcelle, Patrimoine.
- [ ] **Step 2: Voir les tests échouer.**
- [ ] **Step 3: Implémenter** dans `app/fiche.js`, textes par `textContent` uniquement.
- [ ] **Step 4: Tests verts** ; suite Node complète verte.
- [ ] **Step 5: Commit** : `feat(app): rubrique Patrimoine dans la fiche du point touché`.

### Task 4: Panneau, styles et documentation

**Files:**
- Modify: `app/app.css`, `app/app.js` (commentaire des clés de message), `README.md`

- [ ] **Step 1: `app/app.css`** :
  - les trois boutons de `.calques` sur une ligne, libellés entiers dans un panneau de 22rem et sur iPhone (375 px de large) : si nécessaire, `--btn-pad` réduit pour `.calques > .btn` seulement, jamais de point de suspension ;
  - `.fiche-protection-type` en graisse 600 ; `.fiche-contrainte` en `--encre` ; `.fiche-mention` en `--gris`, 0.75rem, séparée de la dernière contrainte.
- [ ] **Step 2: `app/app.js`** : ajouter `calque-patrimoine` au commentaire des clés de message.
- [ ] **Step 3: `README.md`**, section « L'application » : le calque Patrimoine, ses deux services et leur crédit, la rubrique Patrimoine et sa mention indicative, les sources des contraintes (articles cités dans la spec).
- [ ] **Step 4: Vérifier** : suite Node complète, `cargo test --workspace`, `python3 -m pytest tools/tests` ; `grep -n "—" index.html app/*.js app/*.css README.md` sans nouvelle ligne ; calcul des largeurs des trois boutons (largeur de texte d'Inter 600 estimée, marges de `.btn`) rendu dans le rapport.
- [ ] **Step 5: Commit** : `feat(app): bouton Patrimoine dans le panneau et documentation`.
