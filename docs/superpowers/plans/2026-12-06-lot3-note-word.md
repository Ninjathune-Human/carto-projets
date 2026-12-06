# Lot 3, la note Word : plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** « Produire la note Word » lit l'emprise, prend les vues et télécharge la note d'enjeux (.docx) de l'étude ouverte.

**Architecture:** `app/note.js`, module pur : cadrage et échelle des vues, liste des vues, plan de la note en blocs (titres, paragraphes, puces, vues, légendes), nom du fichier. `app/carte.js` : carte cachée de 1 600 × 1 000 px et prise de vue (`creerCapture`). `app/note-docx.js` : blocs vers .docx avec la bibliothèque docx (MIT, 9.16.2, chargée de jsDelivr à la demande). `app/etudes.js` et `app/app.js` : bouton, avancement, annulation.

**Tech Stack:** JavaScript natif, ArcGIS Maps SDK 5.2 (`MapView.takeScreenshot`, `core/reactiveUtils.js`), docx 9.16.2 (`https://cdn.jsdelivr.net/npm/docx@9.16.2/+esm`, import et `Packer.toBlob` vérifiés depuis le site publié le 6 décembre 2026), `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-06-note-enjeux-design.md` (lot 3) ; modèle : skill `note-enjeux-projet`.

## Global Constraints

- Plan : page de garde, Synthèse, Contexte, enjeux relevés « n – Intitulé » (n.1 Étude réglementaire, n.2 Dispositions à prendre en compte en phase projet et en phase travaux), Enjeux à compléter, mention finale.
- n.1 : une vue par carte relevée (légende « Nom de la carte – Source »), éléments touchés, document de référence ; n.2 : textes de contrainte distincts, une puce chacun, « ; » en fin de puce sauf la dernière (« . »).
- Un enjeu sans contrainte relevée : une ligne de la synthèse, pas de section ; cartes injoignables et sans donnée listées à part dans la synthèse.
- Vues : carte cachée 1 600 × 1 000 px ; emprise plus 30 % (15 % de chaque côté), échelle normalisée (1, 2, 2,5, 5 × 10ⁿ, 1:500 au moins) ; contour rouge 2 px, échelle graphique et flèche du nord sur l'image ; fond Plan sous les cartes, Aérien pour la situation ; vue absente : « Vue indisponible ».
- A4 portrait, aucune police imposée, titres en styles Titre 1 et Titre 2, vues sur la largeur utile, légende dessous, images JPEG.
- Fichier « Note d'enjeux – <nom> – <AAAA-MM-JJ>.docx » (demi-cadratin), téléchargé ; date du dernier dossier enregistrée dans l'étude.
- Avancement « Lecture des cartes… », « Vues 7/18… », « Mise en page… » ; « Annuler » arrête la production.
- Boutons de l'étude sur une ligne, à place fixe : Lire l'emprise, Produire la note Word, Exporter, Supprimer.
- Textes en français sans tiret cadratin ; commande de test : `node --test 'app/test/*.test.mjs'` (200 verts au départ).

## Review Focus

1. Carte qui ne se dessine pas ou service injoignable : note produite quand même, « Vue indisponible » ou carte listée comme injoignable.
2. Annuler pendant la lecture ou les vues : rien n'est téléchargé, le bouton revient, la carte de l'écran n'a pas bougé.
3. Étude sans programme, sans client, sans coordonnées d'architecte ni logo : page de garde et contexte sans trou (« À compléter »).
4. Étude en mode Parcelles ou Dessiner, avec ou sans parcelles relevées : contexte juste (références, surface ou contenance).
5. iPhone : échec annoncé par un message, l'étude intacte.

---

### Task 1 : Plan de la note (`app/note.js`)

**Produces:** `echelleVue(etendue, [l, h], marge = 0.15) -> echelle` ; `echelleSituation(echelle) -> max(10 000, 4 × echelle)` normalisée ; `barreEchelle(resolution, maxPx) -> { metres, px, libelle }` (1, 2, 5 × 10ⁿ m) ; `vuesNote(synthese) -> [{ cle, fond, calque, legende, proches }]` (situation Aérien, emprise Plan, puis une par carte relevée des enjeux relevés, dans leur ordre ; `proches` vrai si tous ses éléments sont proches : cadrage sur l'emprise élargie) ; `planNote({ etude, reglages, synthese, date }) -> blocs` (`{ type: "garde" | "titre1" | "titre2" | "paragraphe" | "puces" | "vue" | "legende" | "saut", ... }`) ; `nomFichierNote(etude, date)`.

- [ ] Tests `echelles` (100 m × 60 m → 1:500 au moins ; 400 m → 1:2 000 ou 2 500 ; barre 1:1 000 → 50 m), `vues_note` (situation, emprise, une vue par carte relevée, aucune pour une carte injoignable ou vide), `plan_note` (ordre des sections ; numérotation des seuls enjeux relevés ; n.2 sans doublon, ponctuation ; synthèse avec enjeux relevés, cartes sans contrainte, cartes injoignables ; programme vide « À compléter » ; parcelles ou surface ; enjeux à compléter ; mention finale datée), `nom_fichier_note`.
- [ ] Échec, code, succès, commit `Note : plan, vues et échelles`.

### Task 2 : Prise de vue (`app/carte.js`)

**Produces:** `creerCapture() -> Promise<{ capturer({ fond, calque, anneaux, cadre, echelle, signal }) -> Promise<Uint8Array | null>, detruire() }>` : carte cachée hors écran, fond et calque chargés comme à l'écran (`creerServicesCalque`, préparations, ajustements), contour de l'emprise, attente de fin de dessin sous `DELAI_FOND_MS`, capture, échelle graphique et flèche du nord dessinées, JPEG ; null si la carte ne se dessine pas.

- [ ] Code, suite complète, commit `Carte : prise de vue pour la note` ; vérification au navigateur en Task 5.

### Task 3 : Composition du .docx (`app/note-docx.js`)

**Produces:** `composerDocx(blocs, images, docx) -> Promise<Blob>` (`images` : cle → Uint8Array ou null ; `docx` : module chargé) et `chargerDocx()` (import jsDelivr, une fois).

- [ ] Code ; vérification : note d'essai produite au navigateur, relue en Python (styles des titres, puces, images) et rendue en PDF par LibreOffice. Commit `Note : composition du .docx`.

### Task 4 : Production dans l'étude

**Files:** `app/etudes.js`, `app/app.js`, `app/app.css`, tests.

- Panneau : « Produire la note Word » en deuxième place de la ligne d'actions (inactif sans emprise ou pendant une lecture ou une production) ; sous la ligne, l'avancement et « Annuler » pendant la production. `etat.productions[id]` : `{ etape }`.
- App : lecture (`lireEmprise`), vues (`creerCapture`, une à une, avancement), plan, composition, téléchargement, `dossier` enregistré ; `AbortController` partagé par lecture et vues ; échec : message, étude intacte.
- [ ] Tests `panneau_production` ; échec, code, succès ; commit `Études : production de la note Word`.

### Task 5 : Documentation, navigateur, revue

- [ ] Guide et README ; note produite au navigateur sur une étude réelle, relue en Python et rendue par LibreOffice ; annulation ; les cinq points de Review Focus ; revue finale.
