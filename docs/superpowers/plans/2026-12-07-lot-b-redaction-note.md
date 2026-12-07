# Lot B : rédaction et repères de la note – plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** la note d'enjeux se lit comme un rapport : synthèse à faits, dispositions au futur et regroupées, textes de données nettoyés, liens cliquables, sommaire, pied de page, typographie française, enjeux sans donnée en sections numérotées.

**Architecture:** `planNote` (app/note.js) garde des blocs de texte simple ; un lien y est écrit `[libellé](adresse)`. La typographie et les liens sont appliqués à la composition (app/note-docx.js) par deux fonctions pures d'un nouveau module `app/typo.js`. Chaque type de contrainte reçoit un texte `disposition` (futur prescriptif) propre à la note ; la fiche du point garde `contrainte`.

**Tech Stack:** JS natif (modules ES), `node --test`, bibliothèque docx 9.16.2 (déjà chargée ; `TableOfContents`, `Footer`, `PageNumber`, `ExternalHyperlink` vérifiés dans ses types).

**Spec:** audit du 7 décembre 2026 (document « Audit de carto-projets : de l'emprise à la note d'enjeux », sections Rédaction et Mise en page), note relue `Note d'enjeux – sdfsfsdqd – 2026-12-06.docx` et note de référence PEC / MIN Fleurs. Décisions ci-dessous.

## Décisions

1. **Synthèse** : une puce par enjeu détaillé, « Intitulé : faits », terminée par un point. Faits d'une carte relevée : zones du PLUm et nombre de prescriptions ; zones par document de règlement (`nomCourt`) ; sinon libellé et nom de chaque élément, sans doublon ; carte à vérifier : « aérien à vérifier ». Le paragraphe « À vérifier : … » disparaît (la puce le dit).
2. **Constat** : n.1 s'ouvre par « Les cartes relèvent : <faits des cartes relevées>. » ; rien si aucune carte n'est relevée.
3. **Dispositions** : champ `disposition` sur chaque type des quatre tables de contraintes, au futur, sans point final, citations sous une seule forme (« C. urb., art. L. 112-12 », « C. env., art. L. 414-4 », « loi ELAN, art. 68 »). Captages : un même texte pour les trois périmètres. Urbanisme : deux puces (règlement des zones, prescriptions). Plusieurs documents de règlement dans un enjeu : une liste par document sous son nom, puis « Autres dispositions » ; sinon une liste.
4. **Textes des données** : libellé de zone du PLUm sans « Zone XX : », entre parenthèses ; lien du règlement du PLUm une fois (dans la référence) quand toutes les zones partagent la même adresse ; « 500m » → « 500 m », « 08 octobre » → « 8 octobre » ; une seule parenthèse par fait ; réserve d'une carte omise quand tous ses éléments ont une fiche de règlement ; « Réserve : Indicatif… » devient « Donnée indicative… ».
5. **Liens** : `[hôte](adresse encodée)` ; l'hôte (sans « www. ») reste lisible à l'impression.
6. **Parcelles** : par commune et section, numéros triés ; emprise dessinée : sans contenance, suites de trois numéros ou plus en « 40 à 44 », libellé « Parcelles touchées par l'emprise » ; mode Parcelles : contenance de chaque parcelle.
7. **Enjeux sans donnée** : sections numérotées à la suite, avec n.1 (pièces à rassembler) et n.2 (« À compléter. »). Plus de titre « Enjeux à compléter ».
8. **Sommaire et pied de page** : bloc `sommaire` après la page de garde ; pied « nom · date · page n / N », absent de la page de garde ; champs mis à jour à l'ouverture.
9. **Typographie** : apostrophe typographique ; espace insécable (U+00A0, celle que Word pose en français) avant « ; : ! ? » », après « « », entre un nombre et son unité, après « n° » et « art. ». Jamais dans une adresse.

Hors lot : tri des dispositions selon le type de projet (lot F, programme structuré), légendes et vues (lot E), tableaux de PPR répétés.

