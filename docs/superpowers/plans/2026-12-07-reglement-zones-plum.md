# Règlement des zones du PLUm dans la note (UPh et UBe)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pour une zone du PLUm qui a sa fiche, la note dit ce qui est interdit, admis sous conditions et imposé, article par article, au lieu de « Le projet devra respecter le règlement de la zone ».

**Architecture:** Même voie que les règlements de PPR (lot 4) : les règles sont écrites dans le code (`app/reglements-plum.js`), `app/reglements.js` en tire une fiche de document pour les zones touchées et les communes de l'étude, et la note réutilise ses tableaux et ses listes d'obligations.

**Tech Stack:** JavaScript natif (modules ES), tests `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-06-lot4-reglements-design.md` (modèle des fiches) et décisions ci-dessous.

## Décisions

De l'utilisateur (7 décembre 2026) : « ce qui est important c'est le texte qui dit ce qu'il est possible de construire ou pas, et les obligations qui s'imposent » ; commencer par UPh et UBe, étendre ensuite zone par zone ; forme : un tableau par sujet, chaque cellule avec son article, puis les obligations en n.2.

À l'exécution, lues le 7 décembre 2026 dans les PDF du règlement remis par l'utilisateur (le site qui les publie refuse la lecture automatique) :

- **Version** : règlement après la modification simplifiée n° 3 (11 juillet 2025) et l'arrêté préfectoral du 27 juillet 2026 (ligne 5 du tramway) ; tome 1 (zones UA à UD), tome 3 (zones UP, US, UT, UZ, 1AU, 2AU), dispositions générales.
- **Structure** : un chapitre par sous-zone (UPh : tome 3, pages 109 à 119 ; UBe : tome 1, pages 159 à 171), articles 1.1 à 3.2, chacun suivi de « spécificités locales » par commune. Une fiche porte donc les règles de la sous-zone et, par commune, ses spécificités ; une commune sans spécificités reprises est dite telle.
- **Dispositions générales reprises** : stationnement (art. 15.1 : logement dans le corridor de transports en commun, 1 place pour 80 m² de surface de plancher et une par logement au moins ; logement social, 1 place pour 2 logements) ; équipements d'intérêt collectif et services publics (art. 13).
- **Communes** : spécificités de Cagnes-sur-Mer (06027) reprises pour UPh et UBe. D'après le service du PLUm, UPh existe aussi à Saint-André-de-la-Roche, UBe à Villefranche-sur-Mer, Beaulieu-sur-Mer, Cap-d'Ail et Carros : une étude y reçoit la réserve.
- Le service du PLUm ne donne qu'un lien générique pour ses 204 codes de zone : le lien de la fiche est la page « PLU métropolitain en vigueur ».

Hors lot : les 202 autres zones ; les spécificités des autres communes ; l'aspect détaillé des constructions (art. 2.2, renvoi au cahier de prescriptions architecturales) ; les orientations d'aménagement et de programmation.

## Global Constraints

- Français, sans tiret cadratin ni emoji. Modules purs.
- Chaque disposition et chaque obligation finit par son article entre parenthèses ; le règlement fait seul foi.
- Une zone sans fiche garde la phrase actuelle ; elle ne disparaît pas de la note.
- Aucune règle d'une commune écrite pour une autre.

## Review Focus

1. Étude hors de Cagnes-sur-Mer dans une zone à fiche : règles de la sous-zone seules, avec la réserve sur les spécificités locales non reprises.
2. Étude sans commune connue : même réserve, aucune spécificité affirmée.
3. Une zone à fiche et une zone sans fiche dans la même emprise : tableau pour la première, phrase actuelle pour la seconde.
4. Fidélité au règlement : chaque chiffre des fiches se retrouve à l'article cité (hauteurs, retraits, pourcentages, seuils).
5. Une seule zone à fiche : tableau à une colonne de zone, obligations sans préfixe.

---

### Task 1 : fiches et fiche de document (`app/reglements-plum.js`, `app/reglements.js`)

**Files:** Create `app/reglements-plum.js` ; Modify `app/reglements.js` ; Test `app/test/reglements.test.mjs`.

**Interfaces (Produces):**
- `REGLEMENT_PLUM` : `{ id: "PLUM", nom, nomCourt: "PLUm", approbation, lien, lienLibelle, reserve, sujets, generales: { sujet: texte }, zones: { code: { sens, dispositions, obligations, communes: { insee: { nom, dispositions, obligations } } } } }` ;
- `ficheZonesPlum(codes, communes) -> { fiche, codes, sansSpecificites }` : fiche de document au format de `tableauxDocument` (famille unique « toutes zones » portant `generales`), limitée aux zones de `codes` qui ont une fiche ; pour chaque commune `{ code, nom }` de l'étude connue de la zone, ses dispositions à la suite de celles de la sous-zone (« À Cagnes-sur-Mer : … ») et ses obligations ; `codes` : zones retenues ; `sansSpecificites` : noms des communes de l'étude sans spécificités reprises pour une zone retenue (`null` : communes inconnues).

- [ ] Tests d'abord (fidélité aux chiffres du règlement, forme des fiches par `problemesFiche`, communes), échec constaté, implémentation, suite verte, commit.

### Task 2 : la note

**Files:** Modify `app/note.js` (`faitsEtDispositions`, `planNote`), `docs/guide.md` ; Test `app/test/note.test.mjs`.

- Carte PLUm de l'urbanisme : pour les zones à fiche, un document (en-tête, tableau, obligations en n.2 ; le sens des zones n'est pas répété, les faits donnant déjà chaque zone, son libellé et sa part) ; la phrase « Le projet devra respecter le règlement… » ne nomme plus que les zones sans fiche.
- Réserve après le tableau quand des spécificités locales ne sont pas reprises.

- [ ] Tests d'abord, échec constaté, implémentation, suite verte, note produite sur l'emprise de l'utilisateur (Cagnes-sur-Mer, UPh et UBe), commit.
