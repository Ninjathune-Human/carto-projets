import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CALQUES, ORDRE_CARTE, indexCalque, CLE_CALQUES, calquesMemorises, memoriserCalques,
  texteCalqueInjoignable, COUCHES_PLUM, MENTION_UDAP, MENTION_SERVITUDE, groupesCalques,
  couchesDessinees, couchesTraits, URL_GPU, EMPRISE_METROPOLE, NICE_SEULEMENT, parametresGpu,
} from "../calques.js";
import { classerMonumentsGpu, classerSitesGpu } from "../patrimoine.js";
import { classerElectriciteGpu, classerRadio, classerPprInondation, classerPprMouvements } from "../servitudes.js";

// Stockage minimal façon localStorage.
function stockage(valeurs = {}) {
  const m = new Map(Object.entries(valeurs));
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
  };
}

test("calques_descriptions", () => {
  assert.deepEqual(CALQUES.map((c) => c.id), ["plum", "cadastre", "monuments", "sites", "spr", "electricite", "radio",
    "gaz", "aerien", "forets", "captages", "ppr-paillon", "ppri", "pprmvt"]);
  const racine = "https://cartes.nicecotedazur.org/";
  const SERV = racine + "heberge2/rest/services/Servitudes/PLU_Servitudes/MapServer";
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  assert.deepEqual(par.plum.services, [{ url: racine + "heberge2/rest/services/PLU/PLUm/MapServer", couches: COUCHES_PLUM }]);
  assert.equal(COUCHES_PLUM.length, 86);
  assert.deepEqual(COUCHES_PLUM.slice(-3), [83, 95, 96]);
  assert.equal(par.cadastre.services[0].url, racine + "heberge2/rest/services/Cadastre/Cadastre/MapServer");
  assert.equal(par.cadastre.services[0].couches, undefined);
  assert.equal(par.cadastre.opacite, 1);
  assert.equal(par.cadastre.attribution, null);
  assert.deepEqual(par.spr.services, [{ url: racine + "heberge/rest/services/PLU/AVAP_SPR/MapServer", couches: [0] }]);
  assert.equal(par.electricite.nom, "Électricité");
  assert.equal(par.radio.nom, "Radioélectricité");
  assert.equal(par.radio.services[0].url, SERV);
  assert.deepEqual(par.radio.services[0].couches, [30, 31]);
  const PPR = racine + "heberge/rest/services/PPR/MapServer";
  assert.equal(par.ppri.nom, "PPR inondation");
  assert.equal(par.pprmvt.nom, "PPR mouvements de terrain");
  assert.deepEqual(par.ppri.services, [{ url: PPR, couches: [2, 3], seules: true }]);
  assert.deepEqual(par.pprmvt.services, [{ url: PPR, couches: [4], seules: true }]);
  assert.equal(CALQUES.filter((c) => c.services?.some((s) => s.seules)).length, 2);
  // seules : sous-couches en ids croissants (ordre du service), sinon le SDK passe en dynamicLayers, refusé par PPR
  for (const s of CALQUES.flatMap((c) => c.services).filter((s) => s.seules))
    assert.deepEqual(s.couches, [...s.couches].sort((a, b) => a - b), s.url);
  assert.equal(par.electricite.vide, "Aucune servitude électrique");
  assert.equal(par.radio.vide, "Aucune servitude radioélectrique");
  assert.equal(par.ppri.vide, "Aucune zone du PPR inondation");
  assert.equal(par.pprmvt.vide, "Aucune zone du PPR mouvements de terrain");
  assert.deepEqual([par.monuments.classer, par.sites.classer, par.electricite.classer, par.radio.classer, par.ppri.classer, par.pprmvt.classer],
    [classerMonumentsGpu, classerSitesGpu, classerElectriciteGpu, classerRadio, classerPprInondation, classerPprMouvements]);
  assert.equal(par["ppr-paillon"].tolerance, 95);
  assert.equal(par.monuments.mention, MENTION_UDAP);
  assert.equal(par.sites.mention, MENTION_UDAP);
  for (const id of ["electricite", "radio", "gaz", "ppri", "pprmvt"]) assert.equal(par[id].mention, MENTION_SERVITUDE, id);
  assert.equal(par["ppr-paillon"].mention, "PPR approuvé le 17 novembre 1999, en révision : vérifier la version en vigueur");
  const GPU = ["monuments", "sites", "electricite"];
  const DDTM = ["ppri", "pprmvt"];
  for (const c of CALQUES) {
    assert.ok(c.nom && c.groupe, c.id);
    if (c.id !== "cadastre") assert.equal(c.attribution, GPU.includes(c.id) ? "Géoportail de l'urbanisme"
      : DDTM.includes(c.id) ? "Métropole Nice Côte d'Azur ; DDTM" : "Métropole Nice Côte d'Azur", c.id);
    if (c.id === "plum" || c.id === "cadastre") { assert.equal(c.classer, undefined); continue; }
    assert.equal(typeof c.classer, "function", c.id);
    assert.ok(c.services.length >= 1, c.id);
    assert.ok(c.vide && c.mention, c.id);
    assert.equal(c.opacite, 0.8, c.id);
  }
  assert.deepEqual([...ORDRE_CARTE].sort(), CALQUES.map((c) => c.id).sort());
  assert.deepEqual(ORDRE_CARTE, ["cadastre", "spr", "pprmvt", "ppri", "sites", "monuments", "forets", "captages", "gaz",
    "ppr-paillon", "aerien", "electricite", "radio", "plum"]);
});

