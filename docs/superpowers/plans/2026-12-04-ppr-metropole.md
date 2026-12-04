# PPR inondation et mouvements de terrain : plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (chosen: native). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deux cartes de la Métropole (PPR inondation, PPR mouvements de terrain) dessinées par le serveur, lues au toucher ; retrait de la carte PPR du GPU.

**Architecture:** `servitudes.js` classe les résultats d'identify des sous-couches 2, 3 et 4 du service `heberge/PPR` ; `calques.js` décrit les deux cartes (`seules: true`) ; `carte.js` limite la `MapImageLayer` aux sous-couches de la carte.

**Tech Stack:** ES modules, ArcGIS Maps SDK JS 5.2, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-04-ppr-metropole-design.md`

## Global Constraints

- Textes en français, sans tiret cadratin ni emoji.
- Service : `https://cartes.nicecotedazur.org/heberge/rest/services/PPR/MapServer` ; crédit « Métropole Nice Côte d'Azur ; DDTM ».
- Attributs d'identify par alias : « Nom de la Zone », « Code de la Zone ».
- `sublayers` de la `MapImageLayer` : liste du SDK de bas en haut, donc `couches` inversées (première de `couches` en haut) ; vérifié dans le navigateur : [3, 2] donne `layers=show:2,3`, [4] donne `show:4`, alors que [2, 3] passe en `dynamicLayers`, que le service refuse.
- Suite : `node --test 'app/test/*.test.mjs'` (134 au départ).

## Review Focus

1. « Code de la Zone » autre que R ou B (NR, PA, HZ, codes composés), vide ou absent : zone générique, jamais à la trappe. Test en tâche 1.
2. Mémoire des calques contenant « ppr » : ignoré sans erreur. Test en tâche 2.

### Task 1: Classement des zones PPR de la Métropole

**Files:** Modify `app/servitudes.js` ; Test `app/test/servitudes.test.mjs`

**Produces:** `classerPprInondation(resultats)` (couches 2 et 3), `classerPprMouvements(resultats)` (couche 4) ; types `ppri-rouge`, `ppri-bleue`, `ppri`, `vallon`, `pprmvt-rouge`, `pprmvt-bleue`, `pprmvt` (libellés de la spec, contrainte `TEXTE_PPR`), après `cote-ppr`.

- [ ] Tests : codes R, B, r minuscule, NR, vide, absent ; vallon ; couches étrangères ignorées ; `undefined` → `[]` ; libellés et contraintes ; liste ordonnée des clés.
- [ ] RED, implémentation, GREEN, commit « Classement des zones PPR de la Métropole ».

### Task 2: Cartes PPR de la Métropole, retrait du PPR du GPU

**Files:** Modify `app/calques.js`, `app/carte.js`, `app/servitudes.js` (retrait `classerRisquesGpu`, types `ppr-*`, `detailActe`), tests, `README.md`, note dans `2026-12-03-servitudes-gpu-design.md`.

- [ ] Tests : ids et groupes (Servitudes : `electricite`, `radio`, `gaz`, `aerien`, `forets`, `captages`, `ppr-paillon`, `ppri`, `pprmvt`) ; `ppri.services` = `[{ url: PPR, couches: [2, 3], seules: true }]`, `pprmvt` `[4]` ; attribution ; vides ; mention ; pas de couverture ; ORDRE_CARTE `["cadastre", "spr", "pprmvt", "ppri", "sites", "monuments", "forets", "captages", "gaz", "ppr-paillon", "aerien", "electricite", "radio", "plum"]` ; `calquesMemorises` avec « ppr » ; lecture : identify `all:2,3` sur le service PPR.
- [ ] RED, implémentation (`carteLue` accepte `seules` et `attribution` ; `carte.js` : `sublayers: [...couches].reverse().map((id) => ({ id }))` si `seules`), GREEN, `node --check app/carte.js`, commit « Cartes PPR inondation et mouvements de terrain ».
