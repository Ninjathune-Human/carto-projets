# Lot 2, lecture sur l'emprise : plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** « Lire l'emprise » lit toutes les cartes sur l'emprise de l'étude ouverte et en affiche la synthèse par enjeu.

**Architecture:** `app/lecture-emprise.js`, module pur : géométrie plane (simplification, WKT, échantillon), requêtes sur l'emprise et `lireEmprise`, pendant de `lirePoint`, qui réutilise les classements et `lireService` de `app/lecture.js`. `app/enjeux.js` : correspondance cartes et enjeux, synthèse. `app/carte.js` : emprise élargie de 1 km (SDK). `app/etudes.js` et `app/app.js` : bouton et synthèse.

**Tech Stack:** JavaScript natif (modules ES), ArcGIS Maps SDK 5.2 (`geometry/operators/bufferOperator.js`), `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-06-note-enjeux-design.md` (lot 2, et la correspondance cartes et enjeux du lot 3)

## Global Constraints

- Textes en français, sans tiret cadratin ; PC, iPad, iPhone ; toucher, souris, stylet ; cibles de 44 px ; clavier.
- Toutes les cartes sont lues, allumées ou non ; `lireEmprise` ne rejette jamais ; une carte en échec vaut `{ erreur: true }` (pour une carte à plusieurs requêtes, une seule en échec suffit).
- Emprise simplifiée avant envoi, tolérance 0,5 m ; l'emprise d'origine sert aux surfaces.
- Natura 2000, ZNIEFF, continuité : lus aussi sur l'emprise élargie de 1 km ; un élément qui ne touche que l'élargissement porte `proche: true` ; un enjeu qui n'a que des éléments proches est relevé.
- Géorisques : argiles et sismicité au centre et aux sommets, la plus forte exposition retenue ; cavités et mouvements de terrain dans un rayon égal à la plus grande distance du centre à un sommet plus 500 m.
- Adresses de plus de 6 000 caractères : POST (formulaire) pour les services de la Métropole ; pour le flux WFS de la Géoplateforme, emprise simplifiée davantage jusqu'à tenir (voir Rulings).
- Délai par requête : `DELAI_FOND_MS` (15 s). Commande de test : `node --test 'app/test/*.test.mjs'` (186 verts au départ).

## Rulings (constatés le 6 décembre 2026, depuis le site publié)

- Identify en POST formulaire sur le PLUm et le PPR de la Métropole : accepté (CORS compris).
- WFS de la Géoplateforme : GET refusé (HTTP 400) au-delà de 7 000 caractères environ, accepté à 5 075 ; POST formulaire refusé (HTTP 500) ; POST XML accepté mais il faudrait traduire en FES les filtres CQL des cartes. D'où : GET seulement, emprise simplifiée à 0,5 m puis à une tolérance doublée jusqu'à tenir en 6 000 caractères.
- Géorisques : au plus 9 points lus pour les argiles et la sismicité (centre et 8 sommets répartis), pour ne pas multiplier les appels.

## Review Focus

1. Étude sans emprise : « Lire l'emprise » inactif, aucune requête.
2. Service en échec ou lent : sa carte et son enjeu « injoignable », les autres affichés ; jamais de rejet.
3. Emprise modifiée après une lecture : la synthèse périmée disparaît.
4. Emprise complexe (réunion de parcelles, plusieurs morceaux, trou) : WKT juste, adresses dans les limites.
5. Lecture relancée, étude repliée ou supprimée pendant la lecture : seule la dernière lecture de l'étude encore là s'affiche.

---

### Task 1 : Géométrie de l'emprise (`app/lecture-emprise.js`)

**Files:** Create `app/lecture-emprise.js`, `app/test/lecture-emprise.test.mjs`.

**Produces:** `simplifierAnneaux(anneaux, tolerance) -> anneaux` (Douglas-Peucker par anneau fermé ; un anneau qui tomberait sous 4 points est gardé tel quel) ; `versWkt(anneaux) -> string` (`POLYGON` ou `MULTIPOLYGON`, trous rattachés au contour qui les contient, sens horaire = contour selon ArcGIS, coordonnées à 0,1 m) ; `centreAnneaux(anneaux) -> [x, y]` (centre de gravité des surfaces) ; `pointsEchantillon(anneaux, max = 9) -> [[x, y]]` (centre puis sommets répartis, sans doublon) ; `rayonEmprise(anneaux, centre) -> m`.

- [ ] Tests `simplification` (sommet aligné retiré, écart de 0,4 m retiré à 0,5, écart de 0,6 m gardé, triangle intact), `wkt` (carré ; carré troué ; deux morceaux → MULTIPOLYGON), `echantillon` (carré : centre [5, 5] puis 4 sommets ; 40 sommets → 9 points ; rayon du carré 10 × 10 = √50).
- [ ] Les voir échouer, écrire, les voir passer, commit `Lecture de l'emprise : géométrie`.

### Task 2 : Requêtes sur l'emprise

**Files:** Modify `app/lecture.js` (`lireService` exporté, accepte `{ adresse, corps }`), `app/lecture-emprise.js`, tests.