// Cartes restées sur la donnée de la Métropole, qui ne couvre que Nice.
test("couverture", () => {
  assert.equal(NICE_SEULEMENT, "Nice seulement");
  const nice = ["radio", "gaz", "aerien", "forets", "captages", "ppr-paillon"];
  for (const c of CALQUES) {
    if (nice.includes(c.id)) assert.equal(c.couverture, "Nice seulement", c.id);
    else assert.ok(!("couverture" in c), c.id);
  }
});

// Couches du Géoportail de l'urbanisme : [type WFS, filtre, champs], de bas en haut.
test("services_gpu", () => {
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  const gpu = (id) => par[id].services.map((s) => [s.gpu, s.filtre, s.champs]);
  assert.deepEqual(gpu("monuments"), [["assiette_sup_s", "suptype='ac1' AND (typeass IS NULL OR typeass<>'Monument historique')", ["typeass", "nomsuplitt"]],
    ["generateur_sup_s", "suptype='ac1'", ["type", "nomsuplitt"]]]);
  assert.deepEqual(gpu("sites"), [["generateur_sup_s", "suptype='ac2'", ["type", "nomsuplitt"]]]);
  assert.deepEqual(gpu("electricite"), [["assiette_sup_s", "suptype='i4'", ["typeass"]], ["generateur_sup_l", "suptype='i4'", ["type"]]]);
  assert.deepEqual(parametresGpu(par.sites.services[0]), { service: "WFS", version: "2.0.0", request: "GetFeature",
    typeNames: "wfs_sup:generateur_sup_s", outputFormat: "application/json", srsName: "CRS:84", propertyName: "type,nomsuplitt,the_geom",
    cql_filter: "(suptype='ac2') AND BBOX(the_geom,1002044,6291137,1055972,6370110,'EPSG:2154')" });
  assert.equal(URL_GPU, "https://data.geopf.fr/wfs/ows");
  assert.deepEqual(EMPRISE_METROPOLE, [1002044, 6291137, 1055972, 6370110]);
});

test("groupes_calques", () => {
  assert.deepEqual(groupesCalques().map((g) => [g.nom, g.calques.map((c) => c.id)]), [
    ["Urbanisme", ["plum", "cadastre"]],
    ["Patrimoine", ["monuments", "sites", "spr"]],
    ["Servitudes", ["electricite", "radio", "gaz", "aerien", "forets", "captages", "ppr-paillon", "ppri", "pprmvt"]],
  ]);
});

test("index_calque", () => {
  assert.equal(indexCalque("plum", []), 0);
  assert.equal(indexCalque("cadastre", ["plum", "monuments"]), 0);
  assert.equal(indexCalque("monuments", ["cadastre", "plum"]), 1);
  assert.equal(indexCalque("plum", ["cadastre", "electricite", "monuments"]), 3);
  assert.equal(indexCalque("electricite", ["cadastre", "monuments", "plum"]), 2);
});

