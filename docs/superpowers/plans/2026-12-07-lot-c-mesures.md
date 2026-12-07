# Lot C : mesurer l'emprise – plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** la note dit sur quelle part de l'emprise porte chaque zone, à quelle distance sont les éléments proches, quelle surface est prise sur chaque parcelle et à quelle altitude est le terrain.

**Architecture:** les lectures sur l'emprise demandent les géométries (identify et cadastre de la Métropole, flux du Géoportail de l'urbanisme). `lireEmprise` reçoit une fonction `mesurer(géométrie)` fournie par la carte (opérateurs géométriques du SDK ArcGIS 5.2, déjà chargé) et pose sur chaque élément `aire`, `distance` et `vers`. Sans `mesurer`, rien ne change. `planNote` en tire parts, « en limite », distances et parcelles. L'altitude vient du calcul altimétrique de la Géoplateforme (IGN).

**Tech Stack:** JS natif, `node --test` ; opérateurs `intersectionOperator`, `areaOperator`, `distanceOperator`, `proximityOperator`, `simplifyOperator` (présence et signatures vérifiées dans le navigateur le 7 décembre 2026).

**Spec:** audit du 7 décembre 2026, section « Lecture de l'emprise », et réponses du 7 décembre : seuil « en limite » à moins de 1 % de l'emprise ; parcelles en limite listées à part.

## Décisions

1. **Mesure** : `mesurer({ rings | paths | x, y })` rend `{ aire?, distance?, vers? }` : aire commune avec l'emprise (m², polygones), distance à l'emprise (m, 0 si elle la touche), `vers` = vecteur du centre de l'emprise au point le plus proche de l'élément. Plusieurs entités d'un même élément : aires sommées, plus petite distance.
2. **Géométries** : identify avec `returnGeometry=true`, `maxAllowableOffset=0.5`, `geometryPrecision=1` (relevé au MIN : 179 ko pour le PLUm, 382 ko pour les PPR) ; Géoportail de l'urbanisme en `EPSG:2154` ; cadastre avec géométrie. Géorisques (points d'échantillon) : pas de part.
3. **Part** : aire / surface de l'emprise, arrondie au pour-cent, bornée à 100 %. **En limite** : moins de 1 %. La zone reste listée avec ses obligations, après les autres.
4. **Note** : faits « …, 62 % de l'emprise » ou « en limite de l'emprise » ; zones d'un règlement et du PLUm triées par part décroissante, « Zone B6 (71 % de l'emprise) : … » ; synthèse « zones B6 (71 %), B6GA (25 %) et IGA (3 %) du PPRi… ; zone R3 en limite » ; élément proche « à 120 m à l'ouest » au lieu de « à moins de 1 km ».
5. **Parcelles d'une emprise dessinée** : « Parcelles de l'emprise : … n° 51 (80 300 m² sur 93 371 m²) », la contenance seule quand la parcelle est prise en entier ; « Parcelles en limite de l'emprise : … » pour celles dont la surface prise fait moins de 1 % de l'emprise.
6. **Altitude** : centre et sommets de l'emprise (9 points au plus), « Altitude du terrain : 6,3 à 7,0 m NGF (IGN, RGE ALTI) » dans le Contexte ; rappelée dans l'enjeu inondation quand un PPRi est relevé.

Hors lot : cotes de référence du PPRi (la sous-couche 25 des servitudes ne porte que celles du Paillon, 85 lignes, aucune dans la basse vallée du Var) ; parts des prescriptions du PLUm (lot D) ; proximité des captages, canalisations et installations classées ; grille d'échantillonnage de Géorisques.

## Global Constraints

- Sans `mesurer` (carte indisponible, essais), la lecture et la note sont celles d'aujourd'hui.
- Une mesure qui échoue ne fait pas échouer la carte : l'élément reste, sans part.
- Français sans tiret cadratin ; une donnée ouverte n'est jamais présentée comme opposable.

## Review Focus

1. Entités multiples d'une même zone (deux polygones « B ») : aires sommées, part bornée à 100 %.
2. Élément linéaire ou ponctuel (canalisation, corridor) : pas de part, pas d'erreur.
3. Zone à moins de 1 % : dite en limite partout (faits, sens, synthèse), obligations gardées.
4. Parcelle prise en entier, en partie, en limite ; cadastre sans géométrie.
5. Service d'altitude en échec ou valeurs aberrantes (-99999) : ligne omise, note produite.

---

### Task 1: lecture mesurée

**Files:** Modify `app/lecture-emprise.js`, `app/lecture.js` ; tests `app/test/lecture-emprise.test.mjs`.

**Interfaces:**
- Produces: `lireEmprise({ …, mesurer })` ; éléments `{ …, aire?, distance?, vers? }` ; `plum.zones[].aire?` ; `cadastre.parcelles[].prise?` ; `requeteIdentifyEmprise(url, anneaux, couches, geometrie = false)`, `requeteParcellesEmprise(anneaux, geometrie = false)`, `requeteGpuEmprise(service, anneaux, geometrie = false)` ; `lireGpu` rend `geometry` (`{ rings }` ou `{ paths }`) quand l'entité en porte une.

### Task 2: mesureur de la carte

**Files:** Modify `app/carte.js`, `app/app.js`.

**Interfaces:**
- Produces: `carte.creerMesureur(anneaux) → mesurer`. Vérifié dans le navigateur (pas d'essai Node : SDK ArcGIS).

### Task 3: parts, limites, distances et parcelles dans la note

**Files:** Modify `app/note.js` ; tests `app/test/note.test.mjs`.

### Task 4: altitude du terrain

**Files:** Modify `app/lecture-emprise.js`, `app/note.js` ; tests.

**Interfaces:**
- Produces: `resultat.altitude = { min, max } | { erreur: true }` ; `planNote({ …, altitude })`.

### Task 5: guide

**Files:** Modify `docs/guide.md`.
