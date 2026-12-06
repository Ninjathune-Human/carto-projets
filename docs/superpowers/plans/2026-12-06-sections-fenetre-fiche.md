# Sections repliables et fenêtre de la fiche : plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Liste des cartes en sections repliables par thème, et fiche « Au point touché » sortie du panneau dans une fenêtre non modale posée sur la carte.

**Architecture:** La mémoire des sections ouvertes rejoint celle des calques (`calques.js`). `creerListeCartes` (`panneau.js`) construit les sections avec le même mécanisme de repli que le titre du panneau et rend de quoi mettre à jour le nombre de cartes allumées par thème ; `app.js` relie mémoire et nombres. La fiche garde son rendu (`fiche.js`) ; seuls son emplacement dans `index.html`, son style (`app.css`) et la fermeture par Échap (`app.js`) changent.

**Tech Stack:** HTML, CSS, JavaScript natif (modules ES), tests `node --test` avec DOM factice.

**Spec:** `docs/superpowers/specs/2026-12-06-sections-fenetre-fiche-design.md`

## Global Constraints

- Textes en français ; pas de tiret cadratin dans le code, les commentaires et les textes.
- Clé de stockage des sections : `carto-projets.sections` (liste JSON de noms de groupe).
- Sections toutes repliées au premier lancement ; plusieurs ouvertes à la fois.
- Un seul mécanisme de repli : bouton `aria-expanded` + `aria-controls` et le chevron du titre du panneau (`.btn > .chevron`, qui pivote déjà par `bouton-import.css`).
- Fiche non modale : la carte reste utilisable ; `role="dialog"`, nommée par son titre ; croix et Échap ferment.
- Fiche : en haut à droite à 600 px et plus ; volet en bas, hauteur au plus 50 % de l'écran, sous 600 px.
- Cibles d'au moins 44 px, clavier, lecteurs d'écran, thème sombre, mouvement réduit.
- Commande de test : `node --test 'app/test/*.test.mjs'` (160 tests verts au départ).

## Review Focus

1. Panneau replié (`#corps` caché) et fiche fermée au clavier : le focus ne doit pas partir sur un élément caché.
2. iPhone, panneau déplié et fiche ouverte : le volet passe au-dessus du panneau, la croix reste visible et touchable.
3. Fiche longue (dix cartes allumées) : le contenu défile, l'en-tête (titre et croix) reste visible.
4. Stockage refusé (navigation privée) : sections et calques fonctionnent, simplement sans mémoire.
5. Échap pendant la lecture (« Lecture… ») : la lecture est abandonnée et la fiche se ferme.

---

### Task 1 : Mémoire des sections ouvertes

**Files:**
- Modify: `app/calques.js` (après `memoriserCalques`)
- Test: `app/test/calques.test.mjs`

