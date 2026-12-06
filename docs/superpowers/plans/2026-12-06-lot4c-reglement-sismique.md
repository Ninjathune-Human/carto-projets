# Lot 4c : règlement du PPR sismique de Nice – plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** la note d'enjeux reprend le règlement du PPR sismique de Nice (zones B0 à B4) comme les lots 4a et 4b, à partir d'une nouvelle carte « PPR sismique » qui lit la sous-couche 10 du service PPR.

**Architecture:** une carte de plus (`pprsismique`, groupe « Risques et bruit », Nice seulement), un classeur `classerPprSismique` qui ne garde que les zones `NI_SISM_2019`, et une fiche dans `app/reglements-sismique.js` réunie par `app/reglements.js`. L'infrastructure des lots 4a et 4b sert telle quelle.

**Tech Stack:** JS natif (modules ES), `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-06-lot4-reglements-design.md` (sections « Lot 4a » et « Lots 4b et 4c »).

## Global Constraints

- Celles des lots 4a et 4b : français sans tiret cadratin ; chaque cellule et obligation finit par une référence entre parenthèses contenant un chiffre ; constats au présent, obligations au futur ; une zone sans fiche garde le texte actuel ; aucune dépendance nouvelle.
- Sous-couche 10 « PPR Sismique » relevée le 6 décembre 2026 : zones `NI_SISM_2019` (champ « Code de la Zone » B0 à B4, « Nom de la Zone » 0 à 4) et un polygone `06_SISM_2010` (zonage national, niveau 4, toute la Métropole) que le serveur ne dessine pas (aucun symbole par défaut). La carte Sismicité garde le zonage national.
- Source : règlement et arrêté d'approbation (AP 2019-016 du 28 janvier 2019) sur alpes-maritimes.gouv.fr, lus par reconnaissance de caractères ; tableaux S, TB, TC, TD et coefficients d'importance relus à l'écran.

## Review Focus

1. Le polygone national `06_SISM_2010` n'apparaît jamais comme une zone du PPR sismique (ni sur la fiche du point, ni dans la note).
2. Valeurs du spectre par zone (S, TB, TC, TD) et coefficients d'importance recopiés exactement.
3. Règles simplifiées des maisons individuelles : admises en B0, B1, B4, proscrites en B2 et B3 ; étude de liquéfaction en B1, B2 et B3 seulement.
4. Emprise à cheval sur deux zones : deux colonnes, et la règle de la zone la plus contraignante rappelée dans le sens.
5. Hors de Nice : la carte dit « donnée disponible à Nice seulement », sans zone inventée.

---

### Task 1: Carte « PPR sismique »

**Files:** Modify `app/servitudes.js`, `app/calques.js`, `app/enjeux.js` ; tests `app/test/servitudes.test.mjs`, `app/test/calques.test.mjs`, `app/test/panneau.test.mjs`.

**Interfaces:**
- Produces: `classerPprSismique(resultats)` → éléments `{ type: "pprsismique", nom: <code B0..B4>, ppr: "NI_SISM_2019" }` ; type `pprsismique` dans `CONTRAINTES_SERVITUDES` (« Zone du PPR sismique », `TEXTE_PPR`) ; carte `pprsismique` lue sur `[10]`, `seules`, `couverture: NICE_SEULEMENT`, placée après `sismicite` dans `CALQUES` et dans `ORDRE_CARTE` ; enjeu `sismique` : cartes `["sismicite", "pprsismique"]`.

- [ ] Tests qui échouent : classeur (garde B2 de `NI_SISM_2019`, ignore `06_SISM_2010`), carte (services, ordre, mention, couverture), nombre de boutons du panneau 24.
- [ ] Implémenter, suite verte, commit « Carte PPR sismique ».

### Task 2: Fiche du PPR sismique de Nice

**Files:** Create `app/reglements-sismique.js` ; Modify `app/reglements.js`, `app/test/reglements.test.mjs`.

- [ ] Test qui échoue : `NI_SISM_2019` couvre B0 à B4, `problemesFiche` vide ; valeurs S de chaque zone ; PS-MI proscrites en B2 et B3 ; liquéfaction en B1 à B3.
- [ ] Rédiger : approuvé le 28 janvier 2019 ; une famille « zones B0 à B4 » (dispositions communes : projets admis, Eurocode 8 avec spectres du PPR, coefficients d'importance, études et attestations, réseaux, ouvrages, existant) ; par zone : spectre, maisons individuelles, liquéfaction.
- [ ] Suite verte, commit « Fiche du PPR sismique de Nice ».

### Task 3: Vérification et guide

**Files:** Modify `docs/guide.md`.

- [ ] Note produite dans le navigateur (branche par jsDelivr) sur un site de Nice en zone B2 et sur un site à cheval sur deux zones ; lecture de `word/document.xml`.
- [ ] Guide : vingt-quatre cartes, carte PPR sismique, document couvert ; études d'essai supprimées ; commit « Guide : PPR sismique de Nice ».
