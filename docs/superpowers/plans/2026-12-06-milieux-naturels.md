# Milieux naturels : plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trois cartes (Natura 2000, ZNIEFF, Continuité écologique) dans une section « Milieux naturels », dessinées par l'appli et lues au point.

**Architecture:** Classement des éléments dans un nouveau module pur `app/nature.js`. Natura 2000 et ZNIEFF réutilisent le service GPU (flux WFS de la Géoplateforme), étendu à un type complet, un champ de géométrie et un filtre facultatif. Continuité écologique réutilise le dessin par entités du service de la Métropole avec rendus réglés. La fiche affiche un lien par élément quand il en a un.

**Tech Stack:** JavaScript natif (modules ES), ArcGIS Maps SDK 5.2, tests `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-06-milieux-naturels-design.md`

## Global Constraints

- Textes en français, sans tiret cadratin.
- Types WFS : `patrinat_sic:sic`, `patrinat_zps:zps`, `patrinat_znieff1:znieff1`, `patrinat_znieff2:znieff2` ; géométrie `geom` ; champs `id_mnhn`, `nom_site`, `url_fiche`.
- Service Métropole : `https://cartes.nicecotedazur.org/heberge2/rest/services/Environnement/Continuite_Ecologique/MapServer`, couches 0 (corridors, haut), 1 (zone cœur), 2 (zone élargie, bas).
- Groupe « Milieux naturels », après « Risques et bruit » ; ids `natura2000`, `znieff`, `continuite`.
- Les cartes GPU existantes gardent exactement leurs requêtes (tests existants inchangés).
- Commande de test : `node --test 'app/test/*.test.mjs'` (163 verts au départ).

## Review Focus

1. Un `url_fiche` absent ou non https : pas de lien (jamais de `javascript:`).
2. `mil_dom` à « 0 » ou vide : pas de détail « Milieu dominant ».
3. Lecture d'un point hors de tout site : texte vide de la carte, pas d'erreur.
4. ZPS superposée à une ZSC : les deux restent visibles (hachures sur aplat).
5. Requêtes GPU existantes (monuments, sites, électricité) inchangées octet pour octet.

---

### Task 1 : Classement des milieux naturels (`app/nature.js`)

**Files:** Create `app/nature.js`, `app/test/nature.test.mjs`.

**Interfaces:**
- Produces : `CONTRAINTES_NATURE` (types `zsc`, `zps`, `znieff1`, `znieff2`, `reservoir-coeur`, `reservoir-elargi`, `corridor-conserver`, `corridor-restaurer`, chacun `{ libelle, contrainte, lien? }` ; `lien` = texte du lien, « Fiche INPN », pour les quatre premiers) ; `classerNatura2000(resultats)`, `classerZnieff(resultats)`, `classerContinuite(resultats)` -> éléments `{ type, numero, nom, detail, url }` rangés dans l'ordre des types. Entrées : `{ layerId, attributes }` (layerId = type WFS pour le GPU, numéro de couche pour la Métropole).

- [ ] **Step 1 : tests qui échouent**

