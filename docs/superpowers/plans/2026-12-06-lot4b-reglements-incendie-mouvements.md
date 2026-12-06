# Lot 4b : règlements des PPR incendies de forêt et mouvements de terrain – plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** même traitement que le lot 4a pour les PPR incendies de forêt de Nice et de Cagnes-sur-Mer, le PPR mouvements de terrain de Nice et le PPR cavités de Cimiez (lu en plus sur la sous-couche 5).

**Architecture:** l'infrastructure du lot 4a sert telle quelle (`ppr` des éléments, `app/reglements.js`, tableaux, note, Word). Ce lot ajoute `ppr` aux classeurs mouvements et incendie, fait lire la sous-couche 5 par la carte « PPR mouvements de terrain », et écrit les fiches dans `app/reglements-mouvements.js` et `app/reglements-incendie.js`, réunies par `app/reglements.js`.

**Tech Stack:** JS natif (modules ES), `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-06-lot4-reglements-design.md` (sections « Lot 4a » et « Lots 4b et 4c »).

## Global Constraints

- Celles du lot 4a, inchangées : textes en français sans tiret cadratin ; chaque cellule et obligation finit par une référence entre parenthèses contenant un chiffre (`REFERENCE`) ; constats au présent, obligations au futur ; une zone sans fiche garde le texte actuel ; aucune dépendance nouvelle.
- Codes de zone relevés le 6 décembre 2026 dans le service PPR de la Métropole : `NI_MT_2020` (sous-couche 4) : R, R*, RR*, C, Eb, EbERa, EbG, EbGRa, EbRa, EbpEGRa, EbpERa, EbpG, EbpGRa, EbpRa, G, GRa, Ra ; `NI_MT_2005` (sous-couche 5, Cimiez) : R*, B1, B2 ; `NI_IF_2019` (sous-couche 6) : R, B1, B1a, B2, ZNCR ; `CM_IF_2003` (sous-couche 6) : R, R0, B1, B1a, B2, NR.
- Sources : règlements en vigueur sur alpes-maritimes.gouv.fr (Nice) et www2.nice.fr (Cagnes-sur-Mer), lus par reconnaissance de caractères quand le PDF est scanné.

## Review Focus

1. Zone combinée du PPR mouvements de terrain de Nice (EbpEGRa) : ses dispositions sont celles du groupe où le règlement la range (art. 8), pas une réunion inventée.
2. Codes du service écrits autrement que dans le règlement (EbG et EbpG du service, GEb et GEbp du règlement) : rattachés au bon groupe.
3. Zone C (code HZ) du PPR mouvements de terrain et zones ZNCR, NR des PPR incendie : sens seulement, sans tableau ni obligation inventée.
4. Emprise sur Cimiez : la carte lit les sous-couches 4 et 5, et une zone de Cimiez (B1 de `NI_MT_2005`) ne prend jamais la fiche de la zone B1 d'un PPR incendie.
5. Emprise sur des zones bleues de familles différentes du même PPR mouvements (Eb et G) : un tableau par famille du règlement.

## Ruling sur la spécification

La spécification prévoyait de lire les codes combinés « lettre à lettre ». Le règlement de Nice range lui-même chaque code dans un groupe (zones rouges R, R*, RR* ; zones bleues EbERa, EbpERa, EbpEGRa ; G, Ra, GRa ; GEb, GEbp, EbRa, EbpRa, EbGRa, EbpGRa ; Eb), chacun avec son article. Les fiches suivent ces groupes : c'est plus fidèle et plus simple.

---

### Task 1: Lecture – document des zones mouvements et incendie, sous-couche de Cimiez

**Files:** Modify `app/servitudes.js` (`classerPprMouvements`, `classerPprIncendie`), `app/calques.js` (carte `pprmvt` : sous-couches `[4, 5]`) ; Test `app/test/servitudes.test.mjs`, `app/test/calques.test.mjs` si la liste des sous-couches y est vérifiée, `app/test/lecture.test.mjs`.