**Interfaces:**
- Produces : `CLE_SECTIONS` (`"carto-projets.sections"`), `sectionsMemorisees(stockage) -> string[]` (noms de groupe ouverts, dans l'ordre de `groupesCalques()`, sans doublon, `[]` si absent, illisible ou stockage qui lève), `memoriserSections(stockage, noms: string[]) -> void` (sans effet si le stockage est absent ou refuse).

- [ ] **Step 1 : Écrire le test qui échoue** (`memoire_sections`, importer les trois noms)

```js
test("memoire_sections", () => {
  const s = stockage();
  memoriserSections(s, ["Risques et bruit", "Urbanisme"]);
  assert.equal(CLE_SECTIONS, "carto-projets.sections");
  assert.deepEqual(sectionsMemorisees(s), ["Urbanisme", "Risques et bruit"]);
  assert.deepEqual(sectionsMemorisees(stockage({ [CLE_SECTIONS]: '["Inconnu","Servitudes","Servitudes"]' })), ["Servitudes"]);
  assert.deepEqual(sectionsMemorisees(stockage()), [], "absent");
  assert.deepEqual(sectionsMemorisees(stockage({ [CLE_SECTIONS]: "{" })), [], "JSON illisible");
  assert.deepEqual(sectionsMemorisees(stockage({ [CLE_SECTIONS]: '"Urbanisme"' })), [], "pas une liste");
  assert.deepEqual(sectionsMemorisees(undefined), []);
  const quiLeve = { getItem() { throw new DOMException("refusé", "SecurityError"); }, setItem() { throw new DOMException("quota", "QuotaExceededError"); } };
  assert.deepEqual(sectionsMemorisees(quiLeve), []);
  assert.doesNotThrow(() => memoriserSections(quiLeve, ["Urbanisme"]));
  assert.doesNotThrow(() => memoriserSections(undefined, ["Urbanisme"]));
});
```

- [ ] **Step 2 : Le lancer** : `node --test app/test/calques.test.mjs` ; attendu : échec, `memoriserSections` non exporté.
- [ ] **Step 3 : Écrire** `CLE_SECTIONS`, `sectionsMemorisees`, `memoriserSections` sur le modèle exact de `calquesMemorises` / `memoriserCalques`, l'ordre venant de `groupesCalques().map(g => g.nom)`.
- [ ] **Step 4 : Relancer** : attendu : tous verts.
- [ ] **Step 5 : Commit** `Mémoire des sections ouvertes de la liste des cartes`.

### Task 2 : Liste des cartes en sections repliables

**Files:**
- Modify: `app/panneau.js` (`creerListeCartes`), `app/app.js` (création de la liste, `majNombreCartes`), `app/app.css` (bloc « liste des cartes thématiques »), `docs/guide.md` (ligne « Cartes thématiques »)
- Test: `app/test/panneau.test.mjs`

**Interfaces:**
- Consumes : `sectionsMemorisees`, `memoriserSections` (Task 1).
- Produces : `creerListeCartes(conteneur, { groupes, allumees, ouvertes, basculer, basculerSection }) -> { boutons, majNombres }`. `ouvertes` : noms des groupes ouverts au départ. `basculerSection(nom, ouverte)` est appelé après chaque ouverture ou fermeture, l'état étant déjà appliqué par la liste. `boutons` : `{ [id]: bouton }` comme avant. `majNombres()` relit les `aria-checked` et met à jour le nombre de chaque section.
- Structure d'une section (index `i` du groupe) : `section.cartes-groupe` > `h2.cartes-groupe-titre` > `button.btn[data-variant="discret"][type=button][aria-expanded][aria-controls="cartes-groupe-<i>"]`, qui contient `span.cartes-groupe-libelle` (`span.cartes-groupe-nom`, puis `span.cartes-groupe-nombre[aria-hidden="true"]`) puis le `svg.chevron` du titre du panneau (même `viewBox` et même tracé que dans `index.html`, créé par `createElementNS`). Après le `h2` : `div.cartes-groupe-corps#cartes-groupe-<i>`, `hidden` quand la section est fermée, qui contient les lignes d'interrupteurs inchangées.
- Nombre : `textContent` `"2"`, `""` sans carte allumée ; le bouton porte alors `aria-label` `"Risques et bruit, 2 allumées"` (`"…, 1 allumée"` au singulier), retiré à zéro.

- [ ] **Step 1 : Adapter le DOM factice et écrire les tests qui échouent.** Ajouter `createElementNS: (_ns, nom) => element(nom, doc)` et `removeAttribute(n) { delete this.attributs[n]; }` au DOM factice. Dans `liste_cartes` et `liste_cartes_couverture`, passer `ouvertes: [], basculerSection() {}`, déstructurer `{ boutons }`, et relever les titres par `.cartes-groupe-nom` au lieu des `H2` (mêmes quatre noms, toujours 20 boutons). Nouveaux tests :

```js
test("liste_cartes_sections", () => {
  const c = conteneurFactice();
  const sections = [];
  creerListeCartes(c, { groupes: groupesCalques(), allumees: [], ouvertes: ["Servitudes"], basculer() {}, basculerSection: (nom, ouverte) => sections.push([nom, ouverte]) });
  const titre = s => s.enfants[0].enfants[0];
  const corps = s => s.enfants[1];
  const [urbanisme, , servitudes] = c.enfants;
  const b = titre(urbanisme);
  assert.equal(urbanisme.enfants[0].tagName, "H2");
  assert.equal(b.tagName, "BUTTON");
  assert.equal(b.type, "button");
  assert.equal(b.attributs["aria-expanded"], "false");
  assert.equal(b.attributs["aria-controls"], corps(urbanisme).id);
  assert.equal(corps(urbanisme).hidden, true);
  assert.ok(chercher(b, e => e.classes?.has("chevron")));
  assert.equal(titre(servitudes).attributs["aria-expanded"], "true");
  assert.equal(corps(servitudes).hidden, false);
  b.click();
  assert.equal(b.attributs["aria-expanded"], "true");
  assert.equal(corps(urbanisme).hidden, false);
  b.click();
  assert.equal(corps(urbanisme).hidden, true);
  assert.deepEqual(sections, [["Urbanisme", true], ["Urbanisme", false]]);
  assert.equal(new Set(c.enfants.map(s => corps(s).id)).size, 4);
});

test("liste_cartes_nombres", () => {
  const c = conteneurFactice();
  const { boutons, majNombres } = creerListeCartes(c, { groupes: groupesCalques(), allumees: ["ppri", "argiles"], ouvertes: [], basculer() {}, basculerSection() {} });
  const section = nom => c.enfants.find(s => chercher(s, e => e.classes?.has("cartes-groupe-nom")).textContent === nom);
  const nombre = nom => chercher(section(nom), e => e.classes?.has("cartes-groupe-nombre"));
  const bouton = nom => section(nom).enfants[0].enfants[0];
  assert.equal(nombre("Risques et bruit").textContent, "2");
  assert.equal(nombre("Risques et bruit").attributs["aria-hidden"], "true");
  assert.equal(bouton("Risques et bruit").attributs["aria-label"], "Risques et bruit, 2 allumées");
  assert.equal(nombre("Urbanisme").textContent, "");
  assert.equal(bouton("Urbanisme").getAttribute("aria-label"), null);
  boutons.plum.setAttribute("aria-checked", "true");
  boutons.ppri.setAttribute("aria-checked", "false");
  majNombres();
  assert.equal(nombre("Urbanisme").textContent, "1");
  assert.equal(bouton("Urbanisme").attributs["aria-label"], "Urbanisme, 1 allumée");
  assert.equal(nombre("Risques et bruit").textContent, "1");
});
```

- [ ] **Step 2 : Les lancer** : `node --test app/test/panneau.test.mjs` ; attendu : échecs sur la structure (pas de bouton de section, retour sans `boutons`).
- [ ] **Step 3 : Réécrire `creerListeCartes`** selon l'interface ci-dessus ; mettre à jour son commentaire de documentation. Le clic d'un titre inverse `aria-expanded` et `hidden` du corps, puis appelle `basculerSection`. `majNombres()` est appelé une fois à la création.
- [ ] **Step 4 : Relancer** : attendu : tous verts.
- [ ] **Step 5 : Relier dans `app.js`.** Importer `sectionsMemorisees`, `memoriserSections`. `const { boutons: boutonsCalques, majNombres: majNombresSections } = creerListeCartes($("cartes"), { …, ouvertes: sectionsMemorisees(stockageLocal()), basculerSection: memoriserSection })`. `memoriserSection(nom, ouverte)` suit le modèle de `memoriser(id, allume)`. `majNombreCartes()` appelle aussi `majNombresSections()`.
- [ ] **Step 6 : Styles dans `app.css`.** Remplacer la règle grise `.cartes-groupe-titre` par : `margin: 0; font: inherit;` ; `.cartes-groupe-titre > .btn { inline-size: 100%; justify-content: space-between; }` (comme `.titre > .btn`) ; `.cartes-groupe-nombre` en `var(--gris)`, poids 400, chiffres tabulaires, précédé de « · » (contenu CSS, l'élément étant `aria-hidden`), masqué quand vide ; ajuster l'écart entre sections (`.cartes-groupe + .cartes-groupe`) pour un rythme régulier, titres compris.
- [ ] **Step 7 : `docs/guide.md`**, ligne « Cartes thématiques » : remplacer « vingt cartes en quatre groupes, une ligne et un interrupteur par carte. » par « vingt cartes en quatre groupes repliables, une ligne et un interrupteur par carte ; le titre d'un groupe porte le nombre de ses cartes allumées, et les groupes ouverts sont mémorisés dans le navigateur (tous repliés au premier lancement). »
- [ ] **Step 8 : Suite complète** : `node --test 'app/test/*.test.mjs'` ; attendu : tous verts (163).
- [ ] **Step 9 : Commit** `Liste des cartes en sections repliables`.

### Task 3 : Fiche dans une fenêtre sur la carte

**Files:**
- Modify: `app/fiche.js` (titre), `index.html`, `app/app.css`, `app/app.js`, `docs/guide.md`
- Test: `app/test/fiche.test.mjs`

**Interfaces:**
- Produces : le titre `h2.fiche-titre` porte `id="fiche-titre"` ; `#fiche` est un enfant de `body`, hors de `#panneau`.

- [ ] **Step 1 : Test qui échoue** : dans `fiche_lecture`, ajouter `assert.equal(chercher(c, e => e.tagName === "H2").id, "fiche-titre");`.
- [ ] **Step 2 : Le lancer** : `node --test app/test/fiche.test.mjs` ; attendu : échec, `undefined` au lieu de `"fiche-titre"`.
- [ ] **Step 3 : `fiche.js`** : poser `id = "fiche-titre"` sur le `h2` de `entete()`.
- [ ] **Step 4 : Relancer** : attendu : vert.
- [ ] **Step 5 : `index.html`** : retirer `#fiche` de `#corps` ; l'écrire juste après la fin de `#panneau` : `<section id="fiche" class="fiche" role="dialog" aria-labelledby="fiche-titre" aria-live="polite" hidden></section>`.
- [ ] **Step 6 : `app.css`**, bloc « fiche du point touché » : remplacer `.corps > .fiche` par une fenêtre `.fiche` fixe, `z-index` au-dessus du panneau, de même matière que `.panneau` (fond, `padding: var(--pas)`, rayon `calc(var(--h) / 2 + var(--pas))`, ombre claire et sombre), `font-size: 0.8125rem` et chiffres tabulaires conservés, `overflow-y: auto; overscroll-behavior: contain`. À 600 px et plus : `top` et `right` à la marge (zones sûres comprises), largeur celle du panneau, hauteur au plus l'écran moins les marges. Sous 600 px : `top: auto`, `left`, `right` et `bottom` à la marge (zones sûres comprises), `max-block-size: 50dvh`. `.fiche-entete` reste visible au défilement (`position: sticky`, fond de la fenêtre, recouvrant la marge intérieure du haut). Corriger les commentaires de `.projets` et `.cartes` qui parlent de céder « avant la fiche » : la fiche n'est plus dans le panneau (valeurs inchangées).
- [ ] **Step 7 : `app.js`.** Échap : écouteur `keydown` sur `document`, qui appelle `fermerFiche()` si `#fiche` est visible. Dans `fermerFiche`, le focus rendu va au choix de vue coché si `#corps` est visible, sinon au bouton `#replier`. Retirer « fiche » de la phrase « Messages, choix du dessin maître, fiche et bandeau restent visibles dans les deux. »
- [ ] **Step 8 : `docs/guide.md`.** Ligne « Vues » : « Messages, choix du dessin maître, fiche et bandeau restent visibles » devient « Messages, choix du dessin maître et bandeau restent visibles ». Ligne « Lecture d'un point » : « remplit la fiche « Au point touché » du panneau (à lire en le dépliant s'il est replié) » devient « ouvre la fiche « Au point touché » dans une fenêtre posée sur la carte, en haut à droite (volet en bas sur iPhone), sans bloquer la carte » ; « la croix ferme la fiche » devient « la croix ou Échap ferment la fiche ».
- [ ] **Step 9 : Suite complète** : attendu : 163 verts.
- [ ] **Step 10 : Commit** `Fiche du point touché dans une fenêtre sur la carte`.

### Task 4 : Vérification dans le navigateur

**Files:** aucun, sauf correction trouvée (avec son test quand elle touche une fonction testée).

- [ ] **Step 1 : Pousser la branche** `sections-fenetre-fiche` (branche de travail, pas `main`).
- [ ] **Step 2 : Ouvrir la page de la branche** dans le navigateur intégré : `https://raw.githack.com/ninjathune-human/carto-projets/<sha>/index.html`. Si la page ne se charge pas (site refusé, service injoignable depuis cette origine), ruling : vérifier sur la page publiée en injectant `app.css` et le déplacement de `#fiche` de la branche, et le noter.
- [ ] **Step 3 : Contrôles à 1280 px de large**, captures à l'appui : sections fermées au départ ; ouverture et fermeture au clic, chevron qui pivote ; nombre « · 2 » après deux cartes allumées dans un thème ; état des sections retrouvé après rechargement ; toucher la carte ouvre la fenêtre en haut à droite ; toucher un autre point la met à jour ; l'en-tête reste visible en faisant défiler ; Échap ferme.
- [ ] **Step 4 : Contrôles à 390 px de large** : volet en bas, au plus la moitié de l'écran, croix visible même panneau déplié ; défilement du volet.
- [ ] **Step 5 : Les cinq points de Review Focus** vérifiés un par un.