```js
test("classer_natura2000", () => {
  const r = [
    { layerId: "patrinat_zps:zps", attributes: { id_mnhn: "FR9312025", nom_site: "Basse Vallée du Var", url_fiche: "https://inpn.mnhn.fr/site/natura2000/FR9312025" } },
    { layerId: "patrinat_sic:sic", attributes: { id_mnhn: "FR9301569", nom_site: " Vallons obscurs de Nice  et de Saint Blaise", url_fiche: "javascript:alert(1)" } },
    { layerId: "autre", attributes: {} },
  ];
  assert.deepEqual(classerNatura2000(r), [
    { type: "zsc", numero: "FR9301569", nom: "Vallons obscurs de Nice et de Saint Blaise", detail: "", url: "" },
    { type: "zps", numero: "FR9312025", nom: "Basse Vallée du Var", detail: "", url: "https://inpn.mnhn.fr/site/natura2000/FR9312025" },
  ]);
  assert.deepEqual(classerNatura2000([]), []);
});
test("classer_znieff", () => {
  assert.deepEqual(classerZnieff([
    { layerId: "patrinat_znieff2:znieff2", attributes: { id_mnhn: "930020150", nom_site: "VALLÉE DU VAR", url_fiche: "https://inpn.mnhn.fr/zone/znieff/930020150" } },
    { layerId: "patrinat_znieff1:znieff1", attributes: { id_mnhn: "930012592", nom_site: "BASSES GORGES DU LOUP", url_fiche: null } },
  ]).map((e) => [e.type, e.numero, e.url]), [["znieff1", "930012592", ""], ["znieff2", "930020150", "https://inpn.mnhn.fr/zone/znieff/930020150"]]);
});
test("classer_continuite", () => {
  assert.deepEqual(classerContinuite([
    { layerId: 0, attributes: { enjeu_lib: "corridor à restaurer", etat_lib: "état dégradé" } },
    { layerId: 0, attributes: { enjeu_lib: "corridor à conserver", etat_lib: "état fonnctionnel" } },
    { layerId: 2, attributes: { id: 4 } },
    { layerId: 1, attributes: { nom_rb: "Arrière-Pays Niçois", mil_dom: "Forestier" } },
    { layerId: 1, attributes: { nom_rb: "Vallée de la Cagne", mil_dom: "0" } },
  ]), [
    { type: "reservoir-coeur", numero: "", nom: "Arrière-Pays Niçois", detail: "Milieu dominant : forestier", url: "" },
    { type: "reservoir-coeur", numero: "", nom: "Vallée de la Cagne", detail: "", url: "" },
    { type: "reservoir-elargi", numero: "", nom: "", detail: "", url: "" },
    { type: "corridor-conserver", numero: "", nom: "", detail: "État fonctionnel", url: "" },
    { type: "corridor-restaurer", numero: "", nom: "", detail: "État dégradé", url: "" },
  ]);
  for (const t of Object.keys(CONTRAINTES_NATURE)) assert.ok(CONTRAINTES_NATURE[t].libelle && CONTRAINTES_NATURE[t].contrainte, t);
  assert.equal(CONTRAINTES_NATURE.zsc.lien, "Fiche INPN");
});
```

- [ ] **Step 2 : les lancer** : `node --test app/test/nature.test.mjs` ; attendu : échec, module absent.
- [ ] **Step 3 : écrire `app/nature.js`** avec `texte` et `rangerElements` de `patrimoine.js` ; textes de libellé et de contrainte de la spec ; `url` gardée seulement si elle commence par `https://` ; « fonnctionnel » corrigé, première lettre de l'état en capitale, milieu en minuscule.
- [ ] **Step 4 : relancer** : verts.
- [ ] **Step 5 : commit** `Classement des milieux naturels`.

### Task 2 : Service GPU étendu (type complet, géométrie, filtre facultatif)

**Files:** Modify `app/calques.js` (`parametresGpu`), `app/lecture.js` (`requeteGpu`) ; tests `app/test/calques.test.mjs`, `app/test/lecture.test.mjs`.

**Interfaces:** Produces : un service GPU `{ gpu, geom?, filtre?, champs }` ; `gpu` contenant « : » est le type WFS complet (sinon `wfs_sup:` + gpu) ; `geom` vaut `the_geom` par défaut ; sans `filtre`, la condition se réduit au BBOX ou à l'INTERSECTS.

- [ ] **Step 1 : tests qui échouent**

```js
test("parametres_gpu_patrinat", () => {
  assert.deepEqual(parametresGpu({ gpu: "patrinat_zps:zps", geom: "geom", champs: ["id_mnhn", "nom_site", "url_fiche"] }), {
    service: "WFS", version: "2.0.0", request: "GetFeature", typeNames: "patrinat_zps:zps", outputFormat: "application/json", srsName: "CRS:84",
    propertyName: "id_mnhn,nom_site,url_fiche,geom", cql_filter: "BBOX(geom,1002044,6291137,1055972,6370110,'EPSG:2154')" });
});
test("requete_gpu_patrinat", () => {
  const u = new URL(requeteGpu({ gpu: "patrinat_sic:sic", geom: "geom", champs: ["id_mnhn", "nom_site", "url_fiche"] }, [1039731, 6312718]));
  assert.equal(u.searchParams.get("typeNames"), "patrinat_sic:sic");
  assert.match(u.searchParams.get("cql_filter"), /^INTERSECTS\(geom,SRID=2154;POLYGON\(\(/);
});
```