**Produces:** `requeteFormulaire(base, params) -> { adresse, corps }` (GET si `base?params` ≤ 6 000 caractères, sinon `corps` = paramètres) ; `requeteIdentifyEmprise(url, anneaux, couches)` (géométrie polygonale JSON, `tolerance: 0`, `mapExtent` = étendue, `imageDisplay: 400,400,96`) ; `requeteParcellesEmprise(anneaux)` (sous-couche 8, champs de `lireParcellesCoupees`) ; `requeteGpuEmprise(service, anneaux) -> string` (filtre `INTERSECTS(geom,SRID=2154;<wkt>)`, joint au `filtre` de la couche ; tolérance doublée à partir de 0,5 m jusqu'à 6 000 caractères au plus).

- [ ] Tests `requete_formulaire` (courte : `corps` null ; longue : `adresse` = base, `corps` = paramètres), `identify_emprise`, `gpu_emprise` (filtre combiné ; polygone de 2 000 sommets : adresse ≤ 6 000), `lire_service_post` (fetch factice reçoit `method: "POST"`, en-tête formulaire, corps).
- [ ] Échec, code, succès, commit `Lecture de l'emprise : requêtes`.

### Task 3 : `lireEmprise`

**Files:** Modify `app/lecture-emprise.js`, tests.

**Produces:** `lireEmprise({ emprise, elargie, fetch, signal, delai }) -> Promise<resultat>` : `plum { zones, prescriptions }`, `cadastre { parcelles }`, et pour chaque carte classée `{ elements }` (éléments proches marqués `proche: true`) ou `{ erreur: true }`.

- [ ] Tests `lire_emprise` (fetch factice routé par adresse : toutes les cartes présentes ; PLUm lu ; une couche GPU en échec → carte en erreur, les autres lues ; argiles : la plus forte des expositions lues ; sismicité idem ; cavités : rayon = distance au sommet + 500 ; ZNIEFF : élément de l'emprise sans `proche`, élément du seul élargissement avec `proche: true` ; aucune exception ne rejette).
- [ ] Échec, code, succès, commit `Lecture de l'emprise : toutes les cartes`.

### Task 4 : Enjeux (`app/enjeux.js`)

**Files:** Create `app/enjeux.js`, tests.

**Produces:** `ENJEUX` (`[{ id, intitule, cartes }]`, ordre et contenu de la correspondance de la spec) ; `syntheseEnjeux(resultat) -> [{ id, intitule, etat, cartes: [{ id, nom, etat, resultat }] }]`, `etat` : `releve` (un élément au moins, proches compris ; PLUm : une zone ou une prescription), `injoignable` (rien de relevé et une carte en erreur), `rien`.

- [ ] Tests `enjeux` (toutes les cartes classées, sauf cadastre, dans un enjeu et une seule fois) et `synthese` (relevé, proche seul relevé, injoignable, rien).
- [ ] Échec, code, succès, commit `Enjeux : correspondance et synthèse`.

### Task 5 : Emprise élargie (`app/carte.js`)

- [ ] `elargirAnneaux(anneaux, distance) -> anneaux` : `bufferOperator.bufferExecuteMany([polygone], [distance], { union: true, maxDeviation: 1 })` ; vérifié au navigateur en Task 7. Commit `Carte : emprise élargie`.

### Task 6 : « Lire l'emprise » et synthèse

**Files:** Modify `app/etudes.js`, `app/fiche.js` (`texteType` exporté), `app/app.js`, `app/app.css`, tests.

- Panneau : ligne « Lire l'emprise » au-dessus d'Exporter et Supprimer (`aria-disabled` sans emprise, `aria-busy` pendant la lecture) ; bloc `etude-lecture` : une ligne repliable par enjeu (intitulé, état « Contrainte relevée », « Rien à signaler » ou « Injoignable »), dépliée : par carte, son nom et ses éléments (libellé, nom, détail, « à moins de 1 km » pour un élément proche) ; PLUm : zones et prescriptions. `etat.lectures[id]` : `{ statut: "lecture" | "faite", synthese }`.
- App : lecture de l'étude ouverte (`simplifierAnneaux` 0,5 m, `elargirAnneaux` 1 000 m), jeton par lecture, résultat ignoré si l'étude n'est plus là ou si son emprise a changé ; synthèse gardée en mémoire avec l'emprise lue, retirée quand l'emprise change.
- [ ] Tests `panneau_lecture` (sans emprise : inactif ; lecture : occupé ; synthèse : une ligne par enjeu, état, éléments au dépli, « à moins de 1 km »).
- [ ] Échec, code, succès, suite complète, commit `Études : lecture de l'emprise et synthèse par enjeu`.

### Task 7 : Documentation, navigateur, revue

- [ ] Guide et README ; navigateur : étude dessinée à Nice, « Lire l'emprise », enjeux attendus (PLUm, sismicité, argiles…), une carte proche, modification de l'emprise après lecture ; les cinq points de Review Focus ; revue finale.