## Global Constraints

- Français sans tiret cadratin ; le demi-cadratin reste dans les titres d'enjeux et les légendes.
- La fiche du point touché ne change pas : `contrainte` reste son texte.
- Aucune dépendance nouvelle ; `planNote` reste pur et testable en Node.
- Une donnée ouverte n'est jamais présentée comme opposable.

## Review Focus

1. Adresse contenant espaces, parenthèses ou accents : la cible du lien est valide et le texte visible ne porte aucun « % ».
2. Typographie : aucune espace insécable ni apostrophe changée dans une cible de lien ; « 1:10 000 » et « https:// » intacts.
3. Dispositions au futur : sens identique à la contrainte d'origine, aucune obligation ajoutée.
4. Enjeu avec deux documents de règlement (PPRi et porter-à-connaissance) : chaque obligation sous son document, aucune perdue ni doublée.
5. Étude sans parcelle, sans commune, cadastre en erreur : la ligne des parcelles reste « à compléter », la numérotation des sections continue.

---

### Task 1: `app/typo.js`

**Files:** Create `app/typo.js`, `app/test/typo.test.mjs`.

**Interfaces:**
- Produces: `typographier(texte) → string` ; `segmentsLiens(texte) → [{ texte, lien? }]` (découpe `[libellé](adresse)`) ; `lienNote(libelle, adresse) → "[libellé](adresse encodée)"` ; `hote(adresse) → "alpes-maritimes.gouv.fr"`.

- [ ] Tests : apostrophe, insécables (ponctuation haute, guillemets, unités, « n° », « art. »), « 1:10 000 » et « https:// » intacts ; segments d'un texte à deux liens ; adresse avec espaces, parenthèses et accents encodée, déjà encodée laissée telle quelle.
- [ ] Implémenter, suite verte, commit.

### Task 2: dispositions au futur

**Files:** Modify `app/risques.js`, `app/servitudes.js`, `app/nature.js`, `app/patrimoine.js` ; test `app/test/note.test.mjs`.

- [ ] Test : chaque type de `texteType` porte `disposition`, commençant par une majuscule, sans point final ; les trois périmètres de captage partagent le même texte.
- [ ] Implémenter, commit.

### Task 3: texte de `planNote`

**Files:** Modify `app/note.js` ; test `app/test/note.test.mjs`.

**Interfaces:**
- Produces: `texteParcelles(parcelles, communes, avecContenance) → string` (exportée).

- [ ] Tests : faits nettoyés (parenthèse unique, « 500 m », « 8 octobre »), zone du PLUm, lien du PLUm une fois, liens `[hôte](…)`, réserve omise sous un règlement, « Donnée indicative », parcelles des deux modes, urbanisme en deux puces, captage en une, dispositions au futur.
- [ ] Implémenter, mettre à jour les tests existants touchés, commit.

### Task 4: structure de `planNote`

**Files:** Modify `app/note.js` ; test `app/test/note.test.mjs`.

**Interfaces:**
- Produces: blocs `{ type: "sommaire" }` et `garde.pied` (« nom · date ») ; puces de synthèse « Intitulé : faits. » ; paragraphe « Les cartes relèvent : … » ; dispositions groupées par document ; sections numérotées des enjeux sans donnée.

- [ ] Tests, implémentation, commit.

### Task 5: composition du .docx

**Files:** Modify `app/note-docx.js` ; create `app/test/note-docx.test.mjs` (module docx factice qui enregistre ce qu'il construit).

- [ ] Tests : sommaire, pied de page avec numéros, page de garde sans pied, liens, typographie appliquée au texte et pas aux cibles, champs mis à jour à l'ouverture.
- [ ] Implémenter ; vérifier à part avec la vraie bibliothèque (fichier ouvert, converti en PDF) ; commit.

### Task 6: guide

**Files:** Modify `docs/guide.md`.

- [ ] Décrire le nouveau plan de la note ; commit.