test("memoire_calques", () => {
  const s = stockage();
  memoriserCalques(s, ["cadastre", "plum"]);
  assert.equal(CLE_CALQUES, "carto-projets.calques");
  assert.deepEqual(calquesMemorises(s), ["plum", "cadastre"]);
  const s2 = stockage();
  memoriserCalques(s2, ["monuments", "plum"]);
  assert.deepEqual(calquesMemorises(s2), ["plum", "monuments"]);
  assert.deepEqual(calquesMemorises(stockage({ [CLE_CALQUES]: '["patrimoine","gaz"]' })), ["gaz"]);
  assert.deepEqual(calquesMemorises(stockage()), [], "absent");
  assert.deepEqual(calquesMemorises(stockage({ [CLE_CALQUES]: "{" })), [], "JSON illisible");
  assert.deepEqual(calquesMemorises(stockage({ [CLE_CALQUES]: '"plum"' })), [], "pas une liste");
  assert.deepEqual(calquesMemorises(stockage({ [CLE_CALQUES]: '["inconnu","plum","plum"]' })), ["plum"]);
  assert.deepEqual(calquesMemorises(stockage({ [CLE_CALQUES]: '["ppr","ppri"]' })), ["ppri"], "carte PPR du GPU retirée");
  assert.deepEqual(calquesMemorises(undefined), []);
  const quiLeve = { getItem() { throw new DOMException("refusé", "SecurityError"); }, setItem() { throw new DOMException("quota", "QuotaExceededError"); } };
  assert.deepEqual(calquesMemorises(quiLeve), []);
  assert.doesNotThrow(() => memoriserCalques(quiLeve, ["plum"]));
  assert.doesNotThrow(() => memoriserCalques(undefined, ["plum"]));
});

test("texte_injoignable", () => {
  assert.equal(texteCalqueInjoignable("PLUm"), "Calque PLUm injoignable.");
  assert.equal(texteCalqueInjoignable("Monuments historiques"), "Calque Monuments historiques injoignable.");
});

// Le serveur PLU_Servitudes dessine toutes ses couches quel que soit le filtre demandé : ses cartes
// sont dessinées par le navigateur, une couche d'entités par sous-couche.
test("cartes_dessinees_par_entites", () => {
  const SERV = "https://cartes.nicecotedazur.org/heberge2/rest/services/Servitudes/PLU_Servitudes/MapServer";
  const parEntites = CALQUES.filter((c) => c.services[0].url === SERV).map((c) => c.id);
  assert.deepEqual(parEntites, ["radio", "gaz", "aerien", "forets", "captages", "ppr-paillon"]);
  for (const c of CALQUES) assert.equal(c.services[0].entites === true, parEntites.includes(c.id), c.id);
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  for (const id of ["gaz", "aerien", "forets", "captages", "ppr-paillon"]) assert.equal(par[id].services[0].etiquettes, undefined, id);
});

test("couches_dessinees", () => {
  const SERV = "https://cartes.nicecotedazur.org/heberge2/rest/services/Servitudes/PLU_Servitudes/MapServer";
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  // de bas en haut : la première couche listée est la plus haute, comme dans la table du service
  const radio = couchesDessinees(par.radio.services[0]);
  assert.deepEqual(radio.map((c) => [c.url.slice(SERV.length), c.etiquette?.champ ?? null, c.style?.surfacique ?? null]), [
    ["/31", "LIBELLE", true], ["/30", "LIBELLE", true],
  ]);
  assert.deepEqual(couchesDessinees(par.gaz.services[0]).map((c) => [c.url, c.etiquette, c.style]), [
    [SERV + "/27", null, null], [SERV + "/26", null, null],
  ]);
  assert.deepEqual(couchesDessinees({ url: "https://x/MapServer", couches: [], entites: true }), []);
});

// Étiquettes : noms des monuments et des sites en vue rapprochée, libellés des zones radioélectriques.
test("etiquettes", () => {
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  const VIOLET = [112, 48, 160, 1];
  const [abords, monuments] = par.monuments.services;
  assert.deepEqual(monuments.etiquette, { expression: "$feature.nomsuplitt", couleur: VIOLET, echelleMax: 5000 });
  assert.deepEqual(par.sites.services[0].etiquette, {
    expression: 'Replace(Replace($feature.nomsuplitt, "Site Classé - ", ""), "Site Inscrit - ", "")', couleur: VIOLET, echelleMax: 25000,
  });
  for (const s of [abords, ...par.electricite.services]) assert.equal(s.etiquette, undefined, s.gpu);
  const radio = par.radio.services[0].etiquettes;
  assert.deepEqual(Object.fromEntries(Object.entries(radio).map(([k, e]) => [k, [e.champ, e.echelleMax]])),
    { 30: ["LIBELLE", 60000], 31: ["LIBELLE", 60000] });
});