**Interfaces:** Produces: éléments `{ type, numero, nom, detail, ppr }` pour les sous-couches 4, 5 et 6 (`ppr` = « Id Gaspar » nettoyé, `""` s'il manque) ; une zone de la sous-couche 5 est classée comme une zone du PPR mouvements de terrain.

- [ ] **Step 1: Tests qui échouent** : `classer_ppr_mouvements` et `classer_ppr_incendie` attendent `ppr` ; nouveau test : `classerPprMouvements([zone(5, "B1", "B", "NI_MT_2005"), zone(4, "Eb", "B", "NI_MT_2020")])` rend deux éléments `pprmvt-bleue` avec leur `ppr` ; la carte `pprmvt` déclare les sous-couches `[4, 5]`.
- [ ] **Step 2: Vérifier l'échec** – Run: `node --test app/test/servitudes.test.mjs` – Expected: FAIL.
- [ ] **Step 3: Implémenter** (même forme que `classerPprInondation`).
- [ ] **Step 4: Vérifier** – Run: `node --test 'app/test/*.test.mjs'` – Expected: PASS.
- [ ] **Step 5: Commit** `Lecture : document des zones mouvements et incendie, cavités de Cimiez`

### Task 2: Fiche du PPR mouvements de terrain de Nice

**Files:** Create `app/reglements-mouvements.js` ; Modify `app/reglements.js` (réunion des modules) ; Test `app/test/reglements.test.mjs` (`CODES_4B`, test `fiches_reelles_4b`).

**Interfaces:** Produces: `REGLEMENTS_MOUVEMENTS` (fiches) ; `ficheReglement` cherche dans tous les modules.

- [ ] **Step 1: Test qui échoue** : `CODES_4B = { NI_MT_2020: [...les 17 codes] }` ; pour chaque document : fiche présente, `problemesFiche` vide, chaque code a sa zone ; EbG et EbpG ont la même famille que EbGRa ; C a `famille: null`. Run → FAIL (`fiche NI_MT_2020`).
- [ ] **Step 2: Rédiger** à partir du règlement de janvier 2020 (arrêté du 16 mars 2020) : familles = zones rouges (R, R*, RR*) et les quatre groupes bleus ; sujets propres : nouveaux projets interdits, étude géotechnique, terrassements et soutènements, eaux pluviales et usées, implantation et parades, établissements recevant du public, défrichement et végétation ; zones rouges et bleues avec leurs articles (2 à 15) et le titre III.
- [ ] **Step 3: Vérifier** – Run: `node --test 'app/test/*.test.mjs'` – Expected: PASS.
- [ ] **Step 4: Commit** `Fiche du PPR mouvements de terrain de Nice`

### Task 3: Fiche du PPR cavités de Cimiez

**Files:** Modify `app/reglements-mouvements.js`, `app/test/reglements.test.mjs` (`CODES_4B.NI_MT_2005 = ["R*", "B1", "B2"]`).

- [ ] **Step 1: Test qui échoue** (`fiche NI_MT_2005`).
- [ ] **Step 2: Rédiger** à partir du règlement de Cimiez (approuvé le 5 décembre 2008).
- [ ] **Step 3: Vérifier**, **Step 4: Commit** `Fiche du PPR cavités de Cimiez`

### Task 4: Fiches des PPR incendies de forêt de Nice et de Cagnes-sur-Mer

**Files:** Create `app/reglements-incendie.js` ; Modify `app/reglements.js`, `app/test/reglements.test.mjs` (`NI_IF_2019`, `CM_IF_2003`).

- [ ] **Step 1: Test qui échoue** (`fiche NI_IF_2019`) ; ZNCR et NR ont `famille: null`.
- [ ] **Step 2: Rédiger** : Nice (approuvé le 7 février 2017, modifié le 2 février 2021 pour Féric) ; Cagnes-sur-Mer (approuvé le 11 mai 2012, modifié le 31 mars 2022). Sujets propres : nouveaux projets interdits, accès et voirie, défense en eau, débroussaillement, implantation et matériaux, établissements recevant du public, stockages.
- [ ] **Step 3: Vérifier**, **Step 4: Commit** `Fiches des PPR incendies de forêt de Nice et de Cagnes-sur-Mer`

### Task 5: Vérification, guide et revue

**Files:** Modify `docs/guide.md` (documents couverts ; réserve du PAC exacte).

- [ ] **Step 1** – Note produite dans le navigateur (branche par jsDelivr) sur un site en zone bleue du PPR mouvements de terrain de Nice et en zone B1 du PPRIF de Nice ; lecture de `word/document.xml`.
- [ ] **Step 2** – Note sur la colline de Cimiez (sous-couche 5) et sur un site du PPRIF de Cagnes-sur-Mer.
- [ ] **Step 3** – Supprimer les études d'essai.
- [ ] **Step 4: Commit** `Guide : règlements incendie et mouvements de terrain`
