# Lot G1 : installations classées, sols pollués et radon (Géorisques)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trois cartes de plus, lues au point, sur l'emprise et dans la note : installations classées voisines, sites et sols pollués, potentiel radon.

**Architecture:** Un module pur `app/pollutions.js` classe les réponses de l'API Géorisques et porte les textes des types. Les deux cartes d'objets recensés suivent la voie des cavités (API, rayon) ; leurs éléments portent une géométrie que la lecture mesurée de l'emprise change en distance, direction et part. Le radon, connu à la commune, passe par le code INSEE (geo.api.gouv.fr au point). Les installations classées sont dessinées par l'appli à partir de l'API, le WMS n'en montrant qu'une partie.

**Tech Stack:** JavaScript natif (modules ES), tests `node --test`.

**Spec:** audit « Audit de carto-projets », lot G (https://claude.ai/artifact/BNsZi5JGK9rLxd9QiPu2AY) et décisions ci-dessous.

## Décisions

De l'utilisateur (7 décembre 2026) : lot G en trois PR (Géorisques, puis bruit, puis servitudes et potentiel solaire) ; forêts A1 écartées ; l'enjeu « Nuisances » devient « Pollutions et nuisances », reçoit sols pollués et bruit, et la section à compléter du même nom disparaît ; installations classées en « Risques incendie et technologique », radon en « Sols et autres risques naturels ».

À l'exécution, vérifiées sur les services le 7 décembre 2026 :

- **Installations classées** : API `installations_classees` (latlon, rayon, 20 km au plus ; ou `code_insee`, dix codes par appel vérifiés). Retenues : Seveso (`statutSeveso` « Seveso seuil haut » ou « Seveso seuil bas ») et régimes « Autorisation » et « Enregistrement » ; écartés « Non ICPE » et « Autres régimes » (hôtels, banques, parkings). Rayon 500 m. Coordonnées Lambert 93 de l'API (`coordonneeXAIOT`, `coordonneeYAIOT`) ; des dizaines d'établissements partagent le même point (centre de zone) : à partir de trois au même point dans une réponse, « localisation approchée », sans distance. Pas de lien : adresse de la fiche non vérifiée.
- **Sols pollués** : API `ssp` (latlon, rayon), quatre listes : `conclusions_sis` (secteurs d'information sur les sols), `conclusions_sup` (servitudes), `instructions` (ex-BASOL), `casias` (anciens sites industriels et activités de service). Rayon 200 m (49 anciens sites à 500 m en centre-ville de Nice, 9 à 200 m). Lien : `fiche_risque`. Géométries en WGS84 (point ou multipolygone).
- **Radon** : API `radon?code_insee=` (plusieurs codes admis, pas de lecture au point) ; commune du point par `geo.api.gouv.fr/communes?lat=&lon=&fields=code`. Catégorie 1 : rien à signaler ; 2 et 3 : élément. Commune inconnue de l'API : carte injoignable.
- **Dessin** : sols pollués et radon par le WMS de Géorisques (couches `SSP_ETABLISSEMENT,SSP_INSTRUCTION,SSP_CLASSIFICATION_SIS,SSP_CLASSIFICATION_SUP` et `RADON`) ; installations classées par l'appli (le WMS n'en dessine qu'une sur les 74 de l'API dans 3 km autour du MIN) : communes de la Métropole par `geo.api.gouv.fr/epcis/200030195/communes`, puis API par lots de dix codes (443 installations, 657 ko).
- **Textes de loi vérifiés** : secteur d'information sur les sols, étude de sols et attestation d'un bureau d'études certifié jointe à la demande de permis (C. env., art. L. 556-2) ; radon, mesurage dans les établissements recevant du public listés (CSP, art. D. 1333-32 et R. 1333-33) en zone 3.
- **Section à compléter supprimée** : l'amiante passe en « Mémoire du site », la qualité de l'air et le rappel des cartes de bruit (jusqu'au lot G2) en « Mobilité et logistique ».
- **Après relecture** : un objet recensé sans mesure porte `nonMesure` et la note écrit « position non mesurée » ; lectures à rayon en une page de 1 000 objets (vérifié sur `cavites`, `installations_classees`, `ssp`), carte injoignable si l'API annonce d'autres pages ; radon et anciens sites : recommandations dites comme telles.

Hors lot : distance des cavités et mouvements de terrain (même mécanisme, à étendre plus tard) ; lien vers la fiche d'une installation classée.

## Global Constraints

- Français, sans tiret cadratin ni emoji. Modules purs pour `pollutions.js`, `enjeux.js`, `note.js`.
- Aucune clé, aucun service fermé. Une carte dont une requête échoue est dite injoignable, jamais « rien ».
- La fiche du point et le panneau gardent leur mise en page.

## Review Focus

1. Réponse de l'API vide (204), sans `data`, ou liste `null` : aucun élément, sans exception.
2. Établissements au même point (localisation approchée) : jamais de distance affirmée.
3. Emprise à cheval sur deux communes de catégories radon différentes : la plus forte est retenue.
4. Géométrie d'un site pollué illisible ou absente : élément gardé, sans mesure.
5. Lecture sans mesure (panneau, carte indisponible) : éléments sans distance, note sans phrase fausse sur la position.

---

### Task 1 : classement et textes (`app/pollutions.js`)

**Files:** Create `app/pollutions.js`, `app/test/pollutions.test.mjs` ; Modify `app/fiche.js` (`texteType`), `app/dispositions.js`, `app/test/dispositions.test.mjs`.

**Interfaces (Produces):**
- `CONTRAINTES_POLLUTIONS` : types `icpe-seveso-haut`, `icpe-seveso-bas`, `icpe-autorisation`, `icpe-enregistrement`, `sis`, `sup-sols`, `site-pollue`, `casias`, `radon-3`, `radon-2` ({ libelle, contrainte }) ;
- `installationRetenue(d) -> boolean` ;
- `classerInstallations(json) -> element[]`, `classerSolsPollues(json) -> element[]`, `classerRadon(json) -> element[]` (lève si aucune commune n'est rendue) ; élément `{ type, numero: "", nom, detail, url?, geometrie? }`, `geometrie` en Lambert 93 : `{ x, y }` ou `{ rings }`.

- [ ] Tests d'abord (réponses réelles réduites : chaufferie de Saint-Augustin, école Digue des Français, Huileries Audemard ; cas vides, `null`, coordonnées partagées, géométrie absente), échec constaté, implémentation, suite verte, commit.

### Task 2 : lecture

**Files:** Modify `app/lecture.js` (`lirePoint`, `lireCommunes`), `app/lecture-emprise.js` (`lireCarte`) ; tests `lecture.test.mjs`, `lecture-emprise.test.mjs`.

**Interfaces:**
- service de carte `{ …, api, commune: true }` : lecture par commune ; `requeteCommune([x, y])`, `requeteRadon(codes)` ;
- `lireEmprise` : pour une carte à rayon, chaque élément qui porte `geometrie` reçoit, en lecture mesurée, `distance`, `vers`, `aire` (polygone) et `proche: true` quand il est hors de l'emprise ; `geometrie` est retirée dans tous les cas ; `lirePoint` la retire aussi.

- [ ] Tests d'abord, échec constaté, implémentation, suite verte, commit.

### Task 3 : cartes, dessin, enjeux, note

**Files:** Modify `app/calques.js`, `app/georisques.js` (`chargerInstallations`), `app/carte.js`, `app/enjeux.js`, `app/note.js` (`resumeElements`, `ENJEUX_A_COMPLETER`), `docs/guide.md`, tests.

- Cartes `icpe` « Installations classées », `solspollues` « Sites et sols pollués », `radon` « Radon », groupe « Risques et bruit ».
- Enjeux : `incendie` + `icpe` ; `sols` + `radon` ; `nuisances` intitulé « Pollutions et nuisances », cartes `solspollues`, `peb`.
- Synthèse : au-delà de quatre noms sous un même libellé, leur nombre (« 9 éléments »).

- [ ] Tests d'abord, échec constaté, implémentation, suite verte, essai dans l'appli sur les services réels, commit.