// Styles réglés par l'appli (le reste vient du service) : trames lisibles en superposition de la
// trame orange en diagonale descendante du site patrimonial remarquable (image du service AVAP_SPR).
test("styles_cartes", () => {
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  const gpu = (id, type) => par[id].services.find((s) => s.gpu === type);
  // sites : contour plein pour un site classé, tirets pour un site inscrit ou de statut inconnu
  const sites = gpu("sites", "generateur_sup_s").rendu;
  assert.equal(sites.type, "unique-value");
  assert.equal(sites.field, "type");
  const classe = sites.uniqueValueInfos.find((i) => i.value === "Classé").symbol;
  const inscrit = sites.uniqueValueInfos.find((i) => i.value === "Inscrit").symbol;
  assert.equal(classe.style, "forward-diagonal");
  assert.equal(classe.outline.style, "solid");
  assert.equal(inscrit.style, "forward-diagonal");
  assert.equal(inscrit.outline.style, "dash");
  assert.deepEqual(sites.defaultSymbol, inscrit);
  // lignes électriques : aérien plein, souterrain en tirets, épaisseur selon l'échelle
  const lignes = gpu("electricite", "generateur_sup_l");
  assert.equal(lignes.rendu.type, "unique-value");
  assert.equal(lignes.rendu.field, "type");
  const trait = (valeur) => lignes.rendu.uniqueValueInfos.find((i) => i.value === valeur).symbol;
  assert.deepEqual([trait("Aérien").type, trait("Aérien").style, trait("Aérien").color], ["simple-line", "solid", [0, 92, 230, 1]]);
  assert.deepEqual([trait("Souterrain").type, trait("Souterrain").style, trait("Souterrain").color], ["simple-line", "dash", [205, 137, 102, 1]]);
  assert.deepEqual(lignes.rendu.defaultSymbol, trait("Aérien"));
  assert.deepEqual(lignes.paliers, [[2000, 5], [10000, 3], [50000, 1.5], [250000, 0.75]]);
  assert.equal(lignes.surfacique, false);
  // surfaces : [rendu, style du fond, fond, style du contour, contour, largeur]
  const surface = ({ rendu: { type, symbol: s } }) => [type, s.style, s.color, s.outline.style, s.outline.color, s.outline.width];
  assert.deepEqual(surface(gpu("monuments", "assiette_sup_s")), ["simple", "solid", [232, 190, 255, 0.5], "solid", [255, 0, 197, 0.5], 2]);
  assert.deepEqual(surface(gpu("monuments", "generateur_sup_s")), ["simple", "solid", [255, 190, 232, 0.5], "solid", [169, 0, 230, 0.5], 2]);
  assert.deepEqual(surface(gpu("electricite", "assiette_sup_s")), ["simple", "solid", [190, 232, 255, 0.4], "solid", [110, 110, 110, 0.4], 0.4]);
  // seules les lignes ont une épaisseur selon l'échelle parmi les couches du GPU
  for (const s of CALQUES.flatMap((c) => c.services).filter((s) => s.gpu && s !== lignes)) assert.equal(s.paliers, undefined, s.gpu);
  // forêts : trame verticale opaque, distincte des diagonales
  const forets = par.forets.services[0].styles[20].rendu;
  assert.equal(forets.type, "simple");
  assert.equal(forets.symbol.style, "vertical");
  assert.ok(!["backward-diagonal", "forward-diagonal", "diagonal-cross"].includes(forets.symbol.style));
  assert.ok(forets.symbol.color[3] > 0);
  // radio : épaisseur des contours des zones PT1 et PT2 selon l'échelle
  for (const n of [30, 31]) {
    assert.deepEqual(par.radio.services[0].styles[n], { paliers: [[2000, 3], [10000, 2], [50000, 1.25], [250000, 0.75]], surfacique: true }, n);
  }
});

test("couches_traits", () => {
  const par = Object.fromEntries(CALQUES.map((c) => [c.id, c]));
  const CADASTRE = "https://cartes.nicecotedazur.org/heberge2/rest/services/Cadastre/Cadastre/MapServer";
  assert.deepEqual(par.cadastre.services[0].traits, { couches: [5, 7, 8, 10], facteur: 2 });
  // de bas en haut, commune au-dessus
  assert.deepEqual(couchesTraits(par.cadastre.services[0]), [
    { url: CADASTRE + "/10", facteur: 2 }, { url: CADASTRE + "/8", facteur: 2 },
    { url: CADASTRE + "/7", facteur: 2 }, { url: CADASTRE + "/5", facteur: 2 },
  ]);
  assert.deepEqual(couchesTraits({ url: CADASTRE }), []);
  for (const c of CALQUES.filter((x) => x.id !== "cadastre")) assert.equal(c.services[0].traits, undefined, c.id);
});