- [ ] **Step 2 : les lancer** : échecs (`wfs_sup:patrinat_zps:zps`, `the_geom`).
- [ ] **Step 3 : étendre `parametresGpu` et `requeteGpu`** ; mettre à jour la documentation des services GPU dans le commentaire de `CALQUES`.
- [ ] **Step 4 : suite complète** : tous verts, tests GPU existants inchangés.
- [ ] **Step 5 : commit** `Service GPU : type WFS complet, géométrie et filtre facultatifs`.

### Task 3 : Les trois cartes, la fiche et la documentation

**Files:** Modify `app/calques.js` (rendus, constructeur, entrées, `ORDRE_CARTE`), `app/fiche.js` (texteType, lien), `README.md`, `docs/guide.md` ; tests `app/test/calques.test.mjs`, `app/test/panneau.test.mjs`, `app/test/fiche.test.mjs`.

**Interfaces:** Consumes Task 1 et 2. Produces : entrées `natura2000` (services ZSC puis ZPS), `znieff` (type 2 puis type 1), `continuite` (`entites`, couches [0, 1, 2], styles des trois couches) ; `ORDRE_CARTE` commence par `"cadastre", "znieff", "natura2000", "continuite", "spr"`.

- [ ] **Step 1 : tests qui échouent.** `groupes_calques` : cinquième groupe `["Milieux naturels", ["natura2000", "znieff", "continuite"]]`. `ordre_carte` : nouvel ordre. `panneau` : 23 boutons et cinq titres. Fiche :

```js
test("fiche_lien_element", () => {
  const c = conteneurFactice();
  creerFiche(c, { fermer() {} }).afficher({ natura2000: { elements: [
    { type: "zsc", numero: "FR9301569", nom: "Vallons obscurs", detail: "", url: "https://inpn.mnhn.fr/site/natura2000/FR9301569" },
    { type: "zps", numero: "FR9312025", nom: "Basse Vallée du Var", detail: "", url: "" },
  ] } });
  const liens = []; (function p(e) { if (e.tagName === "A") liens.push(e); for (const f of e.enfants ?? []) p(f); })(c);
  assert.equal(liens.length, 1);
  assert.equal(liens[0].textContent, "Fiche INPN");
  assert.equal(liens[0].href, "https://inpn.mnhn.fr/site/natura2000/FR9301569");
  assert.equal(liens[0].rel, "noopener");
});
```

- [ ] **Step 2 : les lancer** : échecs.
- [ ] **Step 3 : rendus et cartes dans `calques.js`** selon la spec (couleurs dans cet esprit : ZSC aplat [76, 150, 60, 0.2] contour [56, 120, 40, 0.9] ; ZPS `backward-diagonal` [30, 100, 200] ; ZNIEFF 1 aplat [160, 150, 40, 0.22] ; ZNIEFF 2 contour `dash` sans aplat ; zone cœur [20, 120, 80, 0.3] ; élargie [20, 120, 80, 0.12] ; corridors ronds de 8 px, vert [30, 130, 70] et orange [230, 120, 20], valeur `enjeu_lib`). Crédit « PatriNat (OFB, MNHN) » pour Natura 2000 et ZNIEFF.
- [ ] **Step 4 : fiche** : `texteType` consulte aussi `CONTRAINTES_NATURE` ; `ligneElement` ajoute après le nom un lien `a.fiche-lien` (texte `texteType(type).lien`, `target="_blank"`, `rel="noopener"`) si l'élément a une `url` et son type un `lien`.
- [ ] **Step 5 : README** (FR et EN : « Vingt-trois cartes… en cinq groupes… et de l'inventaire national du patrimoine naturel » / « Twenty-three… five groups… and the national natural heritage inventory ») et **guide** (compte, phrase « Milieux naturels » décrivant sources, dessin, lecture).
- [ ] **Step 6 : suite complète** : verts.
- [ ] **Step 7 : commit** `Cartes Natura 2000, ZNIEFF et continuité écologique`.

### Task 4 : Vérification dans le navigateur

- [ ] Pousser la branche ; page publiée réécrite avec l'index de la branche servi par jsDelivr (méthode de la PR #19).
- [ ] Allumer les trois cartes : dessin à l'échelle de la Métropole et de près ; toucher un point dans un site Natura 2000, une ZNIEFF, un réservoir et près d'un corridor ; fiche avec liens INPN ; un point hors de tout site.
- [ ] Les cinq points de Review Focus.
